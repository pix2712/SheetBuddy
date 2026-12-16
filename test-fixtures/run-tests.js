import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

import { parseCSVText, parseExcelBuffer } from '../src/core/parser.js';
import { runPipeline } from '../src/core/pipeline.js';
import { GLOBAL_RULE_TYPES } from '../src/core/rules/globalRules.js';
import { COLUMN_RULE_TYPES } from '../src/core/rules/columnRules.js';
import { validateDataset, neutralizeFormulaCell } from '../src/core/validator.js';
import {
  exportExcelSafeCSV,
  exportStandardCSV,
  exportJSON,
  generateChangeSummary,
} from '../src/core/exporter.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const readFixture = (name) => fs.readFileSync(path.join(__dirname, name), 'utf8');
const readFixtureBin = (name) => fs.readFileSync(path.join(__dirname, name));

/**
 * Minimal ZIP + XLSX reader adapter implementing SheetJS's read/sheet_to_json surface
 * so we can test parseExcelBuffer(..., { cellDates: true }) with zero external deps.
 */
function createMinimalXlsxAdapter() {
  function unzipEntries(buf) {
    const entries = new Map();
    let offset = 0;
    while (offset + 30 <= buf.length) {
      const sig = buf.readUInt32LE(offset);
      if (sig !== 0x04034b50) break;
      const compression = buf.readUInt16LE(offset + 8);
      const compSize = buf.readUInt32LE(offset + 18);
      const nameLen = buf.readUInt16LE(offset + 26);
      const extraLen = buf.readUInt16LE(offset + 28);
      const nameStart = offset + 30;
      const name = buf.subarray(nameStart, nameStart + nameLen).toString('utf8');
      const dataStart = nameStart + nameLen + extraLen;
      const compData = buf.subarray(dataStart, dataStart + compSize);
      const raw = compression === 8 ? zlib.inflateRawSync(compData) : compData;
      entries.set(name, raw.toString('utf8'));
      offset = dataStart + compSize;
    }
    return entries;
  }

  function excelSerialToDate(serial) {
    // Excel epoch (1899-12-30 UTC) accounting for 1900 leap-year bug
    const utcMs = Date.UTC(1899, 11, 30) + Number(serial) * 86400 * 1000;
    return new Date(utcMs);
  }

  return {
    read(buffer, opts = {}) {
      const entries = unzipEntries(Buffer.from(buffer));
      const wbXml = entries.get('xl/workbook.xml') || '';
      const sheetMatch = wbXml.match(/<sheet[^>]*name="([^"]+)"/);
      const sheetName = sheetMatch ? sheetMatch[1] : 'Sheet1';
      const sheetXml = entries.get('xl/worksheets/sheet1.xml') || '';

      const rows = [];
      const rowMatches = sheetXml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g);
      for (const rm of rowMatches) {
        const row = [];
        const cellMatches = rm[1].matchAll(/<c([^>]*)>([\s\S]*?)<\/c>/g);
        for (const cm of cellMatches) {
          const attrs = cm[1];
          const inner = cm[2];
          const isInline = /t="inlineStr"/.test(attrs);
          const isDateStyle = /s="1"/.test(attrs);
          if (isInline) {
            const tMatch = inner.match(/<t>([\s\S]*?)<\/t>/);
            row.push(tMatch ? tMatch[1] : '');
          } else {
            const vMatch = inner.match(/<v>([\s\S]*?)<\/v>/);
            const val = vMatch ? vMatch[1] : '';
            if (isDateStyle && opts.cellDates && /^\d+$/.test(val)) {
              row.push(excelSerialToDate(Number(val)));
            } else {
              row.push(val);
            }
          }
        }
        rows.push(row);
      }

      return {
        SheetNames: [sheetName],
        Sheets: { [sheetName]: { __rows: rows } },
      };
    },
    utils: {
      sheet_to_json(ws) {
        return ws.__rows || [];
      },
    },
  };
}

const tests = [];
function test(name, fn) {
  tests.push({ name, fn });
}

test('vietnamese-utf8.csv: preserves Vietnamese diacritics and adds UTF-8 BOM on Excel-Safe CSV', () => {
  const parsed = parseCSVText(readFixture('vietnamese-utf8.csv'));
  assert.deepEqual(parsed.headers, ['Họ và Tên', 'Thành Phố', 'Ghi Chú']);
  assert.equal(parsed.rows.length, 4);
  assert.equal(parsed.rows[0][0], 'Nguyễn Văn An');
  assert.equal(parsed.rows[2][1], 'TP. Hồ Chí Minh');

  const cleaned = runPipeline(parsed, [
    { id: '1', scope: 'global', type: GLOBAL_RULE_TYPES.SNAKE_CASE_HEADERS, enabled: true },
  ]);
  assert.deepEqual(cleaned.headers, ['ho_va_ten', 'thanh_pho', 'ghi_chu']);

  const excelCsv = exportExcelSafeCSV(cleaned.headers, cleaned.rows);
  assert.equal(excelCsv.startsWith('\uFEFF'), true);
  assert.equal(excelCsv.includes('Nguyễn Văn An'), true);
});

