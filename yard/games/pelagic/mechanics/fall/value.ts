// The fall's worth to the players that search and draft, in health.
//
// A position is worth the health she is likely to end the fight with. So the rest of the fight is played out from it,
// roughly and in microseconds: the hunt does what its pattern says, turn by turn, its frenzy and the kin still to come with
// it; her floor strikes, guards, grows and sinks; her mana lays down her hand and then the middling card of her deck. What
// each card does in such a round was learned once by doing it (middling.ts). Nothing here knows a card or a hunt by name.
//
// It is read once the hunt's turn is over and before her next begins: what is only for this turn is already gone.

import type { ActionDef, CardId, EncSim, EnemyState, Game, RelicId } from "../../../../packages/core/src/index.ts";
import { actionDef, enemyDef, enemyId } from "../../../../packages/core/src/index.ts";
import type { Colour, FallCase, FallState, FoeEv, Follower, OwnRule } from "../types.ts";
import { COLOURS, FALL } from "../types.ts";
import { cardByUid, cardOf, caseOf, comesOn, faceAt, foeOf, idOf, keepsakeWords, moreCome, wholeCost } from "./data.ts";
import { allMine, cardsOwn, foeRead, has, hunterOf, keepsakeStatic, kinOf, kinPower, powerOf, toughnessOf } from "./floor.ts";
import { ROSE } from "./ledger.ts";
import type { Deeds, With, Yield } from "./middling.ts";
import { NOTHING, NOTHING_DONE, deedsOf, keepsakeInks, keepsakeYield, plus, priceOf } from "./middling.ts";
import { blindNext, costNow, eachRise, less, lostTo, offNow } from "./mana.ts";
import { BARE, DEAD, EATEN, HELD, IN_DARK, LIT, LOOSE, PACK, SHUT, WOKE, fallenOf, heldArms, ownHarder, ownNext, ownParts, reachOf, ringPlaces, strikesLeft } from "./own.ts";
import { OWN_TURNS, TURNED, onHealth, secondOf, soonerIn } from "./foes.ts";
import { bodyOf as ownBody, isPart, partsOf } from "./parts.ts";
import { deedDone } from "./run.ts";
import { fallTuning } from "./tuning.ts";
import { DRY, WAITS as HELD_MANA } from "./verbs/ground.ts";
import { SAILS } from "./verbs/index.ts";
import { bodyToJoin, willSwimOut } from "./verbs/join.ts";

/** Ten catch are about one health (sim EVAL_WEIGHTS.optionalGold). */
const CATCH = 0.1;
/** What the search's own leaf takes off for a foe that stands (sim EVAL_WEIGHTS.enemyHp, enemyAlive): given back here, where the foe is priced by what it will do. */
const CHASSIS = { health: 0.6, alive: 4 } as const;

// ---- the hunt, as its pattern has it ----------------------------------------------------------------------------------------

/** What a foe does in one turn. */
type Act = { readonly strikes: readonly { readonly n: number; readonly through: boolean; readonly own: boolean; readonly sword: boolean; readonly heavy: boolean; readonly squeeze: boolean }[]; readonly eats: number; readonly grows: number; readonly rakes: number; readonly tails: boolean; readonly stirs: number; readonly swallows: boolean };

function actOf(a: ActionDef): Act {
  const strikes: Act["strikes"][number][] = [];
  const n: Record<FoeEv, number> = { eat: 0, grow: 0, rake: 0, wait: 0, rest: 0, tail: 0, swallow: 0, air: 0, stir: 0, brood: 0 };
  for (const op of a.effect) {
    if (op.op === "attack" && typeof op.amount === "number") {
      const flags: readonly string[] = op.flags ?? [];
      // One that calls the smallest, or leaves nothing of what it hits, is met no better by a big body.
      for (let i = 0; i < Number(op.times ?? 1); i++) strikes.push({ n: op.amount, through: flags.includes("through"), own: flags.includes("beckon"), sword: flags.includes("sword"), heavy: flags.includes("heavy"), squeeze: flags.includes("squeeze") });
    } else if (op.op === "mech" && op.id === FALL && op.ev in n) n[op.ev as keyof typeof n] += op.ev === "swallow" || op.ev === "tail" ? 1 : Number(op.n);
  }
  return { strikes, eats: n.eat, grows: n.grow, rakes: n.rake, tails: n.tail > 0, stirs: n.stir, swallows: n.swallow > 0 };
}
/** `awake`: of a hunter that sleeps, its turns from the one it wakes on. `turned`: of a boss, its turns once its rule has turned the hunt; `answers`: what one whose light goes out strikes in that turn, beside its turn as written. */
type Pattern = { readonly opener: readonly Act[]; readonly cycle: readonly Act[]; readonly awake: readonly Act[]; readonly turned: readonly Act[]; readonly answers: Act["strikes"] };
const patterns = new WeakMap<object, Map<string, Pattern>>();
/** `own`: the turns a hunter has of its own at this difficulty. */
function patternRead(es: EncSim, enemy: string, own = false): Pattern {
  let of = patterns.get(es.game.content);
  if (of === undefined) patterns.set(es.game.content, (of = new Map()));
  const key = `${enemy} ${es.run.difficulty}${own ? " of its own" : ""}`;
  let p = of.get(key);
  if (p === undefined) {
    const { pattern } = enemyDef(es.game.content, enemyId(enemy));
    const read = (id: Parameters<typeof actionDef>[1]): Act => actOf(actionDef(pattern, id, es.run.difficulty));
    const as = own ? OWN_TURNS[es.run.difficulty] : "";
    const named = (which: string) => pattern.actions.flatMap((x) => (x.id.startsWith(`${as}${which}_`) && /_\d+$/.test(x.id) ? [x.id] : []));
    const opener = own ? named("turn") : pattern.opener;
    const then = own ? named("frenzy") : pattern.then.kind === "cycle" ? pattern.then.order : [];
    of.set(key, (p = { opener: opener.map(read), cycle: then.map(read), awake: pattern.actions.filter((x) => x.id.startsWith("turn_2_w")).map((x) => read(x.id)), turned: pattern.actions.filter((x) => x.id.startsWith(`${as}turned_`)).map((x) => read(x.id)), answers: pattern.actions.filter((x) => x.id === `${as}turn_2_${IN_DARK}`).flatMap((x) => read(x.id).strikes.slice(read(opener[1]!).strikes.length)) }));
  }
  return p;
}
const WAITS: Act = { strikes: [], eats: 0, grows: 0, rakes: 0, tails: false, stirs: 0, swallows: false };
const actAt = (p: Pattern, i: number): Act => (i < p.opener.length ? p.opener[i]! : (p.cycle[(i - p.opener.length) % Math.max(1, p.cycle.length)] ?? WAITS));


// ---- the rough fight ----------------------------------------------------------------------------------------------------------

type Body = {
  power: number;
  toughness: number;
  /** Food it needs to grow up, and the body it grows into. */
  young: number;
  readonly whole: { readonly power: number; readonly toughness: number } | null;
  /** Printed power: one that strikes more than once strikes with all it has grown each time. */
  readonly printed: number;
  readonly deeds: Deeds;
  stung: number;
  fresh: boolean;
  /** This round: it guards, or eats. */
  busy: boolean;
  /** The hunter's tail got it, or its hooks: it does nothing in the next round. */
  stunned?: boolean;
  /** It waited in the round before: it strikes twice in this one. */
  coiled?: boolean;
  /** The power that slime keeps from it until it eats. */
  slime?: number;
  /** What it costs to cast again after its next rise; null for one with no Rise. */
  up: number | null;
  /** The toughness its card joins with; null for one with no card. */
  readonly card: number | null;
};
/** One of the bodies of a hunter of several: what it strikes for as it is written, 0 for its own, whose turns are the hunter's; what it has left; and whether it is the brood. */
type Part = { readonly power: number; health: number; readonly own: boolean; readonly broods: boolean };
type Kin = { power: number; health: number; readonly pattern: Pattern; taken: number; tapped: boolean; readonly shell: number };
/** A card of her hand, as the rough fight casts it. */
type Held = { readonly cost: number; readonly pips: Partial<Record<Colour, number>>; readonly body: Body | null; readonly deeds: Deeds; readonly worth: number; /** In the ink it counts as every card still missing. */ readonly fills: boolean };
/** The middling card of what she will draw. */
type Mean = { readonly sources: number; readonly left: number; readonly cost: number; readonly bodies: number; readonly power: number; readonly toughness: number; readonly played: Yield; readonly stands: Deeds };

/** The body a hunter rises in when it falls, and the health each kin still beside it adds. */
type Rises = { readonly health: number; readonly each: number };
/** The body this hunter has still to rise in, or null. */
const risesOf = secondOf;

