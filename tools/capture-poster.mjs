import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

const product = process.argv[2] || 'nido';
const base = (process.argv[3] || 'http://localhost:5173').replace(/\/$/, '');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9333;
const OUT = 'public/posters';
const FORMATS = [
  { name: 'largo', w: 1920, h: 1080, dpr: 1, widths: [1280, 1920] },
  { name: 'retrato', w: 390, h: 844, dpr: 2, widths: [780] },
];

const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'poster-chrome-'));
const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profileDir}`,
  '--window-size=1920,1080', '--hide-scrollbars', '--force-device-scale-factor=1',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-first-run', '--no-default-browser-check',
], { stdio: 'ignore' });

const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws;
try {
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200);
    try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find(t => t.type === 'page'); } catch {}
  }
  if (!target) throw new Error('Chrome não abriu a porta de depuração');

  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); pending.get(m.id)?.(m); pending.delete(m.id); };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const n = ++id; pending.set(n, m => (m.error ? rej(new Error(`${method}: ${m.error.message}`)) : res(m.result)));
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  const evaluate = async expr => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result.value;

  for (const f of FORMATS) {
    await send('Emulation.setDeviceMetricsOverride', { width: f.w, height: f.h, deviceScaleFactor: f.dpr, mobile: false });
    await send('Page.navigate', { url: `${base}/${product}.html?q=high&lang=pt&f=${f.name}` });
    let state = '';
    for (let i = 0; i < 150 && state !== 'ready' && state !== 'fallback'; i++) {
      await sleep(200);
      state = await evaluate(`document.querySelector('[data-product-story]')?.dataset.state || ''`).catch(() => '');
    }
    if (state !== 'ready') throw new Error(`3D não ficou pronto (estado: ${state || 'desconhecido'})`);
    await evaluate(`(() => { const s = document.createElement('style'); s.textContent = 'body * { visibility: hidden !important; } .product-story canvas { visibility: visible !important; }'; document.head.append(s); scrollTo(0, 0); })()`);
    await sleep(4500);
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    for (const w of f.widths) {
      const img = sharp(Buffer.from(data, 'base64')).resize(w), out = path.join(OUT, `${product}-estudio-${f.name}-${w}`);
      await img.clone().avif({ quality: 60, effort: 6 }).toFile(out + '.avif');
      await img.clone().webp({ quality: 84 }).toFile(out + '.webp');
      console.log(`${out}: ${(fs.statSync(out + '.avif').size / 1024).toFixed(1)} KB avif · ${(fs.statSync(out + '.webp').size / 1024).toFixed(1)} KB webp`);
    }
  }
} catch (err) {
  console.error(`${product}: ${err.message}`);
  process.exitCode = 1;
} finally {
  ws?.close();
  const exited = new Promise(r => chrome.once('exit', r));
  chrome.kill();
  await Promise.race([exited, sleep(3000)]);
  fs.rmSync(profileDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
