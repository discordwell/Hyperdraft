import os
s=open(os.path.expanduser('~/tools/play.mjs')).read()
def one(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:80],s.count(a)); s=s.replace(a,b,n)
one("import { open } from './browse.mjs'","import { open } from '~/tools/browse.mjs'\nimport { readFileSync } from 'node:fs'")
one("import { film, listenIn } from './film.mjs'","import { film, listenIn } from '~/tools/film.mjs'")
one("count = '60', seed = '7', deck, foe]","mode = 'right', tag = '']")
a=s.index("await page.goto(`${base}/draft/${game}`)"); b=s.index("page.on('requestfinished'")
s=s[:a]+'''const count = 40, seed = 0, deck = undefined, foe = undefined
const lesson = JSON.parse(readFileSync(process.env.LESSON ?? `~/wt/evening-frame/frontend/src/table/games/${game}/lesson.json`, 'utf8'))
await page.goto(`${base}/draft/${game}`); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 30000 }); await wait(900); await shot(`lesson-${game}-${size}-${mode}-door`)
if (process.env.LEVEL) await page.locator('.t-level .t-button', { hasText: process.env.LEVEL === 'hard' ? 'Hard' : 'Regular' }).first().click()
await page.locator(mode === 'again' ? '.t-learn' : '.t-start').click(); await page.waitForURL('**/play/*', { timeout: 30000 }); const id = page.url().split('/').pop()
await page.waitForSelector('.t-play', { timeout: 20000 }); await wait(600)
'''+s[b:]
one("await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 })","")
a=s.index("let n = 0, s = null, kinds"); b=s.index("  const name = `play-${game}")
s=s[:a]+'''let n = 0, s = null, kinds = new Set()
const names = async () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}`)).json(); return p }, id)
const listed = (x) => (Array.isArray(x) ? x : [x])
const isIt = (what, i, b) => i !== null && (/^(you|foe)\\./.test(what) ? [what.split('.').reduce((at, k) => at?.[k], b)].flat().includes(i) : b.cards[i]?.name === what)
const meets = (a, m, b) => !(a.kind && !listed(a.kind).includes(m.kind)) && !(a.card && !listed(a.card).some((c) => isIt(c, m.source, b))) && (!a.at || listed(a.at).some((at) => m.targets.some((t) => isIt(at, t, b)) || (m.placement !== null && (m.placement === at || (at.endsWith('*') && m.placement.startsWith(at.slice(0, -1))) || isIt(at, m.placement.replace(/^[^_/:]*[_/:]/, ''), b)))))
const slip = () => page.evaluate(() => { const e = document.querySelector('.t-lesson'); return e && { say: e.querySelector('p').textContent, done: e.querySelectorAll('[data-is=done]').length, ticked: e.hasAttribute('data-ticked'), lit: [...document.querySelectorAll('.t-play .t-thing[data-can=use], .t-play .t-thing[data-can=spot], .t-play .t-place[data-can=spot]')].map((x) => x.getAttribute('aria-label') ?? x.dataset.place ?? x.dataset.thing), over: (() => { const r = e.getBoundingClientRect(); return Math.round(r.height) + ' high' })() } })
const strayed = new Set(), out = []
for (; n < Number(count); n++) {
  if (!(await slip())) { out.push('the slip is gone'); break }
  s = await mine(); if (!s) { tell('the turn never came back'); break } if (s.over) { out.push('over'); break }
  await wait(700)
  const now_ = await slip(); if (!now_) { out.push('the slip is gone'); break }
  const board = (await names()).steps.at(-1).board, step = lesson.steps[now_.done]
  out.push(`${now_.done + 1}. ${now_.say}   lit: ${now_.lit.join(', ')}`); await shot(`lesson-${game}-${size}-${mode}-${String(n).padStart(2, '0')}`)
  if (mode === 'skip') { await page.locator('.t-lesson .t-button').click(); await wait(900); await shot(`lesson-${game}-${size}-skip-after`); out.push((await slip()) ? 'STILL THERE' : 'skipped'); await page.reload(); await page.waitForSelector('.t-play'); await wait(900); out.push((await slip()) ? 'CAME BACK' : 'stays away'); break }
  if (!step) { await wait(3200); continue }
  const told = [step, ...(step?.else ?? [])].find((t) => s.moves.some((m) => meets(t.do, m, board))), right = told && s.moves.filter((m) => meets(told.do, m, board))
  const ends = s.moves.filter((m) => /^(end_turn|end|pass|done)$/.test(m.kind)), others = s.moves.filter((m) => !(right ?? []).includes(m) && !ends.includes(m))
  let m = right?.[0] ?? ends[0] ?? s.moves[0]
  if (mode === 'wrong' && others.length && !strayed.has(now_.done)) { strayed.add(now_.done); m = others[0] }
  out.push(`   ${right?.includes(m) ? 'does' : 'does instead'}: ${m.label}`); const fresh = true
'''+s[b:]
s=s.replace("const name = `play-${game}-${size}-","const name = `lesson-${game}-${size}-${mode}-")
s=s.replace("console.log(JSON.stringify({ game, size, moves: n","await wait(3200); out.push((await slip()) ? 'the slip is still there' : 'and the slip has gone'); await shot(`lesson-${game}-${size}-${mode}-after`); console.log(out.join('\\n')); console.log(JSON.stringify({ game, size, moves: n")
open(os.path.expanduser('~/lab/lessons/teach.mjs'),'w').write(s)
