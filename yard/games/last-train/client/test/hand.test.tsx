// The hand as this client lays it (the shell's ui/hand.ts `handRow`, through layout.tsx `trainLayout`'s `slots`): a
// hand of the largest size the game can hold (its content's `economy.handCap`) stands inside the hand's row at every
// size of the grid, each card whole and wide enough to read its name or a spine wide enough for its cost and glyph, and
// a spine with a name's room in sight keeps its name (asks T7-fan-names, T7-names-width). A slot a played card left
// draws nothing (ask T7-hand-wells). The client template's hand test, on this client's fight page (fight.tsx), drawn
// from fights the pack deals through an engine of the test's own over core's `observe` (not engine.tsx). From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/hand.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { firstFight } from "../facts.tsx";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { newRun, observe, playerView, seed, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, GameClient, GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { SPINE_LEAST, WHOLE_LEAST } from "../../../../packages/shell/src/ui/hand.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import type { TrainState } from "../../mechanics/types.ts";
import { art, aspectOf, stage } from "../art.tsx";
import { Fight } from "../fight.tsx";
import { glyphs } from "../glyphs.tsx";
import { trainLayout } from "../layout.tsx";
import { NO_RIDING } from "../rail/parts.ts";
import type { AshView, LtObs, LtState, LtView, Model, Shape, TrainView } from "../shape.tsx";
import { skins } from "../skin.tsx";

const trainOf = (g: GameState): TrainState | null => (g.screen.screen === "encounter" ? ((g.screen.enc.mech as Record<string, unknown>)["train"] as TrainState) : null);

/** The page's observation of a state: the pack's, its plays and ends of the turn, nothing marked to lay. */
function look(s: LtState): LtObs {
  const o = observe(game, s.inner);
  const legal = o.legal.map((l) => ({ key: l.key as unknown as ActionKey, action: { t: "inner" as const, action: l.action } }));
  if (o.screen.view !== "encounter") return { inner: o, lays: [], seam: [], fight: null, legal };
  const mech = o.screen.mech as Record<string, unknown>;
  return { inner: o, lays: [], seam: [], legal, fight: { train: mech["train"] as TrainView, ash: (mech["ash"] ?? null) as AshView | null, energy: o.screen.energy, reserved: 0, highballCost: 0, end: null, highball: null, wide: null, pulls: { highball: { energy: 0, cinders: 0, why: null }, wide: { energy: 0, cinders: 0, why: null } }, unreached: {}, aim: null, aimed: [] } };
}

function present(s: LtState): LtView {
  const t = trainOf(s.inner);
  return { inner: playerView(s.inner), cars: { ...(t?.cars ?? {}) } as Record<string, number>, boarders: { ...(t?.boarders ?? {}) } as Record<string, number>, lays: [], riding: t === null ? NO_RIDING : { alight: t.alight, cows: t.cows, cab: t.cab } };
}

const client = {
  id: "last-train",
  ns: "yard.last-train",
  words: { title: "Last Train", hook: null, drawers: { deck: "Deck" }, keywords: {} },
  engine: { schema: 1, contentHash: () => "fixture", variants: [], variantOf: () => null, observe: look, legal: (o: LtObs) => o.legal, present, fold: (v: LtView) => v, differ: () => null, name: (_o: LtObs, k: string) => k, profiles: { fresh: {}, parse: () => ({}) } },
  skin: skins,
  art,
  glyphs,
  slice: {
    init: () => ({ aim: null, rest: null, seamAt: 0 }),
    model: (i: { obs: LtObs | null; shown: LtObs | null; view: LtView | null; legal: Model["legal"]; shell: Model["shell"] }): Model => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: null, rest: null, seamAt: 0, shell: i.shell }),
    update: (l: object) => l,
  },
  stage,
} as unknown as GameClient<Shape>;

/** The fight's markup for a state at a box, as the store presents it at rest. */
function drawn(s: GameState, box: DesignBox): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture({ inner: s, lays: [], seam: [] });
  store.settleNow();
  const model = store.getSnapshot().model as Model;
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box, model, send: sendOf(store) })));
}

