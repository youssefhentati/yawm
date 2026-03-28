import { PALETTE } from '../constants.js'

export function openModal(html) {
  document.getElementById('modal-inner').innerHTML = html
  document.getElementById('modal-bg').classList.add('open')
  document.querySelector('.modal .form-input')?.focus()
}

export function closeModal() {
  document.getElementById('modal-bg').classList.remove('open')
}

export function closeModalBg(e) {
  if (e.target === document.getElementById('modal-bg')) closeModal()
}

export function colorRow(sel) {
  return `<div class="color-row">${PALETTE.map(c =>
    `<div class="cswatch${c===sel?' sel':''}" style="background:${c}" onclick="pickColor('${c}',this)" data-c="${c}"></div>`
  ).join('')}</div>`
}

export function pickColor(c, el) {
  document.querySelectorAll('.cswatch').forEach(s => s.classList.remove('sel'))
  el.classList.add('sel')
}

export function getPickedColor() {
  return document.querySelector('.cswatch.sel')?.dataset.c || PALETTE[0]
}
