// Pelagic's engine as a server for the twin: one JSON command a line on stdin, one JSON answer a line on stdout.
//   {cmd:"new", ...scenario}   sets a table; answers a snapshot
//   {cmd:"do", action}         {a:"play",uid,target,how} | {a:"mech",payload} | {a:"end",payload} | {a:"pick",uid}; answers a snapshot or {refused}
//   {cmd:"menu"}               the legal plays and acts the engine lists
import * as readline from "node:readline";
const ROOT = process.env["PELAGIC"] ?? new URL("./tree/yard", import.meta.url).pathname;
const core = await import(`${ROOT}/packages/core/src/index.ts`);
const { packWith } = await import(`${ROOT}/games/pelagic/test/helpers/fight.ts`);
const { faceAt, cardOf, idOf, youngOf } = await import(`${ROOT}/games/pelagic/mechanics/fall/data.ts`);
const fl = await import(`${ROOT}/games/pelagic/mechanics/fall/floor.ts`);
const { costNow, manaNow, payProblem } = await import(`${ROOT}/games/pelagic/mechanics/fall/mana.ts`);
const { shownStrikes } = await import(`${ROOT}/games/pelagic/mechanics/fall/block.ts`);
const { shownAction, foeGrows, showMarks } = await import(`${ROOT}/games/pelagic/mechanics/fall/foes.ts`);
const { fallOf } = await import(`${ROOT}/games/pelagic/mechanics/state.ts`);

type Any = any;
function dice(seed: number): (n: number) => number {
  let x = seed | 0;
  return (n) => { x = (x + 0x6d2b79f5) | 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; };
}
const strike = (n: number, ...flags: string[]) => ({ op: "attack", amount: n, times: 1, flags });
const does = (ev: string, n: number) => ({ op: "mech", id: "fall", ev, n });
const HUNTS = 40;
function made(i: number): Any[] {
  const r = dice(1000 + i);
  const turns: Any[] = [[does("wait", 0)]];
  for (let t = 2; t <= 9; t++) {
    const ops: Any[] = [];
    const k = r(10);
    if (i < 20 && k < 2) ops.push(does("eat", 1 + r(4)));
    if (i >= 10 && k === 3) ops.push(does("rake", 1 + r(2)));
    if (k === 4) ops.push(does("grow", 1));
    const strikes = k === 4 || r(4) === 0 ? 0 : 1 + r(3);
    for (let j = 0; j < strikes; j++) {
      const w = r(10);
      const n = 1 + r(12);
      if (w < 4) ops.push(strike(n, "light", "through"));
      else if (w < 7) ops.push(strike(n, "heavy"));
      else if (w === 7) ops.push(strike(n, "heavy", "gape"));
      else if (w === 8) ops.push(strike(n, "light", "through", "sting"));
      else ops.push(i % 2 === 0 ? strike(n, "heavy", "beckon") : strike(n, "heavy", "through"));
    }
    if (ops.length === 0) ops.push(does("wait", 0));
    turns.push(ops);
  }
  return turns;
}
const base = packWith();
const foes: Any[] = [], cases: Any[] = [];
for (let i = 0; i < HUNTS; i++) {
  const turns = made(i);
  const action = (id: string, effect: Any[]) => ({ id: core.actionId(id), name: id, effect, how: "bite" });
  const acts = turns.map((t, j) => action(`turn_${j + 1}`, t));
  const frenzy = action("frenzy_1", [strike(6, "light", "through"), strike(9, "heavy", "through")]);
  const eats = (t: Any[]) => t.some((o) => o.ev === "eat");
  const dry = acts.filter((a) => eats(a.effect) && a.effect.length > 1).map((a) => action(`${a.id}_dry`, a.effect.filter((o: Any) => o.ev !== "eat")));
  foes.push({ id: core.enemyId(`twin_hunter_${i}`), name: "Twin Hunter", acts: [1], role: "elite", hp: 500,
    pattern: { actions: [frenzy, ...acts, ...dry], opener: acts.map((a) => a.id), then: { kind: "cycle", order: [frenzy.id] }, swaps: [] }, triggers: [],
    mech: { fall: { role: "hunter", family: "teeth", power: 0, stages: { hunts: 2, frenzies: turns.length + 1, grow: 1 } } } });
  cases.push({ id: core.caseId(`twin_${i}`), name: "Twin", mech: { fall: { arrivals: {} } }, act: 1, tier: "elite", street: false, place: { plate: "bg/case/test", mirror: false, ways: [] }, opening: null, people: [],
    enemies: [{ enemy: `twin_hunter_${i}`, cast: null, ownStep: null }], waves: [], scene: { name: "Test", pattern: null }, beats: [], optional: null, rival: null, onClose: [], followUps: [] });
}
const game: Any = { ...base, content: { ...base.content, enemies: { ...base.content.enemies, ...core.indexById(foes) }, cases: { ...base.content.cases, ...core.indexById(cases) } } };
const HASH = core.contentHash(game.content);
const TOKEN: Record<string, [number, number]> = { fry: [1, 1], pup: [2, 2], ghost: [0, 3] };

