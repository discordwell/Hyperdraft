// The sound of the game (packages/shell/src/game.ts `GameAudio`): what the music follows (music/pieces.ts), read off the page and off each
// cue as it is heard; which piece a page has; what the hand on the page is heard as. What the cues themselves are heard as is laid over the
// cue table (music/heard.ts). For the pages: `say` plays a sound of the table at once, `darkens` tells the first page's music of its windows.

import type { AudioMix, BedAt, BedHand, EventOf, GameAudio, ModelOf, ObsOf, SoundAsk } from "../../../packages/shell/src/game.ts";
import { soundsFrom } from "../../../packages/shell/src/audio/shared.ts";
import { PATCHES, type SantaSound } from "../audio/patches.ts";
import { LIMIT, WINDOW } from "../content/limit.ts";
import type { Shape } from "./engine.tsx";
import { anew, bedOf, changed } from "./music/band.ts";
import { lights } from "./music/heard.ts";
import { BOSS, DAWN, DESK, FIGHT, HOME, HUT, MACHINE, ROOFS, STABLE, TITLE, lastNote, tonight } from "./music/pieces.ts";
import { HERO, encounterOf, weightOf } from "./table.tsx";

const BEDS = {
  title: bedOf(TITLE, 44), stable: bedOf(STABLE, 30), roofs: bedOf(ROOFS, 48), fight: bedOf(FIGHT, 48), boss: bedOf(BOSS, 65),
  desk: bedOf(DESK, 29), machine: bedOf(MACHINE, 73), hut: bedOf(HUT, 32), dawn: bedOf(DAWN, 24), home: bedOf(HOME, 32),
} as const;
type Bed = keyof typeof BEDS;

/** What stands changes, and the music hears of it, if it does. */
function stands(is: Partial<typeof tonight>): void {
  if (!(Object.keys(is) as (keyof typeof tonight)[]).some((k) => tonight[k] !== is[k])) return;
  Object.assign(tonight, is);
  changed();
}
const turnOf = (turn: number): 1 | 2 | 3 => (((Math.max(1, turn) - 1) % WINDOW) + 1) as 1 | 2 | 3;

let hand: BedHand | null = null;
/** A sound of the table, now, for what a page does by itself. */
export const say = (a: SoundAsk & { readonly sound: SantaSound }): void => hand?.play(a);
/** So many of the first page's windows are dark by now: as many of the four notes are gone. */
export const darkens = (windows: number): void => {
  if (windows > tonight.dark) say({ sound: "window.dark" });
  stands({ dark: windows });
};
/** Ten lights come on somewhere else: on the screen of somebody asleep. */
export const lightsUp = (n: number = LIMIT): void => lights(0, n, 110).forEach(say);
/** The desk's phrase is given its last note: a present was left. */
export const isLeft = (): void => lastNote().forEach(say);

function at(obs: ObsOf<Shape>, model?: ModelOf<Shape>): BedAt {
  const enc = encounterOf(obs), { screen } = obs, boss = enc !== null && enc.enemies.some((e) => weightOf(e.enemy) === "boss");
  // While a replay plays, its cues say how things stand (`event`, `beat`), and what the page has is from before.
  if (enc !== null && model?.shell.busy !== true) stands({ lights: enc.energy, turn: turnOf(enc.turn), foes: false });
  tonight.desk = Math.max(0, obs.run.day - 1);
  const who = screen.view === "fence" ? "shop" : screen.view === "study" ? "hut" : screen.view === "over" ? screen.result : screen.view === "board" && (screen.hub ?? []).some((h) => h.key.endsWith("desk:keep")) ? "desk" : undefined;
  return { act: obs.run.act, boss, ...(who === undefined ? {} : { who }) };
}

/** Each cue of a fight as it is heard. */
function follows(e: EventOf<Shape>): void {
  if (e.e === "encounterStarted") Object.assign(tonight, { lights: LIMIT, turn: 1, foes: false, wide: false });
  else if (e.e === "turnStarted") stands({ turn: turnOf(e.turn), foes: false });
  else if (e.e === "energy") stands({ lights: e.after });
  else if (e.e === "mech" && e.by === "limit" && (e.ev === "reset" || e.ev === "opened")) {
    // The first of a fight is no reset: it was whole.
    if (e.ev === "reset" && tonight.turn === 1 && tonight.lights === LIMIT && !tonight.wide && !tonight.foes) return;
    Object.assign(tonight, { lights: Math.max(tonight.lights, e.n), wide: e.ev === "opened", foes: false, ...(e.ev === "reset" ? { turn: 1 } : {}) });
    anew();
  }
}

/** The music stands under the hand: a blow is some 9 dB over it (../audio/turns.ts measures whole turns). */
const mix: AudioMix = { gain: { master: 2, music: -1, effects: 0, ui: -4 }, crossfadeMs: 1200, riseMs: 300, giveWay: 5 };

export const audio: GameAudio<Shape> = {
  sounds: soundsFrom(PATCHES),
  beds: BEDS,
  mix,
  bedHand: (h) => void (hand = h),
  event: (e) => (follows(e), null),
  beat: (b) => {
    if (b.beat === "turn" && b.who !== HERO) stands({ foes: true });
    return null;
  },
  blow: { sound: "he.hits" },
  at,
  bed: (page, { boss, who }): Bed => {
    if (page === "fight") return boss ? "boss" : "fight";
    if (page === "title") return "title";
    if (page === "newRun") return "stable";
    if (page === "reward" || who === "desk") return "desk";
    if (page === "ending") return who === "won" ? "home" : "dawn";
    if (page === "rest" || who === "hut") return "hut";
    return who === "shop" ? "machine" : "roofs";
  },
  touch: (what, on): (SoundAsk & { readonly sound: SantaSound }) | null => {
    if (on.kind === "card") return what === "lift" ? { sound: "card.lift" } : what === "back" ? { sound: "card.back" } : what === "refused" ? { sound: "refused" } : what === "over" ? { sound: "over", rate: 1.3 } : null;
    if (what === "refused") return { sound: "refused" };
    if (what === "over") return on.kind === "control" ? { sound: "over" } : null;
    if (what !== "press") return null;
    if (on.id === "present") return { sound: "parcel.up" };
    if (on.id === "present-back") return { sound: "parcel.back" };
    if (on.id === "mech:limit:open") return { sound: "button" };
    if (on.id.endsWith("desk:leave")) return { sound: "button", rate: 0.9, gain: -4 };
    return { sound: "press" };
  },
  early: true,
};
