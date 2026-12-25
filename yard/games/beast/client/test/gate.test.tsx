// The way to set out at the last fight (client/gate.ts; 2026-12-23, asked for so): what stands there, what a press brings,
// and what it leaves alone.

import { describe, expect, it } from "vitest";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { ACT_ONE_DECKS, ACT_TWO_DECKS } from "../../content/gate-decks.ts";
import { game } from "../../content/index.ts";
import { GATE_HEALTH, LAST_FIGHTS, gateStart, gateStartOf } from "../gate.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

const page = (storage = memoryStore()) => {
  const told: (string | null)[] = [];
  const store = new Store<Shape>({ randomSeed: () => 7, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer, onStart: (name) => told.push(name) });
  store.setSettings({ speed: "instant" });
  return { store, storage, told };
};

describe("a start at the last fight", () => {
  // 2026-12-24: the bosses Acts 1 and 2 have besides the Grey Man and O5 have pages too, with decks that came to that act's end.
  const ofActs = ([...Object.keys(ACT_ONE_DECKS), ...Object.keys(ACT_TWO_DECKS)] as (keyof typeof ACT_ONE_DECKS | keyof typeof ACT_TWO_DECKS)[]).flatMap((at) => LAST_FIGHTS[at].decks.map((d) => [gateStart(d, at), d, at] as const));

  it("writes nothing: a run under way goes on as he left it, no win or loss is counted, and he begins again at once", () => {
    const { store, storage, told } = page();
    store.send({ kind: "newRun", difficulty: "regular", variant: null, again: true });
    store.settleNow();
    const saved = JSON.stringify([...storage.data]);
    store.toTitle();
    expect(store.send({ kind: "start", name: "gate-show" })).toBeNull();
    expect(told.at(-1)).toBe("gate-show");
    expect(gateStartOf(store.getSnapshot().model.obs)).toBe("gate-show");
    // In at the gate, and every turn ended with nothing laid until it has him.
    for (let i = 0; i < 60 && store.getSnapshot().model.obs?.screen.view !== "over"; i++) {
      const { legal } = store.getSnapshot();
      const next = legal.find((l) => (l.key as string).startsWith("endTurn:")) ?? legal[0]!;
      expect(store.press(next.key)).toBeNull();
      store.settleNow();
    }
    expect(store.getSnapshot().model.obs?.screen).toMatchObject({ view: "over", result: "lost" });
    expect(store.past.last).toHaveLength(0);
    expect(JSON.stringify([...storage.data])).toBe(saved);
    expect(store.send({ kind: "start", name: gateStartOf(store.getSnapshot().model.obs)! })).toBeNull();
    expect(store.getSnapshot().model.obs?.run.hp).toBe(GATE_HEALTH);
    store.toTitle();
    expect(store.getSnapshot().shell.save.kind).toBe("ok");
  });
});
