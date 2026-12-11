// X4's fixture game: the scaffold's pack (harness/scaffold/content) with two modules written only against the mechanic
// contract (core mechanic.ts), small and odd on purpose, unlike the first game's spend and the second game's course.
//
// `cairn`, the defining module. No pool to spend: as the turn ends you stack up to three cards from your hand, bottom
// first, and the stack is worked once. A stone weighs its place in the stack times one more than its tier. An attack
// card strikes the front enemy for three times its weight; any other card raises the cairn by its weight. The cairn
// stands for the fight and takes hits on you before Block: a hit flagged `topple` strikes it twice as hard, one flagged
// `over` passes it, and one flagged `dark` meets no Block. While it stands 5 or taller you draw one more card; while it stands under 4, the last of two or
// more enemies hides its intent behind it. Each fight's stones are carried in the run, and the cairn pays its height in
// gold as the fight closes.
//
// Between fights (X4b's hub) the mason takes MASON of the act's stones carried out and raises one card a tier, attacks
// first; it lists nothing while the stones are short.
//
// `echo`, the risk module. It hears the cairn's public events as the turn ends: each 6 the cairn stacks (its `stacked`
// event, by weight) tells of something coming, which arrives at the next turn's start. A strike is not heard. It keeps what it heard in the
// run, by act. It writes its own state and arrivals, never the cairn's.
//
// Each states what its state is worth at a search's leaf (X4b `value`), sized from these rules and the content's
// numbers, not fitted: a stone stacked is carried out (ten start a later cairn 2 tall, which takes 2 of a later fight's
// hits: STONE_WORTH), and the cairn's height is paid in gold (a dollar at a tenth of an HP, as the first game's leaf
// reads an optional step's gold); a told arrival costs what a dummy hits for while a stack fells it (arrivalCost).

import type { CardDef, CardUid, CaseDef, EncSim, EnemyDef, EnemyUid, Game, IncomingHit, Json, Mechanic, PayloadFire, RunState } from "@yard/core";
import { CHASSIS_WORDS, actionId, addEnemy, arrivalOrigin, caseId, cardDef, dealHit, deckCards, defOf, emitMech, enemyId, gainGold, indexById, raiseTier, topTier } from "@yard/core";
import { SCAFFOLD_PREFIX, game as scaffold } from "../../../../harness/scaffold/content/index.ts";

/** Stones a stack holds at most. */
export const WIDTH = 3;

const id = (s: string): string => `${SCAFFOLD_PREFIX}${s}`;
export const DUMMY = enemyId(id("dummy"));
export const TOPPLER = enemyId(id("toppler"));
export const LOBBER = enemyId(id("lobber"));
export const CHILLER = enemyId(id("chiller"));
export const TENDER = enemyId(id("tender"));
/** What the Tender mends the dummy each turn (X4c: an enemy's `mend`). */
export const TEND = 5;

// ---------------------------------------------------------------------------
// cairn

export type CairnState = { height: number; stacked: number };
export type CairnRun = { readonly act: number; readonly stones: number };

/** The stack a payload names, bottom first: card uids joined by commas; "" stacks nothing. Null when the text is not one. */
export function stackOf(payload: string): CardUid[] | null {
  if (payload === "") return [];
  const parts = payload.split(",");
  if (!parts.every((p) => /^[1-9][0-9]{0,8}$/.test(p))) return null;
  return parts.map((p) => Number(p) as CardUid);
}

const stackable = (es: EncSim): CardUid[] => es.enc.piles.hand.map((h) => h.uid).filter((uid) => defOf(es.game, es.run, uid).type !== "junk");

/** Every stack one stone taller: each card in hand not stacked yet, put under, between or on the stones (growth in every order). */
export function growStack(es: EncSim, payload: string): string[] {
  const stack = stackOf(payload) ?? [];
  if (stack.length === 0 || stack.length >= WIDTH) return [];
  const out: string[] = [];
  for (const u of stackable(es)) {
    if (stack.includes(u)) continue;
    for (let i = 0; i <= stack.length; i++) out.push([...stack.slice(0, i), u, ...stack.slice(i)].join(","));
  }
  return out;
}

