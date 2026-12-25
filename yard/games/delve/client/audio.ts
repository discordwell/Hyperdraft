/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Delve's sound as the shell plays it (packages/shell/src/game.ts `GameAudio`; asks G5-shell-plays, G5-shell-audio-shape,
// answered by harness HV-c, cce8a0d78). The effects are drawn in the page by the shared synth from the game's patches
// (audio/patches.ts), each take seeded as the audio report's renderer seeds it (packages/client/tools/audio/render-sfx.ts
// `renderPatch`), so the page plays what the report measured. The beds are the files tools/audio/build.ts builds from their
// pinned downloads into audio/built/, which git ignores: a checkout that has not built them names no bed, and plays
// none. The rules are audio/cues.ts's, given as they are.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import type { AudioBed, AudioMix, AudioSound, GameAudio, SoundAsk } from "../../../packages/shell/src/game.ts";
import { Synth, hashString } from "../../../packages/client/tools/audio/synth.ts";
import { bedAt } from "../../../harness/scaffold/client/audio.ts";
import { game } from "../content/index.ts";
import type { BedId } from "../audio/beds.ts";
import type { DelveSound } from "../audio/cues.ts";
import { FAR_EVERY, SOUNDS, beatSound, bedFor, busOf, farSound, minersFor, pageSound, soundOf, touchSound } from "../audio/cues.ts";
import { MINERS, drawMiners, type MinersId } from "../audio/miners.ts";
import { PATCHES } from "../audio/patches.ts";
import { placed } from "./blow-sounds.ts";
import { cameBack } from "./lively.ts";
import { saidNow } from "./no.ts";
import { bossNears, climbing, musicAfter, takeBeds } from "./skin/quiet.ts";
import type { DelveEvent, Model, Shape } from "./shape.tsx";
import { START_CONTROL } from "../../../packages/shell/src/app/starts.ts";
import { walksOn } from "./turns.ts";
import { onSounds } from "./walk.tsx";
import { dugOnSounds, nextDealtSounds, swungSounds, wonSounds } from "./won.tsx";

/** A take's seed, as `renderPatch` seeds it: the sound's id hashed, and a prime step for each take. */
export const takeSeed = (id: DelveSound, variant: number): number => hashString(id) + variant * 7919;

/** Every sound of the cue table, drawn by its patch into whatever context the shell hands it. */
export const SOUND_TABLE: Readonly<Record<DelveSound, AudioSound>> = Object.fromEntries(
  SOUNDS.map((id): [DelveSound, AudioSound] => {
    const p = PATCHES[id];
    return [id, { bus: busOf(id), variants: p.variants, ms: p.ms, level: p.level, draw: (ctx, variant) => p.draw(new Synth(ctx, takeSeed(id, variant))) }];
  }),
) as Record<DelveSound, AudioSound>;

/** The beds built in this checkout, by bed: each bed's files (`<id>.webm`, `<id>.m4a`), the first the browser plays played. */
export function bedsOf(built: Readonly<Record<string, string>>): Readonly<Partial<Record<BedId, AudioBed>>> {
  const files = new Map<string, string[]>();
  for (const ext of [".webm", ".m4a"])
    for (const [path, url] of Object.entries(built)) {
      if (!path.endsWith(ext)) continue;
      const id = path.slice(path.lastIndexOf("/") + 1, -ext.length);
      files.set(id, [...(files.get(id) ?? []), url]);
    }
  return Object.fromEntries([...files].map(([id, f]) => [id, { files: f }]));
}

const BEDS = bedsOf(import.meta.glob<string>("../audio/built/*.{webm,m4a}", { eager: true, query: "?url", import: "default" }));

/** The King's miners' hammering, drawn in the page: a second bed under a fight. */
const MINING = Object.fromEntries((["miners.far", "miners.near"] as const).map((id): [MinersId, AudioBed] => [id, { ...MINERS, draw: (ctx) => drawMiners(ctx, id) }]));

/**
 * The client's own row event (engine.tsx `rowBlock`) has no cue of the engine's, and `soundOf` reads only the engine's
 * (it throws on this one). A card lifted back to the hand is heard by its row event; one laid on a block by a beat of its
 * own as it lands (2026-12-23); the row emptied by a Work or another step says nothing.
 */
export function eventSound(e: DelveEvent): DelveSound | null {
  // A fight's blows, and what the course and the foes do, are asked for by the cue's own beats (blow-sounds.ts), each on the millisecond it is seen (2026-12-23).
  if (placed(e)) return null;
  // Her steps over the map are its beats' (walk.tsx). A card or a keepsake is heard as it comes where it is kept (taken.tsx), what changes hands at a stall as it gets
  // where it goes (stall-times.ts `handedBeats`), what a fight won pays as it lands on the page after it (won.tsx), and a card raised as the hammer falls on it (raise.tsx, nights.ts).
  if (e.e === "walk" || e.e === "left" || e.e === "cardGained" || e.e === "cardRemoved" || e.e === "relic" || e.e === "gold" || e.e === "cardUpgraded") return null;
  if (e.e !== "row") return soundOf(e as GameEvent);
  // A card laid or moved along the course is heard as it lands there (beats.tsx).
  if (e.from?.startsWith("block:") === true && e.to === "hand") return "row.lift";
  return null;
}