/** A fight's state with a hand of `n` cards: copies of the deck's cards where it holds fewer (the template's `withHand`). */
function withHand(s: GameState, n: number): GameState {
  const out = structuredClone(s);
  if (out.screen.screen !== "encounter") return out;
  const deck = out.run.deck as unknown as Record<number, { readonly uid: number }>;
  const all = Object.values(deck);
  const top = Math.max(...all.map((c) => c.uid));
  for (let i = 1; all.length + i <= n; i++) deck[top + i] = { ...all[i % all.length]!, uid: top + i };
  const piles = out.screen.enc.piles;
  piles.hand = Object.values(deck)
    .slice(0, n)
    .map((c) => ({ uid: c.uid as never, paired: false }));
  piles.unseen = [];
  piles.window = [];
  piles.discard = [];
  return out;
}

const fight = firstFight(game, newRun(game, { seed: seed(7), difficulty: "regular" }));
if (fight.screen.screen !== "encounter") throw new Error("no fight");

const box = (w: number, h: number): DesignBox => {
  const b = boxFor({ w, h }, "desk", true);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
};

describe("a hand of the most cards the game holds", () => {
  it("stands inside its row at every size of the grid, each card read by its name or its spine", () => {
    const most = game.content.economy.handCap;
    for (const [w, h] of SIZE_GRID) {
      const l = trainLayout(box(w, h), { flatcars: 3, cars: {}, foes: [] }, aspectOf);
      const slots = l.slots(most);
      const at = `${most} cards at ${w}x${h}`;
      expect(slots.length, at).toBeGreaterThanOrEqual(most);
      for (const s of slots) {
        expect(s.x, at).toBeGreaterThanOrEqual(0);
        expect(s.x + s.w, at).toBeLessThanOrEqual(l.hand.w + 0.5);
        if (s.spine) expect(s.inSight, at).toBeGreaterThanOrEqual(SPINE_LEAST - 1);
        else expect(s.w, at).toBeGreaterThanOrEqual(Math.min(WHOLE_LEAST, slots.length === 1 ? s.w : WHOLE_LEAST));
      }
      // Whole cards never lie one over another, and the row stands between the counters and END TURN.
      const whole = slots.filter((s) => !s.spine);
      for (let i = 1; i < whole.length; i++) if (!slots[i - 1]!.spine) expect(whole[i]!.x, at).toBeGreaterThanOrEqual(whole[i - 1]!.x + whole[i - 1]!.w - 0.5);
      expect(l.hand.x, at).toBeGreaterThanOrEqual(l.counters.x + l.counters.w);
      expect(l.hand.x + l.hand.w, at).toBeLessThanOrEqual(l.endColumn.x + 0.5);
    }
  });

  it("keeps a spine's name where its step leaves a name's room in sight, and leaves it to the peek where it does not", () => {
    const named = (n: number): { readonly spines: number; readonly named: number } => {
      const m = drawn(withHand(fight, n), box(1024, 768));
      const spines = (m.match(/data-card-spine=""/g) ?? []).length;
      const hidden = (m.match(/visibility:hidden"><span data-card-name="true"/g) ?? []).length;
      return { spines, named: spines - hidden };
    };
    const eight = named(8);
    expect(eight.spines).toBeGreaterThan(0);
    expect(eight.named).toBe(eight.spines);
    const fifteen = named(15);
    expect(fifteen.spines).toBeGreaterThan(0);
    expect(fifteen.named).toBe(0);
  });
});

// T7 r1, the gate's screen.clipping: at 1024 by 768 a hand of five stood 124 px faces, and Cowcatcher's name ran
// 1.08 px past its box (the shell's fit kept it, the walker cut it; ask T7-name-slack). A hand of five stands whole faces
// at least 126 px wide, a width the face table measures, at every size of the grid.
describe("a hand of five", () => {
  it("stands whole faces at least 126 px wide at every size of the grid", () => {
    for (const [w, h] of SIZE_GRID) {
      const slots = trainLayout(box(w, h), { flatcars: 3, cars: {}, foes: [] }, aspectOf).slots(5);
      for (const s of slots) {
        expect(s.spine, `${w}x${h}`).toBe(false);
        expect(s.w, `${w}x${h}`).toBeGreaterThanOrEqual(126);
      }
    }
  });
});

describe("a slot a played card left", () => {
  it("draws nothing, the cards left keeping their places", () => {
    const o = observe(game, fight);
    const play = o.legal.find((l) => l.action.t === "play");
    if (play === undefined) throw new Error("no play on the first turn");
    const r = step(game, fight, play.action);
    if (!r.ok) throw new Error("the play was refused");
    const m = drawn(r.state, box(1440, 900));
    expect(m).not.toContain("data-slot=");
    expect(m).toContain('data-card-zone="hand"');
  });
});
