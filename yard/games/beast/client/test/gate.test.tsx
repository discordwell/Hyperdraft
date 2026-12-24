// The way to set out at the last fight (client/gate.ts; 2026-12-23, asked for so): what stands there, what a press brings,
// and what it leaves alone.

import { describe, expect, it } from "vitest";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { ACT_ONE_DECKS, ACT_TWO_DECKS, GATE_DECKS } from "../../content/gate-decks.ts";
import { game } from "../../content/index.ts";
import { GATE_WAYS } from "../../mechanics/types.ts";
import { BOSSES_LATER } from "../acts.ts";
import { engine } from "../engine.tsx";
import { GATE_HEALTH, GATE_STARTS, LAST_FIGHTS, gateStart, gateStartOf } from "../gate.ts";
import { wayOf } from "../how-he-comes.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

const page = (storage = memoryStore()) => {
  const told: (string | null)[] = [];
  const store = new Store<Shape>({ randomSeed: () => 7, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer, onStart: (name) => told.push(name) });
  store.setSettings({ speed: "instant" });
  return { store, storage, told };
};

describe("a start at the last fight", () => {
  // A page for each way the Doorman fights there (2026-12-24, asked for so), with the same three decks.
  it.each(GATE_WAYS.flatMap((way) => GATE_DECKS.map((d) => [gateStart(d, way), d, way] as const)))("%s stands him before the Front Gate with that deck, on Hard, and the one press there brings the Doorman as the page says", (name, d, way) => {
    for (const n of [1, 2, 3]) {
      const s = GATE_STARTS[name]!(n);
      const o = engine.observe(s);
      expect([o.run.act, o.run.difficulty, o.run.hp, o.run.maxHp]).toEqual([3, "hard", GATE_HEALTH, 70]);
      expect(Object.values(s.run.deck).map((c) => `${c.card.slice(6)}${c.tier > 0 ? "+" : ""}`).sort()).toEqual([...d.cards].sort());
      expect(s.run.relics.map((r) => r.slice(6))).toEqual(d.trophies);
      expect(o.legal).toHaveLength(1);
      const r = engine.step(s, o.legal[0]!.key as string as ActionKey);
      if (!r.ok) throw new Error(r.reason);
      const enc = r.state.screen.screen === "encounter" ? r.state.screen.enc : null;
      expect(enc?.caseId).toBe(BOSSES_LATER.cases.gates[way]);
      expect(wayOf(o)).toBe(way);
      expect(enc?.enemies.map((e) => e.enemy)).toEqual([BOSSES_LATER.enemies.doorman]);
      // What stood in every Hard room it was never in waits there, as in any run.
      expect(s.run.flags.filter((f) => f.endsWith("_loose"))).toHaveLength(9 - d.fought.length);
    }
  });

  // 2026-12-24: the bosses Acts 1 and 2 have besides the Grey Man and O-5 have pages too, with decks that came to that act's end.
  const ofActs = ([...Object.keys(ACT_ONE_DECKS), ...Object.keys(ACT_TWO_DECKS)] as (keyof typeof ACT_ONE_DECKS | keyof typeof ACT_TWO_DECKS)[]).flatMap((at) => LAST_FIGHTS[at].decks.map((d) => [gateStart(d, at), d, at] as const));
  it.each(ofActs)("%s stands him at the end of that act with that deck, on Hard, and the one press there brings that boss", (name, d, at) => {
    const s = GATE_STARTS[name]!(1);
    const o = engine.observe(s);
    expect([o.run.act, o.run.difficulty, o.run.hp, o.legal.length]).toEqual([LAST_FIGHTS[at].act, "hard", LAST_FIGHTS[at].health, 1]);
    expect(Object.values(s.run.deck)).toHaveLength(d.cards.length);
    const r = engine.step(s, o.legal[0]!.key as string as ActionKey);
    if (!r.ok) throw new Error(r.reason);
    // SCP-3199 has its first egg beside it on Hard: two of one name, and nobody else.
    const there = r.state.screen.screen === "encounter" ? r.state.screen.enc.enemies.map((e) => game.content.enemies[e.enemy]!.name) : [];
    expect([...new Set(there)]).toEqual([LAST_FIGHTS[at].title]);
    // Regression (every boss beaten, 2026-12-24): the fights behind him were none, so the boss's lockers were followed by a run's first.
    expect(s.run.closed.length).toBeGreaterThan(0);
  });

  it.each([["the gate", GATE_DECKS], ...Object.entries(ACT_ONE_DECKS), ...Object.entries(ACT_TWO_DECKS)] as const)("shows each deck before %s by three of its own cards", (_, decks) => {
    for (const d of decks) for (const k of d.shows) expect(d.cards, d.id).toContain(k);
    expect(new Set(decks.map((d) => d.name)).size).toBe(3);
    for (const d of decks) for (const k of [...d.cards, ...d.trophies.map((t) => t)]) expect(game.content.cards[`beast_${k.replace(/\+$/, "")}` as never] ?? game.content.relics[`beast_${k}` as never], `${d.id}: ${k}`).toBeDefined();
  });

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
