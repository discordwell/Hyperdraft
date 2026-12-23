#!/usr/bin/env node
// Films a move of a toy of ../grid, picture by picture. The page's clock is held and stepped, so a slow machine films the same move as a fast one, and only the pictures that are kept are drawn.
//   node _bench/film.mjs <toy> <folder> --keys end,wheel:1,end [--state position.json] [--from 0] [--to 6] [--every 0.5]
//   toy      a folder of ../grid with an index.html, with what its address can open: fullside, 'sixsides?ship=dam#fight'. #fight leaves out the lesson. A path of another built page serves too
//   --keys   orders as the toy's `legal` names them, one after another; the last one is filmed, and time counts from it. Without it, or with a wrong one, the keys that can be given are listed
//   --state  a JSON file with what is different from the fight's own beginning. `board` in a toy's lessons.mjs makes such positions
//   --crop x,y,w,h    a part of the page        --size 1600x900    --dpr 1    --phone    a finger and a phone's page, 844x390    --still    reduced motion
//   --name move       the pictures are <folder>/<name>-<seconds>.png        --sheet 4   and one <name>.jpg of them all, so many in a row (needs ImageMagick)
//   --with script.mjs instead of a film: its default export is called with { page, shot(file, crop), args }, and STEP(seconds) goes on in the page. args are what stands behind --
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs'
import http from 'node:http'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url)), cut = process.argv.indexOf('--', 2), argv = process.argv.slice(2, cut < 0 ? undefined : cut), args = cut < 0 ? [] : process.argv.slice(cut + 1)
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i < 0 ? d : argv[i + 1] }, on = (n) => argv.includes(`--${n}`)
const [what, folder] = argv; if (!what || !folder || folder.startsWith('--')) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('// ')).map((l) => l.slice(3)).join('\n')); process.exit(1) }
const [, toy, rest] = /^([^?#]*)(.*)$/.exec(what), file = [join(here, '../grid', toy, 'index.html'), resolve(toy)].find((f) => existsSync(f) && f.endsWith('.html')); if (!file) throw new Error(`no page for ${toy}: node grid/board/build.mjs grid/${toy} writes it`)
const phone = on('phone'), [w, h] = flag('size', phone ? '844x390' : '1600x900').split('x').map(Number), out = resolve(folder), box = flag('crop')?.split(',').map(Number); mkdirSync(out, { recursive: true })

const root = join(homedir(), '.cache/ms-playwright'), exe = (existsSync(root) ? readdirSync(root) : []).filter((d) => d.startsWith('chromium_headless_shell-')).sort().reverse().flatMap((d) => readdirSync(join(root, d)).map((e) => join(root, d, e, 'chrome-headless-shell'))).find(existsSync) ?? ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync)
const { chromium } = createRequire(join(here, '../../../packages/shell/package.json'))('@playwright/test')
const server = http.createServer((q, s) => { s.setHeader('content-type', 'text/html'); s.end(readFileSync(file)) }); await new Promise((r) => server.listen(0, '127.0.0.1', r))
const browser = await chromium.launch({ executablePath: exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
try {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +flag('dpr', phone ? 2 : 1), ...(phone ? { hasTouch: true, isMobile: true } : {}), ...(on('still') ? { reducedMotion: 'reduce' } : {}) }), page = await ctx.newPage(); page.setDefaultTimeout(600000)
  page.on('pageerror', (e) => console.log('PAGE ERROR', String(e).slice(0, 600))); page.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text().slice(0, 900)))
  await page.addInitScript(() => {
    let queue = [], quiet = false; window.requestAnimationFrame = (f) => queue.push(f); window.cancelAnimationFrame = () => {}; window.NOW = 1000
    /** goes on by s seconds, a picture every so many milliseconds, and draws only the last one */
    window.STEP = async (s, every = 40) => { const end = window.NOW + s * 1000; while (window.NOW < end - 1) { window.NOW = Math.min(end, window.NOW + every); quiet = window.NOW < end - 1; const q = queue; queue = []; for (const f of q) f(window.NOW); for (let i = 0; i < 6; i++) await 0 } quiet = false }
    window.HOLD = () => { const gl = document.querySelector('canvas').getContext('webgl2'), bind = gl.bindFramebuffer.bind(gl); let into = null; gl.bindFramebuffer = (t, f) => { if (t !== gl.READ_FRAMEBUFFER) into = f; bind(t, f) }; for (const k of ['clear', 'drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) { const draw = gl[k].bind(gl); gl[k] = (...a) => { if (!quiet || into) draw(...a) } } } // what is painted aside, shadows and the sky, is painted always
  })
  await page.goto(`http://127.0.0.1:${server.address().port}/${rest}`); await page.waitForFunction(() => window.table, null, { polling: 200 }); await page.evaluate(() => { HOLD(); return STEP(0.05) })
  const shot = (f, crop = box) => page.screenshot({ path: resolve(out, f), ...(crop ? { clip: { x: crop[0], y: crop[1], width: crop[2], height: crop[3] } } : {}) })
  if (flag('with')) await (await import(pathToFileURL(resolve(flag('with'))).href)).default({ page, shot, args })
  else {
    const state = flag('state') ? JSON.parse(readFileSync(flag('state'), 'utf8')) : null, keys = flag('keys', '').split(',').filter(Boolean)
    const wrong = await page.evaluate(async ([state, keys]) => { if (state) table.begin({ ...table.state, ...state }); await STEP(3, 100); for (const [i, k] of keys.entries()) { if (!table.keys().includes(k)) return `${k} cannot be given. What can: ${table.keys().join(' ')}`; void table.press(k); if (i < keys.length - 1) await STEP(k === 'end' ? 14 : 1.5, 100) } return keys.length ? '' : table.keys().join(' ') }, [state, keys]); if (wrong) throw new Error(wrong)
    const name = flag('name', keys.at(-1).replace(/\W+/g, '-')), files = []; let at = 0
    for (let s = +flag('from', 0); s <= +flag('to', 6) + 1e-6; s += +flag('every', 0.5)) { await page.evaluate((d) => STEP(d), s - at); at = s; files.push(`${name}-${s.toFixed(2).padStart(5, '0')}.png`); await shot(files.at(-1)) }
    console.log(files.length, 'pictures in', folder)
    if (flag('sheet')) { const wide = Math.floor(1580 / flag('sheet')) - 6; execFileSync('montage', [...files.flatMap((f) => ['-label', f.slice(name.length + 1, -4), join(out, f)]), '-tile', `${flag('sheet')}x`, '-geometry', `${wide}x+3+3`, '-background', '#101018', '-fill', 'white', '-pointsize', '15', join(out, `${name}.jpg`)]) }
  }
} catch (e) { console.log(String(e.message ?? e).split('\n')[0]); process.exitCode = 1 } finally { await browser.close(); server.close() }
