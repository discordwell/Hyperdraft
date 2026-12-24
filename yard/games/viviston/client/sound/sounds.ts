// Every sound, drawn in the page: once, though two players play them (the shell's what a step of the run did, heard.ts; the
// fight's own the rest, mouth.ts), and not before it may be needed: at the first press what a first fight can need, the
// Court and the Bitaxi, a dock and the last ship once they are near.

import type { AudioSound } from "../../../../packages/shell/src/game.ts";
import { RATE } from "../../../../packages/shell/src/audio/level.ts";
import { browserWorld } from "../../../../packages/shell/src/audio/player.ts";
import type { AudioWorld } from "../../../../packages/shell/src/audio/player.ts";
import { NEW_LOOK } from "../weapons.ts";
import { stops } from "./band.ts";
import { HOLD } from "./bays.ts";
import { BITES } from "./bites.ts";
import { BOSSES, isOwn, ownOf } from "./bosses.ts";
import { DEEDS } from "./deeds.ts";
import type { Drawn } from "./flesh.ts";
import { FLESH } from "./flesh.ts";
import { Bench, away, body, seedOf } from "./kit.ts";
import { OFTEN } from "./often.ts";
import { PAGE } from "./page.ts";
import { PLACES } from "./places.ts";
import { press } from "./press.ts";
import { SIGNALS } from "./signals.ts";
import { STRIKES, TAKING } from "./strikes.ts";
import { THEM } from "./them.ts";

const DRAWN = { ...PAGE, ...FLESH, ...STRIKES, ...TAKING, ...THEM, ...BITES, ...BOSSES, ...HOLD, ...OFTEN, ...PLACES, ...DEEDS, ...SIGNALS } as const satisfies Record<string, Drawn>;
export type Sound = keyof typeof DRAWN;

/** How far on a run has to be: anywhere; past its first fight, or before a stop that is none; before a ship of the Court, or of the Bitaxi; before the last one; and what is not drawn before it is asked for. What comes later is drawn later. */
export const NEAR = { start: 0, journey: 1, court: 2, bitaxi: 3, absolute: 4, asked: 5 } as const;
export type Near = (typeof NEAR)[keyof typeof NEAR];
// A signal may be a ship of either of them, and is heard to be.
const JOURNEY: ReadonlySet<Sound> = new Set<Sound>(["pull.skin", "palm", "sleeper", "pull.iron", "free.iron", "home", "aboard", "radio", "undocks", "comes.court", "comes.bitaxi", ...(Object.keys({ ...DEEDS, ...SIGNALS }) as (keyof typeof DEEDS | keyof typeof SIGNALS)[])]);
/** What the new look has in place of: each look draws its own alone. */
const REPLACED: ReadonlySet<Sound> = new Set<Sound>(["eat", "letGo", "weight.melk", "drill.melk", "missile.melk", "hook", "noose", "net", "rack", "leaves"]);
const otherLook = (id: Sound): boolean => (NEW_LOOK ? REPLACED.has(id) : id in BITES || id in HOLD || id in PLACES || id in DEEDS);
export const nearOf = (id: Sound): Near => (otherLook(id) || /* whose turn it is this time is known by `boss` */ isOwn(id) ? NEAR.asked : id === "absolute" ? NEAR.absolute : JOURNEY.has(id) ? NEAR.journey : id.endsWith(".bitaxi") ? NEAR.bitaxi : id.endsWith(".court") ? NEAR.court : NEAR.start);
/** What is heard as a part joins her. */
const JOINS: readonly Sound[] = ["piece.sits", "bay.melk", "bay.bitaxi", "bay.court", "bay.own"];
/** What the title and a first fight ask for in its first two turns, in that order. */
const FIRST: readonly Sound[] = [
  /* the doors of her back are seen as they fall, and must not be missing: they are drawn while the title stands (asked for so, 2026-12-23) */ "doors.shut", "closes", "doors.open", "lay", "breath.out", "box.stands", "comes.melk", "day", "out", "take", "creeps", "grip.melk", "grasp.melk", "brace", "lurker.look", "missile.melk", "raider.look", "wound", "batter", "pelts", "burn", "bends1.melk", "bends2.melk", "bends3.melk", "bends0.melk", "hull.melk", "letGo.look", "stows.box", "stows.wreck", "more", "heart",
  "slick.look", "snatcher.look", "scavenger.look", "boarder.look", "fuse.look", "catcher.look",
  "guillotine.melk", "weight.melk", "ram.melk", "hammer.melk", "saw.melk", "press.melk", "drill.melk",
  // And what may join her after it.
  ...JOINS,
];
const turnOf = (id: Sound): number => (FIRST.includes(id) ? FIRST.indexOf(id) : FIRST.length);
/** In the order they are drawn. */
export const inTurn = <S extends Sound>(ids: readonly S[]): S[] => [...ids].sort((a, b) => nearOf(a) - nearOf(b) || turnOf(a) - turnOf(b));

