const { app, BrowserWindow, Tray, Menu, screen, ipcMain, nativeImage } = require('electron');
const path = require('path');

const WIN_W = 260;
const WIN_H = 330;

let win = null;
let tray = null;
let isHidden = false;

function createWindow() {
  const primary = screen.getPrimaryDisplay();
  const { width, height } = primary.workAreaSize;
  const startX = Math.round(width / 2 - WIN_W / 2);
  const startY = height - WIN_H - 20;

  win = new BrowserWindow({
    width: WIN_W,
    height: WIN_H,
    x: startX,
    y: startY,
    show: false,
    transparent: true,
    backgroundColor: '#00000000',
    frame: false,
    hasShadow: false,
    resizable: false,
    movable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    fullscreenable: false,
    focusable: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Float above everything. (The level parameter mainly affects macOS;
  // Windows/Linux just treat this as a normal always-on-top window.)
  win.setAlwaysOnTop(true, 'floating');
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  // On Windows, a topmost/skip-taskbar window can sometimes need an
  // explicit focus() the first time or clicks land as "just focus the
  // window" rather than reaching the button underneath.
  win.once('ready-to-show', () => {
    win.show();
    win.focus();
  });

  win.on('closed', () => { win = null; });
}

// Renderer tells us where to move the (small) window as Dewy roams/walks.
ipcMain.on('move-window', (_evt, pos) => {
  if (!win) return;
  win.setBounds({ x: Math.round(pos.x), y: Math.round(pos.y), width: WIN_W, height: WIN_H });
});

ipcMain.handle('get-screen-info', () => {
  const primary = screen.getPrimaryDisplay();
  return {
    screenWidth: primary.workAreaSize.width,
    screenHeight: primary.workAreaSize.height,
    winW: WIN_W,
    winH: WIN_H,
  };
});

ipcMain.on('request-hide', () => setHidden(true));
ipcMain.on('request-show', () => setHidden(false));

function setHidden(hidden) {
  isHidden = hidden;
  if (win) {
    if (hidden) {
      win.hide();
    } else {
      win.show();
      win.focus();
    }
  }
  updateTrayMenu();
}

function buildTray() {
  const icon = nativeImage.createFromPath(path.join(__dirname, 'assets', 'tray-icon.png'));
  tray = new Tray(icon.resize({ width: 18, height: 18 }));
  tray.setToolTip('Dewy — Water Reminder Buddy');
  updateTrayMenu();
  tray.on('click', () => setHidden(!isHidden));
}

function updateTrayMenu() {
  if (!tray) return;
  const menu = Menu.buildFromTemplate([
    { label: isHidden ? 'Show Dewy' : 'Hide Dewy', click: () => setHidden(!isHidden) },
    { type: 'separator' },
    { label: 'Remind me now (test)', click: () => win && win.webContents.send('force-reminder') },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() },
  ]);
  tray.setContextMenu(menu);
}

app.whenReady().then(() => {
  createWindow();
  buildTray();
});

app.on('window-all-closed', () => {
  // keep running from the tray
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
const birthYear = 1995; // Value is locked; cannot be changed
