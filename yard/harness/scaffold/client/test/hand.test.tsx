// The hand as this client lays it (the shell's ui/hand.ts `handRow`, through table.tsx `layoutOf`): a hand of the
// largest size the game can hold (its content's `economy.handCap`) stands inside the hand's row at every size of the
// grid, each card whole and wide enough to read its name or a spine wide enough for its cost and glyph, and a spine with
// a name's room in sight keeps its name (asks T7-fan-names, T7-names-width: the second and the third games each wrote
// this rule for themselves). A slot a played card left draws nothing (ask T7-hand-wells: a dashed well the size of a
// card read as a missing card). A card with a target is picked up by a press, played by a press on its target's plate or
// figure, rings its targets while dragged, plays from a drop anywhere on the stage when one target is all it can be for,
// and with one target is played by Enter at once. From yard/:
//   node_modules/.bin/vitest run --config <the client's folder>/vitest.config.ts test/hand.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { SPINE_LEAST, WHOLE_LEAST } from "../../../../packages/shell/src/ui/hand.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import type { Shape } from "../engine.tsx";
import { DRESS } from "../dress.tsx";
import { AIMED_LOOK, framedOf, playAt, playsOf, soleTargetPlay } from "../fight.tsx";
import client from "../index.tsx";
import { enemyId, layoutOf } from "../table.tsx";
import { withHand } from "../facts.tsx";
import type { GameState } from "../../../../packages/core/src/index.ts";

const fight = client.frames.scripted().find((f) => f.save !== null && f.tags.includes("page:fight") && !f.tags.some((t) => /^(moment|drawer|intro|names)/.test(t)));

