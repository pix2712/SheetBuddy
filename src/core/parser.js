import {
  decodeCsvBuffer,
  repairMixedDelimiters,
  normalizeRaggedRows,
} from './csvRepair.js';

/**
 * Spreadsheet & CSV ingestion using PapaParse and SheetJS.
 * Enforces dynamicTyping: false (preserving leading zeros), cellDates: true,
 * UTF-8 auto-detection with Windows-1252 fallback, mixed-delimiter repair,
 * ragged-row normalization, and duplicate header suffixing.
 */

/**
 * Deduplicate header names by appending _2, _3, etc.
 * Blank headers become column_1, column_2, etc.
 * @param {string[]} rawHeaders
 * @returns {string[]}
 */
export function deduplicateHeaders(rawHeaders) {
  const counts = new Map();
  return rawHeaders.map((h, idx) => {
    const base = String(h ?? '').trim() || `column_${idx + 1}`;
    const seen = counts.get(base) || 0;
    counts.set(base, seen + 1);
    if (seen === 0) {
      return base;
    }
    let suffix = seen + 1;
    let candidate = `${base}_${suffix}`;
    while (counts.has(candidate)) {
      suffix += 1;
      candidate = `${base}_${suffix}`;
    }
    counts.set(candidate, 1);
    return candidate;
  });
}

/**
 * Detect most likely CSV delimiter from the first few non-empty lines.
 * @param {string} text
 * @returns {string}
 */
export function detectDelimiter(text) {
  const candidates = [',', ';', '\t', '|'];
  const sampleLines = text
    .split(/\r\n|\n|\r/)
    .filter((l) => l.trim().length > 0)
    .slice(0, 10);

  if (sampleLines.length === 0) return ',';

  let bestDelimiter = ',';
  let bestScore = -1;

  for (const delim of candidates) {
    const counts = sampleLines.map((line) => countUnquotedOccurrences(line, delim));
    const min = Math.min(...counts);
    const max = Math.max(...counts);
    const total = counts.reduce((a, b) => a + b, 0);
    if (total === 0) continue;
    // Prefer delimiters that appear consistently across sample lines
    const consistencyBonus = min === max ? total * 2 : total - (max - min);
    if (consistencyBonus > bestScore) {
      bestScore = consistencyBonus;
      bestDelimiter = delim;
    }
  }

  return bestDelimiter;
}

function countUnquotedOccurrences(line, delim) {
  let count = 0;
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (!inQuotes && ch === delim) {
      count++;
    }
  }
  return count;
}

/**
 * Built-in RFC-4180 compliant CSV parser fallback when PapaParse is not injected.
 * Preserves all values as strings (equivalent to dynamicTyping: false).
 * @param {string} text
 * @param {string} delimiter
 * @returns {string[][]}
 */
