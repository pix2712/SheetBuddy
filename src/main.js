import { store } from './state/store.js';
import { parseFile } from './core/parser.js';
import { runPipeline } from './core/pipeline.js';
import { validateDataset } from './core/validator.js';
import {
  exportExcelSafeCSV,
  exportStandardCSV,
  exportJSON,
  exportXLSXBuffer,
  generateChangeSummary,
  triggerBrowserDownload,
} from './core/exporter.js';
import { GLOBAL_RULE_TYPES } from './core/rules/globalRules.js';
import { COLUMN_RULE_TYPES } from './core/rules/columnRules.js';
import { loadSampleDataset } from './data/sampleData.js';
import { initDropzone } from './ui/dropzone.js';
import { renderAuditBar } from './ui/auditBar.js';
import { renderToolbar } from './ui/toolbar.js';
import { renderPreviewGrid } from './ui/previewGrid.js';
import { getLang, setLang, applyStaticTranslations, t } from './i18n.js';

const dropzoneEl = document.getElementById('dropzone-container');
const auditBarEl = document.getElementById('auditbar-container');
const toolbarEl = document.getElementById('toolbar-container');
const previewGridEl = document.getElementById('previewgrid-container');
const loadSampleBtn = document.getElementById('btn-load-sample');
const resetAllBtn = document.getElementById('btn-reset-all');

let lastUploadedFile = null;
let parseOptions = { encoding: 'auto', delimiter: 'auto' };

async function loadAndParseFile(file, nextOptions = parseOptions) {
  lastUploadedFile = file;
  parseOptions = { ...parseOptions, ...nextOptions };
  const { fileMeta, rawData } = await parseFile(file, {
    Papa: window.Papa,
    XLSX: window.XLSX,
    encoding: parseOptions.encoding,
    delimiter: parseOptions.delimiter,
  });
  recomputeAndSet(rawData, fileMeta, defaultGlobalRules(), {
    page: 1,
    selectedColumnIndex: 0,
    sortColumn: null,
    sortDirection: null,
  });
}

function syncLangButton() {
  const btn = document.getElementById('btn-lang-toggle');
  if (btn) btn.textContent = getLang() === 'en' ? 'VI' : 'EN';
}

function recomputeAndSet(rawData, fileMeta, rules, uiOverrides = {}) {
  const cleaned = runPipeline(rawData, rules);
  const validation = validateDataset(rawData, cleaned);

  const inputRows = rawData ? rawData.rows.length : 0;
  const outputRows = cleaned.rows.length;
  const audit = {
    inputRows,
    removedRows: Math.max(0, inputRows - outputRows),
    outputRows,
    modifiedCells: cleaned.cellDiffs.size,
    malformedCount: validation.malformedRows.length,
    formulaGuardCount: validation.formulaInjectionCells.length,
    activeRuleCount: cleaned.activeRuleCount,
  };

  store.setState((prev) => ({
    ...prev,
    fileMeta,
    rawData,
    rules,
    cleanedData: cleaned,
    validation,
    audit,
    ui: { ...prev.ui, ...uiOverrides },
  }));
}

function defaultGlobalRules() {
  return [
    {
      id: 'global-trim',
      scope: 'global',
      type: GLOBAL_RULE_TYPES.TRIM_WHITESPACE,
      label: 'Trim Whitespace',
      enabled: true,
      params: {},
    },
    {
      id: 'global-empty-rows',
      scope: 'global',
      type: GLOBAL_RULE_TYPES.DELETE_EMPTY_ROWS,
      label: 'Delete Empty Rows',
      enabled: true,
      params: {},
    },
  ];
}

const dropzoneApi = initDropzone(dropzoneEl, {
  async onFileSelected(file) {
    try {
      await loadAndParseFile(file, { encoding: 'auto', delimiter: 'auto' });
    } catch (err) {
      alert(`${t('parseError')} ${err.message}`);
    }
  },
});

loadSampleBtn?.addEventListener('click', () => {
  lastUploadedFile = null;
  parseOptions = { encoding: 'auto', delimiter: 'auto' };
  const { fileMeta, rawData } = loadSampleDataset(window.Papa);
  recomputeAndSet(rawData, fileMeta, defaultGlobalRules(), {
    page: 1,
    selectedColumnIndex: 0,
    sortColumn: null,
    sortDirection: null,
  });
});

resetAllBtn?.addEventListener('click', () => {
  lastUploadedFile = null;
  parseOptions = { encoding: 'auto', delimiter: 'auto' };
  store.reset();
});