/** The fixture's growth before it grew in every order: a stone put on top only (grow-order.test.ts's one-order module). */
export function growStackUpward(es: EncSim, payload: string): string[] {
  const stack = stackOf(payload) ?? [];
  if (stack.length === 0 || stack.length >= WIDTH) return [];
  return stackable(es)
    .filter((u) => !stack.includes(u))
    .map((u) => `${payload},${u}`);
}

/** A card's weight on the cairn by its own data (X4b: CardDef.mech), 1 when it states none. */
const heft = (def: CardDef): unknown => (def.type === "junk" ? undefined : (def.mech?.["cairn"] as { heft?: unknown } | undefined)?.heft);

/** A stone's weight: its place in the stack (from 1) times one more than its card's tier, times its card's heft. */
export const weightOf = (es: EncSim, uid: CardUid, place: number): number => place * (1 + (es.run.deck[uid]?.tier ?? 0)) * ((heft(defOf(es.game, es.run, uid)) as number | undefined) ?? 1);

/** An enemy that climbs the cairn by its nature (X4b: EnemyDef.mech): its hits pass over it, as an `over` hit does. */
const climbs = (es: EncSim, source: IncomingHit["source"]): boolean =>
  source.src === "enemy" && (es.game.content.enemies[es.enc.enemies.find((e) => e.uid === source.enemy)?.enemy ?? ("" as never)]?.mech?.["cairn"] as { climbs?: boolean } | undefined)?.climbs === true;

const cairnState = (s: Json): CairnState => s as unknown as CairnState;

/**
 * The stack worked once, bottom first, until the fight ends: each stone's event says what it is about (HG: its card, its
 * place from 0, the enemy a strike hits). `fired`, the forecast's ear, hears each stone as it is worked.
 */
function workStack(es: EncSim, c: CairnState, stack: readonly CardUid[], fired?: (fire: PayloadFire) => void): void {
  stack.forEach((uid, i) => {
    if (es.enc.outcome !== null) return;
    fired?.({ at: i, card: uid, tier: es.run.deck[uid]?.tier ?? 0, times: 1 });
    const weight = weightOf(es, uid, i + 1);
    if (defOf(es.game, es.run, uid).type === "attack") {
      const front = es.enc.enemies[0];
      emitMech(es, "cairn", "struck", weight, undefined, front === undefined ? { card: uid, block: i } : { card: uid, block: i, foe: front.uid });
      if (front !== undefined) dealHit(es, { src: "card", card: uid, attack: true }, { unit: "player" }, { unit: "enemy", uid: front.uid }, 3 * weight, true);
    } else {
      c.height += weight;
      c.stacked += weight;
      emitMech(es, "cairn", "stacked", weight, undefined, { card: uid, block: i });
    }
  });
}

/** A stone carried out, in HP: ten start a later fight's cairn 2 tall, which takes 2 HP of that fight's hits. */
export const STONE_WORTH = 2 / 10;
/** A dollar, in HP: the first game's leaf reads an optional step's gold so (sim eval.ts optionalGold). */
export const GOLD_WORTH = 0.1;

/** The cairn's words for a card's tier, 0 to the fixture's top tier, 2 (X4c). */
export const TIER_WORDS = ["rough", "dressed", "carved"] as const;

/** Stones the mason takes to raise one card a tier, between fights. */
export const MASON = 6;

