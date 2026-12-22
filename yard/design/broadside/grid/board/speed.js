// speed.js: #speed in a toy's address, alone or with others (#dawn#speed). A line at the right of the page says how long a picture takes on this machine.
// A press unfolds it, one line for each kind of picture it has seen, and copies that, so that it can be sent to someone; the next press folds it again.
import { left } from './without.js'
const KEEP = 240, mid = (l) => [...l].sort((a, b) => a - b)[l.length >> 1], ms = (v) => (v === undefined ? '-' : v < 10 ? v.toFixed(1) : String(Math.round(v)))

/** What the page is showing, so that a slow fight and a slow morning are two numbers. */
const kind = (root, table) => { const s = table.dawning?.seconds; return table.looking ? 'first look' : s !== undefined ? (s < 7.2 ? 'first lamp, dark' : root.classList.contains('risen') ? 'first lamp, last' : 'first lamp, morning') : table.busy ? 'a turn' : 'the board' }

/** Returns { before(t), after() }, to stand on both sides of the drawing of one picture. t: the page's clock for it, in milliseconds. */
export function speed(root, canvas, scene, table) {
  const gl = canvas.getContext('webgl2'), timer = gl.getExtension('EXT_disjoint_timer_query_webgl2'), named = gl.getExtension('WEBGL_debug_renderer_info'), card = named ? gl.getParameter(named.UNMASKED_RENDERER_WEBGL).replace(/^ANGLE \((.*)\)$/, '$1').slice(0, 60) : 'a card without a name'
  const rows = new Map(), row = (name) => rows.get(name) ?? rows.set(name, { every: [], script: [], card: [], worst: 0, n: 0 }).get(name), add = (l, v) => { l.push(v); if (l.length > KEEP) l.shift() }, waits = [], one = new Uint8Array(4), box = document.createElement('pre'); box.className = 'tb-speed'; box.title = 'Press to unfold and copy'; root.append(box)
  const finish = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one)
  let last = 0, was = null, start = 0, asked = null, n = 0, stalled = false, shown = 0, copied = 0, wide = false
  const brief = () => `${ms(was?.every.length ? mid(was.every) : undefined)} ms, card ${ms(was?.card.length ? mid(was.card) : undefined)}`
  const text = () => [`${canvas.width} x ${canvas.height}, ${Math.round(scene.info().triangles / 1000)} thousand triangles in ${scene.info().calls} calls`, card, left.size ? `without ${[...left].join(', ')}` : '', `${'milliseconds'.padEnd(22)}${['picture', 'worst', 'script', timer ? 'card' : 'card?'].map((s) => s.padStart(8)).join('')}`,
    ...[...rows].filter(([, r]) => r.every.length > 3).map(([name, r]) => `${name.padEnd(22)}${[mid(r.every), r.worst, mid(r.script), r.card.length ? mid(r.card) : undefined].map((v) => ms(v).padStart(8)).join('')}`)].join('\n')
  box.addEventListener('pointerdown', (e) => { e.stopPropagation(); wide = !wide; shown = 0; if (wide) navigator.clipboard?.writeText(text()).then(() => { copied = performance.now() + 1200; shown = 0 }, () => {}) })
  document.addEventListener('visibilitychange', () => { was = null }) // a page that was away was not slow
  return {
    before(t) {
      const d = t - last; last = t; if (was && was.n > 3 && !stalled) { add(was.every, d); was.worst = Math.max(was.worst, d) } // the first pictures of a kind are made ready, and are not what it costs
      was = row(kind(root, table)); was.n++; stalled = !timer && ++n % 37 === 0; if (stalled) finish() // a browser that does not tell what the card does: now and then (and not in step with what she does twice a second) the page waits until everything before is done, and then for this picture
      start = performance.now(); if (timer && waits.length < 4) { gl.beginQuery(timer.TIME_ELAPSED_EXT, asked = gl.createQuery()); waits.push({ q: asked, to: was }) }
    },
    after() {
      add(was.script, performance.now() - start); if (asked) { gl.endQuery(timer.TIME_ELAPSED_EXT); asked = null }
      while (waits.length && gl.getQueryParameter(waits[0].q, gl.QUERY_RESULT_AVAILABLE)) { const { q, to } = waits.shift(); if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) add(to.card, gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q) }
      if (stalled) { finish(); add(was.card, performance.now() - start) }
      const now = performance.now(); if (now > shown) { shown = now + 500; box.textContent = !wide ? brief() : now < copied ? `${text()}\n\ncopied` : text() }
    },
  }
}
