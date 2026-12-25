/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Beast's sound as the shell plays it (packages/shell/src/game.ts `GameAudio`; L47, LN202). The effects are drawn in the
// page by the shared synth from the game's patches (audio/patches.ts), each take seeded as the audio report's renderer
// seeds it (packages/client/tools/audio/render-sfx.ts `renderPatch`), so the page plays what the report measured. The
// beds are the files tools/audio/build.ts builds from their pinned downloads into audio/built/, which git ignores: a
// checkout that has not built them names no bed, and plays none. The rules are audio/cues.ts's: every engine event by its own
// values, the two beats no event voices (his leap as a play's scare starts, a thing's lunge as its move does), and a bed
// by the kind of page, the floor the run is on and whether the fight is a boss's.

import type { AudioBed, AudioSound, BedAt, GameAudio, SoundAsk } from "../../../packages/shell/src/game.ts";
import { relicsOffered } from "../../../packages/core/src/index.ts";
import { Synth, hashString } from "../../../packages/client/tools/audio/synth.ts";
import type { BedId } from "../audio/beds.ts";
import { BEDS as PINNED } from "../audio/beds.ts";
import type { BeastSound } from "../audio/cues.ts";
import { closing } from "./script-shots.ts";
import { unlit } from "./all-along.ts";
import { inQuiet } from "./quiet.ts";
import { refuse, refusedBy } from "./skin/no.ts";
import { AFTER_SOUND, PACK_BOSSES, SCRIPT_SOUND, SOUNDS, TURN_SOUND, beatSoundOf, bedFor, busOf, follows, soundOf, touchSound } from "../audio/cues.ts";
import { PATCHES } from "../audio/patches.ts";
import { FAR } from "../mechanics/cage/foes/scp_1471.ts";
import { CAGE } from "../mechanics/types.ts";
import { LAST_TURN } from "../content/act3/script.ts";
import { BOSSES_LATER, gameAt } from "./acts.ts";
import { lastDoor } from "./last-door.ts";
import { stepsOf } from "./from-far.ts";
import { FEAR, FEAR_BED, isAfraid } from "./low-health.tsx";
import type { BeastObs, Heard, Model, Shape } from "./shape.tsx";
import { HERO } from "./shape.tsx";
import { listAsked } from "./card-now.ts";
import { cageOf, hisLamps, inForGood, standOf, turnShown } from "./table.tsx";
import { tapeNow } from "./rewind.tsx";
import { justPaid, wonModel } from "./room-behind.tsx";
import { ARRIVES } from "./storeroom.tsx";
import { chapterAct } from "./seam.ts";
import { endOf, moveOf, rewardPart } from "./turns.ts";
import { atTheScene, cameTo, overOf } from "./views.tsx";

/** A take's seed, as `renderPatch` seeds it: the sound's id hashed, and a prime step for each take. */
export const takeSeed = (id: BeastSound, variant: number): number => hashString(id) + variant * 7919;

/** Every sound of the cue table, drawn by its patch into whatever context the shell hands it. */
export const SOUND_TABLE: Readonly<Record<BeastSound, AudioSound>> = Object.fromEntries(
  SOUNDS.map((id): [BeastSound, AudioSound] => {
    const p = PATCHES[id];
    return [id, { bus: busOf(id), variants: p.variants, ms: p.ms, level: p.level, draw: (ctx, variant) => p.draw(new Synth(ctx, takeSeed(id, variant))) }];
  }),
) as Record<BeastSound, AudioSound>;

/** Which bed a built file is; one of a bed as it was made before (audio/beds.ts `file`) is none. */
const BED_OF: ReadonlyMap<string, BedId> = new Map(PINNED.map((b) => [b.file, b.id]));

/** The beds built in this checkout, by bed: each bed's two files, the first the browser plays played. */
export function bedsOf(built: Readonly<Record<string, string>>): Readonly<Partial<Record<BedId, AudioBed>>> {
  const files = new Map<string, string[]>();
  for (const ext of [".webm", ".m4a"])
    for (const [path, url] of Object.entries(built)) {
      if (!path.endsWith(ext)) continue;
      const id = BED_OF.get(path.slice(path.lastIndexOf("/") + 1, -ext.length));
      if (id !== undefined) files.set(id, [...(files.get(id) ?? []), url]);
    }
  return Object.fromEntries([...files].map(([id, f]) => [id, { files: f }]));
}

const BEDS = bedsOf(import.meta.glob<string>("../audio/built/*.{webm,m4a}", { eager: true, query: "?url", import: "default" }));

