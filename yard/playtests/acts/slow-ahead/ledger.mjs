// The book of acts of one fight, told from the rules' own events. It changes nothing and is asked for nothing: it is handed each key with the state before and after it.
//
// AN ACT is one order carried out: a card laid, a ship sent, the wheel, Fire, an order to a part. Both great ships are booked alike, `she` is chair 0 and `he` chair 1.
// A turn of a chair: { fresh: orders she has for this turn, kept: ships out from before that can be sent, back: acts that came within the turn and needed no order (a card for nothing, a flight sent in the turn it left),
//   done: acts carried out, self: things that did something with no order this turn (a ship laid this turn had one), idle: orders left with something to spend them on and ships that neither were sent nor did anything,
//   foes: { meant, did, denied: { dead, held, other }, by: { dead, held }, out } }     what the other side would have done, what it did, and what kept the rest from it
// A small foe, and a ship of the other side, has one act a turn: it goes, fires or works. One that is dead is denied its act in every later turn of the fight, for as long as its fuel would have lasted.
// That is the most it can be, for those that live do not act in every turn either. `by` says the denied turns kind by kind, `out` how many turns each kind was out and free and in how many of them it acted: rated() of tables.mjs makes of the two what was likely denied.
// A torpedo that is taken out is one act (dead), a card that is shot in its bay before it leaves is one (other). A blow that lands on something in the way was done.
//
// A THING (a card, or `part:<id>`), for the whole fight: { laid, orders, sent, loaded, twice, did, free, gives, saves, returns, denies, stopped, lost }
//   free     what it brought that nobody ordered: a second ship or torpedo of the same card, a torpedo or mine that a ship lets go, what a part lays ready (again and again) or leaves behind, a gun that fired and stays loaded
//   gives    how many of those did anything, each once: a ship that was sent or worked, a torpedo or mine that struck somebody, a gun that hit. And what came of itself in the turn: a flight sent in the turn it was laid, a card it brought that was laid, a ship that works or a torpedo that runs twice
//   saves    every turn in which it did something and no order was behind it: the first deed after an order belongs to that order
//   returns  a ship that came aboard and lay in the hand again; for a ship that mends others: every deed of a flight beyond its own fuel or load
//   denies   acts of the other side that did not come about because of it, shared by how much each thing did to that ship; stopped: the same by the kind of ship, as in `by`
const count = () => ({ laid: 0, orders: 0, sent: 0, loaded: 0, twice: 0, did: 0, free: 0, gives: 0, saves: 0, returns: 0, denies: 0, stopped: {}, lost: 0 })
const sum = (l, f) => l.reduce((n, x) => n + f(x), 0)

