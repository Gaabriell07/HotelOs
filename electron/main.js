const { app, BrowserWindow, Menu } = require('electron')
const path = require('path')

// ── Dev / Prod detection ──────────────────────────────────────
// Use the ELECTRON_START_URL env var if set (dev mode via electron:dev script)
// Otherwise use NODE_ENV. Never rely on dist/ folder existence.
const isDev = process.env.NODE_ENV !== 'production'
const VITE_DEV_SERVER_URL = process.env.ELECTRON_START_URL || 'http://localhost:5173'

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 860,
    minWidth: 1100,
    minHeight: 700,
    title: 'HotelOS — Sistema de Recepción',
    backgroundColor: '#0f172a',
    focusable: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      // Allow loading localhost resources from file:// in production
      webSecurity: false,
    },
    autoHideMenuBar: true,
    show: false,
  })

  // Remove menu bar in production
  if (!isDev) Menu.setApplicationMenu(null)

  // Show window only when fully loaded — prevents white flash
  win.once('ready-to-show', () => {
    win.show()
    win.focus()
  })

  win.webContents.on('devtools-opened', () => {
    win.focus()
    setImmediate(() => win.focus())
  })

  if (isDev) {
    // Dev: load from Vite dev server
    win.loadURL(VITE_DEV_SERVER_URL)
    // Uncomment to open DevTools automatically in dev mode:
    // win.webContents.openDevTools()
  } else {
    // Prod: load built files
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  // Handle React Router navigation in production (file:// protocol)
  // If a route triggers a reload that tries to load a non-existent file, redirect to index.html
  win.webContents.on('did-fail-load', (_event, _errorCode, _errorDescription, validatedURL) => {
    if (!isDev && validatedURL && !validatedURL.startsWith('http')) {
      win.loadFile(path.join(__dirname, '../dist/index.html'))
    }
  })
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
