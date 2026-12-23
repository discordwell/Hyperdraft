// The game's sound as the shell takes it: every sound drawn in the page, one bed for each place, and what is heard
// when. Nothing here is fetched. A page asks for a sound by what happened (`honk`, `hit`, `load`), never by its name.

import type { AudioSound, GameAudio, PageKind } from "../../../../packages/shell/src/game.ts";
import type { PageEvent, Shape } from "../engine.ts";
import type { Stage } from "./band.ts";
import { BED_RATE, stops } from "./band.ts";
import * as B from "./beds.ts";
import type { Driver, Size } from "./horns.ts";
import { DRIVERS, HONK_MS, JAM_MS, driver, honk as blast, jam } from "./horns.ts";
import { seedOf } from "./kit.ts";
import type { Drawn } from "./road.ts";
import { ROAD, road } from "./road.ts";

export type { Driver, Size };

// ---------------------------------------------------------------------------
// The names, by what happened.

type Yours = `honk.${Size}` | `honk.${Size}.both`;
export type Sound = Yours | `honk.${Driver}` | "honk.everybody" | keyof typeof ROAD;

/**
 * A honk. Yours has a `size`: 1 the small horns that need no card, 2, 3 and 4 a side with one, two and three horns
 * loaded, 5 a full side door to door; and `both` when both sides go at once. Anybody else's is their own (`who`: the
 * driver's kind; one that has no horn yet gets the Sunday driver's).
 */
export function honk(it: { readonly size?: number; readonly both?: boolean; readonly who?: string }): Sound {
  if (it.who !== undefined && it.who !== "me") return `honk.${it.who in DRIVERS ? (it.who as Driver) : "sunday"}`;
  const size = Math.max(1, Math.min(5, Math.round(it.size ?? 1))) as Size;
  return it.both === true ? `honk.${size}.both` : `honk.${size}`;
}

const three = (n: number, some: number, much: number): 1 | 2 | 3 => (n >= much ? 3 : n >= some ? 2 : 1);
/** A hit on somebody's plate, by the harm it did. */
export const hit = (harm: number): Sound => `hit.${three(harm, 9, 22)}`;
/** A hit on yours: the same from inside, with the crockery. */
export const hurt = (harm: number): `hurt.${1 | 2 | 3}` => `hurt.${three(harm, 9, 20)}`;
/** Under way, by how far; and the wheel, by how many degrees. */
export const way = (spaces: number): Sound => (spaces >= 6 ? "way.long" : "way.short");
export const turn = (degrees: number): Sound | null => (Math.abs(degrees) >= 45 ? "turn.hard" : Math.abs(degrees) >= 15 ? "turn.soft" : null);
/** Into a side that now holds `n`: F, then A, then C. */
export const load = (n: number): `load.${1 | 2 | 3}` => `load.${three(n, 2, 3)}`;
export const coins = (n: number): "coins.few" | "coins.many" => (n >= 25 ? "coins.many" : "coins.few");

// ---------------------------------------------------------------------------
// The sounds.

/** dB under the loudest, by size: a small horn is a beep and a full side is not. */
const UNDER: Readonly<Record<Size, number>> = { 1: -11, 2: -7.5, 3: -4.5, 4: -2.5, 5: -1 };
const TAKE = 7919;

function table(): Record<Sound, AudioSound> {
  const all: Partial<Record<Sound, AudioSound>> = {};
  // The shell draws them in this order after the first press, so what is heard first comes first.
  for (const [id, d] of Object.entries(ROAD) as [keyof typeof ROAD, Drawn][]) if (d.bus === "ui" || id.startsWith("load")) all[id] = { bus: d.bus, variants: d.takes, ms: d.ms, level: d.level, draw: (ctx, take) => road(ctx, id, seedOf(id) + take * TAKE, take) };
  for (const both of [false, true])
    for (const size of [1, 2, 3, 4, 5] as const) {
      const id: Yours = both ? `honk.${size}.both` : `honk.${size}`;
      all[id] = { bus: "effects", variants: both ? 2 : 3, ms: HONK_MS[size] + (both ? 200 : 0), level: UNDER[size] + (both ? 1 : 0), draw: (ctx, take) => blast(ctx, seedOf(id) + take * TAKE, take, size, both) };
    }
  for (const who of Object.keys(DRIVERS) as Driver[]) {
    const id = `honk.${who}` as const;
    all[id] = { bus: "effects", variants: 3, ms: DRIVERS[who].ms, level: DRIVERS[who].level, draw: (ctx, take) => driver(ctx, seedOf(id) + take * TAKE, who) };
  }
  for (const [id, d] of Object.entries(ROAD) as [keyof typeof ROAD, Drawn][]) all[id] ??= { bus: d.bus, variants: d.takes, ms: d.ms, level: d.level, draw: (ctx, take) => road(ctx, id, seedOf(id) + take * TAKE, take) };
  all["honk.everybody"] = { bus: "effects", variants: 1, ms: JAM_MS, level: 0, draw: (ctx) => jam(ctx, 41) };
  return all as Record<Sound, AudioSound>;
}

