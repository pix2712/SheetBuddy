import { neutralizeFormulaCell } from './validator.js';

/**
 * Escape a single CSV field according to RFC 4180.
 */
function escapeCSVField(value, delimiter = ',') {
  const str = String(value ?? '');
  const needsQuotes =
    str.includes(delimiter) ||
    str.includes('"') ||
    str.includes('\n') ||
    str.includes('\r');
  if (!needsQuotes) return str;
  return `"${str.replace(/"/g, '""')}"`;
}

/**
 * Serialize headers + rows to CSV string.
 * @param {string[]} headers
 * @param {string[][]} rows
 * @param {object} [options]
 * @param {boolean} [options.bom=false] - Prepend UTF-8 BOM (\uFEFF) for Excel compatibility
 * @param {boolean} [options.formulaGuard=false] - Prefix formula-injection cells with '
 * @param {string} [options.delimiter=',']
 * @returns {string}
 */
export function toCSVString(headers, rows, options = {}) {
  const { bom = false, formulaGuard = false, delimiter = ',' } = options;
  const lines = [];

  lines.push(headers.map((h) => escapeCSVField(h, delimiter)).join(delimiter));

  for (const row of rows) {
    const line = row
      .map((cell) => {
        const safe = formulaGuard ? neutralizeFormulaCell(cell) : String(cell ?? '');
        return escapeCSVField(safe, delimiter);
      })
      .join(delimiter);
    lines.push(line);
  }

  const body = lines.join('\r\n');
  return bom ? `\uFEFF${body}` : body;
}

/**
 * Excel-Safe CSV: UTF-8 BOM + formula-injection neutralization.
 */
export function exportExcelSafeCSV(headers, rows, delimiter = ',') {
  return toCSVString(headers, rows, {
    bom: true,
    formulaGuard: true,
    delimiter,
  });
}

/**
 * Standard RFC-4180 UTF-8 CSV (no BOM).
 */
export function exportStandardCSV(headers, rows, delimiter = ',') {
  return toCSVString(headers, rows, {
    bom: false,
    formulaGuard: false,
    delimiter,
  });
}

/**
 * Export as array of objects JSON string.
 */
export function exportJSON(headers, rows) {
  const records = rows.map((row) => {
    const obj = {};
    for (let i = 0; i < headers.length; i++) {
      obj[headers[i]] = row[i] ?? '';
    }
    return obj;
  });
  return JSON.stringify(records, null, 2);
}

/**
 * Export as XLSX Uint8Array using SheetJS.
 * Forces string cells ('s') so leading zeros (e.g. phone numbers) are never stripped by Excel.
 */
export function exportXLSXBuffer(headers, rows, options = {}) {
  const XLSXLib = options.XLSX || globalThis.XLSX;
  if (!XLSXLib || typeof XLSXLib.utils?.aoa_to_sheet !== 'function') {
    throw new Error('SheetJS (XLSX) library is required to export XLSX files.');
  }

  const aoa = [headers, ...rows];
  const ws = XLSXLib.utils.aoa_to_sheet(aoa);

  // Force text cell type on string values that look like numbers with leading zeros
  const range = XLSXLib.utils.decode_range(ws['!ref'] || 'A1');
  for (let R = range.s.r + 1; R <= range.e.r; R++) {
    for (let C = range.s.c; C <= range.e.c; C++) {
      const addr = XLSXLib.utils.encode_cell({ r: R, c: C });
      const cell = ws[addr];
      if (cell && typeof cell.v === 'string') {
        cell.t = 's';
        cell.z = '@';
      }
    }
  }

  const wb = XLSXLib.utils.book_new();
  XLSXLib.utils.book_append_sheet(wb, ws, options.sheetName || 'Cleaned');
  return XLSXLib.write(wb, { bookType: 'xlsx', type: 'array' });
}

/**
 * Generate a human-readable Change Summary report (Markdown).
 */
export function generateChangeSummary({ fileMeta, audit, rules, validation }) {
  const enabledRules = (rules || []).filter((r) => r.enabled !== false);
  const lines = [
    '# SheetBuddy Change Summary',
    '',
    `- **Source File**: ${fileMeta?.name || 'Untitled'}`,
    `- **Input Rows**: ${audit?.inputRows ?? 0}`,
    `- **Removed Rows**: ${audit?.removedRows ?? 0}`,
    `- **Output Rows**: ${audit?.outputRows ?? 0}`,
    `- **Modified Cells**: ${audit?.modifiedCells ?? 0}`,
    `- **Malformed Rows Detected**: ${validation?.malformedRows?.length ?? 0}`,
    `- **Formula-Injection Cells Guarded**: ${validation?.formulaInjectionCells?.length ?? 0}`,
    '',
    '## Applied Rules',
  ];

  if (enabledRules.length === 0) {
    lines.push('- *(No active rules applied)*');
  } else {
    enabledRules.forEach((rule, idx) => {
      lines.push(`${idx + 1}. **${rule.label || rule.type}** (\`${rule.scope}\`)`);
    });
  }

  return lines.join('\n');
}

/**
 * Trigger a browser download for string or binary content.
 */
export function triggerBrowserDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
