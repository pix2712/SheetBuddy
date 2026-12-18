/**
 * Column-level transformation rules.
 * All functions are pure and non-destructive.
 */

export const COLUMN_RULE_TYPES = {
  DEDUPLICATE: 'deduplicate',
  DEDUPLICATE_ALL: 'deduplicate_all',
  REMOVE_EMPTY_IN_COLUMN: 'remove_empty_in_column',
  DELETE_MATCHING_ROWS: 'delete_matching_rows',
  FIND_REPLACE: 'find_replace',
  CHANGE_CASE: 'change_case',
  RENAME_COLUMN: 'rename_column',
  SPLIT_COLUMN: 'split_column',
  MERGE_COLUMNS: 'merge_columns',
  DELETE_COLUMN: 'delete_column',
  REORDER_COLUMNS: 'reorder_columns',
  NORMALIZE_PHONE: 'normalize_phone',
  NORMALIZE_DATE: 'normalize_date',
};

export function resolveColumnIndex(headers, params = {}) {
  if (typeof params.colIndex === 'number' && params.colIndex >= 0 && params.colIndex < headers.length) {
    return params.colIndex;
  }
  if (params.columnName) {
    return headers.indexOf(params.columnName);
  }
  return -1;
}

/**
 * Deduplicate rows based on a specific column (keeps first occurrence).
 */
export function applyDeduplicate(headers, rows, params = {}) {
  const colIdx = resolveColumnIndex(headers, params);
  if (colIdx === -1) return { headers, rows };

  const caseSensitive = params.caseSensitive === true;
  const ignoreEmpty = params.ignoreEmpty !== false;
  const seen = new Set();
  const nextRows = [];

  for (const row of rows) {
    const raw = String(row[colIdx] ?? '');
    const key = caseSensitive ? raw.trim() : raw.trim().toLowerCase();
    if (ignoreEmpty && key === '') {
      nextRows.push(row);
      continue;
    }
    if (!seen.has(key)) {
      seen.add(key);
      nextRows.push(row);
    }
  }

  return { headers: [...headers], rows: nextRows };
}

/**
 * Remove exact duplicate rows where every column matches (keeps first occurrence).
 */
export function applyDeduplicateAll(headers, rows, params = {}) {
  const caseSensitive = params.caseSensitive === true;
  const seen = new Set();
  const nextRows = [];

  for (const row of rows) {
    const key = JSON.stringify(
      headers.map((_, idx) => {
        const val = String(row[idx] ?? '').trim();
        return caseSensitive ? val : val.toLowerCase();
      })
    );
    if (!seen.has(key)) {
      seen.add(key);
      nextRows.push(row);
    }
  }

  return { headers: [...headers], rows: nextRows };
}

/**
 * Remove rows where the selected column is blank / whitespace-only.
 */
export function applyRemoveEmptyInColumn(headers, rows, params = {}) {
  const colIdx = resolveColumnIndex(headers, params);
  if (colIdx === -1) return { headers, rows };

  const nextRows = rows.filter((row) => String(row[colIdx] ?? '').trim() !== '');
  return { headers: [...headers], rows: nextRows };
}

/**
 * Delete rows where the selected column contains the given text.
 */
export function applyDeleteMatchingRows(headers, rows, params = {}) {
  const colIdx = resolveColumnIndex(headers, params);
  if (colIdx === -1) return { headers, rows };

  const query = String(params.query ?? '').trim().toLowerCase();
  if (!query) return { headers, rows };

  const nextRows = rows.filter((row) => !String(row[colIdx] ?? '').toLowerCase().includes(query));
  return { headers: [...headers], rows: nextRows };
}

/**
 * Find and replace within a specific column.
 */
export function applyFindReplace(headers, rows, params = {}) {
  const colIdx = resolveColumnIndex(headers, params);
  if (colIdx === -1) return { headers, rows };

  const find = String(params.find ?? '');
  const replace = String(params.replace ?? '');
  if (find === '') return { headers, rows };

  const useRegex = params.useRegex === true;
  const caseSensitive = params.caseSensitive === true;

  let matcher = null;
  if (useRegex) {
    try {
      matcher = new RegExp(find, caseSensitive ? 'g' : 'gi');
    } catch {
      return { headers, rows };
    }
  }

  const nextRows = rows.map((row) => {
    const copy = [...row];
    const val = String(copy[colIdx] ?? '');
    if (matcher) {
      copy[colIdx] = val.replace(matcher, replace);
    } else if (caseSensitive) {
      copy[colIdx] = val.split(find).join(replace);
    } else {
      const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      copy[colIdx] = val.replace(new RegExp(escaped, 'gi'), replace);
    }
    return copy;
  });

  return { headers: [...headers], rows: nextRows };
}