type Ahead = {
  readonly health: number;
  readonly turn: number;
  readonly hunter: { readonly health: number; readonly growth: number; readonly sting: number; readonly pattern: Pattern; readonly taken: number; readonly frenzies: number; readonly grow: number; readonly rises: Rises | null; readonly own: OwnRule | null; readonly eaten: number; /** The turn a hunter that sleeps woke on, or null. */ readonly woke: number | null; /** The toughness of hers it holds. */ readonly held: number; /** The turn it began with no kin to hold before it, or null. */ readonly bare: number | null; readonly shut: number | null;
    /** Of a boss: the first turn that comes otherwise, once its rule has turned the hunt; whether it frenzies from then on; the health its light goes out at, or his pack goes mad at; whom it holds that will come out; how much it has been hurt since one did; the kin it ate as it fell. */
    readonly turned: number | null; readonly rages: boolean; readonly dims: number; readonly mouth: readonly Body[]; readonly loose: number; readonly pack: number; /** What he took out of her hand. */ readonly loot: readonly Held[]; readonly clasped: number; readonly lamps: number; readonly next: number; readonly dead: number };
  readonly kin: readonly Kin[];
  /** Of one that blinds her: how much mana she lacks next turn for what she has spent so far, and how much of what she has comes of each colour, the most first; null for any other. */
  readonly blind: { readonly lost: number; readonly by: readonly number[] } | null;
  /** How many turns her sources skip from the next on. */
  readonly dry: number;
  /** Of a hunter of several bodies: those that stand, how many have fallen, and how much harder the brood has made them; null for any other. */
  readonly parts: { readonly stand: readonly Part[]; readonly fallen: number; readonly each: number; readonly brooded: number; /** Of one that will break in two, what the other half strikes for. */ readonly half: number | null } | null;
  readonly coming: Pick<FallCase, "arrivals" | "every">;
  readonly mine: readonly Body[];
  readonly food: number;
  readonly mana: number;
  readonly colours: Readonly<Record<Colour, number>>;
  readonly sources: number;
  /** All the sources her deck has, wherever they lie. */
  readonly most: number;
  readonly inks: number;
  /** What comes of her ink beside its clouds, from the tricks and keepsakes she has; and whether a source's cloud is all three. */
  readonly inked: Yield;
  readonly allClouds: boolean;
  readonly hand: readonly Held[];
  readonly mean: Mean;
  readonly arms: Yield | null;
  /** What the tricks in her arms do as a follower joins. */
  readonly heard: Yield;
  /** How much less a card costs each time it rises. */
  readonly cheaper: number;
  /** Places on her floor in every other hunt, and how many kin stand at most. */
  readonly floor: number;
  /** Of those, how many her own signs leave open. */
  readonly left: number;
  readonly draws: number;
  /** The cards of her draw pile. */
  readonly pile: number;
  /** What a keepsake adds to her first striker in each of the turns to come, which nothing then blocks. */
  readonly leads: readonly number[];
  /** Whether the first of hers to sink in a round is cast again for nothing in the next, and the one that waits for that now. */
  readonly sails: boolean;
  readonly back: Body | null;
  /** What a keepsake Dazzles as each turn of hers starts: so many kin, the biggest first; the hunter where there is none, or in every empty place; and what it takes off each kin. */
  readonly dazzles: { readonly kin: number; readonly fills: boolean; readonly hits: number };
  /** What a keepsake has each guard take off a hunter that has bled in the round; how much health she may lose in a round for those that join in the next to be Quick and grown 1 (0: they never are), and whether the last was one; whether the biggest that waits strikes twice in the next round; whether the first to sink in a round does once more what it did as it joined. */
  readonly guardsBite: number;
  readonly quickens: number;
  readonly clean: boolean;
  readonly coils: boolean;
  readonly rejoins: boolean;
  /** The mana that waits for her next turn. What the keepsakes out of the whale change: any mana pays for any colour; a card comes whenever her hand is empty; each strike that reaches her is a mana in her next turn; food left as her turn starts is mana; her first striker guards too; her smallest takes over what a sunk one had grown. */
  readonly waits: number;
  readonly anyPays: boolean;
  readonly refills: boolean;
  readonly spurs: boolean;
  readonly burns: boolean;
  readonly firstGuards: boolean;
  readonly heirs: boolean;
};

function bodyOf(es: EncSim, s: FallState, f: Follower, kin: With): Body {
  const whole = f.young === null ? null : (faceAt(cardOf(es.game, f.key)!, f.tier).body ?? null);
  const power = Math.max(0, powerOf(es, s, f) - f.pump.power - s.floorPump.power);
  return {
    power, ...(f.slimed === true ? { slime: power } : {}), toughness: Math.max(1, toughnessOf(es, s, f) - f.pump.toughness - s.floorPump.toughness),
    young: f.young ?? 0, whole, printed: f.power, deeds: deedsOf(es.game, f.key, f.tier, kin), stung: f.stung, fresh: false, busy: false, stunned: f.stunned === true, coiled: f.coiled === true,
    up: f.card !== null && f.young === null && has(es, s, f, "rise") ? Math.max(0, wholeCost(costNow(es, s, f.card)) - eachRise(es, s)) : null,
    card: f.card === null ? null : f.toughness,
  };
}

function heldOf(es: EncSim, s: FallState, uid: number, kin: With): Held | null {
  const card = cardByUid(es, uid);
  if (card === null || card.data.kind === "source") return null;
  const face = faceAt(card.data, card.tier);
  const deeds = deedsOf(es.game, card.key, card.tier, kin);
  const grown = s.memo[String(uid)]?.growth ?? 0;
  const joins = face.body === undefined ? null : bodyToJoin(es, s, card.key, card.tier, { power: face.body.power + grown, toughness: face.body.toughness + grown });
  const asks = less(face.cost, offNow(es, s, uid));
  const cost = wholeCost(asks);
  const body: Body | null = face.body === undefined || joins === null ? null
    : { ...joins, young: 0, whole: null, printed: face.body.power, deeds, stung: 0, fresh: true, busy: false, up: card.data.kind === "follower" && face.keywords.some((k) => k.kw === "rise") ? Math.max(0, cost - eachRise(es, s)) : null, card: face.body.toughness };
  return { cost, pips: asks.pips, body, deeds, fills: cardsOwn(es, s, uid, "ink_rest") > 0, worth: worthOf(face.body === undefined ? null : body, deeds) + INKS * priceOf(deeds.inks.does) };
}
/** What a card does for her over a few rounds, in health. */
const worthOf = (body: { readonly power: number; readonly toughness: number } | null, d: Deeds): number =>
  priceOf(d.played) + (body === null ? 2.5 * priceOf(d.strikes) : 1.6 * body.power + 0.8 * body.toughness + 1.5 * Math.max(priceOf(d.strikes), priceOf(d.guards)) + 0.5 * priceOf(d.sinks));

function meanOf(es: EncSim, kin: With): Mean {
  const { unseen, window, discard } = es.enc.piles;
  let n = 0;
  let sources = 0;
  let there = 0;
  let cards = 0;
  let cost = 0;
  let bodies = 0;
  let power = 0;
  let toughness = 0;
  const played: Record<keyof Yield, number> = { ...NOTHING };
  const strikes: Record<keyof Yield, number> = { ...NOTHING };
  const guards: Record<keyof Yield, number> = { ...NOTHING };
  const add = (uid: number, by: number): void => {
    const card = cardByUid(es, uid);
    if (card === null) return;
    n += by;
    if (card.data.kind === "source") {
      sources += by;
      there += 1;
      return;
    }
    const face = faceAt(card.data, card.tier);
    const d = deedsOf(es.game, card.key, card.tier, kin);
    cards += by;
    cost += by * (face.cost.generic + Object.values(face.cost.pips).reduce((a, b) => a + b, 0));
    for (const k of YIELDS) played[k] += by * d.played[k];
    if (face.body === undefined) return;
    bodies += by;
    power += by * face.body.power;
    toughness += by * face.body.toughness;
    for (const k of YIELDS) {
      strikes[k] += by * d.strikes[k];
      guards[k] += by * d.guards[k];
    }
  };
  for (const u of window) add(u, 1);
  for (const u of unseen) add(u, 1);
  // What is spent comes round again once the deck is through.
  for (const u of discard) add(u, unseen.length < 6 ? 0.7 : 0.2);
  if (cards === 0) return { sources: n === 0 ? 0 : 1, left: there, cost: 2, bodies: 0, power: 0, toughness: 0, played: NOTHING, stands: NOTHING_DONE };
  for (const k of YIELDS) {
    played[k] /= cards;
    strikes[k] /= Math.max(1, bodies);
    guards[k] /= Math.max(1, bodies);
  }
  return {
    sources: sources / n, left: there, cost: Math.max(1, cost / cards), bodies: bodies / cards, power: power / Math.max(0.01, bodies), toughness: toughness / Math.max(0.01, bodies), played,
    stands: { ...NOTHING_DONE, strikes, guards },
  };
}
const YIELDS = Object.keys(NOTHING) as (keyof Yield)[];

