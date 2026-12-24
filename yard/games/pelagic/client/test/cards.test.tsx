// A card's head (LN2052, LN2088; asks T4-card-head, T7-face-head; the T7 fight unit, round 1, 2026-12-20): every card of
// the pool the fall plays, at both its tiers, has a head read from the pack's own data, never from its words: its kind,
// a follower's body, and its cost under the tuning, one mark for each pip of a colour (the colour's own mark, the one
// the source and the tip draw); a source has no cost. The face the page draws carries that head, and a plain card's
// upgrades show its practised face; a practised card shows none.
// From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/cards.test.tsx

import { createElement, isValidElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CardDef, CardFaceView, CardId } from "../../../../packages/core/src/index.ts";
import { mechCardHead, mechCardText, tierMark } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { Water } from "../../test/helpers/water.ts";
import { engine } from "../engine.tsx";
import { cardOf, faceAt } from "../../mechanics/fall/data.ts";
import { KIND_WORD, faceInHand, faceOf, glyphOfCard, headOf, headOfFace, pipsOf, printedFaceOf, saidAs, upgradesOf } from "../cards.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { newIn } from "../../../../packages/shell/src/ui/card/diff.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { marks } from "../../skin/marks.ts";
import { GLYPHS, mechOf } from "../shape.tsx";
import type { Shape } from "../shape.tsx";
import { handViewOf } from "../table.tsx";
import client from "../index.tsx";
import { terms } from "../../wiki/terms.ts";
import { skins } from "../skin.tsx";

const TOP = game.content.tuning.topTier ?? 1;
const POOL = (Object.values(game.content.cards) as CardDef[]).filter((d) => cardOf(game, d.id) !== null);
const COLOURS = ["glow", "drift", "heat"] as const;

/** A card's face at a tier as the observation gives it (core's words for its head and text). */
function viewOf(def: CardDef, tier: number): CardFaceView {
  const head = mechCardHead(game, def, tier);
  return { card: def.id, name: def.name, type: def.type, rarity: def.rarity, cost: null, ...(head === null ? {} : { head }), symbols: [], upgraded: tier > 0, tier, tierMark: tierMark(game, def, tier), text: mechCardText(game, def, tier) ?? "", upgrade: null };
}

