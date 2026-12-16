/**
 * Live audit bar showing Input -> Removed -> Output reconciliation,
 * modified cell counts, malformed row alerts, and formula-injection warnings.
 */

export function renderAuditBar(container, state) {
  if (!state.rawData) {
    container.classList.add('hidden');
    container.innerHTML = '';
    return;
  }

  container.classList.remove('hidden');
  const { fileMeta, audit, validation } = state;

  const integrityBadge = validation.isValidIntegrity
    ? `<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">Integrity OK (${validation.expectedColumnCount} cols)</span>`
    : `<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">${validation.malformedRows.length} Malformed Row(s)</span>`;

  const formulaBadge =
    audit.formulaGuardCount > 0
      ? `<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-violet-50 text-violet-700 border border-violet-200">${audit.formulaGuardCount} Formula Guarded</span>`
      : '';

  container.innerHTML = `
    <div class="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-4 shadow-sm">
      <div class="flex items-center gap-3">
        <div class="text-sm font-semibold text-slate-800 truncate max-w-xs" title="${escapeHtml(fileMeta?.name || '')}">
          ${escapeHtml(fileMeta?.name || 'Dataset')}
        </div>
        ${integrityBadge}
        ${formulaBadge}
      </div>

      <div class="flex flex-wrap items-center gap-4 text-xs">
        <div class="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-lg font-medium text-slate-700">
          <span>Input: <strong class="text-slate-900">${audit.inputRows}</strong></span>
          <span class="text-slate-400">&rarr;</span>
          <span>Removed: <strong class="text-rose-600">${audit.removedRows}</strong></span>
          <span class="text-slate-400">&rarr;</span>
          <span>Output: <strong class="text-emerald-700">${audit.outputRows}</strong></span>
        </div>
        <div class="text-slate-600">
          Modified cells: <strong class="text-amber-700">${audit.modifiedCells}</strong>
        </div>
        <div class="text-slate-600">
          Active rules: <strong class="text-slate-900">${audit.activeRuleCount}</strong>
        </div>
      </div>
    </div>
  `;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