function aheadOf(es: EncSim, s: FallState, hunter: EnemyState): Ahead {
  const foe = foeOf(es.game, hunter.enemy);
  const mark = foeRead(s, hunter.uid);
  // None comes once the hunt has turned.
  const coming: FallCase = s.flags[TURNED] !== undefined ? {} : caseOf(es.game, es.enc.caseId);
  const kin: With = kinOf(es).length > 0 || moreCome(coming, es.enc.turn) ? "beside" : "alone";
  const mean = meanOf(es, kin);
  const colours: Record<Colour, number> = { glow: 0, drift: 0, heat: 0 };
  for (const x of s.sources) for (const c of x.colours) colours[c] += 1;
  for (const c of s.stones.colours ?? []) colours[c] += 1;
  let sources = 0;
  const hand: Held[] = [];
  const loot = (s.loot ?? []).flatMap((uid) => heldOf(es, s, uid, kin) ?? []);
  const hold = (uid: number): void => {
    const card = cardByUid(es, uid);
    if (card?.data.kind === "source") {
      sources += 1;
      // It is laid as soon as may be: its colour is there for the cards that want it.
      for (const c of card.data.colours) colours[c] += 0.5;
    } else {
      const h = heldOf(es, s, uid, kin);
      if (h !== null) hand.push(h);
    }
  };
  for (const h of es.enc.piles.hand) hold(h.uid);
  for (const a of s.aside) hold(a.card);
  hand.sort((a, b) => b.cost - a.cost || b.worth - a.worth);
  let arms: Yield | null = null;
  let heard = NOTHING;
  let inked = NOTHING;
  for (const w of keepsakeWords(es.game, es.run)) if (w.on.ink !== undefined) inked = plus(inked, keepsakeInks(es.game, w.key, kin));
  for (const k of s.kept) {
    const d = deedsOf(es.game, k.key, k.tier, kin);
    arms = plus(arms ?? NOTHING, d.strikes);
    if (d.joined !== NOTHING) heard = plus(heard, d.joined);
    if (d.inks.does !== NOTHING) inked = plus(inked, d.inks.does);
  }
  const tuning = fallTuning(es.game);
  return {
    health: es.run.hp, turn: es.enc.turn,
    hunter: {
      health: hunter.hp, growth: mark.growth + (s.flags["turn.ate"] ?? 0), sting: mark.stung, pattern: patternRead(es, hunter.enemy, soonerIn(s) > 0), taken: hunter.cursor.taken,
      frenzies: (foe?.stages?.frenzies ?? 99) - soonerIn(s), grow: foe?.stages?.grow ?? 1, rises: risesOf(es, s, hunter), own: foe?.own ?? null, eaten: s.flags[EATEN] ?? 0, woke: s.flags[WOKE] ?? null, held: s.flags[HELD] ?? 0, bare: s.flags[BARE] ?? null, shut: s.flags[SHUT] ?? null,
      turned: s.flags[TURNED] ?? null, rages: foe?.turned?.frenzy !== false, dims: foe?.own?.word === "mouth" || foe?.own?.word === "blood" || foe?.own?.word === "steals" || foe?.own?.word === "blinds" || foe?.own?.word === "splits" ? onHealth(es, hunter, foe.own.at) : 0, mouth: willSwimOut(s).map((f) => bodyOf(es, s, f, kin)), loose: s.flags[LOOSE] ?? 0, pack: s.flags[PACK] ?? 0, loot, clasped: heldArms(s), lamps: s.flags[LIT] ?? 0, next: ownNext(es, s) ?? 0, dead: s.flags[DEAD] ?? 0,
    },
    blind: foe?.own?.word !== "blinds" ? null : { lost: lostTo(s, blindNext(es, s)), by: COLOURS.map((c) => lostTo(s, [c])).sort((x, y) => y - x) },
    dry: s.flags[DRY] ?? 0,
    parts: partsAhead(es, s, foe?.own ?? null),
    kin: kinOf(es).filter((e) => !isPart(s, e)).map((e) => ({ power: kinPower(es, s, e), health: e.maxHp, pattern: patternRead(es, e.enemy), taken: e.cursor.taken, tapped: foeRead(s, e.uid).tapped, shell: foeOf(es.game, e.enemy)?.shell ?? 0 })),
    coming,
    mine: allMine(s).map((f) => bodyOf(es, s, f, kin)),
    food: s.fall, mana: s.sources.length + s.stones.n, colours, sources, most: s.sources.length + s.stones.n + sources + mean.left, inks: s.ledger.fight.inks, inked, allClouds: keepsakeStatic(es, s, "ink_source_all") > 0, hand, mean, arms, heard, cheaper: eachRise(es, s), floor: tuning.floor, left: s.signs?.left ?? tuning.floor, draws: tuning.draw.perTurn, pile: es.enc.piles.window.length + es.enc.piles.unseen.length,
    leads: leadsOf(es, s),
    sails: keepsakeStatic(es, s, "sails") > 0, back: backOf(es, s, kin),
    dazzles: { kin: keepsakeStatic(es, s, "dazzles_kin"), fills: keepsakeStatic(es, s, "dazzles_fill") > 0, hits: keepsakeStatic(es, s, "dazzles_hit") },
    guardsBite: keepsakeStatic(es, s, "guards_bite"), quickens: keepsakeStatic(es, s, "clean_quick"), clean: s.ledger.turn.bled <= keepsakeStatic(es, s, "clean_quick"), coils: keepsakeStatic(es, s, "coils") > 0, rejoins: keepsakeStatic(es, s, "rejoins") > 0,
    waits: s.flags[HELD_MANA] ?? 0, anyPays: keepsakeStatic(es, s, "any_pays") > 0, refills: keepsakeStatic(es, s, "refills") > 0, spurs: keepsakeStatic(es, s, "spurs") > 0, burns: keepsakeStatic(es, s, "burns") > 0,
    firstGuards: keepsakeStatic(es, s, "first_guards") > 0, heirs: keepsakeStatic(es, s, "heirs") > 0,
  };
}

/** The bodies of a hunter of several, as they stand. */
function partsAhead(es: EncSim, s: FallState, own: OwnRule | null): Ahead["parts"] {
  if (own?.word === "splits" && !ownParts(es, s)) return { stand: [{ power: 0, health: ownBody(es, s), own: true, broods: false }], fallen: 0, each: 0, brooded: 0, half: foeOf(es.game, enemyId(idOf(own.kin)))?.power ?? 0 };
  if (own === null || !ownParts(es, s)) return null;
  const others = partsOf(es, s).map((e): Part => ({ power: foeOf(es.game, e.enemy)?.power ?? 0, health: e.hp, own: false, broods: enemyDef(es.game.content, e.enemy).pattern.actions.some((a) => a.effect.some((op) => op.op === "mech" && op.ev === "brood")) }));
  const body = ownBody(es, s);
  const harder = ownHarder(es, s);
  const fallen = fallenOf(es, s);
  const each = own.word === "parts" ? own.each : 0;
  return { stand: [...(body > 0 ? [{ power: 0, health: body, own: true, broods: false }] : []), ...others], fallen, each, brooded: harder - each * fallen, half: null };
}

/** The body that comes back to her hand as her next turn starts, and costs nothing then. */
function backOf(es: EncSim, s: FallState, kin: With): Body | null {
  const flag = Object.keys(s.flags).find((k) => k.startsWith(SAILS));
  return flag === undefined ? null : (heldOf(es, s, Number(flag.slice(SAILS.length)), kin)?.body ?? null);
}

/** What a keepsake adds to her first striker, for each turn after this one. */
function leadsOf(es: EncSim, s: FallState): readonly number[] {
  if (keepsakeStatic(es, s, "firststriker") <= 0) return [];
  return Array.from({ length: TURNS }, (_, k) => keepsakeStatic({ ...es, enc: { ...es.enc, turn: es.enc.turn + k + 1 } }, s, "firststriker"));
}

/** How much of what the drawn cards could do she gets done with them: they do not all come when they are wanted. */
const HAD = 0.75;
/** What a turn more costs her beside its strikes, in health: what the rough fight does not see coming. */
const PER_TURN = 1;
/** A ready follower eats where its power is less than this for each round the fight still lasts. */
const PATIENCE = 0.4;
/** What comes through of a strike that is 1 stronger for the rest of the fight, where guards stand before some of them. */
const DENIED = 0.4;
/** She lays no more sources than this while an ink with one does more. */
const RICH_MANA = 3;
/** How often in the rest of a fight she inks with something that waits for it. */
const INKS = 2;
/** What an ink is worth to her in health, to be weighed against the cards it takes: each cloud (a ghost), each that is of all three colours, and each card it takes. */
const CLOUD = { ghost: 1.5, all: 6, card: 2.5 } as const;
/** How much of a position's worth is the plain sum of what lies there (`counted`), beside the fight played out from it: a small gain then always shows. */
const COUNTED = 0.3;
/** What a point of power and of toughness gone for the fight is worth in health to her, for each round the one that bites still lives. */
const BITTEN = 0.5;
/** What a breath is worth to her in health, of a hunter that goes up without one: about what gets past her in its last turn. */
const BREATH = 5;
/** How many of her turns are looked at. */
const TURNS = 10;
/** What a point of damage to the hunter is worth in health to her who plays: one who guards all she can, one who races, one between. */
const WAYS: readonly number[] = [0.35, 0.8, 1.6];

