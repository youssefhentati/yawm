import { state } from '../state.js'
import { HABIT_TYPES, PALETTE } from '../constants.js'
import { persist } from '../utils.js'
import { toast } from '../components/toast.js'
import { openModal, closeModal, colorRow, pickColor, getPickedColor } from '../components/modal.js'

export function renderManage() {
  document.getElementById('topbar').innerHTML = `<div class="page-title">Manage Habits</div><button class="btn primary" onclick="openAddSection()">+ New category</button>`
  let html = ''
  state.db.sections.forEach(sec => {
    html += `<div class="manage-sec">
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
  document.getElementById('content').innerHTML = html
}

export function openAddSection() {
  openModal(`<h2>New category</h2>
    <div class="form-group"><label class="form-label">Name</label><input class="form-input" id="mn" placeholder="e.g. Reading" autofocus></div>
    <div class="form-group"><label class="form-label">Color</label>${colorRow(PALETTE[0])}</div>
    <div class="modal-actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="addSection()">Create</button></div>`)
}

export function addSection() {
  const n = document.getElementById('mn').value.trim(); if(!n) return
  state.db.sections.push({id:'sec-'+Date.now(),title:n,color:getPickedColor(),habits:[]})
  persist(); closeModal(); window.render(); toast('Category created')
}

export function openEditSection(id) {
  const s = state.db.sections.find(s=>s.id===id); if(!s) return
  openModal(`<h2>Edit category</h2>
    <div class="form-group"><label class="form-label">Name</label><input class="form-input" id="mn" value="${s.title}" autofocus></div>
    <div class="form-group"><label class="form-label">Color</label>${colorRow(s.color)}</div>
    <div class="modal-actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="saveSection('${id}')">Save</button></div>`)
}

export function saveSection(id) {
  const s = state.db.sections.find(s=>s.id===id); if(!s) return
  s.title = document.getElementById('mn').value.trim()||s.title; s.color = getPickedColor()
  persist(); closeModal(); window.render(); toast('Saved')
}

export function deleteSectionConfirm(id) {
  const s = state.db.sections.find(s=>s.id===id); if(!s) return
  openModal(`<h2>Delete "${s.title}"?</h2><p style="font-size:13px;color:var(--muted);margin-bottom:18px">All habits in this category will be removed. Past logs are preserved.</p>
    <div class="modal-actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn danger" onclick="deleteSection('${id}')">Delete</button></div>`)
}

export function deleteSection(id) {
  state.db.sections = state.db.sections.filter(s=>s.id!==id); persist(); closeModal(); window.render(); toast('Deleted')
}

export function openAddHabit(secId) {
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

export function selectType(type, el) {
  document.querySelectorAll('.type-option').forEach(o=>o.classList.remove('selected')); el.classList.add('selected')
  renderTypeConfig(type)
}

export function renderTypeConfig(type) {
  const el = document.getElementById('type-config'); if(!el) return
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

export function addCLRow() {
  const ed = document.getElementById('cl-editor'); if(!ed) return
  const row = document.createElement('div'); row.className='checklist-editor-row'
  row.innerHTML = `<input class="form-input" placeholder="Step ${ed.children.length+1}"><button class="btn sm ghost" onclick="removeCLRow(this)">✕</button>`
  ed.appendChild(row)
}

export function removeCLRow(btn) { btn.parentElement.remove() }

export function buildConfig(type) {
  const g = id => { const e=document.getElementById(id); return e?e.value:'' }
  switch(type) {
    case 'counter': return {goal:parseFloat(g('cfg-goal'))||8,unit:g('cfg-unit').trim(),step:parseFloat(g('cfg-step'))||1}
    case 'slider': return {min:parseFloat(g('cfg-min'))||0,max:parseFloat(g('cfg-max'))||10,step:parseFloat(g('cfg-step'))||1,unit:g('cfg-unit').trim(),goal:g('cfg-goal')?parseFloat(g('cfg-goal')):null}
    case 'stars': return {max:parseInt(g('cfg-max'))||5}
    case 'timer': return {goal:parseInt(g('cfg-goal'))||30}
    case 'checklist': { const items=[...document.querySelectorAll('#cl-editor input')].map(i=>i.value.trim()).filter(Boolean); return {items} }
    case 'mood': { const emojis=g('cfg-emojis').split(/\s+/).filter(Boolean); return {emojis:emojis.length?emojis:['😔','😐','🙂','😊','🤩']} }
    case 'note': return {placeholder:g('cfg-placeholder')||'Write a note...'}
    case 'progress': return {steps:parseInt(g('cfg-steps'))||10,label:g('cfg-label').trim()}
    default: return {}
  }
}

export function addHabit(secId) {
  const sec = state.db.sections.find(s=>s.id===secId); if(!sec) return
  const name = document.getElementById('mhn').value.trim(); if(!name) return
  const note = document.getElementById('mhnote').value.trim()
  const typeEl = document.querySelector('.type-option.selected'); const type = typeEl?.dataset.type||'checkbox'
  const config = buildConfig(type)
  sec.habits.push({id:'h-'+Date.now(),name,note,type,config})
  persist(); closeModal(); window.render(); toast('Habit added')
}

export function openEditHabit(secId, hId) {
  const sec = state.db.sections.find(s=>s.id===secId); if(!sec) return
  const h = sec.habits.find(h=>h.id===hId); if(!h) return
  const type = h.type||'checkbox'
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
  const cfg = h.config||{}
  const sf = id => { const e=document.getElementById(id); if(e) e.value=cfg[id.replace('cfg-','')]||'' }
  setTimeout(()=>{
    sf('cfg-goal'); sf('cfg-unit'); sf('cfg-step'); sf('cfg-min'); sf('cfg-max'); sf('cfg-label'); sf('cfg-steps'); sf('cfg-placeholder')
    if(type==='mood'&&cfg.emojis){const e=document.getElementById('cfg-emojis');if(e)e.value=cfg.emojis.join(' ')}
    if(type==='checklist'&&cfg.items){const ed=document.getElementById('cl-editor');if(ed){ed.innerHTML='';cfg.items.forEach((item,i)=>{const row=document.createElement('div');row.className='checklist-editor-row';row.innerHTML=`<input class="form-input" value="${item}"><button class="btn sm ghost" onclick="removeCLRow(this)">✕</button>`;ed.appendChild(row)})}}
  }, 50)
}

export function saveHabit(secId, hId) {
  const sec = state.db.sections.find(s=>s.id===secId); if(!sec) return
  const h = sec.habits.find(h=>h.id===hId); if(!h) return
  h.name = document.getElementById('mhn').value.trim()||h.name
  h.note = document.getElementById('mhnote').value.trim()
  const typeEl = document.querySelector('.type-option.selected'); const type = typeEl?.dataset.type||h.type||'checkbox'
  h.type = type; h.config = buildConfig(type)
  persist(); closeModal(); window.render(); toast('Saved')
}

export function deleteHabitConfirm(secId, hId) {
  const sec = state.db.sections.find(s=>s.id===secId); const h = sec?.habits.find(h=>h.id===hId); if(!h) return
  openModal(`<h2>Delete "${h.name}"?</h2><p style="font-size:13px;color:var(--muted);margin-bottom:18px">Past logs are preserved. The habit won't appear going forward.</p>
    <div class="modal-actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn danger" onclick="deleteHabit('${secId}','${hId}')">Delete</button></div>`)
}

export function deleteHabit(secId, hId) {
  const sec = state.db.sections.find(s=>s.id===secId); if(!sec) return
  sec.habits = sec.habits.filter(h=>h.id!==hId); persist(); closeModal(); window.render(); toast('Deleted')
}
