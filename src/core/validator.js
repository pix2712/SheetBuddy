/**
 * Data integrity validator & CSV formula-injection guard.
 */

const FORMULA_TRIGGER_RE = /^[=+\-@\t\r]/;

/**
 * Check if a cell value could be interpreted as a spreadsheet formula.
 * Note: negative numbers like -42 or -3.14 are NOT treated as formula injection
 * unless `strictNumbers` is true, though Excel-Safe CSV can still guard if desired.
 * Actually, standard OWASP CSV injection triggers are =, +, -, @, \t, \r.
 * We allow pure signed numbers like -123.45 to pass unless they contain non-numeric chars,
 * or we can flag all trigger chars and let exporter guard them safely.
 * @param {string} value
 * @returns {boolean}
 */
export function isFormulaInjectionRisk(value) {
  const str = String(value ?? '');
  if (str.length === 0) return false;
  if (!FORMULA_TRIGGER_RE.test(str)) return false;
  // Allow plain negative/positive numbers like -42 or -3.14 without flagging as malicious formula
  if (/^[+-]\d+(?:\.\d+)?$/.test(str.trim())) return false;
  return true;
}

/**
 * Neutralize a potential formula-injection cell for Excel-Safe CSV export
 * by prefixing a single quote (').
 * @param {string} value
 * @returns {string}
 */
export function neutralizeFormulaCell(value) {
  const str = String(value ?? '');
  if (isFormulaInjectionRisk(str)) {
    return `'${str}`;
  }
  return str;
}

/**
 * Validate column-count integrity on rawData and scan cleanedData for formula-injection cells.
 * @param {object} rawData - { headers, rows, originalRowLengths }
 * @param {object} cleanedData - { headers, rows }
 */
export function validateDataset(rawData, cleanedData) {
  const expectedColumnCount = rawData?.headers?.length || 0;
  const originalLengths = rawData?.originalRowLengths || [];
  const malformedRows = [];

  for (let i = 0; i < originalLengths.length; i++) {
    const actualCount = originalLengths[i];
    if (actualCount !== expectedColumnCount) {
      malformedRows.push({
        rowIndex: i,
        actualCount,
        expectedCount: expectedColumnCount,
      });
    }
  }

  const formulaInjectionCells = [];
  const rows = cleanedData?.rows || [];
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      if (isFormulaInjectionRisk(row[c])) {
        formulaInjectionCells.push({
          rowIndex: r,
          colIndex: c,
          value: row[c],
        });
      }
    }
  }

  return {
    expectedColumnCount,
    malformedRows,
    formulaInjectionCells,
    isValidIntegrity: malformedRows.length === 0,
  };
}
