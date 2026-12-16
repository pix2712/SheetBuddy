/**
 * Drag-and-drop file upload component with 30 MB warning and 50 MB hard ceiling.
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
  container.innerHTML = `
    <div
      id="sb-dropzone"
      class="border-2 border-dashed border-slate-300 bg-white rounded-xl p-8 text-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/30 transition"
    >
      <input id="sb-file-input" type="file" accept=".csv,.tsv,.txt,.xlsx,.xls" class="hidden" />
      <div class="mx-auto w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3 text-slate-600">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
      </div>
      <p class="text-sm font-semibold text-slate-800">Drop a CSV, TSV, or Excel (.xlsx) file here, or click to browse</p>
      <p class="text-xs text-slate-500 mt-1">Processed 100% locally in your browser. Recommended &lt; 30 MB &middot; Hard limit 50 MB.</p>
      <div id="sb-dropzone-alert" class="hidden mt-4 text-xs px-3 py-2 rounded-lg text-left"></div>
    </div>
  `;

  const dropzone = container.querySelector('#sb-dropzone');
  const fileInput = container.querySelector('#sb-file-input');
  const alertBox = container.querySelector('#sb-dropzone-alert');

  function showAlert(message, level) {
    alertBox.textContent = message;
    alertBox.className =
      level === 'error'
        ? 'mt-4 text-xs px-3 py-2 rounded-lg text-left bg-rose-50 text-rose-700 border border-rose-200'
        : 'mt-4 text-xs px-3 py-2 rounded-lg text-left bg-amber-50 text-amber-800 border border-amber-200';
  }

  function clearAlert() {
    alertBox.className = 'hidden mt-4 text-xs px-3 py-2 rounded-lg text-left';
    alertBox.textContent = '';
  }

  function handleFile(file) {
    if (!file) return;
    clearAlert();

    if (file.size > MAX_SIZE_BYTES) {
      showAlert(
        `File "${file.name}" (${formatBytes(file.size)}) exceeds the 50 MB in-browser safety limit. Please split the file before loading.`,
        'error'
      );
      return;
    }

    if (file.size > WARN_SIZE_BYTES) {
      showAlert(
        `Warning: "${file.name}" is ${formatBytes(file.size)} (over 30 MB). Large spreadsheets may slow down browser rendering.`,
        'warn'
      );
    }

    onFileSelected(file);
  }

  dropzone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    fileInput.value = '';
  });

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('border-emerald-500', 'bg-emerald-50/40');
  });

  dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('border-emerald-500', 'bg-emerald-50/40');
  });

  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('border-emerald-500', 'bg-emerald-50/40');
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  });

  return {
    setCompact(isCompact) {
      dropzone.classList.toggle('p-8', !isCompact);
      dropzone.classList.toggle('p-4', isCompact);
    },
  };
}
