// X4b check: the X4 check's rough cut of delve's defining module, `course`, brought onto the contract as X4b left it,
// using only docs/yard/harness/X4-contract.md and yard/notes/harness-X4.md's steps. Every REACH of the first cut is gone:
// the card, case and enemy data are `mech.course` on content; a night thing shies through core's `hesitate`; a card's
// tier is its material from slate (`starterTier`); the cards are worded by `cardText`; rime is a foe's own operation
// (`enemyOp`); the forge is `hub`; ore dug has a `value` at the search's leaf; the events have words (`tell`).

import type { CardUid, EncSim, EnemyUid, Game, Json, Mechanic, MechFault, RunState } from "../../../packages/core/src/index.ts";
import { addBlock, cardDef, dealHit, deckCards, defOf, emitMech, faceOf, hesitate, raiseTier, removeFromHand, toExhausted } from "../../../packages/core/src/index.ts";
import { cardFaults, courseCard, courseWords, dig, magnitude, materialName } from "./cards.ts";

export type Built = { uid: number; key: string; health: number; flat: boolean; n: number };
export type CourseState = {
  len: number;
  built: (Built | null)[];
  seam: { metal: number; ore: number; start: number };
  dug: number;
  frozen: number;
  frozenUntil: number;
  shied: number[];
};
export type CourseRun = { ore: number };

const LEN_BY_ACT = [4, 5, 6];
/** The place's plain seam by act, metal as a tier: bluesilver 2, salt-iron 3, roots-metal 4. */
const SEAM_BY_ACT = [
  { metal: 2, ore: 4 },
  { metal: 3, ore: 6 },
  { metal: 4, ore: 8 },
];
/** The forge's price for one tier, by act: the ore of one plain seam of the place (synthesis 4.2). */
export const FORGE_ORE = [4, 6, 8];

/**
 * What one ore dug is worth at the search's leaf, in HP (X4-contract.md, "How a game's author sets its size"): the forge
 * raises a card a tier for a plain seam's ore (4 on the Fell); a tier adds the table's step to the card's hit (slate 5
 * to bluesilver 8: 3); a card of the ten-card starter is drawn 6 of 10 turns, about 12 times over the act's 20 or so
 * turns left; the leaf prices an enemy HP at 0.6 HP (sim EVAL_WEIGHTS.enemyHp). 3 x 12 x 0.6 / 4.
 */
export const ORE_HP = ((magnitude(2) - magnitude(1)) * 12 * 0.6) / FORGE_ORE[0]!;

export type Laid = { readonly uid: CardUid; readonly at: number };

/** A row from its payload: "uid@block" pairs, left to right; "" lays nothing. Null when the text is not one. */
export function rowOf(payload: string): Laid[] | null {
  if (payload === "") return [];
  const out: Laid[] = [];
  for (const part of payload.split(",")) {
    const m = /^([1-9][0-9]{0,8})@([0-9])$/.exec(part);
    if (m === null) return null;
    out.push({ uid: Number(m[1]) as CardUid, at: Number(m[2]) });
  }
  return out;
}
export const payloadOf = (row: readonly Laid[]): string => row.map((l) => `${l.uid}@${l.at}`).join(",");

const st = (s: Json): CourseState => s as unknown as CourseState;
const keyOfUid = (es: EncSim, uid: CardUid): string | null => courseCard(defOf(es.game, es.run, uid))?.key ?? null;
const widthOf = (es: EncSim, uid: CardUid): number => faceOf(es.game, es.run, uid)?.cost ?? 99;
/** The card's material: its instance tier (slate 1 for the starter, `starterTier`). */
const materialOf = (es: EncSim, uid: CardUid): number => es.run.deck[uid]?.tier ?? 0;
const lit = (c: CourseState): boolean => c.built.some((b) => b !== null && b.key === "lamp");
const layable = (es: EncSim): CardUid[] => es.enc.piles.hand.map((h) => h.uid).filter((u) => keyOfUid(es, u) !== null);
/** A night thing, by its own data (`mech.course.night` on the enemy). */
const isNight = (es: EncSim, uid: EnemyUid): boolean => {
  const e = es.enc.enemies.find((x) => x.uid === uid);
  return e !== undefined && (es.game.content.enemies[e.enemy]?.mech?.["course"] as { night?: Json } | undefined)?.night === true;
};
/** The fight's seam: the case's own (`mech.course.seam`), else the place's plain one. */
function seamOf(es: EncSim): { metal: number; ore: number } {
  const own = es.game.content.cases[es.enc.caseId]?.mech?.["course"] as { seam?: { metal: number; ore: number } } | undefined;
  return own?.seam ?? SEAM_BY_ACT[Math.min(3, es.run.act) - 1]!;
}

