import { state } from '../state.js'
import { DAYS, PRAYER_DEF } from '../constants.js'
import { dateKey, countAll, isHabitDone, getLog } from '../utils.js'

export function buildWeekStrip() {
  let h = '<div class="week-strip">'
  for (let i=-6;i<=0;i++) {
    const d = new Date(); d.setDate(d.getDate()+i)
    const dk = d.toISOString().slice(0,10)
    const hasData = state.db.logs[dk] && Object.values(state.db.logs[dk]).some(v=>v)
    const sel = i === state.currentOffset
    h += `<div class="wday${i===0?' today':''}${hasData?' has-data':''}${sel?' selected':''}" onclick="jumpTo(${i})">
      <div class="wday-letter">${DAYS[d.getDay()][0]}</div>
      <div class="wday-num">${d.getDate()}</div>
      <div class="wday-dot"></div>
    </div>`
  }
  return h + '</div>'
}

export function buildStatCards() {
  const log = getLog()
  let streak = 0; const dd = new Date()
  for (let i=0;i<400;i++) {
    const k = new Date(dd); k.setDate(k.getDate()-i)
    const l = state.db.logs[k.toISOString().slice(0,10)]||{}
    if (Object.values(l).some(v=>v)) streak++; else break
  }
  const fardDone = PRAYER_DEF.filter(p=>p.fard&&log['fard-'+p.id]).length
  const sunnahDone = PRAYER_DEF.reduce((a,p)=>a+p.sunnah.filter(s=>log[s.id]).length,0)
  const sunnahTotal = PRAYER_DEF.reduce((a,p)=>a+p.sunnah.length,0)
  let wt=0,wd=0; for(let i=-6;i<=0;i++){const r=countAll(i);wt+=r.total;wd+=r.done}
  return `<div class="stat-grid">
    <div class="stat-card"><div class="stat-num">${streak}</div><div class="stat-lbl">Day streak</div></div>
    <div class="stat-card"><div class="stat-num">${fardDone}/5</div><div class="stat-lbl">Prayers on time</div></div>
    <div class="stat-card"><div class="stat-num">${sunnahDone}/${sunnahTotal}</div><div class="stat-lbl">Sunnah today</div></div>
    <div class="stat-card"><div class="stat-num">${wt?Math.round(wd/wt*100):0}%</div><div class="stat-lbl">Week score</div></div>
  </div>`
}
