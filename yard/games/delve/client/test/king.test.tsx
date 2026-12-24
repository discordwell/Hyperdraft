// The way to set out at the last fight (client/king.ts; 2026-12-23, asked for so): what stands there, what a press brings,
// and what it leaves alone.

import { describe, expect, it, vi } from "vitest";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { KING_COMES } from "../../content/act3/ways.ts";
import { game } from "../../content/index.ts";
import { KING_DECKS } from "../../content/king-decks.ts";
import { KIT } from "../../content/kit.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { KING_STARTS, cardOf, kingAsked, kingStart, kingStartOf, packName } from "../king.ts";
import type { Shape } from "../shape.tsx";

const page = (storage = memoryStore()) => {
  const told: (string | null)[] = [];
  const store = new Store<Shape>({ randomSeed: () => 7, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer, onStart: (name) => told.push(name) });
  store.setSettings({ speed: "instant" });
  return { store, storage, told };
};

describe("a start at the last fight", () => {
  it.each(KING_COMES.flatMap((k) => KING_DECKS.map((d) => [d.id, k.way, d, k] as const)))("stands her before The King's hall with the %s pack, on Hard, and the one way on brings him (%s)", (_, _way, d, comes) => {
    for (const n of [1, 2, 3]) {
      const s = KING_STARTS[kingStart(d, comes.way)]!(n), o = engine.observe(s), run = s.inner.run;
      expect([run.act, run.difficulty, run.hp, run.maxHp, run.gold]).toEqual([3, "hard", d.health, 70, d.gold]);
      expect(Object.values(run.deck).map((c) => `${c.card}@${c.tier}`).sort()).toEqual(d.cards.map(cardOf).map((c) => `${c.id}@${c.tier}`).sort());
      expect(run.relics.map((r) => (r as string).slice(6))).toEqual(d.keepsakes);
      for (const [piece, flag] of Object.entries(KIT)) expect(run.flags.includes(flag), piece).toBe(d.kit.some((p) => p === piece));
      const ways = o.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "travel");
      expect(ways).toHaveLength(1);
      const r = engine.step(s, ways[0]!.key);
      if (!r.ok) throw new Error(r.reason);
      const enc = r.state.inner.screen.screen === "encounter" ? r.state.inner.screen.enc : null;
      expect(enc?.caseId).toBe(comes.fight);
      expect(kingStartOf(engine.observe(r.state))).toBe(kingStart(d, comes.way));
      expect(r.state.inner.run.hp).toBe(d.health);
    }
  });

  it("opens by its address, one for each way he comes", () => {
    try {
      for (const [asked, way] of [["king", "men"], ["king-house", "house"], ["king-gold", "gold"], ["kings", null]] as const) {
        vi.stubGlobal("location", { search: `?variant=${asked}` });
        expect(kingAsked()).toBe(way);
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("shows each pack by three of its own cards, and names three kinds", () => {
    for (const d of KING_DECKS) {
      for (const k of d.shows) expect(d.cards, d.id).toContain(k);
      for (const k of d.cards) expect(game.content.cards[cardOf(k).id as never], `${d.id}: ${k}`).toBeDefined();
      for (const k of d.keepsakes) expect(game.content.relics[`delve_${k}` as never], `${d.id}: ${k}`).toBeDefined();
    }
    expect(new Set(KING_DECKS.map(packName)).size).toBe(3);
  });

  it("writes nothing: a run under way goes on as it was, no win or loss is counted, and she begins again at once", () => {
    const { store, storage, told } = page();
    store.send({ kind: "newRun", difficulty: "regular", variant: null, again: true });
    store.settleNow();
    const saved = JSON.stringify([...storage.data]);
    store.toTitle();
    expect(store.send({ kind: "start", name: "king-cracks" })).toBeNull();
    expect(told.at(-1)).toBe("king-cracks");
    expect(kingStartOf(store.getSnapshot().model.obs)).toBe("king-cracks");
    // In to him, and every Work done with nothing laid until he has her.
    const over = () => store.getSnapshot().model.obs?.inner.screen.view === "over";
    for (let i = 0; i < 80 && !over(); i++) {
      const { legal } = store.getSnapshot(), at = store.getSnapshot().model.obs!.inner.screen.view;
      const next = at === "encounter" ? legal.find((l) => (l.key as string) === "work")! : legal.find((l) => l.action.t === "inner" && l.action.action.t === "travel")!;
      expect(store.press(next.key as ActionKey)).toBeNull();
      store.settleNow();
    }
    expect(store.getSnapshot().model.obs?.inner.screen).toMatchObject({ view: "over", result: "lost" });
    expect(store.past.last).toHaveLength(0);
    expect(JSON.stringify([...storage.data])).toBe(saved);
    expect(store.send({ kind: "start", name: kingStartOf(store.getSnapshot().model.obs)! })).toBeNull();
    expect(store.getSnapshot().model.obs?.inner.run.hp).toBe(KING_DECKS.find((d) => d.id === "cracks")!.health);
    store.toTitle();
    expect(store.getSnapshot().shell.save.kind).toBe("ok");
  });
});
