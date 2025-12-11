const { app, BrowserWindow, clipboard, ipcMain, Tray, Menu } = require('electron')
const path = require('path')

let lastClipboardText = "";
let popupOpen = false;
let tray = null;

const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
}

function createPopup(newText) {
  if (popupOpen) return;
  popupOpen = true;

  const win = new BrowserWindow({
    width: 400,
    height: 400,
    alwaysOnTop: true,
    resizable: false,
    frame: false,
    show: false, 
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (process.env.NODE_ENV === 'development') {
    win.loadURL('http://localhost:5173');
  } else {
    win.loadFile(path.join(__dirname, 'frontend', 'dist', 'index.html'));
  }

  win.once('ready-to-show', () => {
    win.show();
    win.webContents.send('new-copy', newText);
  });
  // win.webContents.openDevTools();

  win.on('blur', () => {
    win.close();
  });

  win.on('closed', () => {
    popupOpen = false;
  });
}

ipcMain.handle('clipboard-append', (event, data) => {
  const newText = data.base ? `${data.base} ${data.addition}` : data.addition;
  clipboard.writeText(newText);
  lastClipboardText = newText;
  BrowserWindow.fromWebContents(event.sender).close();
  return true;
});

ipcMain.handle('clipboard-replace', (event, text) => {
  clipboard.writeText(text);
  lastClipboardText = text;
  BrowserWindow.fromWebContents(event.sender).close();
  return true;
});


app.whenReady().then(() => {
  tray = new Tray(path.join(__dirname, 'icon.png'));
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Quit SmartCopy', type: 'normal', click: () => app.quit() }
  ]);
  tray.setToolTip('SmartCopy');
  tray.setContextMenu(contextMenu);


  lastClipboardText = clipboard.readText();

  setInterval(() => {
    const currentText = clipboard.readText();
    if (currentText && currentText !== lastClipboardText && !popupOpen) {
      lastClipboardText = currentText;
      createPopup(currentText);
    }
  }, 500)
})

app.on('window-all-closed', () => {
});


