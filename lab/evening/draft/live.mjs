import { open } from '~/tools/browse.mjs';
import { createInterface } from 'node:readline'; import { readFileSync } from 'node:fs';
const o = await open({ size: 'desk', delay: 60 }); const { page, problems } = o;
const w = (ms) => page.waitForTimeout(ms);
const shot = async (n) => { const p = await o.shot(n); console.log('@@SHOT ' + n + ' ' + readFileSync(p).toString('base64')); };
const text = async () => console.log(await page.evaluate(() => document.body.innerText));
const els = async (s = 'button,a,[role=button]') => console.log(await page.evaluate((s) => [...document.querySelectorAll(s)].filter(b=>b.getBoundingClientRect().width).map(b => { const r = b.getBoundingClientRect(); return `${b.className} | ${(b.getAttribute('aria-label')||'')} | ${b.textContent.trim().slice(0, 60)} @${Math.round(r.x+r.width/2)},${Math.round(r.y+r.height/2)}`; }).join('\n'), s));
const S = globalThis; console.log('@@READY');
const AF = Object.getPrototypeOf(async function () {}).constructor;
for await (const line of createInterface({ input: process.stdin })) {
  if (line === 'QUIT') break; const [id, b] = line.split(' ');
  try { await Promise.race([new AF('page','w','shot','text','els','problems','S','log', Buffer.from(b,'base64').toString())(page,w,shot,text,els,problems,S,console.log), new Promise((_,n)=>setTimeout(()=>n(new Error('60s')),90000))]); } catch (e) { console.log('ERR ' + String(e).slice(0, 600)); }
  console.log('@@DONE ' + id);
}
await o.close();
