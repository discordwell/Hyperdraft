// The sound of the game (packages/shell/src/game.ts `GameAudio`): what the music follows (music/pieces.ts), read off the page and off each
// cue as it is heard; which piece a page has; what the hand on the page is heard as. What the cues themselves are heard as is laid over the
// cue table (music/heard.ts). `say` is for the pages: a sound of the table, now.

import type { AudioMix, BedAt, BedHand, EventOf, GameAudio, ModelOf, ObsOf, SoundAsk } from "../../../packages/shell/src/game.ts";
import { soundsFrom } from "../../../packages/shell/src/audio/shared.ts";
import { PATCHES, type SantaSound } from "../audio/patches.ts";
import { LIMIT, WINDOW } from "../content/limit.ts";
import type { Shape } from "./engine.tsx";
import { anew, bedOf, changed } from "./music/band.ts";
import { type Heard, lights } from "./music/heard.ts";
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
/** Which of the three turns it is, by how many are left until the reset, this one counted. */
const turnOf = (left: number): 1 | 2 | 3 => Math.min(WINDOW, Math.max(1, WINDOW + 1 - left)) as 1 | 2 | 3;

let hand: BedHand | null = null;
export const say = (a: SoundAsk & { readonly sound: SantaSound }): void => hand?.play(a);

// ---- two pages that are heard as they go ---------------------------------------------------------------------------------

/** When the story's three windows go out, and what happens at a desk where a present is left, in ms from the page's coming (ridge.tsx `OUT`, desk.tsx `T`). */
const OUT = [700, 1400, 2100] as const, LEFT = { press: 420, lamps: 640, each: 85, light: 1540, hand: 1760 } as const;
let story: readonly ReturnType<typeof setTimeout>[] = [];
/** His arm goes down three chimneys: each time a window is dark, and one of the four notes is gone from then on. */
function windowsGo(): void {
  story.forEach(clearTimeout);
  tonight.dark = 0;
  anew();
  story = OUT.map((ms, i) => setTimeout(() => (say({ sound: "window.dark", rate: 1 - 0.08 * i }), stands({ dark: i + 1 })), ms));
}
/** The button, their ten lights, their window, and then the phrase that was played there gets its last note. */
const isLeft = (): readonly Heard[] => [
  { sound: "parcel.back" }, { sound: "button", after: LEFT.press }, ...lights(0, LIMIT, LEFT.each).map((a) => ({ ...a, after: LEFT.lamps + (a.after ?? 0), gain: (a.gain ?? 0) - 3 })),
  { sound: "window.lit", after: LEFT.light }, ...lastNote().map((a) => ({ ...a, after: LEFT.hand + (a.after ?? 0) })),
];
let shows: "story" | "left" | null = null;
/** One of the two comes, or goes. Told by what the page shows and not by the shell's `over`, which is silent where the page beneath turns with it. */
function comes(now: typeof shows): void {
  if (now === shows) return;
  // Who goes on before the last window is dark has seen it all the same.
  if (shows === "story") story.forEach(clearTimeout), stands({ dark: OUT.length });
  shows = now;
  if (now === "story") windowsGo();
  if (now === "left") isLeft().forEach(say);
}

/** The last house: quiet until the light is on there (won.tsx). */
export const wakes = (on: boolean): void => stands({ wakes: on });

// ---- where it stands -----------------------------------------------------------------------------------------------------

/** Which page it is where its kind does not say. */
function placeIn(obs: ObsOf<Shape>, model?: ModelOf<Shape>): string | undefined {
  const { screen } = obs;
  if (model?.shell.intro === true) return "story";
  if (model != null && model.left !== null) return "desk";
  if (screen.view === "reward") return screen.opening === true || screen.choice.choice === "prizeRelic" ? "stable" : "desk";
  if (screen.view === "board") return (screen.hub ?? []).some((h) => h.key.endsWith("desk:keep")) ? "desk" : undefined;
  return screen.view === "fence" ? "shop" : screen.view === "study" ? "hut" : screen.view === "over" ? screen.result : undefined;
}
function at(obs: ObsOf<Shape>, model?: ModelOf<Shape>): BedAt {
  const enc = encounterOf(obs), boss = enc !== null && enc.enemies.some((e) => weightOf(e.enemy) === "boss"), who = placeIn(obs, model);
  comes(who === "story" ? who : model != null && model.left !== null ? "left" : null);
  // While a replay plays, its cues say how things stand (`event`, `beat`), and what the page has is from before.
  const left = (obs as { readonly counts?: readonly { readonly id: string; readonly n: unknown }[] }).counts?.find((c) => c.id === "resets")?.n;
  if (enc !== null && model?.shell.busy !== true) stands({ lights: enc.energy, turn: turnOf(typeof left === "number" ? left : WINDOW), foes: false });
  // A desk keeps its two bars until one is out of it, whatever day it is by then.
  if (who !== "desk") tonight.desk = obs.run.day;
  return { act: obs.run.act, boss, ...(who === undefined ? {} : { who }) };
}

/** Each cue of a fight as it is heard. */
function follows(e: EventOf<Shape>): void {
  if (e.e === "encounterStarted") Object.assign(tonight, { lights: LIMIT, turn: 1, foes: false, wide: false });
  else if (e.e === "turnStarted") stands({ turn: e.turn === 1 ? 1 : ((tonight.turn % WINDOW) + 1) as 1 | 2 | 3, foes: false });
  else if (e.e === "energy") stands({ lights: e.after });
  else if (e.e === "mech" && e.by === "limit" && (e.ev === "reset" || e.ev === "opened")) {
    // As a fight begins it is whole: that is no reset.
    const first = e.ev === "reset" && !tonight.foes && tonight.lights === LIMIT && !tonight.wide;
    Object.assign(tonight, { lights: e.n, wide: e.ev === "opened", foes: false, ...(e.ev === "reset" ? { turn: 1 } : {}) });
    if (!first) anew();
  }
}

/** The music stands under the hand, and a blow well over it; ../audio/turns.ts measures whole turns. */
const mix: AudioMix = { gain: { master: 4, music: -5, effects: 1, ui: -6 }, crossfadeMs: 1200, riseMs: 300, giveWay: 5 };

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
    if (page === "title" || who === "story") return "title";
    if (page === "fight") return boss ? "boss" : "fight";
    if (page === "newRun" || who === "stable") return "stable";
    if (page === "reward" || who === "desk") return "desk";
    if (page === "ending") return who === "won" ? "home" : "dawn";
    if (page === "rest" || who === "hut") return "hut";
    return who === "shop" ? "machine" : "roofs";
  },
  page: (_, to) => {
    // Every window is yellow again.
    if (to === "title") comes(null), stands({ dark: 0 });
    return null;
  },
  touch: (what, on): Heard | null => {
    if (on.kind === "card") return what === "lift" ? { sound: "card.lift" } : what === "back" ? { sound: "card.back" } : what === "refused" ? { sound: "refused" } : what === "over" ? { sound: "over", rate: 1.3 } : null;
    if (what === "refused") return { sound: "refused" };
    if (what === "over") return on.kind === "control" ? { sound: "over" } : null;
    if (what !== "press") return null;
    if (on.id === "present" || on.id.endsWith("desk:leave")) return { sound: "parcel.up" };
    if (on.id === "mech:limit:open") return { sound: "button" };
    // Somebody who got one gives it back.
    return { sound: on.id.startsWith("mech:limit:light:") ? "window.lit" : "press" };
  },
  early: true,
};
