const { app, BrowserWindow, Menu } = require('electron')
const path = require('path')
const fs = require('fs')

// Detect dev mode: if dist/index.html doesn't exist we're in dev
const distIndex = path.join(__dirname, '../dist/index.html')
const isDev = !fs.existsSync(distIndex)
const VITE_DEV_SERVER_URL = 'http://localhost:5173'

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 860,
    minWidth: 1100,
    minHeight: 700,
    title: 'HotelOS — Sistema de Recepción',
    backgroundColor: '#f0f4f8',
    // Fix: first click focuses window instead of firing click event
    // This disables the "focus on first click" behavior
    focusable: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
    autoHideMenuBar: true,
    show: false, // Don't show until ready-to-show to avoid flash
  })

  // Remove menu bar completely in production
  if (!isDev) Menu.setApplicationMenu(null)

  // Fix: show window only when fully loaded — prevents unfocused state on first render
  win.once('ready-to-show', () => {
    win.show()
    win.focus()   // Force focus so first click registers on elements, not the window
  })

  // Fix: re-focus after DevTools is opened (DevTools steals focus)
  win.webContents.on('devtools-opened', () => {
    win.focus()
    setImmediate(() => win.focus())
  })

  if (isDev) {
    win.loadURL(VITE_DEV_SERVER_URL)
    // DevTools commented out — uncomment if you need to debug
    // win.webContents.openDevTools()
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