const auditBarHandlers = {
  onChangeFile() {
    dropzoneApi.triggerFilePicker();
  },
  async onChangeEncoding(encoding) {
    if (!lastUploadedFile) return;
    try {
      await loadAndParseFile(lastUploadedFile, { encoding });
    } catch (err) {
      alert(`${t('parseError')} ${err.message}`);
    }
  },
  async onChangeDelimiter(delimiter) {
    if (!lastUploadedFile) return;
    try {
      await loadAndParseFile(lastUploadedFile, { delimiter });
    } catch (err) {
      alert(`${t('parseError')} ${err.message}`);
    }
  },
  onExport(format) {
    const state = store.getState();
    const { headers, rows } = state.cleanedData;
    const baseName = (state.fileMeta?.name || 'sheetbuddy').replace(/\.[^.]+$/, '');

    if (format === 'excel-csv') {
      const csv = exportExcelSafeCSV(headers, rows);
      triggerBrowserDownload(csv, `${baseName}-cleaned-excel-safe.csv`, 'text/csv;charset=utf-8');
    } else if (format === 'csv') {
      const csv = exportStandardCSV(headers, rows);
      triggerBrowserDownload(csv, `${baseName}-cleaned.csv`, 'text/csv;charset=utf-8');
    } else if (format === 'json') {
      const json = exportJSON(headers, rows);
      triggerBrowserDownload(json, `${baseName}-cleaned.json`, 'application/json;charset=utf-8');
    } else if (format === 'xlsx') {
      const buf = exportXLSXBuffer(headers, rows, { XLSX: window.XLSX });
      triggerBrowserDownload(
        buf,
        `${baseName}-cleaned.xlsx`,
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
    } else if (format === 'summary') {
      const md = generateChangeSummary(state);
      triggerBrowserDownload(md, `${baseName}-change-summary.md`, 'text/markdown;charset=utf-8');
    }
  },
};

const toolbarHandlers = {
  onToggleGlobalRule(ruleType) {
    const state = store.getState();
    const existing = state.rules.find((r) => r.scope === 'global' && r.type === ruleType);
    let nextRules;
    if (existing) {
      nextRules = state.rules.map((r) =>
        r.id === existing.id ? { ...r, enabled: !r.enabled } : r
      );
    } else {
      nextRules = [
        ...state.rules,
        {
          id: `global-${ruleType}`,
          scope: 'global',
          type: ruleType,
          label: ruleType,
          enabled: true,
          params: {},
        },
      ];
    }
    recomputeAndSet(state.rawData, state.fileMeta, nextRules);
  },

  onSelectColumn(colIndex) {
    store.setState((prev) => ({
      ...prev,
      ui: { ...prev.ui, selectedColumnIndex: colIndex },
    }));
  },

  onAddColumnAction(action, payload) {
    const state = store.getState();
    let type = action;
    let label = '';
    let params = { ...payload };

    if (action === 'case-title' || action === 'case-lower' || action === 'case-upper') {
      type = COLUMN_RULE_TYPES.CHANGE_CASE;
      const mode = action.split('-')[1];
      params.mode = mode;
      label = `${mode} case (${payload.columnName})`;
    } else if (action === COLUMN_RULE_TYPES.NORMALIZE_PHONE) {
      label = `Fix Phone (${payload.columnName})`;
    } else if (action === COLUMN_RULE_TYPES.NORMALIZE_DATE) {
      label = `Standardize Date (${payload.columnName})`;
    } else if (action === COLUMN_RULE_TYPES.DEDUPLICATE) {
      label = `Remove Duplicates (${payload.columnName})`;
    } else if (action === COLUMN_RULE_TYPES.SPLIT_COLUMN) {
      const delim = window.prompt(t('promptSplitDelimiter'), ' ');
      if (delim === null) return;
      params.delimiter = delim;
      label = `Split "${payload.columnName}" on "${delim}"`;
    } else if (action === COLUMN_RULE_TYPES.DELETE_COLUMN) {
      label = `Delete Column (${payload.columnName})`;
    } else if (action === COLUMN_RULE_TYPES.FIND_REPLACE) {
      label = `Replace "${payload.find}" → "${payload.replace}" (${payload.columnName})`;
    }

    const newRule = {
      id: `col-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      scope: 'column',
      type,
      label,
      enabled: true,
      params,
    };

    recomputeAndSet(state.rawData, state.fileMeta, [...state.rules, newRule], { page: 1 });
  },

  onRemoveRule(ruleId) {
    const state = store.getState();
    const nextRules = state.rules.filter((r) => r.id !== ruleId);
    recomputeAndSet(state.rawData, state.fileMeta, nextRules, { page: 1 });
  },
};

const gridHandlers = {
  onSelectColumn(colIndex) {
    store.setState((prev) => ({
      ...prev,
      ui: { ...prev.ui, selectedColumnIndex: colIndex },
    }));
  },
  onSort(colIndex) {
    store.setState((prev) => {
      let nextDir = 'asc';
      let nextCol = colIndex;
      if (prev.ui.sortColumn === colIndex) {
        if (prev.ui.sortDirection === 'asc') nextDir = 'desc';
        else {
          nextDir = null;
          nextCol = null;
        }
      }
      return {
        ...prev,
        ui: { ...prev.ui, sortColumn: nextCol, sortDirection: nextDir, page: 1 },
      };
    });
  },
  onToggleDiffOnly(checked) {
    store.setState((prev) => ({
      ...prev,
      ui: { ...prev.ui, showDiffOnly: checked, page: 1 },
    }));
  },
  onPageChange(nextPage) {
    store.setState((prev) => ({
      ...prev,
      ui: { ...prev.ui, page: nextPage },
    }));
  },
};

function renderAll(state) {
  const hasData = Boolean(state.rawData);
  dropzoneApi.setCompact(hasData);
  resetAllBtn?.classList.toggle('hidden', !hasData);
  renderAuditBar(auditBarEl, state, auditBarHandlers);
  renderToolbar(toolbarEl, state, toolbarHandlers);
  renderPreviewGrid(previewGridEl, state, gridHandlers);
}

document.getElementById('btn-lang-toggle')?.addEventListener('click', () => {
  setLang(getLang() === 'en' ? 'vi' : 'en');
  syncLangButton();
  applyStaticTranslations();
  dropzoneApi.refresh();
  renderAll(store.getState());
});

store.subscribe(renderAll);

// Initialize language on startup
setLang(getLang());
syncLangButton();
applyStaticTranslations();