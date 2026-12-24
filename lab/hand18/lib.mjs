import { chromium } from 'playwright'; import { mkdirSync } from 'node:fs'
export const B = 'http://127.0.0.1:5191', D = '~/lab/hand18/shots'
export const wait = (ms) => new Promise((r) => setTimeout(r, ms))
export async function open(size, { lesson = false, pace = 'fast' } = {}) {
  const touch = size !== 'desk', [W, H] = touch ? [390, 844] : [1728, 934]
  const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
  const context = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 })
  if (!lesson) await context.addInitScript((PACE) => { try { localStorage.setItem('hyperdraft:table:intro', '["pokemon"]'); localStorage.setItem('hyperdraft:table:lesson', '{"pokemon":null}'); localStorage.setItem('hyperdraft:table:pace', PACE) } catch {} }, JSON.stringify(pace))
  const page = await context.newPage(), cdp = await context.newCDPSession(page), wrong = []
  page.on('pageerror', (e) => wrong.push(String(e).slice(0, 300)))
  const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts })
  const fdown = (x, y) => T('touchStart', [{ x, y, radiusX: 11, radiusY: 11 }]), fup = () => T('touchEnd', [])
  const tap = async (x, y) => { if (touch) { await fdown(x, y); await wait(60); await fup() } else await page.mouse.click(x, y) }
  const mid = async (sel, n = 0) => { const r = await page.locator(sel).filter({ visible: true }).nth(n).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2] }
  const press = async (sel, n = 0) => tap(...await mid(sel, n))
  const shot = async (name, clip) => { mkdirSync(D, { recursive: true }); await page.screenshot({ path: `${D}/${size}-${name}.png`, ...(clip ? { clip: { x: clip[0], y: clip[1], width: clip[2], height: clip[3] } } : {}) }) }
  const api = (path, body) => page.evaluate(async ([p, b]) => (await fetch(p, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : {})).json(), [path, body])
  const start = async (seed, more = {}) => { await page.goto(`${B}/draft/pokemon`); const id = (await api('/api/table', { game: 'pokemon', level: 'regular', seed, ...more })).id; await page.goto(`${B}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 30000 }); await wait(1500); return id }
  return { browser, page, cdp, touch, W, H, tap, mid, press, fdown, fup, shot, api, start, wrong, close: () => browser.close() }
}