let state: Any = null;
const enc = () => core.encSim({ game, state, log: core.createLog(false) });

function fresh(x: Any): void {
  const run = core.initialRun(game, { seed: core.seed(3), difficulty: "regular", forced: {}, deck: x.cards.map((c: Any) => ({ card: core.cardId(idOf(c.key)), upgraded: c.up, tier: c.up ? 1 : 0 })), hp: 80, gold: 0, relics: [], flags: [] });
  if (x.act !== undefined) run.act = x.act;
  state = { schema: core.SCHEMA, contentHash: HASH, run, screen: { screen: "board" } };
  core.startEncounter({ game, state, log: core.createLog(false) }, { caseId: core.caseId(`twin_${x.hunt}`), soured: false, street: null });
  for (const k of x.kin) { const es = enc(); const e = core.enemyId(k.key); core.addEnemy(es, e, { origin: core.arrivalOrigin(es, e), cast: null, ownStep: null, from: null }); }
  if (x.stones > 0) { const s = fallOf(enc()); s.stones = { n: x.stones, colours: x.stoneColours }; }
  for (let t = 1; t < x.turn; t++) { const r = core.step(game, state, { t: "endTurn", payload: "" }, { events: false }); if (!r.ok) throw new Error(r.rejected.reason); state = r.state; state.run.hp = 80; }
  plant(x);
}
function plant(x: Any): void {
  const es = enc(); const s = fallOf(es); const { piles } = es.enc;
  if (es.enc.turn !== x.turn) throw new Error(`turn ${es.enc.turn}`);
  es.run.hp = 80;
  piles.hand = x.hand.map((uid: number) => ({ ...(piles.hand[0] ?? {}), uid }));
  piles.window = []; piles.unseen = [...x.deck]; piles.discard = [...x.spent];
  const body = (f: Any, i: number): Any => {
    const c = f.uid === null ? null : x.cards[f.uid - 1];
    const face = c === null ? null : faceAt(cardOf(game, idOf(c.key)), c.up ? 1 : 0);
    const young = f.young ?? null;
    const [p, t] = young !== null ? [1, 1] : face !== null ? [face.body.power, face.body.toughness] : f.body ?? TOKEN[f.key]!;
    return { id: 100 + i, card: f.uid, key: idOf(f.key), tier: f.up ? 1 : 0, joined: i + 1, power: p, toughness: t, growth: f.growth ?? 0, damage: f.damage ?? 0, pump: { power: 0, toughness: 0 }, isNew: f.isNew ?? false, tapped: f.tapped ?? false, quick: false,
      stood: f.isNew ? 0 : f.stood ?? 1, stung: f.stung ?? 0, young, guests: [], held: f.held ?? [], num: f.num ?? 0, more: 0, clear: false, wake: false, until: null, rise: false };
  };
  s.followers = x.floor.map(body);
  s.nextId = 200; s.joins = 50;
  s.sources = x.sources.map((uid: number) => ({ card: uid, colours: cardOf(game, idOf(x.cards[uid - 1].key)).colours, laid: 0, rested: false }));
  s.kept = (x.kept ?? []).map((uid: number) => ({ card: uid, key: idOf(x.cards[uid - 1].key), tier: x.cards[uid - 1].up ? 1 : 0, num: 0 }));
  const placed = new Set([...x.hand, ...x.deck, ...x.spent]);
  piles.exhausted = x.cards.map((_: Any, i: number) => i + 1).filter((u: number) => !placed.has(u));
  s.fall = x.food; s.lays = x.lays ?? 1;
  Object.assign(s.ledger.turn, x.ledger?.turn); Object.assign(s.ledger.last, x.ledger?.last); Object.assign(s.ledger.fight, x.ledger?.fight);
  Object.assign(s.ledger.timesjoined, x.ledger?.timesjoined);
  for (const [uid, g] of Object.entries(x.memo ?? {})) s.memo[uid] = { growth: g };
  s.mana = { glow: 0, drift: 0, heat: 0, any: 0, ...x.mana };
  if (x.plainMana !== false) for (const q of s.sources) q.rested = true;
  const hunter = es.enc.enemies[0]; Object.assign(hunter, { hp: x.hp, maxHp: 500 });
  const mark = fl.foeMark(s, hunter.uid);
  if (x.hunterStung) mark.stung = x.hunterStung;
  if (x.hunterGrown) foeGrows(es, s, hunter.uid, x.hunterGrown);
  const kin = es.enc.enemies.slice(1);
  x.kin.forEach((k: Any, i: number) => {
    const e = kin[i];
    if (k.growth) foeGrows(es, s, e.uid, k.growth);
    if (k.damage) e.hp -= k.damage;
    Object.assign(fl.foeMark(s, e.uid), { tapped: k.tapped ?? false, stung: k.stung ?? 0, blocked: false, dazzled: 0 });
    showMarks(es, s, e.uid);
  });
}
const bodyOut = (es: Any, s: Any, f: Any): Any => ({ id: f.id, uid: f.card, key: f.key.startsWith("kin_") ? f.key : f.key.replaceAll("_", "-"), up: f.tier > 0, p: fl.powerOf(es, s, f), t: fl.toughnessOf(es, s, f), g: f.growth, dmg: f.damage, new: f.isNew, tapped: f.tapped, quick: f.quick || fl.has(es, s, f, "quick"), stung: f.stung, young: f.young, stood: f.stood, more: f.more, held: [...f.held], num: f.num, rise: f.rise, wake: f.wake, guests: f.guests.map((g: Any) => bodyOut(es, s, g)) });
function snap(): Any {
  if (state.screen.screen !== "encounter") return { over: state.run.hp > 0 ? "won" : "lost", hp: state.run.hp };
  const es = enc(); const s = fallOf(es); const { piles } = es.enc;
  if (es.enc.outcome !== null) return { over: es.enc.outcome, hp: state.run.hp };
  const p = es.enc.pending;
  const hunter = es.enc.enemies.find((e: Any) => !e.enemy.startsWith("kin_"));
  const a = shownAction(es, hunter);
  const inst = (u: number) => es.run.deck[u];
  return {
    over: null, turn: es.enc.turn, hp: es.run.hp, pending: p === null ? null : { ...p.choice, window: [...piles.window] },
    floor: [...s.followers].sort((x: Any, y: Any) => x.joined - y.joined).map((f: Any) => bodyOut(es, s, f)),
    hand: piles.hand.map((h: Any) => h.uid), deck: [...piles.window, ...piles.unseen], spent: [...piles.discard], food: s.fall,
    mana: manaNow(s), lays: s.lays, sources: s.sources.map((x: Any) => x.card), kept: s.kept.map((k: Any) => k.card),
    hunter: { hp: hunter.hp, stung: fl.foeRead(s, hunter.uid).stung, dazed: fl.foeRead(s, hunter.uid).dazzled, g: fl.foeRead(s, hunter.uid).growth },
    kin: es.enc.enemies.filter((e: Any) => e.enemy.startsWith("kin_")).map((e: Any) => { const m = fl.foeRead(s, e.uid); const act = shownAction(es, e); const op = act?.effect[0]; return { uid: e.uid, key: e.enemy, p: fl.kinPower(es, s, e), left: e.hp, max: e.maxHp, g: m.growth, stung: m.stung, dazed: m.dazzled, tapped: m.tapped, blocked: m.blocked, does: op === undefined ? null : op.op === "attack" ? "strike" : `${op.ev} ${op.n}` }; }),
    plan: a === null ? [] : a.effect.map((o: Any) => (o.op === "attack" ? ["strike", o.amount, o.flags] : [o.ev, o.n, []])),
    shown: shownStrikes(es).map((x: Any) => [x.ref, x.amount, x.flags]),
    turnCounts: { ...s.ledger.turn }, fight: { ...s.ledger.fight }, times: { ...s.ledger.timesjoined }, miss: s.flags["turn.miss"] ?? 0,
    costs: Object.fromEntries(piles.hand.map((h: Any) => { const c = costNow(es, s, h.uid); return [h.uid, c.generic + Object.values(c.pips).reduce((n: number, k: Any) => n + k, 0)]; })),
    ...(process.env["PAYS"] === undefined ? {} : { pays: Object.fromEntries(piles.hand.map((h: Any) => [h.uid, { cost: costNow(es, s, h.uid), why: payProblem(s, costNow(es, s, h.uid)) }])), pool: { ...s.mana }, open: s.sources.filter((x: Any) => !x.rested && x.colours.length === 2).map((x: Any) => x.colours) }),
    cards: Object.fromEntries(Object.entries(es.run.deck).filter(([, c]: Any) => String(c.card).startsWith("kin_")).map(([u, c]: Any) => [u, c.card])),
  };
}
function act(x: Any): Any {
  let action: Any;
  if (x.a === "play") action = { t: "play", card: x.uid, target: x.target ?? null, ...(x.how ? { how: x.how } : {}) };
  else if (x.a === "mech") action = { t: "mech", id: "fall", payload: x.payload };
  else if (x.a === "end") action = { t: "endTurn", payload: x.payload };
  else {
    const l = core.legalActions(game, state).find((y: Any) => y.action.t === "scryPlace" && y.action.window[0] === x.uid);
    if (l === undefined) return { refused: `no pick ${x.uid}` };
    action = l.action;
  }
  const told = process.env["TOLD"] !== undefined;
  const r = core.step(game, state, action, { events: told });
  if (!r.ok) return { refused: r.rejected.reason };
  state = r.state;
  if (told) { const walk = (x: Any): void => { if (x === null || typeof x !== "object") return; if (Array.isArray(x)) return x.forEach(walk); if (x.e === "mech" && x.ev !== "sounds") process.stderr.write(`      | ${x.ev} ${x.n} ${x.told ?? ""}${x.about?.block === undefined ? "" : ` [f${x.about.block}]`}\n`); if (x.children) walk(x.children); }; walk(Object.values(r).filter((v) => Array.isArray(v))); }
  return snap();
}
const rl = readline.createInterface({ input: process.stdin, terminal: false });
for await (const line of rl) {
  let out: Any;
  try {
    const m = JSON.parse(line);
    if (m.cmd === "new") { fresh(m); out = snap(); }
    else if (m.cmd === "mana") { const s = fallOf(enc()); s.mana = { glow: 0, drift: 0, heat: 0, any: 0, ...m.mana }; if (m.rest !== false) for (const q of s.sources) q.rested = true; out = snap(); }
    else if (m.cmd === "do") out = act(m);
    else if (m.cmd === "menu") out = core.legalActions(game, state).map((l: Any) => l.key);
    else out = { error: "what?" };
  } catch (e) { out = { error: String((e as Error).stack ?? e).split("\n").slice(0, 6).join(" | ") }; }
  process.stdout.write(`${JSON.stringify(out)}\n`);
}
