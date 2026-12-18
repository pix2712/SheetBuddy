const CANDIDATE_DELIMITERS = [',', ';', '\t', '|'];

/**
 * Decodes raw file bytes with automatic UTF-8 detection.
 * Falls back to Windows-1252 if invalid UTF-8 byte sequences are detected.
 */
export function decodeCsvBuffer(buffer, preferredEncoding = 'auto') {
  if (preferredEncoding && preferredEncoding !== 'auto') {
    return {
      text: new TextDecoder(preferredEncoding).decode(buffer),
      detectedEncoding: preferredEncoding,
    };
  }

  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    return { text, detectedEncoding: 'utf-8' };
  } catch {
    const text = new TextDecoder('windows-1252').decode(buffer);
    return { text, detectedEncoding: 'windows-1252' };
  }
}

/**
 * Splits a single CSV line on a delimiter while ignoring delimiters inside quotes.
 * Returns null if the line has an unclosed quote (e.g., multiline quoted field).
 */
function splitLineQuoteAware(line, delimiter) {
  const fields = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      fields.push(current);
      current = '';
    } else {
      current += ch;
    }
  }

  if (inQuotes) return null; // unclosed quote — skip rewriting this line
  fields.push(current);
  return fields;
}

/**
 * Picks the most likely delimiter from the header line (ignoring quoted text).
 */
export function detectHeaderDelimiter(headerLine) {
  let bestDelim = ',';
  let bestCount = 0;

  for (const delim of CANDIDATE_DELIMITERS) {
    const parts = splitLineQuoteAware(headerLine, delim);
    if (parts && parts.length - 1 > bestCount) {
      bestCount = parts.length - 1;
      bestDelim = delim;
    }
  }

  return bestDelim;
}

/**
 * Rewrites rows that use a different delimiter than the header row,
 * only when the alternate delimiter produces the exact expected column count.
 */
export function repairMixedDelimiters(rawText, forcedDelimiter = 'auto') {
  const cleanText = rawText
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');

  const lines = cleanText.split('\n');
  const firstNonEmptyIdx = lines.findIndex((l) => l.trim().length > 0);
  if (firstNonEmptyIdx === -1) {
    return {
      text: cleanText,
      delimiter: forcedDelimiter === 'auto' ? ',' : forcedDelimiter,
      fixedMixedRows: 0,
    };
  }

  const headerLine = lines[firstNonEmptyIdx];
  const delimiter =
    forcedDelimiter && forcedDelimiter !== 'auto'
      ? forcedDelimiter
      : detectHeaderDelimiter(headerLine);

  const headerFields = splitLineQuoteAware(headerLine, delimiter);
  const expectedCols = headerFields ? headerFields.length : 1;

  if (expectedCols <= 1) {
    return { text: cleanText, delimiter, fixedMixedRows: 0 };
  }

  let fixedMixedRows = 0;
  const altDelims = CANDIDATE_DELIMITERS.filter((d) => d !== delimiter);

  for (let i = firstNonEmptyIdx + 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;

    const parsed = splitLineQuoteAware(line, delimiter);
    // Only try repairing if the line has an exact quote balance and didn't split properly
    if (!parsed || parsed.length !== 1) continue;

    for (const alt of altDelims) {
      const altParsed = splitLineQuoteAware(line, alt);
      if (altParsed && altParsed.length === expectedCols) {
        lines[i] = altParsed
          .map((val) => {
            if (val.includes(delimiter) || val.includes('"') || val.includes('\n')) {
              return `"${val.replace(/"/g, '""')}"`;
            }
            return val;
          })
          .join(delimiter);
        fixedMixedRows++;
        break;
      }
    }
  }

  return {
    text: lines.join('\n'),
    delimiter,
    fixedMixedRows,
  };
}

/**
 * Pads short rows with empty strings and adds Extra_Col_N headers
 * if any row has more columns than the header.
 */
export function normalizeRaggedRows(headers, rows) {
  const expectedCols = headers.length;
  let maxCols = expectedCols;
  let paddedRows = 0;
  let overflowRows = 0;

  for (const row of rows) {
    if (row.length > maxCols) maxCols = row.length;
  }

  const nextHeaders = [...headers];
  for (let c = expectedCols; c < maxCols; c++) {
    nextHeaders.push(`Extra_Col_${c - expectedCols + 1}`);
  }

  const nextRows = rows.map((row) => {
    if (row.length > expectedCols) overflowRows++;
    if (row.length < maxCols) {
      if (row.length < expectedCols) paddedRows++;
      return [...row, ...Array(maxCols - row.length).fill('')];
    }
    return row;
  });

  return {
    headers: nextHeaders,
    rows: nextRows,
    paddedRows,
    overflowRows,
  };
}