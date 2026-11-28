import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const base = 'https://nefroapp-mearim.andersoncrato.chatgpt.site/';
const known = [
  'index.html','global-export.js','ui-enhancements.js','avf.js','encaminhamento-tx.js',
  'dialysis-prescription.js','monitoring-maps.js','print-actions.js','solicitacao-exames-print.js',
  'calculadoras-hidro.html','hd-transito.js','nefroapp-ajustes.js','apple-touch-icon.png',
  'nefroapp-print-logo.png','kfre-calculator.js','sw.js','tfd-sus.html','access-gate.js',
  'favicon.ico','formularios-sus.html','apac-sus.html','app-search.js','tenckhoff.js',
  'vaga-sesma.html','browser-editor.js','favicon-64.png','nefroapp-symbol.png','manifest.webmanifest',
  'export-action-layout.js',
  'downloads/capacitacao-nefrologia-nephro-care-2026.pdf','downloads/glomerulopatias.pdf',
  'downloads/ebook-de-receitas.pdf','downloads/termo-hcq.pdf','downloads/laudo-apac-sus-editavel.pdf',
  'downloads/cartilha-hemodialise.pdf.part-01','downloads/Solicitacao_de_Vaga_Definitiva_e_Transito_SES_MA.pdf',
  'downloads/TFD_interativo_sem_logos.pdf','downloads/termo-dmo.pdf',
  'downloads/cartilha-hemodialise.pdf.part-02','downloads/ebook-renaldrug-ajuste-de-dose.pdf',
  'downloads/termo-iss.pdf','downloads/lme-atualizado-6-meses.pdf',
  'downloads/ter-doenca-renal-cronica-alfaepoetina.pdf','downloads/condutas-nefrologia-clinica-dialise.pdf',
  'downloads/guia-pratico-internapocus-v1.pdf','downloads/Termo_Consentimento_Hemodialise_Editavel.pdf',
  'downloads/ebook-nefrologia-guia-de-estudo.pdf'
];
const hash = value => createHash('sha256').update(value).digest('hex');
const urlFor = file => new URL(file === 'index.html' ? '' : file.split('/').map(encodeURIComponent).join('/'), base);

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({length: limit}, async () => {
    while (true) {
      const index = next++;
      if (index >= items.length) return;
      results[index] = await fn(items[index]);
    }
  }));
  return results;
}