/** The bosses a page may meet: the pack's, of all three acts. */
export const BOSSES: ReadonlySet<string> = PACK_BOSSES;

/**
 * Where the run stands for its bed: its act (the one the bar names, so that under an act's closing that act's own bed
 * plays on; 2026-12-24, as asked), whether the fight under way holds a boss, and what lies over it: SCP-3125's field, or
 * his fear while he is low. The game is the one the observation's run is stepped against (acts.ts `gameAt`).
 */
export function bedAt(o: BeastObs, m?: Pick<Model, "seam" | "scene" | "after" | "obs" | "shown">): BedAt {
  // The scene after the Doorman has the music of a run that is won, until it is cut off; then the hall has only its own hum.
  if (m !== undefined && atTheScene(m)) return { act: o.run.act, boss: false, who: m.after != null || m.scene > 1 ? HALL : WON_MUSIC };
  const enemies = gameAt(o).content.enemies as Readonly<Record<string, { readonly role: string } | undefined>>;
  const gate = o.screen.view === "encounter" ? (o.screen.mech?.[CAGE] as { readonly gate?: { readonly stage: string; readonly turn: number } } | undefined)?.gate : undefined;
  // Nobody of a boss's role stands in the very last fight: it is the room's.
  const boss = gate !== undefined || (o.screen.view === "encounter" && o.screen.enemies.some((e) => enemies[e.enemy]?.role === "boss"));
  const field = gate?.stage === "part" || (gate?.stage === "script" && gate.turn < LAST_TURN);
  const low = o.screen.view === "encounter" && isAfraid(o.run.hp, o.run.maxHp);
  return { act: (m === undefined ? undefined : chapterAct(m)) ?? o.run.act, boss, ...(field ? { who: gate.stage === "part" ? FIELD : WHOLE } : low ? { who: FEAR } : {}) };
}

/** Each of `Heard`'s, and how it sounds: a price counted, and a rod come down in its place, higher than the one before. */
const HEARD: Readonly<Record<Heard["what"], BeastSound>> = { lands: "cage.rattle", shivers: "bars.shiver", counts: "price.counts", goes: "bars.taken", sits: "cell.sits", marks: "lens.lands", chalks: "day.chalk", lamps: "turn.lights", horn: "beast.honk", knocks: "lens.knock", rod: "bars.rod", betters: "card.better", winds: "tape.winds", halts: "tape.halts", hatch: "lamps.contact", gives: "place.gives", corner: "screen.corner", ...AFTER_SOUND, ...SCRIPT_SOUND };
/** A lamp of the machine's is heard well under the coin that paid (as asked, 2026-12-25), dB. */
const HATCH = -11;

/** The close is over and the script's last turn has begun, in a room with a spider still loose in it (2026-12-23: they thin, heard). */
const theyThin = (m: Model): boolean => {
  const o = m.shown ?? m.obs;
  return m.told?.script?.turn === LAST_TURN && m.told.script.over === true && o?.screen.view === "encounter" && o.screen.enemies.some((e) => e.enemy === BOSSES_LATER.enemies.spider && standOf(m, e.uid as unknown as number) === "loose");
};

/** The steps SCP-1471 still has to go, as the page shows it; null where it is not, or not loose. */
const stepsLeft = (m: Model): number | null => (turnShown(m)?.cage ?? cageOf(m.shown ?? m.obs))?.things.map(stepsOf).find((n) => n !== null) ?? null;
/**
 * The step it has just taken, heard as it is seen to take it (2026-12-24). Nothing as it stands there at first, as a step is
 * taken back, or as it has struck and is far away again: that is silent, as asked.
 */
function stepHeard(from: Model, to: Model): readonly (SoundAsk & { readonly sound: BeastSound })[] {
  const [was, now] = [stepsLeft(from), stepsLeft(to)];
  return was === null || now === null || now >= was || (was === FAR && now === 1) ? [] : follows(now);
}

