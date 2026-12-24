// Wires the audio engine to the store (SPEC §8): it hears every timeline cue,
// follows the presented screen for its beds and the presented Drunk for the
// music's pitch, obeys the settings, hears a skip, and starts on the first
// press. Under ?hooks=1 it installs `window.__yardAudio` for the e2e run.

import type { Content } from "@yard/core";
import type { Snapshot, Store } from "../shared/app/store.ts";
import { speedFactor } from "../shared/timeline/durations.ts";
import type { Where } from "./beds.ts";
import { plateKeyOf, rainsOn } from "../shared/assets/resolve.ts";
import { bedsFor } from "./beds.ts";
import type { EngineState, Meter, SoundLog } from "./engine.ts";
import { AudioEngine } from "./engine.ts";

/** What `window.__yardAudio` offers a test. */
export type AudioHooks = {
  /** Every sound a cue asked for since the last drain, and what became of it. */
  drain(): SoundLog[];
  state(): EngineState;
  /** The output's peak in dBFS and the music's deepest duck in dB since the last call. */
  meter(): Meter;
  /** Beds that failed to load or play, and any fault in handling a cue. */
  errors(): readonly string[];
};

export function whereOf(s: Snapshot, content: Content): Where {
  const tier = s.encounter === null ? null : (content.cases[s.encounter.case.id]?.tier ?? null);
  const act = s.obs?.run.act ?? null;
  const raining = s.encounter !== null && rainsOn(plateKeyOf(s.encounter.case.id, act ?? 1));
  return { screen: s.screen, act, tier, raining };
}

export function installAudio(store: Store, opts: { readonly hooks: boolean }): AudioEngine {
  const content = store.game.content;
  const tl = store.timeline;
  const engine = new AudioEngine(content, store.getSnapshot().settings);
  // A fault in sound must never stop the replay the other listeners draw: it is reported, and the cue goes on.
  tl.subscribe((d) => {
    try {
      const rate = tl.playRate();
      engine.onCue(d, (tl.progress().t - d.at) / rate, speedFactor[tl.speed] / rate);
    } catch (e) {
      engine.noteError(`cue ${d.seq}: ${String(e)}`);
      console.error("audio:", e);
    }
  });
  let settings = store.getSnapshot().settings;
  let rate = 1;
  let staged = store.getSnapshot().staging.spend;
  let revision = store.getSnapshot().revision;
  const follow = () => {
    const s = store.getSnapshot();
    // Staging is the client's own (SPEC §6.3): a card clipped in snaps with a paper clip, one taken out taps, one the
    // spend limit sends back locks. A new step's staging change is the game's, and its own cues sound it.
    // Regression (2026-12-03, VERIFY-client defect 14): staging and unstaging made no sound.
    if (s.staging.spend !== staged) {
      const more = s.staging.spend.length > staged.length;
      const fewer = s.staging.spend.length < staged.length;
      if (s.revision === revision && s.settings.speed !== "instant") {
        if (more) engine.playUi("card.pin", "stage");
        else if (fewer) engine.playUi("card.tap", "unstage");
      } else if (s.revision !== revision && fewer && /returned: spend limit/.test(s.status ?? "")) engine.playUi("ui.lock", "returned");
      staged = s.staging.spend;
    }
    revision = s.revision;
    if (s.settings !== settings) {
      settings = s.settings;
      engine.setSettings(settings);
    }
    engine.setBeds(bedsFor(whereOf(s, content)));
    engine.setDrunk(s.view?.encounter?.drunk ?? 0);
    // A first press during a replay runs the rest at 4 times speed: that is a skip too (SPEC §6.10, §8.7).
    const r = tl.playRate();
    if (r > rate) engine.skip();
    rate = r;
  };
  store.subscribe(follow);
  follow();
  // SPEC §7.9: the first press starts the context; later presses resume one the system suspended.
  // iOS Safari counts a touch's end, not its start, as the gesture that may start sound.
  const unlock = () => engine.unlock();
  for (const type of ["pointerdown", "pointerup", "touchend", "keydown"] as const) window.addEventListener(type, unlock, { capture: true });
  document.addEventListener("visibilitychange", () => engine.shown(document.visibilityState !== "hidden"));
  if (opts.hooks) {
    const hooks: AudioHooks = { drain: () => engine.drain(), state: () => engine.state(), meter: () => engine.meter(), errors: () => engine.errors() };
    (window as unknown as { __yardAudio: AudioHooks }).__yardAudio = hooks;
  }
  return engine;
}
