import { state } from '../state.js'
import { getLog, setLog, findHabit, isHabitDone, fmtTimer } from '../utils.js'
import { toast } from './toast.js'

export function buildHabitRow(h, log) {
  const val = log[h.id]
  const done = isHabitDone(h, log)
  const type = h.type || 'checkbox'
  const cfg = h.config || {}
  let control = ''

  switch(type) {
    case 'checkbox':
      control = `<button class="cbtn${done?' done':''}" style="${done?'background:var(--accent);border-color:var(--accent)':''}" onclick="toggleCheck('${h.id}',this)">✓</button>`
      break
    case 'checkbox_round':
      control = `<button class="cbtn round${done?' done':''}" style="${done?'background:var(--accent);border-color:var(--accent)':''}" onclick="toggleCheck('${h.id}',this)">✓</button>`
      break
    case 'yesno': {
      const yn = log[h.id]
      control = `<div class="yesno-wrap">
        <button class="yesno-btn yes${yn===true?' active':''}" onclick="setYesNo('${h.id}',true)">Yes</button>
        <button class="yesno-btn no${yn===false?' active':''}" onclick="setYesNo('${h.id}',false)">No</button>
      </div>`
      break
    }
    case 'counter': {
      const cv = typeof val==='number' ? val : 0
      const goal = cfg.goal || 10
      const unit = cfg.unit || ''
      const step = cfg.step || 1
      control = `<div class="counter-wrap">
        <button class="counter-btn" onclick="adjustCounter('${h.id}',-${step})">−</button>
        <div class="counter-val" id="cv-${h.id}">${cv}</div>
        <button class="counter-btn" onclick="adjustCounter('${h.id}',${step})">+</button>
        <span class="counter-goal">/${goal}${unit?' '+unit:''}</span>
      </div>`
      break
    }
    case 'slider': {
      const sv = typeof val==='number' ? val : (cfg.min||0)
      const smin = cfg.min||0, smax = cfg.max||10, sstep = cfg.step||1, sunit = cfg.unit||''
      control = `<div class="slider-wrap">
        <input type="range" min="${smin}" max="${smax}" step="${sstep}" value="${sv}" oninput="updateSlider('${h.id}',this.value)" style="accent-color:var(--accent)">
        <span class="slider-val" id="sv-${h.id}">${sv}${sunit?' '+sunit:''}</span>
      </div>`
      break
    }
    case 'stars': {
      const sv2 = typeof val==='number' ? val : 0
      const smax2 = cfg.max || 5
      control = `<div class="stars-wrap">${Array.from({length:smax2},(_,i)=>
        `<span class="star${i<sv2?' lit':''}" onclick="setStar('${h.id}',${i+1})">★</span>`
      ).join('')}</div>`
      break
    }
    case 'mood': {
      const emojis = cfg.emojis || ['😔','😐','🙂','😊','🤩']
      const moodVal = log[h.id]
      control = `<div class="mood-wrap">${emojis.map((e,i) =>
        `<button class="mood-btn${moodVal===i?' selected':''}" onclick="setMood('${h.id}',${i})">${e}</button>`
      ).join('')}</div>`
      break
    }
    case 'timer': {
      const tgoal = cfg.goal || 30
      const tsecs = typeof val==='number' ? val : 0
      const tpct = Math.min(100,Math.round(tsecs/tgoal/60*100))
      const running = state.timers[h.id]?.running
      control = `<div class="timer-wrap">
        <div class="timer-display" id="td-${h.id}">${fmtTimer(tsecs)}</div>
        <button class="timer-btn${running?' running':''}" id="tb-${h.id}" onclick="toggleTimer('${h.id}',${tgoal})">${running?'⏸':'▶'}</button>
        <button class="timer-btn" onclick="resetTimer('${h.id}')" title="Reset">↺</button>
        <div class="timer-progress"><div class="timer-progress-fill" id="tp-${h.id}" style="width:${tpct}%"></div></div>
        <span style="font-size:10px;color:var(--muted)">${tgoal}m</span>
      </div>`
      break
    }
    case 'checklist': {
      const items = cfg.items || []
      const clVals = log[h.id] || {}
      control = `<div style="display:flex;flex-direction:column;gap:3px;width:100%">${items.map((item,i) =>
        `<label class="checklist-item${clVals[i]?' done-item':''}">
          <input type="checkbox" ${clVals[i]?'checked':''} onchange="toggleChecklistItem('${h.id}',${i},this.checked)" style="accent-color:var(--accent)">
          <span>${item}</span>
        </label>`
      ).join('')}
      </div>`
      break
    }
    case 'note': {
      const noteVal = log[h.id] || ''
      const placeholder = cfg.placeholder || 'Write a note...'
      control = `<div class="note-wrap">
        <textarea class="note-input" rows="2" placeholder="${placeholder}" onblur="saveNote('${h.id}',this.value)" onchange="saveNote('${h.id}',this.value)">${noteVal}</textarea>
      </div>`
      break
    }
    case 'progress': {
      const psteps = cfg.steps || 5
      const plabel = cfg.label || ''
      const pval = typeof val==='number' ? val : 0
      control = `<div class="manprog-wrap">
        <div class="manprog-segs">${Array.from({length:psteps},(_,i) =>
          `<div class="manprog-seg${i<pval?' filled':''}" style="${i<pval?'background:var(--accent)':''}" onclick="setProgress('${h.id}',${psteps},${i})"></div>`
        ).join('')}
        </div>
        <span style="font-size:11px;color:var(--muted)">${pval}/${psteps}${plabel?' '+plabel:''}</span>
      </div>`
      break
    }
  }

  const isMultiline = ['checklist','note','progress'].includes(type)

  return `<div class="hrow" id="hrow-${h.id}">
    <div class="hinfo" style="${isMultiline?'width:100%':''}">
      <div class="hname${done&&!isMultiline?' done':''}">${h.name}</div>
      ${h.note&&state.db.settings.showNotes?`<div class="hnote">${h.note}</div>`:''}
      ${isMultiline?`<div style="margin-top:6px">${control}</div>`:''}
    </div>
    ${!isMultiline?control:''}
  </div>`
}