const TAKE = 7919;
export const SAID: Readonly<Record<Sound, AudioSound>> = Object.fromEntries(
  inTurn(Object.keys(DRAWN) as Sound[]).map((id): [Sound, AudioSound] => {
    const d: Drawn = DRAWN[id];
    return [id, {
      bus: d.bus, variants: d.takes, ms: d.ms, level: d.level,
      draw: (ctx, take) => {
        const b = new Bench(ctx, seedOf(id) + take * TAKE);
        d.draw(b, take, body(b, away(ctx, d.ms, 0.72)));
        const use = () => b.wants.forEach((w) => w.use(w.made));
        if (b.wants.length === 0) return;
        if (!stops(ctx)) {
          void press(ctx, b.wants, true);
          return use();
        }
        void ctx.suspend(0).then(async () => {
          try {
            await press(ctx, b.wants, false);
            use();
          } catch (e) {
            console.error(`a sound: ${id}: ${String(e)}`);
          } finally {
            void ctx.resume();
          }
        });
      },
    }];
  }),
) as Record<Sound, AudioSound>;

// ---------------------------------------------------------------------------
// When.

let near: Near = NEAR.start;
const gates = new Map<Sound, { readonly open: Promise<void>; readonly lift: () => void }>();
function gate(id: Sound): { readonly open: Promise<void>; readonly lift: () => void } {
  const had = gates.get(id);
  if (had !== undefined) return had;
  let lift = (): void => undefined;
  const open = new Promise<void>((ok) => { lift = ok; });
  if (nearOf(id) <= near) lift();
  gates.set(id, { open, lift });
  return { open, lift };
}
/** The run is so far on now: what this needs is drawn. It never goes back. */
export function comes(to: Near): void {
  if (to <= near) return;
  near = to;
  for (const [id, g] of gates) if (nearOf(id) <= near) g.lift();
}
/** It is asked for, whatever was reckoned. */
export const needs = (id: Sound): void => gate(id).lift();

const made = new Map<string, Promise<AudioBuffer>>();
/** A take of a sound as it was drawn, by whichever player wanted it first. */
function once(id: Sound, take: number, rate: number): Promise<AudioBuffer> {
  const key = `${id} ${take} ${rate}`;
  // Each in a turn of its own, or one is levelled and the next begun with no picture between them.
  const buffer = made.get(key) ?? gate(id).open.then(() => new Promise((ok) => setTimeout(ok, 0))).then(() => browserWorld().take(SAID[id], take, rate));
  made.set(key, buffer);
  return buffer;
}
/** Every take of it, now. A fault is noted where it is played. */
export async function drawn(id: Sound): Promise<void> {
  for (let take = 0; take < SAID[id].variants; take++) await once(id, take, RATE).catch(() => undefined);
}
/** A part may join her on this page or on the next one: what is heard of it is drawn before all else that waits (asked for so, 2026-12-23). */
export async function joins(): Promise<void> {
  if (NEW_LOOK) for (const id of JOINS) await drawn(id);
}
/** Past the first fight, the last ship of this act is of this kind: what only it has is drawn, after all that waited before (asked for so, 2026-12-23). */
export async function boss(kind: string): Promise<void> {
  for (const id of ownOf(kind)) { needs(id); await drawn(id); }
}
const NAMES = new Map(Object.entries(SAID).map(([id, s]) => [s, id as Sound]));
/** The world of the fight's player. */
export const world = (): AudioWorld => ({ ...browserWorld(), take: (sound, take, rate) => once(NAMES.get(sound)!, take, rate) });
/** The same sounds for the shell's player: what is drawn there is what was drawn already. */
export const lent = (ids: readonly Sound[]): Record<string, AudioSound> =>
  Object.fromEntries(inTurn(ids).map((id) => [id, {
    ...SAID[id],
    draw: async (ctx: BaseAudioContext, take: number): Promise<void> => {
      const s = ctx.createBufferSource();
      s.buffer = await once(id, take, ctx.sampleRate);
      s.connect(ctx.destination);
      s.start();
    },
  }]));
