// What a run's acts come to: ours (a card played or pitched) and theirs (a move somebody was ready to make), and which
// card, keepsake or favour gave, saved or returned an act of ours, or denied them one.
//
//   HABITS=1 QUICK=1 node tools/level/keys.ts 400 40 > keys.jsonl       runs, kept as the keys pressed
//   node tools/acts/count.ts keys.jsonl... > fights.jsonl                plays them again and counts: a line a fight, a
//                                                                        line a choice between fights, a line a run
//   node tools/acts/page.ts fights.jsonl                                 the page's tables (its head says what they are)
//
// BOARDS=file keeps the run as each fight begins, for tools/acts/try.ts and tools/level/bench.ts play.
//
// Every operation of the engine goes through one table (`Rules.ops`), with what made it happen beside it. The table is
// wrapped here, so what a card set for next turn, or a Habit does by itself, is counted for that card and that Habit.

import { appendFileSync, readFileSync } from "node:fs";
import type { CardUid, Count, EffectCtx, EffectSource, EncSim, EncounterState, Game, GameEvent, GameState, Op, RunState } from "../../packages/core/src/index.ts";
import { aboutToAttack, cardDef, caseDef, createLog, encSim, evalAmount, evalCondition, faceOf, legalAction, newRun, opsIn, seed, spendLimit, step } from "../../packages/core/src/index.ts";
import { noir as pack } from "../../packages/content-noir/src/index.ts";

/** What one thing did. `energy`, `draws` and `limit` are what it gave beyond the turn's own; `back`, a card come back to the hand or onto the draw pile; `held`, a foe made to stand still; `left`, a card thrown away unused as the turn ended. */
export type Did = { plays: number; paid: number; pitched: number; left: number; energy: number; draws: number; limit: number; fills: number; back: number; kept: number; held: number; out: number; damage: number; block: number; exhausted: number };
const zero = (): Did => ({ plays: 0, paid: 0, pitched: 0, left: 0, energy: 0, draws: 0, limit: 0, fills: 0, back: 0, kept: 0, held: 0, out: 0, damage: 0, block: 0, exhausted: 0 });
const DIDS = Object.keys(zero()) as (keyof Did)[];

export type Fight = {
  is: "fight"; row: string; s: number; won: boolean; act: number; day: number; c: string; tier: string; way: string; lost: boolean;
  hp0: number; hp1: number; turns: number; plays: number; pitched: number; both: number; full: number; free: number;
  energy: number; energyLeft: number; drawn: number; cardsLeft: number; pitchLeft: number; placed: number; lostSymbols: number; damage: number; block: number;
  /** Moves they stood ready to make as your turn began, and what became of each: made, or he was down, or held, or the case had closed. */
  shown: number; swings: number; made: number; swung: number; down: number; stopped: number; closed: number; neverCame: number;
  deck: number; relics: number; by: Record<string, Did>;
};
export type Choice = { is: "choice"; row: string; s: number; won: boolean; act: number; day: number; what: string; of: string[]; took: string[]; gold?: number; hp?: number };
export type Run = { is: "run"; row: string; s: number; won: boolean; act: number; day: number; fights: number };

let did: Record<string, Did> = {};
const at = (key: string): Did => (did[key] ??= zero());
const nameOf = (run: RunState, uid: CardUid): string => { const c = run.deck[uid]; return c === undefined ? "a card gone" : `${c.card}${c.tier > 0 ? "+" : ""}`; };
const keyOf = (es: { readonly run: RunState }, source: EffectSource): string => (source.src === "card" || source.src === "habit" ? nameOf(es.run, source.card) : source.src === "relic" ? `relic:${source.relic}` : source.src);

const placedOn = (enc: EncounterState): number => enc.progress.beats.reduce((n, b) => n + b.steps.reduce((m, s) => m + s.placed, 0), 0) + (enc.progress.optional?.placed ?? 0) + enc.progress.held.symbols.length + enc.progress.held.wilds + (enc.turnState.pooledWilds ?? 0);
type Snap = readonly number[];
/** The numbers an operation can move, in the order of `credit`. */
const snap = ({ enc }: EncSim): Snap => [enc.player.energy, enc.piles.hand.length, placedOn(enc), enc.turnState.spendDelta + enc.encounterSpendDelta, enc.enemies.filter((e) => e.intent?.hesitate === true).length, enc.enemies.reduce((n, e) => n + Math.max(0, e.hp) + e.block, 0), enc.player.block, enc.piles.exhausted.length, enc.enemies.length];

