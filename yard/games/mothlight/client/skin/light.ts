// What the light says. The state of a fight as the few numbers its scene is lit by, and how far and how bright each
// makes Pip's lantern. Pure: the scene (night.ts, theatre.tsx) reads these and decides nothing of its own.

import { ruinOf } from "./church.ts";
import type { Observation, View } from "../../../../packages/core/src/index.ts";
import type { Lantern } from "../../mechanics/wick.ts";
import { flameOf } from "../../mechanics/wick.ts";
import type { Deed, Part } from "../road/deed.ts";
import { game } from "../../content/index.ts";

/** One energy left: the wick catches. */
export const CATCHES = 1;

/** Where the sea is seen: under a fight, behind an open page, or not at all, under a page that covers it. */
export const PAGE = { fight: 0, open: 1, covered: 2 } as const;

/** The scene's words for whom the next stops hold, whose bodies are to be ready, and for the places of its own a page to come has (ahead.ts). */
export const AHEAD = "ahead", PLACES = "places";
/** The lanterns offered to a new run, by name, for a body of each to be there as they are. */
export const WARES = "wares";
/** The lantern the run began with, by name: it is in Pip's hand for the whole of it. */
export const HOLDS = "holds";
/** Who is at a cove with Pip (mechanics/road.ts `companyOf`), for their bodies to be there before he is. */
export const COMPANY = "company";
/** What the fight that is ending pays, "gold health": it comes up where its last foe goes down (spoils.ts). */
export const PAID = "paid";
/** Its words for this page's own place (places.ts), what Pip does there, whether a night has been slept in its warm bed, and how long all that takes (pace.ts). */
export const AT = "at", DOES = "does", WARMED = "warmed", PACE = "pace";
/** In a cove he sits, sleeps or works; before what is in the dark water he stands. */
export type Does = "sits" | "sleeps" | "works" | "stands";
/** Its word for the answer just given there (road/deed.ts), as `doneSaid` has it. */
export const DEED = "deed";
export type Done = Pick<Deed, "answer" | "ends"> & { readonly parts: readonly Pick<Part, "kind" | "n" | "gives" | "at">[] };
export const doneSaid = ({ answer, ends, parts }: Done): string => JSON.stringify({ answer, ends, parts: parts.map(({ kind, n, gives, at }) => ({ kind, n, gives, at })) });
export const doneIn = (said: string): Done => JSON.parse(said) as Done;

export type Mood = {
  /** One of `PAGE`. */
  readonly page: number;
  /** 1: this act's own beacon burns already. */
  readonly beacon: number;
  /** 0: the lantern Pip stands there with has gone out. */
  readonly alive: number;
  /** 1: the run is lost, and every light but the foes' eyes is out. */
  readonly dark: number;
  /** Whose night it is: the act, 1 to 3. */
  readonly act: number;
  /** 0 an ordinary fight, 1 a hard one, 2 the act's keeper. */
  readonly tier: number;
  readonly flame: number;
  /** Energy left, or -1 while no turn is under way. */
  readonly energy: number;
  /** Fights in a row the lantern has stayed lit. */
  readonly lit: number;
  /** Beacons already burning, far off: the acts behind you. */
  readonly beacons: number;
  /** Things set to come next turn. */
  readonly waiting: number;
  /** How near the act's own beacon is: 0 at the first stop of its coast, 1 at its foot. */
  readonly near: number;
  /** What of the drowned church the fight is named for (church.ts). */
  readonly church?: number;
  /** The last page of a run won, and the share of its plain time it comes in (pace.ts): 0 has all of it there at once. */
  readonly home?: number;
};

/** How near the beacon is from where a run stands on its chart, a stop nearer each time: as far as it goes before there is a chart, and with no run at its foot. */
function nearOf(o: Observation | null): number {
  if (o === null) return 1;
  const map = o.run.map;
  if (map === undefined) return 0;
  // The keeper's own row comes after the last of them.
  return (map.stops.find((s) => s.id === map.at)?.row ?? 0) / Math.max(1, map.rows);
}

/** The light behind a page between fights: the lantern as the last one left it, and the act's beacon once its keeper is down. */
export function moodBehind(o: (Observation & { readonly lantern: Lantern }) | null, covered: boolean, beacon: boolean): Mood {
  const act = o?.run.act ?? 1, lit = o?.lantern.lit ?? 0, last = o?.lantern.last ?? null;
  return { page: covered ? PAGE.covered : PAGE.open, act, tier: 0, flame: o === null ? 5 : flameOf(lit), energy: -1, lit, beacons: act - 1, waiting: 0, near: nearOf(o), beacon: beacon ? 1 : 0, alive: lit > 0 || last === null ? 1 : 0, dark: 0 };
}

