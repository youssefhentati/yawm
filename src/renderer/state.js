// Shared state module
const state = {
  db: { sections: [], logs: {}, settings: {}, diet: {} },
  currentOffset: 0,
  currentPage: 'today',
  openSections: new Set(['faith']),
  timers: {},
  dietTab: 'calculator',
}

function setState(updates) {
  Object.assign(state, updates)
}

export { state, setState }