function credit(key: string, op: Op, d: Snap): void {
  const [energy, hand, placed, limit, held, foes, block, exhausted, standing] = d as readonly [number, number, number, number, number, number, number, number, number];
  const x = at(key);
  if (energy > 0) x.energy += energy;
  if (hand > 0) { if (op.op === "takeBack" || op.op === "giveBack") x.back += hand; else x.draws += hand; }
  if (placed > 0) x.fills += placed;
  if (op.op === "spendLimit") x.limit += limit;
  if (held > 0) x.held += held;
  if (op.op === "flee" || op.op === "takeAway") x.out -= standing;
  if (op.op === "damage" && foes < 0) x.damage -= foes;
  if (block > 0) x.block += block;
  if (exhausted > 0) x.exhausted += exhausted;
}

/** What a count usually comes to as a card is played, how often a condition holds where a card asks it, and how often a turn each thing happens that a Habit or a keepsake waits for: sum and number. What tools/acts/table.ts reads a card's words with. */
const usual: Record<string, [number, number]> = {};
const note = (key: string, x: number): void => { const u = (usual[key] ??= [0, 0]); u[0] += x; u[1]++; };
const COUNTS: readonly Count[] = [...(["windowSize", "drunk", "enemies", "beaten", "aboutToAttack", "quiet", "blows", "met", "comingIn", "turn", "pairedInHand", "inHand", "filledSteps", "stepsLeft", "symbolsOnCase", "spentThisEncounter", "spendLimit", "block", "playedThisTurn", "scriedThisEncounter", "exhausted", "energy", "drinksThisEncounter"] as const).map((count) => ({ count }) as Count), { count: "differentSymbols", in: "otherCards" }, { count: "differentSymbols", in: "hand" }, { count: "differentSymbols", in: "window" }, { count: "statusStacks", status: "grit", target: { sel: "player" } }, { count: "playedThisTurn", only: "drink" }, { count: "exhausted", in: "turn" }];
/** The counts that are read of whoever the card is aimed at. */
const OF_TARGET: readonly Count[] = [...(["exposed", "shaken", "bleeding"] as const).map((status): Count => ({ count: "statusStacks", status, target: { sel: "chosen" } })), { count: "differentStatusesOn", target: { sel: "chosen" } }, { count: "blow", target: { sel: "chosen" } }];

let inner: number[] | null = null;
function watched(game: Game): Game {
  const ops = Object.fromEntries(Object.entries(game.rules.ops).map(([kind, mod]) => [kind, {
    ...mod,
    execute: (op: Op, ctx: EffectCtx, es: EncSim): void => {
      if (op.op === "if" && ctx.source.src === "card") note(`if:${JSON.stringify(op.cond)}`, evalCondition(es, op.cond, ctx) ? 1 : 0);
      const before = snap(es); const outer = inner; const mine: number[] = before.map(() => 0);
      inner = mine;
      (mod as { execute: (op: Op, ctx: EffectCtx, es: EncSim) => void }).execute(op, ctx, es);
      const moved = snap(es).map((n, i) => n - before[i]!);
      if (outer !== null) moved.forEach((n, i) => { outer[i]! += n; });
      inner = outer;
      const src = ctx.source.src;
      if (src === "card" || src === "habit" || src === "relic") credit(keyOf(es, ctx.source), op, moved.map((n, i) => n - mine[i]!));
    },
  }]));
  return { ...game, rules: { ...game.rules, ops: ops as unknown as Game["rules"]["ops"] } };
}
const noir = watched(pack);

const flat = (xs: readonly unknown[], out: GameEvent[] = []): GameEvent[] => { for (const x of xs as { children?: unknown[] }[]) if (x.children !== undefined) flat(x.children, out); else out.push(x as GameEvent); return out; };
const simOf = (state: GameState): EncSim => encSim({ game: noir, state, log: createLog(false) } as never);

