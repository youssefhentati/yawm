import { state } from '../state.js'
import { ACCENT_OPTIONS } from '../constants.js'
import { persist, dateKey } from '../utils.js'
import { toast } from '../components/toast.js'
import { openModal, closeModal } from '../components/modal.js'
import { getDataPath } from '../api.js'

export function renderSettings() {
  document.getElementById('topbar').innerHTML = `<div class="page-title">Settings</div>`
  const s = state.db.settings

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
    ${THEMES.map(t => {
      const active = (s.theme||'dark') === t.id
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

  const accentSwatches = ACCENT_OPTIONS.map(a =>
    `<div class="accent-swatch${s.accent===a.val?' active':''}" style="background:${a.val}" title="${a.name}" onclick="setAccent('${a.val}',this)" data-c="${a.val}"></div>`
  ).join('')

  document.getElementById('content').innerHTML = `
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

export function setSetting(key, val) {
  state.db.settings[key] = val
  persist()
  window.applySettings()
  if (key === 'theme' || key === 'showNotes') window.render()
  toast('Saved')
}

export function setAccent(val, el) {
  document.querySelectorAll('.accent-swatch').forEach(s => s.classList.remove('active'))
  el.classList.add('active')
  setSetting('accent', val)
}

export function exportData() {
  const blob = new Blob([JSON.stringify(state.db, null, 2)], {type:'application/json'})
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob)
  a.download = `yawm-backup-${dateKey()}.json`; a.click()
  toast('Exported!')
}

export function resetAllConfirm() {
  openModal(`<h2>Reset all data?</h2>
    <p style="font-size:13px;color:var(--muted);margin-bottom:18px">This deletes all logs AND all habit configurations. This cannot be undone.</p>
    <div class="modal-actions">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn danger" onclick="resetAll()">Yes, reset everything</button>
    </div>`)
}

export function resetAll() {
  state.db = {
    sections: window._buildDefaultSections(),
    logs: {},
    settings: { ...window._DEFAULT_SETTINGS },
    diet: {
      profile: {weight:75,height:175,age:20,sex:'male',activityIndex:2,goal:'bulk'},
      foodLogs: {},
      weightLog: [],
      waterLogs: {}
    }
  }
  persist(); closeModal(); window.applySettings(); window.render(); toast('Reset complete')
}

export async function showDataPath() {
  const p = await getDataPath()
  openModal(`<h2>Data location</h2><p style="font-size:12px;color:var(--muted);margin-bottom:8px">Your data is saved at:</p>
    <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:var(--rs);padding:10px 12px;font-size:11px;font-family:monospace;word-break:break-all">${p}</div>
    <div class="modal-actions"><button class="btn primary" onclick="closeModal()">OK</button></div>`)
}
