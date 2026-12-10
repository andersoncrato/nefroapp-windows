import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFile, rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';

const [binary, profile, stage] = process.argv.slice(2);
assert.equal(process.platform, 'win32');
assert.ok(['previous', 'upgrade', 'clean'].includes(stage));
const debugFile = path.join(profile, 'DevToolsActivePort');
await rm(debugFile, {force: true});
const app = spawn(binary, ['--user-data-dir=' + profile, '--remote-debugging-port=0',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost'], {stdio: 'ignore'});
let socket;
try {
  const deadline = Date.now() + 60000;
  let page;
  while (Date.now() < deadline && !page) {
    if (app.exitCode !== null) throw new Error('Aplicativo encerrou na abertura: ' + app.exitCode);
    try {
      const [port] = (await readFile(debugFile, 'utf8')).split(/\r?\n/);
      const pages = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
      page = pages.find(p => p.type === 'page' && p.url.startsWith('file:') && p.url.endsWith('/index.html'));
    } catch {}
    if (!page) await delay(250);
  }
  assert.ok(page, 'A abertura da tela inicial local excedeu 60 s');
  const expected = path.join(path.dirname(binary), 'resources', 'nefroapp', 'index.html');
  assert.equal(path.normalize(fileURLToPath(page.url)).toLowerCase(), expected.toLowerCase());
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {socket.addEventListener('open', resolve, {once:true}); socket.addEventListener('error', reject, {once:true});});
  async function evaluate(expression) {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Página não respondeu')), 20000);
      const handler = ({data}) => {
        const message = JSON.parse(data);
        if (message.id !== 1) return;
        clearTimeout(timeout);
        socket.removeEventListener('message', handler);
        if (message.result?.exceptionDetails || message.error) reject(new Error(JSON.stringify(message)));
        else resolve(message.result.result.value);
      };
      socket.addEventListener('message', handler);
      socket.send(JSON.stringify({id:1, method:'Runtime.evaluate', params:{expression, returnByValue:true}}));
    });
  }
  while (!(await evaluate("document.readyState === 'complete'")) && Date.now() < deadline) await delay(200);
  assert.equal(await evaluate("document.readyState === 'complete'"), true);
  if (stage === 'previous') {
    assert.equal(await evaluate("localStorage.setItem('nefroapp-ci-upgrade','preservado');localStorage.getItem('nefroapp-ci-upgrade')"), 'preservado');
  } else {
    assert.equal(await evaluate("!!document.querySelector('#nefroAccessGate') && typeof window.nefroappDesktop?.checkForUpdates === 'function'"), true);
    if (stage === 'upgrade') assert.equal(await evaluate("localStorage.getItem('nefroapp-ci-upgrade')"), 'preservado');
    const resources = path.dirname(expected);
    const sw = await readFile(path.join(resources,'sw.js'),'utf8');
    const webVersion = sw.match(/const CACHE\s*=\s*['"]nefroapp-(v\d+)['"]/)?.[1];
    assert.ok(webVersion);
    const history = await readFile(path.join(resources,'module-revisions.js'),'utf8');
    assert.ok(history.includes('Windows ' + process.env.APP_VERSION + ' · Web ' + webVersion));
  }
  console.log('Instalação e abertura local no Windows confirmadas: ' + stage);
} finally {
  if (socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({id:2, method:'Browser.close'}));
    socket.close();
    for (let i = 0; i < 30 && app.exitCode === null; i++) await delay(100);
  }
  if (app.exitCode === null) {
    await new Promise(resolve => {
      const timer = setTimeout(() => {app.kill(); resolve();}, 8000);
      app.once('exit', () => { clearTimeout(timer); resolve(); });
      // The process exits when all top-level windows close.
      spawn('taskkill', ['/pid', String(app.pid), '/T'], {stdio:'ignore'}).on('error', () => app.kill());
    });
  }
}