export function toggleCheck(id, btn) {
  const log = getLog(); const newVal = !log[id]
  setLog(id, newVal||null)
  btn.classList.toggle('done', newVal)
  btn.style.background = newVal ? 'var(--accent)' : ''
  btn.style.borderColor = newVal ? 'var(--accent)' : ''
  const nameEl = document.querySelector(`#hrow-${id} .hname`)
  if (nameEl) nameEl.classList.toggle('done', newVal)
  window._updateSectionProgress(id)
  window._updateTopRing()
  if (newVal) toast('✓')
}

export function setYesNo(id, val) {
  const log = getLog()
  const current = log[id]
  if (current === val) { setLog(id, null) } else { setLog(id, val) }
  const dk = _dateKey(state.currentOffset)
  document.querySelector(`#hrow-${id} .yesno-btn.yes`)?.classList.toggle('active', state.db.logs[dk]?.[id]===true)
  document.querySelector(`#hrow-${id} .yesno-btn.no`)?.classList.toggle('active', state.db.logs[dk]?.[id]===false)
  window._updateSectionProgress(id); window._updateTopRing()
}

function _dateKey(off = 0) {
  const d = new Date(); d.setDate(d.getDate() + off)
  return d.toISOString().slice(0,10)
}

export function adjustCounter(id, delta) {
  const log = getLog(); const cfg = findHabit(id)?.config||{}
  const current = typeof log[id]==='number' ? log[id] : 0
  const next = Math.max(0, current + delta)
  setLog(id, next||null)
  const el = document.getElementById('cv-'+id); if(el) el.textContent = next
  if (next >= (cfg.goal||1)) { toast('✓ Goal reached!') }
  window._updateSectionProgress(id); window._updateTopRing()
}