/**
 * Change text case ('upper' | 'lower' | 'title') on a column.
 */
export function applyChangeCase(headers, rows, params = {}) {
  const colIdx = resolveColumnIndex(headers, params);
  if (colIdx === -1) return { headers, rows };

  const mode = params.mode || 'title';
  const nextRows = rows.map((row) => {
    const copy = [...row];
    const val = String(copy[colIdx] ?? '');
    if (mode === 'upper') {
      copy[colIdx] = val.toUpperCase();
    } else if (mode === 'lower') {
      copy[colIdx] = val.toLowerCase();
    } else {
      copy[colIdx] = val.replace(/\S+/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
    }
    return copy;
  });

  return { headers: [...headers], rows: nextRows };
}

/**
 * Rename a column header.
 */
export function applyRenameColumn(headers, rows, params = {}) {
  const colIdx = resolveColumnIndex(headers, params);
  const newName = String(params.newName ?? '').trim();
  if (colIdx === -1 || !newName) return { headers, rows };

  const nextHeaders = [...headers];
  nextHeaders[colIdx] = newName;
  return { headers: nextHeaders, rows: rows.map((r) => [...r]) };
}

/**
 * Split one column into two columns using a delimiter.
 */
export function applySplitColumn(headers, rows, params = {}) {
  const colIdx = resolveColumnIndex(headers, params);
  if (colIdx === -1) return { headers, rows };

  const delimiter = String(params.delimiter ?? ' ');
  const baseName = headers[colIdx] || 'column';
  const leftName = params.leftName || `${baseName}_1`;
  const rightName = params.rightName || `${baseName}_2`;

  const nextHeaders = [
    ...headers.slice(0, colIdx),
    leftName,
    rightName,
    ...headers.slice(colIdx + 1),
  ];

  const nextRows = rows.map((row) => {
    const val = String(row[colIdx] ?? '');
    const splitIdx = delimiter === '' ? -1 : val.indexOf(delimiter);
    const left = splitIdx === -1 ? val : val.slice(0, splitIdx).trim();
    const right = splitIdx === -1 ? '' : val.slice(splitIdx + delimiter.length).trim();
    return [
      ...row.slice(0, colIdx),
      left,
      right,
      ...row.slice(colIdx + 1),
    ];
  });

  return { headers: nextHeaders, rows: nextRows };
}

/**
 * Merge a second column into the selected column with a separator.
 */
export function applyMergeColumns(headers, rows, params = {}) {
  const colIdx = resolveColumnIndex(headers, params);
  const targetIdx = typeof params.targetColIndex === 'number'
    ? params.targetColIndex
    : headers.indexOf(params.targetColumnName);
  if (colIdx === -1 || targetIdx === -1 || colIdx === targetIdx) return { headers, rows };

  const separator = String(params.separator ?? ' ');
  const newName = String(params.newName ?? '').trim() || `${headers[colIdx]} & ${headers[targetIdx]}`;

  const nextHeaders = headers
    .map((h, i) => (i === colIdx ? newName : h))
    .filter((_, i) => i !== targetIdx);

  const nextRows = rows.map((row) => {
    const a = String(row[colIdx] ?? '').trim();
    const b = String(row[targetIdx] ?? '').trim();
    const merged = [a, b].filter(Boolean).join(separator);
    return row
      .map((cell, i) => (i === colIdx ? merged : cell))
      .filter((_, i) => i !== targetIdx);
  });

  return { headers: nextHeaders, rows: nextRows };
}

/**
 * Delete a column by index or name.
 */
export function applyDeleteColumn(headers, rows, params = {}) {
  const colIdx = resolveColumnIndex(headers, params);
  if (colIdx === -1) return { headers, rows };

  const nextHeaders = [...headers.slice(0, colIdx), ...headers.slice(colIdx + 1)];
  const nextRows = rows.map((row) => [...row.slice(0, colIdx), ...row.slice(colIdx + 1)]);
  return { headers: nextHeaders, rows: nextRows };
}

/**
 * Reorder columns using an array of target indices `order: number[]`.
 */
export function applyReorderColumns(headers, rows, params = {}) {
  const order = Array.isArray(params.order) ? params.order : null;
  if (!order || order.length !== headers.length) return { headers, rows };

  const nextHeaders = order.map((idx) => headers[idx]);
  const nextRows = rows.map((row) => order.map((idx) => row[idx] ?? ''));
  return { headers: nextHeaders, rows: nextRows };
}

/**
 * Normalize phone numbers: strips spaces/dashes/parens/dots while preserving leading zeros or '+' country prefix.
 */
export function normalizePhoneValue(value, params = {}) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';

  const hasPlus = raw.startsWith('+');
  const digits = raw.replace(/\D/g, '');
  if (!digits) return raw;

  if (hasPlus) {
    return `+${digits}`;
  }

  if (params.defaultCountryCode) {
    const cc = String(params.defaultCountryCode).replace(/^\+?/, '');
    if (digits.startsWith('0')) {
      return `+${cc}${digits.slice(1)}`;
    }
    if (digits.startsWith(cc)) {
      return `+${digits}`;
    }
  }

  return digits;
}

