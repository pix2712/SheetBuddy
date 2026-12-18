const STORAGE_KEY = 'sheetbuddy_lang';

const translations = {
  en: {
    subtitle: 'Local-first CSV & Excel hygiene — nothing leaves your browser',
    badgeOffline: '100% Offline & In-Memory',
    btnLoadSample: 'Load Messy Sample Data',
    btnReset: 'Clear File',
    footerLeft: 'SheetBuddy — Non-destructive, local-first spreadsheet cleaning',
    footerRight: 'Recommended < 30 MB · Hard limit 50 MB',
    parseError: 'Failed to parse file:',
    promptSplitDelimiter: 'Split column using delimiter:',

    // Dropzone
    dropTitle: 'Drop a .csv, .tsv, or .xlsx file here',
    dropHint: 'Processed 100% in your browser memory • Recommended limit: < 30 MB (Hard limit: 50 MB)',
    dropCompactHint: 'Drop another .csv, .tsv, or .xlsx file to replace the current dataset',
    dropInvalidType: 'Unsupported file type. Please upload a .csv, .tsv, .xlsx, or .xls file.',
    dropTooLarge: 'File exceeds the 50 MB browser safety limit. Please split the file or use DuckDB/Python.',
    btnChooseFile: 'Choose File',
    sizeWarning: 'Large File Notice: This file exceeds 30 MB. Browser processing may slow down.',

    // Audit Bar
    auditInput: 'Input',
    auditRemoved: 'Removed',
    auditOutput: 'Output',
    auditModified: 'Modified Cells',
    auditActiveRules: 'Active Rules',
    auditFormulaGuard: 'Formula Guard',
    auditIntegrityOk: 'Integrity OK',
    auditMalformed: 'Malformed Rows',

    // Toolbar
    globalRulesTitle: 'Global Hygiene Rules',
    ruleTrim: 'Trim Whitespace',
    ruleEmptyRows: 'Delete Empty Rows',
    ruleSnakeCase: 'Headers to snake_case',
    columnActionsTitle: 'Column Actions',
    btnTitleCase: 'Title Case',
    btnLowerCase: 'lowercase',
    btnUpperCase: 'UPPERCASE',
    btnDeduplicate: 'Deduplicate',
    btnPhone: 'Normalize Phone',
    btnDate: 'Normalize Date',
    btnSplit: 'Split Column',
    btnDeleteCol: 'Delete Column',
    placeholderFind: 'Find text...',
    placeholderReplace: 'Replace with...',
    btnReplace: 'Apply Replace',
    exportTitle: 'Safe Export',
    exportExcelCsv: 'Excel-Safe CSV',
    exportStdCsv: 'Standard CSV',
    exportSummary: 'Change Summary',

    // Preview Grid
    gridDiffOnly: 'Show modified rows only',
    legendModified: 'Modified',
    legendFormula: 'Formula-guarded',
    legendMalformed: 'Malformed',
    gridShowing: 'Showing',
    gridEmpty: 'No rows match the current filter.',
    gridPage: 'Page',
    btnPrev: 'Previous',
    btnNext: 'Next',
    tooltipBefore: 'Before',
    tooltipFormula: 'Neutralized on Excel-Safe CSV export',
  },
  vi: {
    subtitle: 'Làm sạch CSV & Excel 100% cục bộ — dữ liệu không rời khỏi trình duyệt',
    badgeOffline: '100% Ngoại tuyến & Trên bộ nhớ',
    btnLoadSample: 'Tải dữ liệu mẫu lỗi',
    btnReset: 'Xóa tệp',
    footerLeft: 'SheetBuddy — Làm sạch bảng tính cục bộ, không phá hủy dữ liệu gốc',
    footerRight: 'Khuyến nghị < 30 MB · Giới hạn tối đa 50 MB',
    parseError: 'Không thể đọc tệp:',
    promptSplitDelimiter: 'Tách cột bằng ký tự phân cách:',

    // Dropzone
    dropTitle: 'Kéo thả tệp .csv, .tsv hoặc .xlsx vào đây',
    dropHint: 'Xử lý 100% trong bộ nhớ trình duyệt • Khuyến nghị: < 30 MB (Tối đa: 50 MB)',
    dropCompactHint: 'Kéo thả tệp .csv, .tsv hoặc .xlsx khác để thay thế dữ liệu hiện tại',
    dropInvalidType: 'Định dạng không được hỗ trợ. Vui lòng chọn tệp .csv, .tsv, .xlsx hoặc .xls.',
    dropTooLarge: 'Tệp vượt quá giới hạn an toàn 50 MB của trình duyệt. Vui lòng chia nhỏ tệp hoặc dùng DuckDB/Python.',
    btnChooseFile: 'Chọn tệp',
    sizeWarning: 'Cảnh báo tệp lớn: Tệp vượt quá 30 MB. Trình duyệt có thể xử lý chậm hơn.',

    // Audit Bar
    auditInput: 'Đầu vào',
    auditRemoved: 'Đã xóa',
    auditOutput: 'Đầu ra',
    auditModified: 'Ô đã sửa',
    auditActiveRules: 'Quy tắc đang bật',
    auditFormulaGuard: 'Chặn công thức',
    auditIntegrityOk: 'Toàn vẹn dữ liệu OK',
    auditMalformed: 'Dòng lỗi cấu trúc',

    // Toolbar
    globalRulesTitle: 'Quy tắc làm sạch chung',
    ruleTrim: 'Xóa khoảng trắng thừa',
    ruleEmptyRows: 'Xóa dòng trống',
    ruleSnakeCase: 'Chuẩn hóa tiêu đề (snake_case)',
    columnActionsTitle: 'Thao tác cột',
    btnTitleCase: 'Viết Hoa Đầu Từ',
    btnLowerCase: 'chữ thường',
    btnUpperCase: 'CHỮ HOA',
    btnDeduplicate: 'Xóa trùng lặp',
    btnPhone: 'Chuẩn hóa SĐT',
    btnDate: 'Chuẩn hóa ngày',
    btnSplit: 'Tách cột',
    btnDeleteCol: 'Xóa cột',
    placeholderFind: 'Tìm nội dung...',
    placeholderReplace: 'Thay thế bằng...',
    btnReplace: 'Áp dụng thay thế',
    exportTitle: 'Xuất tệp an toàn',
    exportExcelCsv: 'CSV chuẩn Excel',
    exportStdCsv: 'CSV tiêu chuẩn',
    exportSummary: 'Báo cáo thay đổi',

    // Preview Grid
    gridDiffOnly: 'Chỉ hiện dòng có thay đổi',
    legendModified: 'Đã chỉnh sửa',
    legendFormula: 'Chặn công thức',
    legendMalformed: 'Lỗi cấu trúc',
    gridShowing: 'Hiển thị',
    gridEmpty: 'Không có dòng nào khớp bộ lọc.',
    gridPage: 'Trang',
    btnPrev: 'Trước',
    btnNext: 'Sau',
    tooltipBefore: 'Trước khi sửa',
    tooltipFormula: 'Sẽ được vô hiệu hóa công thức khi xuất CSV chuẩn Excel',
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