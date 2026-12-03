// Wires the audio engine to the store (SPEC §8): it hears every timeline cue,
// follows the presented screen for its beds and the presented Drunk for the
// music's pitch, obeys the settings, hears a skip, and starts on the first
// press. Under ?hooks=1 it installs `window.__yardAudio` for the e2e run.

import type { Content } from "@yard/core";
import type { Snapshot, Store } from "../shared/app/store.ts";
import { speedFactor } from "../shared/timeline/durations.ts";
import type { Where } from "./beds.ts";
import { bedsFor } from "./beds.ts";
import type { EngineState, SoundLog } from "./engine.ts";
import { AudioEngine } from "./engine.ts";

/** What `window.__yardAudio` offers a test. */
export type AudioHooks = {
  /** Every sound a cue asked for since the last drain, and what became of it. */
  drain(): SoundLog[];
  state(): EngineState;
  /** The output's peak in dBFS since the last call. */
  meter(): number;
  /** Beds that failed to load or play. */
  errors(): readonly string[];
};

export function whereOf(s: Snapshot, content: Content): Where {
  const tier = s.encounter === null ? null : (content.cases[s.encounter.case.id]?.tier ?? null);
  return { screen: s.screen, act: s.obs?.run.act ?? null, tier };
}

export function installAudio(store: Store, opts: { readonly hooks: boolean }): AudioEngine {
  const content = store.game.content;
  const tl = store.timeline;
  const engine = new AudioEngine(content, store.getSnapshot().settings);
  tl.subscribe((d) => {
    const rate = tl.playRate();
    engine.onCue(d, (tl.progress().t - d.at) / rate, speedFactor[tl.speed] / rate);
  });
  let settings = store.getSnapshot().settings;
  let rate = 1;
  const follow = () => {
    const s = store.getSnapshot();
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
  // SPEC §7.9: the first press starts the context. Later presses resume one the system suspended.
  const unlock = () => engine.unlock();
  window.addEventListener("pointerdown", unlock, { capture: true });
  window.addEventListener("keydown", unlock, { capture: true });
  if (opts.hooks) {
    const hooks: AudioHooks = { drain: () => engine.drain(), state: () => engine.state(), meter: () => engine.meter(), errors: () => engine.errors() };
    (window as unknown as { __yardAudio: AudioHooks }).__yardAudio = hooks;
  }
  return engine;
}
