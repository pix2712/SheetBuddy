import { isFormulaInjectionRisk } from '../core/validator.js';

/**
 * Paginated preview grid with cell-level diff highlights and formula-injection indicators.
 */
export function renderPreviewGrid(container, state, handlers) {
  if (!state.rawData) {
    container.classList.add('hidden');
    container.innerHTML = '';
    return;
  }

  container.classList.remove('hidden');
  const { headers, rows, cellDiffs, headerDiffs } = state.cleanedData;
  const { page, pageSize, showDiffOnly } = state.ui;

  // Filter rows if showDiffOnly is toggled
  let indexedRows = rows.map((row, idx) => ({ row, rowIndex: idx }));
  if (showDiffOnly) {
    indexedRows = indexedRows.filter(({ rowIndex }) =>
      headers.some((_, cIdx) => cellDiffs.has(`${rowIndex}:${cIdx}`))
    );
  }

  const totalRows = indexedRows.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const pageRows = indexedRows.slice(start, start + pageSize);

  container.innerHTML = `
    <div class="bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col overflow-hidden">
      <!-- Grid Controls -->
      <div class="px-4 py-2.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div class="flex items-center gap-4">
          <label class="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 font-medium">
            <input id="sb-diff-only" type="checkbox" ${showDiffOnly ? 'checked' : ''} class="rounded border-slate-300 text-emerald-600" />
            Show modified rows only
          </label>
          <div class="flex items-center gap-3 text-slate-500">
            <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded diff-cell inline-block"></span> Modified</span>
            <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded formula-guarded inline-block border border-violet-300"></span> Formula Guarded</span>
          </div>
        </div>

        <div class="flex items-center gap-2 text-slate-600">
          <span>Showing ${totalRows === 0 ? 0 : start + 1}&ndash;${Math.min(start + pageSize, totalRows)} of ${totalRows}</span>
          <button id="sb-prev-page" ${safePage <= 1 ? 'disabled' : ''} class="px-2 py-1 rounded border border-slate-300 bg-white disabled:opacity-40">Prev</button>
          <span>Page ${safePage}/${totalPages}</span>
          <button id="sb-next-page" ${safePage >= totalPages ? 'disabled' : ''} class="px-2 py-1 rounded border border-slate-300 bg-white disabled:opacity-40">Next</button>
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
                  const diffCls = hDiff ? 'diff-cell' : '';
                  const title = hDiff ? `Original: ${escapeHtml(hDiff.before)}` : '';
                  return `<th class="px-3 py-2 text-left font-semibold text-slate-700 border-r border-slate-200 whitespace-nowrap ${diffCls}" title="${title}">${escapeHtml(h)}</th>`;
                })
                .join('')}
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 bg-white">
            ${
              pageRows.length === 0
                ? `<tr><td colspan="${headers.length + 1}" class="px-4 py-8 text-center text-slate-400">No rows to display.</td></tr>`
                : pageRows
                    .map(({ row, rowIndex }) => {
                      const cellsHtml = headers
                        .map((_, cIdx) => {
                          const val = row[cIdx] ?? '';
                          const diff = cellDiffs.get(`${rowIndex}:${cIdx}`);
                          const isFormula = isFormulaInjectionRisk(val);
                          const cls = diff ? 'diff-cell' : isFormula ? 'formula-guarded' : '';
                          const tooltip = diff
                            ? `Before: "${escapeHtml(diff.before)}" → After: "${escapeHtml(diff.after)}"`
                            : isFormula
                              ? 'Potential CSV formula injection (guarded on Excel-Safe export)'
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
