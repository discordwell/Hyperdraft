// Says a sound now. The shell plays the beds and follows the page for them; everything that happens inside a turn or a
// page has a moment only the page knows, so the page says it, through a second player of the shell's own kind: the same
// levels, the same settings, the same rules (nothing before the first press, nothing while the page is hidden).

import type { GameAudio, Settings, SoundAsk } from "../../../../packages/shell/src/game.ts";
import { namespaceOf } from "../../../../packages/shell/src/game.ts";
import { pageShown, windowPresses } from "../../../../packages/shell/src/audio/install.ts";
import { AudioPlayer, browserWorld } from "../../../../packages/shell/src/audio/player.ts";
import { readSettings } from "../../../../packages/shell/src/session/save.ts";
import type { Shape } from "../engine.ts";
import type { Sound } from "./index.ts";
import { SAID, SOUND, begin, tell } from "./index.ts";
import { mix } from "./kit.ts";

const settings = (): Settings => readSettings(localStorage, namespaceOf("viviston"));
let mouth: AudioPlayer<Shape> | null = null;
/** The pages where the people aboard have a say in what is chosen. */
const CHOICES: ReadonlySet<string> = new Set(["signal", "lifeboat", "arm", "parts", "further", "home"]);

/** Made as the page loads, so that the first press makes every sound ready and the first blow is not late. */
if (typeof window !== "undefined") {
  // Its limiter stands lower than the shell's: what the two of them play is added up outside of both.
  const audio: GameAudio<Shape> = { sounds: SAID, beds: {}, mix: { ...SOUND.mix, truePeak: -3 }, bed: () => null };
  const player = (mouth = new AudioPlayer<Shape>(audio, browserWorld(), settings()));
  pageShown((on) => player.shown(on));
  // Once the page has drawn itself.
  setTimeout(() => void begin(), 1500);
  windowPresses(() => player.unlock());
  // A press on a button of the page: undo, or an act of the run. What comes of the act is heard after it (heard.ts).
  // Asked before the page answers it: the page it was pressed on may be gone afterwards.
  window.addEventListener("click", (e) => {
    const on = e.target instanceof Element ? e.target.closest('[data-control="undo"], [data-action-key]') : null;
    if (on === null) return;
    if (on.matches('[data-control="undo"]')) return say("undo");
    say(CHOICES.has(on.closest<HTMLElement>(".hf")?.dataset["page"] ?? "") ? "choice" : "lay");
  }, true);
}

/** When it starts, in ms from now, and how much louder or softer than drawn, in dB. */
export type How = Pick<SoundAsk, "after" | "gain" | "dip" | "rate">;
/** Says it. */
export function say(sound: Sound, how: How = {}): void {
  if (mouth === null || document.hidden) return;
  mouth.setSettings(settings());
  mouth.onCue({ cue: { t: "panel", panel: sound, edge: "start" }, beats: [], at: 0, dur: 0, seq: 0, snap: false, replay: 0 }, [{ sound, from: "event", ...how }], 0);
}

// ---------------------------------------------------------------------------
// Her heart, which goes on for as long as somebody says how much blood she has.

let share: number | null = null;
let beating: ReturnType<typeof setTimeout> | undefined;
function beat(): void {
  if (share === null) return;
  // Full, it is every four seconds and hardly there. Nearly empty, it is all there is.
  const low = (1 - share) ** 1.6;
  say("heart", { gain: mix(-11, 1, low), rate: mix(0.94, 1.1, low) });
  beating = setTimeout(beat, mix(4100, 860, low) * (0.97 + Math.random() * 0.06));
}

const size = (n: number, some: number, much: number): 1 | 2 | 3 => (n >= much ? 3 : n >= some ? 2 : 1);

/** One name for each thing that can be heard. Each takes `How` last: `sound.day({ after: 400 })`. */
export const sound = {
  // How she is.
  /** 0 as she set out, 1 a horror: her voices in the beds thicken and darken. Left unsaid, or null: read from her racks and arms. */
  grown: (share_: number | null): void => tell(share_),
  /** The share of her blood she has: her heart beats by it until it is told null. */
  blood(now: number | null): void {
    const was = share;
    share = now === null ? null : Math.max(0, Math.min(1, now));
    if (share === null) return clearTimeout(beating);
    if (was !== null && share >= was - 0.02) return;
    // A new wound is felt at once; the first time she is asked, she waits a moment.
    clearTimeout(beating);
    beating = setTimeout(beat, was === null ? 900 : 350);
  },
  breath: (how?: How): void => say("breath", how),
  groan: (how?: How): void => say("groan", how),
  // Her hands.
  arm: (how?: How): void => say("arm", how),
  grip: (how?: How): void => say("grip", how),
  /** `harm`: what it took off the hull. */
  squeeze: (harm = 6, how: How = {}): void => say("squeeze", { gain: [-5, -2, 0][size(harm, 5, 12) - 1]!, ...how }),
  letGo: (how?: How): void => say("letGo", how),
  // Her wounds. `harm`: the blood it cost.
  wound: (harm = 8, how: How = {}): void => say("wound", { gain: [-6, -2.5, 0][size(harm, 6, 14) - 1]!, dip: harm >= 6 ? 4 : 0, ...how }),
  shut: (how?: How): void => say("shut", how),
  seal: (how?: How): void => say("seal", how),
  // Her containers.
  leaves: (how?: How): void => say("leaves", how),
  tumble: (how?: How): void => say("tumble", how),
  burst: (harm = 12, how: How = {}): void => say("burst", { gain: [-5, -2, 0][size(harm, 8, 18) - 1]!, dip: 5, ...how }),
  // What she becomes.
  eat: (how: How = {}): void => say("eat", { dip: 4, ...how }),
  grow: (how: How = {}): void => say("grow", { dip: 3, ...how }),
  aboard: (how: How = {}): void => say("aboard", { dip: 5, ...how }),
  home: (how: How = {}): void => say("home", { dip: 6, ...how }),
  // The Orders. `harm`: what the gun does.
  bell: (how?: How): void => say("bell", how),
  clicks: (how?: How): void => say("clicks", how),
  chord: (how?: How): void => say("chord", how),
  gun: (harm = 8, how: How = {}): void => say(`gun.${size(harm, 7, 15)}`, { dip: harm >= 7 ? 4 : 0, ...how }),
  /** Something lands on them, and they hold: what it took off the hull. */
  dent: (harm = 8, how: How = {}): void => say("dent", { gain: [-6, -2.5, 0][size(harm, 6, 14) - 1]!, dip: harm >= 6 ? 3 : 0, ...how }),
  /** A ship is held fast, and does nothing now. */
  caught: (how: How = {}): void => say("caught", { dip: 4, ...how }),
  hull: (how: How = {}): void => say("hull", { dip: 6, ...how }),
  dreadnought: (how: How = {}): void => say("dreadnought", { dip: 5, ...how }),
  // The page.
  take: (how?: How): void => say("take", how),
  lay: (how?: How): void => say("lay", how),
  undo: (how?: How): void => say("undo", how),
  day: (how?: How): void => say("day", how),
  choice: (how?: How): void => say("choice", how),
  no: (how?: How): void => say("no", how),
  /** The act was skipped: what sounds stops (the heart goes on). */
  hush: (): void => mouth?.skip(),
} as const;
