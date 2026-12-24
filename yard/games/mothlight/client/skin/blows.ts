// What each card's blow and each foe's move looks like, worked out from what it does: its plan gives what it is made of,
// its effect how it goes, so a new card has a blow that fits it without being named here. The few that are named have one
// of their own (`OWN`): every rare, and the moves a keeper is known by. Pure; strikes.ts draws them.

import type { ActionDef, CardDef, Effect, Op } from "../../../../packages/core/src/index.ts";
import type { Swing } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { ashCards } from "../../content/cards/ash.ts";
import { brineCards } from "../../content/cards/brine.ts";
import { glowCards } from "../../content/cards/glow.ts";
import { guardCards } from "../../content/cards/guard.ts";
import { tideCards } from "../../content/cards/tide.ts";
import { wingCards } from "../../content/cards/wing.ts";
import { DASH_MS } from "./sway.ts";

/** Lamplight, sea glass, fire, brine, the tide, wings. */
export type Plan = "glow" | "guard" | "ash" | "brine" | "tide" | "wing";
/**
 * One blow on one foe, many small ones, every foe in turn, a foe weakened, Pip shielded, Pip given something, or
 * something sent up to come down next turn.
 */
export type Form = "bolt" | "flurry" | "sweep" | "hex" | "ward" | "gift" | "omen";
/** What else is in it: Block thrown, cards burned, a wound that bleeds, cards drawn, energy, Flame, and what waits a turn. */
export type Mark = "block" | "burn" | "bleed" | "draw" | "energy" | "flame" | "next";

export type Blow = {
  readonly plan: Plan;
  readonly form: Form;
  readonly marks: ReadonlySet<Mark>;
  /** What its damage grows by that is seen somewhere on the page. */
  readonly counts: readonly ("block" | "energy" | "bleeding")[];
  /** It is every foe's to take. */
  readonly all: boolean;
  /** 0 to 1: how great a blow it is. */
  readonly power: number;
  /** A blow of its own, by the name strikes.ts draws it under. */
  readonly own: string | null;
  /** Ms from the card's being played to the frame its first number lands on. */
  readonly lead: number;
  readonly swing: Swing;
};

const PLANS: readonly (readonly [Plan, readonly CardDef[]])[] = [["glow", glowCards], ["guard", guardCards], ["ash", ashCards], ["brine", brineCards], ["tide", tideCards], ["wing", wingCards]];
const planned = new Map<string, Plan>([
  ...PLANS.flatMap(([plan, cards]) => cards.map((c) => [c.id as string, plan] as const)),
  // The four a run starts with: two of Pip's lamplight, two of Pip's wings.
  ["moth_beam", "glow"], ["moth_wake", "glow"], ["moth_fold", "wing"], ["moth_dust", "wing"],
]);

/** The blows drawn for one card alone, and how long each takes to come. */
const OWN: Readonly<Record<string, number>> = {
  moth_firefly: 180, moth_beam: 170, moth_wake: 190, moth_fold: 0, moth_dust: 0,
  moth_vigil: 0, moth_furnace: 300, moth_wall: 320, moth_mirror: 320, moth_sunrise: 420, moth_bonfire: 340,
  moth_red: 200, moth_shark: 340, moth_still: 260, moth_echo: 240, moth_swarm: 60, moth_chorus: 120,
  moth_smoulder: 0, moth_everlamp: 0, moth_blowout: 0, moth_boats: 0, moth_spring: 0, moth_highwater: 0, moth_third: 0,
};

/** An effect's operations and those its conditions hold; not what it puts off till next turn, which is no part of the blow. */
const every = (e: Effect): Op[] => e.flatMap((op) => [op, ...(op.op === "if" ? every([...op.then, ...op.else]) : [])]);
const counts = (x: unknown, count: string): boolean => JSON.stringify(x ?? null).includes(`"count":"${count}"`);

/** The card burns others as it is played. */
export const burns = (o: Op): boolean => o.op === "exhaustFromHand" || (o.op === "mech" && /^burn/.test(o.ev));

/** The plan a card that belongs to none would be at home in. */
function planOf(ops: readonly Op[]): Plan {
  if (counts(ops, "block")) return "guard";
  if (counts(ops, "exhausted") || ops.some(burns)) return "ash";
  if (ops.some((o) => o.op === "applyStatus" && o.status === "bleeding")) return "brine";
  if (ops.some((o) => o.op === "delay" || o.op === "topdeck" || o.op === "changeIntent")) return "tide";
  if (counts(ops, "playedThisTurn")) return "wing";
  return "glow";
}

const least = (n: unknown): number => (typeof n === "number" ? n : ((n as { readonly base?: number } | null)?.base ?? 0) + ((n as { readonly per?: number } | null)?.per ?? 0) * 2);