/** What stands by itself each turn: a keepsake's or a Habit's energy, cards and pitches. */
function standing(es: EncSim, first: boolean, last: boolean): void {
  const of = [...es.run.relics.map((r) => ({ key: `relic:${r}`, src: { src: "relic", relic: r } as EffectSource, p: noir.content.relics[r]!.passives })),
    ...es.enc.piles.habits.flatMap((uid) => { const c = es.run.deck[uid]!; const d = cardDef(noir.content, c.card); return d.type === "habit" ? [{ key: nameOf(es.run, uid), src: { src: "habit", card: uid } as EffectSource, p: (c.tier > 0 ? d.upgraded : d.base).passives }] : []; })];
  for (const { key, src, p } of of) for (const m of p.statics) {
    if (!("delta" in m) || m.delta === undefined || m.mod === "economy") continue;
    if ("when" in m && m.when !== undefined && !evalCondition(es, m.when, { source: src, target: null, subject: null, paired: false })) continue;
    if (first && m.mod === "energyPerTurn") at(key).energy += m.delta;
    if (first && m.mod === "drawPerTurn") at(key).draws += m.delta;
    if (last && m.mod === "spendLimitAlways") at(key).limit += m.delta;
  }
}

type Shown = { readonly uid: number; readonly swings: boolean };
const ready = (es: EncSim): Shown[] => es.enc.enemies.filter((e) => e.intent !== null && !e.intent.hesitate && !e.justIn).map((e) => ({ uid: e.uid, swings: aboutToAttack(es, e) }));

/** How often each thing happened, over all the turns counted. */
const happened: Record<string, number> = {};
let turnsOver = 0;
const does = (state: GameState, uid: CardUid, kind: string): boolean => opsIn(faceOf(noir, state.run, uid)?.effect ?? []).some((op) => op.op === kind);

const say = (o: Fight | Choice | Run): void => console.log(JSON.stringify(o));
const JUNK = (run: RunState, uid: CardUid): boolean => noir.content.cards[run.deck[uid]!.card]?.type === "junk";

