import { state, setState } from '../state.js'
import { ACTIVITY_LEVELS, MEAL_DEFS } from '../constants.js'
import { dateKey, persist } from '../utils.js'
import { toast } from '../components/toast.js'

export function renderDiet() {
  document.getElementById('topbar').innerHTML = `<div class="page-title">Diet & Health</div>`
  const tabs = ['calculator','daily','weight','meals']
  const tabLabels = {calculator:'Macro calculator', daily:'Daily log', weight:'Weight log', meals:'Meal timing'}
  const tabsHtml = `<div class="diet-tabs">${tabs.map(t=>
    `<button class="diet-tab${state.dietTab===t?' active':''}" onclick="switchDietTab('${t}')">${tabLabels[t]}</button>`
  ).join('')}
  </div>`
  let body = ''
  if (state.dietTab==='calculator') body = buildDietCalculator()
  else if (state.dietTab==='daily')  body = buildDailyLog()
  else if (state.dietTab==='weight') body = buildWeightLog()
  else if (state.dietTab==='meals')  body = buildMealTiming()
  document.getElementById('content').innerHTML = tabsHtml + body
}

export function switchDietTab(t) {
  setState({ dietTab: t })
  renderDiet()
}

export function calcMacros() {
  const p = state.db.diet.profile
  const bmr = p.sex==='male'
    ? 10*p.weight + 6.25*p.height - 5*p.age + 5
    : 10*p.weight + 6.25*p.height - 5*p.age - 161
  const tdee = Math.round(bmr * ACTIVITY_LEVELS[p.activityIndex].multiplier)
  const surplus = p.goal==='bulk' ? 250 : p.goal==='cut' ? -400 : 0
  const target = tdee + surplus
  const protein = Math.round(p.weight * 2.2)
  const fat = Math.round(target * 0.25 / 9)
  const carbs = Math.round((target - protein*4 - fat*9) / 4)
  const fiber = Math.round(p.weight * 0.42)
  const water = (p.weight * 0.038).toFixed(1)
  return {tdee, target, protein, carbs, fat, fiber, water}
}

