// A card's upgrades, as its held explanation shows them (LN528, the owner for every game, 2026-12-19: "right clicking on a
// card selection should show upgrades"). The shell holds a card's explanation on a right click or a finger's hold and
// draws each upgrade the game gives as the card it becomes (game.ts `GameClient.upgradesOf`, ui/Tip.tsx `CardSection`).
// The game gives them from the core card each face was drawn from (index.tsx `upgradesOf`, turn.tsx `upgradeFaces`).
//
// T7 r5 integrator: the pages unit's own right-click panel (peek.tsx) took the right click first, so the shell's held
// explanation never opened on an offered card, which the explanation walker (packages/shell/gfx/explain.ts, rule 7)
// reads as "a right click held no explanation"; the panel went when the shell's way reached the trunk. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/peek.test.tsx

import { describe, expect, it } from "vitest";
import type { CardFaceView, GameState } from "../../../../packages/core/src/index.ts";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { renderState } from "../../../../packages/shell/node/sweep.tsx";
import { game } from "../../content/index.ts";
import { pointsSaid } from "../../mechanics/line/glance.ts";
import { script } from "../facts.tsx";
import client from "../index.tsx";
import { pinnedOf } from "../signs.tsx";
import type { Model } from "../shape.tsx";
import { faceOf } from "../table.tsx";
import { upgradesOf } from "../turn.tsx";

const frames = script().frames;
const frame = (id: string): GameState => {
  const f = frames.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return f.save as GameState;
};

/** The cards a page offers or lets her choose: the reward's, the Shop's and its removal's, the fix's. */
function offered(s: GameState): readonly CardFaceView[] {
  const o = client.engine.observe(s);
  const v = o.screen;
  if (v.view === "reward" && v.choice?.choice === "card") return v.choice.options;
  if (v.view === "fence") return [...v.cards.map((c) => c.card), ...(v.removalUsed ? [] : o.run.deck)];
  if (v.view === "study") return v.upgrades;
  return [];
}

/** What a card says of itself: its own points, on its name's strip and no longer in its words (signs.tsx, 2026-12-23), and the rest of its words. */
const said = (text: string) => {
  const own = pointsSaid(text);
  return own === null ? { n: null, plain: false, rest: text } : { n: own.n, plain: own.plain, rest: own.rest };
};
/** The same read off a face as it is drawn. */
const shown = (f: CardFace) => {
  const { points } = pinnedOf(f.pinned ?? "");
  return { n: points?.n ?? null, plain: points?.plain ?? false, rest: f.text };
};

const shellUpgrades = (face: CardFace) => client.upgradesOf!(face, null as unknown as Model);

describe("a card's upgrades in its held explanation", () => {
  it("gives the shell each card's upgrades, the first the card's own printed upgrade, on every page that offers cards", () => {
    let seen = 0;
    for (const id of ["reward", "shop", "fix"]) {
      for (const card of offered(frame(id))) {
        const ups = shellUpgrades(faceOf(card, 7));
        expect(ups, `${id}: ${card.name}`).not.toBeNull();
        expect(ups!.map(shown), `${id}: ${card.name}`).toEqual(upgradesOf(card).map((u) => said(u.text)));
        if (card.upgrade === null) continue;
        seen++;
        expect(shown(ups![0]!), `${id}: ${card.name}`).toEqual(said(card.upgrade.to.text));
        expect(ups!.every((u) => u.upgraded && u.id === card.card), `${id}: ${card.name}`).toBe(true);
        expect(ups!.map((u) => u.tier), `${id}: ${card.name}`).toEqual(ups!.map((_, i) => card.tier + 1 + i));
      }
    }
    expect(seen).toBeGreaterThan(3);
  });

  it("gives none for a card at its top tier, and says nothing for a face no card of the pack drew", () => {
    const card = offered(frame("reward")).find((c) => c.upgrade !== null)!;
    const def = game.content.cards[card.card as keyof typeof game.content.cards]!;
    const top = upgradesOf(card).at(-1)!;
    expect(shellUpgrades(faceOf(top, 9))).toEqual([]);
    expect(def.id).toBe(card.card);
    const stray: CardFace = { uid: 1, title: card.name, text: card.text, kind: "trick", rarity: card.rarity, art: null, glyph: null, cost: 1, upgraded: false };
    expect(shellUpgrades(stray)).toBeNull();
  });

  it("names each face's card and tier for the shell, so its explanation's page is the card's", () => {
    for (const card of offered(frame("shop"))) {
      const f = faceOf(card, 3);
      expect(f.id).toBe(card.card);
      expect(f.tier).toBe(card.tier);
    }
  });

  it("draws no panel of its own over a page that offers cards, so a right click is the shell's", () => {
    for (const id of ["reward", "shop", "fix"]) {
      const html = renderState(client, frame(id), [1024, 768]);
      expect(html, id).not.toMatch(/data-peek|data-region="peek"/);
    }
  });
});