/** What the page itself makes heard: `Heard`'s, and the card held as it comes over what it can be played on. */
function modelSound(from: Model, to: Model): (SoundAsk & { readonly sound: BeastSound }) | null {
  const heard = to.heard ?? null;
  // The room of SCP-3125 is gone for so long, and every sound of it with it (gives-way.tsx).
  if (heard?.what === "gives" && heard.n !== from.heard?.n) return { sound: "place.gives", dip: 60, dipFor: heard.step ?? 300 };
  if (heard !== null && heard.n !== from.heard?.n) return { sound: HEARD[heard.what], ...(heard.step === undefined ? {} : { rate: 2 ** (Math.min(12, 2 * heard.step) / 12) }), ...(heard.what === "hatch" ? { gain: HATCH } : {}) };
  // A page of cards to pick from is laid over the fight, and left with nothing taken the card is back in its place.
  const [was, now] = [listAsked(from.obs), listAsked(to.obs)];
  if (was === null && now !== null) return { sound: "card.draw", rate: 0.85 };
  if (was?.unplayed === true && now === null && to.obs?.screen.view === "encounter" && to.obs.screen.hand.some((c) => c.uid === was.by?.uid)) return { sound: "card.back" };
  if (theyThin(to) && !theyThin(from)) return { sound: "limb.gone", rate: 0.7, gain: -5 };
  return from.obs === to.obs && to.over != null && to.over !== from.over ? { sound: "card.over" } : null;
}
/** A card the pointer comes to ticks higher and softer than one held as it comes over a thing. */
const POINTED = { rate: 1.3, gain: -5 } as const;
/** The least between two ticks of the pointer, ms (2026-12-23, as asked): a sweep over the hand is no rattle. */
const TICKS = 80;
const asked = (sound: BeastSound | null) => (sound === null ? null : { sound });

/** What is heard as one page, or what lies over it, becomes the next, both by the shell's names; null for a turn with no sound of its own (the title's sheet has the press's). */
function turnSound(from: string, to: string, lost = false): SoundAsk | null {
  const [a, b] = [endOf(from), endOf(to)];
  const move = a === null || b === null ? null : moveOf(a, b, lost);
  return move === null || move === "leaf" ? null : TURN_SOUND[move];
}

/** Whether the step he is in ended an act, and its closing or the heal after it stands over the page or did. */
const comesUp = (m: Model): boolean => (m.seam ?? null) !== null || m.rest?.by === "acts";
/**
 * What the way up an act sounds like, each part with what is seen of it (2026-12-24, as asked): the heal as its own page
 * comes, and the lift, the new day's chalk and his camera's two beeps where a fight begins there, as the act's first page
 * stands there with nothing over it. Regression (filmed, 2026-12-24): all of it was heard at once under the closing's
 * first picture, and what it belongs to came silent.
 */
function newAct(m: Model): readonly (SoundAsk & { readonly sound: BeastSound })[] {
  const over = overOf(m);
  if (over === "rested") return [{ sound: "heal", after: 120 }];
  if (over !== null || !cameTo(m)) return [];
  return [{ sound: "act.up" }, { sound: "day.chalk", after: 420 }, ...(m.obs?.screen.view === "encounter" ? [{ sound: "fight.start", after: 900 } as const] : [])];
}
/** The locks of the lockers a page opens on, each as it is seen to let go (storeroom.tsx `ARRIVES`), a tone higher than the one before; none where the same stood before it. */
function locksOpen(was: BeastObs | null, now: BeastObs | null): readonly (SoundAsk & { readonly sound: BeastSound })[] {
  const [before, here] = [was, now].map((o) => (o?.screen.view === "reward" ? relicsOffered(o.screen.choice).map((r) => r.relic) : []));
  return here!.join() === before!.join() ? [] : here!.map((_, i) => ({ sound: "locker.opens", after: ARRIVES.first + i * ARRIVES.next, rate: 2 ** ((2 * i) / 12) }));
}
const both = (own: SoundAsk | null, more: readonly SoundAsk[]): readonly SoundAsk[] => [...(own === null ? [] : [own]), ...more];

/** The door that wins the fight has shut on what was left of it, in the step that is playing. */
const lastShut = (m: Model): boolean => {
  const was = m.won?.shown?.screen;
  return was?.view === "encounter" && (m.view?.encounter?.caged?.length ?? 0) > (was.caged?.length ?? 0);
};

/** What ends the run's last fight has been seen, Ruth's desk gone: it is quiet till the ending (2026-12-23, asked for so). */
const runIsWon = (m: Model): boolean => {
  const now = m.obs?.screen, was = m.shown?.screen;
  const left = was?.view === "encounter" ? was.enemies.find((e) => e.enemy === BOSSES_LATER.enemies.terminal) : undefined;
  return now?.view === "over" && now.result === "won" && left !== undefined && m.view?.encounter?.enemies.some((e) => e.uid === left.uid) !== true;
};
/** How far under its place the hall's hum is as he does what he does for a won fight, dB: the win is heard over it. */
const HUM = 6;

