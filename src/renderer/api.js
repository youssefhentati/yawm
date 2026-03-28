// window.yawm bridge + localStorage fallback

export async function loadData() {
  if (window.yawm) {
    return await window.yawm.loadData()
  } else {
    const raw = localStorage.getItem('yawm_v3')
    return raw ? JSON.parse(raw) : null
  }
}

export async function saveData(data) {
  if (window.yawm) {
    return await window.yawm.saveData(data)
  } else {
    localStorage.setItem('yawm_v3', JSON.stringify(data))
    return true
  }
}

export async function getDataPath() {
  if (window.yawm) {
    return await window.yawm.getDataPath()
  } else {
    return 'localStorage (browser preview)'
  }
}
