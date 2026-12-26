// A page on a run of a game that has just ended, recorded as a player's own is, so that its ending can keep it: begun, and
// ended by one press on a state the test has. A frame's state alone is nobody's run, and nothing keeps it.

import type { Difficulty, GameClient, GameShape, StateOf } from "../src/game.ts";
import { Store } from "../src/app/store.ts";
import { RunLogBox } from "../src/session/runlog.ts";
import type { KeyValueStore } from "../src/session/save.ts";
import { memoryStore } from "../src/session/save.ts";
import { ManualClock, fakeReplayer } from "./fixture/replayer.ts";

export function endedRun<G extends GameShape>(client: GameClient<G>, end: StateOf<G>, result: "won" | "lost", opts: { readonly difficulty?: Difficulty; readonly storage?: KeyValueStore } = {}): Store<G> {
  const { engine } = client, storage = opts.storage ?? memoryStore();
  const game: GameClient<G> = { ...client, engine: { ...engine, step: (s, key) => ((r) => (r.ok ? { ...r, state: end } : r))(engine.step(s, key)), ended: () => result } };
  let ids = 0;
  const runlog = new RunLogBox({ ns: game.ns, storage, url: "http://play.test/runlog", transport: { post: () => Promise.resolve(200), beacon: () => true }, commit: "test0001", now: () => Date.parse("2026-12-24T10:00:00Z"), randomId: () => `0000-ended-${++ids}`, enabled: true });
  // The press is told as itself and ends elsewhere, which a strict page takes for a fault of its telling.
  const store = new Store<G>({ randomSeed: () => 1, strict: false, game, clock: new ManualClock(), storage, replayer: fakeReplayer, runlog });
  store.setSettings({ speed: "instant" });
  store.newRun(opts.difficulty ?? "regular", { seed: 4, intro: false });
  store.settleNow();
  const refused = store.press(store.getSnapshot().legal[0]!.key);
  store.settleNow();
  if (store.endedRun() === null) throw new Error(`the run has not ended, or was not recorded: ${refused}`);
  return store;
}