export function applyNormalizePhone(headers, rows, params = {}) {
  const colIdx = resolveColumnIndex(headers, params);
  if (colIdx === -1) return { headers, rows };

  const nextRows = rows.map((row) => {
    const copy = [...row];
    copy[colIdx] = normalizePhoneValue(copy[colIdx], params);
    return copy;
  });

  return { headers: [...headers], rows: nextRows };
}

/**
 * Normalize common date formats to ISO YYYY-MM-DD.
 */
export function normalizeDateValue(value, params = {}) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';

  const dayFirst = params.dayFirst !== false;

  const isoMatch = raw.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s].*)?$/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    if (isValidYMD(Number(y), Number(m), Number(d))) {
      return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    }
  }

  const slashMatch = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (slashMatch) {
    const p1 = Number(slashMatch[1]);
    const p2 = Number(slashMatch[2]);
    const year = Number(slashMatch[3]);
    let month, day;
    if (dayFirst) {
      day = p1;
      month = p2;
      if (month > 12 && day <= 12) {
        month = p1;
        day = p2;
      }
    } else {
      month = p1;
      day = p2;
      if (month > 12 && day <= 12) {
        day = p1;
        month = p2;
      }
    }
    if (isValidYMD(year, month, day)) {
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }

  const parsed = Date.parse(raw);
  if (!Number.isNaN(parsed)) {
    const dt = new Date(parsed);
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const d = String(dt.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  return raw;
}

function isValidYMD(y, m, d) {
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function applyNormalizeDate(headers, rows, params = {}) {
  const colIdx = resolveColumnIndex(headers, params);
  if (colIdx === -1) return { headers, rows };

  const nextRows = rows.map((row) => {
    const copy = [...row];
    copy[colIdx] = normalizeDateValue(copy[colIdx], params);
    return copy;
  });

  return { headers: [...headers], rows: nextRows };
}

/**
 * Execute a column rule by type.
 */
export function runColumnRule(rule, headers, rows) {
  switch (rule.type) {
    case COLUMN_RULE_TYPES.DEDUPLICATE:
      return applyDeduplicate(headers, rows, rule.params);
    case COLUMN_RULE_TYPES.DEDUPLICATE_ALL:
      return applyDeduplicateAll(headers, rows, rule.params);
    case COLUMN_RULE_TYPES.REMOVE_EMPTY_IN_COLUMN:
      return applyRemoveEmptyInColumn(headers, rows, rule.params);
    case COLUMN_RULE_TYPES.DELETE_MATCHING_ROWS:
      return applyDeleteMatchingRows(headers, rows, rule.params);
    case COLUMN_RULE_TYPES.FIND_REPLACE:
      return applyFindReplace(headers, rows, rule.params);
    case COLUMN_RULE_TYPES.CHANGE_CASE:
      return applyChangeCase(headers, rows, rule.params);
    case COLUMN_RULE_TYPES.RENAME_COLUMN:
      return applyRenameColumn(headers, rows, rule.params);
    case COLUMN_RULE_TYPES.SPLIT_COLUMN:
      return applySplitColumn(headers, rows, rule.params);
    case COLUMN_RULE_TYPES.MERGE_COLUMNS:
      return applyMergeColumns(headers, rows, rule.params);
    case COLUMN_RULE_TYPES.DELETE_COLUMN:
      return applyDeleteColumn(headers, rows, rule.params);
    case COLUMN_RULE_TYPES.REORDER_COLUMNS:
      return applyReorderColumns(headers, rows, rule.params);
    case COLUMN_RULE_TYPES.NORMALIZE_PHONE:
      return applyNormalizePhone(headers, rows, rule.params);
    case COLUMN_RULE_TYPES.NORMALIZE_DATE:
      return applyNormalizeDate(headers, rows, rule.params);
    default:
      return { headers, rows };
  }
}