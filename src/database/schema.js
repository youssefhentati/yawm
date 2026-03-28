const DEFAULT_SETTINGS = {
  theme: 'dark',
  accent: '#7ecb8f',
  showNotes: true,
  showStreakOnLoad: true,
  weekStartsMonday: false,
  accentOnCheck: true,
}

function getDefaultDB() {
  return {
    sections: buildDefaultSections(),
    logs: {},
    settings: { ...DEFAULT_SETTINGS },
    diet: initDietDefaults({})
  }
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

function initDietDefaults(diet) {
  if (!diet.profile) diet.profile = {weight:75,height:175,age:20,sex:'male',activityIndex:2,goal:'bulk'}
  if (!diet.foodLogs) diet.foodLogs = {}
  if (!diet.weightLog) diet.weightLog = []
  if (!diet.waterLogs) diet.waterLogs = {}
  return diet
}

module.exports = { getDefaultDB, buildDefaultSections, initDietDefaults, DEFAULT_SETTINGS }