/** The beds of SCP-3125's room, under the fights' with it for as long as its field takes cards (2026-12-23): in the first, and in the second, where all of it hangs over him. */
export const FIELD = "field", WHOLE = "whole";
/**
 * What that room sounds like, drawn in the page (2026-12-25). Five notes close together over 110 Hz, so that they beat slowly
 * against each other and never settle; the air of a place far too large for the building, that comes and goes through the gap five
 * times in twenty seconds, as if it breathed; and now and then, a long way up, a joint turning over. `whole`: it is nearer, and under each
 * breath there is a beat lower than the floor. Every tone goes a whole number of times into the loop, and every breath is out as it ends.
 */
const roomBed = (whole: boolean): AudioBed => {
  const seconds = 20, breaths = 5;
  return {
    seconds,
    rate: 24_000,
    draw: (ctx) => {
      const out = ctx.destination, near = whole ? 1.35 : 1;
      for (const [i, f] of [110, 110.3, 116.55, 164.8, 233.2].entries()) {
        const [tone, level, slow, deep] = [ctx.createOscillator(), ctx.createGain(), ctx.createOscillator(), ctx.createGain()];
        tone.type = i < 3 ? "triangle" : "sine";
        tone.frequency.value = f;
        level.gain.value = i < 3 ? 0.06 : 0.03;
        slow.frequency.value = (2 * (i + 1)) / seconds;
        deep.gain.value = level.gain.value * 0.6;
        slow.connect(deep).connect(level.gain);
        tone.connect(level).connect(out);
        tone.start(0);
        slow.start(0);
      }
      // The same noise each time: a bed is one file.
      const noise = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate), data = noise.getChannelData(0);
      for (let i = 0, x = 31; i < data.length; i++) { x = (x * 48271) % 2147483647; data[i] = (x / 2147483647) * 2 - 1; }
      const each = seconds / breaths;
      for (let k = 0; k < breaths; k++) {
        const at = k * each, [air, band, dark, swell] = [ctx.createBufferSource(), ctx.createBiquadFilter(), ctx.createBiquadFilter(), ctx.createGain()];
        const high = 210 + 60 * ((k * 3) % 5), loud = 0.34 * near * (0.7 + 0.075 * ((k * 2) % 5));
        air.buffer = noise;
        band.type = "bandpass"; band.Q.value = 1.7;
        band.frequency.setValueAtTime(high * 0.6, at); band.frequency.linearRampToValueAtTime(high * 1.5, at + each * 0.42); band.frequency.linearRampToValueAtTime(high * 0.55, at + each);
        dark.type = "lowpass"; dark.frequency.value = 900;
        swell.gain.setValueAtTime(0, at); swell.gain.linearRampToValueAtTime(loud, at + each * 0.4); swell.gain.linearRampToValueAtTime(loud * 0.3, at + each * 0.62); swell.gain.linearRampToValueAtTime(0, at + each * 0.99);
        air.connect(band).connect(dark).connect(swell).connect(out);
        air.start(at, at * 0.7, each);
        if (!whole) continue;
        for (const [late, much] of [[0.38, 0.3], [0.47, 0.2]] as const) {
          const [beat, body] = [ctx.createOscillator(), ctx.createGain()], t = at + each * late;
          beat.frequency.setValueAtTime(46, t); beat.frequency.exponentialRampToValueAtTime(33, t + 0.5);
          body.gain.setValueAtTime(0, t); body.gain.linearRampToValueAtTime(much, t + 0.05); body.gain.exponentialRampToValueAtTime(0.0008, t + 0.8);
          beat.connect(body).connect(out);
          beat.start(t); beat.stop(t + 0.85);
        }
      }
      // A joint, far up: it creaks, and turns over; what comes back from the walls is longer than the sound.
      for (const [at, f, much] of [[2.6, 214, 0.05], [9.3, 158, 0.07], [16.1, 262, 0.045]] as const) for (let n = 0; n < 9; n++) {
        const t = at + n * (0.085 - n * 0.005), last = n === 8;
        for (const [by, share] of [[1, 1], [2.7, 0.5], [5.1, 0.22]] as const) for (const [echo, soft] of [[0, 1], [0.31, 0.34], [0.67, 0.16]] as const) {
          const [knock, level] = [ctx.createOscillator(), ctx.createGain()], long = last ? 0.22 : 0.035;
          knock.frequency.value = f * by * (1 + n * 0.018) * (last ? 0.72 : 1);
          level.gain.setValueAtTime(0, t + echo); level.gain.linearRampToValueAtTime(much * near * share * soft * (last ? 2.1 : 0.5 + n * 0.06), t + echo + 0.002); level.gain.exponentialRampToValueAtTime(0.0002, t + echo + long);
          knock.connect(level).connect(out);
          knock.start(t + echo); knock.stop(t + echo + long + 0.01);
        }
      }
    },
  };
};