/** The blocks a card may be laid in now: not built on, not under rime (the rightmost free ones). */
function freeBlocks(es: EncSim, c: CourseState): boolean[] {
  const free = c.built.map((b) => b === null);
  if (c.frozen > 0 && es.enc.turn <= c.frozenUntil) {
    let left = c.frozen;
    for (let i = c.len - 1; i >= 0 && left > 0; i--) if (free[i]) (free[i] = false), left--;
  }
  return free;
}

function rowProblem(es: EncSim, c: CourseState, row: readonly Laid[]): string | null {
  const hand = new Set(layable(es));
  const free = freeBlocks(es, c);
  const used = new Set<number>();
  let last = -1;
  for (const l of row) {
    if (!hand.has(l.uid)) return `card #${l.uid} is not in your hand`;
    if (l.at <= last) return "lay the row left to right, each card after the one before";
    const w = widthOf(es, l.uid);
    for (let b = l.at; b < l.at + w; b++) {
      if (b >= c.len) return `card #${l.uid} is ${w} wide and runs off the course at block ${b + 1}`;
      if (!free[b] || used.has(b)) return `block ${b + 1} is not free`;
      used.add(b);
    }
    last = l.at + w - 1;
  }
  return new Set(row.map((l) => l.uid)).size === row.length ? null : "a card is laid once";
}

/** Every placement of one more card to the right of the row's last card. */
function grown(es: EncSim, c: CourseState, row: readonly Laid[]): Laid[][] {
  const end = row.length === 0 ? 0 : row.at(-1)!.at + widthOf(es, row.at(-1)!.uid);
  const out: Laid[][] = [];
  const seen = new Set<string>();
  for (const uid of layable(es)) {
    if (row.some((l) => l.uid === uid)) continue;
    for (let at = end; at < c.len; at++) {
      const next = [...row, { uid, at }];
      // Two copies of one card at one place grow the same row: keep one.
      const sig = next.map((l) => `${keyOfUid(es, l.uid)}:${es.run.deck[l.uid]!.tier}@${l.at}`).join(",");
      if (seen.has(sig) || rowProblem(es, c, next) !== null) continue;
      seen.add(sig);
      out.push(next);
    }
  }
  return out;
}

const front = (es: EncSim): EnemyUid | undefined => es.enc.enemies[0]?.uid;
const farthest = (es: EncSim): EnemyUid | undefined => es.enc.enemies.at(-1)?.uid;

function strike(es: EncSim, uid: CardUid, target: EnemyUid | undefined, amount: number): void {
  if (target === undefined || es.enc.outcome !== null) return;
  dealHit(es, { src: "card", card: uid, attack: true }, { unit: "player" }, { unit: "enemy", uid: target }, amount, true);
}

/** A night thing shies once from a light: core's Hesitate (rule 56), through its verb. */
function shy(es: EncSim, c: CourseState, uid: EnemyUid): void {
  if (c.shied.includes(uid) || !isNight(es, uid)) return;
  if (!hesitate(es, uid)) return;
  c.shied.push(uid);
  emitMech(es, "course", "shied", 1);
}