/** Whether the pointer is on the stop of the act's boss. */
const lastStop = (id: string): boolean => typeof document !== "undefined" && document.querySelector(`[data-stop-kind="${LAST_STOP}"]:is([data-action-key="${id}"], [data-control="${id}"])`) !== null;

/** Whether a control of the title begins something, before the gate there: the press on it is the gate's own knock (2026-12-24, as asked: "the press on REGULAR, HARD or TUTORIAL gets the gate's own sound, since that press is what lets the browser sound at all"). */
const atGate = (id: string): boolean => BEGINS.has(id) && typeof document !== "undefined" && document.querySelector(`.mine-title [data-control="${id}"]`) !== null;
const BEGINS: ReadonlySet<string> = new Set([START_CONTROL.regular, START_CONTROL.hard, START_CONTROL.tutorial]);

/** The act whose boss the page's fight is with, or null. */
const bossAct = (m: Model): number | null => {
  const o = (m.obs ?? m.shown)?.inner;
  return o?.screen.view === "encounter" && game.content.cases[o.screen.case.id]?.tier === "boss" ? o.run.act : null;
};

const asked = (sound: DelveSound | null): SoundAsk | null => (sound === null ? null : { sound });

/**
 * How loud the whole of it is: a session at -20 LUFS, as every game's (2026-12-23, as asked: "One loudness for all games: a
 * whole session at -20 LUFS, give or take 1.5, its peak under -1 dB"). It was -21.7 at the shell's own 2. Held by
 * test/loudness.test.tsx.
 */
const MIX = { gain: { master: 3.7 } } as const satisfies AudioMix;

export function audioOf(beds: Readonly<Partial<Record<BedId, AudioBed>>>): GameAudio<Shape> {
  const at = bedAt(game);
  let far = 0;
  return {
    sounds: SOUND_TABLE,
    beds: { ...beds, ...MINING } as Readonly<Record<string, AudioBed>>,
    // Her steps are heard as a lost run's page climbs, and nothing over them (climb.tsx).
    event: (e) => (e.e === "runEnded" && climbing() !== null ? null : eventSound(e)),
    beat: (b) => (b.beat === "hit" || b.beat === "status" || b.beat === "defeat" ? null : beatSound(b)),
    page: (from, to, _, model) => {
      if (from === "fight") musicAfter();
      // A page come back to by UNDO is not heard to open, and nothing on it is heard again.
      if (model !== null && cameBack(model)) return null;
      const act = from === "run" && to === "fight" && model !== null ? bossAct(model) : null;
      // Once the page has asked for his music.
      if (act !== null) queueMicrotask(() => bossNears(act));
      return (model === null ? asked(pageSound(from, to)) : from === "fight" && to === "reward" ? wonSounds(model) : walksOn(from, to) || (from === "title" && to !== "newRun" && to !== "ending") ? (model.took?.night === true ? null : onSounds(model)) : asked(pageSound(from, to)));
    },
    model: (from, to) => (cameBack(to) ? null : (dugOnSounds(from, to) ?? swungSounds(from, to) ?? nextDealtSounds(from, to))),
    touch: (what, on) => asked(what === "refused" && saidNow() === "purse" ? "ui.purse" : what === "down" && atGate(on.id) ? "gate.knock" : what === "over" && lastStop(on.id) ? touchSound(what, on, true) : touchSound(what, on)),
    blow: { sound: "hit.foe" },
    at: (o) => {
      const { screen } = o.inner;
      return { ...at(o.inner), hard: screen.view === "encounter" && game.content.cases[screen.case.id]?.tier === "elite", event: o.event !== undefined };
    },
    mix: MIX,
    bedHand: takeBeds,
    far: { every: FAR_EVERY, sound: (page, where) => asked(farSound(page, where, far++)) },
    bed: (page, where) => {
      const music = bedFor(page, where), miners = minersFor(page, where), all = [...(beds[music] === undefined ? [] : [music]), ...(miners === null ? [] : [miners])];
      return all.length > 1 ? all : (all[0] ?? null);
    },
    // ADDENDUM-15 item 2 (2026-12-20): a bed's file is fetched when its bed is first wanted. Regression (the Mac's
    // browser check of the hosted b5251c643): the press that unlocks sound on the title made every bed's element, and
    // the browser fetched all six beds (about 8.6 MB) where the build before fetched the one that played.
    loads: "wanted",
  };
}

export const audio: GameAudio<Shape> = audioOf(BEDS);
