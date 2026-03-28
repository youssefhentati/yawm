import { PRAYER_DEF } from '../constants.js'
import { state } from '../state.js'
import { getLog, setLog } from '../utils.js'

export function buildPrayerSection(log) {
  const l = log || getLog()
  let pT = 0, pD = 0
  PRAYER_DEF.forEach(p => {
    if (p.fard) { pT++; if (l['fard-'+p.id]) pD++ }
    p.sunnah.forEach(s => { pT++; if (l[s.id]) pD++ })
  })
  const pct = pT ? Math.round(pD/pT*100) : 0
  const isOpen = state.openSections.has('faith')
  const cols = PRAYER_DEF.map(p => {
    const fd = !!l['fard-'+p.id]
    const rows = p.sunnah.map(s => `<div class="p-row">
      <span class="p-lbl">${s.r}</span>
      <button class="pcbtn sunnah${l[s.id]?' done':''}" onclick="togglePrayer('${s.id}')">✓</button>
      <span style="font-size:8px;color:var(--hint)">${s.pos==='before'?'↑':'↓'}</span>
    </div>`).join('')
    return `<div class="p-col">
      <div class="p-name">${p.name}</div>
      <div class="p-checks">
        ${p.fard?`<button class="pcbtn fard${fd?' done':''}" onclick="togglePrayer('fard-${p.id}')">✓</button>`:'<div style="height:18px"></div>'}
        ${rows}
      </div>
    </div>`
  }).join('')
  return `<div class="section" id="sec-faith">
    <div class="s-head" onclick="toggleSection('faith')">
      <div class="s-dot" style="background:var(--blue)"></div>
      <div class="s-title">Prayer & Faith</div>
      <div class="s-prog-text">${pD}/${pT}</div>
      <div class="s-bar-track"><div class="s-bar-fill" style="width:${pct}%;background:var(--blue)"></div></div>
      <span class="s-chev${isOpen?' open':''}">▶</span>
    </div>
    <div id="list-faith" ${isOpen?'':'style="display:none"'}>
      <div class="prayer-wrap">
        <div class="prayer-grid">${cols}</div>
        <div class="p-legend">
          <div class="p-leg"><div class="p-leg-dot" style="background:var(--blue)"></div>Fard</div>
          <div class="p-leg"><div class="p-leg-dot" style="background:var(--amber)"></div>Sunnah</div>
          <div style="font-size:10px;color:var(--hint);margin-left:auto">↑ before · ↓ after</div>
        </div>
      </div>
    </div>
  </div>`
}

export function togglePrayer(id) {
  const log = getLog(); setLog(id, !log[id]||null)
  const prayerSec = document.getElementById('sec-faith')
  if (prayerSec) prayerSec.outerHTML = buildPrayerSection()
  window._updateTopRing()
  window._updateStatCardsInline()
}