export function ledger(B, s0, where = {}) {
  const { CARDS, FOES, R } = B, things = [new Map(), new Map()], reg = new Map(), foes = new Map(), dead = [[], []], held = new Map(), stood = new Map() /* it meant to stay where it was in this turn */, bays = [Array(6).fill(null), Array(6).fill(null)], brought = [new Map(), new Map()], rows = []
  const thing = (c, id) => { if (!things[c].has(id)) things[c].set(id, count()); return things[c].get(id) }
  let turn = null, laidBy = [{}, {}], aimed = [null, null] /* whose order it was that guns stay loaded in this turn */
  const plain = (id) => CARDS[id]?.of ?? id
  const fresh = (c, own) => ({ fresh: own.orders, kept: own.ships.filter((p) => p.bay == null && !p.sent && !p.held).length, back: 0, done: 0, self: 0, idle: 0, orders: 0, acts: [], open: null, shut: 0, shutBy: {}, rams: 0, foes: { meant: 0, did: 0, denied: { dead: 0, held: 0, other: 0 }, by: { dead: {}, held: {} }, out: {} } })
  const add = (c, r) => { reg.set(r.id, { chair: c, credit: 1, born: -1, sent: -1, fuel: null, load: null, vf: null, vl: null, given: null, ...r }); return reg.get(r.id) }
  const shipOf = (c, p, by, more = {}) => { const K = CARDS[p.card]; return add(c, { id: `s${p.id}`, what: 'ship', card: p.card, by, vf: p.fuel, vl: K.loads ?? null, ...more }) }
  // What her parts laid ready is there before anybody has ordered anything.
  for (const [c, own] of [[0, s0], [1, s0.him]]) if (own) {
    own.bays.forEach((q, b) => { if (q?.part) { const by = `part:${q.what === 'gun' ? 'gundeck' : 'magazine'}`; bays[c][b] = { by, credit: 1, card: q.card, given: by }; thing(c, by).free++ } })
    for (const p of own.ships) { const by = `part:${p.kind === 'fighters' ? 'patrol' : 'escort'}`; shipOf(c, p, by, { given: by }); thing(c, by).free++ }
  }
  /** What came without an order did something for the first time. */
  const gave = (c, r) => { if (r.given) { thing(c, r.given).gives++; r.given = null } }
  /** Something of chair c did something. sent: an order this turn is behind it. */
  const deed = (c, r, t, { sent = r.sent === turn.n, self = true } = {}) => {
    const T = thing(c, r.by); if (r.what !== 'gun') gave(c, r); if (r.last !== turn.n) { r.last = turn.n; T.did++; if (r.credit > 0) r.credit = 0; else if (!sent) T.saves++; if (!sent && self && !(r.what === 'ship' && r.born === turn.n)) t.self++ }
    if (r.what === 'ship' && r.vf !== null && r.vf <= 0) { const m = mender(c); if (m) thing(c, m).returns++ } // it burns no fuel beside a Repair Ship: this deed is that one's
  }
  const mender = (c) => [...reg.values()].find((q) => q.chair === c && q.what === 'ship' && !q.gone && CARDS[q.card].mends)?.by
  /** D of chair c is gone for good. by: [{ thing, n }] of the other side. */
  const dies = (c, d, by) => { const all = sum(by, (q) => q.n) || 1; if (by.length) dead[c].push({ ...d, turn: turn.n, by: by.map((q) => ({ thing: q.thing, share: q.n / all })) }) }
  const more = (m, k, n = 1) => { m[k] = (m[k] ?? 0) + n }
  /** An act of chair c did not come about: the other chair has denied it. kind: what should have done it, where that may have lain still of itself. */
  const denied = (c, how, by, kind) => { const { foes: o } = turn.of[1 - c]; o.denied[how]++; if (kind) more(o.by[how], kind); for (const q of by) { const T = thing(1 - c, q.thing), n = q.share ?? 1 / by.length; T.denies += n; if (kind) more(T.stopped, kind, n) } }
  /** Something of chair c was out and free this turn: did it act? */
  const free = (c, kind, acted) => { const { out } = turn.of[1 - c].foes; out[kind] ??= [0, 0]; out[kind][0]++; if (acted) out[kind][1]++ }

  return {
    things, rows, dead,
    /** The turn begins. s: before anybody has ordered. */
    begins(s) { turn = { n: s.turn, out: [s, s.him].map((o) => (o?.ships ?? []).filter((p) => p.bay == null && !p.held).map((p) => `s${p.id}`)), of: [fresh(0, s), s.him ? fresh(1, s.him) : fresh(1, { orders: 0, ships: [] })] }; aimed = laidBy.map((q) => (q.hold && (CARDS[q.hold].stays || !CARDS.hold.reach) ? q.hold : null)) /* since ec440835d only the better one keeps them loaded */; laidBy = [{}, {}] },
    /** What could be done at the start of it: the keys the rules allow, for whoever asks what is always right. */
    could(c, keys) { turn.of[c].open = keys },
    /** One key of chair c. a, b: the state before and after, from this chair. */
    key(c, a, key, b) {
      const t = turn.of[c], [what, id, to, how] = key.split(':'), cost = a.orders - b.orders; t.done++; t.orders += cost; t.acts.push(key)
      if (what === 'card') {
        const card = a.hand.find((q) => q.uid === id), K = CARDS[card.id], T = thing(c, card.id), was = new Set(a.ships.map((p) => p.id)); T.laid++; T.orders += cost; if (!cost) t.back++; t.acts[t.acts.length - 1] = `card:${card.id}:${to}`
        const from = brought[c].get(id); if (from) { thing(c, from).gives++; brought[c].delete(id) }
        const left = b.ships.filter((p) => !was.has(p.id)); left.forEach((p, i) => { shipOf(c, p, card.id, { given: i ? card.id : null, born: turn.n, at: K.at === 'once' ? card.id : 'part:catapult' }); if (i) T.free++; t.back++ })
        if (!K.order) { let first = true; if (b.tube && !a.tube) { bays[c].bow = { by: card.id, card: card.id, credit: 1, turn: turn.n, given: null }; first = false } b.bays.forEach((q, i) => { if (q && q !== a.bays[i] && !a.bays[i]) { bays[c][i] = { by: card.id, card: card.id, credit: 1, turn: turn.n, given: q.part ? card.id : null }; if (q.part) T.free++; first = false } }); if (first) for (const p of b.torps.filter((p) => !a.torps.some((q) => q.id === p.id))) add(c, { id: `s${p.id}`, what: p.kind === 'mine' ? 'mine' : 'torp', card: p.card, by: card.id, run: p.run, born: turn.n }) } // laid on the Launch Rail it is out already
        else {
          const now = plain(card.id), had = new Set(a.hand.map((q) => q.uid)); laidBy[c][now] = card.id; if (now === 'hold' && K.fires) aimed[c] = card.id
          if (now === 'scramble') for (const q of b.hand) if (!had.has(q.uid)) brought[c].set(q.uid, card.id)
          if (now === 'aboard') for (const p of a.ships) if (!b.ships.some((q) => q.id === p.id)) { T.returns++; const r = reg.get(`s${p.id}`); if (r) r.gone = 'home' }
          if (now === 'grapple') { held.set(to, card.id); const f = a.foes.find((q) => `f${q.id}` === to); if (f && (!f.to || (f.to.x === f.x && f.to.y === f.y && f.to.face === f.face))) stood.set(to, turn.n) }
        }
      } else if (what === 'load') { // a gun that has fired stays in its bay, empty: this order loads it again
        const card = b.bays[id].card; bays[c][id] = { by: card, card, credit: 1, turn: turn.n }; thing(c, card).orders += cost; thing(c, card).loaded++; t.acts[t.acts.length - 1] = `load:${card}`
      } else if (what === 'twice') { // that ship works twice this turn and rests the next: an act for an order, and nothing beyond it
        const r = reg.get(id); if (r) { thing(c, r.by).orders += cost; thing(c, r.by).twice++; t.acts[t.acts.length - 1] = `twice:${r.card}` }
      } else if (what === 'send') {
        const r = reg.get(id); if (r) { if (to[0] === 'b' && !b.ships.some((p) => `s${p.id}` === id)) { r.gone = 'home'; thing(c, r.by).returns++ } // aboard at once, and in the hand
          if (r.born === turn.n && r.sent !== turn.n) thing(c, r.at ?? r.by).gives++; gave(c, r); r.sent = turn.n; if (!r.credit) r.credit = 1; thing(c, r.by).sent++; t.acts[t.acts.length - 1] = `send:${r.card}:${to[0] === 'b' ? 'home' : to[0] === 'c' ? 'place' : to[0] === 'f' ? 'foe' : to === 'him' ? `him:${how}` : a.torps.some((p) => `s${p.id}` === to) ? 'torpedo' : 'ship'}` }
      }
    },
    /** End turn. a: the state before it, b: after, events: what the rules told. open: orders she could still have spent, by chair. */
    end(a, b, events, open = [0, 0]) {
      const [h, m] = turn.of, t = (c) => turn.of[c], hits = new Map(), works = new Map(), steps = new Map(), guns = [new Set(), new Set()], stirred = new Set(), shot = new Set(), parried = new Set(), after = new Map([[0, b], [1, b.him]]), ran = [{}, {}] /* what ran out of each bay, or out of the tube at the bow, this turn */, lefts = [a, a.him].map((o) => (o?.ships ?? []).filter((p) => p.left).map((p) => ({ p, at: p.left })))
      for (const f of a.foes) if (!foes.has(`f${f.id}`)) foes.set(`f${f.id}`, { id: `f${f.id}`, kind: f.kind, since: turn.n })
      const by = (e, c) => { const id = e.by; if (reg.has(id)) return reg.get(id).by; if (id === 'torpedo') return lastTorp?.by ?? 'torpedo'; if (id === 'mine') return lastMine?.by ?? 'mine'; if (id === 'rail') return 'part:rail'; if (id === 'ram') return 'part:ram'; if (CARDS[id]) return lastGun[1 - c]?.by ?? id; return id }
      const lastGun = [null, null], fired = []; let lastTorp = null, lastMine = null, sender = null, wentAny = false, lastHit = null, worker = null
      const chairOf = (e) => (e.his ? 1 : 0), blow = (to, thing, n) => { const l = hits.get(to) ?? []; l.push({ thing, n }); hits.set(to, l) }
      for (const e of events) {
        if (e.t === 'work') {
          const r = reg.get(e.id); if (!r) continue; const c = r.chair, k = `${e.id}:${e.how}`, times = (works.get(k) ?? 0) + 1; works.set(k, times); worker = r; if (e.how === 'send') { sender = r; continue }
          const most = e.how === 'guard' ? CARDS[r.card].guards ?? 1 : 1; if (times > most && laidBy[c].again) thing(c, laidBy[c].again).gives++
          if (r.vl !== null && e.how === 'hit' && --r.vl < 0) { const q = mender(c); if (q) thing(c, q).returns++ }
          deed(c, r, t(c)); if (['clear', 'guard'].includes(e.how)) { blow(e.to, r.by, 1) }
        } else if (e.t === 'new') {
          const p = e.piece; if (p.id[0] === 'f') { foes.set(p.id, { id: p.id, kind: p.kind, since: turn.n + 1 }); continue }
          const c = p.mine ? 0 : 1, load = e.bay != null ? bays[c][e.bay] : null, more = !load && e.bay != null ? ran[c][e.bay] : null // more: the second and the third of a card that lets several run from one bay
          if (p.kind === 'mine' || p.kind === 'torpedo') {
            if (a.torps.some((q) => `s${q.id}` === p.id)) continue
            if (a.him === null && !p.mine) { add(1, { id: p.id, what: 'torp', card: 'torpedo', by: 'foe' }); shot.add('new'); continue } // out of a small foe
            let src = load?.by; if (!load) { if (more) src = more.by; else if (p.kind === 'torpedo') src = sender?.by ?? 'torpedo'; else { const near = lefts[c].find(({ at: [x, y] }) => Math.abs(x + a.ox - p.at[0]) + Math.abs(y + a.oy - p.at[1]) <= 1); src = near ? near.p.card : 'part:rack' } thing(c, src).free++ }
            add(c, { id: p.id, what: p.kind === 'mine' ? 'mine' : 'torp', card: (load ?? more)?.card ?? p.kind, by: src, born: turn.n, given: load ? load.given : src, run: CARDS[(load ?? more)?.card ?? 'torpedo'].run ?? 0 }); if (load) { ran[c][e.bay] = load; bays[c][e.bay] = null }
          } else {
            if (reg.has(p.id)) continue; const own = after.get(c)?.ships.find((q) => `s${q.id}` === p.id), src = load?.by ?? 'help', twin = load && load.out; if (!own && !load) continue
            const card = own?.card ?? load.card, K = CARDS[card]; add(c, { id: p.id, what: 'ship', card, by: src, given: twin ? src : null, born: turn.n, late: turn.n, vf: own?.fuel ?? K.fuel ?? null, vl: K.loads ?? null }); if (twin) thing(c, src).free++; if (load) load.out = 1
          }
        } else if (e.t === 'go' || e.t === 'turn' || e.t === 'shove') {
          if (e.t !== 'shove') stirred.add(e.id); const r = reg.get(e.id); if (e.id === 'me' || e.id === 'him') wentAny = true
          if (r?.what === 'torp' && e.t === 'go' && r.born !== turn.n) { const n = (steps.get(e.id) ?? 0) + 1; steps.set(e.id, n); if (n === r.run + 1 && laidBy[r.chair].rerun) { thing(r.chair, laidBy[r.chair].rerun).gives++; r.twice = turn.n } }
        } else if (e.t === 'held') {
          const r = reg.get(e.id); if (r?.what === 'torp') { lastTorp = r; const own = e.by === (r.chair ? 'him' : 'me') || reg.get(e.by)?.chair === r.chair; if ((steps.get(e.id) ?? 0) >= r.run && laidBy[r.chair].rerun && r.twice !== turn.n) thing(r.chair, laidBy[r.chair].rerun).gives++; if (!own) deed(r.chair, r, t(r.chair)) }
        } else if (e.t === 'gun') {
          const c = e.id === 'him' ? 1 : 0; if (guns[c].has(e.bay)) continue; guns[c].add(e.bay); const own = c ? a.him : a, hold = laidBy[c].hold
          if (hold && !own.fire && !CARDS[e.card].itself) { if (!parried.has(c)) thing(c, hold).did++; parried.add(c); lastGun[c] = { by: hold }; wentAny = true; continue } // under Hold Fire a loaded gun stops what strikes at its side: that is the order's deed, and the gun lies there as before
          const kept = after.get(c)?.bays[e.bay], alone = !!CARDS[e.card].itself || (kept?.card === e.card && !kept.part && !aimed[c]) /* a Gun Deck lets it go off with no Fire, and it stays loaded */, load = bays[c][e.bay] ?? { by: e.card, credit: 1 }; lastGun[c] = load; deed(c, Object.assign(load, { what: 'gun' }), t(c), { sent: !alone, self: alone }); fired.push({ c, bay: e.bay, load, card: e.card, full: e.full }); t(c).guns = (t(c).guns ?? 0) + 1; if (e.full) t(c).full = 1; bays[c][e.bay] = null; if (e.card) wentAny = true
        } else if (e.t === 'shot') { shot.add(e.id); stirred.add(e.id) }
        else if (e.t === 'state' && e.is === 'held') held.set(e.id, worker && !wentAny ? worker.by : lastGun.find(Boolean)?.by ?? lastMine?.by ?? 'held')
        else if (e.t === 'hit') {
          const c = e.to === 'me' ? 0 : e.to === 'him' ? 1 : reg.get(e.to)?.chair ?? 1, who = by(e, c); lastHit = { c, who }
          const r = reg.get(e.by); if (r && r.what !== 'ship' && r.chair !== c && r.last !== turn.n) deed(r.chair, r, t(r.chair)) // a torpedo or a mine that a bow went into
          if (CARDS[e.by]?.gun) { const of = fired.filter((q) => q.c === 1 - c), last = of.at(-1); for (const q of of) if (q === last || (q.full && last.full)) gave(1 - c, q.load) } // a full side hits as one
          blow(e.to, who, e.n ?? (e.dmg + (e.stopped ?? 0)))
          if ((e.to === 'me' || e.to === 'him') && e.lost && e.card && bays[c][e.bay]) { const load = bays[c][e.bay]; thing(c, load.by).lost++; bays[c][e.bay] = null; if (a.him || c === 0) denied(c, 'other', [{ thing: who }]) } // it lay in its bay and never left it
        } else if (e.t === 'shut') { const c = chairOf(e), o = t(1 - c); if (e.why === 'hit' || e.why === 'taken') { o.shut++; if (lastHit || worker) o.shutBy[e.why === 'taken' ? worker?.by : lastHit?.who] = (o.shutBy[e.why === 'taken' ? worker?.by : lastHit?.who] ?? 0) + 1 } }
        else if (e.t === 'ram') { if (e.by !== 'both') t(e.by === 'him' ? 1 : 0).rams++ }
        else if (e.t === 'home') { const r = reg.get(e.id); if (r) { r.gone = 'home'; thing(r.chair, r.by).returns++ } }
        else if (e.t === 'gone') {
          const r = reg.get(e.id), f = foes.get(e.id)
          if (r && !r.gone) {
            if (r.what === 'mine') { lastMine = r; if (e.why === 'spent') deed(r.chair, r, t(r.chair)) }
            if (r.what === 'torp' && e.why === 'destroyed') { const l = hits.get(e.id) ?? []; denied(r.chair, 'dead', l.length ? l.map((q) => ({ thing: q.thing, share: 1 / l.length })) : [{ thing: lastGun[1 - r.chair]?.by ?? 'shot' }]); thing(r.chair, r.by).lost++ }
            if (r.what === 'ship' && ['destroyed', 'crushed', 'taken'].includes(e.why)) { thing(r.chair, r.by).lost++; dies(r.chair, { id: r.id, what: r.card, fuel: r.vf }, e.why === 'crushed' ? [{ thing: 'keel', n: 1 }] : e.why === 'taken' ? [{ thing: worker?.by ?? 'boat', n: 1 }] : hits.get(e.id) ?? []) }
            r.gone = e.why
          }
          if (f && !f.gone) { f.gone = e.why; f.early = !stirred.has(f.id) && !wentAny; if (e.why !== 'left') dies(1, { id: f.id, what: f.kind, fuel: null, foe: 1 }, e.why === 'crushed' ? [{ thing: 'keel', n: 1 }] : e.why === 'taken' ? [{ thing: worker?.by ?? 'boat', n: 1 }] : hits.get(e.id) ?? [{ thing: 'other', n: 1 }]) }
        }
      }
      // What lies in a bay again although nobody laid it there: a gun that stays loaded, and one that a part lays ready.
      for (const c of [0, 1]) after.get(c)?.bays.forEach((q, i) => { if (!q || bays[c][i]) return; const f = fired.find((r) => r.c === c && r.bay === i && r.card === q.card); if (q.part && q.what === 'gun') { bays[c][i] = { by: 'part:gundeck', credit: 1, card: q.card, given: 'part:gundeck' }; thing(c, 'part:gundeck').free++ } else if (f) { bays[c][i] = f.load; if (!CARDS[f.card].itself) { const by = aimed[c] ?? (after.get(c).parts?.includes('gundeck') ? 'part:gundeck' : 'hold'); thing(c, by).free++; f.load.given = by; f.load.credit = 1 } } })
      // The small foes: one act each a turn, if it goes, fires or sends something.
      let did = 0; for (const f of a.foes) { const id = `f${f.id}`, q = foes.get(id), kind = `foe:${f.kind}`; if (!f.held && !(q.gone && q.early)) free(1, kind, stirred.has(id) || f.aims); if (stirred.has(id) || (f.aims && !q.early)) did++; else if (q.gone && q.early && q.gone !== 'left' && f.aims) denied(1, 'dead', dead[1].find((d) => d.id === id)?.by ?? []); else if (f.held && stood.get(id) !== turn.n) denied(1, 'held', [{ thing: held.get(id) ?? 'held' }], kind) }
      // Whoever is dead since an earlier turn, and whoever is held and did nothing.
      for (const c of [0, 1]) {
        for (const d of dead[c]) if (d.turn < turn.n && (d.fuel === null || turn.n - d.turn < d.fuel)) denied(c, 'dead', d.by, d.foe ? `foe:${d.what}` : d.what)
        const own = c ? a.him : a; if (own) for (const p of own.ships) { const id = `s${p.id}`, r = reg.get(id); if (p.bay == null && r && r.sent !== turn.n && r.last !== turn.n) { if (p.held) denied(c, 'held', [{ thing: held.get(id) ?? 'held' }], p.card); else if (!p.rests) t(c).idle++ } }
        for (const id of turn.out[c]) { const r = reg.get(id); if (r && !['destroyed', 'crushed', 'taken'].includes(r.gone)) free(c, r.card, r.sent === turn.n || r.last === turn.n) }
        t(c).idle += open[c]; t(c).unspent = open[c]
      }
      for (const r of reg.values()) if (r.what === 'ship' && !r.gone && r.vf !== null && r.late !== turn.n) r.vf--
      h.foes.did = m.done + m.self + did; m.foes.did = h.done + h.self; for (const o of [h, m]) o.foes.meant = o.foes.did + o.foes.denied.dead + o.foes.denied.held + o.foes.denied.other
      const lights = (s) => Math.max(0, s?.lights ?? 0), row = { ...where, turn: turn.n, hull: [lights(a), lights(b)], ...h }; if (a.him) row.him = { ...m, hull: [lights(a.him), lights(b.him)] }; else row.stand = a.foes.length; rows.push(row); return row
    },
    /** The whole fight, thing by thing. */
    told: () => things.map((q) => Object.fromEntries([...q].map(([id, n]) => [id, Object.fromEntries(Object.entries(n).flatMap(([k, v]) => (typeof v !== 'number' ? (Object.keys(v).length ? [[k, Object.fromEntries(Object.entries(v).map(([k, v]) => [k, +v.toFixed(3)]))]] : []) : v ? [[k, +v.toFixed(3)]] : [])))]))),
  }
}
