// The hand as this client lays it (the shell's ui/hand/lay.ts at layout.tsx `HAND_LAY`): a hand of the largest size the
// game can hold (its content's `economy.handCap`) stands inside the hand's row at every size of the grid, and a card
// with a name's room in sight keeps its name (asks T7-fan-names, T7-names-width). A slot a played card left draws
// nothing (ask T7-hand-wells). The client template's hand test, on this client's fight page (fight.tsx), drawn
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
import { layHand } from "../../../../packages/shell/src/ui/hand/lay.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import type { TrainState } from "../../mechanics/types.ts";
import { art, aspectOf, stage } from "../art.tsx";
import { Fight } from "../fight.tsx";
import { glyphs } from "../glyphs.tsx";
import { HAND_LAY, trainLayout } from "../layout.tsx";
import { NO_RIDING } from "../rail/parts.ts";
import type { AshView, LtObs, LtState, LtView, Model, Shape, TrainView } from "../shape.tsx";
import { faceOf } from "../shape.tsx";
import { skins } from "../skin.tsx";
import { viewAt } from "../table.tsx";

const trainOf = (g: GameState): TrainState | null => (g.screen.screen === "encounter" ? ((g.screen.enc.mech as Record<string, unknown>)["train"] as TrainState) : null);

/** The page's observation of a state: the pack's, its plays and ends of the turn, nothing laid. */
function look(s: LtState): LtObs {
  const o = observe(game, s.inner);
  const legal = o.legal.map((l) => ({ key: l.key as unknown as ActionKey, action: { t: "inner" as const, action: l.action } }));
  if (o.screen.view !== "encounter") return { inner: o, lays: [], seam: [], fight: null, legal };
  const mech = o.screen.mech as Record<string, unknown>;
  return { inner: o, lays: [], seam: [], legal, fight: { train: mech["train"] as TrainView, ash: (mech["ash"] ?? null) as AshView | null, energy: o.screen.energy, highballCost: 0, end: null, highball: null, wide: null, pulls: { highball: { energy: 0, cinders: 0, why: null }, wide: { energy: 0, cinders: 0, why: null } }, makes: { passes: 1, alight: 2, turns: 1 }, unreached: {}, fewerCinders: 0, aim: null, aimed: [], foes: {} } };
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
  store.loadFixture({ inner: s, seam: [] });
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
  it("stands inside its row at every size of the grid, between the counters and END TURN", () => {
    const most = game.content.economy.handCap;
    for (const [w, h] of SIZE_GRID) {
      const l = trainLayout(box(w, h), { flatcars: 3, cars: {}, foes: [] }, aspectOf);
      const at = `${most} cards at ${w}x${h}`;
      for (const s of layHand(most, l.hand.w, HAND_LAY)) {
        expect(s.x, at).toBeGreaterThanOrEqual(0);
        expect(s.x + s.w, at).toBeLessThanOrEqual(l.hand.w + 0.5);
      }
      expect(l.hand.x, at).toBeGreaterThanOrEqual(l.counters.x + l.counters.w);
      expect(l.hand.x + l.hand.w, at).toBeLessThanOrEqual(l.endColumn.x + 0.5);
    }
  });

  it("names every card with a name's room in sight, and leaves the names of a tight fan to the look", () => {
    const named = (n: number): number => (drawn(withHand(fight, n), box(1024, 768)).match(/data-card-name="true"/g) ?? []).length;
    expect(named(8)).toBe(8);
    expect(named(15)).toBe(1);
  });

  it("draws a hand of five whole, with its rules, at 1440 by 900", () => {
    expect((drawn(withHand(fight, 5), box(1440, 900)).match(/data-words="rules"/g) ?? []).length).toBe(5);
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

// A hand of more cards than stand whole shows each by its name and marks (the shell's NarrowFace).
describe("the marks on a card too narrow for its words", () => {
  const defs = Object.values(game.content.cards);
  const marks = (id: string, tier = 0): string => (faceOf(viewAt(defs.find((d) => String(d.id) === id)!, tier), 0).marks ?? []).map((row) => row.map((m) => [m.glyph, m.text].filter((x) => x !== undefined && x !== "").join(" ")).join(", ")).join(" / ");

  // Regression (the merge with the shell's hand, 2026-12-22): what a card gives "Couple for 1:" was left out, five shots
  // were marked as one, and the burn a card gives its own driver as a hit it deals.
  it("say what its words give, played and coupled", () => {
    expect(marks("buckshot")).toBe("hit 2×5 / couple, hit 1×3");
    expect(marks("clinkers_rake")).toBe("…, hit 9 / couple, …, hit 7");
    expect(marks("runaway_boiler")).toBe("…, heat ×2");
    expect(marks("cow_tipping")).toBe("hit =, guard / couple, hit =, guard ½");
    expect(marks("semaphore")).toBe("exposed 2 / couple, exposed 1");
    expect(marks("cowcatcher", 1)).toBe("guard 11 / couple, guard 5, …");
    expect(marks("open_her_up")).toBe("highball / couple, fire, …");
    expect(marks("kerosene", 1)).toBe("light 3 / couple, light");
    expect(marks("condenser", 1)).toBe("heat ×2, … / couple, heat, …");
    expect(marks("beef_up")).toBe("…, guard +1 / couple, …, guard +2");
    expect(marks("dine_and_dash")).toBe("energy 2, draw 1, … / couple, draw, …");
    expect(marks("calving_season", 1)).toBe("…, cows ×3 / couple, flatcar, …");
    expect(marks("cow_pie")).toBe("hit 3, shaken 1 / couple, guard, …");
    expect(marks("mad_cow")).toBe("hit 4, … / couple, …, hit 5");
    expect(marks("return_ticket", 1)).toBe("…, draw 1 / couple, draw, …");
    expect(marks("till_the_cows_come_home")).toBe("…, highball / couple, highball, …");
    expect(marks("insurance_job")).toBe("…, energy 2 / couple, …, energy 1");
  });

  // Regression (a player's run, 2026-12-23): in a hand of ten Emergency Brake was "14 Block" and no more: no pass next turn,
  // and the carriage behind that sits out, were neither told nor hinted at. So with Crankshaft's doubling.
  it("say that a card's words say more than they do", () => {
    expect(marks("emergency_brake")).toBe("guard 14, … / couple, guard 6, …");
    expect(marks("crankshaft")).toBe("hit 4, … / couple, hit 2, …");
    expect(marks("headbutt")).toBe("hit 6 / couple, hit 2");
    expect(marks("cinder")).toBe("");
  });

  // Regression (a stranger's look at a hand of ten, 2026-12-23): Graze said "10 Block" for what comes with every third card.
  it("put the dots where the words were left out: before what waits for something, after what goes on", () => {
    expect(marks("graze")).toBe("guard 7, … / couple, …, guard 10");
    expect(marks("rivet_gun")).toBe("hit 5, … / couple, hit 3, …");
    expect(marks("powder_car")).toBe("hit 6, … / couple, …, hit 18");
  });

  it("are on every card that can be played", () => {
    expect(defs.filter((d) => d.type !== "junk").flatMap((d) => [0, 1].filter((t) => marks(String(d.id), t) === "").map((t) => `${d.name}, ${t}`))).toEqual([]);
  });
});
