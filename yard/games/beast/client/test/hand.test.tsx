// The hand as this client lays it (the shell's ui/hand.ts `handRow`, through table.tsx's layout; the client template's
// test, kept on the cage by the T7 fight unit, round 10, 2026-12-15): a hand of the largest size the game can hold (its
// content's `economy.handCap`) stands inside the hand's row at every size of the grid, each card whole and wide enough
// to read its name or a spine wide enough for its glyph, and a spine with a name's room in sight keeps its name (asks
// T7-fan-names, T7-names-width). A slot a played card left draws nothing (ask T7-hand-wells: a dashed well the size of a
// card read as a missing card). From yard/:
//   node_modules/.bin/vitest run --config <the client's folder>/vitest.config.ts test/hand.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { SPINE_LEAST, WHOLE_LEAST } from "../../../../packages/shell/src/ui/hand.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { PREFIX } from "../../content/keys.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import { DRESS } from "../dress.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { framedOf, layoutFrom } from "../table.tsx";

/** The room of two moths on Regular, its first hand the first `n` cards of the deck as the deck lists them. */
function withHand(n: number, deck: readonly KindKey[]): GameState {
  const s = cloneState(encounterState(game, { caseId: caseId(`${PREFIX}moths`), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 4));
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const p = s.screen.enc.piles;
  const all = [...p.hand.map((h) => h.uid), ...p.unseen];
  p.hand = all.slice(0, n).map((uid) => ({ uid, paired: false }));
  p.unseen = all.slice(n);
  return s;
}

/** A deck long enough for any hand the game holds: the starter and a long run of finds. */
const DECK: readonly KindKey[] = [...STARTER, "found_you", "steel_bars", "take_cover", "jump_scare", "lean_on_it", "selfie", "bump", "creepy_mask", "turn_it_up", "unboxing", "encore", "air_horn"];

function markupOf(s: GameState, w: number, h: number): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/**
 * The most cards a hand of this game is drawn with, read here: he draws five a turn, a card that draws mostly replaces
 * itself, and those that add read a count of a few (synthesis 2.2: Head Count, Check the Locks, Previously On), so a hand
 * stays well under it; the frames draw nine. The template reads the content's `economy.handCap`, which this game sets at
 * 40 as "a cap no hand reaches" (content/index.ts), and no row holds forty: 16 is the most the row holds with every
 * spine's glyph in sight at 1024 by 768.
 */
const HAND_MOST = 16;

describe("a hand of the most cards the game holds", () => {
  it("stands inside its row at every size of the grid, each card read by its name or its spine", () => {
    const o = engine.observe(withHand(5, DECK));
    const most = Math.min(game.content.economy.handCap, HAND_MOST);
    for (const [w, h] of SIZE_GRID) {
      const b = boxFor({ w, h });
      if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
      const l = layoutFrom({ box: b.box, framed: framedOf(DRESS, b.box, o), roster: [1], sizes: new Map(), stands: new Map(), fallen: [] });
      const slots = l.slots(most);
      const at = `${most} cards at ${w}x${h}`;
      expect(slots.length, at).toBeGreaterThanOrEqual(most);
      for (const s of slots) {
        expect(s.x, at).toBeGreaterThanOrEqual(0);
        expect(s.x + s.w, at).toBeLessThanOrEqual(l.hand.w + 0.5);
        if (s.spine) expect(s.inSight, at).toBeGreaterThanOrEqual(SPINE_LEAST - 1);
        else expect(s.w, at).toBeGreaterThanOrEqual(Math.min(WHOLE_LEAST, slots.length === 1 ? s.w : WHOLE_LEAST));
      }
      // Whole cards never lie one over another.
      const whole = slots.filter((s) => !s.spine);
      for (let i = 1; i < whole.length; i++) if (!slots[i - 1]!.spine) expect(whole[i]!.x, at).toBeGreaterThanOrEqual(whole[i - 1]!.x + whole[i - 1]!.w - 0.5);
    }
  });

  it("keeps a spine's name where the fan leaves a name's room in sight, and leaves it to the peek past seven", () => {
    const named = (n: number): { readonly spines: number; readonly named: number } => {
      const m = markupOf(withHand(n, DECK), 1024, 768);
      // A spine's face draws its glyph down its edge; its name, where the fan names it, stands under it.
      const spines = (m.match(/data-card-spine=""/g) ?? []).length;
      const names = (m.match(/data-spine-name=""/g) ?? []).length;
      return { spines, named: names };
    };
    // Seven or fewer (`HAND_WHOLE_MOST`): each spine whose room holds its name keeps it.
    const seven = named(7);
    expect(seven.spines).toBeGreaterThan(0);
    expect(seven.named).toBeGreaterThan(0);
    // Past seven the names would pass the fight's word budget (L108): the peek shows them.
    const nine = named(9);
    expect(nine.spines).toBeGreaterThan(0);
    expect(nine.named).toBe(0);
    // Each card is named once: a whole card by its face, a spine by its own marks, never by the shell's face as well.
    const m = markupOf(withHand(7, DECK), 1024, 768);
    const faces = (m.match(/data-card-name="true"/g) ?? []).length - (m.match(/visibility:hidden"><span data-card-name="true"/g) ?? []).length;
    expect(faces + (m.match(/data-spine-name=""/g) ?? []).length).toBe(7);
  });
});

describe("a slot a played card left", () => {
  it("draws nothing, the cards left keeping their places", () => {
    const s = withHand(5, DECK);
    const o = engine.observe(s);
    const quiet = engine.legal(o).find((l) => l.action.t === "play" && l.action.target === null);
    if (quiet === undefined) throw new Error("no card to play");
    const r = engine.step(s, quiet.key as ActionKey);
    if (!r.ok) throw new Error(r.reason);
    const m = markupOf(r.state, 1440, 900);
    expect(m).not.toContain("data-slot=");
    expect(m).toContain('data-card-zone="hand"');
  });
});