/** Luck, in one playing out: what it starts with of a source, a card and a body still to come, and the hunt's strikes after the next, times this. */
type Lot = { readonly sources: number; readonly cards: number; readonly bodies: number; readonly strikes: number };
/** Each way is played out with both and the mean taken: with one, a single point of health or power could tip a rough round over and count for far more, or less, than it is. */
const LOTS: readonly Lot[] = [
  { sources: 0, cards: 0.3, bodies: 0.25, strikes: 1.08 },
  { sources: 0.4, cards: 0, bodies: 0.75, strikes: 0.92 },
];

/**
 * How much of her mana she has a turn, one with another, against a hunter that blinds her to the colour she spends most on (`both`:
 * to two colours): as much of one colour as of the next each turn, or all she has in one turn and what is left of it in the next.
 */
function seenBy(by: readonly number[], mana: number, both: boolean): number {
  const [most = 0, next = 0] = by;
  return both ? mana - (most + next) / 2 : Math.max(mana - most / 2, mana - (most - next));
}

/** A strike of the hunt's in the round that is played: `bites`, `from`: the kin whose it is; `answers`: it comes only if the hunter's light goes out in this turn. */
type Came = { n: number; readonly through: boolean; readonly sword: boolean; readonly squeeze: boolean; readonly bites: Kin | null; readonly from: Kin | null; readonly answers: boolean; readonly first?: boolean };

