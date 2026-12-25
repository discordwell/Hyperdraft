// A hunter's own rule as a sign: what brings it at the left, what comes of it at the right, each a mark or a picture with
// the number as it is now and as the plan leaves it (the owner, 2026-12-23: "an icon with numbers is all you need").
// The right side says what kind of rule it is, and in whose colour: a strike of the hunt's, more or harder; a strike of
// hers, held down; one of hers, tired or bitten or gone; its life, longer; or the hunter itself, away.
//
// A mark is the same thing here as wherever else it stands, and every number is the board's (own.ts, board.ts). A rule the
// page has no sign for is null: a boss's stands in words, and the Snake Mackerel's is in the beads of its turns (`beadsOf`).

import type { EnemyId } from "../../../../packages/core/src/index.ts";
import { andList, enemyDef } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { foeOf, idOf } from "../../mechanics/fall/data.ts";
import { eatSaid, hushedSaid } from "../../mechanics/fall/observe.ts";
import { reachOf } from "../../mechanics/fall/own.ts";
import type { OwnRule, OwnWord, Told } from "../../mechanics/types.ts";
import { FALL, FALL_EV } from "../../mechanics/types.ts";
import type { GlyphName } from "../shape.tsx";
import { ART, VALUE } from "../shape.tsx";
import type { Board, Fish, Hunter, Kin } from "./board.ts";
import type { Own } from "./own.ts";
import { sleepsOn } from "./own.ts";

export type Part = {
  /** A mark, or a figure's picture with how wide it is for its letters. */
  readonly mark: GlyphName | { readonly art: string; readonly wide: number };
  readonly of: "hers" | "hunt";
  /** What stands beside it now, and by the plan where that is something else; and of how many. */
  readonly n?: string | undefined;
  readonly then?: string | undefined;
  readonly most?: number;
  /** The number as the page's own numbers are known by (shape.tsx `VALUE`). */
  readonly field?: string;
  /** It is this that does not happen. */
  readonly not?: true;
};
/** `lit`: this turn does it. `now`: what it comes to, for whoever points at it, in one sentence. */
export type Sign = { readonly left: readonly Part[]; readonly right: readonly Part[]; readonly lit: boolean; readonly now: string | null; /** What it does each turn that this one counts, on a turn that it does not: so how fast is known from the first. */ readonly by?: Sign | undefined };

type At<R> = { readonly b: Seen; readonly h: Hunter; readonly own: Own; readonly rule: R; /** The count of its rule, now and by the plan. */ readonly n: number; readonly to: number };

/** What a sign reads of a board; a wiki page makes one with nothing happening on it (lore/rule.ts). */
export type Seen = Pick<Board, "hunter" | "turn" | "fish" | "kin" | "lanes" | "comes" | "outcome">;
const names = (fish: readonly Fish[]): string => andList(fish.map((f) => f.name));
const hers = (mark: GlyphName, x: Partial<Part> = {}): Part => ({ mark, of: "hers", ...x });
const its = (mark: GlyphName, x: Partial<Part> = {}): Part => ({ mark, of: "hunt", ...x });
const kin = (key: string, x: Partial<Part> = {}, wide = 2.2): Part => ({ mark: { art: ART.among(idOf(key)), wide }, of: "hunt", ...x });
/** A number as it is, and as it will be where that is another. */
const goes = (n: number, to: number, say: (n: number) => string = String): Pick<Part, "n" | "then"> => ({ n: say(n), then: to === n ? undefined : say(to) });
const times = (n: number): string => `×${n}`;
/** So many of what brings it, where it is not the one that is always meant. */
const many = (n: number): Partial<Part> => (n < 2 ? {} : { n: times(n) });
const plus = (n: number): string => `+${n}`;
const less = (n: number): string => (n === 0 ? "0" : `−${n}`);
/** Strikes that come on top of its turn: how hard each is, and how many where they are several. */
const owed = (own: Own, n: number): Partial<Part> => ({ n: `${own.owes ?? 0}${n > 1 ? ` ×${n}` : ""}` });
const more = (n: number): string => (n === 1 ? "one strike more" : `${n} strikes more`);
const isOf = (k: Kin, key: string): boolean => k.foe.enemy === idOf(key);
/** So many of its kin that are there as her next turn begins: those the plan leaves, and who joins then. Regression (a sign that counted only the first, 2026-12-24): "3 shine now, and 1 after this turn", and two shone. */
const andWhoJoins = (b: Seen, left: number, key?: string): number =>
  left + b.comes.filter((x) => x.turn === b.turn + 1).flatMap((x) => x.kin).filter((k) => key === undefined || k.name === enemyDef(game.content, idOf(key) as EnemyId).name).length;