export function updateSlider(id, val) {
  const cfg = findHabit(id)?.config||{}
  const num = parseFloat(val)
  setLog(id, num||null)
  const el = document.getElementById('sv-'+id)
  if (el) el.textContent = num + (cfg.unit ? ' '+cfg.unit : '')
  window._updateSectionProgress(id); window._updateTopRing()
}

export function setStar(id, val) {
  const log = getLog(); const current = log[id]
  const next = current === val ? null : val
  setLog(id, next)
  const stars = document.querySelectorAll(`#hrow-${id} .star`)
  stars.forEach((s,i) => s.classList.toggle('lit', next!=null && i < next))
  window._updateSectionProgress(id); window._updateTopRing()
}

export function setMood(id, idx) {
  const log = getLog(); const current = log[id]
  const next = current === idx ? null : idx
  setLog(id, next!=null?next:null)
  document.querySelectorAll(`#hrow-${id} .mood-btn`).forEach((b,i)=>b.classList.toggle('selected',next===i))
  window._updateSectionProgress(id); window._updateTopRing()
}

export function toggleTimer(id, goalMins) {
  if (!state.timers[id]) state.timers[id] = {running:false, secs:0, interval:null}
  const t = state.timers[id]
  if (t.running) {
    clearInterval(t.interval); t.running = false
    const btn = document.getElementById('tb-'+id)
    if (btn) { btn.classList.remove('running'); btn.textContent='▶' }
  } else {
    t.running = true
    const btn = document.getElementById('tb-'+id)
    if (btn) { btn.classList.add('running'); btn.textContent='⏸' }
    t.interval = setInterval(()=>{
      t.secs++; setLog(id, t.secs)
      updateTimerDisplay(id)
      const pct = Math.min(100, Math.round(t.secs/goalMins/60*100))
      const pb = document.getElementById('tp-'+id); if(pb) pb.style.width=pct+'%'
      if (t.secs >= goalMins*60) { clearInterval(t.interval); t.running=false; toast('✓ Timer goal reached!') }
      window._updateSectionProgress(id); window._updateTopRing()
    }, 1000)
  }
}

export function resetTimer(id) {
  const t = state.timers[id]; if(t){ clearInterval(t.interval); t.running=false; t.secs=0 }
  setLog(id, null); updateTimerDisplay(id)
  const pb = document.getElementById('tp-'+id); if(pb) pb.style.width='0%'
  const btn = document.getElementById('tb-'+id); if(btn){btn.classList.remove('running');btn.textContent='▶'}
  window._updateSectionProgress(id); window._updateTopRing()
}

export function updateTimerDisplay(id) {
  const t = state.timers[id]; const log = getLog()
  const secs = t ? t.secs : (typeof log[id]==='number' ? log[id] : 0)
  const el = document.getElementById('td-'+id); if(el) el.textContent = fmtTimer(secs)
}

export function toggleChecklistItem(id, idx, checked) {
  const log = getLog(); const current = log[id] || {}
  current[idx] = checked; if(!checked) delete current[idx]
  setLog(id, Object.keys(current).length ? current : null)
  const item = document.querySelector(`#hrow-${id} .checklist-item:nth-child(${idx+1})`)
  if (item) item.classList.toggle('done-item', checked)
  window._updateSectionProgress(id); window._updateTopRing()
}

export function saveNote(id, val) {
  setLog(id, val.trim()||null)
  window._updateSectionProgress(id); window._updateTopRing()
}

export function setProgress(id, total, clickedIdx) {
  const log = getLog(); const current = log[id]||0
  const next = clickedIdx+1 === current ? 0 : clickedIdx+1
  setLog(id, next||null)
  const segs = document.querySelectorAll(`#hrow-${id} .manprog-seg`)
  segs.forEach((s,i)=>{ s.classList.toggle('filled',i<next); s.style.background=i<next?'var(--accent)':'' })
  const span = document.querySelector(`#hrow-${id} .manprog-wrap span`)
  const h = findHabit(id); if(span&&h) span.textContent=`${next}/${total}${h.config?.label?' '+h.config.label:''}`
  if (next >= total) toast('✓ Complete!')
  window._updateSectionProgress(id); window._updateTopRing()
}
