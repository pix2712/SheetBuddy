import { parseCSVText } from '../core/parser.js';

export const MESSY_SAMPLE_CSV = `Full Name ,Email,Email,Phone Number,Signup Date,Notes
"  nguyễn văn an  ",an.nguyen@example.com,an.nguyen@example.com, 090-123-4567 ,15/01/2026,"VIP customer"
"   ",   ,   ,   ,   ,
"TRẦN THỊ BÍCH",bich.tran@example.com,backup.bich@example.com,(091) 234 5678,2026/02/20,"Line 1
Line 2 note"
"lê hoàng   phúc",phuc.le@example.com,phuc.le@example.com,+84 98 765 4321,05-03-2026,"=HYPERLINK(""http://evil.example"",""Click"")"
"  nguyễn văn an  ",an.nguyen@example.com,an.nguyen@example.com,0901234567,2026-01-15,"Duplicate entry"
"Phạm Minh Tuấn",tuan.pham@example.com,,093 888 9999,28/03/2026,"Regular user"
`;

export function loadSampleDataset(Papa) {
  const parsed = parseCSVText(MESSY_SAMPLE_CSV, { Papa, delimiter: ',' });
  return {
    fileMeta: {
      name: 'messy-sample-contacts.csv',
      sizeBytes: new Blob([MESSY_SAMPLE_CSV]).size,
      format: 'csv',
      delimiter: parsed.delimiter,
      sheetNames: [],
      activeSheet: null,
    },
    rawData: {
      headers: parsed.headers,
      rows: parsed.rows,
      originalRowLengths: parsed.originalRowLengths,
    },
  };
}