test('european-semicolon.csv: auto-detects semicolon delimiter and normalizes DD/MM/YYYY dates', () => {
  const parsed = parseCSVText(readFixture('european-semicolon.csv'));
  assert.equal(parsed.delimiter, ';');
  assert.deepEqual(parsed.headers, ['name', 'amount', 'city', 'signup_date']);
  assert.equal(parsed.rows[0][1], '1250,50');

  const cleaned = runPipeline(parsed, [
    {
      id: 'date-1',
      scope: 'column',
      type: COLUMN_RULE_TYPES.NORMALIZE_DATE,
      enabled: true,
      params: { colIndex: 3, dayFirst: true },
    },
  ]);
  assert.equal(cleaned.rows[0][3], '2026-01-15');
  assert.equal(cleaned.rows[1][3], '2026-02-20');
  assert.equal(cleaned.rows[2][3], '2026-03-05');
  assert.equal(cleaned.cellDiffs.size, 3);
});

test('leading-zero-phones.csv: preserves leading zeros on ingestion and phone normalization', () => {
  const parsed = parseCSVText(readFixture('leading-zero-phones.csv'));
  assert.equal(parsed.rows[0][1], '0901234567');
  assert.equal(parsed.rows[0][2], '00701');

  const cleaned = runPipeline(parsed, [
    {
      id: 'phone-1',
      scope: 'column',
      type: COLUMN_RULE_TYPES.NORMALIZE_PHONE,
      enabled: true,
      params: { colIndex: 1 },
    },
  ]);
  assert.equal(cleaned.rows[0][1], '0901234567');
  assert.equal(cleaned.rows[1][1], '0912345678');
  assert.equal(cleaned.rows[2][1], '+84987654321');
});

test('excel-date-serials.xlsx: converts Excel date serials with cellDates: true and preserves leading zeros', () => {
  const xlsxAdapter = createMinimalXlsxAdapter();
  const buf = readFixtureBin('excel-date-serials.xlsx');
  const parsed = parseExcelBuffer(buf, { XLSX: xlsxAdapter });

  assert.deepEqual(parsed.headers, ['employee', 'hire_date', 'phone']);
  assert.equal(parsed.sheetNames[0], 'Employees');
  assert.equal(parsed.rows[0][1], '2026-01-15');
  assert.equal(parsed.rows[1][1], '2026-02-20');
  assert.equal(parsed.rows[0][2], '0901234567');
});

test('multiline-quotes.csv: parses embedded newlines and escaped quotes accurately', () => {
  const parsed = parseCSVText(readFixture('multiline-quotes.csv'));
  assert.equal(parsed.rows.length, 2);
  assert.equal(parsed.rows[0][2], '123 Main St\nApt 4B');
  assert.equal(parsed.rows[0][3], 'Likes "quoted" text');
  assert.equal(parsed.rows[1][3], 'Multi-line\ncomment here');

  const roundTrip = exportStandardCSV(parsed.headers, parsed.rows);
  const reparsed = parseCSVText(roundTrip, { delimiter: ',' });
  assert.deepEqual(reparsed.rows, parsed.rows);
});

test('duplicate-headers.csv: suffixes duplicate headers and runs deduplicate/split/delete pipeline', () => {
  const parsed = parseCSVText(readFixture('duplicate-headers.csv'));
  assert.deepEqual(parsed.headers, ['email', 'name', 'email_2', 'status', 'email_3']);

  const cleaned = runPipeline(parsed, [
    {
      id: 'case-1',
      scope: 'column',
      type: COLUMN_RULE_TYPES.CHANGE_CASE,
      enabled: true,
      params: { colIndex: 3, mode: 'upper' },
    },
    {
      id: 'del-1',
      scope: 'column',
      type: COLUMN_RULE_TYPES.DELETE_COLUMN,
      enabled: true,
      params: { colIndex: 4 },
    },
  ]);

  assert.deepEqual(cleaned.headers, ['email', 'name', 'email_2', 'status']);
  assert.equal(cleaned.rows[0][3], 'ACTIVE');
  assert.equal(cleaned.rows[1][3], 'PENDING');
});

test('validator & exporter: detects malformed rows and neutralizes formula injection on Excel-Safe CSV', () => {
  const rawCsv = 'name,formula\nAlice,=SUM(A1:A2)\nBob,+1+1\nCharlie,-42\n';
  const parsed = parseCSVText(rawCsv);
  const validation = validateDataset(parsed, parsed);

  assert.equal(validation.isValidIntegrity, true);
  assert.equal(validation.formulaInjectionCells.length, 2);
  assert.equal(neutralizeFormulaCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
  assert.equal(neutralizeFormulaCell('-42'), '-42');

  const safeCsv = exportExcelSafeCSV(parsed.headers, parsed.rows);
  assert.equal(safeCsv.includes("'=SUM(A1:A2)"), true);
  assert.equal(safeCsv.includes("'+1+1"), true);

  const json = JSON.parse(exportJSON(parsed.headers, parsed.rows));
  assert.equal(json.length, 3);
  assert.equal(json[0].name, 'Alice');

  const summary = generateChangeSummary({
    fileMeta: { name: 'test.csv' },
    audit: { inputRows: 3, removedRows: 0, outputRows: 3, modifiedCells: 0 },
    rules: [],
    validation,
  });
  assert.equal(summary.includes('SheetBuddy Change Summary'), true);
});

let passed = 0;
let failed = 0;
for (const t of tests) {
  try {
    t.fn();
    console.log(`PASS  ${t.name}`);
    passed++;
  } catch (err) {
    console.error(`FAIL  ${t.name}`);
    console.error(err);
    failed++;
  }
}

console.log(`\nResults: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