export const cairn: Mechanic = {
  id: "cairn",
  role: "defining",
  secondWay: false,
  writes: ["cairn"],
  tuning: { width: WIDTH, tallDraw: 5, hidesUnder: 4 },
  rules: [
    { id: "cairn.stack", text: "As your turn ends, stack up to 3 cards from your hand, bottom first. A stone weighs its place times one more than its tier." },
    { id: "cairn.work", text: "An attack card strikes the front enemy for 3 times its weight; any other card raises the cairn by its weight." },
    { id: "cairn.stands", text: "The cairn takes hits on you before Block. Topple strikes it twice as hard; over passes it." },
  ],
  check: (game) => [
    ...(game.content.tuning.topTier === undefined ? [{ code: "cairn.tier", path: "tuning.topTier", message: "the cairn weighs tiers: set a top tier" }] : []),
    // A card's heft, where it states one, is a whole number of 1 or more.
    ...Object.values(game.content.cards).flatMap((d) => {
      const h = heft(d);
      return h === undefined || (Number.isInteger(h) && (h as number) >= 1) ? [] : [{ code: "cairn.heft", path: `cards.${d.id}.mech.cairn.heft`, message: `${d.name}'s heft is not a whole number of 1 or more` }];
    }),
  ],
  init: (_es, run) => ({ height: run !== null && (run as unknown as CairnRun).stones >= 10 ? 2 : 0, stacked: 0 }),
  run: {
    init: (_game, run) => ({ act: run.act, stones: 0 }),
    close: (es, s, r) => {
      const c = cairnState(s);
      const prev = r as unknown as CairnRun;
      // The cairn's reward as the fight closes: its height in gold, paid at once as the case's own gold is (rule 43).
      gainGold(es, c.height);
      return { act: es.run.act, stones: (prev.act === es.run.act ? prev.stones : 0) + c.stacked };
    },
  },
  hub: {
    menu: (game, run, r) => {
      const stones = r === null ? 0 : (r as unknown as CairnRun).stones;
      if (stones < MASON) return [];
      const cards = deckCards(run).filter((c) => c.tier < topTier(game) && cardDef(game.content, c.card).type !== "junk");
      const attack = (c: (typeof cards)[number]) => (cardDef(game.content, c.card).type === "attack" ? 0 : 1);
      return [...cards]
        .sort((a, b) => attack(a) - attack(b) || a.tier - b.tier || a.uid - b.uid)
        .map((c) => ({ payload: String(c.uid), name: `raise ${cardDef(game.content, c.card).name} #${c.uid} to tier ${c.tier + 1}`, price: `${MASON} stones` }));
    },
    apply: (sim, r, payload) => {
      raiseTier(sim, Number(payload) as CardUid);
      const prev = r as unknown as CairnRun;
      emitMech(sim, "cairn", "raised", 1);
      return { act: prev.act, stones: prev.stones - MASON };
    },
  },
  hooks: {
    turnStart: (es, s) => emitMech(es, "cairn", "stands", cairnState(s).height),
    turnEnd: (es, s, end) => workStack(es, cairnState(s), stackOf(end.payload) ?? []),
  },
  canPlay: () => "a card is stacked on the cairn as the turn ends, not played",
  // The cairn fires every card that is not Junk, so it words them (X4b): a face's own operations are not what it does here.
  cardText: (game, card, tier) => {
    if (card.type === "junk") return null;
    const per = 1 + tier;
    return card.type === "attack" ? `Stacked, it strikes the front enemy for ${3 * per} times its place.` : `Stacked, it raises the cairn ${per} times its place.`;
  },
  endTurn: {
    none: () => "",
    // It lists the empty stack and each one-stone stack; any stack `problem` passes is taken (ask T3-contract 2).
    menu: (es) => ["", ...stackable(es).map(String)],
    problem: (es, payload) => {
      const stack = stackOf(payload);
      if (stack === null) return `"${payload}" is not a stack: card uids joined by commas, bottom first`;
      if (stack.length > WIDTH) return `the cairn takes at most ${WIDTH} stones a turn`;
      if (new Set(stack).size !== stack.length) return "a card is stacked once";
      const can = new Set(stackable(es));
      return stack.every((u) => can.has(u)) ? null : "only cards in your hand that are not Junk are stacked";
    },
    name: (payload, card) => {
      const stack = stackOf(payload) ?? [];
      return stack.length === 0 ? "end turn" : `stack ${stack.map(card).join(", then ")}`;
    },
    cards: (payload) => stackOf(payload) ?? [],
    // A stack typed in `name`'s words, read back (T5's member): "stack A #1, then B #2".
    read: (typed, card) => {
      const t = typed.trim();
      if (t.toLowerCase() === "end turn") return "";
      const m = /^stack (.+)$/i.exec(t);
      if (m === null) return null;
      const uids = m[1]!.split(/, then /i).map((n) => card(n.trim()));
      return uids.some((u) => u === null) ? { refused: "a stone named is not in your hand" } : uids.join(",");
    },
    // HG: the stack worked on the copy the runner gives, each stone heard as it is worked.
    forecast: (es, payload) => {
      const fires: PayloadFire[] = [];
      workStack(es, cairnState(es.enc.mech?.["cairn"] ?? null), stackOf(payload) ?? [], (f) => void fires.push(f));
      return fires;
    },
    // A stack grows by a stone put in every place, under, between and on the stones in it (X4-contract.md, "Growth in
    // every order"): a guard is worth little alone and pays by lifting the strike stacked on it, so a stack grown only
    // upward lost the guard to the beam before the strike came (grow-order.test.ts).
    search: { seeds: (es) => ["", ...stackable(es).map(String)], grow: (es, payload) => growStack(es, payload) },
  },
  beforeBlock: (es, s, hit) => {
    const c = cairnState(s);
    // A hit out of the dark meets no Block, cairn or none.
    const block = !hit.flags.includes("dark");
    if (c.height <= 0 || hit.flags.includes("over") || climbs(es, hit.source)) return { pass: hit.amount, block };
    const twice = hit.flags.includes("topple");
    const strike = twice ? 2 * hit.amount : hit.amount;
    const took = Math.min(c.height, strike);
    c.height -= took;
    emitMech(es, "cairn", "took", took);
    return { pass: hit.amount - (twice ? Math.ceil(took / 2) : took), block };
  },
  draw: (_es, s, chassis) => (cairnState(s).height >= 5 ? chassis + 1 : chassis),
  // A foe's chill (X4b: an enemy's `mech` operation) takes the cairn down by its number, with no hit.
  enemyOp: {
    apply: (es, s, ev, n) => {
      if (ev !== "chill") return;
      const c = cairnState(s);
      const took = Math.min(c.height, n);
      c.height -= took;
      emitMech(es, "cairn", "chilled", took);
    },
    text: (ev, n) => (ev === "chill" ? `chills the cairn ${n}` : ev),
  },
  // Its words for a card's tier (X4c): a stone is rough, dressed or carved; a card reads "Scaffold Strike (dressed)".
  tierWord: (tier) => TIER_WORDS[Math.min(tier, TIER_WORDS.length - 1)]!,
  // Its words for its events in the narration (X4b).
  tell: (ev) => (ev.ev === "stacked" ? `The cairn rises ${ev.n}.` : ev.ev === "chilled" ? `The chill takes ${ev.n} off the cairn.` : null),
  // What the stones are worth past the leaf: those stacked this fight are carried out, and the height is paid in gold.
  // Both are carried into the run, so both are priced at the game's `runWorth` (HS-a).
  value: (_es, s, runWorth = 1) => runWorth * (STONE_WORTH * cairnState(s).stacked + GOLD_WORTH * cairnState(s).height),
  intentHidden: (es, s, enemy) => {
    const last = es.enc.enemies.at(-1);
    return es.enc.enemies.length > 1 && last !== undefined && last.uid === enemy && cairnState(s).height < 4;
  },
  observe: (_es, s) => ({ height: cairnState(s).height }),
  narrate: (view) => [`Cairn: ${(view as { height: number }).height} tall`],
};

