export const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
export const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
export const PALETTE = ['#7ecb8f','#7db3d8','#e8b86d','#d88faa','#6ecfc4','#e08a72','#a89de8','#c4c4c4','#e8d87a','#85c0d8','#d8a87a','#a8d87a']
export const ACCENT_OPTIONS = [
  {name:'Sage',val:'#7ecb8f'},{name:'Blue',val:'#7db3d8'},{name:'Amber',val:'#e8b86d'},
  {name:'Pink',val:'#d88faa'},{name:'Teal',val:'#6ecfc4'},{name:'Coral',val:'#e08a72'},
  {name:'Purple',val:'#a89de8'},{name:'Gold',val:'#d4a843'}
]
export const HABIT_TYPES = [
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
export const PRAYER_DEF = [
  {id:'fajr',    name:'Fajr',    fard:true, sunnah:[{id:'fajr-b2',r:'2',pos:'before'}]},
  {id:'dhuha',   name:'Dhuha',   fard:false,sunnah:[{id:'dhuha-2',r:'2',pos:'after'}]},
  {id:'dhuhr',   name:'Dhuhr',   fard:true, sunnah:[{id:'dhuhr-b4',r:'4',pos:'before'},{id:'dhuhr-a2',r:'2',pos:'after'}]},
  {id:'asr',     name:'Asr',     fard:true, sunnah:[{id:'asr-b4',r:'4',pos:'before'}]},
  {id:'maghrib', name:'Maghrib', fard:true, sunnah:[{id:'magh-b2',r:'2',pos:'before'},{id:'magh-a2',r:'2',pos:'after'}]},
  {id:'isha',    name:'Isha',    fard:true, sunnah:[{id:'isha-b2',r:'2',pos:'before'},{id:'isha-a2',r:'2',pos:'after'},{id:'witr',r:'W',pos:'after'}]},
]
export const DEFAULT_SETTINGS = {
  theme: 'dark',
  accent: '#7ecb8f',
  showNotes: true,
  showStreakOnLoad: true,
  weekStartsMonday: false,
  accentOnCheck: true,
}
export const ACTIVITY_LEVELS = [
  {label:'Sedentary',      desc:'Desk job, little exercise',   multiplier:1.2},
  {label:'Lightly active', desc:'1–3x workouts/week',          multiplier:1.375},
  {label:'Moderately active',desc:'3–5x workouts/week',        multiplier:1.55},
  {label:'Very active',    desc:'6–7x workouts/week',          multiplier:1.725},
  {label:'Athlete',        desc:'2x/day or physical job',      multiplier:1.9},
]
export const MEAL_DEFS = [
  {time:'7:00 AM',              name:'Breakfast',            pct:0.25, color:'#7ecb8f', desc:'Oats + eggs or Greek yogurt + fruit. High protein + complex carbs. Sustains morning focus.'},
  {time:'10:30 AM',             name:'Mid-morning snack',    pct:0.1,  color:'#7db3d8', desc:'Mixed nuts + fruit or rice cakes + peanut butter. Prevents energy crash before lunch.'},
  {time:'1:00 PM',              name:'Lunch — biggest meal', pct:0.3,  color:'#a89de8', desc:'Chicken/fish + rice or sweet potato + veggies. Biggest carb meal when insulin sensitivity peaks.'},
  {time:'60–90 min pre-workout',name:'Pre-workout meal',     pct:0.1,  color:'#e8b86d', desc:'Banana + protein shake or rice + lean meat. Fast carbs top up glycogen.'},
  {time:'Within 30–45 min',     name:'Post-workout ⚡',      pct:null, color:'#e08a72', desc:'Whey protein + white rice or banana. High GI carbs + fast protein spike insulin and flood muscles.'},
  {time:'7:30–8:00 PM',         name:'Dinner',               pct:0.2,  color:'#6ecfc4', desc:'Salmon or beef + veggies + smaller carbs. Shift toward fats — supports testosterone overnight.'},
  {time:'30 min before bed',    name:'Casein / slow protein',pct:0.05, color:'#7a7870', desc:'Cottage cheese or casein shake. Digests over 6–8 hrs, feeding muscles overnight.'},
]
