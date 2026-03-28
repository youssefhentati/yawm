import { state, setState } from './state.js'
import { loadData } from './api.js'
import { DEFAULT_SETTINGS } from './constants.js'
import { hexToRgba, persist } from './utils.js'

// Pages
import { renderToday, changeDay, jumpTo, updateTopRing, updateStatCardsInline, updateSectionProgress, toggleSection } from './pages/today.js'
import { renderAnalytics } from './pages/analytics.js'
import { renderDiet, switchDietTab, dietSlider, dietSet, toggleWater, addFoodEntry, deleteFoodEntry, logWeight, deleteWeight } from './pages/diet.js'
import { renderManage, openAddSection, addSection, openEditSection, saveSection, deleteSectionConfirm, deleteSection, openAddHabit, selectType, renderTypeConfig, addCLRow, removeCLRow, addHabit, openEditHabit, saveHabit, deleteHabitConfirm, deleteHabit } from './pages/manage.js'
import { renderSettings, setSetting, setAccent, exportData, resetAllConfirm, resetAll, showDataPath } from './pages/settings.js'

// Components
import { openModal, closeModal, closeModalBg, colorRow, pickColor, getPickedColor } from './components/modal.js'
import { toast } from './components/toast.js'
import { buildPrayerSection, togglePrayer } from './components/prayer.js'
import { toggleCheck, setYesNo, adjustCounter, updateSlider, setStar, setMood, toggleTimer, resetTimer, updateTimerDisplay, toggleChecklistItem, saveNote, setProgress } from './components/habitControls.js'

// ── Window bridges (used by child modules to avoid circular imports) ──
window._updateTopRing = updateTopRing
window._updateStatCardsInline = updateStatCardsInline
window._updateSectionProgress = updateSectionProgress
window._buildPrayerSection = buildPrayerSection
window._DEFAULT_SETTINGS = DEFAULT_SETTINGS
window._buildDefaultSections = buildDefaultSections

// ── Default section builder (also used by resetAll in settings.js) ──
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

// ── App-level navigation ──

export function nav(page) {
  state.currentPage = page
  document.querySelectorAll('.sb-item[data-page]').forEach(el =>
    el.classList.toggle('active', el.dataset.page === page)
  )
  render()
}

export function render() {
  if (state.currentPage === 'today') renderToday()
  else if (state.currentPage === 'analytics') renderAnalytics()
  else if (state.currentPage === 'manage') renderManage()
  else if (state.currentPage === 'settings') renderSettings()
  else if (state.currentPage === 'diet') renderDiet()
}

export function applySettings() {
  const s = state.db.settings
  document.documentElement.setAttribute('data-theme', s.theme || 'dark')
  document.documentElement.style.setProperty('--accent', s.accent)
  document.documentElement.style.setProperty('--green', s.accent)
  document.documentElement.style.setProperty('--green-bg', hexToRgba(s.accent, 0.1))
  document.documentElement.style.setProperty('--green-bd', hexToRgba(s.accent, 0.3))
}

async function initDB() {
  const saved = await loadData()
  if (saved?.sections) {
    setState({ db: saved })
    if (!state.db.settings) state.db.settings = { ...DEFAULT_SETTINGS }
    if (!state.db.diet) state.db.diet = {}
  } else {
    state.db.sections = buildDefaultSections()
    await persist()
  }
  if (!state.db.settings) state.db.settings = { ...DEFAULT_SETTINGS }
  if (!state.db.diet) state.db.diet = {}
  if (!state.db.diet.profile) state.db.diet.profile = {weight:75,height:175,age:20,sex:'male',activityIndex:2,goal:'bulk'}
  if (!state.db.diet.foodLogs) state.db.diet.foodLogs = {}
  if (!state.db.diet.weightLog) state.db.diet.weightLog = []
  if (!state.db.diet.waterLogs) state.db.diet.waterLogs = {}
  state.db.sections.forEach(s => state.openSections.add(s.id))
  applySettings()
  render()
}

// ── Keyboard shortcuts ──
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal()
  if (e.key === 'Enter' && document.getElementById('modal-bg').classList.contains('open')) {
    const btn = document.querySelector('.modal .btn.primary'); if (btn) btn.click()
  }
})

// ── Expose ALL handler functions on window for inline onclick="" attributes ──
Object.assign(window, {
  // app-level
  nav,
  render,
  applySettings,
  // today page
  changeDay,
  jumpTo,
  toggleSection,
  // analytics — no onclick handlers beyond nav
  // diet page
  switchDietTab,
  dietSlider,
  dietSet,
  toggleWater,
  addFoodEntry,
  deleteFoodEntry,
  logWeight,
  deleteWeight,
  // manage page
  openAddSection,
  addSection,
  openEditSection,
  saveSection,
  deleteSectionConfirm,
  deleteSection,
  openAddHabit,
  selectType,
  renderTypeConfig,
  addCLRow,
  removeCLRow,
  addHabit,
  openEditHabit,
  saveHabit,
  deleteHabitConfirm,
  deleteHabit,
  // settings page
  setSetting,
  setAccent,
  exportData,
  resetAllConfirm,
  resetAll,
  showDataPath,
  // modal component
  openModal,
  closeModal,
  closeModalBg,
  colorRow,
  pickColor,
  getPickedColor,
  // toast component
  toast,
  // prayer component
  togglePrayer,
  // habit control handlers
  toggleCheck,
  setYesNo,
  adjustCounter,
  updateSlider,
  setStar,
  setMood,
  toggleTimer,
  resetTimer,
  updateTimerDisplay,
  toggleChecklistItem,
  saveNote,
  setProgress,
})

// ── Boot ──
initDB()