// ---------------------------------------------------------------------------
// echo

export type EchoState = { noise: number; owed: number; arrived: number };
export type EchoRun = { readonly act: number; readonly heard: number };

const echoState = (s: Json): EchoState => s as unknown as EchoState;

/** Noise to one arrival. */
export const ECHO_STEP = 6;

/** Noise to one arrival in this fight: the case's own (X4b: CaseDef.mech), else ECHO_STEP. */
const stepOf = (es: EncSim): number => (es.game.content.cases[es.enc.caseId]?.mech?.["echo"] as { step?: number } | undefined)?.step ?? ECHO_STEP;

/**
 * What a told arrival costs, in HP: the dummy's mean hit for each turn it stands, at a full stack of strikes (weights 1,
 * 2 and 3, three times each: 18) a turn. Read from the content, so a dearer dummy is a dearer tell.
 */
export function arrivalCost(es: EncSim): number {
  const def = es.game.content.enemies[DUMMY]!;
  const num = (a: number | { readonly base: number }): number => (typeof a === "number" ? a : a.base);
  const hits = def.pattern.actions.map((a) => a.effect.reduce((n, op) => n + (op.op === "attack" ? num(op.amount) * num(op.times) : 0), 0));
  const mean = hits.reduce((a, b) => a + b, 0) / Math.max(1, hits.length);
  return mean * Math.ceil(def.hp / 18);
}

