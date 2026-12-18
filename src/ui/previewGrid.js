import { isFormulaInjectionRisk } from '../core/validator.js';
import { t } from '../i18n.js';

/**
 * Paginated preview grid with:
 * - Before / After view toggle (rawData vs. cleanedData)
 * - Clickable column headers (selects column in "2. Fix a Column")
 * - Non-destructive sorting (preserves original rowIndex for cellDiffs)
 * - Cell-level diff highlights & Excel-safe formula protection indicators
 */
export function renderPreviewGrid(container, state, handlers) {
  if (!state.rawData) {
    container.classList.add('hidden');
    container.innerHTML = '';
    return;
  }

  container.classList.remove('hidden');

  const {
    page,
    pageSize,
    showDiffOnly,
    selectedColumnIndex = 0,
    sortColumn = null,
    sortDirection = null,
    viewMode = 'after',
  } = state.ui;

  const isBefore = viewMode === 'before';
  const activeData = isBefore ? state.rawData : state.cleanedData;
  const { headers, rows } = activeData;
  const cellDiffs = isBefore ? new Map() : state.cleanedData.cellDiffs;
  const headerDiffs = isBefore ? new Map() : state.cleanedData.headerDiffs;

  // Keep original rowIndex so diff highlights stay accurately aligned when filtering or sorting
  let indexedRows = rows.map((row, idx) => ({ row, rowIndex: idx }));

  if (!isBefore && showDiffOnly) {
    indexedRows = indexedRows.filter(({ rowIndex }) =>
      headers.some((_, cIdx) => cellDiffs.has(`${rowIndex}:${cIdx}`))
    );
  }

  if (sortColumn !== null && sortColumn >= 0 && sortColumn < headers.length && sortDirection) {
    const dir = sortDirection === 'asc' ? 1 : -1;
    indexedRows = [...indexedRows].sort((a, b) => {
      const av = String(a.row[sortColumn] ?? '').trim();
      const bv = String(b.row[sortColumn] ?? '').trim();
      const an = Number(av);
      const bn = Number(bv);
      if (av !== '' && bv !== '' && Number.isFinite(an) && Number.isFinite(bn)) {
        return (an - bn) * dir;
      }
      return av.localeCompare(bv, undefined, { numeric: true, sensitivity: 'base' }) * dir;
    });
  }

  const totalRows = indexedRows.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const pageRows = indexedRows.slice(start, start + pageSize);

  container.innerHTML = `
    <div class="bg-white border ${isBefore ? 'border-slate-300' : 'border-slate-200'} rounded-xl shadow-sm flex flex-col overflow-hidden">
      <!-- Grid Controls -->
      <div class="px-4 py-2.5 border-b border-slate-200 ${isBefore ? 'bg-slate-100' : 'bg-slate-50'} flex flex-wrap items-center justify-between gap-3 text-xs">
        <div class="flex flex-wrap items-center gap-3">
          <!-- Before / After Segmented Toggle -->
          <div class="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 shadow-xs" role="group" aria-label="View mode">
            <button
              type="button"
              data-view-mode="after"
              class="px-2.5 py-1 rounded-md font-medium transition ${
                !isBefore
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }"
            >
              ${t('viewAfter')}
            </button>
            <button
              type="button"
              data-view-mode="before"
              class="px-2.5 py-1 rounded-md font-medium transition ${
                isBefore
                  ? 'bg-slate-800 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }"
            >
              ${t('viewBefore')}
            </button>
          </div>

          ${
            isBefore
              ? `<span class="text-slate-500 italic">${t('viewingOriginalHint')}</span>`
              : `<label class="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 font-medium">
                  <input id="sb-diff-only" type="checkbox" ${showDiffOnly ? 'checked' : ''} class="rounded border-slate-300 text-emerald-600" />
                  ${t('gridDiffOnly')}
                </label>
                <div class="flex items-center gap-3 text-slate-500">
                  <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded diff-cell inline-block"></span> ${t('legendModified')}</span>
                  <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded formula-guarded inline-block border border-violet-300"></span> ${t('legendFormula')}</span>
                </div>`
          }
        </div>

        <div class="flex items-center gap-2 text-slate-600">
          <span>${t('gridShowing')} ${totalRows === 0 ? 0 : start + 1}&ndash;${Math.min(start + pageSize, totalRows)} ${t('gridOf')} ${totalRows}</span>
          <button id="sb-prev-page" ${safePage <= 1 ? 'disabled' : ''} class="px-2 py-1 rounded border border-slate-300 bg-white disabled:opacity-40">${t('btnPrev')}</button>
          <span>${t('gridPage')} ${safePage}/${totalPages}</span>
          <button id="sb-next-page" ${safePage >= totalPages ? 'disabled' : ''} class="px-2 py-1 rounded border border-slate-300 bg-white disabled:opacity-40">${t('btnNext')}</button>
        </div>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto max-h-[540px]">
        <table class="min-w-full divide-y divide-slate-200 text-xs">
          <thead class="bg-slate-100 sticky top-0 z-10">
            <tr>
              <th class="px-3 py-2 text-left font-semibold text-slate-500 w-12 border-r border-slate-200">#</th>
              ${headers
                .map((h, cIdx) => {
                  const hDiff = headerDiffs.get(cIdx);
                  const isSelected = !isBefore && cIdx === selectedColumnIndex;
                  const isSorted = sortColumn === cIdx && sortDirection;
                  const sortGlyph = isSorted ? (sortDirection === 'asc' ? '&#8593;' : '&#8595;') : '&#8597;';
                  const cls = [
                    'px-3 py-2 text-left font-semibold border-r border-slate-200 whitespace-nowrap select-none transition',
                    !isBefore ? 'cursor-pointer' : '',
                    hDiff ? 'diff-cell' : '',
                    isSelected ? 'bg-emerald-50 text-emerald-900 shadow-[inset_0_-2px_0_#10b981]' : 'text-slate-700 hover:bg-slate-200/60',
                  ]
                    .filter(Boolean)
                    .join(' ');
                  const title = hDiff
                    ? `${t('tooltipOriginal')}: ${escapeHtml(hDiff.before)} · ${t('tooltipSelectCol')}`
                    : !isBefore
                      ? t('tooltipSelectCol')
                      : '';
                  return `
                    <th class="${cls}" ${!isBefore ? `data-header-col="${cIdx}"` : ''} title="${title}">
                      <div class="flex items-center justify-between gap-2">
                        <span>${escapeHtml(h)}</span>
                        <button
                          type="button"
                          data-sort-col="${cIdx}"
                          title="${t('tooltipSortCol')}"
                          class="px-1 py-0.5 rounded text-[11px] leading-none ${
                            isSorted ? 'bg-emerald-100 text-emerald-800' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200'
                          }"
                        >${sortGlyph}</button>
                      </div>
                    </th>
                  `;
                })
                .join('')}
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 bg-white">
            ${
              pageRows.length === 0
                ? `<tr><td colspan="${headers.length + 1}" class="px-4 py-8 text-center text-slate-400">${t('gridEmpty')}</td></tr>`
                : pageRows
                    .map(({ row, rowIndex }) => {
                      const cellsHtml = headers
                        .map((_, cIdx) => {
                          const val = row[cIdx] ?? '';
                          const diff = cellDiffs.get(`${rowIndex}:${cIdx}`);
                          const isFormula = !isBefore && isFormulaInjectionRisk(val);
                          const cls = diff ? 'diff-cell' : isFormula ? 'formula-guarded' : '';
                          const tooltip = diff
                            ? `${t('tooltipBefore')}: "${escapeHtml(diff.before)}" → ${t('tooltipAfter')}: "${escapeHtml(diff.after)}"`
                            : isFormula
                              ? t('tooltipFormula')
                              : '';
                          return `<td class="px-3 py-1.5 border-r border-slate-100 whitespace-nowrap max-w-xs truncate ${cls}" title="${tooltip}">${escapeHtml(val)}</td>`;
                        })
                        .join('');
                      return `<tr class="hover:bg-slate-50"><td class="px-3 py-1.5 text-slate-400 border-r border-slate-200 font-mono">${rowIndex + 1}</td>${cellsHtml}</tr>`;
                    })
                    .join('')
            }
          </tbody>
        </table>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-view-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-view-mode');
      if (mode !== viewMode) handlers.onToggleViewMode?.(mode);
    });
  });

  container.querySelectorAll('[data-header-col]').forEach((th) => {
    th.addEventListener('click', (e) => {
      if (e.target.closest('[data-sort-col]')) return;
      handlers.onSelectColumn?.(Number(th.getAttribute('data-header-col')));
    });
  });

  container.querySelectorAll('[data-sort-col]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      handlers.onSort?.(Number(btn.getAttribute('data-sort-col')));
    });
  });

  container.querySelector('#sb-diff-only')?.addEventListener('change', (e) => {
    handlers.onToggleDiffOnly(e.target.checked);
  });
  container.querySelector('#sb-prev-page')?.addEventListener('click', () => {
    if (safePage > 1) handlers.onPageChange(safePage - 1);
  });
  container.querySelector('#sb-next-page')?.addEventListener('click', () => {
    if (safePage < totalPages) handlers.onPageChange(safePage + 1);
  });
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}