const TIERS: Readonly<Record<string, number>> = { normal: 0, elite: 1, boss: 2 };

export function moodOf(o: Observation & { readonly lantern: Lantern }, v: View["encounter"]): Mood | null {
  if (o.screen.view !== "encounter") return null;
  const enc = o.screen;
  const fight = game.content.cases[enc.case.id];
  const act = fight?.act ?? o.run.act;
  return {
    page: PAGE.fight, beacon: 0, alive: 1, dark: 0,
    act, tier: TIERS[fight?.tier ?? "normal"] ?? 0,
    flame: (v?.statuses ?? enc.statuses)["grit"] ?? 0,
    energy: v === null || v.turn === 0 ? -1 : v.energy,
    lit: o.lantern.lit, beacons: act - 1, waiting: enc.nextTurn.length, near: nearOf(o), church: ruinOf(enc.case.id),
  };
}

/** How far the lantern throws, in stage units (the stage is five high): an ember's circle at none, the whole bay at 24. */
export const reachOf = (flame: number, caught = 0): number => 0.95 + 1.14 * Math.sqrt(Math.max(0, flame)) + 0.7 * caught;

/** How bright it burns: a third at none, and never past what a page can be read over. */
export const burnOf = (flame: number, caught = 0): number => 0.34 + 2.05 * (1 - Math.exp(-Math.max(0, flame) / 13)) + 0.42 * caught;

/**
 * How much of the moon the Eclipse has taken: a bite as the game begins, more with every stop, all of it in the last fight.
 * It is the one villain, there from the first minute (the owner, 2026-12-24).
 */
export const eclipseOf = (act: number, tier: number, near = 1): number => (act < 3 ? 0.14 * act - 0.02 + 0.13 * near : tier === 2 ? 1 : 0.46 + 0.28 * near + (tier === 1 ? 0.1 : 0));

/** The beacon's own moment, in ms from the fall of its keeper: the wick, the beam coming round, the fog going. */
export const BEACON = { wick: 350, beam: 800, sweep: 2600, fog: 1200, all: 3400 } as const;
/** What the lantern does as a fight ends: it settles for the crossing, or gutters and goes out. */
export const AFTER_MS = 480;
/** A lost fight's end: every light goes out, last the moon, and the foes' eyes are left. */
export const LOST_MS = 1700;

const ramp = (t: number, from: number, over: number): number => {
  const u = Math.min(1, Math.max(0, (t - from) / over));
  return u * u * (3 - 2 * u);
};

/** What a beacon shows `t` ms after its keeper fell: its lamp, how many of its windows, how far its beam has grown, the fog left, and where the beam points (0 toward you). */
export function beaconAt(t: number): { readonly lamp: number; readonly beam: number; readonly fog: number; readonly turn: number; readonly windows: number } {
  // It stutters twice before it takes.
  const tries = t < BEACON.wick || t >= BEACON.beam ? 0 : 0.7 * Math.max(0, Math.sin(((t - BEACON.wick) / (BEACON.beam - BEACON.wick)) * Math.PI * 4));
  return {
    lamp: Math.max(tries, ramp(t, BEACON.beam, 130)),
    windows: Math.min(1, Math.max(0, (t - BEACON.beam) / 700)),
    beam: ramp(t, BEACON.beam, 420),
    fog: 1 - ramp(t, BEACON.fog, 1500),
    turn: -1.9 + 3.5 * ramp(t, BEACON.beam + 100, BEACON.sweep - BEACON.beam + 300),
  };
}

/** How fast what a card did to the sky goes once nothing keeps it there, in ms. */
const LINGERS_MS = 130;
/**
 * What the sky shows `ms` after it showed `was`, where the cards now ask for `now`: cut short by the next card, a red moon
 * was white again in one frame (filmed 2026-12-23).
 */
export function lingers(was: number, now: number, ms: number): number {
  const left = was * Math.exp(-Math.max(0, ms) / LINGERS_MS);
  return left > now && left > 0.01 ? left : now;
}

/** 0 to 1: how far light `i` of `lights` is on its way to a beacon that takes them, `t` ms after its keeper fell. The lamp takes as the last comes in. */
export const givenAt = (t: number, i: number, lights: number): number => ramp(t, (i / Math.max(1, lights)) * 260, BEACON.beam - 260);

