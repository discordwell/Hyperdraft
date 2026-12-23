// Six small steps on the real board. A wrong move plays out, so that it is seen, and runs back.
const slid = (ev, id, off) => ev.some((e) => e.t === 'slide' && e.id === id && (off == null || e.off === off))
const lost = (ev, id) => losses(ev)[id] ?? 0
const STEPS = [
  { say: 'Drag her end up until he slides.', h: [3, 3], who: [['sitter', 6, 30]], glow: 1, ok: (ev) => slid(ev, 1) },
  { say: 'As far as he slides, so much it costs him. Send him the long way.', h: [4, 4], who: [['sitter', 1, 8]], ok: (ev) => lost(ev, 1) >= 7 },
  { say: 'A box slides before he does. Run it into him.', h: [4, 4], who: [['sitter', 2, 7], ['box', 7]], ok: (ev) => ev.some((e) => e.t === 'slide' && e.hit === 1) },
  { say: 'She stands on the floor. What falls off at her end falls on her.', h: [4, 4], who: [['piler', -1, 9, 1], ['box', 1]], ok: (ev) => lost(ev, 1) > 0 },
  { say: 'A square is weight, a dot is strength. Each red square sinks that end by one, and an end on the floor is lost. End the turn and still stand.', h: [2, 4], who: [['sitter', 0, 30, -1, 4]], hand: ['brace:0', 'heave:1'], end: true, ok: (ev, s, keys) => keys.includes('end') && s.end !== 'lost' },
  { say: 'On a slope they hang from the low end and nothing slides them off. Throw him far, bring it back level, then end the turn.', h: [4, 4], who: [['sitter', 0, 30]], hand: ['hoist:0', 'heave:1'], end: true, ok: (ev, s, keys, b) => keys.includes('end') && b.h[0] === b.h[1] && b.who[0].pat <= 25 },
]
function teach(i) {
  const q = STEPS[i], t = $('teach')
  if (!q) { try { localStorage.setItem('beam-taught', '1') } catch { } return begin() }
  S = start({ seed: 1, fight: 'first', deck: 'plain' })
  Object.assign(S, { h: q.h.slice(), hand: (q.hand ?? []).slice(), draw: [], discard: [], next: 9 })
  S.who = q.who.map(([kind, place, pat = 0, side = -1, weight], n) => ({ id: n + 1, kind, place, side, pat, max: pat, weight: weight ?? KINDS[kind].weight, grip: KINDS[kind].grip, plan: null, loose: false }))
  const first = S
  past = []; hover = picked = drag = null; $('over').hidden = true; t.hidden = false; view = viewOf(S)
  t.innerHTML = `<span>${i + 1}/${STEPS.length}</span><span>${q.say}</span><button>Skip</button>`; t.querySelector('button').onclick = () => teach(99)
  look = q.glow != null ? 'end' + q.glow : null
  lesson = { end: !!q.end, after(before, keys, ev) {
    const mine = lesson
    if (q.ok(ev, S, keys, before)) { t.firstChild.textContent = '✓'; setTimeout(() => { if (lesson === mine) teach(i + 1) }, 1000); return }
    const moved = ev.some((e) => e.t === 'slide' && S.who.concat(before.who).some((w) => w.id === e.id && w.kind !== 'box')), spent = S.str[0] + S.str[1] === 0 && !S.hand.length
    if (keys.includes('end') || S.end || (!q.end && (moved || spent || !S.who.some((w) => w.place >= 0)))) setTimeout(() => { if (lesson === mine) teach(i) }, 900)
  } }
  show()
}
$('learn').onclick = () => teach(0)