export function buildDietCalculator() {
  const p = state.db.diet.profile
  const m = calcMacros()
  const pPct = Math.round(m.protein*4/m.target*100)
  const cPct = Math.round(m.carbs*4/m.target*100)
  const fPct = Math.round(m.fat*9/m.target*100)
  const goalLabel = p.goal==='bulk'?'Bulk +250 kcal':p.goal==='cut'?'Cut −400 kcal':'Maintain'
  return `<div class="d-2col">
    <div class="d-card">
      <div class="d-card-title">Your stats</div>
      <div class="sex-toggle">
        <button class="sex-btn${p.sex==='male'?' active':''}" onclick="dietSet('sex','male')">Male</button>
        <button class="sex-btn${p.sex==='female'?' active':''}" onclick="dietSet('sex','female')">Female</button>
      </div>
      ${dSlider('Age','age',15,60,p.age,'yrs')}
      ${dSlider('Weight','weight',40,150,p.weight,'kg')}
      ${dSlider('Height','height',140,215,p.height,'cm')}
      <div class="d-card-title" style="margin-top:14px">Activity level</div>
      <div class="activity-list">${ACTIVITY_LEVELS.map((a,i)=>`
        <button class="act-btn${p.activityIndex===i?' active':''}" onclick="dietSet('activityIndex',${i})">
          <span class="act-btn-name">${a.label}</span>
          <span class="act-btn-desc">${a.desc}</span>
        </button>`).join('')}
      </div>
      <div class="d-card-title" style="margin-top:14px">Goal</div>
      <div class="sex-toggle">
        <button class="sex-btn${p.goal==='bulk'?' active':''}" onclick="dietSet('goal','bulk')">Bulk</button>
        <button class="sex-btn${p.goal==='maintain'?' active':''}" onclick="dietSet('goal','maintain')">Maintain</button>
        <button class="sex-btn${p.goal==='cut'?' active':''}" onclick="dietSet('goal','cut')">Cut</button>
      </div>
    </div>
    <div>
      <div class="d-card">
        <div class="d-card-title">Your targets</div>
        <span class="goal-badge ${p.goal}">${goalLabel}</span>
        <div class="stat-grid" style="grid-template-columns:repeat(2,1fr);margin-bottom:14px">
          <div class="stat-card"><div class="stat-num">${m.tdee.toLocaleString()}</div><div class="stat-lbl">TDEE kcal</div></div>
          <div class="stat-card"><div class="stat-num">${m.target.toLocaleString()}</div><div class="stat-lbl">Target kcal</div></div>
          <div class="stat-card"><div class="stat-num">${m.water}L</div><div class="stat-lbl">Water /day</div></div>
          <div class="stat-card"><div class="stat-num">${m.fiber}g</div><div class="stat-lbl">Fiber /day</div></div>
        </div>
        <div class="d-3col">
          <div class="macro-big" style="border-top:2px solid #a89de8">
            <div class="macro-big-g" style="color:#a89de8">${m.protein}g</div>
            <div class="macro-big-name">Protein</div>
            <div class="macro-big-note">2.2g/kg · muscle</div>
          </div>
          <div class="macro-big" style="border-top:2px solid #7db3d8">
            <div class="macro-big-g" style="color:#7db3d8">${m.carbs}g</div>
            <div class="macro-big-name">Carbs</div>
            <div class="macro-big-note">~${cPct}% · energy</div>
          </div>
          <div class="macro-big" style="border-top:2px solid #e8b86d">
            <div class="macro-big-g" style="color:#e8b86d">${m.fat}g</div>
            <div class="macro-big-name">Fat</div>
            <div class="macro-big-note">~${fPct}% · hormones</div>
          </div>
        </div>
        <div class="mbar-wrap">
          <div class="mbar">
            <div style="width:${pPct}%;background:#a89de8"></div>
            <div style="width:${cPct}%;background:#7db3d8"></div>
            <div style="width:${fPct}%;background:#e8b86d"></div>
          </div>
          <div class="mbar-legend">
            <div class="mbar-leg"><div class="mbar-dot" style="background:#a89de8"></div>Protein ${pPct}%</div>
            <div class="mbar-leg"><div class="mbar-dot" style="background:#7db3d8"></div>Carbs ${cPct}%</div>
            <div class="mbar-leg"><div class="mbar-dot" style="background:#e8b86d"></div>Fat ${fPct}%</div>
          </div>
        </div>
      </div>
      <div class="d-card">
        <div class="d-card-title">Recommended supplements</div>
        <div class="supp-list">
          <div class="supp-row"><span class="supp-badge" style="background:rgba(168,157,232,0.15);color:#a89de8;border:1px solid rgba(168,157,232,0.3)">Creatine</span>5g/day · strength, power output & cognition</div>
          <div class="supp-row"><span class="supp-badge" style="background:var(--blue-bg);color:var(--blue);border:1px solid rgba(125,179,216,0.3)">Omega-3</span>2–3g EPA+DHA daily · brain health & inflammation</div>
          <div class="supp-row"><span class="supp-badge" style="background:var(--green-bg);color:var(--green);border:1px solid var(--green-bd)">Vitamin D3</span>2,000–4,000 IU/day · testosterone, immunity & mood</div>
          <div class="supp-row"><span class="supp-badge" style="background:var(--amber-bg);color:var(--amber);border:1px solid rgba(232,184,109,0.3)">Magnesium</span>300–400mg before bed · sleep quality & recovery</div>
          <div class="supp-row"><span class="supp-badge" style="background:var(--coral-bg,rgba(224,138,114,0.12));color:#e08a72;border:1px solid rgba(224,138,114,0.3)">Zinc</span>15–25mg/day · testosterone & immune support</div>
        </div>
      </div>
    </div>
  </div>`
}

export function dSlider(label, key, min, max, val, unit) {
  return `<div class="d-slider-row">
    <div class="d-slider-hd"><span class="d-slider-lbl">${label}</span><span class="d-slider-val" id="dsv-${key}">${val} ${unit}</span></div>
    <input type="range" class="d-range" min="${min}" max="${max}" value="${val}" oninput="dietSlider('${key}',this.value,'${unit}')">
    <div class="d-slider-range"><span>${min} ${unit}</span><span>${max} ${unit}</span></div>
  </div>`
}

export function dietSlider(key, val, unit) {
  state.db.diet.profile[key] = Number(val)
  const el = document.getElementById('dsv-'+key); if(el) el.textContent = val+' '+unit
  persist()
  renderDiet()
}

export function dietSet(key, val) {
  state.db.diet.profile[key] = val
  persist()
  renderDiet()
}