/** The Work: the row fires once, left to right, built things and laid cards alike (synthesis 2.3). */
function work(es: EncSim, c: CourseState, row: readonly Laid[]): void {
  const len = c.len;
  const gains = new Array<number>(len + 1).fill(0);
  const twice = new Array<number>(len + 1).fill(0);
  const edgeUp = new Array<number>(len + 1).fill(0);
  let muffledFrom = Number.POSITIVE_INFINITY;
  const laid = new Map(row.map((l) => [l.at, l] as const));
  const wasLit = lit(c);
  const fireBuilt = (b: Built, i: number, first: boolean): void => {
    const m = magnitude(materialOf(es, b.uid as CardUid) + gains[i]!);
    switch (b.key) {
      case "wall":
        if (first) return;
        if (b.flat) (b.flat = false), (b.health = m);
        else b.health += m;
        emitMech(es, "course", "mended", m);
        return;
      case "hone":
        gains[i + 1]! += 1;
        return;
      case "temper":
        b.n += 1;
        for (let j = i + 1; j <= len; j++) edgeUp[j]! += b.n;
        emitMech(es, "course", "rang", 1);
        return;
      case "lamp":
        return;
    }
  };
  const fireCard = (uid: CardUid, i: number, e: number): void => {
    const key = keyOfUid(es, uid)!;
    const kind = courseCard(defOf(es.game, es.run, uid))!.kind;
    const t = materialOf(es, uid) + gains[i]! + (kind === "edge" ? edgeUp[i]! : 0);
    const m = magnitude(t);
    const onFace = e === len - 1 && c.seam.ore > 0 && t >= c.seam.metal - 1;
    const takeOre = (n: number): void => {
      const ore = Math.min(n, c.seam.ore);
      c.seam.ore -= ore;
      c.dug += ore;
      emitMech(es, "course", i >= muffledFrom ? "dugQuiet" : "dug", ore);
    };
    switch (key) {
      case "pick":
        return onFace ? takeOre(dig(t)) : strike(es, uid, front(es), m);
      case "mattock":
        return onFace ? takeOre(2 * dig(t)) : strike(es, uid, front(es), 2 * m + 2);
      case "chisel":
        strike(es, uid, farthest(es), m);
        gains[e + 1]! += 1;
        return;
      case "brace":
        return addBlock(es, { unit: "player" }, m + 1);
      case "swing":
        twice[e + 1]! += 1;
        return;
      case "grain":
        for (let j = e + 1; j <= len; j++) gains[j]! += 1;
        return;
      case "muffle":
        muffledFrom = Math.min(muffledFrom, e + 1);
        return;
      default: {
        // A card that stands is built when the Work reaches it, and fires as it is built.
        const b: Built = { uid, key, health: key === "wall" ? 2 * m : 0, flat: false, n: 0 };
        c.built[i] = b;
        removeFromHand(es, uid);
        toExhausted(es, uid);
        emitMech(es, "course", "built", 1);
        fireBuilt(b, i, true);
        return;
      }
    }
  };
  for (let i = 0; i < len; ) {
    if (es.enc.outcome !== null) return;
    const b = c.built[i];
    const l = laid.get(i);
    const times = 1 + twice[i]!;
    if (b !== null && b !== undefined && l === undefined) {
      for (let k = 0; k < times; k++) fireBuilt(b, i, false);
      i++;
      continue;
    }
    if (l !== undefined) {
      const e = i + widthOf(es, l.uid) - 1;
      for (let k = 0; k < times && es.enc.outcome === null; k++) {
        const now = c.built[i];
        if (now !== null && now !== undefined) fireBuilt(now, i, false);
        else fireCard(l.uid, i, e);
      }
      i = e + 1;
      continue;
    }
    i++;
  }
  // A light first set down: every night thing in the dark shies.
  if (!wasLit && lit(c)) for (const e of es.enc.enemies.slice(1)) shy(es, c, e.uid);
}

/** The forge's offers on a run's board: each card under the place's metal, digging edges first, then lower tiers. */
function forgeMenu(game: Game, run: RunState, r: CourseRun | null): { payload: string; name: string; price: string }[] {
  const act = Math.min(3, run.act);
  const price = FORGE_ORE[act - 1]!;
  if (r === null || r.ore < price) return [];
  const metal = SEAM_BY_ACT[act - 1]!.metal;
  const rank = (k: string | undefined): number => (k === "pick" || k === "mattock" ? 0 : k === "chisel" ? 1 : 2);
  return deckCards(run)
    .map((c) => ({ c, cc: courseCard(cardDef(game.content, c.card)) }))
    .filter(({ c, cc }) => cc !== null && c.tier < metal)
    .sort((a, b) => rank(a.cc!.key) - rank(b.cc!.key) || a.c.tier - b.c.tier || a.c.uid - b.c.uid)
    .map(({ c }) => ({ payload: `raise:${c.uid}`, name: `forge ${cardDef(game.content, c.card).name} #${c.uid} to ${materialName(c.tier + 1)}`, price: `${price} ore` }));
}