function shape(id: string, name: Plan | undefined, effect: Effect, triggered: Effect): Blow {
  const ops = every(effect), whole = [...ops, ...every(triggered)];
  const plan = name ?? planOf(whole);
  const marks = new Set<Mark>();
  for (const o of whole) {
    if (burns(o) || counts(o, "exhausted")) marks.add("burn");
    if (o.op === "applyStatus" && o.status === "bleeding") marks.add("bleed");
    if (o.op === "draw") marks.add("draw");
    if (o.op === "gainEnergy") marks.add("energy");
    if (o.op === "gainGrit") marks.add("flame");
    if (o.op === "delay") marks.add("next");
    if (o.op === "damage" && counts(o.amount, "block")) marks.add("block");
  }
  const dealt = whole.filter((o) => o.op === "damage");
  const grows: Blow["counts"] = [...(dealt.some((o) => counts(o, "block")) ? ["block" as const] : []), ...(dealt.some((o) => counts(o, "energy")) ? ["energy" as const] : []), ...(dealt.some((o) => counts(o, "statusStacks") && JSON.stringify(o).includes('"status":"bleeding"')) ? ["bleeding" as const] : [])];
  const hit = effect.find((o) => o.op === "damage"), foes = effect.find((o) => o.op === "applyStatus" || o.op === "changeIntent");
  const form: Form = hit?.op === "damage"
    ? hit.target.sel === "allEnemies" ? "sweep" : typeof hit.times !== "number" || hit.times > 1 ? "flurry" : "bolt"
    : foes !== undefined ? "hex" : effect.some((o) => o.op === "block") ? "ward" : marks.has("next") ? "omen" : "gift";
  const power = hit?.op === "damage" ? Math.min(1, 0.2 + least(hit.amount) / 26) : 0.4;
  const own = id in OWN ? id : null;
  const lead = own !== null ? OWN[own]! : form === "ward" ? 0 : form === "gift" || form === "omen" ? 60 : form === "bolt" ? 170 + 120 * power : form === "hex" ? 180 : 210;
  // A single blow of the wing plan is Pip's own: Pip flies it home. The rest are thrown from where Pip stands.
  const all = ops.some((o) => "target" in o && o.target?.sel === "allEnemies");
  return { plan, form, marks, counts: grows, all, power, own, lead: Math.round(lead), swing: plan === "wing" && form === "bolt" ? "blow" : "shot" };
}

const known = new Map<string, Blow>();

export function blowOf(card: string): Blow {
  let b = known.get(card);
  if (b === undefined) known.set(card, (b = blowOfDef((game.content.cards as Readonly<Record<string, CardDef>>)[card])));
  return b;
}

/** The blow of a card as it is written, in the game or not yet. */
export function blowOfDef(def: CardDef | undefined): Blow {
  if (def === undefined || def.type === "junk") return shape("", "glow", [], []);
  return shape(def.id, planned.get(def.id), def.base.effect, def.type === "habit" ? def.base.passives.triggers.flatMap((t) => t.effect) : []);
}

/**
 * A foe's move. claw, dive and slam are its body's; lash a stinger; ring a sound; wave the water's; stars and burn come
 * down from the sky; shadow is thrown; wreck is a ship's timbers; brace, swell and call are done where it stands; maw
 * drinks the light, and dark puts it out. keys, doors, bolts and snuff are the Verger's, who never leaves his door;
 * whisk, roll, mud and barb are Grey Whiskers'. hold, low, notes, high and breath are sung by the Two Choirs; crook,
 * beads, kneel and penance are the Abbot's. topple, ribs and moths are the Whale's. hooves, mane and ebb are the White
 * Horse's; mob and swoop Old Blackback's, who flies to Pip herself and leaves her nest where it is; stoop, glide, gust
 * and illwind the Albatross's. drips, gutter and flare are the Great Candle's; spade, fills and knell the Sexton's;
 * springs, coldface, sickle and farside the Fallen Moon's.
 */
export type Move = "claw" | "dive" | "slam" | "lash" | "ring" | "wave" | "stars" | "burn" | "shadow" | "wreck" | "brace" | "swell" | "call" | "maw" | "dark" | "launch" | "tacks" | "jet" | "arms" | "beak" | "keys" | "doors" | "bolts" | "snuff" | "topple" | "ribs" | "moths"
  | "hold" | "low" | "notes" | "high" | "breath" | "crook" | "beads" | "kneel" | "penance"
  | "whisk" | "roll" | "mud" | "barb"
  | "hooves" | "mane" | "ebb" | "mob" | "swoop" | "stoop" | "glide" | "gust" | "illwind"
  | "drips" | "gutter" | "flare" | "spade" | "fills" | "knell" | "springs" | "coldface" | "sickle" | "farside";
export type FoeBlow = {
  readonly move: Move; readonly act: number; readonly power: number; readonly swing: Swing;
  /** Ms from the foe's beginning to draw back to the frame its first blow lands on, and how much of that what it sends is on its way. */
  readonly lead: number; readonly flies: number;
};

