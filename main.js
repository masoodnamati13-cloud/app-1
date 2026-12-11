const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

const userAppsDir = path.join(app.getPath('userData'), 'MyOfflineApps');

function initAppsFolder() {
  if (!fs.existsSync(userAppsDir)) {
    fs.mkdirSync(userAppsDir, { recursive: true });
    const defaultAppsDir = app.isPackaged 
      ? path.join(process.resourcesPath, 'apps') 
      : path.join(__dirname, 'apps');
    
    if (fs.existsSync(defaultAppsDir)) {
      fs.readdirSync(defaultAppsDir).forEach(file => {
        if (file.endsWith('.html')) {
          fs.copyFileSync(path.join(defaultAppsDir, file), path.join(userAppsDir, file));
        }
      });
    }
  }
}

function createWindow() {
  initAppsFolder();
  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    fullscreen: true,
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });
  win.loadFile('launcher.html');
}

ipcMain.handle('get-apps', () => {
  return fs.readdirSync(userAppsDir).filter(f => f.endsWith('.html'));
});

ipcMain.handle('get-app-path', (event, fileName) => {
  return path.join(userAppsDir, fileName);
});

ipcMain.handle('delete-app', (event, fileName) => {
  const target = path.join(userAppsDir, fileName);
  if (fs.existsSync(target)) fs.unlinkSync(target);
  return true;
});

ipcMain.handle('rename-app', (event, oldName, newName) => {
  if (!newName.endsWith('.html')) newName += '.html';
  const oldPath = path.join(userAppsDir, oldName);
  const newPath = path.join(userAppsDir, newName);
  if (fs.existsSync(oldPath) && !fs.existsSync(newPath)) {
    fs.renameSync(oldPath, newPath);
    return true;
  }
  return false;
});

ipcMain.handle('add-app', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'HTML Files', extensions: ['html'] }]
  });
  if (!result.canceled) {
    result.filePaths.forEach(filePath => {
      const fileName = path.basename(filePath);
      fs.copyFileSync(filePath, path.join(userAppsDir, fileName));
    });
    return true;
  }
  return false;
});

app.whenReady().then(createWindow);