/** How the rest of the fight goes in this way: the health she ends it on, and the turns it takes. */
export type Outlook = { readonly health: number; readonly turns: number };
/** `holds`: how many turns she lets a hunter that sleeps lie before she strikes it. */
function playedOut(es: EncSim, a: Ahead, price: number, lot: Lot, holds = 0): Outlook {
  let lost = 0;
  let hunter = a.hunter.health;
  let rises = a.hunter.rises;
  let comes = a.coming;
  let growth = a.hunter.growth;
  let sting = a.hunter.sting;
  let dealt = 0;
  let alive = 1;
  let turns = 0;
  const { own } = a.hunter;
  const buried = own?.word === "buried";
  const smells = own?.word === "smells";
  /** The most he eats of the whale in a turn. */
  const share = own?.word === "whale" ? own.each : 0;
  /** How much of it makes each strike of his 1 stronger. */
  const per = own?.word === "whale" ? own.per : 1;
  /** Of one that covers her draw pile: how many cards lie in it. */
  let pile = a.pile;
  let eaten = a.hunter.eaten;
  let { woke, held, turned, pack, loose, bare, shut, clasped, lamps, dead } = a.hunter;
  /** Of one whose arms come down one a turn, how many are down; of one that holds its breath, how much it has left. */
  let { next } = a.hunter;
  let { clean, waits } = a;
  /** Whether his pack goes by blood. */
  const blood = own?.word === "blood";
  /** What a strike of hers has more for the arms round her, however often it is made. */
  const more = (b: Body): number => (clasped === 0 ? 0 : clasped * Math.max(1, Math.round(strikeOf(b) / Math.max(1, b.power))));
  /** Whom it holds: in her mouth while her light burns, or swallowed whole. */
  const mouth = a.hunter.mouth.map((b) => ({ ...b }));
  /** The most one hit takes off it. */
  const cap = own?.word === "cap" ? own.most : Infinity;
  /** How much smaller each hit on it is for the kin that stand by it. */
  const off = (): number => (own?.word === "wards" ? own.each * kin.length : 0);
  /** The most a turn takes off it, or off the body it has still to rise in. */
  const jets = own?.word === "jets" ? own.most : own?.word === "smallest" ? own.jets : Infinity;
  /** So many of its kin hide it from her strikes. */
  const lit = own?.word === "lights" ? own.from : Infinity;
  /** The least strike that reaches it in the turn that is played. */
  let reach = 0;
  const hooks = own?.word === "hooks";
  const slimes = own?.word === "slimes";
  const slimed = (b: Body): void => {
    if ((b.slime ?? 0) === 0) b.power -= b.slime = Math.floor(b.power / 2);
  };
  const barrel = own?.word === "barrels" ? enemyDef(es.game.content, enemyId(idOf(own.kin))) : null;
  /** What he has of hers: the cards known, and how many of the middling one; and how many of those lie in her hand for nothing. */
  const loot = a.hunter.loot.slice();
  let looted = 0;
  let free = 0;
  let food = a.food;
  let mana = a.mana;
  let heldSources = a.sources + lot.sources;
  let cards = lot.cards;
  let coming = lot.bodies;
  let kills = 0;
  const mine = a.mine.map((b) => ({ ...b }));
  const kin = a.kin.map((k) => ({ ...k }));
  const { parts } = a;
  const bodies = (parts?.stand ?? []).map((x) => ({ ...x }));
  let felled = parts?.fallen ?? 0;
  let brooded = parts?.brooded ?? 0;
  const hand = a.hand.slice();
  /** Guards that will not live through the hunt's turn. */
  const fallen: Body[] = [];
  let hits = 0;
  let inks = a.inks;
  let { arms, inked } = a;
  let stops = 0;

  /** A kin has sunk: its food lies in the fall, or the hunter has eaten it and strikes once more. */
  const kinSinks = (): void => {
    if (own?.word === "cannibal") dead += 1;
    else food += 2;
  };
  let back = a.back;
  /** The next of hers to sink in this round does once more what it did as it joined. */
  let rings = false;
  const sinks = (b: Body): void => {
    const at = mine.indexOf(b);
    if (at < 0) return;
    mine.splice(at, 1);
    if (a.heirs && b.power > b.printed && mine.length > 0) {
      const heir = mine.reduce((x, y) => (y.power + y.toughness < x.power + x.toughness ? y : x));
      heir.power += b.power - b.printed;
      heir.toughness += b.power - b.printed;
    }
    if (a.sails && back === null && b.card !== null) back = { ...b, power: b.printed, toughness: b.card, stung: 0, fresh: true, busy: false, stunned: false };
    food += Math.min(3, b.toughness);
    gives(b.deeds.sinks, 1, null);
    if (!rings) return;
    rings = false;
    gives(b.deeds.played, 1, null);
  };
  /** Places on her floor in the turn that is played: a ring closes them one a turn. One too many sinks the smallest. */
  let places = Math.min(a.floor, a.left);
  const crowded = (): void => {
    while (mine.length > places) {
      let least = mine[0]!;
      for (const x of mine) if (x.power + x.toughness < least.power + least.toughness) least = x;
      sinks(least);
    }
  };
  const joins = (b: Body): void => {
    if (a.quickens > 0 && clean) {
      b.fresh = false;
      b.power += 1;
      b.toughness += 1;
    }
    mine.push(b);
    crowded();
  };
  /** What something did, taken into the fight; `by` one of hers, whose floor's growth is its own. */
  function gives(y: Yield, by: number, who: Body | null): void {
    if (y === NOTHING) return;
    let share = by;
    if (y.food < 0) share *= Math.min(1, Math.max(0, food) / (-y.food * by));
    hits += Math.max(0, Math.min(cap, y.hunter) - (y.hunter > 0 ? off() : 0)) * share;
    food = Math.max(0, food + y.food * share);
    cards += y.cards * share;
    sting += y.sting * share;
    kills += y.kills * share;
    kept += y.health * share;
    stops += y.stops * share;
    spare += y.mana * share;
    if (y.bodies >= 0.5 && who === null) {
      for (let i = 0; i < Math.round(y.bodies * share); i++) joins(small(y.power / y.bodies, y.toughness / y.bodies));
    } else if (y.bodies <= -0.5) {
      let least: Body | null = null;
      for (const x of mine) if (x !== who && (least === null || x.power + x.toughness < least.power + least.toughness)) least = x;
      if (least !== null) mine.splice(mine.indexOf(least), 1);
    } else {
      const to = who ?? biggest();
      if (to !== null) {
        to.power = Math.max(0, to.power + y.power * share);
        to.toughness = Math.max(1, to.toughness + y.toughness * share);
      }
    }
  }
  /** Her next ink: how many cards it takes and how often each does its thing, what comes of it beside, and whether it does more than the cards it takes would. */
  const inkNow = (): { readonly take: number; readonly times: number; readonly does: Yield; readonly rich: boolean } => {
    let times = 1;
    let take = inks + 1;
    let does = inked;
    for (const b of mine) {
      if (b.deeds.inks === NOTHING_DONE.inks) continue;
      if (b.deeds.inks.twice) times = 2;
      take -= b.deeds.inks.fewer;
      if (b.deeds.inks.does !== NOTHING) does = plus(does, b.deeds.inks.does);
    }
    take = Math.max(1, take);
    const all = a.allClouds ? Math.min(take, heldSources) : 0;
    return { take, times, does, rich: times * (CLOUD.all * all + CLOUD.ghost * (take - all)) + priceOf(does) > CLOUD.card * take + 1 };
  };
  const biggest = (): Body | null => {
    let best: Body | null = null;
    for (const x of mine) if (best === null || x.power + x.toughness > best.power + best.toughness) best = x;
    return best;
  };
  let spare = 0;
  let kept = 0;
  /** What one going up and coming down again gives, in health. */
  const risingWorth = (b: Body): number => {
    let v = priceOf(b.deeds.again) + (a.heard === NOTHING ? 0 : priceOf(a.heard));
    for (const x of mine) if (x !== b && x.deeds.joined !== NOTHING) v += priceOf(x.deeds.joined);
    return v;
  };

  /** The kin that do nothing this round. */
  const dark = new Set<Kin>();
  for (let k = 1; k <= TURNS; k++) {
    const turn = a.turn + k;
    // Her turn starts.
    if (a.burns) {
      const lies = Math.floor(Math.max(0, food));
      waits += lies;
      food -= lies;
    }
    rings = a.rejoins;
    if (blood && turned === turn) {
      const e = enemyDef(es.game.content, enemyId(idOf(own.kin)));
      for (let i = 0; i < own.more && kin.length < a.floor; i++) kin.push({ power: foeOf(es.game, e.id)?.power ?? 0, health: e.hp, pattern: patternRead(es, e.id), taken: 0, tapped: false, shell: 0 });
    }
    for (const key of comesOn(comes, turn)) {
      const e = enemyDef(es.game.content, enemyId(idOf(key)));
      const f = foeOf(es.game, e.id);
      if (kin.length < a.floor) kin.push({ power: f?.power ?? 1, health: e.hp, pattern: patternRead(es, e.id), taken: 0, tapped: false, shell: f?.shell ?? 0 });
    }
    if (own?.word === "carries" && kin.length === 0) {
      if (bare === null) bare = turn;
      else {
        const e = enemyDef(es.game.content, enemyId(idOf(own.kin)));
        kin.push({ power: foeOf(es.game, e.id)?.power ?? 0, health: e.hp, pattern: patternRead(es, e.id), taken: 0, tapped: false, shell: 0 });
        bare = null;
      }
    }
    if (own?.word === "tall") reach = reachOf(own, turn);
    if (own?.word === "ring") {
      places = Math.min(ringPlaces(turn, own.least, a.floor), a.left);
      crowded();
    }
    if (own?.word === "sleeps" && (k > holds || turn >= own.until)) woke ??= turn;
    /** Nobody strikes it this turn: it sleeps, or it is curled up. */
    const spared = (own?.word === "sleeps" && woke === null) || shut === turn;
    if (turned !== null) comes = {};
    dark.clear();
    let dimmed = 0;
    for (let i = 0; i < a.dazzles.kin; i++) {
      let most: Kin | null = null;
      for (const x of kin) if (!dark.has(x) && (most === null || (Number(most.tapped) - Number(x.tapped) || x.power - most.power) > 0)) most = x;
      if (most === null) {
        if (i === 0 || a.dazzles.fills) dimmed += 1;
        break;
      }
      dark.add(most);
      if (a.dazzles.hits < most.health + most.shell || a.dazzles.hits <= 0) continue;
      kin.splice(kin.indexOf(most), 1);
      kinSinks();
    }
    if (turned !== null && turn >= turned && !a.hunter.rages ? turn > turned : turn > Math.min(a.hunter.frenzies, (a.hunter.rages ? turned : null) ?? Infinity)) growth += a.hunter.grow;
    for (const b of [...mine]) {
      b.fresh = false;
      b.busy = b.stunned === true;
      b.stunned = false;
      if (b.stung <= 0) continue;
      if (b.stung >= b.toughness) sinks(b);
      b.stung -= 1;
    }
    hits = kept = stops = 0;
    const inksHad = inks;
    if (arms !== null) gives(arms, 1, null);
    if (back !== null) {
      const again: Body = back;
      back = null;
      joins(again);
      gives(again.deeds.played, 1, null);
    }
    // Mana, the draw, and what she casts: her hand first, the dearest she can, then the middling card.
    heldSources += a.draws * a.mean.sources;
    cards += a.draws * (1 - a.mean.sources);
    const ink = inkNow();
    if (heldSources >= 1 && mana < (ink.rich ? RICH_MANA : a.most)) {
      heldSources -= 1;
      mana += 1;
    }
    let left = mana;
    if (a.blind !== null) left = k === 1 ? Math.max(0, mana - a.blind.lost) : seenBy(a.blind.by, mana, turned !== null && turn > turned);
    if (k <= a.dry) left = 0;
    else {
      left += waits;
      waits = 0;
    }
    spare = 0;
    for (let i = 0; i < hand.length; i++) {
      const c = hand[i]!;
      if (c.cost > left || c.worth <= 0 || (c.fills && inkNow().take > 1)) continue;
      if (!a.anyPays && k < 4 && COLOURS.some((x) => (c.pips[x] ?? 0) > a.colours[x] + (k > 1 ? 0.5 : 0))) continue;
      hand.splice(i, 1);
      i -= 1;
      left -= c.cost;
      if (c.body !== null) joins({ ...c.body });
      else {
        // One that stays with her for the fight.
        if (c.deeds.strikes !== NOTHING) arms = plus(arms ?? NOTHING, c.deeds.strikes);
        if (c.deeds.inks.does !== NOTHING) inked = plus(inked, c.deeds.inks.does);
      }
      gives(c.deeds.played, 1, null);
      left += spare;
      spare = 0;
    }
    // Those with Rise go up and come down again, where that is worth more than their strike and the mana.
    for (const b of [...mine]) {
      if (b.up === null || b.fresh || b.up > left || !mine.includes(b)) continue;
      if (risingWorth(b) <= strikeOf(b) * price + 0.6 * (b.up - a.cheaper)) continue;
      left -= b.up;
      b.up = Math.max(0, b.up - a.cheaper);
      b.fresh = true;
      gives(b.deeds.again, 1, null);
      if (a.heard !== NOTHING) gives(a.heard, 1, null);
      for (const x of [...mine]) if (x !== b && x.deeds.joined !== NOTHING) gives(x.deeds.joined, 1, x);
      left += spare;
      spare = 0;
    }
    // Each time her hand is empty a card comes, till one is there that she cannot pay.
    if (a.refills && hand.length === 0 && left / a.mean.cost >= cards) {
      cards = left / a.mean.cost + 1 - a.mean.sources;
      heldSources += a.mean.sources;
    }
    const n = Math.min(cards, left / a.mean.cost) * HAD + free;
    if (n > 0) {
      cards -= n - free;
      free = 0;
      gives(a.mean.played, n, null);
      coming += n * a.mean.bodies;
      while (coming >= 1) {
        coming -= 1;
        joins({ power: a.mean.power, toughness: a.mean.toughness, young: 0, whole: null, printed: a.mean.power, deeds: a.mean.stands, stung: 0, fresh: true, busy: false, up: null, card: a.mean.toughness });
      }
    }

    // The ink takes what is not to be cast soon: sources past the next one, cards too dear for her next turn, and what heaps up; or anything, where it does more than the cards would.
    const spareSources = Math.max(0, Math.floor(heldSources - 1));
    const spareCards = spareSources + hand.filter((c) => c.cost > mana + 1 || c.worth <= 0).length + Math.floor(Math.max(0, cards - 1));
    const { take, times, does, rich } = inkNow();
    const alone = take > 1 ? hand.findIndex((c) => c.fills) : -1;
    // Where each card is a strike in the turn after it is worth none of what she does here.
    if (own?.word !== "lamps" && (alone >= 0 || (rich ? heldSources + cards + hand.length >= take : spareCards >= take))) {
      inks += 1;
      let still = take;
      if (alone >= 0) {
        hand.splice(alone, 1);
        still = 0;
      }
      const sourcesIn = Math.min(still, rich ? heldSources : spareSources);
      heldSources -= sourcesIn;
      still -= sourcesIn;
      if (rich) {
        const some = Math.min(still, cards);
        cards -= some;
        still -= some;
      }
      for (let i = hand.length - 1; i >= 0 && still > 0; i--)
        if (rich || hand[i]!.cost > mana + 1 || hand[i]!.worth <= 0) {
          hand.splice(i, 1);
          still = Math.max(0, still - 1);
        }
      cards -= still;
      for (let i = 0; i < take * times; i++) if (mine.length < places) mine.push(small(0, 3));
      else hits += 1;
      const bright = a.allClouds ? sourcesIn * times : 0;
      if (bright > 0) {
        hits += bright;
        stops += bright;
        for (const x of [...kin]) {
          dark.add(x);
          x.health -= Math.max(0, 3 - x.shell) * bright;
          if (x.health > 0) continue;
          kin.splice(kin.indexOf(x), 1);
          kinSinks();
        }
      }
      gives(does, 1, null);
    }

    // He takes the dearest she still holds, known or not.
    if (own?.word === "steals" && turned === null) {
      const known = hand[0];
      if (known !== undefined && (known.cost >= a.mean.cost || cards < 1)) loot.push(...hand.splice(0, 1));
      else if (cards >= 1) {
        cards -= 1;
        looted += 1;
      }
    }

    // What the hunt will do this round.
    const h = turned !== null && turn >= turned && a.hunter.pattern.turned.length > 0 ? a.hunter.pattern.turned[(turn - turned) % a.hunter.pattern.turned.length]! : woke !== null && turn < a.hunter.frenzies ? (a.hunter.pattern.awake[(turn - woke) % a.hunter.pattern.awake.length] ?? WAITS) : actAt(a.hunter.pattern, a.hunter.taken + k - 1);
    // Of one that strikes once for so much health it has, as many as it has now: what she takes off it first is not seen here.
    const made = own?.word === "fewer" ? h.strikes.slice(0, strikesLeft(hunter, own.each)) : own?.word === "ribbons" ? h.strikes.slice(0, next) : h.strikes;
    // Whom he eats before he strikes, as the floor stands now: they guard nothing, and their power is in his strikes.
    const meals: (Body | Kin)[] = [];
    if (own?.word === "smallest") {
      const size = (x: Body | Kin): number => x.power + ("health" in x ? x.health - 0.5 : x.toughness);
      meals.push(...[...kin, ...mine].sort((x, y) => size(x) - size(y)).slice(0, turned !== null && turn >= turned ? own.risen + pack : 1));
    }
    const meal = meals.reduce((sum, x) => sum + x.power, 0);
    const harder = parts === null ? 0 : parts.each * felled + brooded;
    // What he eats of the whale is in every strike from this turn on; what hers eat before him comes off it.
    let his = Math.min(share, Math.max(0, Math.floor(food)));
    const strikes: Came[] = (parts === null || bodies.some((x) => x.own) ? made : []).map((x, i) => ({ first: i === 0, n: x.n + harder + growth + meal + his / per + (smells ? Math.max(0, food) : own?.word === "crowds" ? mine.length : 0), through: x.through, sword: x.sword, squeeze: x.squeeze, bites: null, from: null, answers: false }));
    // Where all of hers can put its light out in this turn, what it does in the dark is reckoned with: they that go are not there to guard.
    if (own?.word === "mouth" && turned === null) {
      let all = hits + Math.max(0, sting);
      for (const b of mine) if (!b.fresh && !b.busy && b.young <= 0) all += strikeOf(b);
      if (hunter - all <= a.hunter.dims) for (const x of a.hunter.pattern.answers) strikes.push({ n: x.n + growth, through: x.through, sword: false, squeeze: false, bites: null, from: null, answers: true });
    }
    if (own?.word === "lamps") {
      for (let i = 0; i < lamps; i++) strikes.push({ n: own.each + growth, through: true, sword: false, squeeze: false, bites: null, from: null, answers: false });
      lamps = 0;
    }
    if (own?.word === "cannibal") for (let i = 0; i < dead; i++) strikes.push({ n: own.each + growth, through: true, sword: false, squeeze: false, bites: null, from: null, answers: false });
    for (let i = 0; i < Math.min(dimmed, strikes.length); i++) strikes[i]!.n = Math.floor(strikes[i]!.n / 2);
    for (const x of bodies) if (x.power > 0) strikes.push({ n: x.power + harder, through: false, sword: false, squeeze: false, bites: null, from: null, answers: false });
    for (const x of kin) {
      if (dark.has(x)) continue;
      const does = actAt(x.pattern, x.taken);
      for (let i = 0; i < does.strikes.length; i++) strikes.push({ n: x.power, through: false, sword: false, squeeze: false, bites: own?.word === "bites" ? x : null, from: x, answers: false });
    }
    if (k > 1) for (const x of strikes) x.n *= lot.strikes;
    strikes.sort((x, y) => y.n - x.n);
    // His pack strikes after him, at whoever has bled by then.
    const bleeds = blood && turned !== null && turn >= turned;
    let smelt = 0;
    if (blood) {
      strikes.sort((x, y) => Number(x.from !== null) - Number(y.from !== null));
      for (const x of strikes) if (x.from !== null) smelt += x.n;
    }
    for (const x of strikes) {
      const halved = Math.min(2, stops);
      if (halved <= 0) break;
      stops -= halved;
      x.n *= 1 - halved / 2;
    }
    // How long the fight still goes on, as her floor stands.
    let force = 0;
    for (const b of mine) force += Math.max(0, Math.min(cap, b.power) + clasped - off());
    if (own?.word === "curls") force /= 2;
    const most = rises === null ? jets : Infinity;
    const rounds = Math.min(5, Math.max(0.5, hunter / Math.max(2, Math.min(most, force)) + (rises?.health ?? 0) / Math.max(2, Math.min(jets, force))));
    const dear = 1 + 8 / Math.max(5, a.health - lost);
    // Under a tail that is up a strike made now is one not made in the next round, so what stays home loses nothing.
    const needed = new Set<Body>();
    if (most < Infinity) {
      // Of one that is gone after so much, the biggest that make it up strike, and nothing is lost by those who stay home.
      let sum = 0;
      for (const b of [...mine].sort((x, y) => y.power - x.power)) {
        if (sum >= most) break;
        if (b.busy || b.fresh || b.young > 0) continue;
        needed.add(b);
        sum += strikeOf(b);
      }
    }
    const pays = (b: Body): number => ((h.tails && rounds > 1) || (most < Infinity && !needed.has(b)) || onceOf(b) < reach ? 0 : (strikeOf(b) + more(b)) * price);

    /** One of hers has eaten so much of the whale before him. */
    const spares = (n: number): void => {
      const less = Math.min(his, n);
      his -= less;
      for (const x of strikes) if (x.from === null) x.n = Math.max(0, x.n - less / per);
    };
    // The young eat, and so does one for whom growing pays better than its strike.
    for (const b of mine) {
      if (food < 1 || b.busy) continue;
      if (b.young > 0) {
        const took = Math.min(2, food, b.young);
        food -= took;
        spares(took);
        b.young -= took;
        b.busy = true;
        if (b.young <= 0 && b.whole !== null) [b.power, b.toughness] = [b.whole.power, b.whole.toughness];
      } else if (food >= 2 && !b.fresh && (b.power < PATIENCE * (rounds - 1.5) || pays(b) === 0 || (b.slime ?? 0) >= 2 || (smells && strikeOf(b) * price < 2 * strikes.length * dear) || (his > 0 && strikeOf(b) * price < (Math.min(2, his) / per) * made.length * Math.max(1, rounds - 1) * dear * DENIED))) {
        spares(2);
        // What is eaten is not smelt.
        if (smells) for (const x of strikes) x.n = Math.max(0, x.n - 2);
        food -= 2;
        b.power += 2 + (b.slime ?? 0);
        b.slime = 0;
        b.toughness += 2;
        b.busy = true;
      }
    }
    // Whom it swallows guards nothing.
    const prey = h.swallows ? biggest() : null;
    // Guards: against each strike, the one it costs least to send, where that is less than the strike.
    let through = 0;
    let reached = 0;
    let guarding = 0;
    /** What of it is by the strikes that come only if its light goes out, and who sinks of them. */
    let answered = 0;
    const met: Body[] = [];
    /** Who strikes first, and so can guard too. */
    const both = a.firstGuards ? mine.reduce<Body | null>((x, b) => (b.busy || b.fresh || b.young > 0 || (x !== null && strikeOf(b) <= strikeOf(x)) ? x : b), null) : null;
    for (const x of strikes) {
      if (x.squeeze) {
        through += x.n;
        reached += 1;
        continue;
      }
      if (blood && x.from !== null && through < 0.5) continue;
      let best: Body | null = null;
      // While nothing of his has got through, the first drop would bring the whole pack on her.
      let low = x.bites === null ? (x.n + (blood && x.from === null && through < 0.5 ? smelt : 0)) * dear : x.n * BITTEN * Math.min(3, rounds);
      let past = 0;
      for (const b of mine) {
        if (b.busy || b === prey || meals.includes(b)) continue;
        const dies = x.n >= b.toughness;
        const goes = x.through ? Math.max(0, x.n - b.toughness - 1) : 0;
        // One it cannot find strikes for nothing, and bites on guard.
        const cost = (buried ? -b.power * price : b.fresh || b === both ? 0 : pays(b)) + (dies ? b.power * price * rounds * 0.8 + 0.5 * b.toughness - 0.3 * Math.min(3, b.toughness) + roundWorth(b.deeds) * rounds * 0.4 : 0) + goes * dear + (hooks && !dies ? pays(b) : slimes && x.from === null && !dies && (b.slime ?? 0) === 0 ? pays(b) / 2 : 0) - (own?.word === "breath" && x.first === true && !dies ? BREATH * dear : 0);
        if (cost < low) {
          low = cost;
          best = b;
          past = goes;
        }
      }
      const reaches = (best === null ? x.n : past) >= 0.5;
      if (x.from === null && reaches) reached += 1;
      if (a.spurs && reaches && !x.answers && x.bites === null) waits += 1;
      if (best === null) {
        const bitten = x.bites === null ? null : biggest();
        if (x.answers) answered += x.n;
        if (bitten === null) through += x.n;
        else {
          bitten.power = Math.max(0, bitten.power - x.n);
          if ((bitten.toughness -= x.n) <= 0) sinks(bitten);
        }
        continue;
      }
      best.busy = true;
      guarding += 1;
      // The guard is the end of it, and wears what it took.
      if (x.from !== null && (x.bites !== null || lit < Infinity) && best.power >= x.from.health) x.from.health = 0;
      if (buried) hits += best.power;
      through += past;
      if (x.answers) answered += past;
      gives(best.deeds.guards, 1, best);
      if (own?.word === "breath" && x.first === true && x.n < best.toughness) next -= 1;
      if (x.n >= best.toughness) (x.answers ? met : fallen).push(best);
      else if (hooks && x.bites === null) best.stunned = true;
      else if (slimes && x.from === null) slimed(best);
      else if (x.sword && turned === null) {
        turned = turn + 1;
        best.power += x.n;
      } else if (x.bites !== null) {
        best.toughness -= x.n;
        best.power = Math.max(0, best.power - x.n);
      }
    }

    // The strikes, and the kin that block them.
    const out: Body[] = [];
    if (!spared) for (const b of mine) if ((!b.busy || b === both) && !b.fresh && b.young <= 0 && b.power + clasped >= 1 && onceOf(b) >= reach) out.push(b);
    out.sort((x, y) => y.power - x.power);
    if (own?.word === "arms") {
      // Each that strikes brings a strike back: those stay home who are not worth it, and stand before those that come.
      const arm = own.each + growth;
      for (let i = out.length - 1; i >= 0; i--) if (strikeOf(out[i]!) * price < arm * dear * 0.5) out.splice(i, 1);
      const home = mine.filter((b) => !b.busy && !out.includes(b)).sort((x, y) => y.toughness - x.toughness);
      for (let i = Math.min(own.most, out.length); i > 0 && h.strikes.length > 0; i--) {
        const b = home.shift();
        through += b === undefined ? arm : Math.max(0, arm - b.toughness - 1);
        if (b !== undefined && b.toughness <= arm) fallen.push(b);
      }
    }
    if (own?.word === "cuts" && out.reduce((sum, b) => sum + strikeOf(b), 0) < hunter)
      // Each is cut by one for each that goes: the thinnest stay home until all that go live through it.
      for (;;) {
        const thin = out.reduce<Body | null>((x, b) => (x === null || b.toughness < x.toughness ? b : x), null);
        if (thin === null || thin.toughness > out.length) break;
        out.splice(out.indexOf(thin), 1);
      }
    if (h.tails) for (const b of out) b.stunned = true;
    const sent = a.coils ? new Set(out) : null;
    const lead = a.leads[k - 1] ?? 0;
    const first = lead > 0 ? out.shift() : undefined;
    for (const x of kin) {
      if (x.tapped || dark.has(x) || out.length === 0) continue;
      let at = own?.word === "carries" ? 0 : out.findIndex((b) => b.power - x.shell < x.health && b.toughness <= x.power);
      if (at < 0) at = out.findIndex((b) => b.power - x.shell < x.health);
      if (at < 0) at = out.findIndex((b) => b.toughness <= x.power);
      if (at < 0) continue;
      const [b] = out.splice(at, 1);
      if (b!.power - x.shell >= x.health) x.health = 0;
      if (b!.toughness <= x.power) sinks(b!);
    }
    if (first !== undefined) out.unshift(first);
    const hidden = kin.filter((x) => x.health > 0 && !dark.has(x)).length >= lit;
    for (const b of out) {
      const added = (b === first ? lead : 0) + more(b);
      if (!buried && !hidden) hits += cap === Infinity ? Math.max(0, strikeOf(b) + added - off()) : Math.min(cap, b.power + added) * Math.max(1, Math.round(strikeOf(b) / Math.max(1, b.power)));
      gives(b.deeds.strikes, 1, b);
      if (slimes) slimed(b);
      if (own?.word !== "mouth" || turned !== null) continue;
      mine.splice(mine.indexOf(b), 1);
      mouth.push(b);
    }
    while (kills >= 1 && kin.length > 0) {
      kills -= 1;
      kin.sort((x, y) => y.power - x.power).shift();
    }
    for (let i = kin.length - 1; i >= 0; i--)
      if (kin[i]!.health <= 0) {
        kin.splice(i, 1);
        kinSinks();
      }

    if (sent !== null) {
      let waits: Body | null = null;
      for (const b of mine) {
        b.coiled = false;
        if (!b.busy && !sent.has(b) && (waits === null || b.power + b.toughness > waits.power + waits.toughness)) waits = b;
      }
      if (waits !== null) waits.coiled = true;
    }
    // The hunt's turn: its Sting first, then what no guard met, for as long as the hunter is likely to stand.
    if (own?.word === "curls" && hits > 0 && out.length > 0) shut = turn + 1;
    hits = spared ? 0 : Math.min(most, hits + Math.min(cap, Math.max(0, sting)));
    if (hits >= 0.5) hits += a.guardsBite * guarding;
    if (blood && (bleeds || hits >= 0.5)) for (const x of kin) if (!dark.has(x) && x.health > 0) hits += x.power;
    sting = Math.max(0, sting - 1);
    hunter -= hits;
    // She goes at one after another, first at the one that does most for the health it has.
    for (let still = hits; still > 0 && bodies.length > 0; ) {
      const x = bodies.reduce((p, q) => (dreadOf(q) / q.health > dreadOf(p) / p.health ? q : p));
      const took = Math.min(still, x.health);
      x.health -= took;
      still -= took;
      if (x.health > 0) break;
      bodies.splice(bodies.indexOf(x), 1);
      felled += 1;
    }
    if (bodies.some((x) => x.broods)) brooded += 1 + felled;
    if (own?.word === "sleeps" && woke === null) [hunter, growth] = [hunter + own.fat, growth + own.harder];
    dealt += hits;
    if (blood && turned === null && hunter <= a.hunter.dims) turned = turn + 1;
    if (own?.word === "blinds" && turned === null && hunter <= a.hunter.dims) turned = turn + 1;
    if (own?.word === "splits" && turned === null && hunter > 0 && hunter <= a.hunter.dims) {
      turned = turn + 1;
      bodies.splice(0, bodies.length, { power: 0, health: hunter, own: true, broods: false }, { power: parts?.half ?? 0, health: hunter, own: false, broods: false });
      hunter *= 2;
    }
    if (own?.word === "steals" && turned === null && hunter <= a.hunter.dims) {
      turned = turn + 1;
      hand.unshift(...loot.splice(0).map((c) => ({ ...c, cost: 0, pips: {} })));
      free = looted;
    }
    if (own?.word === "mouth" && turned === null && hunter <= a.hunter.dims) {
      turned = turn + 1;
      for (const b of mouth.splice(0)) joins(b);
      fallen.push(...met);
    } else through -= answered;
    if (own?.word === "keeps" && mouth.length > 0) {
      mouth.sort((x, y) => y.power + y.toughness - x.power - x.toughness);
      loose += hits;
      for (; loose >= own.each && mouth.length > 0; loose -= own.each) joins(mouth.shift()!);
      if (mouth.length === 0) loose = 0;
    }
    if (rises !== null && hunter <= 0) {
      hunter = rises.health + rises.each * kin.length;
      rises = null;
      turned = turn + 1;
      pack = kin.length;
      kin.length = 0;
      sting = 0;
      // His pack was his meal.
      if (pack > 0) meals.length = 0;
    }
    for (const x of meals) {
      if ("health" in x) {
        if (kin.includes(x)) kin.splice(kin.indexOf(x), 1);
      } else if (mine.includes(x)) {
        food -= Math.min(3, x.toughness);
        sinks(x);
      }
    }
    const doubt = 1.5 + 0.12 * dealt;
    if (rises === null) alive = Math.min(alive, Math.max(0, Math.min(1, 0.5 + hunter / (2 * doubt))));
    if (alive <= 0) break;
    turns += alive;
    clean = through < a.quickens + 0.5;
    lost += alive * (Math.max(0, through - Math.max(0, kept)) - Math.min(0, kept) + PER_TURN);
    for (const b of mine) if (b.deeds.feels && (b.toughness -= through) <= 0 && !fallen.includes(b)) fallen.push(b);
    if (own?.word === "clasp" && reached > 0) {
      const n = Math.min(own.most - clasped, reached);
      clasped += n;
      growth += n;
      if (turned === null && clasped >= own.at) {
        turned = turn + 1;
        joins(small(1, 2));
      }
    }
    if (prey !== null && mine.includes(prey)) {
      mine.splice(mine.indexOf(prey), 1);
      held += prey.toughness;
      if (own?.word === "holds" && held >= own.at) return { health: a.health - lost, turns };
    }
    for (const b of fallen) {
      if (own?.word === "keeps" && mouth.length < own.most) {
        // It leaves no food, and comes out again.
        if (mine.includes(b)) mouth.push(...mine.splice(mine.indexOf(b), 1));
        continue;
      }
      sinks(b);
      if (own?.word === "feeds") hunter += own.each;
    }
    fallen.length = 0;
    // Her smallest is its next Pram.
    if (own?.word === "barrels" && barrel !== null && turn > 1 && mine.length > 0 && kin.length < own.most) {
      sinks(mine.reduce((x, y) => (y.power + y.toughness < x.power + x.toughness ? y : x)));
      kin.push({ power: foeOf(es.game, barrel.id)?.power ?? 0, health: barrel.hp, pattern: patternRead(es, barrel.id), taken: 0, tapped: false, shell: 0 });
    }
    if (h.rakes > 0) for (const b of [...mine]) if (b.toughness <= h.rakes) sinks(b);
    growth += h.grows + his / per;
    food = Math.max(0, food - his);
    if (share > 0 && turned === null && food < 1) turned = turn + 1;
    if (own?.word === "inks" && turned === null) {
      pile -= Math.max(0, own.cards - Math.floor(Math.max(0, hits) / own.each));
      if (pile < 1) turned = turn + 1;
      pile -= a.draws;
    }
    food += h.stirs;
    const ate = Math.min(h.eats, food);
    food -= ate;
    growth += ate;
    eaten += ate;
    if (own?.word === "leaves" && eaten >= own.at) return { health: a.health - lost, turns };
    if (own?.word === "ribbons" && inks === inksHad) next = Math.min(own.of, next + 1);
    if (own?.word === "breath" && (next -= 1) <= 0) return { health: a.health - lost, turns };
    for (const x of kin) {
      if (dark.has(x)) {
        x.tapped = false;
        continue;
      }
      const does = actAt(x.pattern, x.taken);
      x.taken += 1;
      x.tapped = does.strikes.length > 0 || does.eats > 0;
      const took = Math.min(does.eats, Math.floor(food));
      food -= took;
      x.power += took + does.grows;
      x.health += took + does.grows;
    }
  }
  if (alive > 0) lost += alive * (5 + 0.3 * (Math.max(0, hunter) + (rises === null ? 0 : rises.health + rises.each * kin.length)));
  return { health: a.health - lost, turns };
}
/** What a body of a hunter of several is worth to it a round: its strike; for the brood what it adds to the others', for its own a middling one. */
const dreadOf = (x: Part): number => (x.broods ? 5 : x.own ? 5 : x.power);
const small = (power: number, toughness: number): Body => ({ power, toughness, young: 0, whole: null, printed: power, deeds: NOTHING_DONE, stung: 0, fresh: true, busy: false, up: null, card: null });
/** What one of hers does to the hunter in a round with its strikes; what its words add beside that is in its deeds, for the body it was printed with. */
const strikeOf = (b: Body): number => (b.coiled === true ? 2 : 1) * onceOf(b);
const onceOf = (b: Body): number => b.power + (b.printed > 0 && b.deeds.strikes.hunter >= b.printed ? b.deeds.strikes.hunter * (b.power / b.printed - 1) : 0);
const prices = new WeakMap<Deeds, number>();
/** What the words of a follower that stands there are worth a round. */
function roundWorth(d: Deeds): number {
  let v = prices.get(d);
  if (v === undefined) prices.set(d, (v = Math.max(priceOf(d.strikes), priceOf(d.guards))));
  return v;
}

