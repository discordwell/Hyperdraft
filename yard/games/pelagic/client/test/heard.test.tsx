// What a change of the page is heard by, as the client hands it to the shell (../index.tsx `audio.model`), on the store's
// own models: a fish put in its place, UNDO, END TURN, and a card moved on the deck's page.
// Regression (2026-12-23): a fish sent out of the shoal was silent, for the draft names no order for one that waits.

import { describe, expect, it } from "vitest";
import type { ActionKey, GameAudio } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { STOP } from "../../content/keys.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { Model, PgState, Shape } from "../shape.tsx";
import { KEY, moveKey } from "../shape.tsx";
import { NO } from "../shop.tsx";
import { bedFor } from "../../audio/cues.ts";
import { hand } from "../../audio/touch.ts";
import { bedAt } from "../audio.ts";
import { route } from "../views.tsx";
import { fallView } from "./held.ts";
import { come, stood } from "./stood.ts";

const audio = client.audio as GameAudio<Shape>;

/** The first state of the greedy player's run that offers a key like this, and the key. */
function offering(like: RegExp): { readonly s: PgState; readonly key: string } {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "greedy" }));
  let s = engine.newRun({ seed: 1, difficulty: "regular", variant: null }, engine.profiles.fresh);
  for (let i = 0; i < 200; i++)
    for (const next of player.next(s)) {
      const key = engine.legal(engine.observe(s)).find((l) => like.test(l.key))?.key;
      if (key !== undefined) return { s, key };
      const r = engine.step(s, next);
      if (!r.ok) throw new Error(`${next} was refused: ${r.reason}`);
      s = r.state;
    }
  throw new Error(`no state offers ${like}`);
}

function storeOf(s: PgState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}

/** What is asked for as the page goes through `does`, change by change. */
function heard(store: Store<Shape>, does: () => void): string[] {
  let was: Model = store.getSnapshot().model;
  const out: string[] = [];
  const stop = store.subscribe(() => {
    const is = store.getSnapshot().model;
    const a = is === was ? null : audio.model!(was, is);
    was = is;
    for (const x of a === null ? [] : "sound" in a ? [a] : a) out.push(x.sound);
  });
  does();
  store.settleNow();
  stop();
  return out;
}
const act = (store: Store<Shape>, key: string) => (): void => expect(store.send({ kind: "act", key: key as ActionKey }), key).toBeNull();

describe("her hand is heard on the page", () => {
  it("as a fish is put in a place, and brought back out of it; not beside UNDO, nor as the turn ends", () => {
    const { s, key } = offering(/^order:\d+:s$/);
    const store = storeOf(s);
    const back = KEY.order(Number(key.split(":")[1]), { kind: "w" });
    expect(heard(store, act(store, key))).toEqual(["ui.put"]);
    expect(heard(store, act(store, back))).toEqual(["ui.put"]);
    expect(heard(store, () => void store.undo())).toEqual([]);
    const end = store.getSnapshot().model.legal.find((l) => l.key.startsWith("endTurn"))!.key;
    expect(heard(store, act(store, end))).toEqual([]);
  });

  it("as a card is sent home on the deck's page and put back", () => {
    const { s, key } = offering(/:home:\d+$/);
    const store = storeOf(s);
    expect(heard(store, () => store.openDrawer("gang"))).toEqual(["ui.open"]);
    expect(heard(store, act(store, key))).toEqual(["ui.put"]);
    expect(heard(store, act(store, moveKey(Number(key.split(":").at(-1)), "down")))).toEqual(["ui.put"]);
  });

  it("as the great fish says No: his teeth, as they meet", () => {
    const heard = hand(() => 0).touch("refused", { kind: "card", id: "2001", zone: "shop" });
    // The shell starts a sound 25 ms after it is asked for.
    expect({ sound: heard?.sound, close: Math.abs((heard?.after ?? 0) + 25 - NO.meets) < 20 }).toEqual({ sound: "ui.teeth", close: true });
  });
});

describe("with closed eyes one hears where one is", () => {
  const at = (s: GameState): string => {
    const obs = engine.observe(engine.pack!.enter!(s));
    return bedFor(route({ obs, shown: obs }).view, bedAt(game)(obs));
  };
  const over = (act: 1 | 2 | 3, result: "won" | "lost"): GameState => ({ ...stood(act, STOP.rest), screen: { screen: "over", result } });

  it("at each stop its own piece, and none of them the slope's", () => {
    expect([come(STOP.shop), come(STOP.rest), stood(1, STOP.unknown)].map(at)).toEqual(["shop", "den", "unknown"]);
  });

  it("in a hunt by its stage, and by whether END TURN as it stands would take her last arm", () => {
    const { s } = offering(/^order:/);
    const hurt = { ...s, inner: { ...s.inner, run: { ...s.inner.run, hp: 1 } } };
    const [well, ill] = [s, hurt].map((x) => bedAt(game)(engine.observe(x)));
    const { stage } = fallView(engine, s).hunter!;
    expect(well).toMatchObject({ act: 1, boss: false, stage, dies: false });
    expect(ill).toMatchObject({ stage, dies: true });
  });

  it("at a run's end the tune of the depth it was lost at, or the light", () => {
    expect([at(over(1, "lost")), at(over(2, "lost")), at(over(3, "lost")), at(over(3, "won"))]).toEqual(["blue-lost", "sparks-lost", "bottom-lost", "won"]);
  });
});