/** The two beds of the scene after the Doorman (after.tsx): the run's ending's own music, and the hall's hum once that is cut off. */
const WON_MUSIC = "won music", HALL = "hall";
/** What an empty hall of concrete has to say: its mains, an octave over it, and air a long way off. Each goes a whole number of times into the loop. */
const HALL_BED: AudioBed = {
  seconds: 10,
  rate: 24_000,
  draw: (ctx) => {
    for (const [f, level, slow] of [[50, 0.036, 1], [100, 0.026, 2], [100.3, 0.015, 3], [150, 0.007, 1], [200.1, 0.008, 4], [300.2, 0.003, 3], [74.9, 0.011, 1]] as const) {
      const [tone, gain, wave, deep] = [ctx.createOscillator(), ctx.createGain(), ctx.createOscillator(), ctx.createGain()];
      tone.type = f < 120 ? "triangle" : "sine";
      tone.frequency.value = f;
      gain.gain.value = level;
      wave.frequency.value = slow / 10;
      deep.gain.value = level * 0.35;
      wave.connect(deep).connect(gain.gain);
      tone.connect(gain).connect(ctx.destination);
      tone.start(0);
      wave.start(0);
    }
  },
};

/** The beds of a floor, not of his cell or the ending. */
const FLOORS: ReadonlySet<BedId> = new Set(["deep-cells", "offices", "yard"]);

/** Whether the Grey Man has the hum of the lamps stopped (his-lights.tsx): till his first blow lands, and as long as they are down for Wipe It Clean. */
const hisHush = (m: Model): boolean => {
  const lamps = hisLamps(m);
  return lamps === "sunk" || lamps === "out" || (lamps === "lays" && m.told?.strikes !== undefined);
};