// ---------------------------------------------------------------------------
// The beds.

const BEDS = {
  title: { secs: B.TITLE_SECS, play: B.title },
  map: { secs: B.MAP_SECS, play: B.map },
  streets: { secs: B.STREETS_SECS, play: (on: Stage) => B.streets(on, false) },
  "streets.boss": { secs: B.STREETS_SECS, play: (on: Stage) => B.streets(on, true) },
  freeway: { secs: B.FREEWAY_SECS, play: (on: Stage) => B.freeway(on, false) },
  "freeway.boss": { secs: B.FREEWAY_SECS, play: (on: Stage) => B.freeway(on, true) },
  coast: { secs: B.COAST_SECS, play: (on: Stage) => B.coast(on, false) },
  "coast.boss": { secs: B.COAST_SECS, play: (on: Stage) => B.coast(on, true) },
  "gas.1": { secs: B.gasSecs(1), play: (on: Stage) => B.gas(on, 1) },
  "gas.2": { secs: B.gasSecs(2), play: (on: Stage) => B.gas(on, 2) },
  "gas.3": { secs: B.gasSecs(3), play: (on: Stage) => B.gas(on, 3) },
} as const satisfies Record<string, { readonly secs: number; play(on: Stage): void }>;
export type Bed = keyof typeof BEDS;

/** How much of a bed's end is played before its beginning, in seconds: as long as the longest note and its room. */
const LEAD = 5;
/** Beds worked out and kept, the last used last: going back to the map is not a wait. */
const kept = new Map<Bed, Promise<AudioBuffer>>();
const KEEP = 4;

/** Where a page mostly leads: that bed is worked out while this one plays. */
const NEXT: Readonly<Partial<Record<Bed, readonly Bed[]>>> = { title: ["map", "streets"], "streets.boss": ["freeway"], "freeway.boss": ["coast"] };

/** A bed worked out once, at half the shell's rate, with its end already in its beginning. */
function made(id: Bed): Promise<AudioBuffer> {
  const had = kept.get(id);
  const now = had ?? work(id);
  kept.delete(id);
  kept.set(id, now);
  for (const old of [...kept.keys()].slice(0, -KEEP)) kept.delete(old);
  if (had === undefined) void NEXT[id]?.reduce((before, next) => before.then(() => made(next)), now).catch(() => undefined);
  return now;
}
function work(id: Bed): Promise<AudioBuffer> {
  const { secs, play } = BEDS[id];
  const ctx = new OfflineAudioContext(2, Math.round((secs + LEAD) * BED_RATE), BED_RATE);
  play({ ctx, lead: LEAD });
  return ctx.startRendering();
}

/** Into the shell's own context. One that can't wait (Firefox's) is played into directly, and has its room breathe out at the end. */
function lay(id: Bed, ctx: BaseAudioContext): void {
  if (!stops(ctx)) return BEDS[id].play({ ctx, lead: 0 });
  void ctx.suspend(0).then(async () => {
    // Whatever goes wrong, the shell gets its loop back: a quiet road and not a page that waits for ever.
    try {
      const s = ctx.createBufferSource();
      s.buffer = await made(id);
      s.connect(ctx.destination);
      s.start(0, LEAD);
    } catch (e) {
      kept.delete(id);
      console.error(`bed ${id}: ${String(e)}`);
    } finally {
      void ctx.resume();
    }
  });
}

