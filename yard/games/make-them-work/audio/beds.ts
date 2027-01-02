// What lies under a page, as the shell plays it (packages/shell/src/game.ts `AudioBed`): the noise of the fight, a morning,
// the tune, the night bus, the last picture. Each plays itself (`live`) and follows now.ts; `draw` is what the tools hear.
// Nothing is a file: every loop is drawn as it is wanted, by a worker (drawn.ts).

import type { AudioBed } from "../../../packages/shell/src/game.ts";
import { BUS_LEVEL, lawn } from "./journey.ts";
import { LEVELS } from "./levels.ts";
import { drawn } from "./drawn.ts";
import { Near, drawNoise, laid } from "./live.ts";
import { Dawn } from "./morning.ts";
import { hears, now } from "./now.ts";
import { NOISES, type NoiseName } from "./noises/index.ts";
import { Place, ready } from "./player.ts";
import { gain } from "./tape.ts";
import { Theme } from "./theme.ts";
import { morningOf } from "./where.ts";

type Live = NonNullable<Extract<AudioBed, { readonly seconds: number }>["live"]>;
/** The page's own context, known from the first bed that plays; and what was asked for before that. */
let page: BaseAudioContext | null = null, asked: readonly NoiseName[] = [];
const bed = (bus: "effects" | "music", seconds: number, live: Live, draw: (ctx: BaseAudioContext) => void | Promise<void>): AudioBed & { readonly seconds: number; readonly live: Live } => ({ ...(bus === "effects" ? { bus } : {}), seconds, live(ctx, to, at) { page = ctx; const ends = live(ctx, to, at); ahead(asked); return ends; }, draw });

/** Fades itself in and out: a loop that comes when it is drawn, which may be after the page has. */
function comes(ctx: BaseAudioContext, to: AudioNode, over: number): GainNode { const g = ctx.createGain(); g.gain.setValueAtTime(0, ctx.currentTime); g.gain.linearRampToValueAtTime(1, ctx.currentTime + over); g.connect(to); return g; }

let road: Promise<AudioBuffer> | null = null;
const rides = (ctx: BaseAudioContext): Promise<AudioBuffer> => (road ??= drawn({ what: "bus" }, true).then(([x]) => laid(ctx, x!.sides, x!.rate)));

export const BEDS = {
  /** The noise of `now.noise`, as near as it goes badly; won, it stops, and the birds of `now.city` sing. */
  noise: bed("effects", 30, (ctx, to, at) => { const p = new Place(ctx, to, now.noise, morningOf(now.city), at, now.badly), un = hears({ goes: () => p.goes(now.badly), wins: () => p.wins() }); return (until) => { un(); p.ends(until); }; }, async (ctx) => { const n = NOISES[now.noise]; new Near(ctx, ctx.destination, n, await drawNoise(ctx, now.noise), LEVELS[now.noise] ?? [0, 0, 0, 0], 0, 0.5, false); }),
  /** The same noise a street away, for a page that is not the fight: he wakes, and it is there. */
  wakes: bed("effects", 30, (ctx, to, at) => { const p = new Place(ctx, to, now.noise, morningOf(now.city), at, 0.5); return (until) => p.ends(until); }, async (ctx) => { const n = NOISES[now.noise]; new Near(ctx, ctx.destination, n, await drawNoise(ctx, now.noise), LEVELS[now.noise] ?? [0, 0, 0, 0], 0, 0.5, false); }),
  /** A morning that is here already: the map, a rest, what a fight has paid. */
  morning: bed("effects", 30, (ctx, to, at) => { const d = new Dawn(ctx, to, morningOf(now.city)); d.comes(at, true); return (until) => d.ends(until); }, async (ctx) => { const { birds } = morningOf(now.city), d = new Dawn(ctx, ctx.destination, morningOf(now.city)); await Promise.all([d.sings(birds[0]!, 0.5, 2, 0.35, 0), d.sings(birds[1]!, 5, -3, -0.6, 0)]); }),
  /** The tune, by how far he is. */
  theme: bed("music", 40, (ctx, to, at) => { const t = new Theme(ctx, to, at, () => now.far); return () => t.ends(0.8); }, (ctx) => void new Theme(ctx, ctx.destination, 0, () => now.far, { seed: "drawn", until: 40 })),
  /** The night bus. */
  bus: bed("effects", 40, (ctx, to) => { let over = false, src: AudioBufferSourceNode | null = null; void rides(ctx).then((b) => { if (over) return; src = ctx.createBufferSource(); src.buffer = b; src.loop = true; const g = ctx.createGain(); g.gain.value = gain(BUS_LEVEL); src.connect(g).connect(comes(ctx, to, 1.2)); src.start(); }); return (until) => { over = true; src?.stop(until + 0.05); }; }, async (ctx) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = await rides(ctx); g.gain.value = gain(BUS_LEVEL); s.connect(g).connect(ctx.destination); s.start(); }),
  /** The last picture: all of them mow, as loud as he alone did on the first morning, and in tune. */
  lawn: bed("effects", 40, (ctx, to, at) => { let ends: ((until: number) => void) | null = null, over = false; void ready(ctx, "mower", true).then((d) => { if (!over) ends = lawn(ctx, to, d, Math.max(at, ctx.currentTime)); }); return (until) => { over = true; ends?.(until); }; }, async (ctx) => void lawn(ctx, ctx.destination, await drawNoise(ctx, "mower"), 0)),
  /** The run is lost: five in the morning, and now he is the noise. */
  lost: bed("effects", 30, (ctx, to, at) => { const p = new Place(ctx, to, "blender", morningOf(now.city), at, 0.45); return (until) => p.ends(until); }, async (ctx) => void new Near(ctx, ctx.destination, NOISES.blender, await drawNoise(ctx, "blender"), LEVELS["blender"] ?? [0, 0, 0, 0], 0, 0.45, false)),
} as const satisfies Readonly<Record<string, AudioBed>>;
export type BedName = keyof typeof BEDS;

/** Draws the noises of the fights he can go to from here, three at the most, so that it is there as the fight is: a slow phone takes some seconds over one. */
export function ahead(ids: readonly NoiseName[]): void { asked = ids; if (page !== null) for (const id of new Set(ids.slice(0, 3))) void ready(page, id); }