export const echo: Mechanic = {
  id: "echo",
  role: "risk",
  secondWay: false,
  writes: ["echo", "arrivals"],
  tuning: { step: ECHO_STEP },
  rules: [
    { id: "echo.hear", text: "Each 6 the cairn stacks is heard: at the next turn's start something arrives." },
    { id: "echo.room", text: "A cleared room does not wait for what the echo told, and does not bring it in." },
  ],
  check: () => [],
  init: (es, run) => {
    const r = run as unknown as EchoRun | null;
    return { noise: r !== null && r.act === es.run.act ? r.heard % stepOf(es) : 0, owed: 0, arrived: 0 };
  },
  run: {
    init: (_game, run) => ({ act: run.act, heard: 0 }),
    close: (es, s, r) => {
      const prev = r as unknown as EchoRun;
      return { act: es.run.act, heard: (prev.act === es.run.act ? prev.heard : 0) + echoState(s).arrived };
    },
  },
  hooks: {
    // Ask 8: it bills at the turn's start, before the cairn's own start.
    turnStart: (es, s) => {
      const e = echoState(s);
      if (e.owed === 0) return;
      e.owed = 0;
      e.arrived += 1;
      addEnemy(es, DUMMY, { origin: arrivalOrigin(es, DUMMY), cast: null, ownStep: null, from: null });
      emitMech(es, "echo", "arrived", 1);
    },
    // Ask 8: it hears the cairn's events of this turn end, after the cairn has worked.
    turnEnd: (es, s, end) => {
      const e = echoState(s);
      for (const ev of end.heard) if (ev.by === "cairn" && ev.ev === "stacked") e.noise += ev.n;
      if (e.noise >= stepOf(es) && e.owed === 0) {
        e.noise -= stepOf(es);
        e.owed = 1;
        emitMech(es, "echo", "told", 1);
      }
    },
  },
  // An arrival told and not yet come is a cost the leaf's enemy turn has not met: it comes at the next turn's start.
  // A room cleared first is won, and what was told never comes: it costs nothing then (echo.room).
  value: (es, s) => (es.enc.outcome === "victory" ? 0 : -echoState(s).owed * arrivalCost(es)),
  observe: (_es, s) => ({ owed: echoState(s).owed }),
  narrate: (view) => ((view as { owed: number }).owed > 0 ? ["Something answers the echo."] : []),
  // HG: what it told and has not brought in.
  coming: (_es, s) => echoState(s).owed,
};