async function discover() {
  const found = new Set(known);
  const queue = ['index.html'];
  const seen = new Set();
  const pattern = /(?:src|href|poster|data-src)\s*=\s*["']([^"'#]+)["']/gi;
  const textAsset = /["']((?:\/?[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+\.(?:js|css|html|pdf|png|jpe?g|svg|ico|webmanifest|woff2?)(?:\?[^"']*)?)["']/gi;
  while (queue.length) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    const ext = path.extname(file).toLowerCase();
    if (!['.html','.js','.css','.webmanifest'].includes(ext)) continue;
    const response = await fetch(urlFor(file));
    if (!response.ok) throw new Error('Falha ao ler recurso de origem: ' + file + ' (' + response.status + ')');
    const source = await response.text();
    const candidates = [];
    for (const match of source.matchAll(pattern)) candidates.push({value: match[1], dynamic: false});
    for (const match of source.matchAll(textAsset)) candidates.push({value: match[1], dynamic: true});
    for (const item of candidates) {
      const candidate = item.value;
      if (/^(?:https?:|data:|mailto:|tel:|#|\/\/)/i.test(candidate)) continue;
      if (item.dynamic && !/^(?:downloads|assets)\//i.test(candidate.replace(/^\.\//,''))) continue;
      if (!candidate.includes('/') && !known.includes(candidate)) continue;
      const clean = candidate.split(/[?#]/)[0].replace(/^\.\//,'').replace(/^\//,'');
      if (!clean || clean.includes('..')) continue;
      const target = new URL(clean, base);
      if (target.origin !== new URL(base).origin) continue;
      const targetPath = decodeURIComponent(target.pathname.replace(/^\//,''));
      if (!/\.(?:js|css|html|pdf|png|jpe?g|svg|ico|webmanifest|woff2?)$/i.test(targetPath)) continue;
      if (!found.has(targetPath)) {
        found.add(targetPath);
        if (/\.(?:html|js|css|webmanifest)$/i.test(targetPath)) queue.push(targetPath);
      }
    }
  }
  return [...found].sort();
}

const files = await discover();
const metadata = await mapLimit(files, 8, async file => {
  const response = await fetch(urlFor(file), {method: 'HEAD'});
  if (!response.ok) throw new Error('Falha ao verificar recurso: ' + file + ' (' + response.status + ')');
  return {
    path: file,
    etag: response.headers.get('etag') || '',
    modified: response.headers.get('last-modified') || '',
    size: response.headers.get('content-length') || ''
  };
});
const unversioned = metadata.filter(item => !item.etag && !item.modified && !item.size);
await mapLimit(unversioned, 4, async item => {
  const response = await fetch(urlFor(item.path));
  if (!response.ok) throw new Error('Falha ao identificar recurso sem cabeçalho de versão: ' + item.path);
  item.sha256 = hash(Buffer.from(await response.arrayBuffer()));
});
const canonical = JSON.stringify(metadata);
const siteHash = hash(canonical);
await writeFile('site-etags.json', canonical + '\n');
await writeFile('site-hash.txt', siteHash + '\n');

if (process.argv.includes('--check')) {
  console.log('Origem verificada: ' + files.length + ' arquivos; SHA-256 ' + siteHash);
  process.exit(0);
}

await mkdir('dist', {recursive: true});
await mapLimit(files, 6, async file => {
  const response = await fetch(urlFor(file));
  if (!response.ok) throw new Error('Falha ao baixar recurso: ' + file + ' (' + response.status + ')');
  const expected = metadata.find(entry => entry.path === file);
  const receivedEtag = response.headers.get('etag') || '';
  if (expected.etag && receivedEtag && expected.etag !== receivedEtag) {
    throw new Error('A origem mudou durante o download: ' + file);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  const target = path.join('dist', ...file.split('/'));
  await mkdir(path.dirname(target), {recursive: true});
  await writeFile(target, bytes);
});
const version = process.env.APP_VERSION || '0.263.0';
const packageData = {
  name: 'nefroapp-mearim-windows',
  version,
  private: true,
  description: 'NefroAPP Mearim offline desktop app with automatic updates',
  main: 'main.cjs',
  scripts: { 'dist:win': 'electron-builder --win nsis --x64 --publish never' },
  dependencies: { 'electron-updater': '6.6.2' },
  devDependencies: { electron: '45.5.0', 'electron-builder': '26.0.0' },
  build: {
    appId: 'br.com.mearim.nefroapp',
    productName: 'NefroAPP Mearim',
    directories: {output: 'release'},
    files: ['main.cjs','preload.cjs','package.json'],
    extraResources: [{from: 'dist', to: 'nefroapp'}],
    publish: [{provider: 'generic', url: 'https://github.com/andersoncrato/nefroapp-windows/releases/latest/download'}],
    win: {icon: 'dist/nefroapp-symbol.png', target: [{target: 'nsis', arch: ['x64']}]},
    nsis: {oneClick: false, perMachine: false, allowToChangeInstallationDirectory: true,
      createDesktopShortcut: true, createStartMenuShortcut: true, shortcutName: 'NefroAPP Mearim'}
  }
};
await writeFile('package.json', JSON.stringify(packageData, null, 2) + '\n');
const main = String.raw`'use strict';

const { app, BrowserWindow, shell, dialog, ipcMain } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('node:path');
const { pathToFileURL, fileURLToPath } = require('node:url');

let mainWindow;
const localRoot = app.isPackaged
  ? path.join(process.resourcesPath, 'nefroapp')
  : path.resolve(__dirname, 'dist');
const localRootResolved = path.resolve(localRoot);
const startUrl = pathToFileURL(path.join(localRootResolved, 'index.html')).href;
const secureWebPreferences = {
  preload: path.join(__dirname, 'preload.cjs'),
  contextIsolation: true,
  nodeIntegration: false,
  sandbox: true,
  webviewTag: false
};

function isLocalAppFile(value) {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'file:') return false;
    const target = path.resolve(fileURLToPath(parsed));
    return target === localRootResolved || target.startsWith(localRootResolved + path.sep);
  } catch {
    return false;
  }
}

function openExternal(value) {
  if (/^(https?:|mailto:|tel:)/i.test(value)) void shell.openExternal(value);
}

function createWindow(url = startUrl) {
  const window = new BrowserWindow({
    width: 1360,
    height: 900,
    minWidth: 900,
    minHeight: 650,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#f4f8fc',
    title: 'NefroAPP Mearim',
    webPreferences: secureWebPreferences
  });
  window.webContents.setWindowOpenHandler(({url: target}) => {
    if (isLocalAppFile(target)) createWindow(target);
    else openExternal(target);
    return {action: 'deny'};
  });
  window.webContents.on('will-navigate', (event, target) => {
    if (isLocalAppFile(target)) return;
    event.preventDefault();
    openExternal(target);
  });
  window.once('ready-to-show', () => window.show());
  void window.loadURL(url);
  return window;
}

function enableUpdates() {
  if (!app.isPackaged || process.platform !== 'win32') return;
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('error', () => {});
  let updatePromptPromise = null;
  let updateInstallStarted = false;
  const askToUpdate = info => {
    if (!mainWindow || mainWindow.isDestroyed()) return Promise.resolve(false);
    if (updatePromptPromise) return updatePromptPromise;
    updatePromptPromise = (async () => {
      const answer = await dialog.showMessageBox(mainWindow, {
        type: 'question',
        title: 'Atualização do NefroAPP',
        message: 'Deseja atualizar o NefroAPP para a versão ' + info.version + '?',
        detail: 'Se escolher atualizar, o download começará agora e o NefroAPP será reiniciado ao concluir. Se escolher agora não, a versão atual continuará em uso.',
        buttons: ['Sim, atualizar', 'Agora não'],
        defaultId: 0,
        cancelId: 1
      });
      if (answer.response !== 0) return false;
      try {
        await autoUpdater.downloadUpdate();
        return true;
      } catch {
        return false;
      }
    })().finally(() => { updatePromptPromise = null; });
    return updatePromptPromise;
  };
  autoUpdater.on('update-available', info => {
    void askToUpdate(info);
  });
  autoUpdater.on('update-downloaded', () => {
    if (updateInstallStarted) return;
    updateInstallStarted = true;
    autoUpdater.quitAndInstall();
  });
  let updateCheckPromise = null;
  let lastUpdateCheckAt = 0;
  let lastUpdateCheckResult = null;
  const check = () => {
    if (updateCheckPromise) return updateCheckPromise;
    if (lastUpdateCheckAt && Date.now() - lastUpdateCheckAt < 30000) {
      return Promise.resolve(lastUpdateCheckResult);
    }
    lastUpdateCheckAt = Date.now();
    updateCheckPromise = autoUpdater.checkForUpdates()
      .then(result => { lastUpdateCheckResult = result; return result; })
      .catch(() => { lastUpdateCheckResult = null; return null; })
      .finally(() => { updateCheckPromise = null; });
    return updateCheckPromise;
  };
  ipcMain.handle('nefroapp:check-updates', async () => {
    const result = await check();
    if (!result) return {status: 'offline'};
    if (result.isUpdateAvailable) {
      void askToUpdate(result.updateInfo);
    }
    return {
      status: result.isUpdateAvailable ? 'available' : 'current',
      version: result.updateInfo && result.updateInfo.version
    };
  });
  ipcMain.on('nefroapp:network-online', () => {
    lastUpdateCheckAt = 0;
    lastUpdateCheckResult = null;
    void check();
  });
  setTimeout(() => { lastUpdateCheckAt = 0; void check(); }, 7000);
  setInterval(() => { lastUpdateCheckAt = 0; lastUpdateCheckResult = null; void check(); }, 12 * 60 * 60 * 1000).unref();
}

app.whenReady().then(() => {
  mainWindow = createWindow();
  enableUpdates();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) mainWindow = createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
`;
await writeFile('main.cjs', main);
const preload = String.raw`'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('nefroappDesktop', Object.freeze({
  checkForUpdates: () => ipcRenderer.invoke('nefroapp:check-updates')
}));

if (typeof window !== 'undefined') {
  const notifyOnline = () => ipcRenderer.send('nefroapp:network-online');
  window.addEventListener('online', notifyOnline);
  if (typeof navigator !== 'undefined' && navigator.onLine) notifyOnline();
}
`;
await writeFile('preload.cjs', preload);
console.log('Conteúdo offline montado: ' + files.length + ' arquivos; versão ' + version + '; SHA-256 ' + siteHash);