type Of<W extends OwnWord> = Extract<OwnRule, { readonly word: W }>;
const SIGNS: { readonly [W in OwnWord]: ((at: At<Of<W>>) => Sign | null) | null } = {
  // ---- more strikes of its, or harder ones
  // What brings it is its life, right over it, with a notch for every strike.
  fewer: ({ b, h, own, n, to }) => {
    const [now, next] = [b.lanes.find((l) => l.foe === h.uid)?.amount ?? 0, own.ahead?.[0] ?? 0];
    return { left: [], right: [its("strike", goes(n, to, times))], lit: to !== n, now: `That is ${n} ${n === 1 ? "strike" : "strikes"} now${to === n ? "" : `, and ${to} after this turn`}${next > now ? `, each for ${next} next turn` : ""}.` };
  },
  crowds: ({ n, to }) => ({ left: [hers("crowd")], right: [its("strike", goes(n, to, plus))], lit: to > 0, now: `Now each strike is ${n} stronger${to === n ? "" : `, and ${to} as they come`}.` }),
  smells: ({ n, to }) => ({ left: [its("fall")], right: [its("strike", goes(n, to, plus))], lit: to > 0, now: `Now each strike is ${n} stronger${to === n ? "" : `, and ${to} as they come`}.` }),
  arms: ({ own }) => ({ left: [hers("strike", many(own.wears))], right: [its("strike", owed(own, own.wears))], lit: own.wears > 0, now: `${own.wears === 0 ? "Each is a light strike" : `Now that is ${more(own.wears)},${own.wears > 1 ? " each" : ""} light and`} of ${own.owes}.` }),
  lamps: ({ own, to }) => ({ left: [hers("ink", many(to))], right: [its("strike", owed(own, to))], lit: to > 0, now: `${to === 0 ? "Each lamp is a light strike" : `Next turn that is ${more(to)},${to > 1 ? " each" : ""} light and`} of ${own.owes}.` }),
  cannibal: ({ own, to }) => ({ left: [its("dies", many(to))], right: [its("strike", owed(own, to))], lit: to > 0, now: `${to === 0 ? "Each is a light strike" : `Now that is ${more(to)},${to > 1 ? " each" : ""} light and`} of ${own.owes}.` }),
  ribbons: ({ n, to, own }) => ({ left: [hers("ink", to === n && n < (own.count?.of ?? 0) ? {} : { not: true })], right: [its("strike", goes(n, to, times))], lit: to !== n, now: `${n} are down now${to === n ? "" : `, and ${to} next turn`}.` }),
  // How hard each of its turns is, the beads of them say.
  tires: null,
  // ---- what keeps a strike of hers from it
  cap: ({ b, n, rule }) => ({ left: [], right: [hers("strike", { n: `≤${rule.most}` })], lit: b.fish.some((f) => f.cut !== null), now: `So it is beaten by ${n} hits at the least.` }),
  wards: ({ b, rule, n, to }) => {
    const next = to + rule.each * andWhoJoins(b, 0, rule.kin);
    return { left: [kin(rule.kin)], right: [hers("strike", goes(n, next, less))], lit: b.fish.some((f) => f.cut !== null), now: `Now each hit on it loses ${n}${next === n ? "" : `, and ${next} next turn`}.` };
  },
  tall: ({ b, rule }) => ({ left: [], right: [hers("strike", goes(reachOf(rule, b.turn), reachOf(rule, b.turn + 1), (n) => `≥${n}`))], lit: b.fish.some((f) => f.lost), now: `It takes a strike of ${reachOf(rule, b.turn)} now, and ${reachOf(rule, b.turn + 1)} next turn.` }),
  jets: ({ n, to, rule, own }) => ({ left: [hers("strike", { ...goes(n, to), most: rule.most })], right: [its("guard")], lit: to >= rule.most, now: own.now ?? `It has taken ${n} this turn${to === n ? "" : `, and will have taken ${to}`}.` }),
  curls: ({ own }) => ({ left: [hers("strike", own.wears > 0 ? { n: "0" } : {})], right: [its("guard")], lit: own.wears > 0 || own.will > 0, now: own.now }),
  lights: ({ b, n, to, rule }) => {
    const next = andWhoJoins(b, to);
    return { left: [kin("kin-drawn-2", goes(n, next, times))], right: [its("guard")], lit: n >= rule.from && to >= rule.from, now: n >= rule.from ? `${n} shine now${next === n ? "" : `, and ${next} next turn`}.` : `${n === 0 ? "None shines" : "One shines"} now, so you can find it.` };
  },
  buried: ({ b }) => ({ left: [hers("strike", { not: true })], right: [hers("guard"), hers("strike")], lit: b.lanes.some((l) => l.foe === b.hunter?.uid && l.guards.length > 0), now: null }),
  carries: ({ b, rule, own }) => {
    const met = b.fish.filter((f) => b.kin.some((k) => k.holds?.fish === f.id && isOf(k, rule.kin)));
    return { left: [kin(rule.kin, own.now === null ? {} : { not: true })], right: [hers("biggest")], lit: met.length > 0, now: own.now ?? (met.length === 0 ? null : `Now that is ${names(met)}.`) };
  },
  // ---- what becomes of hers
  // Who strikes after others is cut for them too, so how much each takes is what the plan says.
  cuts: ({ b, h, own }) => {
    const { wears } = own;
    const cut = b.outcome === null || wears === 0 ? [[Math.max(1, wears), wears] as const] : cutsBy(b.outcome.told, h.uid);
    const takes = cut.map(([n, who]) => `${who === 1 ? "one takes" : `${who} take`} ${n}${who === 1 ? "" : " each"}`);
    const all = cut.length === 1 && cut[0]![1] === wears;
    return {
      left: [hers("strike", many(wears))], right: [hers("crowd", { n: cut.length === 0 ? "0" : cut.map(([n]) => less(n)).join(", ") })], lit: wears > 0,
      now: wears === 0 ? null : wears === 1 ? `One strikes it now${all ? `, and takes ${cut[0]![0]}` : ""}.` : all ? `${wears} strike it now, and take ${cut[0]![0]} each.` : `${wears} strike it now${takes.length === 0 ? "" : `: ${andList(takes)}`}.`,
    };
  },
  slimes: ({ b }) => {
    const who = b.fish.filter((f) => f.slimes !== null);
    return { left: [hers("strike", many(who.length))], right: [hers("strike", { n: "½" })], lit: who.length > 0, now: who.length === 0 ? null : `This turn that is ${names(who)}.` };
  },
  hooks: ({ b, h }) => {
    const who = b.fish.filter((f) => h.tail?.on.includes(f.id));
    return { left: [hers("guard")], right: [hers("tapped", many(who.length))], lit: who.length > 0, now: who.length === 0 ? null : `This turn that is ${names(who)}.` };
  },
  keeps: ({ own, rule, n, to }) => {
    const { now, then } = own.inside;
    const left = rule.each - n;
    return {
      left: [now === 0 ? hers("dies") : hers("strike", { ...goes(n, to), most: rule.each })],
      right: [its("swallow", goes(now, then))],
      lit: now !== then,
      now: now === 0 ? null : own.count?.n === rule.each ? own.now : `It holds ${now} of yours, and ${left} more damage frees ${now === 1 ? "it" : "the biggest"}.`,
    };
  },
  bites: ({ b }) => {
    const bit = b.lanes.filter((l) => l.bites !== null && l.comes);
    const who = b.fish.filter((f) => bit.some((l) => l.bites === f.id));
    // Each by itself, and no more than there is of it. Regression (2026-12-24): one number for all of them, also past the last of their toughness.
    const lost = who.map((f) => Math.min(Math.max(f.plate.toughness, f.then?.toughness ?? 0), bit.reduce((n, l) => (l.bites === f.id ? n + l.lands : n), 0)));
    return { left: [kin("kin-cookie-2", many(bit.length))], right: [hers("biggest", lost.length === 0 ? {} : { n: lost.map(less).join(", ") })], lit: bit.length > 0, now: who.length === 0 ? null : `Now that is ${names(who)}.` };
  },
  barrels: ({ b, rule }) => {
    const [now, over] = [b.kin.filter((k) => isOf(k, rule.kin)).length, b.fish.filter((f) => f.goes === "over")];
    return { left: [hers("smallest")], right: [kin(rule.kin, { ...goes(now, now + over.length), most: rule.most })], lit: over.length > 0, now: over.length === 0 ? (now >= rule.most ? "It has two now." : null) : `This turn that is ${names(over)}.` };
  },
  ring: ({ n, to }) => ({ left: [its("ring")], right: [hers("crowd", { n: `≤${n}`, then: to === n ? undefined : `≤${to}` })], lit: to !== n, now: `You have ${n} places now${to === n ? "" : `, and ${to} next turn`}.` }),
  // ---- what it lives longer by
  feeds: ({ b, own, rule }) => {
    const fed = b.fish.filter((f) => f.feeds).length;
    return { left: [hers("dies", many(fed))], right: [its("life", { n: plus(rule.each * Math.max(1, fed)) })], lit: fed > 0, now: fed > 0 ? `This turn that is ${rule.each * fed}.` : own.grown > 0 ? `So far it has had ${own.grown}.` : null };
  },
  sleeps: ({ own, rule }) =>
    own.until === null && own.wakes === null ? null
    : own.wakes !== null ? { left: [its("wakes")], right: [its("strike")], lit: true, now: `This wakes it, and it strikes from turn ${own.wakes}.` }
    : { left: [its("wait")], right: [its("life", { n: plus(rule.fat) }), its("strike", { n: plus(rule.harder) })], lit: true, now: `A hit of ${rule.from} or more wakes it, or turn ${rule.until}.` },
  // ---- what ends the hunt
  leaves: ({ b, n, to, rule, h }) => {
    const meal = h.eats === null ? actsOf(h)[b.turn]?.evs.get("eat") : undefined;
    const by = meal === undefined ? undefined : { left: [its("eat", { n: String(meal) })], right: [its("strike", { n: plus(meal) })], lit: false, now: null };
    return { by, left: [its("eat", { ...goes(n, to), most: rule.at })], right: [its("away")], lit: h.leaves, now: by === undefined ? `It has eaten ${n}${to === n ? " so far" : `, and will have eaten ${to} after this turn`}.` : `From turn ${b.turn + 1} it eats ${meal} a turn, and strikes 1 harder for each.` };
  },
  // How much it holds stands on its belly.
  holds: ({ h, own }) => ({ left: [hers("biggest"), its("swallow")], right: [its("away")], lit: h.leaves, now: own.now }),
  breath: ({ n, to, own, h }) => ({ left: [hers("guard")], right: [its("air", goes(n, to))], lit: h.leaves || n - to > 1, now: own.now }),
  // ---- what stands in its turns
  told: (at) => TOLD[toldBy(at.h)](at),
  // A boss's rule stands in words (the owner, 2026-12-21).
  sword: null, blood: null, mouth: null, clasp: null, smallest: null, whale: null, inks: null, steals: null, parts: null, blinds: null, splits: null,
};