/** What a cue tells the stage beyond the shell's own beats, as the name of a pose. */
export const say = {
  /** A Habit goes off, by its card (or a relic, by no card): `hits` blows of it follow, on `all` of them at once. */
  again: (card: string | null, hits: number, all = false) => `again:${card ?? ""}:${hits}${all ? ":all" : ""}`,
  /** What was set to come last turn comes: `hits` blows of it. */
  later: (hits: number) => `later::${hits}`,
  /** A foe takes a card, and has it from here on. */
  takes: "takes",
  /** A foe swallows `n` cards. */
  gulp: (n: number) => `gulp:${n}`,
  /** The fight is won with the wick alight, or without; it is lost; its beacon is lit, by itself or by the lantern's lights. */
  kept: "lantern:kept", spent: "lantern:out", lost: "sky:dark", beacon: "sky:beacon", given: "sky:beacon:given",
  /** A foe goes down with the blow just struck (fell.ts). */
  fells: "fells",
  /** A blow lands: what goes through, what a shield takes of it, the share of all the health of whom it strikes that is, and how heavy it is (heft.ts). */
  struck: (through: number, held: number, share: number, heft: number) => `struck:${through}:${held}:${share.toFixed(3)}:${heft.toFixed(2)}`,
  /** A blow is drawn back for: how heavy the heaviest of it is, whether the one who strikes goes there for it, and for how long what it sends is on its way. */
  aims: (heft: number, goes: boolean, flies = 0) => `aims:${heft.toFixed(2)}:${goes ? "goes" : "stays"}:${Math.round(flies)}`,
  /** A blow goes past Pip, who stands in the dark (Blow Out the Lamp). */
  misses: "misses",
  /** The lantern's light goes over every foe with the card just played (Round She Goes). */
  sweeps: "sweeps",
  /** What a blow brings with it is seen with it. */
  withBlow: "with-blow",
  /** A mark is on its way: its sign lands on the plate `lands` ms from here, `late` others on the same one before it. */
  brings: (mark: string, lands: number, late: number) => `brings:${mark}:${Math.round(lands)}:${late}`,
  /** A played card helps `n` cards of the hand. */
  helps: (n: number) => `helps:${n}`,
  /** Something one has adds to the blow that is drawn back for, `after` ms from here. */
  adds: (what: Adds["what"], after: number) => `adds:${what}:${Math.round(after)}`,
  /** `n` of the energy goes to the foe who pulls at it. */
  ebbs: (n: number) => `ebbs:${n}`,
  /** Health goes with no blow: Bleeding, or a price. */
  bleeds: (n: number) => `bleeds:${n}`,
  /** A foe that burns down is `n` shorter. */
  burns: (n: number) => `burns:${n}`,
  /** The sea falls quiet before the blow this move ends in. */
  hush: "hush",
  /** The water goes dark for an act's keeper; one comes up out of it (rise.ts). */
  awaits: "sky:waits", rises: "rises",
} as const;

/** What `say.struck` said; null for another move. */
export function struckOf(move: string): { readonly through: number; readonly held: number; readonly share: number; readonly heft: number } | null {
  const m = /^struck:(\d+):(\d+):([\d.]+):([\d.]+)$/.exec(move);
  return m === null ? null : { through: Number(m[1]), held: Number(m[2]), share: Number(m[3]), heft: Number(m[4]) };
}
/** What can be seen to add to a blow: Flame, the marks on whom it strikes, the Block or the energy a card counts, and Red Tide in play. */
/** `foe-…`: the sign of the rule by which a foe takes half, which jumps as Exposed does. */
export type Adds = { readonly what: "grit" | "exposed" | "bleeding" | "block" | "energy" | "red" | `foe-${string}`; readonly after: number };
/** What `say.adds` said; null for another move. */
export function addsOf(move: string): Adds | null {
  const m = /^adds:(grit|exposed|bleeding|block|energy|red|foe-[a-z]+):(\d+)$/.exec(move);
  return m === null ? null : { what: m[1] as Adds["what"], after: Number(m[2]) };
}
/** What `say.ebbs` said; 0 for another move. */
export const ebbsOf = (move: string): number => Number(/^ebbs:(\d+)$/.exec(move)?.[1] ?? 0);
/** What `say.helps` said; 0 for another move. */
export const helpsOf = (move: string): number => Number(/^helps:(\d+)$/.exec(move)?.[1] ?? 0);
/** What `say.brings` said; null for another move. */
export function bringsOf(move: string): { readonly mark: string; readonly lands: number; readonly late: number } | null {
  const m = /^brings:(\w+):(\d+):(\d+)$/.exec(move);
  return m === null ? null : { mark: m[1]!, lands: Number(m[2]), late: Number(m[3]) };
}
export type Aims = { readonly heft: number; readonly goes: boolean; readonly flies: number };
/** What `say.aims` said; null for another move. */
export function aimsOf(move: string): Aims | null {
  const m = /^aims:([\d.]+):(goes|stays):(\d+)$/.exec(move);
  return m === null ? null : { heft: Number(m[1]), goes: m[2] === "goes", flies: Number(m[3]) };
}
