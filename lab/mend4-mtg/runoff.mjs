import { run as base } from './run.mjs'
export async function run(o) {
  await o.page.evaluate(() => { window.__off = []; const look = () => { for (const b of document.querySelectorAll('button, [role=button], a, .t-thing')) { const r = b.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1)) window.__off.push([Math.round(performance.now()), b.className, b.textContent.slice(0, 20), Math.round(r.left), Math.round(r.width), b.closest('.t-moving') ? 'moving' : '', (b.getAttribute('style') ?? '').slice(0, 200)]) } requestAnimationFrame(look) }; look() })
  await base(o); const l = await o.page.evaluate(() => window.__off); console.log(l.length); for (const x of l.slice(0, 6).concat(l.slice(-4))) console.log(JSON.stringify(x))
}