/** What the hunter itself takes off those that strike it, by the plan: how much, and how many of hers take that. */
function cutsBy(told: readonly Told[], hunter: number): readonly (readonly [n: number, who: number])[] {
  const by = new Map<number, number>();
  for (const t of told) if (t.ev === FALL_EV.hurt && t.who !== undefined && "f" in t.who && t.foe !== undefined && "e" in t.foe && t.foe.e === hunter) by.set(t.who.f, (by.get(t.who.f) ?? 0) + t.n);
  const each = [...by.values()];
  return [...new Set(each)].sort((a, b) => a - b).map((n) => [n, each.filter((x) => x === n).length]);
}

/** What a rule that only tells of its turns tells of: a tail, a meal, a dive, or one more of its kin each turn. */
type Tells = "tail" | "eat" | "rest" | "kin";
const actsOf = (h: Pick<Hunter, "foe">): readonly { readonly evs: ReadonlyMap<string, number> }[] => {
  const { pattern } = enemyDef(game.content, h.foe.enemy);
  return pattern.opener.map((id) => ({ evs: new Map((pattern.actions.find((a) => a.id === id)?.effect ?? []).flatMap((op) => (op.op === "mech" && op.id === FALL ? [[op.ev, Number(op.n ?? 0)] as const] : []))) }));
};
function toldBy(h: Pick<Hunter, "foe">): Tells {
  const acts = actsOf(h).slice(1);
  return (["tail", "eat", "rest"] as const).find((ev) => acts.some((a) => a.evs.has(ev))) ?? "kin";
}
const TOLD: { readonly [T in Tells]: (at: At<Of<"told">>) => Sign | null } = {
  tail: ({ b, h }) => {
    const who = b.fish.filter((f) => h.tail?.on.includes(f.id));
    return { left: [its("tail"), hers("strike")], right: [hers("tapped", many(who.length))], lit: who.length > 0, now: h.tail === null ? "Its tail is down now." : who.length === 0 ? "Its tail is up now." : `This turn that is ${names(who)}.` };
  },
  // Once it has eaten there is nothing more to say of it.
  eat: ({ b, h }) => {
    const acts = actsOf(h);
    const on = acts.findIndex((a) => a.evs.has("eat")) + 1;
    const n = h.eats?.n ?? acts[on - 1]!.evs.get("eat")!;
    return b.turn > on ? null : { left: [its("eat", { n: String(n), ...(h.eats === null ? {} : { field: VALUE.foeEats(h.uid) }) })], right: [its("strike", { n: plus(n) })], lit: h.eats !== null && n > 0, now: h.eats === null ? null : eatSaid(h.eats, h.uid).replace(`${h.eats.name} ${h.eats.foe}`, h.eats.name) };
  },
  rest: () => null,
  kin: () => ({ left: [], right: [kin("kin-gannet-1", { n: "+1" }, 1.1)], lit: false, now: null }),
};