/** Moves told by their name rather than by what they do. */
const NAMED: Readonly<Record<string, Move>> = {
  "Black tide": "wave", "High water": "wave", "Low water": "wave", Undertow: "wave", Shipwreck: "wreck",
  Pulse: "ring", Peal: "ring", Toll: "ring", Refrain: "ring", Undersong: "ring", "Final chord": "ring", "Bass note": "ring", Screech: "ring",
  "Falling stars": "stars", Moonburn: "burn", Penumbra: "shadow", "Waxing dark": "shadow", Snatch: "shadow", "Swallow the sun": "maw", Totality: "dark",
  Dive: "dive", Bank: "dive", Breach: "dive", "Down the slip": "launch", Tacks: "tacks",
  Jet: "jet", "Ninety arms": "arms", Beak: "beak",
  Fluke: "wave", "Come down": "topple", "Old song": "ring", "Draw breath": "maw", Press: "ribs", "Close up": "ribs", Splinters: "tacks", Beat: "ring", Flutter: "moths", Quicken: "ring",
  Rattle: "keys", "Slam the door": "doors", "Shoot the bolts": "bolts", "Put out the candles": "snuff",
  Whiskers: "whisk", "Roll over": "roll", "Stir the mud": "mud", Barb: "barb",
  "Long note": "hold", Undertone: "low", "Run of notes": "notes", "High note": "high", "Breathe out": "breath", "Breathe in": "breath",
  Crozier: "crook", Rosary: "beads", Kneel: "kneel", Penance: "penance",
  Trample: "hooves", Gallop: "hooves", "Toss its mane": "mane", "Draw back": "ebb", Mob: "mob", Shriek: "ring", Swoop: "swoop",
  Stoop: "stoop", "Long glide": "glide", Wingbeats: "gust", "Ill wind": "illwind",
};
/** And those of a foe that shares a name with another's move, or goes about it in a way of its own. */
const ITS: Readonly<Record<string, Readonly<Record<string, Move>>>> = {
  moth_2_candle: { Drip: "drips", Gutter: "gutter", Flare: "flare" },
  moth_2_sexton: { Spade: "spade", "Fill in": "fills", Knell: "knell" },
  moth_3_fallen: { "High water": "springs", "Cold face": "coldface", Wane: "sickle", "Far side": "farside" },
};
/** The heaviest blow each act deals, in damage. */
const HEAVIEST = [16, 21, 32] as const;
/** How long a foe draws back for a blow, in ms, and the least of it that is left to one whose blow is long on its way. */
const DRAWS_MS = 300, DRAWS_LEAST = 150;
/** How long a move that strikes nothing takes to get to Pip, in ms. */
export const REACHES_MS = 240;
/** How long what a move sends takes to come, in ms. */
const FLIES: Readonly<Partial<Record<Move, number>>> = { ring: 240, wave: 280, stars: 240, burn: 260, shadow: 220, wreck: 240, maw: 280, dark: 520, lash: 200, tacks: 190, jet: 260, arms: 180, keys: 200, doors: 360, bolts: 220, snuff: 300, hold: 340, low: 300, notes: 200, high: 340, breath: 300, crook: 420, beads: 210, kneel: 380, penance: 460, whisk: 180, roll: 340, mud: 300, barb: 200, topple: 420, ribs: 240, moths: 220, mane: 240, ebb: 400, mob: 150, swoop: 220, gust: 210, illwind: 380, drips: 220, gutter: 320, flare: 300, spade: 260, fills: 340, knell: 230, springs: 340, coldface: 380, sickle: 280, farside: 360 };

export function foeBlowOf(action: Pick<ActionDef, "name" | "effect">, act: number, body = ""): FoeBlow {
  const ops = action.effect, hit = ops.find((o) => o.op === "attack");
  const has = (op: string) => ops.some((o) => o.op === op);
  const amount = hit?.op === "attack" ? least(hit.amount) : 0, times = hit?.op === "attack" ? least(hit.times) : 0;
  const poisons = ops.some((o) => o.op === "applyStatus" && o.status === "bleeding");
  const move: Move = ITS[body]?.[action.name] ?? NAMED[action.name] ?? (/master/.test(body) ? "slam" : hit === undefined
    ? has("summon") ? "call" : has("addJunk") ? "shadow" : has("applyStatus") || !has("gainBlock") ? "swell" : "brace"
    : poisons ? "lash" : has("addJunk") ? "shadow" : has("gainBlock") ? "slam" : /crab/.test(body) || times > 1 ? "claw" : "slam");
  const near = move === "claw" || move === "dive" || move === "slam" || move === "launch" || move === "beak" || move === "hooves" || move === "stoop" || move === "glide";
  const flies = near || hit === undefined ? 0 : FLIES[move] ?? 200;
  return { move, act, power: Math.min(1, 0.15 + (amount * Math.min(4, Math.max(1, times))) / HEAVIEST[Math.min(2, Math.max(0, act - 1))]!), lead: hit === undefined ? 0 : near ? DRAWS_MS + DASH_MS : Math.max(DRAWS_MS + DASH_MS, flies + DRAWS_LEAST), flies, swing: near ? "blow" : "shot" };
}

const moves = new Map(Object.entries(game.content.enemies).flatMap(([id, e]) => e.pattern.actions.map((a) => [a.id as string, { a, act: Number(/_(\d)_/.exec(id)?.[1] ?? 1), id }] as const)));

export function foeBlow(action: string): FoeBlow | null {
  const m = moves.get(action);
  return m === undefined ? null : foeBlowOf(m.a, m.act, m.id);
}
