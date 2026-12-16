import { GLOBAL_RULE_TYPES } from '../core/rules/globalRules.js';
import { COLUMN_RULE_TYPES } from '../core/rules/columnRules.js';

/**
 * Toolbar for global hygiene toggles, column-level rule builder, active rules list, and export actions.
 */
export function renderToolbar(container, state, handlers) {
  if (!state.rawData) {
    container.classList.add('hidden');
    container.innerHTML = '';
    return;
  }

  container.classList.remove('hidden');
  const headers = state.cleanedData.headers.length ? state.cleanedData.headers : state.rawData.headers;
  const rules = state.rules || [];

  const isGlobalEnabled = (type) =>
    rules.some((r) => r.scope === 'global' && r.type === type && r.enabled !== false);

  const columnOptions = headers
    .map((h, i) => `<option value="${i}" ${i === state.ui.selectedColumnIndex ? 'selected' : ''}>${escapeHtml(h)}</option>`)
    .join('');

  const columnRules = rules.filter((r) => r.scope === 'column');

  container.innerHTML = `
    <div class="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-4">
      <!-- Top Row: Global Hygiene + Export -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-xs font-semibold uppercase tracking-wider text-slate-500 mr-1">Global Hygiene:</span>
          ${renderToggleBtn(GLOBAL_RULE_TYPES.TRIM_WHITESPACE, 'Trim Whitespace', isGlobalEnabled(GLOBAL_RULE_TYPES.TRIM_WHITESPACE))}
          ${renderToggleBtn(GLOBAL_RULE_TYPES.DELETE_EMPTY_ROWS, 'Delete Empty Rows', isGlobalEnabled(GLOBAL_RULE_TYPES.DELETE_EMPTY_ROWS))}
          ${renderToggleBtn(GLOBAL_RULE_TYPES.SNAKE_CASE_HEADERS, 'snake_case Headers', isGlobalEnabled(GLOBAL_RULE_TYPES.SNAKE_CASE_HEADERS))}
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span class="text-xs font-semibold uppercase tracking-wider text-slate-500 mr-1">Export:</span>
          <button data-export="excel-csv" class="px-3 py-1.5 text-xs font-medium rounded-md bg-emerald-600 hover:bg-emerald-700 text-white transition">
            Excel-Safe CSV
          </button>
          <button data-export="csv" class="px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition">
            Standard CSV
          </button>
          <button data-export="xlsx" class="px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition">
            XLSX
          </button>
          <button data-export="json" class="px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition">
            JSON
          </button>
          <button data-export="summary" class="px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition">
            Change Summary
          </button>
        </div>
      </div>

      <!-- Second Row: Column Actions -->
      <div class="border-t border-slate-100 pt-3 flex flex-wrap items-center gap-2">
        <span class="text-xs font-semibold uppercase tracking-wider text-slate-500 mr-1">Column Action:</span>
        <select id="sb-col-select" class="text-xs border border-slate-300 rounded-md px-2.5 py-1.5 bg-white text-slate-800">
          ${columnOptions}
        </select>

        <button data-col-action="${COLUMN_RULE_TYPES.NORMALIZE_PHONE}" class="px-2.5 py-1.5 text-xs rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-700">
          Normalize Phone
        </button>
        <button data-col-action="${COLUMN_RULE_TYPES.NORMALIZE_DATE}" class="px-2.5 py-1.5 text-xs rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-700">
          Normalize Date (ISO)
        </button>
        <button data-col-action="${COLUMN_RULE_TYPES.DEDUPLICATE}" class="px-2.5 py-1.5 text-xs rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-700">
          Deduplicate Rows
        </button>
        <button data-col-action="case-title" class="px-2.5 py-1.5 text-xs rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-700">
          Title Case
        </button>
        <button data-col-action="case-lower" class="px-2.5 py-1.5 text-xs rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-700">
          lowercase
        </button>
        <button data-col-action="case-upper" class="px-2.5 py-1.5 text-xs rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-700">
          UPPERCASE
        </button>
        <button data-col-action="${COLUMN_RULE_TYPES.SPLIT_COLUMN}" class="px-2.5 py-1.5 text-xs rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-700">
          Split Column
        </button>
        <button data-col-action="${COLUMN_RULE_TYPES.DELETE_COLUMN}" class="px-2.5 py-1.5 text-xs rounded-md bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700">
          Delete Column
        </button>

        <!-- Inline Find & Replace -->
        <div class="flex items-center gap-1 ml-auto">
          <input id="sb-find-input" type="text" placeholder="Find..." class="text-xs border border-slate-300 rounded-md px-2 py-1.5 w-24" />
          <input id="sb-replace-input" type="text" placeholder="Replace..." class="text-xs border border-slate-300 rounded-md px-2 py-1.5 w-24" />
          <button id="sb-find-replace-btn" class="px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-800 hover:bg-slate-900 text-white">
            Replace
          </button>
        </div>
      </div>

      <!-- Active Column Rules Chips -->
      ${
        columnRules.length > 0
          ? `<div class="border-t border-slate-100 pt-2.5 flex flex-wrap items-center gap-1.5">
              <span class="text-xs text-slate-500 mr-1">Pipeline:</span>
              ${columnRules
                .map(
                  (r) => `
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs bg-emerald-50 text-emerald-800 border border-emerald-200">
                    <span>${escapeHtml(r.label)}</span>
                    <button data-remove-rule="${escapeHtml(r.id)}" class="text-emerald-600 hover:text-rose-600 font-bold" title="Remove rule">&times;</button>
                  </span>
                `
                )
                .join('')}
            </div>`
          : ''
      }
    </div>
  `;

  // Wire global toggles
  container.querySelectorAll('[data-global-rule]').forEach((btn) => {
    btn.addEventListener('click', () => {
      handlers.onToggleGlobalRule(btn.getAttribute('data-global-rule'));
    });
  });

  // Wire column selector
  const colSelect = container.querySelector('#sb-col-select');
  colSelect?.addEventListener('change', (e) => {
    handlers.onSelectColumn(Number(e.target.value));
  });

  // Wire column actions
  container.querySelectorAll('[data-col-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-col-action');
      const colIndex = Number(colSelect?.value || 0);
      const columnName = headers[colIndex];
      handlers.onAddColumnAction(action, { colIndex, columnName });
    });
  });

  // Wire Find & Replace
  container.querySelector('#sb-find-replace-btn')?.addEventListener('click', () => {
    const find = container.querySelector('#sb-find-input')?.value ?? '';
    const replace = container.querySelector('#sb-replace-input')?.value ?? '';
    if (!find) return;
    const colIndex = Number(colSelect?.value || 0);
    const columnName = headers[colIndex];
    handlers.onAddColumnAction(COLUMN_RULE_TYPES.FIND_REPLACE, { colIndex, columnName, find, replace });
  });

  // Wire rule removal
  container.querySelectorAll('[data-remove-rule]').forEach((btn) => {
    btn.addEventListener('click', () => {
      handlers.onRemoveRule(btn.getAttribute('data-remove-rule'));
    });
  });

  // Wire exports
  container.querySelectorAll('[data-export]').forEach((btn) => {
    btn.addEventListener('click', () => {
      handlers.onExport(btn.getAttribute('data-export'));
    });
  });
}

function renderToggleBtn(type, label, active) {
  const classes = active
    ? 'bg-emerald-600 text-white border-emerald-600'
    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100';
  return `<button data-global-rule="${type}" class="px-2.5 py-1.5 text-xs font-medium rounded-md border transition ${classes}">${label}</button>`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
