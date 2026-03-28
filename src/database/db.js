const { app } = require('electron')
const path = require('path')
const fs = require('fs')

const DATA_PATH = path.join(app.getPath('userData'), 'yawm-v3.json')

function load() {
  try {
    if (fs.existsSync(DATA_PATH)) return JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'))
  } catch(e) {}
  return null
}

function save(data) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data), 'utf8')
}

function getPath() {
  return DATA_PATH
}

module.exports = { load, save, getPath }