export function buildDailyLog() {
  const dk = dateKey(state.currentOffset)
  const entries = state.db.diet.foodLogs[dk] || []
  const water = state.db.diet.waterLogs[dk] || 0
  const m = calcMacros()
  const waterGoalGlasses = Math.ceil(parseFloat(m.water) / 0.25)
  const waterGoalL = m.water
  const consumed = entries.reduce((a,e)=>({
    kcal:a.kcal+(e.kcal||0),
    protein:a.protein+(e.protein||0),
    carbs:a.carbs+(e.carbs||0),
    fat:a.fat+(e.fat||0)
  }), {kcal:0,protein:0,carbs:0,fat:0})

  const macroBar = (label, con, target, color) => {
    const pct = target ? Math.min(100, Math.round(con/target*100)) : 0
    const over = con > target
    return `<div class="macro-prog-row">
      <div class="macro-prog-label">${label}</div>
      <div class="macro-prog-track"><div class="macro-prog-fill" style="width:${pct}%;background:${over?'var(--red)':color}"></div></div>
      <div class="macro-prog-val">${con}${label==='Calories'?'':' g'} / ${target}${label==='Calories'?' kcal':' g'}</div>
    </div>`
  }

  const cups = `<div class="water-grid" style="grid-template-columns:repeat(${Math.min(waterGoalGlasses,10)},1fr)">${Array.from({length:waterGoalGlasses},(_,i)=>
    `<button class="water-cup${i<water?' filled':''}" onclick="toggleWater(${i},${water},${waterGoalGlasses})" title="${i+1} glass">${i<water?'💧':'○'}</button>`
  ).join('')}</div>`

  const foodRows = entries.length ? entries.map((e,i)=>`
    <div class="food-entry">
      <div class="food-entry-name">${e.name}</div>
      <div class="food-macros">
        <span class="food-m"><span>${e.kcal||0}</span> kcal</span>
        <span class="food-m"><span>${e.protein||0}</span>p</span>
        <span class="food-m"><span>${e.carbs||0}</span>c</span>
        <span class="food-m"><span>${e.fat||0}</span>f</span>
      </div>
      <button class="btn xs ghost danger" onclick="deleteFoodEntry(${i})">✕</button>
    </div>`).join('')
    : `<div style="font-size:12px;color:var(--muted);padding:8px 0">No entries yet. Add a meal below.</div>`

  return `<div class="d-2col">
    <div>
      <div class="d-card">
        <div class="d-card-title">Macro progress today</div>
        ${macroBar('Calories',consumed.kcal,m.target,'var(--accent)')}
        ${macroBar('Protein',consumed.protein,m.protein,'#a89de8')}
        ${macroBar('Carbs',consumed.carbs,m.carbs,'#7db3d8')}
        ${macroBar('Fat',consumed.fat,m.fat,'#e8b86d')}
      </div>
      <div class="d-card">
        <div class="d-card-title">Water — ${water}/${waterGoalGlasses} glasses</div>
        ${cups}
        <div style="font-size:11px;color:var(--muted);margin-top:4px">Goal: ${waterGoalGlasses} glasses (~${waterGoalL}L) · based on your weight</div>
      </div>
    </div>
    <div>
      <div class="d-card">
        <div class="d-card-title">Food log</div>
        <div class="food-log">${foodRows}</div>
        <div class="food-add-form" style="margin-top:10px">
          <input class="wide" id="fa-name" placeholder="Food name" onkeydown="if(event.key==='Enter')addFoodEntry()">
          <input class="narrow" id="fa-kcal" placeholder="kcal" type="number" min="0">
          <input class="narrow" id="fa-p" placeholder="P (g)" type="number" min="0">
          <input class="narrow" id="fa-c" placeholder="C (g)" type="number" min="0">
          <input class="narrow" id="fa-f" placeholder="F (g)" type="number" min="0">
          <button class="btn sm primary" onclick="addFoodEntry()">Add</button>
        </div>
        ${entries.length?`<div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border);display:flex;justify-content:space-between;font-size:12px;color:var(--muted)">
          <span>Total: <b style="color:var(--text)">${consumed.kcal} kcal</b></span>
          <span>P:<b style="color:#a89de8">${consumed.protein}g</b> C:<b style="color:#7db3d8">${consumed.carbs}g</b> F:<b style="color:#e8b86d">${consumed.fat}g</b></span>
        </div>`:''}
      </div>
    </div>
  </div>`
}

export function toggleWater(idx, current, goal) {
  const dk = dateKey(state.currentOffset)
  if (!state.db.diet.waterLogs) state.db.diet.waterLogs = {}
  state.db.diet.waterLogs[dk] = idx < current ? idx : Math.min(idx+1, goal)
  persist(); renderDiet()
}