export const ruleOf = (h: Pick<Hunter, "foe">): OwnRule | null => foeOf(game, h.foe.enemy)?.own ?? null;

/** The sign of the hunter's own rule on this board, or null where it has none. */
export function signOf(b: Seen): Sign | null {
  const h = b.hunter;
  const rule = h === null ? null : ruleOf(h);
  if (h === null || h.own === null || rule === null) return null;
  const n = h.own.count?.n ?? 0;
  const { hushed } = h.own;
  // Crossed out it is as it was, and does nothing of what it says.
  const sign = (SIGNS[rule.word] as ((at: At<OwnRule>) => Sign | null) | null)?.({ b, h, own: h.own, rule, n, to: hushed > 0 ? n : (h.own.then ?? n) }) ?? null;
  return sign === null || hushed === 0 ? sign : { ...sign, by: undefined, lit: false, now: hushedSaid(hushed) };
}

/**
 * What its strikes are stronger by since it came, for all it has grown and eaten: beside the beads, as whatever makes a
 * strike stronger is said, lit in the turn that adds to it. A fish with a number at the end of its health stood for it, and
 * an arrow up with a number for the turn it grows in: "no idea", of both (a stranger, 2026-12-23).
 */
export function grownSign(h: Hunter): Sign | null {
  // Its own sign says it while it sleeps, and nothing strikes yet.
  if (h.own !== null && sleepsOn(h.own)) return null;
  const { now, then } = h.grown;
  const more = then - now;
  const right = its("strike", { n: plus(now === 0 ? then : now), then: now > 0 && more > 0 ? plus(then) : undefined });
  if (h.eats !== null) return { left: [its("eat", { n: String(h.eats.n), field: VALUE.foeEats(h.uid) })], right: [right], lit: more > 0, now: eatSaid(h.eats, h.uid) };
  const stronger = `each of its strikes is ${then} stronger${then > more ? " in all" : ""}`;
  return then === 0 ? null : { left: [], right: [right], lit: more > 0, now: more > 0 ? `It grows this turn: from the next one ${stronger}.` : `It has grown: ${stronger.replace(" in all", "")} until the fight ends.` };
}

/** The turns its rule tells of, as marks among the beads of its hunt: the ones it is under in, the one it eats in, the next it swallows in, the one it runs again in, and the one it wakes in by itself. */
export function beadsOf(h: Pick<Hunter, "foe" | "own">, turn: number): ReadonlyMap<number, GlyphName> {
  const rule = ruleOf(h);
  const turns = (mark: GlyphName, on: (a: ReturnType<typeof actsOf>[number]) => boolean): ReadonlyMap<number, GlyphName> => new Map(actsOf(h).flatMap((a, i) => (on(a) ? [[i + 1, mark] as const] : [])));
  if (rule === null || h.own === null) return new Map();
  switch (rule.word) {
    case "told": {
      const by = toldBy(h);
      return by === "rest" ? turns("dive", (a) => a.evs.has("rest")) : by === "eat" ? turns("eat", (a) => a.evs.has("eat")) : new Map();
    }
    case "sleeps": return h.own.until === null ? new Map() : new Map([[h.own.until, "wakes"]]);
    case "tires": return new Map([[5, "hunts"]]);
    case "holds": return new Map([...turns("swallow", (a) => a.evs.has("swallow"))].filter(([on]) => on >= turn));
    default: return new Map();
  }
}
