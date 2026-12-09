import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const PORT = 9333;
const BASE = "https://jconstruct-bath.atlastactics.com";
const PAGES = ['/', '/services', '/galerie', '/avis', '/contact'];

const chrome = spawn('google-chrome', ['--headless', '--disable-gpu', '--no-sandbox', `--remote-debugging-port=${PORT}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getWsUrl() {
  for (let i = 0; i < 30; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const tabs = await r.json();
      if (tabs.length) return tabs[0].webSocketDebuggerUrl;
    } catch {}
    await sleep(500);
  }
  throw new Error('chrome not up');
}

let id = 0;
const pending = new Map();
let ws;
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const mid = ++id;
    pending.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
}
async function evl(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error('page JS error: ' + JSON.stringify(r.exceptionDetails).slice(0, 300));
  return r.result.value;
}
function waitNav() {
  return new Promise(res => {
    const h = msg => {
      const m = JSON.parse(msg.data);
      if (m.method === 'Page.loadEventFired') { ws.removeEventListener('message', h); res(); }
    };
    ws.addEventListener('message', h);
  });
}

const wsUrl = await getWsUrl();
ws = new WebSocket(wsUrl);
await new Promise(r => ws.onopen = r);
ws.onmessage = msg => {
  const m = JSON.parse(msg.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id).resolve(m.result); pending.delete(m.id); }
};
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });

const results = [];
let shotTaken = false;
for (const p of PAGES) {
  const nav = waitNav();
  await send('Page.navigate', { url: BASE + p });
  await nav;
  await sleep(600);
  const open = await evl(`(()=>{const b=document.querySelector('.menu-btn');if(!b)return 'NO-BUTTON';b.click();const open=document.documentElement.classList.contains('nav-open');const links=document.querySelector('.links');const cs=getComputedStyle(links);const r=links.getBoundingClientRect();return JSON.stringify({open,display:cs.display,vis:cs.visibility,h:Math.round(r.height),aria:b.getAttribute('aria-expanded')})})()`);
  if (p === '/contact' && !shotTaken) {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync('/tmp/djd-mob-menu.png', Buffer.from(shot.data, 'base64'));
    shotTaken = true;
  }
  // tap the services link inside the open menu, expect navigation
  await evl(`(()=>{const a=[...document.querySelectorAll('.links a')].find(x=>x.getAttribute('href')==='services.html');a.click();return 1})()`);
  await sleep(900);
  const loc = await evl('location.pathname');
  results.push({ page: p, menu: JSON.parse(open), tapNav: loc });
}
console.log(JSON.stringify(results, null, 1));
chrome.kill();
process.exit(0);
