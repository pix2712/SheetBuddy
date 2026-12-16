/**
 * Global hygiene rules operating across the entire table.
 * Each rule returns a new { headers, rows } structure without mutating inputs.
 */

export const GLOBAL_RULE_TYPES = {
  TRIM_WHITESPACE: 'trim_whitespace',
  DELETE_EMPTY_ROWS: 'delete_empty_rows',
  SNAKE_CASE_HEADERS: 'snake_case_headers',
};

/**
 * Convert a header string to snake_case while preserving ASCII/Unicode letters.
 * @param {string} header
 * @returns {string}
 */
export function toSnakeCase(header) {
  return String(header ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // strip diacritics for clean identifier headers
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'column';
}

/**
 * Trim leading/trailing whitespace and collapse internal newlines/tabs if configured.
 */
export function applyTrimWhitespace(headers, rows, params = {}) {
  const collapseSpaces = params.collapseSpaces !== false;
  const nextHeaders = headers.map((h) =>
    collapseSpaces ? String(h ?? '').trim().replace(/\s+/g, ' ') : String(h ?? '').trim()
  );
  const nextRows = rows.map((row) =>
    row.map((cell) => {
      const str = String(cell ?? '').trim();
      return collapseSpaces ? str.replace(/[ \t]+/g, ' ') : str;
    })
  );
  return { headers: nextHeaders, rows: nextRows };
}

/**
 * Remove rows where every cell is empty/whitespace.
 */
export function applyDeleteEmptyRows(headers, rows) {
  const nextRows = rows.filter((row) =>
    row.some((cell) => String(cell ?? '').trim() !== '')
  );
  return { headers: [...headers], rows: nextRows };
}

/**
 * Convert all headers to snake_case and ensure uniqueness.
 */
export function applySnakeCaseHeaders(headers, rows) {
  const seen = new Map();
  const nextHeaders = headers.map((h) => {
    const base = toSnakeCase(h);
    const count = seen.get(base) || 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}_${count + 1}`;
  });
  return { headers: nextHeaders, rows };
}

/**
 * Execute a global rule by type.
 */
export function runGlobalRule(rule, headers, rows) {
  switch (rule.type) {
    case GLOBAL_RULE_TYPES.TRIM_WHITESPACE:
      return applyTrimWhitespace(headers, rows, rule.params);
    case GLOBAL_RULE_TYPES.DELETE_EMPTY_ROWS:
      return applyDeleteEmptyRows(headers, rows);
    case GLOBAL_RULE_TYPES.SNAKE_CASE_HEADERS:
      return applySnakeCaseHeaders(headers, rows);
    default:
      return { headers, rows };
  }
}