describe("every card of the pool, at both tiers", () => {
  it("is in the pool: the cards are read from the pack", () => {
    expect(POOL.length).toBeGreaterThan(0);
  });

  it("has a head of its kind, its body and its cost, read from the pack's data", () => {
    for (const def of POOL)
      for (let tier = 0; tier <= TOP; tier++) {
        const fc = cardOf(game, def.id as CardId)!;
        const head = headOf(def.id, tier);
        const at = `${def.id} at tier ${tier}`;
        if (head === null) throw new Error(`${at}: no head`);
        expect(head.kind, at).toBe(fc.kind);
        expect(head.words.length, at).toBeGreaterThan(0);
        if (fc.kind === "source") expect(head.cost, at).toBeNull();
        else expect(head.cost, at).toEqual(faceAt(fc, tier).cost);
        const body = fc.kind === "follower" ? (faceAt(fc, tier).body ?? null) : null;
        expect(head.body, at).toEqual(body === null ? null : { power: body.power, toughness: body.toughness });
      }
  });

  it("draws one mark for each pip of a colour, each the colour's own mark, and a face's mark is one the game has", () => {
    for (const def of POOL)
      for (let tier = 0; tier <= TOP; tier++) {
        const head = headOf(def.id, tier)!;
        const at = `${def.id} at tier ${tier}`;
        expect(GLYPHS as readonly string[], at).toContain(glyphOfCard(def.id));
        if (head.cost === null) continue;
        const pips = pipsOf(head.cost);
        for (const c of COLOURS) expect(pips.filter((p) => p === c).length, `${at}: ${c}`).toBe(head.cost.pips[c] ?? 0);
        for (const p of pips) expect(GLYPHS as readonly string[], at).toContain(p);
      }
  });

  it("is faced with that head, its kind in the words table's kinds and its name as printed at the plain tier", () => {
    for (const def of POOL)
      for (let tier = 0; tier <= TOP; tier++) {
        const view = viewOf(def, tier);
        const face = faceOf(view, 1);
        const head = headOf(def.id, tier)!;
        const at = `${def.id} at tier ${tier}`;
        expect(headOfFace(face)?.cost ?? null, at).toEqual(head.cost);
        expect(headOfFace(face)?.kind, at).toBe(head.kind);
        expect(face.kind, at).toBe(KIND_WORD[head.kind]);
        expect(face.cost, at).toBeNull();
        if (tier === 0) expect(face.title, at).toBe(def.name);
        expect(face.upgraded, at).toBe(tier > 0);
      }
  });

  it("draws its face's parts with no two children of one element under one key (React's duplicate-key error)", () => {
    // Regression (the slice's integrator, 2026-12-20): a follower's strike and toughness marks were both keyed 0, and
    // every page drawing a follower's face failed pnpm gfx's frames on React's error.
    const slots = skins.skins[0]!.card!;
    const dupes = (n: unknown, at: string, out: string[]): string[] => {
      if (Array.isArray(n)) {
        const keys = n.filter(isValidElement).map((e) => e.key).filter((k) => k !== null);
        if (new Set(keys).size < keys.length) out.push(`${at}: keys ${keys.join(", ")}`);
        for (const c of n) dupes(c, at, out);
      } else if (isValidElement(n)) dupes((n.props as { children?: unknown }).children, at, out);
      return out;
    };
    for (const def of POOL)
      for (let tier = 0; tier <= TOP; tier++) {
        const face = faceOf(viewOf(def, tier), 1);
        const at = `${def.id} at tier ${tier}`;
        expect([slots.cost?.(face), slots.rarity?.(face), slots.band?.(face)].flatMap((n, i) => dupes(n, `${at}, part ${i}`, [])), at).toEqual([]);
      }
  });

  // Regression (2026-12-23): the shell began to say more to what draws a card's strip, and a desk's cards had their numbers at the top and at the foot.
  it.each([["desk", 1728, 934], ["phone", 844, 390]] as const)("shows a follower's numbers once, whole or brief, on a %s", (form, w, h) => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
    const b = boxFor({ w, h }, form);
    if (!b.ok) throw new Error("no box");
    const drawn = (props: Omit<Parameters<typeof Card>[0], "face">) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Card, { face: printedFaceOf("wreckfish", 0)!, ...props }))));
    const how = { whole: drawn({ w: 184, h: 240 }), brief: drawn({ w: 110, h: 150, brief: true }), "brief and low": drawn({ w: 90, h: 60, brief: true }) };
    expect(Object.entries(how).map(([name, html]) => [name, html.match(/data-body="4\/4"/g)?.length])).toEqual([["whole", 1], ["brief", 1], ["brief and low", 1]]);
  });

  // The critic, 2026-12-23: "takes 1 and is Stung" had its 1 marked, for "takes 1." before.
  it("marks no word as new that has only another stop or comma after it", () => {
    const [was, now] = ["A foe that hits it takes 1.", "A foe that hits it takes 1 and is Stung 1."];
    const marked = (a: string, b: string) => newIn(a, b).flat().flatMap((p) => (p.fresh ? [p.text] : []));
    expect(marked(was, now)).toEqual(["1 and is Stung"]);
    expect(marked(saidAs(was, now), now)).toEqual(["and is Stung 1."]);
    // Two words that are the same by chance between two changes are part of the change.
    const [nip, better] = ["2 damage to a foe. If that sinks it, drop 1 more food.", "2 damage to a foe, and 1 more for each trick before it this turn."];
    expect(marked(saidAs(nip, better), better)).toEqual(["and 1 more for each trick before it this turn."]);
    expect(marked(saidAs(better, nip), nip)).toEqual(["If that sinks it, drop 1 more food."]);
    // What it said, in its order, and nothing it did not say.
    const words = (text: string) => text.split(/\s+/).map((w) => w.replace(/[.,:;]+$/, ""));
    for (const def of POOL) {
      const [a, b] = [printedFaceOf(def.id, 0)!.text, printedFaceOf(def.id, TOP)!.text];
      let at = 0;
      const said = words(a);
      for (const w of words(saidAs(a, b)).filter((x) => x !== "")) expect((at = said.indexOf(w, at) + 1), `${def.id}: ${w}`).toBeGreaterThan(0);
    }
  });

  it("shows its practised face as its upgrade while plain, and none once practised", () => {
    for (const def of POOL) {
      const up = upgradesOf(printedFaceOf(def.id, 0)!)!;
      expect(up.length, def.id).toBe(TOP);
      expect(up.every((f) => f.upgraded), def.id).toBe(true);
      expect(headOfFace(up[0]!)?.cost ?? null, def.id).toEqual(headOf(def.id, 1)!.cost);
      expect(upgradesOf(printedFaceOf(def.id, TOP)!), def.id).toEqual([]);
    }
  });
});