/** Health near nothing is dearer than health to spare, and a fight that looks lost is still better lost by less. */
const felt = (h: number): number => (h >= 0 ? h - 10 * Math.exp(-h / 7) : 0.6 * h - 10);

/** The rest of the fight, played out in each of the ways. */
export function outlooks(es: EncSim, s: FallState, hunter: EnemyState): readonly Outlook[] {
  const a = aheadOf(es, s, hunter);
  // One that sleeps she may strike in her next turn, or in any after it until it wakes by itself.
  const holds = a.hunter.own?.word === "sleeps" && a.hunter.woke === null ? Math.max(0, a.hunter.own.until - a.turn - 1) : 0;
  return WAYS.flatMap((way) =>
    Array.from({ length: holds + 1 }, (_, held) => {
      let health = 0;
      let turns = 0;
      for (const lot of LOTS) {
        const o = playedOut(es, a, way, lot, held);
        health += o.health / LOTS.length;
        turns += o.turns / LOTS.length;
      }
      return { health, turns };
    }),
  );
}

// ---- the module's members --------------------------------------------------------------------------------------------------------

export function fallValue(es: EncSim, s: FallState, runWorth?: number): number {
  const won = fallWonValue(es, s, runWorth) + fallTuning(es.game).likes.rise * (s.flags[ROSE] ?? 0);
  const hunter = hunterOf(es);
  if (es.enc.outcome !== null || hunter === null) return won;
  const played = felt(Math.max(...outlooks(es, s, hunter).map((o) => o.health))) - es.run.hp;
  let v = won + (1 - COUNTED) * played + COUNTED * counted(es, s, hunter);
  for (const e of es.enc.enemies) v += CHASSIS.health * (e.hp + 0.5 * e.block) + CHASSIS.alive;
  return v;
}

