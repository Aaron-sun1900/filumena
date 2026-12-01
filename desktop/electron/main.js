const { app, BrowserWindow, ipcMain, nativeTheme } = require('electron');
const path = require('path');
const fs = require('fs');
const {
  initI18n,
  currentLocale,
  DEFAULT_LOCALE,
  SUPPORTED,
  resolveLocale,
  getResources,
} = require('./i18n');
const { applyMenu } = require('./menu');

const SETTINGS_PATH = path.join(app.getPath('userData'), 'settings.json');

const defaultSettings = {
  locale: DEFAULT_LOCALE,
  theme: 'system',
  startupPage: 'home',
};

function readSettings() {
  try {
    if (!fs.existsSync(SETTINGS_PATH)) return { ...defaultSettings };
    const raw = JSON.parse(fs.readFileSync(SETTINGS_PATH, 'utf8'));
    return {
      ...defaultSettings,
      ...raw,
      locale: resolveLocale(raw.locale || DEFAULT_LOCALE),
    };
  } catch {
    return { ...defaultSettings };
  }
}

function writeSettings(next) {
  fs.mkdirSync(path.dirname(SETTINGS_PATH), { recursive: true });
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(next, null, 2), 'utf8');
}

let settings = readSettings();
/** @type {BrowserWindow[]} */
const windows = [];

function applyTheme(theme) {
  if (theme === 'light' || theme === 'dark') {
    nativeTheme.themeSource = theme;
  } else {
    nativeTheme.themeSource = 'system';
  }
}

function broadcast(channel, payload) {
  for (const win of windows) {
    if (!win.isDestroyed()) win.webContents.send(channel, payload);
  }
}

function createWindow(page) {
  const win = new BrowserWindow({
    width: 1180,
    height: 780,
    minWidth: 880,
    minHeight: 600,
    show: false,
    title: 'Filumena',
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#12141a' : '#f6f3ee',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  windows.push(win);
  win.on('closed', () => {
    const idx = windows.indexOf(win);
    if (idx >= 0) windows.splice(idx, 1);
  });

  win.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'), {
    query: { page: page || 'home' },
  });

  win.once('ready-to-show', () => win.show());
  return win;
}

function refreshMenus() {
  applyMenu({
    onNewWindow: () => createWindow(settings.startupPage || 'home'),
    onSetLocale: async (lng) => {
      await setLocale(lng);
    },
    onNavigate: (page) => {
      const focused = BrowserWindow.getFocusedWindow() || windows[0];
      if (focused && !focused.isDestroyed()) {
        focused.webContents.send('navigate', page);
      }
    },
  });
}

async function setLocale(lng) {
  const next = resolveLocale(lng);
  await initI18n(next);
  settings = { ...settings, locale: next };
  writeSettings(settings);
  refreshMenus();
  broadcast('locale:changed', {
    locale: next,
    supported: SUPPORTED,
    resources: getResources(next),
  });
  return next;
}

const SMOKE = process.argv.includes('--smoke');

app.whenReady().then(async () => {
  // Prefer saved locale; otherwise default zh-CN (assignment preference).
  const bootLocale = resolveLocale(settings.locale || DEFAULT_LOCALE);
  settings.locale = bootLocale;
  writeSettings(settings);

  await initI18n(bootLocale);
  applyTheme(settings.theme);
  refreshMenus();
  const win = createWindow(settings.startupPage || 'home');

  if (SMOKE) {
    win.webContents.once('did-finish-load', () => {
      setTimeout(() => {
        // eslint-disable-next-line no-console
        console.log(`SMOKE_OK locale=${currentLocale()} title=${win.getTitle()}`);
        app.exit(0);
      }, 800);
    });
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow(settings.startupPage || 'home');
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('app:bootstrap', async () => {
  await initI18n(settings.locale);
  const locale = currentLocale();
  return {
    locale,
    supported: SUPPORTED,
    theme: settings.theme,
    startupPage: settings.startupPage,
    version: app.getVersion(),
    platform: process.platform,
    resources: getResources(locale),
  };
});

ipcMain.handle('app:set-locale', async (_event, lng) => {
  const next = await setLocale(lng);
  return { locale: next, resources: getResources(next) };
});

ipcMain.handle('app:set-theme', async (_event, theme) => {
  const allowed = ['system', 'light', 'dark'];
  const next = allowed.includes(theme) ? theme : 'system';
  settings = { ...settings, theme: next };
  writeSettings(settings);
  applyTheme(next);
  return next;
});

ipcMain.handle('app:set-startup-page', async (_event, page) => {
  const allowed = ['home', 'guide'];
  const next = allowed.includes(page) ? page : 'home';
  settings = { ...settings, startupPage: next };
  writeSettings(settings);
  return next;
});
