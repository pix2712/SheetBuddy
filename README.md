# SheetBuddy

**Local-first, zero-upload spreadsheet & CSV hygiene tool.**

Clean messy CSV and Excel files directly in your browser. Your data never leaves your device—no servers, no telemetry, no cloud storage.

## Why SheetBuddy?

- **100% Local-First Privacy**: All parsing, transformation, validation, and exporting happen in memory inside your browser tab.
- **Non-Destructive Pipeline**: Original rows remain untouched. Every transformation rule runs deterministically from `rawData` -> `cleanedData` with cell-level diff tracking.
- **Excel-Safe & UTF-8 Ready**: Preserves leading zeros (e.g., phone numbers, zip codes), handles Vietnamese/Unicode UTF-8 with BOM for Excel, supports semicolon-delimited European CSVs, and guards against CSV formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`).
- **Instant Audit Reconciliation**: Live `Input -> Removed -> Output` row accounting and cell-change highlights.

## Practical Limits

Because SheetBuddy runs entirely in-browser memory:
- **Recommended**: Files under **30 MB** (~100k–250k cells) for snappy interactive previews.
- **Ceiling Warning**: Files between **30 MB and 50 MB** trigger a memory-pressure warning.
- **Hard Limit**: Files over **50 MB** are blocked to prevent browser tab crashes.

## Setup & Local Development

SheetBuddy uses native ES Modules with zero build step required. Serve the project root over any static HTTP server:

```bash
# Using Python
python -m http.server 8080

# Or using Node.js
npx serve .
```

Then open `http://localhost:8080` in your browser.

## Running the Dirty-File Test Suite

Run the automated test suite against `test-fixtures/` using Node.js (v20+):

```bash
node test-fixtures/run-tests.js
```

## License

MIT — see [LICENSE](./LICENSE).