type Played = { readonly row: string; readonly s: number; readonly seed: number; readonly won: boolean; readonly keys: readonly string[] };
function replay(r: Played): void {
  let state = newRun(noir, { seed: seed(r.seed), difficulty: "hard" });
  let f: Fight | null = null, shown: Shown[] = [], fights = 0, bought: Choice | null = null;
  did = {};
  const who = { row: r.row, s: r.s, won: r.won };
  for (const key of r.keys) {
    const { screen, run } = state;
    const enc = screen.screen === "encounter" ? screen.enc : null;
    if (enc !== null && f === null) {
      const c = caseDef(noir.content, enc.caseId);
      if (process.env["BOARDS"] !== undefined) appendFileSync(process.env["BOARDS"], `${JSON.stringify({ s: r.s, row: r.row, act: run.act, day: run.day, c: enc.caseId, kind: c.tier, run })}\n`);
      f = { is: "fight", ...who, act: run.act, day: run.day, c: enc.caseId, tier: c.tier, way: "?", lost: false, hp0: run.hp, hp1: run.hp, turns: 1, plays: 0, pitched: 0, both: 0, full: 0, free: 0, energy: enc.player.energy, energyLeft: 0, drawn: enc.piles.hand.length, cardsLeft: 0, pitchLeft: 0, placed: 0, lostSymbols: 0, damage: 0, block: 0, shown: 0, swings: 0, made: 0, swung: 0, down: 0, stopped: 0, closed: 0, neverCame: 0, deck: Object.values(run.deck).filter((x) => x.lifetime === "run").length, relics: run.relics.length, by: did };
      const es = simOf(state); standing(es, true, false); shown = ready(es); f.shown += shown.length; f.swings += shown.filter((x) => x.swings).length;
    }
    const legal = legalAction(noir, state, key);
    if (legal === null) throw new Error(`${r.s}: ${key} is refused`);
    const a = legal.action;
    // What a keepsake does as a case starts happens in the step that starts it.
    if (enc === null) did = {};
    let after: Shown[] | null = null;
    if (f !== null && enc !== null && a.t === "endTurn") {
      const es = simOf(state); standing(es, false, true);
      const limit = spendLimit(es); const spends = (a.payload.match(/[0-9]+/g) ?? []).length;
      const held = enc.piles.hand.filter((h) => !JUNK(run, h.uid)).length;
      f.energyLeft += enc.player.energy; f.pitched += spends; f.both += enc.turnState.bothPlayed.length; f.pitchLeft += limit - spends; f.cardsLeft += held - spends; if (spends >= Math.min(limit, held)) f.full++;
    }
    if (enc !== null && a.t === "play") {
      const es = simOf(state); const ctx: EffectCtx = { source: { src: "card", card: a.card, attack: false }, target: a.target, subject: null, paired: false };
      for (const of of a.target === null ? COUNTS : [...COUNTS, ...OF_TARGET]) note(`of:${JSON.stringify(of)}`, evalAmount(es, { base: 0, per: 1, of }, ctx));
      note("paired", enc.piles.hand.find((h) => h.uid === a.card)?.paired === true ? 1 : 0);
    }
    const alive = enc === null ? [] : enc.enemies.map((e) => e.uid as number);
    const res = step(noir, state, a, {
      events: true,
      betweenTurns: (es: EncSim) => {
        after = ready(es);
        for (const h of es.enc.piles.hand) {
          at(nameOf(es.run, h.uid)).kept += 1;
          for (const x of es.run.relics) if (noir.content.relics[x]!.passives.statics.some((m) => m.mod === "endOfTurnKeep")) at(`relic:${x}`).kept += 1;
          for (const u of es.enc.piles.habits) { const c = es.run.deck[u]!; const d = cardDef(noir.content, c.card); if (d.type === "habit" && (c.tier > 0 ? d.upgraded : d.base).passives.statics.some((m) => m.mod === "endOfTurnKeep")) at(nameOf(es.run, u)).kept += 1; }
        }
      },
    });
    if (!res.ok) throw new Error(`${r.s}: ${key} was refused`);
    const events = flat(res.events);
    if (f !== null && enc !== null && a.t === "endTurn") { const spent = new Set(events.flatMap((e) => (e.e === "spent" ? e.cards.map(Number) : []))); for (const h of enc.piles.hand) if (!spent.has(h.uid as number)) at(nameOf(run, h.uid)).left++; }
    if (f !== null && enc !== null) {
      if (a.t === "play") { f.plays++; for (const [kind, what] of [["drink", "drinkPlayed"], ["scry", "scried"]] as const) if (does(state, a.card, kind)) happened[what] = (happened[what] ?? 0) + 1; if (enc.piles.hand.find((h) => h.uid === a.card)?.paired === true) happened["pairedPlayed"] = (happened["pairedPlayed"] ?? 0) + 1; const paid = events.find((e) => e.e === "energy"); const x = at(nameOf(run, a.card)); x.plays++; if (paid?.e === "energy" && paid.delta < 0) x.paid -= paid.delta; else f.free++; }
      if (a.t === "endTurn" || res.state.screen.screen !== "encounter") turnsOver++;
      for (const e of events) {
        const what = e.e === "stepFilled" ? "playerStepFilled" : e.e === "defeated" ? "enemyDefeated" : e.e === "paired" ? "cardDrawnPaired" : e.e === "arrived" ? "enemyArrived" : e.e === "status" && e.delta > 0 ? `status:${e.unit.unit}:${e.status}` : e.e === "hunch" || e.e === "floor" ? e.e : null;
        if (what !== null) happened[what] = (happened[what] ?? 0) + 1;
        if (e.e === "spent") for (const u of e.cards) { const shows = faceOf(noir, run, u)?.symbols ?? (noir.content.cards[run.deck[u]?.card as never] as { symbols?: readonly string[] } | undefined)?.symbols ?? []; happened["cardSpent"] = (happened["cardSpent"] ?? 0) + 1; for (const y of new Set(shows)) happened[`cardSpent:${y}`] = (happened[`cardSpent:${y}`] ?? 0) + 1; }
        if (e.e === "energy" && e.delta > 0) f.energy += e.delta;
        if (e.e === "cardMoved" && e.to === "hand") { f.drawn++; if (e.from === "discard" || e.from === "resolving") at(nameOf(res.state.run, e.card)).back++; }
        if (e.e === "cardMoved" && e.from === "resolving" && (e.to === "window" || e.to === "unseen")) at(nameOf(res.state.run, e.card)).back++;
        if (e.e === "spent") for (const u of e.cards) at(nameOf(run, u)).pitched++;
        if (e.e === "placed") f.placed += e.n;
        if (e.e === "symbolsLost") f.lostSymbols += e.n;
        if (e.e === "hunch") at("rule:hunch").fills += e.wilds;
        if (e.e === "floor") at("rule:floor").fills += e.wilds;
        if (e.e === "hit" && e.target.unit === "enemy") f.damage += e.amount;
        if (e.e === "block" && e.unit.unit === "player" && e.delta > 0) f.block += e.delta;
        if (e.e === "hp" && e.unit.unit === "player") f.hp1 = e.after;
      }
      const next = res.state.screen;
      const goesOn = next.screen === "encounter" && next.enc.key === enc.key;
      const done = after as Shown[] | null;
      if (a.t === "endTurn" || !goesOn) {
        const fell = new Set(events.flatMap((e) => (e.e === "defeated" ? [e.enemy as number] : [])));
        for (const x of shown) {
          if (done?.some((y) => y.uid === x.uid) === true) { f.made++; if (x.swings) f.swung++; }
          else if (!alive.includes(x.uid) || fell.has(x.uid)) f.down++;
          else if (done === null && enc.enemies.find((e) => e.uid === x.uid)?.intent?.hesitate !== true) f.closed++;
          else f.stopped++;
        }
        happened["enemyAttacked"] = (happened["enemyAttacked"] ?? 0) + (done?.filter((x) => x.swings).length ?? 0);
        shown = [];
      }
      if (!goesOn) {
        f.lost = res.state.run.hp <= 0; f.way = f.lost ? "lost" : (res.state.run.lastEncounter?.way ?? "?"); f.turns = enc.turn; if (f.lost) f.hp1 = 0;
        f.neverCame = enc.waves.reduce((n, w, i) => n + (w.came === 0 ? (caseDef(noir.content, enc.caseId).waves[i]?.enemies.length ?? 0) : 0), 0);
        f.by = Object.fromEntries(Object.entries(did).map(([k, v]) => [k, Object.fromEntries(DIDS.filter((d) => v[d] !== 0).map((d) => [d, v[d]]))])) as unknown as Record<string, Did>;
        say(f); f = null; fights++;
      } else if (a.t === "endTurn") {
        const es = simOf(res.state); standing(es, true, false); shown = ready(es); f.shown += shown.length; f.swings += shown.filter((x) => x.swings).length;
      }
    } else {
      const base = { is: "choice" as const, ...who, act: run.act, day: run.day, gold: run.gold, hp: run.hp };
      if (screen.screen === "reward") {
        const q = screen.queue[0];
        if (q !== undefined && "options" in q) say({ ...base, what: q.choice === "card" ? "card" : q.choice, of: q.options.map((o) => (typeof o === "string" ? o : "card" in o && typeof o.card === "string" ? `${o.card}${(o as { tier: number }).tier > 0 ? "+" : ""}` : JSON.stringify(o))), took: a.t === "takeCard" ? [a.card] : a.t === "takeRelic" ? [a.relic] : a.t === "takeThing" ? [String(a.at)] : [] });
      } else if (screen.screen === "fence") {
        bought ??= { ...base, what: "shop", of: [...screen.stock.cards.map((c) => c.offer.card), ...screen.stock.relics.map((x) => x.relic), "removal"], took: [] };
        if (a.t === "buyCard") bought.took.push(a.card); else if (a.t === "buyRelic") bought.took.push(a.relic); else if (a.t === "removeCard") bought.took.push("removal"); else if (a.t === "leaveFence") { say(bought); bought = null; }
      } else if (screen.screen === "study") {
        if (a.t === "upgrade") say({ ...base, what: "study", of: [], took: [run.deck[a.card]!.card] });
      } else if (a.t === "offDuty") say({ ...base, what: "day off", of: ["rest", "study", "fence"], took: [a.what] });
      else if (a.t === "mech") say({ ...base, what: "caller", of: [], took: [a.payload] });
      else if (a.t === "follow") say({ ...base, what: "lead", of: run.leads.map((l) => l.lead), took: [a.lead] });
    }
    state = res.state;
  }
  say({ is: "run", ...who, act: state.run.act, day: state.run.day, fights });
}

/** tools/level/keys.ts stops a run after so many keys: in a room with nobody in it and no clock, a test player may sit for ever. */
const NEVER_ENDED = 20000;
for (const file of process.argv.slice(2)) for (const line of readFileSync(file, "utf8").split("\n")) {
  if (!line.startsWith("{")) continue;
  const r = JSON.parse(line) as Played;
  if (r.keys.length >= NEVER_ENDED) console.error(`${r.row} ${r.s} never ended a fight, and is left out`); else replay(r);
}
console.log(JSON.stringify({ is: "usual", counts: Object.fromEntries(Object.entries(usual).map(([k, [x, n]]) => [k, [Math.round((100 * x) / n) / 100, n]])), aTurn: Object.fromEntries(Object.entries(happened).map(([k, n]) => [k, Math.round((100 * n) / turnsOver) / 100])), turns: turnsOver }));
