import { state } from '../state.js'
import { DAYS, MONTHS } from '../constants.js'
import { getLog, countAll, isHabitDone } from '../utils.js'
import { buildWeekStrip, buildStatCards } from '../components/weekStrip.js'
import { buildHabitRow, updateTimerDisplay } from '../components/habitControls.js'

export function renderToday() {
  const d = new Date(); d.setDate(d.getDate() + state.currentOffset)
  const label = `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`
  const sub = state.currentOffset === 0 ? 'Today' : state.currentOffset === -1 ? 'Yesterday' : d.getFullYear()
  const {total,done} = countAll(state.currentOffset)
  const pct = total ? Math.round(done/total*100) : 0
  const C = 125.66

  document.getElementById('topbar').innerHTML = `
    <div><div style="font-family:var(--font-display);font-size:18px;letter-spacing:-0.3px">${label}</div>
    <div style="font-size:11px;color:var(--muted)">${sub}</div></div>
    <div style="display:flex;align-items:center;gap:10px">
      <button class="nav-btn" onclick="changeDay(-1)">←</button>
      <button class="nav-btn" onclick="changeDay(1)" ${state.currentOffset>=0?'disabled':''}>→</button>
      <div class="ring-wrap"><svg width="46" height="46" viewBox="0 0 46 46">
        <circle class="ring-bg" cx="23" cy="23" r="20"/>
        <circle class="ring-fill" cx="23" cy="23" r="20" stroke-dasharray="${C}" stroke-dashoffset="${C-C*pct/100}"/>
      </svg><div class="ring-pct">${pct}%</div></div>
      <div style="font-size:13px;color:var(--muted)"><span style="color:var(--text);font-weight:500">${done}</span>/${total}</div>
    </div>`

  let html = buildWeekStrip() + buildStatCards() + window._buildPrayerSection()
  state.db.sections.forEach(sec => { html += buildSection(sec) })
  document.getElementById('content').innerHTML = html
  // restore timers display
  Object.keys(state.timers).forEach(hid => updateTimerDisplay(hid))
}

function buildSection(sec) {
  const log = getLog()
  let done=0, total=sec.habits.length
  sec.habits.forEach(h => { if (isHabitDone(h, log)) done++ })
  const pct = total ? Math.round(done/total*100) : 0
  const isOpen = state.openSections.has(sec.id)

  const rows = sec.habits.map(h => buildHabitRow(h, log)).join('')

  return `<div class="section" id="sec-${sec.id}">
    <div class="s-head" onclick="toggleSection('${sec.id}')">
      <div class="s-dot" style="background:${sec.color}"></div>
      <div class="s-title">${sec.title}</div>
      <div class="s-prog-text">${done}/${total}</div>
      <div class="s-bar-track"><div class="s-bar-fill" style="width:${pct}%;background:${sec.color}"></div></div>
      <span class="s-chev${isOpen?' open':''}">▶</span>
    </div>
    <div id="list-${sec.id}" ${isOpen?'':'style="display:none"'}>
      <div class="hlist">${rows}</div>
    </div>
  </div>`
}

export function changeDay(delta) {
  if (state.currentOffset + delta > 0) return
  state.currentOffset += delta
  renderToday()
}

export function jumpTo(off) {
  state.currentOffset = off
  renderToday()
}

export function updateTopRing() {
  const {total,done} = countAll(state.currentOffset)
  const pct = total ? Math.round(done/total*100) : 0
  const C = 125.66
  const fill = document.querySelector('.ring-fill')
  const pctEl = document.querySelector('.ring-pct')
  if (fill) fill.setAttribute('stroke-dashoffset', C-C*pct/100)
  if (pctEl) pctEl.textContent = pct+'%'
  const scoreEl = document.querySelector('.topbar [style*="font-weight:500"]')
  if (scoreEl) scoreEl.textContent = done
}

export function updateStatCardsInline() {
  const tmp = document.createElement('div'); tmp.innerHTML = buildStatCards()
  const ex = document.querySelector('.stat-grid'); if(ex) ex.replaceWith(tmp.firstChild)
}

export function updateSectionProgress(habitId) {
  const sec = state.db.sections.find(sec => sec.habits.some(h => h.id === habitId))
  if (!sec) return
  const log = getLog()
  const done = sec.habits.filter(h=>isHabitDone(h,log)).length
  const total = sec.habits.length
  const pct = total ? Math.round(done/total*100) : 0
  const bar = document.querySelector(`#sec-${sec.id} .s-bar-fill`)
  const txt = document.querySelector(`#sec-${sec.id} .s-prog-text`)
  if(bar) bar.style.width = pct+'%'
  if(txt) txt.textContent = `${done}/${total}`
}

export function toggleSection(id) {
  const list = document.getElementById('list-'+id)
  const chev = document.querySelector(`#sec-${id} .s-chev`)
  if (!list) return
  const open = list.style.display !== 'none'
  list.style.display = open ? 'none' : ''
  if (chev) chev.classList.toggle('open', !open)
  if (open) state.openSections.delete(id); else state.openSections.add(id)
}