export function parseDelimitedTextFallback(text, delimiter = ',') {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

/**
 * Format a Date object into YYYY-MM-DD (or YYYY-MM-DD HH:mm:ss if time component is non-zero).
 * @param {Date} date
 * @returns {string}
 */
export function formatExcelDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return String(date ?? '');
  }
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const hh = date.getUTCHours();
  const min = date.getUTCMinutes();
  const ss = date.getUTCSeconds();
  if (hh === 0 && min === 0 && ss === 0) {
    return `${yyyy}-${mm}-${dd}`;
  }
  return `${yyyy}-${mm}-${dd} ${String(hh).padStart(2, '0')}:${String(min).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

/**
 * Normalize a 2D array of raw parsed rows into { headers, rows, originalRowLengths, paddedRows, overflowRows }.
 * Pads short rows with '' and appends Extra_Col_N headers for overflow columns so no data is lost.
 * @param {any[][]} matrix
 */
export function normalizeParsedMatrix(matrix) {
  if (!Array.isArray(matrix) || matrix.length === 0) {
    return { headers: [], rows: [], originalRowLengths: [], paddedRows: 0, overflowRows: 0 };
  }

  // Drop trailing completely empty row caused by final newline in CSV
  const trimmedMatrix = [...matrix];
  while (
    trimmedMatrix.length > 1 &&
    trimmedMatrix[trimmedMatrix.length - 1].length === 1 &&
    trimmedMatrix[trimmedMatrix.length - 1][0] === ''
  ) {
    trimmedMatrix.pop();
  }

  const rawHeaders = (trimmedMatrix[0] || []).map((cell) =>
    cell instanceof Date ? formatExcelDate(cell) : String(cell ?? '')
  );
  const headers = deduplicateHeaders(rawHeaders);

  const originalRowLengths = [];
  const rawRows = trimmedMatrix.slice(1).map((rawRow) => {
    const arr = Array.isArray(rawRow) ? rawRow : [];
    originalRowLengths.push(arr.length);
    return arr.map((val) => {
      if (val instanceof Date) return formatExcelDate(val);
      if (val === null || val === undefined) return '';
      return String(val);
    });
  });

  const ragged = normalizeRaggedRows(headers, rawRows);
  return {
    headers: ragged.headers,
    rows: ragged.rows,
    originalRowLengths,
    paddedRows: ragged.paddedRows,
    overflowRows: ragged.overflowRows,
  };
}

/**
 * Parse a CSV/TSV string into normalized rawData.
 * Runs mixed-delimiter row repair before PapaParse when delimiter is 'auto' or explicitly specified.
 * @param {string} rawText
 * @param {object} [options]
 * @param {object} [options.Papa]
 * @param {string} [options.delimiter]
 */
export function parseCSVText(rawText, options = {}) {
  const forcedDelim = options.delimiter && options.delimiter !== 'auto'
    ? options.delimiter
    : 'auto';

  const repaired = repairMixedDelimiters(String(rawText ?? ''), forcedDelim);
  const delimiter = repaired.delimiter || detectDelimiter(repaired.text);
  const PapaLib = options.Papa || globalThis.Papa;

  let matrix;
  if (PapaLib && typeof PapaLib.parse === 'function') {
    const result = PapaLib.parse(repaired.text, {
      header: false,
      dynamicTyping: false,
      skipEmptyLines: false,
      delimiter,
    });
    matrix = result.data || [];
  } else {
    matrix = parseDelimitedTextFallback(repaired.text, delimiter);
  }

  const normalized = normalizeParsedMatrix(matrix);
  return {
    ...normalized,
    delimiter,
    fixedMixedRows: repaired.fixedMixedRows,
  };
}

/**
 * Parse an Excel ArrayBuffer / Uint8Array using SheetJS (with cellDates: true).
 * @param {ArrayBuffer|Uint8Array} buffer
 * @param {object} [options]
 * @param {object} [options.XLSX]
 * @param {string} [options.sheetName]
 */
export function parseExcelBuffer(buffer, options = {}) {
  const XLSXLib = options.XLSX || globalThis.XLSX;
  if (!XLSXLib || typeof XLSXLib.read !== 'function') {
    throw new Error('SheetJS (XLSX) library is required to parse Excel files.');
  }

  const workbook = XLSXLib.read(buffer, {
    type: 'array',
    cellDates: true,
    cellNF: true,
    cellText: false,
  });

  const sheetNames = workbook.SheetNames || [];
  if (sheetNames.length === 0) {
    return {
      headers: [],
      rows: [],
      originalRowLengths: [],
      paddedRows: 0,
      overflowRows: 0,
      sheetNames: [],
      activeSheet: '',
    };
  }

  const activeSheet = options.sheetName && sheetNames.includes(options.sheetName)
    ? options.sheetName
    : sheetNames[0];

  const worksheet = workbook.Sheets[activeSheet];
  const matrix = XLSXLib.utils.sheet_to_json(worksheet, {
    header: 1,
    raw: true,
    defval: '',
  });

  const normalized = normalizeParsedMatrix(matrix);
  return { ...normalized, sheetNames, activeSheet };
}

/**
 * High-level browser File parser.
 * Supports optional encoding ('auto' | 'utf-8' | 'windows-1252' | 'iso-8859-1')
 * and delimiter ('auto' | ',' | ';' | '\t' | '|').
 * @param {File} file
 * @param {object} [options]
 */
export async function parseFile(file, options = {}) {
  const name = file.name || 'untitled';
  const ext = name.split('.').pop()?.toLowerCase() || '';

  if (ext === 'xlsx' || ext === 'xls') {
    const buffer = await file.arrayBuffer();
    const parsed = parseExcelBuffer(new Uint8Array(buffer), options);
    return {
      fileMeta: {
        name,
        sizeBytes: file.size,
        format: ext,
        delimiter: null,
        encoding: null,
        fixedMixedRows: 0,
        paddedRows: parsed.paddedRows,
        overflowRows: parsed.overflowRows,
        sheetNames: parsed.sheetNames,
        activeSheet: parsed.activeSheet,
      },
      rawData: {
        headers: parsed.headers,
        rows: parsed.rows,
        originalRowLengths: parsed.originalRowLengths,
      },
    };
  }

  const buffer = await file.arrayBuffer();
  const decoded = decodeCsvBuffer(buffer, options.encoding || 'auto');
  const parsed = parseCSVText(decoded.text, options);
  return {
    fileMeta: {
      name,
      sizeBytes: file.size,
      format: ext || 'csv',
      delimiter: parsed.delimiter,
      encoding: decoded.detectedEncoding,
      fixedMixedRows: parsed.fixedMixedRows,
      paddedRows: parsed.paddedRows,
      overflowRows: parsed.overflowRows,
      sheetNames: [],
      activeSheet: null,
    },
    rawData: {
      headers: parsed.headers,
      rows: parsed.rows,
      originalRowLengths: parsed.originalRowLengths,
    },
  };
}