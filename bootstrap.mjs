import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const base = 'https://nefroapp-mearim.andersoncrato.chatgpt.site/';
const known = [
  'index.html','nefrodrugs/index.html','global-export.js','ui-enhancements.js','avf.js','encaminhamento-tx.js',
  'dialysis-prescription.js','monitoring-maps.js','print-actions.js','solicitacao-exames-print.js',
  'calculadoras-hidro.html','hd-transito.js','nefroapp-ajustes.js','apple-touch-icon.png',
  'nefroapp-print-logo.png','kfre-calculator.js','sw.js','tfd-sus.html','access-gate.js',
  'favicon.ico','formularios-sus.html','apac-sus.html','app-search.js','tenckhoff.js',
  'vaga-sesma.html','browser-editor.js','favicon-64.png','nefroapp-symbol.png','manifest.webmanifest',
  'export-action-layout.js','nefrodrugs/offline.js',
  'downloads/folder-hemodialise.pdf',
  'downloads/termo-hcq.pdf','downloads/laudo-apac-sus-editavel.pdf',
  'downloads/folder-hemodialise-a4.pdf','downloads/Solicitacao_de_Vaga_Definitiva_e_Transito_SES_MA.pdf',
  'downloads/TFD_interativo_sem_logos.pdf','downloads/termo-dmo.pdf',
  'downloads/diario-cartao-hemodialise.pdf',
  'assets/access-background.svg','assets/inter-400.woff','assets/inter-700.woff',
  'assets/inter-OFL.txt','assets/farmacia-popular-simbolo.png','assets/pocus-card-icon.png',
  'downloads/termo-iss.pdf','downloads/lme-atualizado-6-meses.pdf',
  'downloads/ter-doenca-renal-cronica-alfaepoetina.pdf',
  'downloads/guia-pratico-internapocus-v1.pdf','downloads/Termo_Consentimento_Hemodialise_Editavel.pdf',
  
];
const pdfJsAssets = [
  "assets/pdfjs/LICENSE",
  "assets/pdfjs/cmaps/LICENSE",
  "assets/pdfjs/pdf.min.mjs",
  "assets/pdfjs/pdf.worker.min.mjs",
  "assets/pdfjs/standard_fonts/LiberationSans-Regular.ttf",
  "assets/pdfjs/standard_fonts/LiberationSans-Italic.ttf",
  "assets/pdfjs/standard_fonts/LiberationSans-BoldItalic.ttf",
  "assets/pdfjs/standard_fonts/LiberationSans-Bold.ttf",
  "assets/pdfjs/standard_fonts/LICENSE_LIBERATION",
  "assets/pdfjs/standard_fonts/LICENSE_FOXIT",
  "assets/pdfjs/standard_fonts/FoxitSymbol.pfb",
  "assets/pdfjs/standard_fonts/FoxitSerifItalic.pfb",
  "assets/pdfjs/standard_fonts/FoxitSerifBoldItalic.pfb",
  "assets/pdfjs/standard_fonts/FoxitSerifBold.pfb",
  "assets/pdfjs/standard_fonts/FoxitSerif.pfb",
  "assets/pdfjs/standard_fonts/FoxitFixedItalic.pfb",
  "assets/pdfjs/standard_fonts/FoxitFixedBoldItalic.pfb",
  "assets/pdfjs/standard_fonts/FoxitFixedBold.pfb",
  "assets/pdfjs/standard_fonts/FoxitFixed.pfb",
  "assets/pdfjs/standard_fonts/FoxitDingbats.pfb",
  "assets/pdfjs/cmaps/78-EUC-H.bcmap",
  "assets/pdfjs/cmaps/78-EUC-V.bcmap",
  "assets/pdfjs/cmaps/78-H.bcmap",
  "assets/pdfjs/cmaps/78-RKSJ-H.bcmap",
  "assets/pdfjs/cmaps/78-RKSJ-V.bcmap",
  "assets/pdfjs/cmaps/78-V.bcmap",
  "assets/pdfjs/cmaps/78ms-RKSJ-H.bcmap",
  "assets/pdfjs/cmaps/78ms-RKSJ-V.bcmap",
  "assets/pdfjs/cmaps/83pv-RKSJ-H.bcmap",
  "assets/pdfjs/cmaps/90ms-RKSJ-H.bcmap",
  "assets/pdfjs/cmaps/90ms-RKSJ-V.bcmap",
  "assets/pdfjs/cmaps/90msp-RKSJ-H.bcmap",
  "assets/pdfjs/cmaps/90msp-RKSJ-V.bcmap",
  "assets/pdfjs/cmaps/90pv-RKSJ-H.bcmap",
  "assets/pdfjs/cmaps/90pv-RKSJ-V.bcmap",
  "assets/pdfjs/cmaps/Add-H.bcmap",
  "assets/pdfjs/cmaps/Add-RKSJ-H.bcmap",
  "assets/pdfjs/cmaps/Add-RKSJ-V.bcmap",
  "assets/pdfjs/cmaps/Add-V.bcmap",
  "assets/pdfjs/cmaps/Adobe-CNS1-0.bcmap",
  "assets/pdfjs/cmaps/Adobe-CNS1-1.bcmap",
  "assets/pdfjs/cmaps/Adobe-CNS1-2.bcmap",
  "assets/pdfjs/cmaps/Adobe-CNS1-3.bcmap",
  "assets/pdfjs/cmaps/Adobe-CNS1-4.bcmap",
  "assets/pdfjs/cmaps/Adobe-CNS1-5.bcmap",
  "assets/pdfjs/cmaps/Adobe-CNS1-6.bcmap",
  "assets/pdfjs/cmaps/Adobe-CNS1-UCS2.bcmap",
  "assets/pdfjs/cmaps/Adobe-GB1-0.bcmap",
  "assets/pdfjs/cmaps/Adobe-GB1-1.bcmap",
  "assets/pdfjs/cmaps/Adobe-GB1-2.bcmap",
  "assets/pdfjs/cmaps/Adobe-GB1-3.bcmap",
  "assets/pdfjs/cmaps/Adobe-GB1-4.bcmap",
  "assets/pdfjs/cmaps/Adobe-GB1-5.bcmap",
  "assets/pdfjs/cmaps/Adobe-GB1-UCS2.bcmap",
  "assets/pdfjs/cmaps/Adobe-Japan1-0.bcmap",
  "assets/pdfjs/cmaps/Adobe-Japan1-1.bcmap",
  "assets/pdfjs/cmaps/Adobe-Japan1-2.bcmap",
  "assets/pdfjs/cmaps/Adobe-Japan1-3.bcmap",
  "assets/pdfjs/cmaps/Adobe-Japan1-4.bcmap",
  "assets/pdfjs/cmaps/Adobe-Japan1-5.bcmap",
  "assets/pdfjs/cmaps/Adobe-Japan1-6.bcmap",
  "assets/pdfjs/cmaps/Adobe-Japan1-UCS2.bcmap",
  "assets/pdfjs/cmaps/Adobe-Korea1-0.bcmap",
  "assets/pdfjs/cmaps/Adobe-Korea1-1.bcmap",
  "assets/pdfjs/cmaps/Adobe-Korea1-2.bcmap",
  "assets/pdfjs/cmaps/Adobe-Korea1-UCS2.bcmap",
  "assets/pdfjs/cmaps/B5-H.bcmap",
  "assets/pdfjs/cmaps/B5-V.bcmap",
  "assets/pdfjs/cmaps/B5pc-H.bcmap",
  "assets/pdfjs/cmaps/B5pc-V.bcmap",
  "assets/pdfjs/cmaps/CNS-EUC-H.bcmap",
  "assets/pdfjs/cmaps/CNS-EUC-V.bcmap",
  "assets/pdfjs/cmaps/CNS1-H.bcmap",
  "assets/pdfjs/cmaps/CNS1-V.bcmap",
  "assets/pdfjs/cmaps/CNS2-H.bcmap",
  "assets/pdfjs/cmaps/CNS2-V.bcmap",
  "assets/pdfjs/cmaps/ETHK-B5-H.bcmap",
  "assets/pdfjs/cmaps/ETHK-B5-V.bcmap",
  "assets/pdfjs/cmaps/ETen-B5-H.bcmap",
  "assets/pdfjs/cmaps/ETen-B5-V.bcmap",
  "assets/pdfjs/cmaps/ETenms-B5-H.bcmap",
  "assets/pdfjs/cmaps/ETenms-B5-V.bcmap",
  "assets/pdfjs/cmaps/EUC-H.bcmap",
  "assets/pdfjs/cmaps/EUC-V.bcmap",
  "assets/pdfjs/cmaps/Ext-H.bcmap",
  "assets/pdfjs/cmaps/Ext-RKSJ-H.bcmap",
  "assets/pdfjs/cmaps/Ext-RKSJ-V.bcmap",
  "assets/pdfjs/cmaps/Ext-V.bcmap",
  "assets/pdfjs/cmaps/GB-EUC-H.bcmap",
  "assets/pdfjs/cmaps/GB-EUC-V.bcmap",
  "assets/pdfjs/cmaps/GB-H.bcmap",
  "assets/pdfjs/cmaps/GB-V.bcmap",
  "assets/pdfjs/cmaps/GBK-EUC-H.bcmap",
  "assets/pdfjs/cmaps/GBK-EUC-V.bcmap",
  "assets/pdfjs/cmaps/GBK2K-H.bcmap",
  "assets/pdfjs/cmaps/GBK2K-V.bcmap",
  "assets/pdfjs/cmaps/GBKp-EUC-H.bcmap",
  "assets/pdfjs/cmaps/GBKp-EUC-V.bcmap",
  "assets/pdfjs/cmaps/GBT-EUC-H.bcmap",
  "assets/pdfjs/cmaps/GBT-EUC-V.bcmap",
  "assets/pdfjs/cmaps/GBT-H.bcmap",
  "assets/pdfjs/cmaps/GBT-V.bcmap",
  "assets/pdfjs/cmaps/GBTpc-EUC-H.bcmap",
  "assets/pdfjs/cmaps/GBTpc-EUC-V.bcmap",
  "assets/pdfjs/cmaps/GBpc-EUC-H.bcmap",
  "assets/pdfjs/cmaps/GBpc-EUC-V.bcmap",
  "assets/pdfjs/cmaps/H.bcmap",
  "assets/pdfjs/cmaps/HKdla-B5-H.bcmap",
  "assets/pdfjs/cmaps/HKdla-B5-V.bcmap",
  "assets/pdfjs/cmaps/HKdlb-B5-H.bcmap",
  "assets/pdfjs/cmaps/HKdlb-B5-V.bcmap",
  "assets/pdfjs/cmaps/HKgccs-B5-H.bcmap",
  "assets/pdfjs/cmaps/HKgccs-B5-V.bcmap",
  "assets/pdfjs/cmaps/HKm314-B5-H.bcmap",
  "assets/pdfjs/cmaps/HKm314-B5-V.bcmap",
  "assets/pdfjs/cmaps/HKm471-B5-H.bcmap",
  "assets/pdfjs/cmaps/HKm471-B5-V.bcmap",
  "assets/pdfjs/cmaps/HKscs-B5-H.bcmap",
  "assets/pdfjs/cmaps/HKscs-B5-V.bcmap",
  "assets/pdfjs/cmaps/Hankaku.bcmap",
  "assets/pdfjs/cmaps/Hiragana.bcmap",
  "assets/pdfjs/cmaps/KSC-EUC-H.bcmap",
  "assets/pdfjs/cmaps/KSC-EUC-V.bcmap",
  "assets/pdfjs/cmaps/KSC-H.bcmap",
  "assets/pdfjs/cmaps/KSC-Johab-H.bcmap",
  "assets/pdfjs/cmaps/KSC-Johab-V.bcmap",
  "assets/pdfjs/cmaps/KSC-V.bcmap",
  "assets/pdfjs/cmaps/KSCms-UHC-H.bcmap",
  "assets/pdfjs/cmaps/KSCms-UHC-HW-H.bcmap",
  "assets/pdfjs/cmaps/KSCms-UHC-HW-V.bcmap",
  "assets/pdfjs/cmaps/KSCms-UHC-V.bcmap",
  "assets/pdfjs/cmaps/KSCpc-EUC-H.bcmap",
  "assets/pdfjs/cmaps/KSCpc-EUC-V.bcmap",
  "assets/pdfjs/cmaps/Katakana.bcmap",
  "assets/pdfjs/cmaps/NWP-H.bcmap",
  "assets/pdfjs/cmaps/NWP-V.bcmap",
  "assets/pdfjs/cmaps/RKSJ-H.bcmap",
  "assets/pdfjs/cmaps/RKSJ-V.bcmap",
  "assets/pdfjs/cmaps/Roman.bcmap",
  "assets/pdfjs/cmaps/UniCNS-UCS2-H.bcmap",
  "assets/pdfjs/cmaps/UniCNS-UCS2-V.bcmap",
  "assets/pdfjs/cmaps/UniCNS-UTF16-H.bcmap",
  "assets/pdfjs/cmaps/UniCNS-UTF16-V.bcmap",
  "assets/pdfjs/cmaps/UniCNS-UTF32-H.bcmap",
  "assets/pdfjs/cmaps/UniCNS-UTF32-V.bcmap",
  "assets/pdfjs/cmaps/UniCNS-UTF8-H.bcmap",
  "assets/pdfjs/cmaps/UniCNS-UTF8-V.bcmap",
  "assets/pdfjs/cmaps/UniGB-UCS2-H.bcmap",
  "assets/pdfjs/cmaps/UniGB-UCS2-V.bcmap",
  "assets/pdfjs/cmaps/UniGB-UTF16-H.bcmap",
  "assets/pdfjs/cmaps/UniGB-UTF16-V.bcmap",
  "assets/pdfjs/cmaps/UniGB-UTF32-H.bcmap",
  "assets/pdfjs/cmaps/UniGB-UTF32-V.bcmap",
  "assets/pdfjs/cmaps/UniGB-UTF8-H.bcmap",
  "assets/pdfjs/cmaps/UniGB-UTF8-V.bcmap",
  "assets/pdfjs/cmaps/UniJIS-UCS2-H.bcmap",
  "assets/pdfjs/cmaps/UniJIS-UCS2-HW-H.bcmap",
  "assets/pdfjs/cmaps/UniJIS-UCS2-HW-V.bcmap",
  "assets/pdfjs/cmaps/UniJIS-UCS2-V.bcmap",
  "assets/pdfjs/cmaps/UniJIS-UTF16-H.bcmap",
  "assets/pdfjs/cmaps/UniJIS-UTF16-V.bcmap",
  "assets/pdfjs/cmaps/UniJIS-UTF32-H.bcmap",
  "assets/pdfjs/cmaps/UniJIS-UTF32-V.bcmap",
  "assets/pdfjs/cmaps/UniJIS-UTF8-H.bcmap",
  "assets/pdfjs/cmaps/UniJIS-UTF8-V.bcmap",
  "assets/pdfjs/cmaps/UniJIS2004-UTF16-H.bcmap",
  "assets/pdfjs/cmaps/UniJIS2004-UTF16-V.bcmap",
  "assets/pdfjs/cmaps/UniJIS2004-UTF32-H.bcmap",
  "assets/pdfjs/cmaps/UniJIS2004-UTF32-V.bcmap",
  "assets/pdfjs/cmaps/UniJIS2004-UTF8-H.bcmap",
  "assets/pdfjs/cmaps/UniJIS2004-UTF8-V.bcmap",
  "assets/pdfjs/cmaps/UniJISPro-UCS2-HW-V.bcmap",
  "assets/pdfjs/cmaps/UniJISPro-UCS2-V.bcmap",
  "assets/pdfjs/cmaps/UniJISPro-UTF8-V.bcmap",
  "assets/pdfjs/cmaps/UniJISX0213-UTF32-H.bcmap",
  "assets/pdfjs/cmaps/UniJISX0213-UTF32-V.bcmap",
  "assets/pdfjs/cmaps/UniJISX02132004-UTF32-H.bcmap",
  "assets/pdfjs/cmaps/UniJISX02132004-UTF32-V.bcmap",
  "assets/pdfjs/cmaps/UniKS-UCS2-H.bcmap",
  "assets/pdfjs/cmaps/UniKS-UCS2-V.bcmap",
  "assets/pdfjs/cmaps/UniKS-UTF16-H.bcmap",
  "assets/pdfjs/cmaps/UniKS-UTF16-V.bcmap",
  "assets/pdfjs/cmaps/UniKS-UTF32-H.bcmap",
  "assets/pdfjs/cmaps/UniKS-UTF32-V.bcmap",
  "assets/pdfjs/cmaps/UniKS-UTF8-H.bcmap",
  "assets/pdfjs/cmaps/UniKS-UTF8-V.bcmap",
  "assets/pdfjs/cmaps/V.bcmap",
  "assets/pdfjs/cmaps/WP-Symbol.bcmap"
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
  const found = new Set([...known, ...pdfJsAssets]);
  const queue = ['index.html','nefrodrugs/index.html','sw.js'];
  const referenced = new Set(queue);
  const seen = new Set();
  const pattern = /(?:src|href|poster|data-src)\s*=\s*["']([^"'#]+)["']/gi;
  const textAsset = /["']((?:\/?[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+\.(?:m?js|css|html|json|pdf|png|jpe?g|webp|svg|ico|webmanifest|woff2?|ttf|pfb|bcmap)(?:\?[^"']*)?)["']/gi;
  while (queue.length) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    const ext = path.extname(file).toLowerCase();
    if (!['.html','.js','.css','.webmanifest'].includes(ext)) continue;
    const response = await fetch(urlFor(file));
    if (!response.ok) throw new Error('Falha ao ler recurso de origem: ' + file + ' (' + response.status + ')');
    const source = await response.text();
    // Service-worker document lists name bare files and map them into a
    // subdirectory, e.g. ["01.webp", ...].map(file => `./ira/assets/${file}`).
    // Expand those to their real paths instead of treating the bare names
    // as root files (which 404 and fail the whole check).
    for (const match of source.matchAll(/\[([^\]]*)\]\s*\.map\(\s*file\s*=>\s*`\.\/([^`$]*)\$\{file\}[^`]*`\)/gs)) {
      for (const name of match[1].matchAll(/["']([^"']+)["']/g)) {
        const targetPath = match[2] + name[1];
        if (/\.(?:m?js|css|html|json|pdf|png|jpe?g|webp|svg|ico|webmanifest|woff2?|ttf|pfb|bcmap)$/i.test(targetPath)) { found.add(targetPath); referenced.add(targetPath); }
      }
    }
    // Assets the service worker explicitly answers 410 for were removed on
    // purpose; do not try to package them.
    const removed = new Set([...source.matchAll(/url\.pathname\s*===\s*new URL\(["']\.\/([^"']+)["']/g)].map(m => m[1]));
    const candidates = [];
    for (const match of source.matchAll(pattern)) candidates.push({value: match[1], dynamic: false});
    for (const match of source.matchAll(textAsset)) candidates.push({value: match[1], dynamic: true});
    if (file === 'sw.js') {
      for (const match of source.matchAll(/["'](\.\/[^"']+)["']/g)) candidates.push({value: match[1], dynamic: false});
    }
    for (const item of candidates) {
      const candidate = item.value;
      if (/^(?:https?:|data:|mailto:|tel:|#|\/\/)/i.test(candidate)) continue;
      if (item.dynamic && file !== 'sw.js' && !/^(?:downloads|assets)\//i.test(candidate.replace(/^\.\//,'')) && !(file.startsWith('nefrodrugs/') && /\.json(?:[?#]|$)/i.test(candidate))) continue;
      if (!candidate.includes('/') && !known.includes(candidate) && (item.dynamic || !/\.(?:m?js|css|html|json|pdf|png|jpe?g|webp|svg|ico|webmanifest|woff2?|ttf|pfb|bcmap)(?:[?#]|$)/i.test(candidate))) continue;
      const clean = candidate.split(/[?#]/)[0];
      if (!clean) continue;
      const target = new URL(clean, urlFor(file));
      if (target.origin !== new URL(base).origin) continue;
      const targetPath = decodeURIComponent(target.pathname.replace(/^\/+/, ''));
      if (!targetPath || targetPath.split('/').includes('..') || removed.has(targetPath)) continue;
      if (!/\.(?:m?js|css|html|json|pdf|png|jpe?g|webp|svg|ico|webmanifest|woff2?|ttf|pfb|bcmap)$/i.test(targetPath)) continue;
      referenced.add(targetPath);
      found.add(targetPath);
      if (!seen.has(targetPath) && /\.(?:html|js|css|webmanifest)$/i.test(targetPath)) queue.push(targetPath);
    }
  }
  return {files: [...found].sort(), referenced};
}

function offlineBytes(file, bytes) {
  if (file.endsWith('.html')) {
    // The hosting edge adds an online-only script. It has no local resource in the installer.
    const html = bytes.toString('utf8');
    // Some documents (including NefroECG) receive the extra script at EOF.
    const bodyEnd = html.endsWith('</script>') ? html.length : html.lastIndexOf('</body>');
    const scriptStart = html.lastIndexOf('<script>', bodyEnd);
    const lastScript = html.slice(scriptStart, bodyEnd);
    if (bodyEnd >= 0 && scriptStart >= 0 && lastScript.endsWith('</script>') &&
        !lastScript.slice(0, -9).includes('</script>') &&
        lastScript.includes('window.__CF$cv$params') && lastScript.includes('/cdn-cgi/challenge-platform/')) {
      bytes = Buffer.from(html.slice(0, scriptStart) + html.slice(bodyEnd), 'utf8');
    }
  }
  return bytes;
}

async function getSourceFile(file) {
  const url = urlFor(file);
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, {signal: AbortSignal.timeout(90000)});
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      if (attempt === 2) throw new Error('Falha ao baixar ' + file, {cause: error});
      await new Promise(resolve => setTimeout(resolve, (attempt + 1) * 1200));
    }
  }
}

async function prepareApprovedSource(manifest, checkOnly) {
  const metadata = Object.entries(manifest.files).map(([path, sha256]) => ({path, sha256}));
  const siteHash = hash(JSON.stringify(manifest));
  await writeFile('site-etags.json', JSON.stringify(metadata) + '\n');
  await writeFile('site-hash.txt', siteHash + '\n');
  if (checkOnly) return;
  await mapLimit(metadata, 8, async entry => {
    const raw = await getSourceFile(entry.path);
    let bytes = raw;
    if (hash(raw) !== entry.sha256) bytes = offlineBytes(entry.path, raw);
    if (hash(bytes) !== entry.sha256) throw new Error('Conteúdo diferente da versão aprovada: ' + entry.path);
    const target = path.join('dist', entry.path);
    await mkdir(path.dirname(target), {recursive: true});
    await writeFile(target, bytes);
  });
  const farmPath = 'dist/farmacia-popular-elenco.json';
  const farm = JSON.parse(await readFile(farmPath, 'utf8'));
  if (farm.source_sha256 !== manifest.farmaciaPopular.sourceSha256) throw new Error('Elenco Farmácia Popular alterado.');
  farm.last_checked_on = manifest.farmaciaPopular.checkedOn;
  farm.last_check_attempt_on = manifest.farmaciaPopular.checkedOn;
  await writeFile(farmPath, JSON.stringify(farm, null, 2) + '\n');
}

let files = [], siteHash = 'cópia local';
if (!process.argv.includes('--local')) {
const manifest = JSON.parse(await readFile(new URL('windows-source.json', import.meta.url), 'utf8'));
const liveWorker = await getSourceFile('sw.js');
const pinned = hash(liveWorker) === manifest.files['sw.js'];
if (process.argv.includes('--approved') && !pinned) throw new Error('O site mudou desde a versão aprovada.');
if (pinned) {
  files = Object.keys(manifest.files);
  await prepareApprovedSource(manifest, process.argv.includes('--check'));
  siteHash = hash(JSON.stringify(manifest));
  console.log('Versão aprovada ' + manifest.webVersion + ': ' + files.length + ' arquivos, SHA-256 ' + siteHash);
  if (process.argv.includes('--check')) process.exit(0);
} else {
const inventory = await discover();
files = inventory.files;
const results = await mapLimit(files, 8, async file => {
  const response = await fetch(urlFor(file), {method: 'HEAD'});
  if (!response.ok) {
    // Only an old PDF seed that is not referenced by the current site may be absent.
    if ([404, 410].includes(response.status) && known.includes(file) && /^downloads\/.+\.pdf$/i.test(file) && !inventory.referenced.has(file)) {
      console.warn('PDF legado não referenciado, ausente na origem: ' + file);
      return {obsolete: file};
    }
    return {failed: file + ' (' + response.status + ')'};
  }
  return {
    path: file,
    etag: response.headers.get('etag') || '',
    modified: response.headers.get('last-modified') || '',
    size: response.headers.get('content-length') || ''
  };
});
const failures = results.filter(item => item.failed).map(item => item.failed);
if (failures.length) throw new Error('Falha ao verificar recursos:\n' + failures.join('\n'));
const metadata = results.filter(item => !item.obsolete);
files = metadata.map(item => item.path);
const unversioned = metadata.filter(item => !item.etag && !item.modified && !item.size);
await mapLimit(unversioned, 4, async item => {
  const response = await fetch(urlFor(item.path));
  if (!response.ok) throw new Error('Falha ao identificar recurso sem cabeçalho de versão: ' + item.path);
  item.sha256 = hash(Buffer.from(await response.arrayBuffer()));
});
const canonical = JSON.stringify(metadata);
siteHash = hash(canonical);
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
  let bytes = Buffer.from(await response.arrayBuffer());
  bytes = offlineBytes(file, bytes);
  const target = path.join('dist', ...file.split('/'));
  await mkdir(path.dirname(target), {recursive: true});
  await writeFile(target, bytes);
});
}
}
const version = process.env.APP_VERSION || '0.263.0';
// Use the versions of the actual files shipped in this installer.
const worker = await readFile('dist/sw.js', 'utf8');
const webVersion = worker.match(/const CACHE\s*=\s*['"]nefroapp-(v\d+)['"]/)?.[1];
if (!webVersion) throw new Error('Versão web ausente no service worker.');
const revisionsFile = 'dist/module-revisions.js';
const archiveMarker = "const archiveTitle=document.createElement('summary');archiveTitle.textContent='Atualizações recentes';";
const archiveSource = await readFile(revisionsFile, 'utf8');
if (!archiveSource.includes(archiveMarker)) throw new Error('Estrutura do histórico mudou.');
const header = 'Atualizações recentes · Windows ' + version + ' · Web ' + webVersion;
const packagedArchive = archiveSource.replace(/(const archiveTitle=document.createElement\('summary'\);archiveTitle.textContent='Atualizações recentes';)(?:archiveTitle.textContent="[^"]+";)?/,
  archiveMarker + 'archiveTitle.textContent=' + JSON.stringify(header) + ';');
await writeFile(revisionsFile, packagedArchive);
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
    win: {icon: 'dist/nefroapp-symbol.png', artifactName: 'NefroAPP.Mearim.Setup.${version}.${ext}', target: [{target: 'nsis', arch: ['x64']}]},
    nsis: {oneClick: false, perMachine: false, allowToChangeInstallationDirectory: true,
      createDesktopShortcut: true, createStartMenuShortcut: true, shortcutName: 'NefroAPP Mearim'}
  }
};
await writeFile('package.json', JSON.stringify(packageData, null, 2) + '\n');
const main = String.raw`'use strict';

const { app, BrowserWindow, shell, dialog, ipcMain } = require('electron');
const { autoUpdater } = require('electron-updater');
const fs = require('node:fs');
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

function normalizeLocalUrl(value) {
  if (!isLocalAppFile(value)) return value;
  try {
    const targetPath = path.resolve(fileURLToPath(value));
    if (!fs.statSync(targetPath).isDirectory()) return value;
    const indexPath = path.join(targetPath, 'index.html');
    const indexUrl = pathToFileURL(indexPath).href;
    return fs.existsSync(indexPath) && isLocalAppFile(indexUrl) ? indexUrl : value;
  } catch {
    return value;
  }
}

function openExternal(value) {
  if (/^(https?:|mailto:|tel:)/i.test(value)) void shell.openExternal(value);
}

function createWindow(url = startUrl) {
  url = normalizeLocalUrl(url);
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
    if (isLocalAppFile(target)) {
      const normalized = normalizeLocalUrl(target);
      if (normalized !== target) {
        event.preventDefault();
        void window.loadURL(normalized);
      }
      return;
    }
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

  const logPath = path.join(app.getPath('userData'), 'updater.log');
  const formatLogPart = value => {
    if (value instanceof Error) return value.stack || value.message;
    if (typeof value === 'string') return value;
    try { return JSON.stringify(value); } catch { return String(value); }
  };
  const logUpdate = (level, ...values) => {
    try {
      fs.mkdirSync(path.dirname(logPath), {recursive: true});
      fs.appendFileSync(logPath, new Date().toISOString() + ' [' + level + '] ' + values.map(formatLogPart).join(' ') + '\n');
    } catch {}
  };
  autoUpdater.logger = {
    info: (...values) => logUpdate('INFO', ...values),
    warn: (...values) => logUpdate('WARN', ...values),
    error: (...values) => logUpdate('ERROR', ...values),
    debug: (...values) => logUpdate('DEBUG', ...values)
  };

  const showUpdateMessage = options => {
    try {
      if (mainWindow && !mainWindow.isDestroyed()) return dialog.showMessageBox(mainWindow, options);
      return dialog.showMessageBox(options);
    } catch (error) {
      logUpdate('ERROR', 'Could not show update dialog', error);
      return Promise.resolve({response: 0});
    }
  };
  const describeError = error => {
    const message = error && error.message ? error.message : String(error || 'Erro sem detalhes');
    const code = error && error.code ? ' (' + error.code + ')' : '';
    return message + code;
  };

  logUpdate('INFO', 'Update system started; app version=' + app.getVersion());

  let updatePromptPromise = null;
  let updateInstallStarted = false;
  let updateCheckPromise = null;
  let lastUpdateCheckAt = 0;
  let lastUpdateCheckResult = null;
  let lastUpdateCheckError = null;
  let lastLoggedProgressStep = -1;

  let currentProgress = null;
  function showProgress(value) {
    currentProgress = value;
    if (!mainWindow || mainWindow.isDestroyed()) return;
    mainWindow.setProgressBar(value === null ? -1 : value / 100);
    mainWindow.webContents.send('nefroapp:progress', value);
  }
  ipcMain.handle('nefroapp:progress-state', () => currentProgress);

  const askToUpdate = info => {
    if (!mainWindow || mainWindow.isDestroyed()) return Promise.resolve(false);
    if (updatePromptPromise) return updatePromptPromise;
    updatePromptPromise = (async () => {
      const answer = await showUpdateMessage({
        type: 'question',
        title: 'Atualização do NefroAPP',
        message: 'Deseja atualizar o NefroAPP para a versão ' + info.version + '?',
        detail: 'Se escolher atualizar, o download começará agora. Ao concluir, o aplicativo pedirá confirmação para instalar e reiniciar.',
        buttons: ['Sim, atualizar', 'Agora não'],
        defaultId: 0,
        cancelId: 1
      });
      if (answer.response !== 0) {
        logUpdate('INFO', 'User postponed update ' + info.version);
        return false;
      }
      try {
        logUpdate('INFO', 'User accepted update ' + info.version);
        lastLoggedProgressStep = -1;
        showProgress(0);
        await autoUpdater.downloadUpdate();
        return true;
      } catch (error) {
        logUpdate('ERROR', 'Update download failed', error);
        showProgress(null);
        await showUpdateMessage({
          type: 'error',
          title: 'Falha ao baixar atualização',
          message: 'A versão ' + info.version + ' não foi baixada.',
          detail: describeError(error) + '\n\nConfira a conexão com a internet e tente novamente. O NefroAPP continua disponível na versão atual.',
          buttons: ['OK'],
          defaultId: 0
        });
        return false;
      }
    })().finally(() => { updatePromptPromise = null; });
    return updatePromptPromise;
  };

  autoUpdater.on('checking-for-update', () => logUpdate('INFO', 'Checking for updates'));
  autoUpdater.on('update-available', info => {
    logUpdate('INFO', 'Update available: ' + info.version);
    void askToUpdate(info);
  });
  autoUpdater.on('update-not-available', info => {
    logUpdate('INFO', 'No update available; latest version=' + (info && info.version));
  });
  autoUpdater.on('download-progress', progress => {
    const percent = Math.max(0, Math.min(100, Number(progress.percent) || 0));
    showProgress(percent);
    const step = Math.floor(percent / 10);
    if (step > lastLoggedProgressStep) {
      lastLoggedProgressStep = step;
      logUpdate('INFO', 'Download progress ' + percent.toFixed(1) + '%');
    }
  });
  autoUpdater.on('update-downloaded', info => {
    if (updateInstallStarted) return;
    logUpdate('INFO', 'Update downloaded: ' + (info && info.version));
    showProgress(null);
    void (async () => {
      const answer = await showUpdateMessage({
        type: 'info',
        title: 'Atualização pronta para instalar',
        message: 'A versão ' + (info && info.version ? info.version : 'nova') + ' foi baixada.',
        detail: 'Clique em “Instalar e reiniciar”. Se o Windows solicitar autorização para alterar arquivos do sistema, escolha “Sim”.',
        buttons: ['Instalar e reiniciar', 'Mais tarde'],
        defaultId: 0,
        cancelId: 1
      });
      if (answer.response !== 0) {
        logUpdate('INFO', 'User postponed installation');
        return;
      }
      updateInstallStarted = true;
      try {
        logUpdate('INFO', 'Starting update installer');
        autoUpdater.quitAndInstall(false, true);
      } catch (error) {
        updateInstallStarted = false;
        logUpdate('ERROR', 'Could not start update installer', error);
        await showUpdateMessage({
          type: 'error',
          title: 'Falha ao iniciar instalação',
          message: 'O download terminou, mas o instalador não iniciou.',
          detail: describeError(error) + '\n\nFeche o NefroAPP e tente “Checar atualização” novamente.',
          buttons: ['OK'],
          defaultId: 0
        });
      }
    })();
  });
  autoUpdater.on('error', error => {
    logUpdate('ERROR', 'Updater event error', error);
    if (updateInstallStarted) {
      updateInstallStarted = false;
      void showUpdateMessage({
        type: 'error',
        title: 'Falha ao instalar atualização',
        message: 'O instalador não concluiu a atualização.',
        detail: describeError(error) + '\n\nO NefroAPP continuará na versão atual.',
        buttons: ['OK'],
        defaultId: 0
      });
    }
  });

  const check = force => {
    if (updateCheckPromise) return updateCheckPromise;
    if (!force && lastUpdateCheckAt && Date.now() - lastUpdateCheckAt < 30000) {
      return Promise.resolve(lastUpdateCheckResult);
    }
    lastUpdateCheckAt = Date.now();
    lastUpdateCheckError = null;
    updateCheckPromise = autoUpdater.checkForUpdates()
      .then(result => {
        lastUpdateCheckResult = result;
        logUpdate('INFO', 'Check completed; available=' + Boolean(result && result.isUpdateAvailable));
        return result;
      })
      .catch(error => {
        lastUpdateCheckError = error;
        lastUpdateCheckResult = null;
        logUpdate('ERROR', 'Update check failed', error);
        return null;
      })
      .finally(() => { updateCheckPromise = null; });
    return updateCheckPromise;
  };

  ipcMain.handle('nefroapp:check-updates', async () => {
    logUpdate('INFO', 'Manual update check requested');
    const result = await check(true);
    if (!result) {
      const detail = lastUpdateCheckError
        ? describeError(lastUpdateCheckError)
        : 'Não foi possível obter uma resposta do serviço de atualização.';
      await showUpdateMessage({
        type: 'warning',
        title: 'Não foi possível verificar',
        message: 'O NefroAPP não conseguiu consultar a atualização agora.',
        detail: detail + '\n\nConfira a conexão com a internet e tente novamente.',
        buttons: ['OK'],
        defaultId: 0
      });
      return {status: 'error', message: detail};
    }
    if (result.isUpdateAvailable) {
      void askToUpdate(result.updateInfo);
      return {status: 'available', version: result.updateInfo && result.updateInfo.version};
    }
    await showUpdateMessage({
      type: 'info',
      title: 'NefroAPP atualizado',
      message: 'Você já está usando a versão mais recente (' + app.getVersion() + ').',
      buttons: ['OK'],
      defaultId: 0
    });
    return {status: 'current', version: app.getVersion()};
  });

  ipcMain.on('nefroapp:network-online', () => {
    logUpdate('INFO', 'Network reported online');
    lastUpdateCheckAt = 0;
    lastUpdateCheckResult = null;
    void check(false);
  });
  setTimeout(() => { lastUpdateCheckAt = 0; void check(false); }, 7000);
  setInterval(() => {
    lastUpdateCheckAt = 0;
    lastUpdateCheckResult = null;
    void check(false);
  }, 12 * 60 * 60 * 1000).unref();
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

window.addEventListener('DOMContentLoaded', () => {
  const panel = document.createElement('aside');
  panel.setAttribute('role', 'status');
  panel.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#123e5a;color:white;padding:12px 16px;border-radius:8px;font:16px system-ui';
  const label = document.createElement('span');
  const bar = document.createElement('progress');
  bar.max = 100;
  bar.setAttribute('aria-label', 'Download da atualização');
  bar.style.cssText = 'display:block;width:100%;margin-top:6px';
  panel.append(label, bar);
  function render(value) {
    if (value == null) { panel.remove(); return; }
    bar.value = value;
    label.textContent = 'Baixando atualização · ' + Math.floor(value) + '%';
    if (!panel.isConnected) document.body.append(panel);
  }
  let received = false;
  ipcRenderer.on('nefroapp:progress', (_, value) => { received = true; render(value); });
  ipcRenderer.invoke('nefroapp:progress-state').then(value => { if (!received) render(value); }).catch(() => {});
  window.addEventListener('beforeprint', () => { panel.hidden = true; });
  window.addEventListener('afterprint', () => { panel.hidden = false; });
});

if (typeof window !== 'undefined') {
  const notifyOnline = () => ipcRenderer.send('nefroapp:network-online');
  window.addEventListener('online', notifyOnline);
  if (typeof navigator !== 'undefined' && navigator.onLine) notifyOnline();
}
`;
await writeFile('preload.cjs', preload);

// The reader receives link.pathname from the cards and forms. Map only PDFs
// actually shipped with this app, including the nested NEFROCARDS directory.
const readerPath = path.join('dist', 'pdf-reader.js');
const hostedReader = await readFile(readerPath, 'utf8');
const readerEol = hostedReader.includes('\r\n') ? '\r\n' : '\n';
const bundledPdfs = (await readdir('dist/downloads', {recursive: true, withFileTypes: true}))
  .filter(entry => entry.isFile() && /\.pdf$/i.test(entry.name))
  .map(entry => path.relative('dist', path.join(entry.parentPath, entry.name)).split(path.sep).join('/'))
  .sort();
if (!bundledPdfs.length) throw new Error('Nenhum PDF encontrado para o leitor local.');
const sourceValidation = /^  file = new URL\(params\.get\('file'\) \|\| '', location\.origin\);\r?\n  if \(file\.origin !== location\.origin \|\| !file\.pathname\.startsWith\('\/downloads\/'\).*throw new Error\('Arquivo inválido'\);$/m;
const localValidation = [
  '  // NefroAPP Windows: use the canonical local URL from the installed inventory.',
  '  const bundledPdfs = ' + JSON.stringify(bundledPdfs) + ';',
  "  const requested = params.get('file');",
  "  for (const path of bundledPdfs) {",
  "    const local = new URL('./' + path.split('/').map(encodeURIComponent).join('/'), location.href);",
  "    if ([local.pathname, decodeURIComponent(local.pathname), local.href, path, './' + path, '/' + path, '/' + encodeURI(path)].includes(requested)) {",
  '      file = local;',
  '      break;',
  '    }',
  '  }',
  "  if (!file) {",
  "    original.style.display = download.style.display = 'none';",
  "    throw new Error('Arquivo inválido');",
  "  }"
].join(readerEol);
const originalLink = 'original.href = file.href;';
const embeddedLink = originalLink + " if (window.parent !== window) original.target = '_self';";
let packagedReader = hostedReader;
if (sourceValidation.test(hostedReader)) {
  packagedReader = hostedReader.replace(sourceValidation, () => localValidation);
}
if (!packagedReader.includes(localValidation) || !packagedReader.includes(originalLink)) {
  throw new Error('Verifique a compatibilidade do leitor de PDFs com o diretório offline do Windows.');
}
if (!packagedReader.includes(embeddedLink)) packagedReader = packagedReader.replace(originalLink, embeddedLink);
if (packagedReader !== hostedReader) await writeFile(readerPath, packagedReader);
console.log('Conteúdo offline montado: ' + files.length + ' arquivos; versão ' + version + '; SHA-256 ' + siteHash);
