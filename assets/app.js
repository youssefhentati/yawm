// ══════════════════════════════════════
//  CONSTANTS
// ══════════════════════════════════════
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const PALETTE = ['#7ecb8f','#7db3d8','#e8b86d','#d88faa','#6ecfc4','#e08a72','#a89de8','#c4c4c4','#e8d87a','#85c0d8','#d8a87a','#a8d87a']
const ACCENT_OPTIONS = [
  {name:'Sage',val:'#7ecb8f'},{name:'Blue',val:'#7db3d8'},{name:'Amber',val:'#e8b86d'},
  {name:'Pink',val:'#d88faa'},{name:'Teal',val:'#6ecfc4'},{name:'Coral',val:'#e08a72'},
  {name:'Purple',val:'#a89de8'},{name:'Gold',val:'#d4a843'}
]
const HABIT_TYPES = [
  {id:'checkbox',    name:'Checkbox',     icon:'☑', desc:'Simple done/not done'},
  {id:'checkbox_round',name:'Circle check',icon:'◉', desc:'Round checkbox style'},
  {id:'yesno',       name:'Yes / No',     icon:'○●', desc:'Explicit yes or no'},
  {id:'counter',     name:'Counter',      icon:'123', desc:'Count up to a goal'},
  {id:'slider',      name:'Slider',       icon:'◁▷', desc:'Value on a range'},
  {id:'stars',       name:'Stars',        icon:'★★★', desc:'Rate 1–5 stars'},
  {id:'mood',        name:'Mood',         icon:'🙂', desc:'Pick an emoji feeling'},
  {id:'timer',       name:'Timer',        icon:'⏱', desc:'Track time spent'},
  {id:'checklist',   name:'Checklist',    icon:'≡', desc:'Multiple sub-steps'},
  {id:'note',        name:'Note',         icon:'✎', desc:'Write a short note'},
  {id:'progress',    name:'Progress bar', icon:'▬▬', desc:'Tap segments to fill'},
]

const PRAYER_DEF = [
  {id:'fajr',    name:'Fajr',    fard:true, sunnah:[{id:'fajr-b2',r:'2',pos:'before'}]},
  {id:'dhuha',   name:'Dhuha',   fard:false,sunnah:[{id:'dhuha-2',r:'2',pos:'after'}]},
  {id:'dhuhr',   name:'Dhuhr',   fard:true, sunnah:[{id:'dhuhr-b4',r:'4',pos:'before'},{id:'dhuhr-a2',r:'2',pos:'after'}]},
  {id:'asr',     name:'Asr',     fard:true, sunnah:[{id:'asr-b4',r:'4',pos:'before'}]},
  {id:'maghrib', name:'Maghrib', fard:true, sunnah:[{id:'magh-b2',r:'2',pos:'before'},{id:'magh-a2',r:'2',pos:'after'}]},
  {id:'isha',    name:'Isha',    fard:true, sunnah:[{id:'isha-b2',r:'2',pos:'before'},{id:'isha-a2',r:'2',pos:'after'},{id:'witr',r:'W',pos:'after'}]},
]

const DEFAULT_SETTINGS = {
  theme: 'dark',
  accent: '#7ecb8f',
  showNotes: true,
  showStreakOnLoad: true,
  weekStartsMonday: false,
  accentOnCheck: true,
}

// ══════════════════════════════════════
//  STATE
// ══════════════════════════════════════
let DB = { sections:[], logs:{}, settings:{...DEFAULT_SETTINGS}, diet:{} }
let currentOffset = 0
let currentPage = 'today'
let openSections = new Set(['faith'])
let timers = {}
let toastTimer
let modalStack = []


// ══════════════════════════════════════
//  DIET & HEALTH PAGE
// ══════════════════════════════════════
const ACTIVITY_LEVELS = [
  {label:'Sedentary',      desc:'Desk job, little exercise',   multiplier:1.2},
  {label:'Lightly active', desc:'1–3x workouts/week',          multiplier:1.375},
  {label:'Moderately active',desc:'3–5x workouts/week',        multiplier:1.55},
  {label:'Very active',    desc:'6–7x workouts/week',          multiplier:1.725},
  {label:'Athlete',        desc:'2x/day or physical job',      multiplier:1.9},
]
const MEALS_DEF = [
  {time:'7:00 AM',              name:'Breakfast',            pct:0.25, color:'#7ecb8f', desc:'Oats + eggs or Greek yogurt + fruit. High protein + complex carbs. Sustains morning focus.'},
  {time:'10:30 AM',             name:'Mid-morning snack',    pct:0.1,  color:'#7db3d8', desc:'Mixed nuts + fruit or rice cakes + peanut butter. Prevents energy crash before lunch.'},
  {time:'1:00 PM',              name:'Lunch — biggest meal', pct:0.3,  color:'#a89de8', desc:'Chicken/fish + rice or sweet potato + veggies. Biggest carb meal when insulin sensitivity peaks.'},
  {time:'60–90 min pre-workout',name:'Pre-workout meal',     pct:0.1,  color:'#e8b86d', desc:'Banana + protein shake or rice + lean meat. Fast carbs top up glycogen.'},
  {time:'Within 30–45 min',     name:'Post-workout ⚡',      pct:null, color:'#e08a72', desc:'Whey protein + white rice or banana. High GI carbs + fast protein spike insulin and flood muscles.'},
  {time:'7:30–8:00 PM',         name:'Dinner',               pct:0.2,  color:'#6ecfc4', desc:'Salmon or beef + veggies + smaller carbs. Shift toward fats — supports testosterone overnight.'},
  {time:'30 min before bed',    name:'Casein / slow protein',pct:0.05, color:'#7a7870', desc:'Cottage cheese or casein shake. Digests over 6–8 hrs, feeding muscles overnight.'},
]

let dietTab = 'calculator'