export const course: Mechanic = {
  id: "course",
  role: "defining",
  secondWay: false,
  writes: ["course", "hand", "exhausted", "guard", "enemies"],
  tuning: { lengths: LEN_BY_ACT, drawOver: 2, opening: 2, forgeOre: FORGE_ORE, oreHp: ORE_HP },
  rules: [
    { id: "course.work-order", text: "Work fires the course once, from left to right; a card changes only cards to its right." },
    { id: "course.width", text: "A card takes as many touching free blocks as its width; width is its only cost." },
    { id: "course.stands", text: "A card that stands keeps its block for the fight and fires at every Work." },
    { id: "course.walls-first", text: "A hit on you strikes the standing wall nearest the foes first; batter doubles on walls; reach passes them." },
    { id: "course.face", text: "The last block is the seam's face: a card that digs there digs instead of hitting." },
    { id: "course.draw", text: "You draw two more cards than the course has blocks." },
    { id: "course.forge", text: "Between fights the forge takes the ore of one plain seam of the place and raises one card a tier, up to the place's metal." },
  ],
  check: (game: Game): MechFault[] => {
    const out: MechFault[] = cardFaults(game);
    for (const e of Object.values(game.content.enemies)) {
      const d = e.mech?.["course"] as { night?: Json } | undefined;
      if (d !== undefined && typeof d.night !== "boolean") out.push({ code: "night", path: `enemies.${e.id}.mech.course.night`, message: `${e.name}'s night is not true or false` });
    }
    return out;
  },
  init: (es) => {
    const act = Math.min(3, es.run.act);
    const seam = seamOf(es);
    const len = LEN_BY_ACT[act - 1]!;
    // The first hand holds up to two built things, in the shuffle's order (round 2's opening): init runs after the
    // first shuffle, so it orders the draw pile, and the chassis stops it if it changes what is in it (X4b).
    const pile = es.enc.piles.unseen;
    const stands = pile.filter((u) => { const k = courseCard(defOf(es.game, es.run, u))?.kind; return k === "stands" || k === "spike"; }).slice(0, 2);
    es.enc.piles.unseen = [...stands, ...pile.filter((u) => !stands.includes(u))];
    const s: CourseState = { len, built: new Array(len).fill(null), seam: { ...seam, start: seam.ore }, dug: 0, frozen: 0, frozenUntil: 0, shied: [] };
    return s as unknown as Json;
  },
  run: {
    init: () => ({ ore: 0 }),
    close: (_es, s, r) => ({ ore: (r as unknown as CourseRun).ore + (s === null ? 0 : st(s).dug) }),
  },
  hub: {
    menu: (game, run, r) => forgeMenu(game, run, r as unknown as CourseRun | null),
    apply: (sim, r, payload) => {
      const uid = Number(/^raise:([0-9]+)$/.exec(payload)?.[1] ?? NaN) as CardUid;
      const price = FORGE_ORE[Math.min(3, sim.state.run.act) - 1]!;
      raiseTier(sim, uid);
      emitMech(sim, "course", "forged", 1);
      return { ore: (r as unknown as CourseRun).ore - price };
    },
  },
  hooks: {
    turnStart: (es, s) => {
      const c = st(s);
      if (c.frozen > 0 && es.enc.turn > c.frozenUntil) c.frozen = 0;
      // A night thing coming in to a standing light shies.
      if (lit(c)) for (const e of es.enc.enemies) if (e.justIn) shy(es, c, e.uid);
    },
    turnEnd: (es, s, end) => {
      const row = rowOf(end.payload);
      if (row === null) throw new Error(`course: "${end.payload}" is not a row`);
      work(es, st(s), row);
    },
  },
  canPlay: () => "a card is laid on the course and fires when you press Work",
  cardText: (_game, card, tier) => courseWords(card, tier),
  enemyOp: {
    apply: (es, s, ev, n) => {
      if (ev !== "rime") return;
      const c = st(s);
      c.frozen = Math.max(c.frozen, n);
      c.frozenUntil = es.enc.turn + 1;
      emitMech(es, "course", "rimed", n);
    },
    text: (ev, n) => (ev === "rime" ? `rimes ${n} block${n === 1 ? "" : "s"} of your course` : ev),
  },
  tell: (ev) => {
    switch (ev.ev) {
      case "built": return "A thing is built on the course.";
      case "dug": return `The face gives up ${ev.n} ore.`;
      case "dugQuiet": return `The face gives up ${ev.n} ore, muffled.`;
      case "walled": return `A wall takes ${ev.n}.`;
      case "mended": return `A wall mends ${ev.n}.`;
      case "shied": return "A night thing shies from the light.";
      case "rang": return "The spike rings.";
      case "rimed": return `Rime takes ${ev.n} block${ev.n === 1 ? "" : "s"}.`;
      case "forged": return "Keld forges a card a tier up.";
      default: return null;
    }
  },
  // Ore dug this fight, at what the forge turns it into (ORE_HP); it is carried out of a won fight too.
  value: (_es, s) => ORE_HP * st(s).dug,
  endTurn: {
    none: () => "",
    menu: (es) => {
      const c = st(es.enc.mech!["course"]!);
      return ["", ...grown(es, c, []).map(payloadOf)];
    },
    problem: (es, payload) => {
      const row = rowOf(payload);
      if (row === null) return `"${payload}" is not a row: card@block pairs, left to right, e.g. 12@0,15@1`;
      return rowProblem(es, st(es.enc.mech!["course"]!), row);
    },
    name: (payload, card) => {
      const row = rowOf(payload) ?? [];
      return row.length === 0 ? "Work an empty course" : `Work: ${row.map((l) => `${card(l.uid)} on ${l.at + 1}`).join(", ")}`;
    },
    cards: (payload) => (rowOf(payload) ?? []).map((l) => l.uid),
    search: {
      seeds: (es) => ["", ...grown(es, st(es.enc.mech!["course"]!), []).map(payloadOf)],
      grow: (es, payload) => {
        const row = rowOf(payload) ?? [];
        if (row.length === 0) return [];
        return grown(es, st(es.enc.mech!["course"]!), row).map(payloadOf);
      },
    },
  },
  beforeBlock: (es, s, hit) => {
    const c = st(s);
    const attacker = hit.source.src === "enemy" ? hit.source.enemy : null;
    // On the Fell a foe behind the front, unlit, strikes past Guard (walls still stand in the way).
    const unseen = es.run.act === 1 && attacker !== null && attacker !== front(es) && !lit(c);
    let pass = hit.amount;
    if (!hit.flags.includes("reach")) {
      const times = hit.flags.includes("batter") ? 2 : 1;
      for (let i = c.len - 1; i >= 0 && pass > 0; i--) {
        const b = c.built[i];
        if (b === null || b === undefined || b.key !== "wall" || b.flat) continue;
        const took = Math.min(b.health, pass * times);
        b.health -= took;
        if (b.health === 0) b.flat = true;
        pass -= Math.ceil(took / times);
        emitMech(es, "course", "walled", took);
      }
    }
    return { pass, block: !unseen };
  },
  // The seam's ore dug this fight over the seam's ore at the start: nothing a foe or the noise does lowers it.
  progress: (_es, s) => (st(s).seam.start === 0 ? 0 : Math.min(1, st(s).dug / st(s).seam.start)),
  draw: (es, s, chassis) => st(s).len + 2 + (chassis - es.game.content.tuning.draw),
  intentHidden: (es, s, enemy) => {
    const c = st(s);
    if (lit(c)) return false;
    if (es.run.act === 3) return true;
    return es.run.act === 1 && enemy !== front(es);
  },
  observe: (es, s) => {
    const c = st(s);
    return {
      blocks: c.built.map((b) => (b === null ? null : { key: b.key, health: b.health, flat: b.flat, n: b.n })),
      len: c.len,
      free: freeBlocks(es, c),
      seam: c.seam,
      dug: c.dug,
      lit: lit(c),
    } as unknown as Json;
  },
  narrate: (view) => {
    const v = view as { blocks: ({ key: string; health: number; flat: boolean; n: number } | null)[]; free: boolean[]; seam: { metal: number; ore: number }; lit: boolean };
    const block = (b: (typeof v.blocks)[number], i: number): string => {
      const face = i === v.blocks.length - 1 && v.seam.ore > 0 ? " (face)" : "";
      if (b === null) return `${i + 1}: ${v.free[i] ? "free" : "rime"}${face}`;
      if (b.key === "wall") return `${i + 1}: wall ${b.flat ? "flat" : b.health}`;
      return `${i + 1}: ${b.key}${b.key === "temper" ? ` ${b.n}` : ""}`;
    };
    return [
      `Course: ${v.blocks.map(block).join(" | ")}; seam ${v.seam.ore} ore (${materialName(v.seam.metal)}); ${v.lit ? "lit" : "dark"}`,
      "  Work: type endTurn:<uid>@<block>,... (blocks from 0, left to right), or endTurn: for an empty course",
    ];
  },
};