describe("the skin's marks", () => {
  it("draws each thing with a picture of its own: no two marks are one picture (LN2088)", () => {
    // Regression (looker-rules, 2026-12-20): a card's rarity pearls were the cost's generic pearl, and a kin's Guard
    // wore the follower's guard shield.
    const by = new Map<string, string[]>();
    for (const [name, svg] of Object.entries(marks)) by.set(svg, [...(by.get(svg) ?? []), name]);
    expect([...by.values()].filter((names) => names.length > 1)).toEqual([]);
  });
});

describe("what the client gives the shell's explanations and wiki", () => {
  // T7 r2's lookers (LN2092, LN2094): the client gave the shell no terms, no card face for the wiki and no upgrades, so
  // no rule word was marked, the title and the run bar drew no way into the wiki, and a right click on a card offered
  // never showed what it becomes.
  it("gives its terms with its things' names, each card's face by its id, and each card's practised face", () => {
    const given = client.words.terms;
    expect(given?.terms.map((t) => t.id)).toEqual(terms.terms.map((t) => t.id));
    for (const def of POOL) expect(given?.names, def.name).toContain(def.name);
    for (const def of POOL) {
      const face = client.wiki!.cardFace!(def.id)!;
      expect([face.id, face.tier], def.id).toEqual([def.id, 0]);
      const up = client.upgradesOf!(face, null as never)!;
      expect(up.map((f) => [f.id, f.tier, f.upgraded]), def.id).toEqual(Array.from({ length: TOP }, (_, i) => [def.id, i + 1, true]));
      expect(client.upgradesOf!(up[up.length - 1]!, null as never), `${def.id} at the top`).toEqual([]);
    }
    expect(client.upgradesOf!({ ...client.wiki!.cardFace!(POOL[0]!.id)!, id: "no-such-card" }, null as never)).toBeNull();
  });
});

describe("a card in her hand", () => {
  it("shows the body it would join with now and what it costs now, and what is printed where nothing changed them", () => {
    // Regression (the player of 2026-12-22): a Lanternfish back in the hand grown was 3/3 by the engine and 1/1 on its card.
    const w = new Water({ hunt: "a1-shark", hand: ["lanternfish", "undertow", "krill"], floor: ["grouper"] });
    w.s.memo[String(w.es.enc.piles.hand[0]!.uid)] = { growth: 2 };
    const o = engine.observe({ inner: w.state, draft: null, spending: false });
    const hand = o.screen.view === "encounter" ? o.screen.hand : [];
    const fall = mechOf(o)!.fall;
    expect(fall.hand.some((v) => v.body !== null && v.body.now.power !== v.body.printed.power)).toBe(true);
    for (const h of hand) {
      const view = fall.hand.find((x) => x.card === (h.uid as number))!;
      const head = faceInHand(h, h.uid as number, view).head!;
      if (view.body !== null) expect(head.body, h.name).toMatchObject({ ...view.body.now, powerIs: view.body.now.power > view.body.printed.power ? "more" : "printed" });
      expect(head.cost, h.name).toEqual(view.cost?.now ?? null);
    }
  });

  it("costs what it now does from the moment it rises, though the step that took it there still plays", () => {
    const w = new Water({ hunt: "a1-shark", floor: ["nautilus"], hand: ["krill"] });
    const card = w.follower("nautilus").card!;
    const seen = () => engine.observe({ inner: w.state, draft: null, spending: false });
    const shown = seen();
    const obs = (w.rise("nautilus"), seen());
    expect(handViewOf({ obs: shown, shown: null }, card)).toBeNull();
    expect(handViewOf({ obs, shown }, card)?.cost?.now).toEqual({ generic: 0, pips: { glow: 1, drift: 1 } });
  });
});