function calcMacros() {
  const p = DB.diet.profile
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

function renderDiet() {
  document.getElementById('topbar').innerHTML = `<div class="page-title">Diet & Health</div>`
  const tabs = ['calculator','daily','weight','meals']
  const tabLabels = {calculator:'Macro calculator', daily:'Daily log', weight:'Weight log', meals:'Meal timing'}
  const tabsHtml = `<div class="diet-tabs">${tabs.map(t=>`
    <button class="diet-tab${dietTab===t?' active':''}" onclick="switchDietTab('${t}')">${tabLabels[t]}</button>`).join('')}
  </div>`
  let body = ''
  if (dietTab==='calculator') body = buildDietCalculator()
  else if (dietTab==='daily')  body = buildDailyLog()
  else if (dietTab==='weight') body = buildWeightLog()
  else if (dietTab==='meals')  body = buildMealTiming()
  document.getElementById('content').innerHTML = tabsHtml + body
}
function switchDietTab(t) { dietTab = t; renderDiet() }

function buildDietCalculator() {
  const p = DB.diet.profile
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

function dSlider(label, key, min, max, val, unit) {
  return `<div class="d-slider-row">
    <div class="d-slider-hd"><span class="d-slider-lbl">${label}</span><span class="d-slider-val" id="dsv-${key}">${val} ${unit}</span></div>
    <input type="range" class="d-range" min="${min}" max="${max}" value="${val}" oninput="dietSlider('${key}',this.value,'${unit}')">
    <div class="d-slider-range"><span>${min} ${unit}</span><span>${max} ${unit}</span></div>
  </div>`
}

function dietSlider(key, val, unit) {
  DB.diet.profile[key] = Number(val)
  const el = document.getElementById('dsv-'+key); if(el) el.textContent = val+' '+unit
  persist()
  renderDiet()
}

function dietSet(key, val) { DB.diet.profile[key]=val; persist(); renderDiet() }

function buildDailyLog() {
  const dk = dateKey(currentOffset)
  const entries = DB.diet.foodLogs[dk] || []
  const water = DB.diet.waterLogs[dk] || 0
  const m = calcMacros()
  // water goal: calcMacros returns litres (e.g. 2.9L), convert to glasses (250ml each), round up
  const waterGoalGlasses = Math.ceil(parseFloat(m.water) / 0.25)
  const waterGoalL = m.water
  const consumed = entries.reduce((a,e)=>({kcal:a.kcal+(e.kcal||0),protein:a.protein+(e.protein||0),carbs:a.carbs+(e.carbs||0),fat:a.fat+(e.fat||0)}),{kcal:0,protein:0,carbs:0,fat:0})

  const macroBar = (label, con, target, color) => {
    const pct = target ? Math.min(100, Math.round(con/target*100)) : 0
    const over = con > target
    return `<div class="macro-prog-row">
      <div class="macro-prog-label">${label}</div>
      <div class="macro-prog-track"><div class="macro-prog-fill" style="width:${pct}%;background:${over?'var(--red)':color}"></div></div>
      <div class="macro-prog-val">${con}${label==='Calories'?'':' g'} / ${target}${label==='Calories'?' kcal':' g'}</div>
    </div>`
  }

  const cups = `<div class="water-grid" style="grid-template-columns:repeat(${Math.min(waterGoalGlasses,10)},1fr)">${Array.from({length:waterGoalGlasses},(_,i)=>`
    <button class="water-cup${i<water?' filled':''}" onclick="toggleWater(${i},${water},${waterGoalGlasses})" title="${i+1} glass">${i<water?'💧':'○'}</button>`).join('')}</div>`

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
    </div>`).join('') : `<div style="font-size:12px;color:var(--muted);padding:8px 0">No entries yet. Add a meal below.</div>`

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

function toggleWater(idx, current, goal) {
  const dk = dateKey(currentOffset)
  if (!DB.diet.waterLogs) DB.diet.waterLogs = {}
  DB.diet.waterLogs[dk] = idx < current ? idx : Math.min(idx+1, goal)
  persist(); renderDiet()
}

function addFoodEntry() {
  const name = document.getElementById('fa-name')?.value.trim(); if(!name) return
  const kcal = parseInt(document.getElementById('fa-kcal')?.value)||0
  const protein = parseInt(document.getElementById('fa-p')?.value)||0
  const carbs = parseInt(document.getElementById('fa-c')?.value)||0
  const fat = parseInt(document.getElementById('fa-f')?.value)||0
  const dk = dateKey(currentOffset)
  if (!DB.diet.foodLogs[dk]) DB.diet.foodLogs[dk] = []
  DB.diet.foodLogs[dk].push({name,kcal,protein,carbs,fat})
  persist(); renderDiet(); toast('Added')
}

function deleteFoodEntry(idx) {
  const dk = dateKey(currentOffset)
  DB.diet.foodLogs[dk]?.splice(idx,1); persist(); renderDiet()
}

function buildWeightLog() {
  const entries = [...(DB.diet.weightLog||[])].sort((a,b)=>b.date.localeCompare(a.date))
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

  const chartData = [...(DB.diet.weightLog||[])].sort((a,b)=>a.date.localeCompare(b.date)).slice(-14)
  let chart = ''
  if(chartData.length > 1) {
    const wmin = Math.min(...chartData.map(e=>e.weight))-1
    const wmax = Math.max(...chartData.map(e=>e.weight))+1
    chart = `<div style="display:flex;align-items:flex-end;gap:3px;height:70px;margin:12px 0 4px">${chartData.map(e=>{
      const h = Math.round((e.weight-wmin)/(wmax-wmin)*60)+4
      return `<div style="display:flex;flex-direction:column;align-items:center;flex:1;gap:2px">
        <div style="flex:1;display:flex;align-items:flex-end;width:100%"><div style="width:100%;height:${h}px;background:var(--accent);border-radius:3px 3px 0 0;opacity:0.8"></div></div>
        <div style="font-size:9px;color:var(--hint)">${e.date.slice(5)}</div>
      </div>`}).join('')}</div>`
  }
  const cd = chartData.length ? chartData[chartData.length-1].weight : DB.diet.profile.weight
  const start = chartData.length>1 ? chartData[0].weight : null
  const totalChange = start ? (cd-start).toFixed(1) : null

  return `<div class="d-2col">
    <div>
      <div class="d-card">
        <div class="d-card-title">Weight trend</div>
        ${chartData.length>1?`<div style="display:flex;gap:12px;margin-bottom:6px">
          <div class="stat-card" style="flex:1"><div class="stat-num">${cd}</div><div class="stat-lbl">Current kg</div></div>
          ${totalChange!==null?`<div class="stat-card" style="flex:1"><div class="stat-num" style="color:${parseFloat(totalChange)>0?'var(--red)':parseFloat(totalChange)<0?'var(--green)':'var(--text)'}">${parseFloat(totalChange)>0?'+':''}${totalChange}</div><div class="stat-lbl">Change kg</div></div>`:''}
        </div>`:'' }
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

function logWeight() {
  const val = parseFloat(document.getElementById('w-val')?.value); if(!val) return
  const date = document.getElementById('w-date')?.value || dateKey()
  if(!DB.diet.weightLog) DB.diet.weightLog=[]
  DB.diet.weightLog = DB.diet.weightLog.filter(e=>e.date!==date)
  DB.diet.weightLog.push({date,weight:val})
  DB.diet.weightLog.sort((a,b)=>a.date.localeCompare(b.date))
  persist(); renderDiet(); toast('Weight logged')
}
function deleteWeight(date) { DB.diet.weightLog=DB.diet.weightLog.filter(e=>e.date!==date); persist(); renderDiet() }

function buildMealTiming() {
  const m = calcMacros()
  const rows = MEALS_DEF.map(meal=>`
    <div class="meal-row">
      <div class="meal-dot" style="background:${meal.color}"></div>
      <div class="meal-time">${meal.time}</div>
      <div style="flex:1">
        <div class="meal-name">${meal.name}${meal.pct?`<span class="meal-kcal">~${Math.round(m.target*meal.pct)} kcal</span>`:''}</div>
        <div class="meal-desc">${meal.desc}</div>
      </div>
    </div>`).join('')

  const mealRows = MEALS_DEF.filter(x=>x.pct).map(meal=>{
    const mk=Math.round(m.target*meal.pct),mp=Math.round(m.protein*meal.pct*1.1),mc=Math.round(m.carbs*meal.pct),mf=Math.round(m.fat*meal.pct)
    return `<tr style="border-bottom:1px solid var(--border)">
      <td style="padding:7px 10px;font-size:12px;color:var(--text)">${meal.name.split('—')[0].trim()}</td>
      <td style="padding:7px 10px;font-size:12px;text-align:right;color:var(--muted)">${mk}</td>
      <td style="padding:7px 10px;font-size:12px;text-align:right;color:#a89de8">${mp}g</td>
      <td style="padding:7px 10px;font-size:12px;text-align:right;color:#7db3d8">${mc}g</td>
      <td style="padding:7px 10px;font-size:12px;text-align:right;color:#e8b86d">${mf}g</td>
    </tr>`}).join('')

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

// ══════════════════════════════════════
//  INIT
// ══════════════════════════════════════
async function initDB() {
  if (window.yawm) {
    const saved = await window.yawm.loadData()
    if (saved?.sections) {
      DB = saved
      if (!DB.settings) DB.settings = {...DEFAULT_SETTINGS}
      if (!DB.diet) DB.diet = {}
    } else {
      DB.sections = buildDefaultSections()
      await persist()
    }
  } else {
    const raw = localStorage.getItem('yawm_v3')
    if (raw) DB = JSON.parse(raw)
    else { DB.sections = buildDefaultSections(); persist() }
    if (!DB.settings) DB.settings = {...DEFAULT_SETTINGS}
    if (!DB.diet) DB.diet = {}
  }
  if (!DB.diet.profile) DB.diet.profile = {weight:75,height:175,age:20,sex:'male',activityIndex:2,goal:'bulk'}
  if (!DB.diet.foodLogs) DB.diet.foodLogs = {}
  if (!DB.diet.weightLog) DB.diet.weightLog = []
  if (!DB.diet.waterLogs) DB.diet.waterLogs = {}
  DB.sections.forEach(s => openSections.add(s.id))
  applySettings()
  render()
}

function buildDefaultSections() {
  return [
    { id:'fitness', title:'Fitness', color:'#7ecb8f', habits:[
      {id:'h-train',  name:'Training session',  note:'2–3 hrs, gym/sport/walk', type:'timer',  config:{goal:120}},
      {id:'h-stretch',name:'Stretching',         note:'10 min minimum',          type:'checkbox',config:{}},
    ]},
    { id:'diet', title:'Diet & Hydration', color:'#e8b86d', habits:[
      {id:'h-meal1',  name:'Breakfast',    note:'', type:'checkbox',config:{}},
      {id:'h-meal2',  name:'Lunch',        note:'', type:'checkbox',config:{}},
      {id:'h-meal3',  name:'Dinner',       note:'Before Isha', type:'checkbox',config:{}},
      {id:'h-water',  name:'Water intake', note:'8 glasses = 2L', type:'counter', config:{goal:8,unit:'glasses',step:1}},
      {id:'h-nolate', name:'No eating after Isha', note:'', type:'yesno', config:{}},
    ]},
    { id:'sleep', title:'Sleep', color:'#d88faa', habits:[
      {id:'h-bedtime',name:'Consistent bedtime',    note:'', type:'checkbox',config:{}},
      {id:'h-sleep',  name:'Sleep quality',          note:'How well did you sleep?', type:'stars',config:{max:5}},
      {id:'h-noscreen',name:'Phone off 30 min before bed', note:'', type:'yesno',config:{}},
    ]},
    { id:'focus', title:'Focus & Quran', color:'#6ecfc4', habits:[
      {id:'h-niyyah', name:'Morning intention', note:'5 min', type:'checkbox',config:{}},
      {id:'h-quran',  name:'Quran reading',     note:'10 pages or memorization', type:'progress',config:{steps:10,label:'pages'}},
      {id:'h-adhkar', name:'Adhkar',             note:'Morning & evening', type:'checklist',config:{items:['Morning adhkar','Evening adhkar']}},
      {id:'h-reflect',name:'Evening reflection', note:'', type:'note',config:{placeholder:'What went well today?'}},
    ]},
    { id:'hygiene', title:'Hygiene', color:'#a89de8', habits:[
      {id:'h-morning-routine',name:'Morning routine', note:'', type:'checklist',config:{items:['Brush teeth','Shower','Skincare + SPF']}},
      {id:'h-evening-routine',name:'Evening routine', note:'', type:'checklist',config:{items:['Brush teeth','Skincare','Clothes laid out']}},
    ]},
    { id:'work', title:'Work & School', color:'#e08a72', habits:[
      {id:'h-deep1',  name:'Deep work block 1', note:'Flowmodoro', type:'timer',  config:{goal:60}},
      {id:'h-deep2',  name:'Deep work block 2', note:'Flowmodoro', type:'timer',  config:{goal:60}},
      {id:'h-study',  name:'Study session',     note:'Min 1 hr',   type:'timer',  config:{goal:60}},
      {id:'h-eod',    name:'End-of-day review', note:'Plan tomorrow', type:'checkbox',config:{}},
    ]},
    { id:'detox', title:'Dopamine Detox', color:'#c4c4c4', habits:[
      {id:'h-nophone-am', name:'No phone first 30 min', note:'After waking', type:'yesno',config:{}},
      {id:'h-nosocial',   name:'No social before Dhuhr', note:'', type:'yesno',config:{}},
      {id:'h-nomusic',    name:'No music today',         note:'', type:'yesno',config:{}},
      {id:'h-journal',    name:'Journal entry',          note:'5 min before bed', type:'note',config:{placeholder:'Gratitude + tomorrow...'}},
      {id:'h-mood-check', name:'Daily mood',             note:'', type:'mood',config:{emojis:['😔','😐','🙂','😊','🤩']}},
      {id:'h-screen',     name:'Screen time',            note:'Hours of entertainment', type:'slider',config:{min:0,max:4,step:0.5,unit:'hrs',goal:1}},
    ]},
  ]
}

async function persist() {
  if (window.yawm) await window.yawm.saveData(DB)
  else localStorage.setItem('yawm_v3', JSON.stringify(DB))
}

function applySettings() {
  const s = DB.settings
  document.documentElement.setAttribute('data-theme', s.theme || 'dark')
  document.documentElement.style.setProperty('--accent', s.accent)
  document.documentElement.style.setProperty('--green', s.accent)
  document.documentElement.style.setProperty('--green-bg', hexToRgba(s.accent, 0.1))
  document.documentElement.style.setProperty('--green-bd', hexToRgba(s.accent, 0.3))
}

function hexToRgba(hex, a) {
  const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16)
  return `rgba(${r},${g},${b},${a})`
}

// ══════════════════════════════════════
//  NAVIGATION
// ══════════════════════════════════════
function nav(page) {
  currentPage = page
  document.querySelectorAll('.sb-item[data-page]').forEach(el => el.classList.toggle('active', el.dataset.page === page))
  render()
}

function render() {
  if (currentPage === 'today') renderToday()
  else if (currentPage === 'analytics') renderAnalytics()
  else if (currentPage === 'manage') renderManage()
  else if (currentPage === 'settings') renderSettings()
  else if (currentPage === 'diet') renderDiet()
}

// ══════════════════════════════════════
//  TODAY
// ══════════════════════════════════════
function dateKey(off = 0) {
  const d = new Date(); d.setDate(d.getDate() + off)
  return d.toISOString().slice(0,10)
}
function getLog(off = currentOffset) { return DB.logs[dateKey(off)] || {} }
function setLog(key, val) {
  const dk = dateKey(currentOffset)
  if (!DB.logs[dk]) DB.logs[dk] = {}
  if (val === null || val === undefined || val === false || val === '') delete DB.logs[dk][key]
  else DB.logs[dk][key] = val
  persist()
}

function renderToday() {
  const d = new Date(); d.setDate(d.getDate() + currentOffset)
  const label = `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`
  const sub = currentOffset === 0 ? 'Today' : currentOffset === -1 ? 'Yesterday' : d.getFullYear()
  const {total,done} = countAll(currentOffset)
  const pct = total ? Math.round(done/total*100) : 0
  const C = 125.66

  document.getElementById('topbar').innerHTML = `
    <div><div style="font-family:var(--font-display);font-size:18px;letter-spacing:-0.3px">${label}</div>
    <div style="font-size:11px;color:var(--muted)">${sub}</div></div>
    <div style="display:flex;align-items:center;gap:10px">
      <button class="nav-btn" onclick="changeDay(-1)">←</button>
      <button class="nav-btn" onclick="changeDay(1)" ${currentOffset>=0?'disabled':''}>→</button>
      <div class="ring-wrap"><svg width="46" height="46" viewBox="0 0 46 46">
        <circle class="ring-bg" cx="23" cy="23" r="20"/>
        <circle class="ring-fill" cx="23" cy="23" r="20" stroke-dasharray="${C}" stroke-dashoffset="${C-C*pct/100}"/>
      </svg><div class="ring-pct">${pct}%</div></div>
      <div style="font-size:13px;color:var(--muted)"><span style="color:var(--text);font-weight:500">${done}</span>/${total}</div>
    </div>`

  let html = buildWeekStrip() + buildStatCards() + buildPrayerSection()
  DB.sections.forEach(sec => { html += buildSection(sec) })
  document.getElementById('content').innerHTML = html
  // restore timers display
  Object.keys(timers).forEach(hid => updateTimerDisplay(hid))
}

function buildWeekStrip() {
  const ws = DB.settings.weekStartsMonday
  let h = '<div class="week-strip">'
  for (let i=-6;i<=0;i++) {
    const d = new Date(); d.setDate(d.getDate()+i)
    const dk = d.toISOString().slice(0,10)
    const hasData = DB.logs[dk] && Object.values(DB.logs[dk]).some(v=>v)
    const sel = i === currentOffset
    h += `<div class="wday${i===0?' today':''}${hasData?' has-data':''}${sel?' selected':''}" onclick="jumpTo(${i})">
      <div class="wday-letter">${DAYS[d.getDay()][0]}</div>
      <div class="wday-num">${d.getDate()}</div>
      <div class="wday-dot"></div>
    </div>`
  }
  return h + '</div>'
}

function buildStatCards() {
  const log = getLog()
  let streak=0; const dd=new Date()
  for(let i=0;i<400;i++){const k=new Date(dd);k.setDate(k.getDate()-i);const l=DB.logs[k.toISOString().slice(0,10)]||{};if(Object.values(l).some(v=>v))streak++;else break}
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

function buildPrayerSection() {
  const log = getLog()
  let pT=0,pD=0
  PRAYER_DEF.forEach(p=>{if(p.fard){pT++;if(log['fard-'+p.id])pD++}p.sunnah.forEach(s=>{pT++;if(log[s.id])pD++})})
  const pct = pT?Math.round(pD/pT*100):0
  const isOpen = openSections.has('faith')
  const cols = PRAYER_DEF.map(p=>{
    const fd=!!log['fard-'+p.id]
    const rows=p.sunnah.map(s=>`<div class="p-row">
      <span class="p-lbl">${s.r}</span>
      <button class="pcbtn sunnah${log[s.id]?' done':''}" onclick="togglePrayer('${s.id}')">✓</button>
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

function buildSection(sec) {
  const log = getLog()
  let done=0, total=sec.habits.length
  sec.habits.forEach(h => { if (isHabitDone(h, log)) done++ })
  const pct = total ? Math.round(done/total*100) : 0
  const isOpen = openSections.has(sec.id)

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

function buildHabitRow(h, log) {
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
    case 'yesno':
      const yn = log[h.id]
      control = `<div class="yesno-wrap">
        <button class="yesno-btn yes${yn===true?' active':''}" onclick="setYesNo('${h.id}',true)">Yes</button>
        <button class="yesno-btn no${yn===false?' active':''}" onclick="setYesNo('${h.id}',false)">No</button>
      </div>`
      break
    case 'counter':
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
    case 'slider':
      const sv = typeof val==='number' ? val : (cfg.min||0)
      const smin = cfg.min||0, smax = cfg.max||10, sstep = cfg.step||1, sunit = cfg.unit||''
      const sgoal = cfg.goal
      control = `<div class="slider-wrap">
        <input type="range" min="${smin}" max="${smax}" step="${sstep}" value="${sv}" oninput="updateSlider('${h.id}',this.value)" style="accent-color:var(--accent)">
        <span class="slider-val" id="sv-${h.id}">${sv}${sunit?' '+sunit:''}</span>
      </div>`
      break
    case 'stars':
      const sv2 = typeof val==='number' ? val : 0
      const smax2 = cfg.max || 5
      control = `<div class="stars-wrap">${Array.from({length:smax2},(_,i)=>`<span class="star${i<sv2?' lit':''}" onclick="setStar('${h.id}',${i+1})">★</span>`).join('')}</div>`
      break
    case 'mood':
      const emojis = cfg.emojis || ['😔','😐','🙂','😊','🤩']
      const moodVal = log[h.id]
      control = `<div class="mood-wrap">${emojis.map((e,i)=>`<button class="mood-btn${moodVal===i?' selected':''}" onclick="setMood('${h.id}',${i})">${e}</button>`).join('')}</div>`
      break
    case 'timer':
      const tgoal = cfg.goal || 30
      const tsecs = typeof val==='number' ? val : 0
      const tpct = Math.min(100,Math.round(tsecs/tgoal/60*100))
      const running = timers[h.id]?.running
      control = `<div class="timer-wrap">
        <div class="timer-display" id="td-${h.id}">${fmtTimer(tsecs)}</div>
        <button class="timer-btn${running?' running':''}" id="tb-${h.id}" onclick="toggleTimer('${h.id}',${tgoal})">${running?'⏸':'▶'}</button>
        <button class="timer-btn" onclick="resetTimer('${h.id}')" title="Reset">↺</button>
        <div class="timer-progress"><div class="timer-progress-fill" id="tp-${h.id}" style="width:${tpct}%"></div></div>
        <span style="font-size:10px;color:var(--muted)">${tgoal}m</span>
      </div>`
      break
    case 'checklist':
      const items = cfg.items || []
      const clVals = log[h.id] || {}
      const clDone = items.filter((_,i)=>clVals[i]).length
      control = `<div style="display:flex;flex-direction:column;gap:3px;width:100%">${items.map((item,i)=>`
        <label class="checklist-item${clVals[i]?' done-item':''}">
          <input type="checkbox" ${clVals[i]?'checked':''} onchange="toggleChecklistItem('${h.id}',${i},this.checked)" style="accent-color:var(--accent)">
          <span>${item}</span>
        </label>`).join('')}
      </div>`
      break
    case 'note':
      const noteVal = log[h.id] || ''
      const placeholder = cfg.placeholder || 'Write a note...'
      control = `<div class="note-wrap">
        <textarea class="note-input" rows="2" placeholder="${placeholder}" onblur="saveNote('${h.id}',this.value)" onchange="saveNote('${h.id}',this.value)">${noteVal}</textarea>
      </div>`
      break
    case 'progress':
      const psteps = cfg.steps || 5
      const plabel = cfg.label || ''
      const pval = typeof val==='number' ? val : 0
      control = `<div class="manprog-wrap">
        <div class="manprog-segs">${Array.from({length:psteps},(_,i)=>`
          <div class="manprog-seg${i<pval?' filled':''}" style="${i<pval?'background:var(--accent)':''}" onclick="setProgress('${h.id}',${psteps},${i})"></div>`).join('')}
        </div>
        <span style="font-size:11px;color:var(--muted)">${pval}/${psteps}${plabel?' '+plabel:''}</span>
      </div>`
      break
  }

  // for checklist/note/progress, show differently
  const isMultiline = ['checklist','note','progress'].includes(type)

  return `<div class="hrow" id="hrow-${h.id}">
    <div class="hinfo" style="${isMultiline?'width:100%':''}">
      <div class="hname${done&&!isMultiline?' done':''}">${h.name}</div>
      ${h.note&&DB.settings.showNotes?`<div class="hnote">${h.note}</div>`:''}
      ${isMultiline?`<div style="margin-top:6px">${control}</div>`:''}
    </div>
    ${!isMultiline?control:''}
  </div>`
}

function isHabitDone(h, log) {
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

// ══════════════════════════════════════
//  INTERACTION HANDLERS
// ══════════════════════════════════════
function toggleCheck(id, btn) {
  const log = getLog(); const newVal = !log[id]
  setLog(id, newVal||null)
  btn.classList.toggle('done', newVal)
  btn.style.background = newVal ? 'var(--accent)' : ''
  btn.style.borderColor = newVal ? 'var(--accent)' : ''
  const nameEl = document.querySelector(`#hrow-${id} .hname`)
  if (nameEl) nameEl.classList.toggle('done', newVal)
  updateSectionProgress(id)
  updateTopRing()
  if (newVal) toast('✓')
}

function togglePrayer(id) {
  const log = getLog(); setLog(id, !log[id]||null)
  const prayerSec = document.getElementById('sec-faith')
  if (prayerSec) prayerSec.outerHTML = buildPrayerSection()
  updateTopRing()
  updateStatCardsInline()
}

function setYesNo(id, val) {
  const log = getLog()
  const current = log[id]
  if (current === val) { setLog(id, null) } else { setLog(id, val) }
  document.querySelector(`#hrow-${id} .yesno-btn.yes`)?.classList.toggle('active', DB.logs[dateKey(currentOffset)]?.[id]===true)
  document.querySelector(`#hrow-${id} .yesno-btn.no`)?.classList.toggle('active', DB.logs[dateKey(currentOffset)]?.[id]===false)
  updateSectionProgress(id); updateTopRing()
}

function adjustCounter(id, delta) {
  const log = getLog(); const cfg = findHabit(id)?.config||{}
  const current = typeof log[id]==='number' ? log[id] : 0
  const next = Math.max(0, current + delta)
  setLog(id, next||null)
  const el = document.getElementById('cv-'+id); if(el) el.textContent = next
  if (next >= (cfg.goal||1)) { toast('✓ Goal reached!') }
  updateSectionProgress(id); updateTopRing()
}

function updateSlider(id, val) {
  const cfg = findHabit(id)?.config||{}
  const num = parseFloat(val)
  setLog(id, num||null)
  const el = document.getElementById('sv-'+id)
  if (el) el.textContent = num + (cfg.unit ? ' '+cfg.unit : '')
  updateSectionProgress(id); updateTopRing()
}

function setStar(id, val) {
  const log = getLog(); const current = log[id]
  const next = current === val ? null : val
  setLog(id, next)
  const stars = document.querySelectorAll(`#hrow-${id} .star`)
  stars.forEach((s,i) => s.classList.toggle('lit', next!=null && i < next))
  updateSectionProgress(id); updateTopRing()
}

function setMood(id, idx) {
  const log = getLog(); const current = log[id]
  const next = current === idx ? null : idx
  setLog(id, next!=null?next:null)
  document.querySelectorAll(`#hrow-${id} .mood-btn`).forEach((b,i)=>b.classList.toggle('selected',next===i))
  updateSectionProgress(id); updateTopRing()
}

function toggleTimer(id, goalMins) {
  if (!timers[id]) timers[id] = {running:false, secs:0, interval:null}
  const t = timers[id]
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
      updateSectionProgress(id); updateTopRing()
    }, 1000)
  }
}

function resetTimer(id) {
  const t = timers[id]; if(t){ clearInterval(t.interval); t.running=false; t.secs=0 }
  setLog(id, null); updateTimerDisplay(id)
  const pb = document.getElementById('tp-'+id); if(pb) pb.style.width='0%'
  const btn = document.getElementById('tb-'+id); if(btn){btn.classList.remove('running');btn.textContent='▶'}
  updateSectionProgress(id); updateTopRing()
}

function updateTimerDisplay(id) {
  const t = timers[id]; const log = getLog()
  const secs = t ? t.secs : (typeof log[id]==='number' ? log[id] : 0)
  const el = document.getElementById('td-'+id); if(el) el.textContent = fmtTimer(secs)
}

function fmtTimer(secs) {
  const m = Math.floor(secs/60), s = secs%60
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
}

function toggleChecklistItem(id, idx, checked) {
  const log = getLog(); const current = log[id] || {}
  current[idx] = checked; if(!checked) delete current[idx]
  setLog(id, Object.keys(current).length ? current : null)
  const item = document.querySelector(`#hrow-${id} .checklist-item:nth-child(${idx+1})`)
  if (item) item.classList.toggle('done-item', checked)
  updateSectionProgress(id); updateTopRing()
}

function saveNote(id, val) {
  setLog(id, val.trim()||null)
  updateSectionProgress(id); updateTopRing()
}

function setProgress(id, total, clickedIdx) {
  const log = getLog(); const current = log[id]||0
  const next = clickedIdx+1 === current ? 0 : clickedIdx+1
  setLog(id, next||null)
  const segs = document.querySelectorAll(`#hrow-${id} .manprog-seg`)
  segs.forEach((s,i)=>{ s.classList.toggle('filled',i<next); s.style.background=i<next?'var(--accent)':'' })
  const span = document.querySelector(`#hrow-${id} .manprog-wrap span`)
  const h = findHabit(id); if(span&&h) span.textContent=`${next}/${total}${h.config?.label?' '+h.config.label:''}`
  if (next >= total) toast('✓ Complete!')
  updateSectionProgress(id); updateTopRing()
}

function findHabit(id) {
  for (const sec of DB.sections) { const h=sec.habits.find(h=>h.id===id); if(h) return h }
  return null
}
function findSection(habitId) {
  return DB.sections.find(sec=>sec.habits.some(h=>h.id===habitId))
}

function updateSectionProgress(habitId) {
  const sec = findSection(habitId); if(!sec) return
  const log = getLog()
  const done = sec.habits.filter(h=>isHabitDone(h,log)).length
  const total = sec.habits.length
  const pct = total?Math.round(done/total*100):0
  const bar = document.querySelector(`#sec-${sec.id} .s-bar-fill`)
  const txt = document.querySelector(`#sec-${sec.id} .s-prog-text`)
  if(bar) bar.style.width=pct+'%'
  if(txt) txt.textContent=`${done}/${total}`
}

function updateTopRing() {
  const {total,done} = countAll(currentOffset)
  const pct = total?Math.round(done/total*100):0
  const C=125.66
  const fill=document.querySelector('.ring-fill')
  const pctEl=document.querySelector('.ring-pct')
  if(fill) fill.setAttribute('stroke-dashoffset',C-C*pct/100)
  if(pctEl) pctEl.textContent=pct+'%'
  const scoreEl=document.querySelector('.topbar [style*="font-weight:500"]')
  if(scoreEl) scoreEl.textContent=done
}

function updateStatCardsInline() {
  const tmp=document.createElement('div'); tmp.innerHTML=buildStatCards()
  const ex=document.querySelector('.stat-grid'); if(ex) ex.replaceWith(tmp.firstChild)
}

function toggleSection(id) {
  const list=document.getElementById('list-'+id); const chev=document.querySelector(`#sec-${id} .s-chev`)
  if(!list) return
  const open=list.style.display!=='none'
  list.style.display=open?'none':''; if(chev) chev.classList.toggle('open',!open)
  if(open) openSections.delete(id); else openSections.add(id)
}
function changeDay(delta) { if(currentOffset+delta>0) return; currentOffset+=delta; renderToday() }
function jumpTo(off) { currentOffset=off; renderToday() }

function countAll(off) {
  const dk=dateKey(off); const log=DB.logs[dk]||{}
  let total=0, done=0
  PRAYER_DEF.forEach(p=>{if(p.fard){total++;if(log['fard-'+p.id])done++}p.sunnah.forEach(s=>{total++;if(log[s.id])done++})})
  DB.sections.forEach(sec=>sec.habits.forEach(h=>{total++;if(isHabitDone(h,log))done++}))
  return {total,done}
}
function countAllByKey(dk) {
  const log=DB.logs[dk]||{}; let total=0, done=0
  PRAYER_DEF.forEach(p=>{if(p.fard){total++;if(log['fard-'+p.id])done++}p.sunnah.forEach(s=>{total++;if(log[s.id])done++})})
  DB.sections.forEach(sec=>sec.habits.forEach(h=>{total++;if(isHabitDone(h,log))done++}))
  return {total,done}
}

// ══════════════════════════════════════
//  ANALYTICS
// ══════════════════════════════════════
function renderAnalytics() {
  document.getElementById('topbar').innerHTML=`<div class="page-title">Analytics</div>`
  const today=new Date()
  let hm='<div class="heatmap">'
  for(let i=364;i>=0;i--){const d=new Date(today);d.setDate(d.getDate()-i);const dk=d.toISOString().slice(0,10);const {total,done}=countAllByKey(dk);const p=total?done/total:0;const lvl=p===0?0:p<.25?1:p<.5?2:p<.75?3:4;hm+=`<div class="hm-cell hm-${lvl}" title="${dk}: ${Math.round(p*100)}%"></div>`}
  hm+=`</div><div class="hm-legend">Less <div class="hm-swatch hm-0"></div><div class="hm-swatch hm-1"></div><div class="hm-swatch hm-2"></div><div class="hm-swatch hm-3"></div><div class="hm-swatch hm-4"></div> More</div>`

  let bars='<div class="bar-chart">'
  for(let i=6;i>=0;i--){const d=new Date(today);d.setDate(d.getDate()-i);const dk=d.toISOString().slice(0,10);const {total,done}=countAllByKey(dk);const p=total?Math.round(done/total*100):0;bars+=`<div class="bar-col"><div class="bar-fill" style="height:${p}%;background:var(--accent);opacity:${i===0?1:0.55}"></div><div class="bar-lbl">${DAYS[d.getDay()][0]}</div></div>`}
  bars+='</div>'

  const cats=[{id:'faith',title:'Prayer & Faith',color:'var(--blue)'},...DB.sections.map(s=>({id:s.id,title:s.title,color:s.color}))]
  let catRows=''
  cats.forEach(cat=>{
    let t=0,dn=0
    for(let i=29;i>=0;i--){const dk=dateKey(-i);const log=DB.logs[dk]||{};if(cat.id==='faith'){PRAYER_DEF.forEach(p=>{if(p.fard){t++;if(log['fard-'+p.id])dn++}p.sunnah.forEach(s=>{t++;if(log[s.id])dn++})})}else{const sec=DB.sections.find(s=>s.id===cat.id);if(sec)sec.habits.forEach(h=>{t++;if(isHabitDone(h,log))dn++})}}
    const p=t?Math.round(dn/t*100):0
    catRows+=`<div class="cat-row"><div class="cat-name">${cat.title}</div><div class="cat-track"><div class="cat-fill" style="width:${p}%;background:${cat.color}"></div></div><div class="cat-pct">${p}%</div></div>`
  })

  let streak=0,dd2=new Date()
  for(let i=0;i<400;i++){const k=new Date(dd2);k.setDate(k.getDate()-i);const l=DB.logs[k.toISOString().slice(0,10)]||{};if(Object.values(l).some(v=>v))streak++;else break}
  const tracked=Object.keys(DB.logs).filter(k=>Object.values(DB.logs[k]).some(v=>v)).length
  let at=0,ad=0
  for(let i=0;i<365;i++){const r=countAllByKey(new Date(today).setDate(today.getDate()-i)&&new Date(today-i*86400000).toISOString().slice(0,10));at+=r.total;ad+=r.done}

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

// ══════════════════════════════════════
//  MANAGE
// ══════════════════════════════════════
function renderManage() {
  document.getElementById('topbar').innerHTML=`<div class="page-title">Manage Habits</div><button class="btn primary" onclick="openAddSection()">+ New category</button>`
  let html=''
  DB.sections.forEach(sec=>{
    html+=`<div class="manage-sec">
      <div class="ms-head">
        <div class="ms-dot" style="background:${sec.color}"></div>
        <div class="ms-title">${sec.title}</div>
        <button class="btn sm" onclick="openEditSection('${sec.id}')">Edit</button>
        <button class="btn sm danger" onclick="deleteSectionConfirm('${sec.id}')">Delete</button>
      </div>
      <div>${sec.habits.map(h=>`
        <div class="ms-hrow">
          <div style="flex:1">
            <div class="ms-hname">${h.name}</div>
            ${h.note?`<div class="ms-hnote">${h.note}</div>`:''}
          </div>
          <span class="type-badge">${HABIT_TYPES.find(t=>t.id===(h.type||'checkbox'))?.name||'Checkbox'}</span>
          <button class="btn sm ghost" onclick="openEditHabit('${sec.id}','${h.id}')">✎ Edit</button>
          <button class="btn sm ghost danger" onclick="deleteHabitConfirm('${sec.id}','${h.id}')">✕</button>
        </div>`).join('')}
      </div>
      <div style="padding:8px 15px;border-top:1px solid var(--border)">
        <button class="btn sm" onclick="openAddHabit('${sec.id}')">+ Add habit</button>
      </div>
    </div>`
  })
  document.getElementById('content').innerHTML=html
}

// ══════════════════════════════════════
//  SETTINGS
// ══════════════════════════════════════
function renderSettings() {
  document.getElementById('topbar').innerHTML=`<div class="page-title">Settings</div>`
  const s=DB.settings

  const THEMES = [
    {id:'dark',    name:'Dark',      preview:['#0e0f0d','#141512','#e8e6df','#7ecb8f']},
    {id:'light',   name:'Light',     preview:['#f5f4f0','#ffffff','#1a1b18','#7ecb8f']},
    {id:'midnight',name:'Midnight',  preview:['#07080f','#0d0e1a','#d8daf5','#818cf8']},
    {id:'sand',    name:'Sand',      preview:['#f0ebe0','#faf6ee','#2a2218','#c4a96a']},
    {id:'forest',  name:'Forest',    preview:['#0d1210','#131a14','#d0e8d0','#5aad6a']},
    {id:'rose',    name:'Rose',      preview:['#130d0f','#1a1013','#f0d8dc','#e88a9a']},
    {id:'slate',   name:'Slate',     preview:['#0c0f14','#121620','#c8d4e8','#7aa0d8']},
    {id:'cream',   name:'Cream',     preview:['#fdfaf4','#ffffff','#2c2418','#b89a6a']},
  ]

  const themeGrid = `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:4px">
    ${THEMES.map(t=>{
      const active = (s.theme||'dark')===t.id
      return `<div onclick="setSetting('theme','${t.id}')" style="cursor:pointer;border-radius:var(--r);border:2px solid ${active?'var(--accent)':'var(--border2)'};overflow:hidden;transition:border-color .15s" title="${t.name}">
        <div style="display:grid;grid-template-columns:1fr 1fr;height:36px">
          <div style="background:${t.preview[0]}"></div>
          <div style="background:${t.preview[1]}"></div>
          <div style="background:${t.preview[0]};display:flex;align-items:center;justify-content:center">
            <div style="width:10px;height:10px;border-radius:50%;background:${t.preview[3]}"></div>
          </div>
          <div style="background:${t.preview[1]};display:flex;align-items:center;padding:0 4px">
            <div style="width:100%;height:3px;border-radius:99px;background:${t.preview[2]};opacity:0.4"></div>
          </div>
        </div>
        <div style="padding:5px 8px;background:${t.preview[0]};font-size:11px;color:${t.preview[2]};opacity:${active?1:0.7}">${t.name}</div>
      </div>`
    }).join('')}
  </div>`

  const accentSwatches=ACCENT_OPTIONS.map(a=>`
    <div class="accent-swatch${s.accent===a.val?' active':''}" style="background:${a.val}" title="${a.name}" onclick="setAccent('${a.val}',this)" data-c="${a.val}"></div>`).join('')

  document.getElementById('content').innerHTML=`
    <div class="settings-section">
      <div class="settings-title">Appearance</div>
      <div class="settings-row" style="flex-direction:column;align-items:flex-start;gap:10px">
        <div class="settings-label"><div class="settings-label-main">Theme</div><div class="settings-label-sub">Choose your interface style</div></div>
        ${themeGrid}
      </div>
      <div class="settings-row">
        <div class="settings-label"><div class="settings-label-main">Accent color</div><div class="settings-label-sub">Used for highlights, progress and checks</div></div>
        <div class="accent-grid">${accentSwatches}</div>
      </div>
    </div>

    <div class="settings-section">
      <div class="settings-title">Habits</div>
      <div class="settings-row">
        <div class="settings-label"><div class="settings-label-main">Show habit notes</div><div class="settings-label-sub">Display description below habit name</div></div>
        <label class="toggle"><input type="checkbox" ${s.showNotes?'checked':''} onchange="setSetting('showNotes',this.checked)"><div class="toggle-track"></div><div class="toggle-thumb"></div></label>
      </div>
      <div class="settings-row">
        <div class="settings-label"><div class="settings-label-main">Week starts on Monday</div></div>
        <label class="toggle"><input type="checkbox" ${s.weekStartsMonday?'checked':''} onchange="setSetting('weekStartsMonday',this.checked)"><div class="toggle-track"></div><div class="toggle-thumb"></div></label>
      </div>
    </div>

    <div class="settings-section">
      <div class="settings-title">Data</div>
      <div class="settings-row">
        <div class="settings-label"><div class="settings-label-main">Data location</div><div class="settings-label-sub">Where your habits are saved on disk</div></div>
        <button class="btn sm" onclick="showDataPath()">Show path</button>
      </div>
      <div class="settings-row">
        <div class="settings-label"><div class="settings-label-main">Export data</div><div class="settings-label-sub">Download a JSON backup of all your data</div></div>
        <button class="btn sm" onclick="exportData()">Export JSON</button>
      </div>
      <div class="settings-row">
        <div class="settings-label"><div class="settings-label-main" style="color:var(--red)">Reset all data</div><div class="settings-label-sub">Wipe all logs and habits — cannot be undone</div></div>
        <button class="btn sm danger" onclick="resetAllConfirm()">Reset</button>
      </div>
    </div>

    <div class="settings-section">
      <div class="settings-title">About</div>
      <div class="settings-row">
        <div class="settings-label"><div class="settings-label-main">yawm v4.0</div><div class="settings-label-sub">يوم — "day" in Arabic · Built with Electron</div></div>
      </div>
    </div>
  `
}

function setSetting(key, val) {
  DB.settings[key] = val; persist(); applySettings()
  if (key==='theme'||key==='showNotes') render()
  toast('Saved')
}
function setAccent(val, el) {
  document.querySelectorAll('.accent-swatch').forEach(s=>s.classList.remove('active'))
  el.classList.add('active')
  setSetting('accent', val)
}

function exportData() {
  const blob=new Blob([JSON.stringify(DB,null,2)],{type:'application/json'})
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob)
  a.download=`yawm-backup-${dateKey()}.json`; a.click()
  toast('Exported!')
}

function resetAllConfirm() {
  openModal(`<h2>Reset all data?</h2>
    <p style="font-size:13px;color:var(--muted);margin-bottom:18px">This deletes all logs AND all habit configurations. This cannot be undone.</p>
    <div class="modal-actions">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn danger" onclick="resetAll()">Yes, reset everything</button>
    </div>`)
}
function resetAll() {
  DB={sections:buildDefaultSections(),logs:{},settings:{...DEFAULT_SETTINGS}}
  persist(); closeModal(); applySettings(); render(); toast('Reset complete')
}

// ══════════════════════════════════════
//  MODALS — MANAGE
// ══════════════════════════════════════
function openModal(html) {
  document.getElementById('modal-inner').innerHTML=html
  document.getElementById('modal-bg').classList.add('open')
  document.querySelector('.modal .form-input')?.focus()
}
function closeModal() { document.getElementById('modal-bg').classList.remove('open') }
function closeModalBg(e) { if(e.target===document.getElementById('modal-bg')) closeModal() }

function colorRow(sel) {
  return `<div class="color-row">${PALETTE.map(c=>`<div class="cswatch${c===sel?' sel':''}" style="background:${c}" onclick="pickColor('${c}',this)" data-c="${c}"></div>`).join('')}</div>`
}
function pickColor(c,el) { document.querySelectorAll('.cswatch').forEach(s=>s.classList.remove('sel')); el.classList.add('sel') }
function getPickedColor() { return document.querySelector('.cswatch.sel')?.dataset.c || PALETTE[0] }

function openAddSection() {
  openModal(`<h2>New category</h2>
    <div class="form-group"><label class="form-label">Name</label><input class="form-input" id="mn" placeholder="e.g. Reading" autofocus></div>
    <div class="form-group"><label class="form-label">Color</label>${colorRow(PALETTE[0])}</div>
    <div class="modal-actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="addSection()">Create</button></div>`)
}
function addSection() {
  const n=document.getElementById('mn').value.trim(); if(!n) return
  DB.sections.push({id:'sec-'+Date.now(),title:n,color:getPickedColor(),habits:[]})
  persist(); closeModal(); render(); toast('Category created')
}
function openEditSection(id) {
  const s=DB.sections.find(s=>s.id===id); if(!s) return
  openModal(`<h2>Edit category</h2>
    <div class="form-group"><label class="form-label">Name</label><input class="form-input" id="mn" value="${s.title}" autofocus></div>
    <div class="form-group"><label class="form-label">Color</label>${colorRow(s.color)}</div>
    <div class="modal-actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="saveSection('${id}')">Save</button></div>`)
}
function saveSection(id) {
  const s=DB.sections.find(s=>s.id===id); if(!s) return
  s.title=document.getElementById('mn').value.trim()||s.title; s.color=getPickedColor()
  persist(); closeModal(); render(); toast('Saved')
}
function deleteSectionConfirm(id) {
  const s=DB.sections.find(s=>s.id===id); if(!s) return
  openModal(`<h2>Delete "${s.title}"?</h2><p style="font-size:13px;color:var(--muted);margin-bottom:18px">All habits in this category will be removed. Past logs are preserved.</p>
    <div class="modal-actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn danger" onclick="deleteSection('${id}')">Delete</button></div>`)
}
function deleteSection(id) { DB.sections=DB.sections.filter(s=>s.id!==id); persist(); closeModal(); render(); toast('Deleted') }

function openAddHabit(secId) {
  openModal(`<h2>Add habit</h2>
    <div class="form-group"><label class="form-label">Name</label><input class="form-input" id="mhn" placeholder="e.g. Read for 30 min" autofocus></div>
    <div class="form-group"><label class="form-label">Note (optional)</label><input class="form-input" id="mhnote" placeholder="Short description or tip"></div>
    <div class="form-group"><label class="form-label">Type</label>
      <div class="type-grid" id="type-grid">${HABIT_TYPES.map(t=>`
        <div class="type-option${t.id==='checkbox'?' selected':''}" onclick="selectType('${t.id}',this)" data-type="${t.id}">
          <div class="type-option-icon">${t.icon}</div>
          <div class="type-option-name">${t.name}</div>
        </div>`).join('')}
      </div>
    </div>
    <div id="type-config"></div>
    <div class="modal-actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="addHabit('${secId}')">Add</button></div>`)
  renderTypeConfig('checkbox')
}
function selectType(type, el) {
  document.querySelectorAll('.type-option').forEach(o=>o.classList.remove('selected')); el.classList.add('selected')
  renderTypeConfig(type)
}
function renderTypeConfig(type) {
  const el=document.getElementById('type-config'); if(!el) return
  switch(type) {
    case 'counter': el.innerHTML=`<div class="form-group"><label class="form-label">Goal</label><div style="display:flex;gap:8px;align-items:center"><input class="form-input" type="number" id="cfg-goal" value="8" min="1" style="width:80px"><input class="form-input" id="cfg-unit" placeholder="unit (e.g. glasses)" style="flex:1"><input class="form-input" type="number" id="cfg-step" value="1" min="0.5" style="width:70px" placeholder="step"></div></div>`; break
    case 'slider': el.innerHTML=`<div class="form-group"><label class="form-label">Range & goal</label><div style="display:flex;gap:8px;flex-wrap:wrap"><input class="form-input" type="number" id="cfg-min" value="0" placeholder="min" style="width:70px"><input class="form-input" type="number" id="cfg-max" value="10" placeholder="max" style="width:70px"><input class="form-input" type="number" id="cfg-step" value="1" placeholder="step" style="width:70px"><input class="form-input" id="cfg-unit" placeholder="unit" style="width:80px"><input class="form-input" type="number" id="cfg-goal" placeholder="goal (opt)" style="width:80px"></div></div>`; break
    case 'stars': el.innerHTML=`<div class="form-group"><label class="form-label">Max stars</label><input class="form-input" type="number" id="cfg-max" value="5" min="3" max="10" style="width:80px"></div>`; break
    case 'timer': el.innerHTML=`<div class="form-group"><label class="form-label">Goal (minutes)</label><input class="form-input" type="number" id="cfg-goal" value="30" min="1" style="width:80px"></div>`; break
    case 'checklist': el.innerHTML=`<div class="form-group"><label class="form-label">Sub-steps</label><div class="checklist-editor" id="cl-editor"><div class="checklist-editor-row"><input class="form-input" placeholder="Step 1"><button class="btn sm ghost" onclick="removeCLRow(this)">✕</button></div><div class="checklist-editor-row"><input class="form-input" placeholder="Step 2"><button class="btn sm ghost" onclick="removeCLRow(this)">✕</button></div></div><button class="btn sm" style="margin-top:6px" onclick="addCLRow()">+ Step</button></div>`; break
    case 'mood': el.innerHTML=`<div class="form-group"><label class="form-label">Emoji scale (5 emojis, space-separated)</label><input class="form-input" id="cfg-emojis" value="😔 😐 🙂 😊 🤩"></div>`; break
    case 'note': el.innerHTML=`<div class="form-group"><label class="form-label">Placeholder text</label><input class="form-input" id="cfg-placeholder" placeholder="What to write about..."></div>`; break
    case 'progress': el.innerHTML=`<div class="form-group"><label class="form-label">Steps & label</label><div style="display:flex;gap:8px"><input class="form-input" type="number" id="cfg-steps" value="10" min="2" max="20" style="width:80px"><input class="form-input" id="cfg-label" placeholder="label (e.g. pages)"></div></div>`; break
    default: el.innerHTML=''
  }
}
function addCLRow() {
  const ed=document.getElementById('cl-editor'); if(!ed) return
  const row=document.createElement('div'); row.className='checklist-editor-row'
  row.innerHTML=`<input class="form-input" placeholder="Step ${ed.children.length+1}"><button class="btn sm ghost" onclick="removeCLRow(this)">✕</button>`
  ed.appendChild(row)
}
function removeCLRow(btn) { btn.parentElement.remove() }

function buildConfig(type) {
  const g=id=>{const e=document.getElementById(id);return e?e.value:''}
  switch(type) {
    case 'counter': return {goal:parseFloat(g('cfg-goal'))||8,unit:g('cfg-unit').trim(),step:parseFloat(g('cfg-step'))||1}
    case 'slider': return {min:parseFloat(g('cfg-min'))||0,max:parseFloat(g('cfg-max'))||10,step:parseFloat(g('cfg-step'))||1,unit:g('cfg-unit').trim(),goal:g('cfg-goal')?parseFloat(g('cfg-goal')):null}
    case 'stars': return {max:parseInt(g('cfg-max'))||5}
    case 'timer': return {goal:parseInt(g('cfg-goal'))||30}
    case 'checklist': {const items=[...document.querySelectorAll('#cl-editor input')].map(i=>i.value.trim()).filter(Boolean);return {items}}
    case 'mood': {const emojis=g('cfg-emojis').split(/\s+/).filter(Boolean);return {emojis:emojis.length?emojis:['😔','😐','🙂','😊','🤩']}}
    case 'note': return {placeholder:g('cfg-placeholder')||'Write a note...'}
    case 'progress': return {steps:parseInt(g('cfg-steps'))||10,label:g('cfg-label').trim()}
    default: return {}
  }
}

function addHabit(secId) {
  const sec=DB.sections.find(s=>s.id===secId); if(!sec) return
  const name=document.getElementById('mhn').value.trim(); if(!name) return
  const note=document.getElementById('mhnote').value.trim()
  const typeEl=document.querySelector('.type-option.selected'); const type=typeEl?.dataset.type||'checkbox'
  const config=buildConfig(type)
  sec.habits.push({id:'h-'+Date.now(),name,note,type,config})
  persist(); closeModal(); render(); toast('Habit added')
}

function openEditHabit(secId, hId) {
  const sec=DB.sections.find(s=>s.id===secId); if(!sec) return
  const h=sec.habits.find(h=>h.id===hId); if(!h) return
  const type=h.type||'checkbox'
  openModal(`<h2>Edit habit</h2>
    <div class="form-group"><label class="form-label">Name</label><input class="form-input" id="mhn" value="${h.name}" autofocus></div>
    <div class="form-group"><label class="form-label">Note</label><input class="form-input" id="mhnote" value="${h.note||''}"></div>
    <div class="form-group"><label class="form-label">Type</label>
      <div class="type-grid">${HABIT_TYPES.map(t=>`
        <div class="type-option${t.id===type?' selected':''}" onclick="selectType('${t.id}',this)" data-type="${t.id}">
          <div class="type-option-icon">${t.icon}</div>
          <div class="type-option-name">${t.name}</div>
        </div>`).join('')}
      </div>
    </div>
    <div id="type-config"></div>
    <div class="modal-actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="saveHabit('${secId}','${hId}')">Save</button></div>`)
  renderTypeConfig(type)
  // pre-fill config
  const cfg=h.config||{}
  const sf=id=>{const e=document.getElementById(id);if(e)e.value=cfg[id.replace('cfg-','')]||''}
  setTimeout(()=>{ sf('cfg-goal');sf('cfg-unit');sf('cfg-step');sf('cfg-min');sf('cfg-max');sf('cfg-label');sf('cfg-steps');sf('cfg-placeholder')
    if(type==='mood'&&cfg.emojis){const e=document.getElementById('cfg-emojis');if(e)e.value=cfg.emojis.join(' ')}
    if(type==='checklist'&&cfg.items){const ed=document.getElementById('cl-editor');if(ed){ed.innerHTML='';cfg.items.forEach((item,i)=>{const row=document.createElement('div');row.className='checklist-editor-row';row.innerHTML=`<input class="form-input" value="${item}"><button class="btn sm ghost" onclick="removeCLRow(this)">✕</button>`;ed.appendChild(row)})}}
  },50)
}
function saveHabit(secId, hId) {
  const sec=DB.sections.find(s=>s.id===secId); if(!sec) return
  const h=sec.habits.find(h=>h.id===hId); if(!h) return
  h.name=document.getElementById('mhn').value.trim()||h.name
  h.note=document.getElementById('mhnote').value.trim()
  const typeEl=document.querySelector('.type-option.selected'); const type=typeEl?.dataset.type||h.type||'checkbox'
  h.type=type; h.config=buildConfig(type)
  persist(); closeModal(); render(); toast('Saved')
}
function deleteHabitConfirm(secId, hId) {
  const sec=DB.sections.find(s=>s.id===secId); const h=sec?.habits.find(h=>h.id===hId); if(!h) return
  openModal(`<h2>Delete "${h.name}"?</h2><p style="font-size:13px;color:var(--muted);margin-bottom:18px">Past logs are preserved. The habit won't appear going forward.</p>
    <div class="modal-actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn danger" onclick="deleteHabit('${secId}','${hId}')">Delete</button></div>`)
}
function deleteHabit(secId, hId) {
  const sec=DB.sections.find(s=>s.id===secId); if(!sec) return
  sec.habits=sec.habits.filter(h=>h.id!==hId); persist(); closeModal(); render(); toast('Deleted')
}

// ══════════════════════════════════════
//  UTILS
// ══════════════════════════════════════
async function showDataPath() {
  const p = window.yawm ? await window.yawm.getDataPath() : 'localStorage (browser preview)'
  openModal(`<h2>Data location</h2><p style="font-size:12px;color:var(--muted);margin-bottom:8px">Your data is saved at:</p>
    <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:var(--rs);padding:10px 12px;font-size:11px;font-family:monospace;word-break:break-all">${p}</div>
    <div class="modal-actions"><button class="btn primary" onclick="closeModal()">OK</button></div>`)
}

let toastT
function toast(msg) {
  const t=document.getElementById('toast'); t.textContent=msg; t.classList.add('show')
  clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'),1500)
}

document.addEventListener('keydown', e=>{
  if(e.key==='Escape') closeModal()
  if(e.key==='Enter'&&document.getElementById('modal-bg').classList.contains('open')){
    const btn=document.querySelector('.modal .btn.primary'); if(btn) btn.click()
  }
})

initDB()
</script>
