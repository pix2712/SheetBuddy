import { runGlobalRule, GLOBAL_RULE_TYPES } from './rules/globalRules.js';
import { runColumnRule, COLUMN_RULE_TYPES, resolveColumnIndex } from './rules/columnRules.js';

/**
 * Non-destructive rule pipeline.
 * Takes rawData ({ headers, rows }) and rules[], and produces cleanedData + cellDiffs + headerDiffs.
 */
export function runPipeline(rawData, rules = []) {
  if (!rawData || !Array.isArray(rawData.headers) || !Array.isArray(rawData.rows)) {
    return {
      headers: [],
      rows: [],
      cellDiffs: new Map(),
      headerDiffs: new Map(),
      rowOrigin: [],
      activeRuleCount: 0,
    };
  }

  let currentHeaders = [...rawData.headers];
  let currentRows = rawData.rows.map((r) => [...r]);
  let rowOrigin = rawData.rows.map((_, i) => i);
  let colOrigin = rawData.headers.map((_, i) => i);

  const enabledRules = rules.filter((r) => r && r.enabled !== false);

  for (const rule of enabledRules) {
    const prevHeaders = currentHeaders;
    const prevRows = currentRows;

    const result =
      rule.scope === 'global'
        ? runGlobalRule(rule, currentHeaders, currentRows)
        : runColumnRule(rule, currentHeaders, currentRows);

    currentHeaders = result.headers;
    currentRows = result.rows;

    // Keep rowOrigin synchronized when row-filtering rules run
    if (rule.type === GLOBAL_RULE_TYPES.DELETE_EMPTY_ROWS) {
      const nextOrigin = [];
      for (let i = 0; i < prevRows.length; i++) {
        if (prevRows[i].some((cell) => String(cell ?? '').trim() !== '')) {
          nextOrigin.push(rowOrigin[i]);
        }
      }
      rowOrigin = nextOrigin;
    } else if (rule.type === COLUMN_RULE_TYPES.DEDUPLICATE) {
      const params = rule.params || {};
      const colIdx = resolveColumnIndex(prevHeaders, params);
      if (colIdx !== -1) {
        const caseSensitive = params.caseSensitive === true;
        const ignoreEmpty = params.ignoreEmpty !== false;
        const seen = new Set();
        const nextOrigin = [];
        for (let i = 0; i < prevRows.length; i++) {
          const raw = String(prevRows[i][colIdx] ?? '');
          const key = caseSensitive ? raw.trim() : raw.trim().toLowerCase();
          if (ignoreEmpty && key === '') {
            nextOrigin.push(rowOrigin[i]);
          } else if (!seen.has(key)) {
            seen.add(key);
            nextOrigin.push(rowOrigin[i]);
          }
        }
        rowOrigin = nextOrigin;
      }
    } else if (rule.type === COLUMN_RULE_TYPES.DEDUPLICATE_ALL) {
      const caseSensitive = rule.params?.caseSensitive === true;
      const seen = new Set();
      const nextOrigin = [];
      for (let i = 0; i < prevRows.length; i++) {
        const key = JSON.stringify(
          prevHeaders.map((_, idx) => {
            const val = String(prevRows[i][idx] ?? '').trim();
            return caseSensitive ? val : val.toLowerCase();
          })
        );
        if (!seen.has(key)) {
          seen.add(key);
          nextOrigin.push(rowOrigin[i]);
        }
      }
      rowOrigin = nextOrigin;
    } else if (rule.type === COLUMN_RULE_TYPES.REMOVE_EMPTY_IN_COLUMN) {
      const colIdx = resolveColumnIndex(prevHeaders, rule.params || {});
      if (colIdx !== -1) {
        const nextOrigin = [];
        for (let i = 0; i < prevRows.length; i++) {
          if (String(prevRows[i][colIdx] ?? '').trim() !== '') {
            nextOrigin.push(rowOrigin[i]);
          }
        }
        rowOrigin = nextOrigin;
      }
    } else if (rule.type === COLUMN_RULE_TYPES.DELETE_MATCHING_ROWS) {
      const params = rule.params || {};
      const colIdx = resolveColumnIndex(prevHeaders, params);
      const query = String(params.query ?? '').trim().toLowerCase();
      if (colIdx !== -1 && query) {
        const nextOrigin = [];
        for (let i = 0; i < prevRows.length; i++) {
          if (!String(prevRows[i][colIdx] ?? '').toLowerCase().includes(query)) {
            nextOrigin.push(rowOrigin[i]);
          }
        }
        rowOrigin = nextOrigin;
      }
    }

    // Keep colOrigin synchronized when column-structure rules run
    if (rule.type === COLUMN_RULE_TYPES.DELETE_COLUMN) {
      const colIdx = resolveColumnIndex(prevHeaders, rule.params || {});
      if (colIdx !== -1) {
        colOrigin = [...colOrigin.slice(0, colIdx), ...colOrigin.slice(colIdx + 1)];
      }
    } else if (rule.type === COLUMN_RULE_TYPES.SPLIT_COLUMN) {
      const colIdx = resolveColumnIndex(prevHeaders, rule.params || {});
      if (colIdx !== -1) {
        colOrigin = [...colOrigin.slice(0, colIdx), null, null, ...colOrigin.slice(colIdx + 1)];
      }
    } else if (rule.type === COLUMN_RULE_TYPES.MERGE_COLUMNS) {
      const params = rule.params || {};
      const colIdx = resolveColumnIndex(prevHeaders, params);
      const targetIdx = typeof params.targetColIndex === 'number'
        ? params.targetColIndex
        : prevHeaders.indexOf(params.targetColumnName);
      if (colIdx !== -1 && targetIdx !== -1 && colIdx !== targetIdx) {
        colOrigin = colOrigin
          .map((orig, i) => (i === colIdx ? null : orig))
          .filter((_, i) => i !== targetIdx);
      }
    } else if (rule.type === COLUMN_RULE_TYPES.REORDER_COLUMNS) {
      const order = Array.isArray(rule.params?.order) ? rule.params.order : null;
      if (order && order.length === prevHeaders.length) {
        colOrigin = order.map((idx) => colOrigin[idx]);
      }
    }
  }

  // Compute headerDiffs and cellDiffs against rawData
  const headerDiffs = new Map();
  for (let c = 0; c < currentHeaders.length; c++) {
    const origC = colOrigin[c];
    if (origC !== null && origC !== undefined) {
      const before = rawData.headers[origC];
      const after = currentHeaders[c];
      if (before !== after) {
        headerDiffs.set(c, { before, after });
      }
    }
  }

  const cellDiffs = new Map();
  for (let r = 0; r < currentRows.length; r++) {
    const origR = rowOrigin[r];
    if (origR === undefined) continue;
    const rawRow = rawData.rows[origR] || [];
    const cleanRow = currentRows[r];
    for (let c = 0; c < currentHeaders.length; c++) {
      const origC = colOrigin[c];
      if (origC === null || origC === undefined) {
        if (cleanRow[c] !== '') {
          cellDiffs.set(`${r}:${c}`, { before: '', after: cleanRow[c] });
        }
      } else {
        const before = rawRow[origC] ?? '';
        const after = cleanRow[c] ?? '';
        if (before !== after) {
          cellDiffs.set(`${r}:${c}`, { before, after });
        }
      }
    }
  }

  return {
    headers: currentHeaders,
    rows: currentRows,
    cellDiffs,
    headerDiffs,
    rowOrigin,
    activeRuleCount: enabledRules.length,
  };
}