/** What lies there, counted up in health: the hunter's health, the kin, her bodies, the food, her sources and her hand. */
function counted(es: EncSim, s: FallState, hunter: EnemyState): number {
  let v = 0.2 * s.fall + 2 * s.sources.length + es.enc.piles.hand.length - 0.3 * hunter.hp;
  const rises = risesOf(es, s, hunter);
  if (rises !== null) v -= 0.3 * (rises.health + rises.each * kinOf(es).length);
  for (const e of kinOf(es)) v -= 1.4 * (isPart(s, e) ? (foeOf(es.game, e.enemy)?.power ?? 0) : kinPower(es, s, e));
  const body = (f: Follower): number => 1 + 1.8 * powerOf(es, s, f) + 0.5 * toughnessOf(es, s, f);
  for (const f of s.followers) v += body(f);
  // One the hunter holds will be back, but strikes and guards nothing till then.
  for (const f of willSwimOut(s)) v += 0.6 * body(f);
  // A card he has will be back too, and for nothing.
  v += 0.6 * (s.loot?.length ?? 0);
  return v;
}

/** The deeds a win now would have done, at their catch, times `runWorth`: all a fight's state leaves the run. */
export function fallWonValue(es: EncSim, s: FallState, runWorth?: number): number {
  const done = (caseOf(es.game, es.enc.caseId).deeds ?? []).filter((d) => deedDone(es, s, d)).length;
  return done * fallTuning(es.game).deedPays * CATCH * (runWorth ?? 1) - signsCost((s.signs?.at.length ?? 0) - (s.signs?.old ?? 0));
}
/** What the next fight costs her in health for the places she goes into it without: the last of six is hardly missed, and each more is more. A guess. */
const signsCost = (n: number): number => (n * (n + 1)) / 4;