const beds = Object.fromEntries((Object.keys(BEDS) as Bed[]).map((id) => [id, { seconds: BEDS[id].secs, draw: (ctx: BaseAudioContext) => lay(id, ctx) }])) as Record<Bed, { readonly seconds: number; draw(ctx: BaseAudioContext): void }>;

type Where = { readonly act: number | null; readonly boss: boolean; readonly shop?: boolean };
const road3 = (act: number | null): 1 | 2 | 3 => (act === 2 ? 2 : act === 3 ? 3 : 1);

/** The bed of a page: the road's own on the road, its tune through the ceiling at the gas station, the map's on the map. */
export function bedOf(page: PageKind, at: Where): Bed {
  const n = road3(at.act);
  if (page === "title" || page === "newRun" || page === "ending") return "title";
  if (page === "run") return "map";
  if (at.shop === true || page === "rest") return `gas.${n}`;
  const road = (["streets", "freeway", "coast"] as const)[n - 1]!;
  return page === "fight" && at.boss ? `${road}.boss` : road;
}

// ---------------------------------------------------------------------------
// The table.

type Step = (typeof STEPS)[number];
/**
 * What a turn brought, held until it has played: the shell lands every event of a step as the step begins, and only
 * `now` waits for the end of it. The first to come is the one that is heard, but for the end of the run.
 */
let held: { sound: Step | null } | null = null;
function eventOf(e: PageEvent): Step | null {
  if (e.e === "fought") {
    held = e.kind === "end" ? { sound: null } : null;
    return said(e);
  }
  if (held === null) return said(e);
  if (e.e !== "now") {
    held.sound = e.e === "end" ? said(e) : (held.sound ?? said(e));
    return null;
  }
  const { sound } = held;
  held = null;
  return sound;
}

/** What the run says happened, outside a fight's own events. */
function said(e: PageEvent): Step | null {
  switch (e.e) {
    case "fought":
      return e.kind === "end" ? "green" : e.kind === "card" ? load(filled(e.key)) : null;
    case "gold":
      return e.n > 0 ? coins(e.n) : "coins.few";
    case "health":
      return e.n > 0 ? "repair" : hurt(-e.n);
    case "card":
      return e.what === "removed" ? "card" : e.what === "upgraded" ? "load.3" : "card";
    case "artifact":
      return "stamp";
    case "fightWon":
      return "won";
    case "end":
      // Passed is quiet: the last horn is the player's own (ending.tsx).
      return e.won ? "won" : "lost";
    default:
      return null;
  }
}
type Ports = Readonly<Record<string, readonly { readonly c: string }[]>>;
/** What the sides hold in the state last shown: a card taken back by Undo, or kept from last turn, counts as it stands. */
let ports: Ports = {};
/** How many cards the side of `load:<card>:<side>` holds with this one, whether or not the state shown has it in already. */
function filled(key: string): number {
  const [, card, side = ""] = key.split(":");
  return (ports[side] ?? []).filter((l) => l.c !== card).length + 1;
}

/** The sounds of the run, which the shell plays as a step lands. Every other one is the board's to say (`mouth.ts`). */
const STEPS = ["green", "load.1", "load.2", "load.3", "coins.few", "coins.many", "repair", "hurt.1", "hurt.2", "hurt.3", "card", "stamp", "won", "lost", "honk.everybody"] as const satisfies readonly Sound[];
const ALL = table();
export const SAID: Readonly<Record<Sound, AudioSound>> = ALL;

export const SOUND: GameAudio<Shape> & { readonly sounds: Readonly<Record<(typeof STEPS)[number], AudioSound>>; readonly beds: Readonly<Record<Bed, { readonly seconds: number; draw(ctx: BaseAudioContext): void }>> } = {
  sounds: Object.fromEntries(STEPS.map((id) => [id, ALL[id]])) as Record<(typeof STEPS)[number], AudioSound>,
  beds,
  mix: { busPeak: { effects: -6, ui: -12 }, momentaryUnderPeak: 9, crossfadeMs: 1400 },
  event: eventOf,
  at(obs): Where {
    const page = obs.page;
    ports = "at" in page && page.at === "fight" ? (page.fight as { readonly ports: Ports }).ports : {};
    return { act: obs.act, boss: "at" in page && page.at === "fight" && page.rank === "boss", shop: "at" in page && (page.at === "shop" || page.at === "rest") };
  },
  bed: bedOf,
};