describe("a hand of the most cards the game holds", () => {
  it("stands inside its row at every size of the grid, each card read by its name or its spine", () => {
    if (fight === undefined) throw new Error("no scripted fight frame");
    const o = client.engine.observe(fight.save as Shape["state"]);
    const most = game.content.economy.handCap;
    for (const [w, h] of SIZE_GRID) {
      const b = boxFor({ w, h });
      if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
      const l = layoutOf(b.box, [1], framedOf(DRESS, b.box, o as never));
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

  it("keeps a spine's name where its step leaves a name's room in sight, and leaves it to the peek where it does not", () => {
    if (fight === undefined) throw new Error("no scripted fight frame");
    const named = (n: number): { readonly spines: number; readonly named: number } => {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "instant" });
      store.loadFixture(withHand(fight.save as GameState, n) as Shape["state"]);
      store.settleNow();
      const b = boxFor({ w: 1024, h: 768 });
      if (!b.ok) throw new Error("no box");
      const m = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
      // A spine's face draws its glyph down its edge; its name's line is hidden unless the spine keeps it.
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

describe("a slot a played card left", () => {
  it("draws nothing, the cards left keeping their places", () => {
    const played = client.frames.scripted().find((f) => f.id === "fight-played") ?? fight;
    if (played === undefined) throw new Error("no scripted fight frame");
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(played.save as Shape["state"]);
    store.settleNow();
    const b = boxFor({ w: 1440, h: 900 });
    if (!b.ok) throw new Error("no box");
    const m = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
    expect(m).not.toContain("data-slot=");
    expect(m).toContain('data-card-zone="hand"');
  });
});

// Regression (2026-12-19, an owner's play of a game copied from this template: "I can't seem to play" a card with a
// target): in a fight of one foe the card had one play, so it was drawn as a card with one play: a press did nothing and
// rang no target, so the target's plate took no press after it; a drop on the stage sprang it back; nothing marked the
// target while it was dragged. Only a drop inside the target's own box played it. Here a fight of one enemy, of two and
// of three, the Strikes in hand.
describe("a card with a target", () => {
  const frameOf = (id: string) => {
    const f = client.frames.scripted().find((x) => x.id === id);
    if (f === undefined || f.save === null) throw new Error(`no scripted frame ${id}`);
    return f.save as Shape["state"];
  };
  const fights = { "one enemy": "fight", "two enemies": "fight-2", "three enemies": "fight-3" } as const;
  /** A fight's page at 1440 by 900; `then` acts on its store before it is drawn. */
  const pageOf = (s: Shape["state"], then?: (store: Store<Shape>) => void): string => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s);
    store.settleNow();
    then?.(store);
    const b = boxFor({ w: 1440, h: 900 });
    if (!b.ok) throw new Error("no box");
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
  };
  /** The opening tags of markup that carry an attribute, each with its value. */
  const tagsWith = (markup: string, attr: string) => [...markup.matchAll(new RegExp(`<[a-zA-Z][^>]*\\s${attr}="([^"]*)"[^>]*>`, "g"))].map((x) => ({ tag: x[0], value: x[1]! }));
  /** The opening tag of the hand's control that holds a card. */
  const controlOf = (markup: string, uid: number): string => {
    const card = [...markup.matchAll(/<[a-zA-Z][^>]*>/g)].find((t) => t[0].includes(` data-card-uid="${uid}"`) && t[0].includes(` data-card-zone="hand"`));
    if (card === undefined) throw new Error(`no hand card ${uid}`);
    const before = markup.slice(0, card.index);
    return before.slice(before.lastIndexOf("<button")).match(/^<button[^>]*>/)![0];
  };
  /** The figures whose plates are ringed as a card's targets. */
  const ringed = (markup: string): string[] => tagsWith(markup, "data-plate-of").filter((t) => t.tag.includes(`outline:${AIMED_LOOK.outline}`)).map((t) => t.value).sort();
  /** A card that takes a target, its plays, the enemies standing, and a card with no target. */
  const read = (s: Shape["state"]) => {
    const legal = client.engine.legal(client.engine.observe(s));
    const plays = legal.flatMap((l) => (l.action.t === "play" ? [{ card: l.action.card as number, target: l.action.target as number | null }] : []));
    const aimed = plays.find((p) => p.target !== null)!.card;
    const plain = plays.find((p) => p.target === null)?.card ?? null;
    const enemies = (client.engine.observe(s).screen as { readonly enemies: readonly { readonly uid: number }[] }).enemies.map((e) => enemyId(e.uid)).sort();
    return { legal, aimed, plain, mine: playsOf(legal, aimed), enemies };
  };

  for (const [what, id] of Object.entries(fights)) {
    it(`picks up a card with a target by a press against ${what}; Enter plays it at once with one target, and picks it up with several`, () => {
      const s = frameOf(id);
      const { aimed, mine, enemies } = read(s);
      expect(mine.length, what).toBe(enemies.length);
      const tag = controlOf(pageOf(s), aimed);
      expect(tag).toContain(' data-control="aim"');
      expect(tag).not.toContain(" disabled");
      // The key its button sends on Enter (the shell's ActionButton): its one play with one target, none with several.
      expect(tag.match(/ data-action-key="([^"]*)"/)?.[1] ?? null).toBe(mine.length === 1 ? mine[0]!.key : null);
    });

    it(`plays a card picked up by a press on its target's plate or its figure, against ${what}`, () => {
      const s = frameOf(id);
      const { aimed, mine, enemies } = read(s);
      const m = pageOf(s, (store) => store.send({ kind: "local", msg: { t: "aim", card: aimed } }));
      expect(ringed(m)).toEqual(enemies);
      for (const p of mine) {
        const plate = tagsWith(m, "data-plate-of").find((t) => t.value === enemyId(p.target!))!;
        const at = m.indexOf(plate.tag);
        expect(m.slice(at, m.indexOf("</div>", at + plate.tag.length) + 1), `the plate of ${p.target}`).toContain(`data-action-key="${p.key}"`);
        expect(tagsWith(m, "data-control").filter((t) => t.value === "aim-at" && t.tag.includes(`data-action-key="${p.key}"`)), `the figure of ${p.target}`).toHaveLength(1);
      }
    });

    it(`rings every target a dragged card can be played on against ${what}, and none for a card with no target`, () => {
      const s = frameOf(id);
      const { aimed, plain, enemies } = read(s);
      const held = (uid: number): string[] => {
        drags.set({ uid, from: "hand", x: 0, y: 0, grab: { x: 0, y: 0 }, w: 120, h: 170, over: null });
        try {
          return ringed(pageOf(s));
        } finally {
          drags.set(null);
        }
      };
      expect(held(aimed)).toEqual(enemies);
      if (plain !== null) expect(held(plain)).toEqual([]);
      expect(ringed(pageOf(s))).toEqual([]);
    });
  }

  // Regression (LN4015, 2026-12-22): a card with no target took no press, so a click on it did nothing and it could only
  // be dragged; the page showed no place for it.
  it("picks up a card with no target by a press, and plays it by a press on the stage, which is there only while it is held", () => {
    const s = frameOf("fight");
    const { legal, plain, aimed } = read(s);
    const key = playsOf(legal, plain!)[0]!.key;
    const tag = controlOf(pageOf(s), plain!);
    expect(tag).toContain(' data-control="aim"');
    expect(tag).not.toContain(" disabled");
    const place = (m: string) => tagsWith(m, "data-control").filter((t) => t.value === "play-here");
    expect(place(pageOf(s))).toEqual([]);
    const m = pageOf(s, (store) => store.send({ kind: "local", msg: { t: "aim", card: plain! } }));
    expect(place(m)).toHaveLength(1);
    expect(place(m)[0]!.tag).toContain(`data-action-key="${key}"`);
    expect(place(pageOf(s, (store) => store.send({ kind: "local", msg: { t: "aim", card: aimed } })))).toEqual([]);
    // The picked card says what to do next, and nothing says it at rest.
    expect(m).toContain("Click where it goes.");
    expect(pageOf(s)).not.toContain("where it goes.");
  });

  it("plays a card with one target to be for wherever on the stage it is dropped, and one with several only on its target", () => {
    for (const [what, id] of Object.entries(fights)) {
      const { mine } = read(frameOf(id));
      expect(playAt(mine, "stage"), what).toBe(mine.length === 1 ? mine[0]!.key : null);
      expect(soleTargetPlay(mine), what).toBe(mine.length === 1 ? mine[0]!.key : null);
      for (const p of mine) expect(playAt(mine, enemyId(p.target!)), what).toBe(p.key);
    }
  });
});
