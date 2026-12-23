// take.js: what is taken at a stop goes where it belongs, when Go is pressed: a card to the deck, a part to its bay on her drawn hull, hands and plates to the marks of her hull, one after the other; steel is counted down.
// What is left lying goes dark and falls. It is a function of its own seconds and nothing else, and it reads the page as it stands and knows no rule: road.js says what comes, from where, and to where.
const FALL = 0.34, LIFT = 0.12, FLY = 0.40, REST = 0.22, MARK = 0.08, EACH = 0.10 // seconds: what is left falls, what is taken lifts, flies and has landed; between two marks of the hull; between two things
const clamp = (q) => Math.max(0, Math.min(1, q)), smooth = (q) => { q = clamp(q); return q * q * (3 - 2 * q) }, bump = (q) => (q <= 0 || q >= 1 ? 0 : Math.sin(q * Math.PI)), lerp = (a, b, q) => a + (b - a) * q
const box = (e) => { const { left, top, width: w, height: h } = e.getBoundingClientRect(); return { x: left + w / 2, y: top + h / 2, w, h } }

/** goes: [{ from: the element of the page that flies, or a new one with `at`, where it comes out of; to: where it lands, how: 'deck' | 'bay' | 'hull', lands }]. falls: what is left. marks: those of her hull that change, in order: { e, is: its class then, n: told }. counts: [{ e, from, to }]. heard: (name, whose, later, how much) => a sound (../pieces/sound.js).
 *  Gives { len, at(seconds), end() }. */
export function take(sheet, { goes = [], falls = [], marks = [], counts = [], heard = () => {} }) {
  sheet.classList.add('taking') // what flies is measured as it will lie then
  const said = new Set(), once = (k, f) => { if (!said.has(k)) { said.add(k); f() } }, news = []
  const flights = goes.map(({ from, at, to, how, lands }, i) => {
    if (at) { const q = box(at), s = sheet.getBoundingClientRect(); from.classList.add('found'); from.style.left = `${q.x - s.left}px`; from.style.top = `${q.y - s.top}px`; sheet.append(from); news.push(from) }
    const a = box(from), b = box(to); from.classList.add('goes'); return { one: from, a, b, to, how, lands, t0: i * EACH, zoom: from.currentCSSZoom ?? 1, small: how === 'bay' ? Math.min(b.w / a.w, 0.5) : how === 'deck' ? 0.16 : 0.12 }
  })
  const lands = (f) => f.t0 + LIFT + FLY, first = flights.filter((f) => f.how === 'hull').map(lands)[0] ?? 0.1, last = Math.max(FALL, ...flights.map(lands), marks.length ? first + marks.length * MARK : 0), len = last + REST
  function at(t) {
    if (falls.length) once(falls, () => heard('sink')); if (counts.length && t > 0.08) once(counts, () => heard('steel', null, 0, Math.max(0.3, last)))
    falls.forEach((e, i) => { const q = clamp((t - i * 0.03) / FALL); e.style.filter = `brightness(${1 - 0.75 * smooth(q * 2)})`; e.style.transform = `translateY(${90 * q * q}px)`; e.style.opacity = String(1 - q * q) })
    for (const f of flights) {
      const s = t - f.t0, up = smooth(s / LIFT), q = clamp((s - LIFT) / FLY), k = q * q * (1.6 - 0.6 * q), x = lerp(0, f.b.x - f.a.x, k), y = lerp(0, f.b.y - f.a.y, k) - 10 * up * (1 - k) - 46 * bump(q), size = lerp(1 + 0.05 * up, f.small, smooth(q))
      f.one.style.transform = `translate(${x / f.zoom}px, ${y / f.zoom}px) scale(${size})`; f.one.style.opacity = q >= 1 ? '0' : String(f.how === 'hull' ? 1 - 0.5 * q : 1)
      const d = (s - LIFT - FLY) / 0.20; if (d < 0) continue
      once(f, () => { f.lands?.(); heard(f.how === 'bay' ? 'part' : f.how === 'hull' ? 'pressed' : 'card') }); const hit = bump(clamp(d) * 0.5 + 0.5) * (d < 1 ? 1 : 0); if (f.how !== 'hull') { f.to.style.transform = `scale(${1 + (f.how === 'bay' ? 0.10 : 0.08) * hit})`; f.to.style.filter = hit ? `brightness(${1 + 1.4 * hit})` : '' }
      if (f.how === 'bay') f.to.parentElement.style.transform = d < 1.2 ? `translateY(${3 * Math.sin(d * 9) * (1 - d / 1.2)}px)` : '' // it is heavy, and her hull feels it
    }
    marks.forEach(({ e, is, n }, i) => { const d = t - first - i * MARK; if (d < 0) return; once(e, () => { e.className = is; n?.(); heard(is ? 'mark' : 'pressed') }); const hit = d < 0.16 ? 1 - d / 0.16 : 0; e.style.transform = hit ? `scale(${1 + 0.7 * hit})` : '' })
    for (const { e, from, to } of counts) e.textContent = String(Math.round(lerp(from, to, smooth(t / Math.max(0.3, last)))))
  }
  return { len, at, end: () => { at(len); for (const e of news) e.remove() } }
}