// ---------------------------------------------------------------------------
// The game

const swing = (name: string, amount: number, flags?: readonly string[]): EnemyDef["pattern"]["actions"][number] => ({
  id: actionId(name.toLowerCase()),
  name,
  effect: [flags === undefined ? { op: "attack", amount, times: 1 } : { op: "attack", amount, times: 1, flags }],
  how: "fist",
});

const enemy = (key: typeof TOPPLER, name: string, hp: number, action: EnemyDef["pattern"]["actions"][number]): EnemyDef => ({
  id: key,
  name,
  acts: [1],
  role: "regular",
  hp,
  pattern: { actions: [action], opener: [], then: { kind: "cycle", order: [action.id] }, swaps: [] },
  triggers: [],
});

const base = scaffold.content;
/** A case with no step (X4b): a fight is won by clearing the room, at every tier (secondWay false). */
const cleared = (c: CaseDef): CaseDef => ({ ...c, beats: [] });
const FLAGS_CASE: CaseDef = cleared({ ...base.cases[caseId(id("first"))]!, id: caseId(id("flags")), name: "Fixture Flags", enemies: [{ enemy: TOPPLER, cast: null, ownStep: null }, { enemy: LOBBER, cast: null, ownStep: null }] });
/** A foe whose one move speaks to the cairn with no hit (X4b: an enemy's `mech` operation). */
const CHILL_CASE: CaseDef = cleared({ ...base.cases[caseId(id("first"))]!, id: caseId(id("chill")), name: "Fixture Chill", enemies: [{ enemy: CHILLER, cast: null, ownStep: null }] });
/** The dummy and a Tender that mends it each turn (X4c: an enemy's `mend`). */
const TEND_CASE: CaseDef = cleared({ ...base.cases[caseId(id("first"))]!, id: caseId(id("tend")), name: "Fixture Tend", enemies: [{ enemy: DUMMY, cast: null, ownStep: null }, { enemy: TENDER, cast: null, ownStep: null }] });

/**
 * The fixture game: the scaffold's content, two more foes and a case for their flags, a top tier of 2, and the two
 * modules. No pool to spend and no spend (X4b): no energy and a spend limit of 0, so no screen shows either.
 */
export const fixture: Game = {
  ...scaffold,
  // The chassis's own words, which the contract's tests of its text pin; a new game's (the scaffold's) are its own.
  words: CHASSIS_WORDS,
  content: {
    ...base,
    name: "x4-fixture",
    economy: { ...base.economy, energy: 0 },
    tuning: { ...base.tuning, topTier: 2, spendLimit: 0 },
    enemies: {
      ...base.enemies,
      ...indexById([
        enemy(TOPPLER, "Toppler", 20, swing("Shove", 4, ["topple"])),
        enemy(LOBBER, "Lobber", 20, swing("Lob", 3, ["over"])),
        enemy(CHILLER, "Chiller", 20, { id: actionId("chill"), name: "Chill", effect: [{ op: "mech", id: "cairn", ev: "chill", n: 2 }], how: "fist" }),
        enemy(TENDER, "Tender", 20, { id: actionId("tend"), name: "Tend", effect: [{ op: "mend", amount: TEND, target: { sel: "named", enemy: DUMMY } }], how: "fist" }),
      ]),
    },
    cases: { ...indexById(Object.values(base.cases).map(cleared)), ...indexById([FLAGS_CASE, CHILL_CASE, TEND_CASE]) },
  },
  rules: { ...scaffold.rules, mechanics: { defining: cairn, risk: echo } },
};

/** A module's state in a fight, typed. */
export const stateOf = <T>(es: EncSim, m: Mechanic): T => es.enc.mech![m.id] as unknown as T;
/** A module's state in the run, typed. */
export const runOf = <T>(run: RunState, m: Mechanic): T => run.mech![m.id] as unknown as T;
export type { EnemyUid };
