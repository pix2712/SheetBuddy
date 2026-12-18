import { t } from '../i18n.js';

/**
 * Top workspace status bar: filename, plain-English readiness badge,
 * auto-repair summary, Encoding/Delimiter overrides, Change File,
 * live reconciliation counts, and the single primary Download dropdown.
 */
export function renderAuditBar(container, state, handlers = {}) {
  if (!state.rawData) {
    container.classList.add('hidden');
    container.innerHTML = '';
    return;
  }

  container.classList.remove('hidden');
  const { fileMeta, audit, validation } = state;

  const statusBadge = validation.isValidIntegrity
    ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">&#10003; ${t('auditReady')} (${validation.expectedColumnCount} ${t('auditCols')})</span>`
    : `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">${validation.malformedRows.length} ${t('auditMalformed')}</span>`;

  const formulaBadge =
    audit.formulaGuardCount > 0
      ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-violet-50 text-violet-700 border border-violet-200 cursor-help" title="${escapeHtml(t('auditFormulaGuardTip'))}">${audit.formulaGuardCount} ${t('auditFormulaGuard')}</span>`
      : '';

  const isCsvFile = fileMeta && fileMeta.format !== 'xlsx' && fileMeta.format !== 'xls';
  const repairParts = [];
  if (fileMeta?.fixedMixedRows > 0) repairParts.push(`${fileMeta.fixedMixedRows} ${t('repairMixed')}`);
  if (fileMeta?.paddedRows > 0) repairParts.push(`${fileMeta.paddedRows} ${t('repairPadded')}`);
  if (fileMeta?.overflowRows > 0) repairParts.push(`${fileMeta.overflowRows} ${t('repairOverflow')}`);
  const repairBadge = repairParts.length
    ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200">${t('repairAutoFixed')}: ${repairParts.join(', ')}</span>`
    : '';

  container.innerHTML = `
    <div class="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-4 shadow-sm">
      <!-- Left: File info + summary counts -->
      <div class="flex flex-col gap-1.5 min-w-0">
        <div class="flex flex-wrap items-center gap-2.5">
          <span class="text-sm font-semibold text-slate-900 truncate max-w-xs" title="${escapeHtml(fileMeta?.name || '')}">
            &#128196; ${escapeHtml(fileMeta?.name || 'Dataset')}
          </span>
          ${statusBadge}
          ${formulaBadge}
          ${repairBadge}
        </div>
        <div class="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span><strong class="text-slate-900">${audit.outputRows}</strong> ${t('auditRows')}</span>
          <span class="text-slate-300">&middot;</span>
          <span><strong class="text-rose-600">${audit.removedRows}</strong> ${t('auditRemoved')}</span>
          <span class="text-slate-300">&middot;</span>
          <span><strong class="text-amber-700">${audit.modifiedCells}</strong> ${t('auditEdited')}</span>
          <span class="text-slate-300">&middot;</span>
          <span><strong class="text-slate-900">${audit.activeRuleCount}</strong> ${t('auditActiveRules')}</span>
        </div>
      </div>

      <!-- Right: Encoding/Delimiter + Change File + Primary Download Dropdown -->
      <div class="flex flex-wrap items-center gap-2.5 relative">
        ${
          isCsvFile
            ? `<select id="sb-encoding-select" title="${escapeHtml(t('tooltipEncoding'))}" class="text-xs border border-slate-300 rounded-lg px-2 py-2 bg-white text-slate-700">
                <option value="auto" ${fileMeta.encoding === 'utf-8' || !fileMeta.encoding ? 'selected' : ''}>${t('optAuto')} (${(fileMeta.encoding || 'utf-8').toUpperCase()})</option>
                <option value="utf-8">UTF-8</option>
                <option value="windows-1252" ${fileMeta.encoding === 'windows-1252' ? 'selected' : ''}>Windows-1252</option>
                <option value="iso-8859-1" ${fileMeta.encoding === 'iso-8859-1' ? 'selected' : ''}>Latin-1</option>
              </select>
              <select id="sb-delimiter-select" title="${escapeHtml(t('tooltipDelimiter'))}" class="text-xs border border-slate-300 rounded-lg px-2 py-2 bg-white text-slate-700">
                <option value="auto">${t('optAutoDelim')} (${fileMeta.delimiter === '\t' ? 'Tab' : fileMeta.delimiter || ','})</option>
                <option value=",">,</option>
                <option value=";">;</option>
                <option value="\t">Tab</option>
                <option value="|">|</option>
              </select>`
            : ''
        }

        <button
          id="sb-change-file-btn"
          type="button"
          class="px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 transition"
        >
          ${t('btnChangeFile')}
        </button>

        <div class="relative">
          <button
            id="sb-download-toggle"
            type="button"
            aria-expanded="false"
            class="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition"
          >
            <span>&#11015; ${t('btnDownload')}</span>
            <span class="text-[10px] opacity-90">&#9662;</span>
          </button>

          <div
            id="sb-download-menu"
            class="hidden absolute right-0 mt-1.5 w-64 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-40 text-xs"
          >
            <button type="button" data-export="excel-csv" class="w-full text-left px-3.5 py-2 hover:bg-emerald-50 flex flex-col">
              <span class="font-semibold text-slate-900">${t('dlExcelCsv')}</span>
              <span class="text-[11px] text-emerald-700">${t('dlExcelCsvHint')}</span>
            </button>
            <button type="button" data-export="xlsx" class="w-full text-left px-3.5 py-2 hover:bg-slate-50 font-medium text-slate-800">
              ${t('dlXlsx')}
            </button>
            <button type="button" data-export="csv" class="w-full text-left px-3.5 py-2 hover:bg-slate-50 font-medium text-slate-800">
              ${t('dlStdCsv')}
            </button>
            <button type="button" data-export="json" class="w-full text-left px-3.5 py-2 hover:bg-slate-50 font-medium text-slate-800">
              ${t('dlJson')}
            </button>
            <div class="my-1 border-t border-slate-100"></div>
            <button type="button" data-export="summary" class="w-full text-left px-3.5 py-2 hover:bg-slate-50 font-medium text-slate-700">
              ${t('dlSummary')}
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#sb-encoding-select')?.addEventListener('change', (e) => {
    handlers.onChangeEncoding?.(e.target.value);
  });

  container.querySelector('#sb-delimiter-select')?.addEventListener('change', (e) => {
    handlers.onChangeDelimiter?.(e.target.value);
  });

  container.querySelector('#sb-change-file-btn')?.addEventListener('click', () => {
    handlers.onChangeFile?.();
  });

  const toggleBtn = container.querySelector('#sb-download-toggle');
  const menu = container.querySelector('#sb-download-menu');

  toggleBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = menu.classList.toggle('hidden');
    toggleBtn.setAttribute('aria-expanded', String(!isHidden));
  });

  container.querySelectorAll('[data-export]').forEach((btn) => {
    btn.addEventListener('click', () => {
      menu.classList.add('hidden');
      toggleBtn?.setAttribute('aria-expanded', 'false');
      handlers.onExport?.(btn.getAttribute('data-export'));
    });
  });

  // Close dropdown on outside click
  const closeMenu = (e) => {
    if (!container.contains(e.target)) {
      menu?.classList.add('hidden');
      toggleBtn?.setAttribute('aria-expanded', 'false');
      document.removeEventListener('click', closeMenu);
    }
  };
  toggleBtn?.addEventListener('click', () => {
    setTimeout(() => document.addEventListener('click', closeMenu), 0);
  });
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}