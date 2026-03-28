import { state } from './state.js'
import { saveData } from './api.js'
import { PRAYER_DEF } from './constants.js'

export function dateKey(off = 0) {
  const d = new Date(); d.setDate(d.getDate() + off)
  return d.toISOString().slice(0,10)
}

export function getLog(off) {
  const offset = off !== undefined ? off : state.currentOffset
  return state.db.logs[dateKey(offset)] || {}
}

export function setLog(key, val) {
  const dk = dateKey(state.currentOffset)
  if (!state.db.logs[dk]) state.db.logs[dk] = {}
  if (val === null || val === undefined || val === false || val === '') {
    delete state.db.logs[dk][key]
  } else {
    state.db.logs[dk][key] = val
  }
  persist()
}

export async function persist() {
  await saveData(state.db)
}

export function findHabit(id) {
  for (const sec of state.db.sections) {
    const h = sec.habits.find(h => h.id === id)
    if (h) return h
  }
  return null
}

export function findSection(habitId) {
  return state.db.sections.find(sec => sec.habits.some(h => h.id === habitId))
}

export function hexToRgba(hex, a) {
  const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16)
  return `rgba(${r},${g},${b},${a})`
}

export function fmtTimer(secs) {
  const m = Math.floor(secs/60), s = secs%60
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
}

export function isHabitDone(h, log) {
  const val = log[h.id]
  const type = h.type || 'checkbox'
  const cfg = h.config || {}
  switch(type) {
    case 'checkbox': case 'checkbox_round': return val === true
    case 'yesno': return val === true
    case 'counter': return typeof val==='number' && val >= (cfg.goal||1)
    case 'slider': return typeof val==='number' && cfg.goal != null ? val <= cfg.goal : val != null && val > (cfg.min||0)
    case 'stars': return typeof val==='number' && val > 0
    case 'mood': return typeof val==='number'
    case 'timer': return typeof val==='number' && val >= (cfg.goal||1)*60
    case 'checklist': { const items=cfg.items||[]; const v=val||{}; return items.length>0&&items.every((_,i)=>v[i]) }
    case 'note': return typeof val==='string' && val.trim().length > 0
    case 'progress': return typeof val==='number' && val >= (cfg.steps||5)
    default: return !!val
  }
}

export function countAll(off) {
  const dk = dateKey(off); const log = state.db.logs[dk] || {}
  let total = 0, done = 0
  PRAYER_DEF.forEach(p => {
    if (p.fard) { total++; if (log['fard-'+p.id]) done++ }
    p.sunnah.forEach(s => { total++; if (log[s.id]) done++ })
  })
  state.db.sections.forEach(sec => sec.habits.forEach(h => {
    total++; if (isHabitDone(h, log)) done++
  }))
  return { total, done }
}

export function countAllByKey(dk) {
  const log = state.db.logs[dk] || {}; let total = 0, done = 0
  PRAYER_DEF.forEach(p => {
    if (p.fard) { total++; if (log['fard-'+p.id]) done++ }
    p.sunnah.forEach(s => { total++; if (log[s.id]) done++ })
  })
  state.db.sections.forEach(sec => sec.habits.forEach(h => {
    total++; if (isHabitDone(h, log)) done++
  }))
  return { total, done }
}
