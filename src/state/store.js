/**
 * In-memory reactive store for SheetBuddy.
 * Holds rawData, rules[], cleanedData, validation, audit, and UI pagination state.
 */

export function createStore(initialOverrides = {}) {
  const defaultState = {
    fileMeta: null, // { name, sizeBytes, format, delimiter, sheetNames, activeSheet }
    rawData: null,  // { headers: string[], rows: string[][], originalRowLengths: number[] }
    rules: [],      // Array<{ id, scope, type, label, enabled, params }>
    cleanedData: {
      headers: [],
      rows: [],
      cellDiffs: new Map(), // key: `${outputRowIndex}:${colIndex}` -> { before, after, ruleType }
      headerDiffs: new Map(), // key: colIndex -> { before, after }
    },
    validation: {
      expectedColumnCount: 0,
      malformedRows: [],
      formulaInjectionCells: [],
      isValidIntegrity: true,
    },
    audit: {
      inputRows: 0,
      removedRows: 0,
      outputRows: 0,
      modifiedCells: 0,
      malformedCount: 0,
      formulaGuardCount: 0,
      activeRuleCount: 0,
    },
    ui: {
      page: 1,
      pageSize: 100,
      showDiffOnly: false,
      selectedColumnIndex: 0,
    },
    ...initialOverrides,
  };

  let state = defaultState;
  const listeners = new Set();

  function getState() {
    return state;
  }

  function setState(updater) {
    const next = typeof updater === 'function' ? updater(state) : { ...state, ...updater };
    state = next;
    for (const listener of listeners) {
      listener(state);
    }
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  function reset() {
    setState({
      ...defaultState,
      cleanedData: {
        headers: [],
        rows: [],
        cellDiffs: new Map(),
        headerDiffs: new Map(),
      },
    });
  }

  return {
    getState,
    setState,
    subscribe,
    reset,
  };
}

export const store = createStore();
