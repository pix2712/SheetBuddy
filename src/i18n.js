const STORAGE_KEY = 'sheetbuddy_lang';

const translations = {
  en: {
    subtitle: 'Clean CSV & Excel files in seconds — nothing leaves your browser',
    badgeOffline: '100% Private & Local',
    btnLoadSample: 'Try Sample Data',
    btnReset: 'Clear File',
    dragReplaceTitle: 'Drop to replace the current file',
    dragReplaceHint: 'Supports .csv, .tsv, and .xlsx files (up to 50 MB)',
    footerLeft: 'SheetBuddy — Safe, local spreadsheet cleaning',
    footerRight: 'Recommended < 30 MB · Max 50 MB',
    parseError: 'Could not read file:',
    promptSplitDelimiter: 'Split column using delimiter (e.g. space, comma, hyphen):',

    // Dropzone
    dropTitle: 'Drop a CSV, TSV, or Excel (.xlsx) file here, or click to browse',
    dropHint: 'Runs 100% locally in your browser · Recommended < 30 MB · Max 50 MB',
    dropTooLarge: '"{name}" ({size}) exceeds the 50 MB browser limit. Please split the file first.',
    sizeWarning: 'Large file notice: "{name}" is {size} (over 30 MB). Previews may be slightly slower.',

    // Status / Audit Bar
    auditReady: 'Ready to export',
    auditCols: 'cols',
    auditMalformed: 'row(s) need attention',
    auditFormulaGuard: 'Excel-safe protected',
    auditFormulaGuardTip: 'Cells starting with =, +, or - are automatically neutralized so Excel cannot execute them as formulas.',
    auditRows: 'rows',
    auditRemoved: 'removed',
    auditEdited: 'cells edited',
    auditActiveRules: 'active rules',
    repairAutoFixed: 'Auto-fixed',
    repairMixed: 'mixed-delimiter row(s)',
    repairPadded: 'short row(s) padded',
    repairOverflow: 'extra-column row(s)',
    optAuto: 'Auto',
    optAutoDelim: 'Auto',
    tooltipEncoding: 'Change file text encoding',
    tooltipDelimiter: 'Override column separator',
    btnChangeFile: 'Change File',
    btnDownload: 'Download',
    dlExcelCsv: 'Excel-Safe CSV',
    dlExcelCsvHint: 'Recommended for Excel',
    dlXlsx: 'Excel (.xlsx)',
    dlStdCsv: 'Standard CSV',
    dlJson: 'JSON',
    dlSummary: 'Change Report (.md)',

    // Toolbar: 1. Quick Clean & 2. Fix a Column
    quickCleanTitle: '1. Quick Clean (All Data)',
    ruleTrim: 'Remove extra spaces',
    ruleEmptyRows: 'Delete blank rows',
    ruleSnakeCase: 'Format headers for code (full_name)',
    fixColumnTitle: '2. Fix a Column',
    fixColumnHint: 'Tip: click any column header in the table below',
    groupClean: 'Clean',
    groupCase: 'Text Case',
    btnDeduplicate: 'Remove Duplicates',
    btnPhone: 'Fix Phone Numbers',
    btnDate: 'Standardize Dates',
    btnTitleCase: 'Title Case',
    btnLowerCase: 'lowercase',
    btnUpperCase: 'UPPERCASE',
    btnSplit: 'Split Column',
    btnDeleteCol: 'Delete Column',
    placeholderFind: 'Find...',
    placeholderReplace: 'Replace with...',
    btnApply: 'Apply',
    pipelineLabel: 'Applied steps',
    removeRuleTitle: 'Remove step',

    // Preview Grid
    gridDiffOnly: 'Show edited rows only',
    legendModified: 'Edited',
    legendFormula: 'Protected',
    gridShowing: 'Showing',
    gridOf: 'of',
    btnPrev: 'Prev',
    btnNext: 'Next',
    gridPage: 'Page',
    gridEmpty: 'No rows to display.',
    tooltipOriginal: 'Original',
    tooltipBefore: 'Before',
    tooltipAfter: 'After',
    tooltipFormula: 'Excel-safe protected: neutralized automatically on CSV export',
    tooltipSelectCol: 'Click to select this column',
    tooltipSortCol: 'Click to sort this column',
  },
  vi: {
    subtitle: 'Làm sạch CSV & Excel trong vài giây — dữ liệu không rời khỏi trình duyệt',
    badgeOffline: '100% Riêng tư & Cục bộ',
    btnLoadSample: 'Thử dữ liệu mẫu',
    btnReset: 'Xóa tệp',
    dragReplaceTitle: 'Thả để thay thế tệp hiện tại',
    dragReplaceHint: 'Hỗ trợ tệp .csv, .tsv và .xlsx (tối đa 50 MB)',
    footerLeft: 'SheetBuddy — Làm sạch bảng tính an toàn ngay trên trình duyệt',
    footerRight: 'Khuyến nghị < 30 MB · Tối đa 50 MB',
    parseError: 'Không thể đọc tệp:',
    promptSplitDelimiter: 'Tách cột bằng ký tự phân cách (vd: dấu cách, dấu phẩy, gạch ngang):',

    // Dropzone
    dropTitle: 'Kéo thả tệp CSV, TSV hoặc Excel (.xlsx) vào đây, hoặc nhấn để chọn',
    dropHint: 'Xử lý 100% trên máy của bạn · Khuyến nghị < 30 MB · Tối đa 50 MB',
    dropTooLarge: '"{name}" ({size}) vượt quá giới hạn an toàn 50 MB. Vui lòng chia nhỏ tệp trước khi tải.',
    sizeWarning: 'Lưu ý tệp lớn: "{name}" có dung lượng {size} (trên 30 MB). Hiển thị có thể chậm hơn một chút.',

    // Status / Audit Bar
    auditReady: 'Sẵn sàng xuất tệp',
    auditCols: 'cột',
    auditMalformed: 'dòng lỗi cấu trúc',
    auditFormulaGuard: 'Đã bảo vệ Excel',
    auditFormulaGuardTip: 'Các ô bắt đầu bằng =, + hoặc - sẽ tự động được vô hiệu hóa để Excel không chạy nhầm công thức.',
    auditRows: 'dòng',
    auditRemoved: 'đã xóa',
    auditEdited: 'ô đã sửa',
    auditActiveRules: 'quy tắc đang bật',
    repairAutoFixed: 'Đã tự sửa',
    repairMixed: 'dòng lẫn dấu phân cách',
    repairPadded: 'dòng thiếu cột',
    repairOverflow: 'dòng thừa cột',
    optAuto: 'Tự động',
    optAutoDelim: 'Tự động',
    tooltipEncoding: 'Đổi bảng mã ký tự tệp',
    tooltipDelimiter: 'Chọn thủ công ký tự phân cách',
    btnChangeFile: 'Đổi tệp',
    btnDownload: 'Tải xuống',
    dlExcelCsv: 'CSV chuẩn Excel',
    dlExcelCsvHint: 'Khuyên dùng cho Excel',
    dlXlsx: 'Excel (.xlsx)',
    dlStdCsv: 'CSV tiêu chuẩn',
    dlJson: 'JSON',
    dlSummary: 'Báo cáo thay đổi (.md)',

    // Toolbar: 1. Quick Clean & 2. Fix a Column
    quickCleanTitle: '1. Làm sạch nhanh (Toàn bộ)',
    ruleTrim: 'Xóa khoảng trắng thừa',
    ruleEmptyRows: 'Xóa dòng trống',
    ruleSnakeCase: 'Chuẩn hóa tiêu đề (full_name)',
    fixColumnTitle: '2. Chỉnh sửa cột',
    fixColumnHint: 'Mẹo: nhấn vào tiêu đề cột bất kỳ trong bảng bên dưới',
    groupClean: 'Làm sạch',
    groupCase: 'Kiểu chữ',
    btnDeduplicate: 'Xóa dòng trùng',
    btnPhone: 'Chuẩn hóa SĐT',
    btnDate: 'Chuẩn hóa ngày',
    btnTitleCase: 'Viết Hoa Đầu Từ',
    btnLowerCase: 'chữ thường',
    btnUpperCase: 'CHỮ HOA',
    btnSplit: 'Tách cột',
    btnDeleteCol: 'Xóa cột',
    placeholderFind: 'Tìm...',
    placeholderReplace: 'Thay bằng...',
    btnApply: 'Áp dụng',
    pipelineLabel: 'Các bước đã áp dụng',
    removeRuleTitle: 'Xóa bước này',

    // Preview Grid
    gridDiffOnly: 'Chỉ hiện dòng đã sửa',
    legendModified: 'Đã sửa',
    legendFormula: 'Đã bảo vệ',
    gridShowing: 'Hiển thị',
    gridOf: '/',
    btnPrev: 'Trước',
    btnNext: 'Sau',
    gridPage: 'Trang',
    gridEmpty: 'Không có dòng nào để hiển thị.',
    tooltipOriginal: 'Ban đầu',
    tooltipBefore: 'Trước',
    tooltipAfter: 'Sau',
    tooltipFormula: 'Đã bảo vệ cho Excel: tự động vô hiệu hóa công thức khi xuất CSV',
    tooltipSelectCol: 'Nhấn để chọn cột này',
    tooltipSortCol: 'Nhấn để sắp xếp cột này',
  },
};

let currentLang = localStorage.getItem(STORAGE_KEY) || 'en';

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  currentLang = translations[lang] ? lang : 'en';
  localStorage.setItem(STORAGE_KEY, currentLang);
  document.documentElement.lang = currentLang;
}

export function t(key) {
  return translations[currentLang]?.[key] ?? translations.en[key] ?? key;
}

export function applyStaticTranslations() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
}