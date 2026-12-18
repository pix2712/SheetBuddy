import { t } from '../i18n.js';

/**
 * Drag-and-drop file upload component with 30 MB warning and 50 MB hard ceiling.
 * Hides the visual box when a file is loaded while keeping #sb-file-input and
 * page-wide drag-and-drop active so users can replace files anytime.
 */

const MB = 1024 * 1024;
export const WARN_SIZE_BYTES = 30 * MB;
export const MAX_SIZE_BYTES = 50 * MB;

export function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < MB) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / MB).toFixed(2)} MB`;
}

export function initDropzone(container, { onFileSelected }) {
  let isCompactState = false;
  let lastAlert = null; // { message, level }

  container.innerHTML = `
    <input id="sb-file-input" type="file" accept=".csv,.tsv,.txt,.xlsx,.xls" class="hidden" />
    <div id="sb-dropzone-visual"></div>
  `;

  const fileInput = container.querySelector('#sb-file-input');
  const visualEl = container.querySelector('#sb-dropzone-visual');
  const overlayEl = document.getElementById('sb-drag-overlay');

  function renderVisual() {
    if (isCompactState) {
      visualEl.innerHTML = lastAlert
        ? `<div id="sb-dropzone-alert" class="text-xs px-3 py-2 rounded-lg ${
            lastAlert.level === 'error'
              ? 'bg-rose-50 text-rose-700 border border-rose-200'
              : 'bg-amber-50 text-amber-800 border border-amber-200'
          }">${lastAlert.message}</div>`
        : '';
      return;
    }

    visualEl.innerHTML = `
      <div
        id="sb-dropzone"
        class="border-2 border-dashed border-slate-300 bg-white rounded-xl p-10 text-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/30 transition"
      >
        <div class="mx-auto w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3 text-slate-600">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>
        <p class="text-sm font-semibold text-slate-800">${t('dropTitle')}</p>
        <p class="text-xs text-slate-500 mt-1">${t('dropHint')}</p>
        <div id="sb-dropzone-alert" class="${
          lastAlert
            ? lastAlert.level === 'error'
              ? 'mt-4 text-xs px-3 py-2 rounded-lg text-left bg-rose-50 text-rose-700 border border-rose-200'
              : 'mt-4 text-xs px-3 py-2 rounded-lg text-left bg-amber-50 text-amber-800 border border-amber-200'
            : 'hidden mt-4'
        }">${lastAlert ? lastAlert.message : ''}</div>
      </div>
    `;

    const dropzone = visualEl.querySelector('#sb-dropzone');
    dropzone?.addEventListener('click', () => fileInput.click());
  }

  function handleFile(file) {
    if (!file) return;
    lastAlert = null;

    if (file.size > MAX_SIZE_BYTES) {
      lastAlert = {
        level: 'error',
        message: t('dropTooLarge')
          .replace('{name}', file.name)
          .replace('{size}', formatBytes(file.size)),
      };
      renderVisual();
      return;
    }

    if (file.size > WARN_SIZE_BYTES) {
      lastAlert = {
        level: 'warn',
        message: t('sizeWarning')
          .replace('{name}', file.name)
          .replace('{size}', formatBytes(file.size)),
      };
    }

    renderVisual();
    onFileSelected(file);
  }

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    fileInput.value = '';
  });

  // Page-wide drag-and-drop so users can drop a new file straight onto the table
  let dragDepth = 0;

  window.addEventListener('dragenter', (e) => {
    if (!e.dataTransfer?.types?.includes('Files')) return;
    e.preventDefault();
    dragDepth += 1;
    if (isCompactState) {
      overlayEl?.classList.remove('hidden');
    } else {
      visualEl.querySelector('#sb-dropzone')?.classList.add('border-emerald-500', 'bg-emerald-50/40');
    }
  });

  window.addEventListener('dragover', (e) => {
    if (!e.dataTransfer?.types?.includes('Files')) return;
    e.preventDefault();
  });

  window.addEventListener('dragleave', () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) {
      overlayEl?.classList.add('hidden');
      visualEl.querySelector('#sb-dropzone')?.classList.remove('border-emerald-500', 'bg-emerald-50/40');
    }
  });

  window.addEventListener('drop', (e) => {
    if (!e.dataTransfer?.files?.length) return;
    e.preventDefault();
    dragDepth = 0;
    overlayEl?.classList.add('hidden');
    visualEl.querySelector('#sb-dropzone')?.classList.remove('border-emerald-500', 'bg-emerald-50/40');
    handleFile(e.dataTransfer.files[0]);
  });

  renderVisual();

  return {
    setCompact(isCompact) {
      const next = Boolean(isCompact);
      if (isCompactState !== next) {
        isCompactState = next;
        renderVisual();
      }
    },
    triggerFilePicker() {
      fileInput.click();
    },
    refresh() {
      renderVisual();
    },
  };
}