export function audioOf(beds: Readonly<Partial<Record<BedId, AudioBed>>>): GameAudio<Shape> {
  /** When the pointer last ticked. */
  let ticked = -Infinity;
  /** The act the last page turned to was in, null for none of a run's. */
  let act: number | null = null;
  return {
    sounds: SOUND_TABLE,
    beds: { ...(beds as Readonly<Record<string, AudioBed>>), [FIELD]: roomBed(false), [WHOLE]: roomBed(true), [FEAR]: FEAR_BED, [HALL]: HALL_BED },
    event: (e) => soundOf(e, BOSSES),
    beat: beatSoundOf(HERO),
    touch: (what, on) => {
      // What is refused is seen as it is heard, and one No is over before the next is told.
      if (what === "refused" && !refuse(refusedBy(on.kind, on.id), performance.now())) return null;
      const sound = touchSound(what, on.kind, on.id);
      if (what !== "over" || sound === null) return asked(sound);
      const now = performance.now();
      if (now - ticked < TICKS) return null;
      ticked = now;
      return { sound, ...(on.kind === "card" ? POINTED : {}) };
    },
    blow: { sound: "hit.beast" },
    at: bedAt,
    bed: (page, where) => {
      if (where.who === HALL) return HALL;
      if (where.who === WON_MUSIC) return beds.ending === undefined ? null : "ending";
      const id = bedFor(page, where);
      const own = beds[id] === undefined ? [] : [id];
      if (page === "fight" && (where.who === FIELD || where.who === WHOLE || where.who === FEAR)) return [...own, where.who];
      return own[0] ?? null;
    },
    // A fight's music plays on behind its door: outside it comes through the wall, and the door opens it (2026-12-23).
    muffled: (page, o) => page !== "fight" && o !== null && FLOORS.has(bedFor(page, bedAt(o))),
    // A bed stands under his blows and theirs, evened (audio/beds.ts), and goes 5 to 9 dB down under each. The whole of a
    // session is at -20 LUFS, as every game's (2026-12-23, as asked: "One loudness for all games: a whole session at -20
    // LUFS, give or take 1.5, its peak under -1 dB"); the master gain sets it, and test/loudness.test.tsx holds it.
    mix: { gain: { master: 6.2, music: -8 }, giveWay: 9 },
    // How one page becomes the next is heard as what his camera does (turns.ts; 2026-12-23), and so is each picture of a
    // story laid over a page, and of a run's end.
    // A run that is won ends in one sound, its own (`run.won`), and one lost to a blow stops at the fight's own picture: his desk fell in that (beats.tsx `fallsBeats`).
    page: (from, to, o, m) => {
      const was = act;
      act = o?.run.act ?? null;
      // A page come back to by UNDO is not heard to open, and nothing on it is heard again.
      if (m?.shell.back === true) return null;
      if (from === "fight" && o?.screen.view === "over" && (o.screen.result === "won" || (m !== null && tapeNow(m) !== null))) return null;
      // Under an act's closing nothing of the page is heard, which turns there unseen.
      if (m !== null && comesUp(m) && overOf(m) === "scene") return null;
      const own = both(turnSound(from, to, o?.screen.view === "over" && o.screen.result === "lost"), to === "reward" ? locksOpen(null, o) : []);
      return m !== null && was !== null && act === was + 1 ? both(null, [...own, ...newAct(m)]) : own;
    },
    over: (from, to, o, m) => {
      // The opening's first picture comes as its page does, and is heard with it.
      if (to === "intro:0") return null;
      const page = o?.screen.view === "encounter" ? "fight" : "run";
      const own = turnSound(from ?? page, to ?? page);
      return m !== null && comesUp(m) ? both(own, newAct(m)) : own;
    },
    // The room is still at the close of the last room's script: the beds are gone, in dB no one hears. And it is quiet from
    // the door that wins a fight until its pay has been counted, so the slam and the prices are heard alone (asked for so, 2026-12-23);
    // a boss's last door ends the fight's music (last-door.ts). The hum of the lamps stops with them (all-along.ts), and before
    // the other bosses there is his tape alone (quiet.ts); it drops out too while he takes a card (palm.tsx), and with the lamps till his first blow lands, and all the turn he is to wipe it clean. As the lamps come up over what he does for a won fight, the hall's
    // hum comes back, low; and the picture that stops then cuts it off, as a paused video does, until he goes on (as asked,
    // 2026-12-23: "the hall's hum is cut off as a paused video is, and comes back as he goes on").
    hush: (page, _obs, m) => {
      if (m === null) return 0;
      if (atTheScene(m)) return m.after === "cut" ? 80 : 0;
      if (closing(m) !== null || (page === "fight" && (unlit(m) || inQuiet(m) || m.told?.palm !== undefined || hisHush(m)))) return 80;
      if (page === "fight" && (runIsWon(m) || inForGood(m) === "still")) return 80;
      // Regression (filmed, 2026-12-23): it stayed quiet for as long as the won fight's picture stood there, till a card was taken.
      if (page === "reward") return justPaid(m) && m.won?.counted !== true && wonModel(m) !== null ? 80 : 0;
      if (page !== "fight" || !lastShut(m)) return 0;
      return lastDoor(m.won?.shown) === "boss" ? 80 : m.told?.won === true ? HUM : 20;
    },
    model: (from, to) => {
      if (to.shell.back === true && from.obs !== to.obs) return null;
      if (from.scene !== to.scene && to.obs?.screen.view === "over") return TURN_SOUND.shutter;
      // As the page goes, not at the press: it stands until the card he took is in his deck (stops.ts `keeps`; 2026-12-23).
      const [was, now] = [from.shown ?? from.obs, to.shown ?? to.obs], left = rewardPart(was);
      if (left !== null && rewardPart(now) === "trophy") {
        const opens = locksOpen(was, now);
        if (left === "card") return both(TURN_SOUND.swing, opens);
        if (opens.length > 0) return opens;
      }
      const own = modelSound(from, to), step = stepHeard(from, to);
      return step.length === 0 ? own : own === null ? step : [own, ...step];
    },
    // LN673 (2026-12-20): a bed's file is fetched when its bed is first wanted, as block world's are. Regression (the
    // Mac's browser check of the hosted build): the press that unlocks sound on the title made every bed's element, and
    // the browser fetched all seven beds (about 15 MB) before the run had played one.
    loads: "wanted",
    // The bed of a run's first fight is fetched on the page the run is started from, once that page's own plays: on a first
    // visit that fight had no music for 4.5 s (asked for so, 2026-12-23). Since 2026-12-24 the title starts the runs.
    fetches: (page) => (page === "title" || page === "newRun" ? [bedFor("fight", { act: 1, boss: false })].filter((id) => beds[id] !== undefined) : []),
  };
}

export const audio: GameAudio<Shape> = audioOf(BEDS);
