import { GLOBAL_RULE_TYPES } from '../core/rules/globalRules.js';
import { COLUMN_RULE_TYPES } from '../core/rules/columnRules.js';
import { t } from '../i18n.js';

/**
 * Clean Basic vs. Advanced 1 -> 2 workflow toolbar:
 * - Card 1: 1. Quick Clean (All Data) with 2 essential ON/OFF switches
 * - Card 2: 2. Fix a Column (Basic actions visible, Advanced inside "More tools ▾")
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

  const selectedIdx = Math.min(Math.max(0, state.ui.selectedColumnIndex || 0), Math.max(0, headers.length - 1));
  const columnOptions = headers
    .map((h, i) => `<option value="${i}" ${i === selectedIdx ? 'selected' : ''}>${escapeHtml(h)}</option>`)
    .join('');

  const snakeEnabled = isGlobalEnabled(GLOBAL_RULE_TYPES.SNAKE_CASE_HEADERS);
  const columnRules = rules.filter((r) => r.scope === 'column');

  container.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <!-- 1. Quick Clean (All Data) -->
      <div class="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-3">
        <h2 class="text-xs font-semibold uppercase tracking-wider text-slate-500">${t('quickCleanTitle')}</h2>
        <div class="flex flex-col gap-2">
          ${renderSwitchRow(GLOBAL_RULE_TYPES.TRIM_WHITESPACE, t('ruleTrim'), isGlobalEnabled(GLOBAL_RULE_TYPES.TRIM_WHITESPACE))}
          ${renderSwitchRow(GLOBAL_RULE_TYPES.DELETE_EMPTY_ROWS, t('ruleEmptyRows'), isGlobalEnabled(GLOBAL_RULE_TYPES.DELETE_EMPTY_ROWS))}
        </div>
      </div>

      <!-- 2. Fix a Column -->
      <div class="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-xs font-semibold uppercase tracking-wider text-slate-500">${t('fixColumnTitle')}:</h2>
            <select id="sb-col-select" class="text-xs font-medium border border-slate-300 rounded-md px-2.5 py-1.5 bg-slate-50 text-slate-900">
              ${columnOptions}
            </select>
          </div>
          <span class="text-[11px] text-slate-400">${t('fixColumnHint')}</span>
        </div>

        <!-- Basic Grouped Actions + Advanced "More tools ▾" -->
        <div class="flex flex-wrap items-center gap-2">
          <div class="relative">
            <button id="sb-clean-menu-btn" type="button" class="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 inline-flex items-center gap-1.5">
              <span>${t('groupClean')}</span><span class="text-[10px]">&#9662;</span>
            </button>
            <div id="sb-clean-menu" class="hidden absolute left-0 mt-1 w-60 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-30 text-xs">
              <button type="button" data-col-action="${COLUMN_RULE_TYPES.DEDUPLICATE}" class="w-full text-left px-3 py-1.5 hover:bg-slate-50 text-slate-800">${t('btnDeduplicate')}</button>
              <button type="button" data-col-action="${COLUMN_RULE_TYPES.DEDUPLICATE_ALL}" class="w-full text-left px-3 py-1.5 hover:bg-slate-50 text-slate-800">${t('btnDeduplicateAll')}</button>
              <div class="my-1 border-t border-slate-100"></div>
              <button type="button" data-col-action="${COLUMN_RULE_TYPES.NORMALIZE_PHONE}" class="w-full text-left px-3 py-1.5 hover:bg-slate-50 text-slate-800">${t('btnPhone')}</button>
              <button type="button" data-col-action="${COLUMN_RULE_TYPES.NORMALIZE_DATE}" class="w-full text-left px-3 py-1.5 hover:bg-slate-50 text-slate-800">${t('btnDate')}</button>
              <button type="button" data-col-action="${COLUMN_RULE_TYPES.REMOVE_EMPTY_IN_COLUMN}" class="w-full text-left px-3 py-1.5 hover:bg-slate-50 text-slate-800">${t('btnRemoveEmptyCol')}</button>
            </div>
          </div>

          <div class="relative">
            <button id="sb-case-menu-btn" type="button" class="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 inline-flex items-center gap-1.5">
              <span>${t('groupCase')}</span><span class="text-[10px]">&#9662;</span>
            </button>
            <div id="sb-case-menu" class="hidden absolute left-0 mt-1 w-44 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-30 text-xs">
              <button type="button" data-col-action="case-title" class="w-full text-left px-3 py-1.5 hover:bg-slate-50 text-slate-800">${t('btnTitleCase')}</button>
              <button type="button" data-col-action="case-lower" class="w-full text-left px-3 py-1.5 hover:bg-slate-50 text-slate-800">${t('btnLowerCase')}</button>
              <button type="button" data-col-action="case-upper" class="w-full text-left px-3 py-1.5 hover:bg-slate-50 text-slate-800">${t('btnUpperCase')}</button>
            </div>
          </div>

          <div class="relative">
            <button id="sb-more-menu-btn" type="button" class="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 inline-flex items-center gap-1.5">
              <span>${t('groupMore')}</span><span class="text-[10px]">&#9662;</span>
            </button>
            <div id="sb-more-menu" class="hidden absolute left-0 mt-1 w-64 bg-white border border-slate-200 rounded-lg shadow-lg py-1.5 z-30 text-xs">
              <button type="button" data-global-rule="${GLOBAL_RULE_TYPES.SNAKE_CASE_HEADERS}" class="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center justify-between gap-2 text-slate-800">
                <span>${t('ruleSnakeCase')}</span>
                <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded ${snakeEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}">${snakeEnabled ? 'ON' : 'OFF'}</span>
              </button>
              <div class="my-1 border-t border-slate-100"></div>
              <button type="button" data-col-action="${COLUMN_RULE_TYPES.RENAME_COLUMN}" class="w-full text-left px-3 py-1.5 hover:bg-slate-50 text-slate-800">${t('btnRenameCol')}</button>
              <div class="flex items-center justify-between px-3 py-1.5 gap-2">
                <span class="text-slate-600">${t('labelMoveCol')}</span>
                <div class="flex items-center gap-1">
                  <button type="button" data-col-action="move-left" ${selectedIdx <= 0 ? 'disabled' : ''} class="px-2 py-0.5 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-40">&larr; ${t('btnMoveLeft')}</button>
                  <button type="button" data-col-action="move-right" ${selectedIdx >= headers.length - 1 ? 'disabled' : ''} class="px-2 py-0.5 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-40">${t('btnMoveRight')} &rarr;</button>
                </div>
              </div>
              <button type="button" data-col-action="${COLUMN_RULE_TYPES.SPLIT_COLUMN}" class="w-full text-left px-3 py-1.5 hover:bg-slate-50 text-slate-800">${t('btnSplit')}</button>
              <button type="button" data-col-action="${COLUMN_RULE_TYPES.MERGE_COLUMNS}" ${headers.length < 2 ? 'disabled' : ''} class="w-full text-left px-3 py-1.5 hover:bg-slate-50 text-slate-800 disabled:opacity-40">${t('btnMergeCols')}</button>
              <div class="my-1 border-t border-slate-100"></div>
              <button type="button" data-col-action="${COLUMN_RULE_TYPES.DELETE_MATCHING_ROWS}" class="w-full text-left px-3 py-1.5 hover:bg-rose-50 text-rose-700">${t('btnDeleteMatching')}</button>
            </div>
          </div>

          <button type="button" data-col-action="${COLUMN_RULE_TYPES.DELETE_COLUMN}" class="px-3 py-1.5 text-xs font-medium rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 ml-auto">
            ${t('btnDeleteCol')}
          </button>
        </div>

        <!-- Clean Find & Replace Row -->
        <div class="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 pt-1">
          <input id="sb-find-input" type="text" placeholder="${t('placeholderFind')}" class="text-xs border border-slate-300 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30" />
          <input id="sb-replace-input" type="text" placeholder="${t('placeholderReplace')}" class="text-xs border border-slate-300 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30" />
          <button id="sb-find-replace-btn" type="button" class="px-4 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-900 text-white transition">
            ${t('btnApply')}
          </button>
        </div>

        <!-- Active Column Rule Pills -->
        ${
          columnRules.length > 0
            ? `<div class="border-t border-slate-100 pt-2.5 flex flex-wrap items-center gap-1.5">
                <span class="text-[11px] text-slate-500 mr-1">${t('pipelineLabel')}:</span>
                ${columnRules
                  .map(
                    (r) => `
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs bg-emerald-50 text-emerald-800 border border-emerald-200">
                      <span>${escapeHtml(r.label)}</span>
                      <button type="button" data-remove-rule="${escapeHtml(r.id)}" class="text-emerald-600 hover:text-rose-600 font-bold" title="${t('removeRuleTitle')}">&times;</button>
                    </span>
                  `
                  )
                  .join('')}
              </div>`
            : ''
        }
      </div>
    </div>
  `;

  // Wire global toggles (both switches and More tools menu item)
  container.querySelectorAll('[data-global-rule]').forEach((btn) => {
    btn.addEventListener('click', () => {
      handlers.onToggleGlobalRule(btn.getAttribute('data-global-rule'));
    });
  });

  // Wire dropdown menus
  const menus = [
    { btn: container.querySelector('#sb-clean-menu-btn'), el: container.querySelector('#sb-clean-menu') },
    { btn: container.querySelector('#sb-case-menu-btn'), el: container.querySelector('#sb-case-menu') },
    { btn: container.querySelector('#sb-more-menu-btn'), el: container.querySelector('#sb-more-menu') },
  ];

  const hideAllMenus = () => menus.forEach(({ el }) => el?.classList.add('hidden'));

  menus.forEach(({ btn, el }) => {
    btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const willShow = el?.classList.contains('hidden');
      hideAllMenus();
      if (willShow) el?.classList.remove('hidden');
    });
  });

  const closeMenus = (e) => {
    if (!container.contains(e.target)) {
      hideAllMenus();
      document.removeEventListener('click', closeMenus);
    }
  };
  menus.forEach(({ btn }) =>
    btn?.addEventListener('click', () => setTimeout(() => document.addEventListener('click', closeMenus), 0))
  );

  // Wire column selector
  const colSelect = container.querySelector('#sb-col-select');
  colSelect?.addEventListener('change', (e) => {
    handlers.onSelectColumn(Number(e.target.value));
  });

  // Wire column actions
  container.querySelectorAll('[data-col-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      hideAllMenus();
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
}

function renderSwitchRow(type, label, active) {
  return `
    <button
      type="button"
      role="switch"
      aria-checked="${active ? 'true' : 'false'}"
      data-global-rule="${type}"
      class="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg border transition text-left ${
        active
          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
      }"
    >
      <span class="text-xs font-medium">${label}</span>
      <span class="relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
        active ? 'bg-emerald-500' : 'bg-slate-300'
      }">
        <span class="inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
          active ? 'translate-x-4 ml-0.5' : 'translate-x-0.5'
        }"></span>
      </span>
    </button>
  `;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}