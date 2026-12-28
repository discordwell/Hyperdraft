// A real page at one of the sizes people play at, on a line with a delay. Heavy: run what uses it through heavy.sh.
//   const { page, shot, problems, close } = await open({ size: 'desk', delay: 60, dir: './shots' })
//   await page.goto('http://127.0.0.1:8400/draft/cats'); await shot('front')     -> ./shots/front.png
//   problems(): errors in the page, requests that failed, and whatever sticks out of the window right now
// `playwright` has to lie where node finds it from PLAYWRIGHT_FROM (default: the folder you are in). SLOW=8: a page on a crowded machine.
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const { chromium } = createRequire(join(process.env.PLAYWRIGHT_FROM ?? process.cwd(), 'x.js'))('playwright')
export const SIZES = { seat: { width: 1500, height: 811 }, desk: { width: 1728, height: 934 }, laptop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 }, side: { width: 844, height: 390 } }

export async function open({ size = 'desk', delay = 60, dir = './shots' } = {}) {
  const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
  const touch = size === 'phone' || size === 'side'
  const context = await browser.newContext({ viewport: SIZES[size], hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 })
  const page = await context.newPage(), line = await context.newCDPSession(page)
  if (process.env.SLOW) await line.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.SLOW) })
  // A line with a delay and no route that waits: a route switches the browser's cache off, and every card that is lifted is a blank sheet for a moment.
  await line.send('Network.enable')
  await line.send('Network.emulateNetworkConditions', { offline: false, latency: delay, downloadThroughput: -1, uploadThroughput: -1 })
  const wrong = []
  page.on('console', (m) => m.type() === 'error' && wrong.push(`console: ${m.text().slice(0, 300)}`))
  page.on('pageerror', (e) => wrong.push(`page error: ${String(e).slice(0, 300)}`))
  page.on('response', (r) => r.status() >= 400 && wrong.push(`${r.status()} ${r.url()}`))
  mkdirSync(dir, { recursive: true })
  const shot = async (name) => { const path = `${dir}/${name}.png`; await page.screenshot({ path }); return path }
  const problems = async () => {
    const out = await page.evaluate(({ width, height }) => {
      const list = [], root = document.documentElement, first = (e) => String(e.className).split(' ')[0]
      for (const e of document.querySelectorAll('.t-table, .t-table *'))
        if ((e.scrollLeft || e.scrollTop) && /hidden/.test(getComputedStyle(e).overflow)) list.push(`the board has slid: .${first(e)} by ${Math.round(e.scrollLeft)}, ${Math.round(e.scrollTop)}`)
      if (root.scrollWidth > width + 1) list.push(`the page is ${root.scrollWidth} wide in ${width}`)
      if (root.scrollHeight > height + 1) list.push(`the page is ${root.scrollHeight} high in ${height}`)
      for (const b of document.querySelectorAll('button, [role=button], a')) {
        const r = b.getBoundingClientRect()
        if (!r.width || getComputedStyle(b).visibility === 'hidden' || (r.right <= width + 1 && r.left >= -1)) continue
        const name = b.textContent.trim().slice(0, 40) || (b.getAttribute('aria-label') ?? b.dataset.thing ?? '')
        list.push(`off the side: ${name} .${first(b)} ${Math.round(r.left)}..${Math.round(r.right)}`)
      }
      return list
    }, SIZES[size]).catch(() => []) // on its way to another page
    return [...wrong.splice(0), ...out]
  }
  return { browser, context, page, touch, shot, problems, close: () => browser.close() }
}
