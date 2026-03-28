import { state } from '../state.js'
import { DAYS, PRAYER_DEF } from '../constants.js'
import { dateKey, countAllByKey, isHabitDone } from '../utils.js'

export function renderAnalytics() {
  document.getElementById('topbar').innerHTML = `<div class="page-title">Analytics</div>`
  const today = new Date()
  let hm = '<div class="heatmap">'
  for (let i=364;i>=0;i--) {
    const d = new Date(today); d.setDate(d.getDate()-i)
    const dk = d.toISOString().slice(0,10)
    const {total,done} = countAllByKey(dk)
    const p = total ? done/total : 0
    const lvl = p===0?0:p<.25?1:p<.5?2:p<.75?3:4
    hm += `<div class="hm-cell hm-${lvl}" title="${dk}: ${Math.round(p*100)}%"></div>`
  }
  hm += `</div><div class="hm-legend">Less <div class="hm-swatch hm-0"></div><div class="hm-swatch hm-1"></div><div class="hm-swatch hm-2"></div><div class="hm-swatch hm-3"></div><div class="hm-swatch hm-4"></div> More</div>`

  let bars = '<div class="bar-chart">'
  for (let i=6;i>=0;i--) {
    const d = new Date(today); d.setDate(d.getDate()-i)
    const dk = d.toISOString().slice(0,10)
    const {total,done} = countAllByKey(dk)
    const p = total ? Math.round(done/total*100) : 0
    bars += `<div class="bar-col"><div class="bar-fill" style="height:${p}%;background:var(--accent);opacity:${i===0?1:0.55}"></div><div class="bar-lbl">${DAYS[d.getDay()][0]}</div></div>`
  }
  bars += '</div>'

  const cats = [{id:'faith',title:'Prayer & Faith',color:'var(--blue)'},...state.db.sections.map(s=>({id:s.id,title:s.title,color:s.color}))]
  let catRows = ''
  cats.forEach(cat => {
    let t=0,dn=0
    for (let i=29;i>=0;i--) {
      const dk = dateKey(-i)
      const log = state.db.logs[dk]||{}
      if (cat.id==='faith') {
        PRAYER_DEF.forEach(p=>{
          if(p.fard){t++;if(log['fard-'+p.id])dn++}
          p.sunnah.forEach(s=>{t++;if(log[s.id])dn++})
        })
      } else {
        const sec = state.db.sections.find(s=>s.id===cat.id)
        if (sec) sec.habits.forEach(h=>{t++;if(isHabitDone(h,log))dn++})
      }
    }
    const p = t ? Math.round(dn/t*100) : 0
    catRows += `<div class="cat-row"><div class="cat-name">${cat.title}</div><div class="cat-track"><div class="cat-fill" style="width:${p}%;background:${cat.color}"></div></div><div class="cat-pct">${p}%</div></div>`
  })

  let streak=0; const dd2=new Date()
  for (let i=0;i<400;i++) {
    const k=new Date(dd2); k.setDate(k.getDate()-i)
    const l=state.db.logs[k.toISOString().slice(0,10)]||{}
    if(Object.values(l).some(v=>v)) streak++; else break
  }
  const tracked = Object.keys(state.db.logs).filter(k=>Object.values(state.db.logs[k]).some(v=>v)).length
  let at=0,ad=0
  for (let i=0;i<365;i++) {
    const r = countAllByKey(new Date(today-i*86400000).toISOString().slice(0,10))
    at+=r.total; ad+=r.done
  }

  document.getElementById('content').innerHTML=`
    <div class="stat-grid">
      <div class="stat-card"><div class="stat-num">${streak}</div><div class="stat-lbl">Current streak</div></div>
      <div class="stat-card"><div class="stat-num">${tracked}</div><div class="stat-lbl">Days tracked</div></div>
      <div class="stat-card"><div class="stat-num">${at?Math.round(ad/at*100):0}%</div><div class="stat-lbl">Overall (365d)</div></div>
      <div class="stat-card"><div class="stat-num">${ad}</div><div class="stat-lbl">Habits done (365d)</div></div>
    </div>
    <div class="analytics-grid">
      <div class="a-card full"><div class="a-title">Activity — last 365 days</div>${hm}</div>
      <div class="a-card"><div class="a-title">Last 7 days</div>${bars}</div>
      <div class="a-card"><div class="a-title">Category breakdown (30 days)</div>${catRows}</div>
    </div>`
}
