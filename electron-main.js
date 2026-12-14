const { app, BrowserWindow, Menu, screen, shell, dialog, session } = require('electron');
const http = require('http');
const path = require('path');
const fs = require('fs');

const PORT = parseInt(process.env.PORT || process.env.DASHBOARD_PORT || '3500', 10);
const SERVER_URL = `http://localhost:${PORT}`;

// Allow unmuted autoplay for !play (YouTube Iframe API & SFX) without requiring a click inside the iframe
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

function getCleanChromeUserAgent() {
  const baseUA = app.userAgentFallback || '';
  return baseUA
    .replace(/\s*Electron\/[^\s]+/gi, '')
    .replace(/\s*tiktok-live-server\/[^\s]+/gi, '')
    .replace(/\s*TikTok Wordle Live\/[^\s]+/gi, '')
    .trim();
}

let mainWindow = null;
let serverStartedByElectron = false;

// Prevent multiple instances; restore window if minimized
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

function checkServerReady(url) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      res.resume();
      resolve(res.statusCode >= 200 && res.statusCode < 500);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(800, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function ensureBackendServer() {
  const alreadyRunning = await checkServerReady(SERVER_URL);
  if (alreadyRunning) {
    return true;
  }

  // Ensure writable data directory when packaged
  if (app.isPackaged) {
    const userDataDir = app.getPath('userData');
    try {
      fs.mkdirSync(userDataDir, { recursive: true });
    } catch (_) {}
    process.env.APP_DATA_DIR = userDataDir;
  }

  process.env.PORT = String(PORT);
  serverStartedByElectron = true;
  require(path.join(__dirname, 'server.js'));

  // Wait up to 15 seconds for Express to bind
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (await checkServerReady(SERVER_URL)) {
      return true;
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  return false;
}

function getPhoneViewportSize() {
  const workArea = screen.getPrimaryDisplay().workAreaSize;
  const maxHeight = Math.max(600, workArea.height - 64);
  const targetHeight = Math.min(820, maxHeight);
  const targetWidth = Math.max(360, Math.round((targetHeight * 9) / 16));
  return { width: targetWidth, height: targetHeight };
}

function buildAppMenu() {
  const template = [
    {
      label: 'Tampilan',
      submenu: [
        {
          label: 'Reset Ukuran Ponsel (9:16)',
          accelerator: 'CmdOrCtrl+0',
          click: () => {
            if (!mainWindow) return;
            if (mainWindow.isMaximized()) mainWindow.unmaximize();
            const { width, height } = getPhoneViewportSize();
            mainWindow.setContentSize(width, height);
            mainWindow.center();
          }
        },
        {
          label: 'Selalu di Atas (Always on Top)',
          type: 'checkbox',
          checked: false,
          click: (menuItem) => {
            if (mainWindow) mainWindow.setAlwaysOnTop(menuItem.checked);
          }
        },
        { type: 'separator' },
        {
          label: 'Minimize',
          accelerator: 'CmdOrCtrl+M',
          click: () => {
            if (mainWindow) mainWindow.minimize();
          }
        },
        { role: 'reload', label: 'Muat Ulang' },
        { role: 'forceReload', label: 'Muat Ulang Paksa (Hard Reload)' },
        { type: 'separator' },
        { role: 'toggleDevTools', label: 'DevTools' },
        { role: 'quit', label: 'Keluar' }
      ]
    },
    {
      label: 'Host',
      submenu: [
        {
          label: 'Buka Dashboard Host di Browser',
          accelerator: 'CmdOrCtrl+D',
          click: () => shell.openExternal(`${SERVER_URL}/dashboard`)
        },
        {
          label: 'Buka Game di Browser Default',
          click: () => shell.openExternal(SERVER_URL)
        }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

async function createMainWindow() {
  const { width, height } = getPhoneViewportSize();

  mainWindow = new BrowserWindow({
    width,
    height,
    useContentSize: true,
    minWidth: 360,
    minHeight: 600,
    title: 'TikTok Wordle Live',
    backgroundColor: '#0f131a',
    frame: true,
    minimizable: true,
    maximizable: true,
    resizable: true,
    fullscreenable: false, // Prevents accidental auto-fullscreen click from breaking phone layout
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      backgroundThrottling: false
    }
  });

  mainWindow.center();

  // Keep external links opening in user's browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  mainWindow.once('ready-to-show', () => {
    if (mainWindow) mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  const ok = await ensureBackendServer();
  if (!ok) {
    dialog.showErrorBox(
      'Server Gagal Dimulai',
      `Server lokal pada port ${PORT} tidak merespons. Pastikan port ${PORT} tidak diblokir firewall.`
    );
    app.quit();
    return;
  }

  await mainWindow.loadURL(SERVER_URL);
}

function setupYouTubeEmbedCompatibility() {
  const cleanUA = getCleanChromeUserAgent();
  if (cleanUA) {
    app.userAgentFallback = cleanUA;
    session.defaultSession.setUserAgent(cleanUA);
  }

  // Ensure YouTube embed / googlevideo requests carry a valid Referer & clean Chrome UA (fixes Error 150/152/153)
  const ytFilter = {
    urls: [
      '*://*.youtube.com/*',
      '*://*.youtube-nocookie.com/*',
      '*://*.googlevideo.com/*',
      '*://*.ytimg.com/*'
    ]
  };
  session.defaultSession.webRequest.onBeforeSendHeaders(ytFilter, (details, callback) => {
    const headers = { ...details.requestHeaders };
    if (cleanUA) {
      headers['User-Agent'] = cleanUA;
    }
    if (!headers['Referer'] && !headers['referer']) {
      headers['Referer'] = `${SERVER_URL}/`;
    }
    callback({ requestHeaders: headers });
  });
}

app.whenReady().then(() => {
  setupYouTubeEmbedCompatibility();
  buildAppMenu();
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    } else if (mainWindow && mainWindow.isMinimized()) {
      mainWindow.restore();
    }
  });
});

app.on('window-all-closed', () => {
  app.quit();
  if (serverStartedByElectron) {
    process.exit(0);
  }
});