/** The hunter's health lost, as a share; one that rises again has lost half when it does. */
export function fallProgress(es: EncSim, s: FallState): number {
  const hunter = es.enc.enemies.find((e) => foeOf(es.game, e.enemy)?.role === "hunter");
  if (hunter === undefined) return es.enc.defeated.some((d) => foeOf(es.game, d.enemy)?.role === "hunter") ? 1 : 0;
  const lost = hunter.maxHp <= 0 ? 1 : Math.min(1, Math.max(0, 1 - Math.max(0, hunter.hp) / hunter.maxHp));
  return foeOf(es.game, hunter.enemy)?.second === undefined ? lost : (lost + (s.risen ? 1 : 0)) / 2;
}

/** A card's worth to the run policy: one play of it, in health. */
export function fallCardWorth(game: Game, card: CardId, upgraded: boolean): number {
  const data = cardOf(game, card);
  if (data === null) return 0;
  const tier = upgraded ? 1 : 0;
  const body = faceAt(data, tier).body ?? null;
  const worth = (["alone", "beside"] as const).map((kin) => {
    const d = deedsOf(game, card, tier, kin);
    return data.kind === "source" ? 3 + priceOf(d.played) : worthOf(body, d);
  });
  return (worth[0]! + worth[1]!) / 2;
}

/** A keepsake's worth a fight, in health; 0 for a relic the fall does not read. */
export const fallRelicWorth = (game: Game, relic: RelicId): number => Math.max(0, (priceOf(keepsakeYield(game, relic, "alone")) + priceOf(keepsakeYield(game, relic, "beside"))) / 2);