export function addFoodEntry() {
  const name = document.getElementById('fa-name')?.value.trim(); if(!name) return
  const kcal = parseInt(document.getElementById('fa-kcal')?.value)||0
  const protein = parseInt(document.getElementById('fa-p')?.value)||0
  const carbs = parseInt(document.getElementById('fa-c')?.value)||0
  const fat = parseInt(document.getElementById('fa-f')?.value)||0
  const dk = dateKey(state.currentOffset)
  if (!state.db.diet.foodLogs[dk]) state.db.diet.foodLogs[dk] = []
  state.db.diet.foodLogs[dk].push({name,kcal,protein,carbs,fat})
  persist(); renderDiet(); toast('Added')
}

export function deleteFoodEntry(idx) {
  const dk = dateKey(state.currentOffset)
  state.db.diet.foodLogs[dk]?.splice(idx,1); persist(); renderDiet()
}

export function buildWeightLog() {
  const entries = [...(state.db.diet.weightLog||[])].sort((a,b)=>b.date.localeCompare(a.date))
  const rows = entries.slice(0,20).map((e,i)=>{
    const prev = entries[i+1]
    const diff = prev ? (e.weight-prev.weight).toFixed(1) : null
    const dc = diff===null?'':parseFloat(diff)>0?'var(--red)':parseFloat(diff)<0?'var(--green)':'var(--muted)'
    return `<div class="weight-entry">
      <div class="weight-date">${e.date}</div>
      <div class="weight-val">${e.weight} kg</div>
      ${diff!==null?`<div class="weight-diff" style="color:${dc}">${parseFloat(diff)>0?'+':''}${diff}</div>`:''}
      <button class="btn xs ghost danger" onclick="deleteWeight('${e.date}')">✕</button>
    </div>`
  }).join('') || `<div style="font-size:12px;color:var(--muted);padding:8px 0">No entries yet.</div>`

  const chartData = [...(state.db.diet.weightLog||[])].sort((a,b)=>a.date.localeCompare(b.date)).slice(-14)
  let chart = ''
  if (chartData.length > 1) {
    const wmin = Math.min(...chartData.map(e=>e.weight))-1
    const wmax = Math.max(...chartData.map(e=>e.weight))+1
    chart = `<div style="display:flex;align-items:flex-end;gap:3px;height:70px;margin:12px 0 4px">${chartData.map(e=>{
      const h = Math.round((e.weight-wmin)/(wmax-wmin)*60)+4
      return `<div style="display:flex;flex-direction:column;align-items:center;flex:1;gap:2px">
        <div style="flex:1;display:flex;align-items:flex-end;width:100%"><div style="width:100%;height:${h}px;background:var(--accent);border-radius:3px 3px 0 0;opacity:0.8"></div></div>
        <div style="font-size:9px;color:var(--hint)">${e.date.slice(5)}</div>
      </div>`
    }).join('')}</div>`
  }
  const cd = chartData.length ? chartData[chartData.length-1].weight : state.db.diet.profile.weight
  const start = chartData.length>1 ? chartData[0].weight : null
  const totalChange = start ? (cd-start).toFixed(1) : null

  return `<div class="d-2col">
    <div>
      <div class="d-card">
        <div class="d-card-title">Weight trend</div>
        ${chartData.length>1?`<div style="display:flex;gap:12px;margin-bottom:6px">
          <div class="stat-card" style="flex:1"><div class="stat-num">${cd}</div><div class="stat-lbl">Current kg</div></div>
          ${totalChange!==null?`<div class="stat-card" style="flex:1"><div class="stat-num" style="color:${parseFloat(totalChange)>0?'var(--red)':parseFloat(totalChange)<0?'var(--green)':'var(--text)'}">${parseFloat(totalChange)>0?'+':''}${totalChange}</div><div class="stat-lbl">Change kg</div></div>`:''}
        </div>`:''}
        ${chart||`<div style="font-size:12px;color:var(--muted)">Log at least 2 entries to see chart</div>`}
      </div>
      <div class="d-card">
        <div class="d-card-title">Log weight</div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <input class="form-input" type="number" id="w-val" placeholder="e.g. 75.5" step="0.1" min="30" max="250" style="width:110px">
          <span style="font-size:13px;color:var(--muted)">kg</span>
          <input class="form-input" type="date" id="w-date" value="${dateKey()}" style="flex:1;min-width:130px">
          <button class="btn primary" onclick="logWeight()">Log</button>
        </div>
      </div>
    </div>
    <div class="d-card" style="height:fit-content">
      <div class="d-card-title">History</div>
      <div class="weight-entries">${rows}</div>
    </div>
  </div>`
}

export function logWeight() {
  const val = parseFloat(document.getElementById('w-val')?.value); if(!val) return
  const date = document.getElementById('w-date')?.value || dateKey()
  if (!state.db.diet.weightLog) state.db.diet.weightLog = []
  state.db.diet.weightLog = state.db.diet.weightLog.filter(e=>e.date!==date)
  state.db.diet.weightLog.push({date,weight:val})
  state.db.diet.weightLog.sort((a,b)=>a.date.localeCompare(b.date))
  persist(); renderDiet(); toast('Weight logged')
}

export function deleteWeight(date) {
  state.db.diet.weightLog = state.db.diet.weightLog.filter(e=>e.date!==date)
  persist(); renderDiet()
}

export function buildMealTiming() {
  const m = calcMacros()
  const rows = MEAL_DEFS.map(meal=>`
    <div class="meal-row">
      <div class="meal-dot" style="background:${meal.color}"></div>
      <div class="meal-time">${meal.time}</div>
      <div style="flex:1">
        <div class="meal-name">${meal.name}${meal.pct?`<span class="meal-kcal">~${Math.round(m.target*meal.pct)} kcal</span>`:''}</div>
        <div class="meal-desc">${meal.desc}</div>
      </div>
    </div>`).join('')

  const mealRows = MEAL_DEFS.filter(x=>x.pct).map(meal=>{
    const mk=Math.round(m.target*meal.pct),mp=Math.round(m.protein*meal.pct*1.1),mc=Math.round(m.carbs*meal.pct),mf=Math.round(m.fat*meal.pct)
    return `<tr style="border-bottom:1px solid var(--border)">
      <td style="padding:7px 10px;font-size:12px;color:var(--text)">${meal.name.split('—')[0].trim()}</td>
      <td style="padding:7px 10px;font-size:12px;text-align:right;color:var(--muted)">${mk}</td>
      <td style="padding:7px 10px;font-size:12px;text-align:right;color:#a89de8">${mp}g</td>
      <td style="padding:7px 10px;font-size:12px;text-align:right;color:#7db3d8">${mc}g</td>
      <td style="padding:7px 10px;font-size:12px;text-align:right;color:#e8b86d">${mf}g</td>
    </tr>`
  }).join('')

  return `<div class="d-2col">
    <div class="d-card"><div class="d-card-title">Meal schedule</div><div class="meal-list">${rows}</div></div>
    <div>
      <div class="d-card">
        <div class="d-card-title">Macro breakdown per meal</div>
        <table style="width:100%;border-collapse:collapse">
          <thead><tr style="border-bottom:1px solid var(--border2)">
            <th style="padding:6px 10px;font-size:10px;color:var(--muted);text-align:left;font-weight:400;text-transform:uppercase;letter-spacing:.4px">Meal</th>
            <th style="padding:6px 10px;font-size:10px;color:var(--muted);text-align:right;font-weight:400">kcal</th>
            <th style="padding:6px 10px;font-size:10px;color:#a89de8;text-align:right;font-weight:400">P</th>
            <th style="padding:6px 10px;font-size:10px;color:#7db3d8;text-align:right;font-weight:400">C</th>
            <th style="padding:6px 10px;font-size:10px;color:#e8b86d;text-align:right;font-weight:400">F</th>
          </tr></thead>
          <tbody>${mealRows}</tbody>
        </table>
      </div>
      <div class="d-card">
        <div class="d-card-title">Nutrient timing principles</div>
        <div style="display:flex;flex-direction:column;gap:8px;font-size:12px;color:var(--muted);line-height:1.6">
          <p>🌅 <b style="color:var(--text)">Morning:</b> High protein + complex carbs. Suppresses cortisol, fuels focus.</p>
          <p>☀️ <b style="color:var(--text)">Lunch:</b> Biggest meal. Insulin sensitivity peaks midday — load carbs here.</p>
          <p>⚡ <b style="color:var(--text)">Pre-workout:</b> Fast carbs only. No high fat/fiber — slows digestion.</p>
          <p>🔥 <b style="color:var(--text)">Post-workout:</b> Most critical. Whey + high-GI carbs within 30–45 min.</p>
          <p>🌙 <b style="color:var(--text)">Dinner:</b> Shift toward fat. Supports testosterone production overnight.</p>
          <p>😴 <b style="color:var(--text)">Before bed:</b> Casein/cottage cheese. Slow protein feeds muscles 6–8 hrs.</p>
        </div>
      </div>
    </div>
  </div>`
}
