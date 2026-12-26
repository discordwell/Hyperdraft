// The hand of a fight, and her cards wherever they are laid out.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import type { FaceMetrics, FaceWords } from "../../art/faces.ts";
import { faceTexts, titleWide, wordsHigh } from "../../art/faces.ts";
import { CARDS, CARD_KEYS } from "../../content/keys.ts";
import { kindsOf } from "../bench.tsx";
import { FACE_LEAST, FACE_RATIO } from "../faces.ts";
import { client } from "../index.tsx";
import { pageObs } from "../shape.tsx";
import type { LtState } from "../shape.tsx";
import { PICTURE, cutOf, nameAt, nameMost, nameWide, standsIn, wordSizes, wordsAt, wordsMost } from "../ticket.tsx";
import type { El } from "./elements.ts";
import { elements } from "./elements.ts";
import { boxAt, drawnAt, frameOf, redraw } from "./page-at.tsx";
import { begun, encOf, keysOf, press, storeOn } from "./play.ts";

const FORMS = [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const;
const inside = (e: El, of: El): boolean => e === of || (e.parent !== null && inside(e.parent, of));

/** Each card of the hand as its ticket has it: what is seen there, and its signs. */
function handOf(s: LtState, [form, size]: (typeof FORMS)[number]) {
  const all = elements(redraw(storeOn(s), size, form).markup);
  return encOf(s)!.piles.hand.map(({ uid }) => {
    const held = all.find((e) => e.attrs["data-hand-card"] === String(uid))!, ticket = all.find((e) => "data-ticket" in e.attrs && inside(e, held))!;
    const heard = all.filter((e) => e.attrs["class"] === "sr-only" && inside(e, ticket)).map((e) => e.text).join(" ");
    const signs = all.filter((e) => "data-card-marks" in e.attrs && inside(e, ticket)).map((m) => m.kids.map((k) => ({ glyph: all.find((e) => "data-glyph" in e.attrs && inside(e, k))?.attrs["data-glyph"], text: k.text, waits: k.attrs["data-waits"] !== undefined })));
    // A desk's hand reads its sentences aloud; a phone says them of a tab as it is held.
    const said = form === "desk" ? heard : (held.kids.map((k) => k.attrs["data-tip-line"]).find((x) => x !== undefined) ?? "");
    const [cost, lays] = [(e: El) => "data-tab-cost" in e.attrs || /\bcard-cost\b/.test(e.attrs["class"] ?? ""), (e: El) => "data-lay-price" in e.attrs].map((is) => all.find((e) => is(e) && inside(e, ticket))?.text);
    return { uid: Number(uid), def: s.inner.run.deck[uid]!, seen: ticket.text.replace(heard, ""), said, signs, lays: Number(lays ?? cost), folds: all.filter((e) => "data-fold" in e.attrs && inside(e, ticket)).length };
  });
}

describe("a card in the hand", () => {
  // The owner, 5.120: its cost, its name and its signs, no sentence; and of 23 December: "Words stand there whole or not at all: never three dots."
  it("shows its cost, its name and its signs, and no sentence, and says its words where it is asked", () => {
    for (let i = 0; i < CARD_KEYS.length; i += 5) {
      const s = begun("a1_heelers", CARD_KEYS.slice(i, i + 5), { flatcars: 4 }), energy = encOf(s)!.player.energy;
      const takes = new Map(keysOf(s).flatMap((k) => (/^lay:\d+@1$/.test(k) ? [[k, energy - encOf(press(s, k))!.player.energy]] : [])));
      for (const on of FORMS)
        for (const { uid, def, seen, said, signs, lays } of handOf(s, on)) {
          const { name } = CARDS[String(def.card) as keyof typeof CARDS];
          expect(seen, `${name}, ${on[0]}`).toContain(name.replaceAll("'", "&#x27;"));
          const rest = seen.replace(name.replaceAll("'", "&#x27;"), "");
          for (const sign of signs.flat()) expect(rest).toContain(sign.text);
          expect(rest, name).not.toMatch(/[a-z]{3,} [a-z]{2,}|\u2026|\.\.\./);
          expect(said, `${name}, ${on[0]}`).toMatch(/[a-z]{3,} .*[a-z]{2,}/);
          // 23 December, a stranger: nineteen cards of cost 0 take 1 energy to couple, and nothing in the hand showed it.
          if (takes.has(`lay:${uid}@1`)) expect(lays, `${name}, ${on[0]}, laid`).toBe(takes.get(`lay:${uid}@1`));
        }
    }
    const both = { signs: [{ glyph: "energy", text: "2" }, { glyph: "draw", text: "1" }], more: false } as const;
    expect([standsIn(both, 120, 25), standsIn(both, 60, 25), standsIn(both, 5, 25)]).toEqual([both, { signs: both.signs.slice(0, 1), more: true }, { signs: [], more: true }]);
  });

  // 23 December, a player: Emergency Brake said "14 Block" and no more, and nothing of the pass it takes.
  it("has the corner folded over of a half that does more than its signs say, and of no other", () => {
    for (const on of FORMS) expect(handOf(begun("a1_heelers", ["emergency_brake", "headbutt"]), on).map((c) => [String(c.def.card), c.folds > 0]).sort(), on[0]).toEqual([["emergency_brake", true], ["headbutt", false]]);
  });

  // 24 December, a player: with two cards coupled a Rivet Gun said 5 and dealt 15.
  it("says the hit it would deal played now", () => {
    let held = 0;
    for (let i = 0; i < CARD_KEYS.length; i += 3) {
      const s = ["lay:1@1", "lay:2@2"].reduce((x, k) => ((r) => (r.ok ? r.state : x))(client.engine.step(x, k as ActionKey)), begun("a1_gate", ["brace", "brace", ...CARD_KEYS.slice(i, i + 3)], { flatcars: 4, hp: 200 })), keys = keysOf(s);
      for (const { uid, def, signs } of handOf(s, FORMS[0])) {
        const hit = signs[0]?.find((x) => x.glyph === "hit"), key = keys.find((k) => k.startsWith(`play:${uid}:e`)), [n, times = 1] = (hit?.text.match(/\d+/g) ?? []).map(Number);
        // A sign in dashes gives nothing as the turn stands.
        if (key === undefined || n === undefined || hit!.waits) continue;
        const of = (x: LtState): number => { const e = encOf(x)?.enemies.find((f) => key.endsWith(`e${f.uid}`)); return e === undefined ? 0 : e.hp + e.block; };
        const after = of(press(s, key));
        if (after === 0) continue;
        held++;
        expect(of(s) - after, String(def.card)).toBe(n * times);
      }
    }
    expect(held).toBeGreaterThan(5);
  });

  // 24 December, a stranger: the hand had closed up after a card was played, and Buckshot was taken for the Mail Car that had stood there.
  it("stays where it stands as others are played, drawn and taken back", async () => {
    for (const name of ["requestAnimationFrame", "cancelAnimationFrame"]) vi.stubGlobal(name, () => 0);
    for (const [form, size] of FORMS) {
      const store = storeOn(begun("a1_gate", ["headbutt", "coal_shovel", "headbutt", "brace", "headbutt", "headbutt", "headbutt"], { hp: 200 }), { speed: "instant" }), box = boxAt(size, form);
      const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
      const stands = () => new Map(page.of("div").flatMap((d) => d["data-hand-card"] ?? []).map((uid, i) => [uid, String(page.styles("data-hand-card")[i]!["left"])]));
      const first = stands();
      let was = first, moves = 0;
      for (const does of [/^play:/, /^lay:/, /^lift:/, /^play:/]) {
        await page.after(() => { expect(store.press(store.getSnapshot().legal.find((l) => does.test(l.key))!.key)).toBeNull(); store.settleNow(); });
        const now = stands();
        for (const [uid, x] of now) {
          if (was.has(uid)) expect(x, `${form}, card ${uid}`).toBe(was.get(uid));
          else expect([...first.values()]).toContain(x);
        }
        moves += now.size !== was.size ? 1 : 0;
        was = now;
      }
      expect(moves).toBeGreaterThan(2);
      await page.away();
    }
  });
});

describe("her cards laid out", () => {
  // The owner, 24 December: "Little + next to the card title!"
  it("have a + by the name of each better one: in the hand, on the carriages, laid and in the deck", () => {
    for (const id of ["fight-train", "fight-deck"]) {
      const at = (tier: number) => {
        const s = structuredClone(frameOf(id).save) as unknown as { inner: { run: { deck: Record<string, { tier: number }> } } };
        for (const c of Object.values(s.inner.run.deck)) c.tier = tier;
        const d = drawnAt(id, FORMS[0][1], "desk", "mouse", (store) => { store.loadFixture(s as never); store.settleNow(); if (id === "fight-deck") store.openDrawer("deck"); });
        const all = elements(d.markup), own = new Set(pageObs(d.model)!.inner.run.deck.map((c) => String(c.uid)));
        return { cards: new Set(all.flatMap((e) => (own.has(e.attrs["data-card-uid"] ?? "") ? [e.attrs["data-card-uid"]] : []))).size, pluses: all.filter((e) => e.attrs["data-plus"] === "true").length, says: d.markup.includes("Take Brace+ back") };
      };
      const [plain, better] = [at(0), at(1)];
      expect(better.cards, id).toBeGreaterThan(5);
      expect(better.pluses, id).toBeGreaterThanOrEqual(better.cards);
      expect([plain.pluses, plain.says, better.says], id).toEqual([0, false, id === "fight-train"]);
    }
  });

  // 24 December, a stranger: the same deck stood in another order on the page a card is removed on, so she could not find it.
  it("have one place for a kind, whichever of its copies are asked for and in what order", () => {
    const o = pageObs(drawnAt("shop-remove", FORMS[0][1], "desk").model)!, all = o.inner.run.deck.map((c) => Number(c.uid)), kinds = kindsOf(o, all);
    expect(kinds.some((k) => k.length > 1)).toBe(true);
    expect(kindsOf(o, [...all].reverse())).toEqual(kinds);
    expect(kindsOf(o, kinds.map((k) => k.at(-1)!))).toEqual(kinds.map((k) => [k.at(-1)!]));
  });

  // The owner, 23 December: "Words stand there whole or not at all." Read by the letters' widths as a browser measured them (art/faces.ts).
  it("hold their words whole at the least ticket there is", () => {
    const { metrics } = JSON.parse(readFileSync(join(import.meta.dirname, "faces.json"), "utf8")) as { readonly metrics: FaceMetrics };
    const w = FACE_LEAST.w, h = Math.round(w * FACE_RATIO), cut = cutOf(w, false);
    const whole = (f: FaceWords): boolean => {
      const words = f.title.split(" ").map((x) => titleWide(metrics, x)), room = nameWide(cut, w, f.rarity);
      const name = nameAt((px, lines) => (lines === 1 ? titleWide(metrics, f.title.replace(/\+$/, "")) * px <= room : Math.max(...words) * px <= room), nameMost(cut, w, h, false), words.length > 1);
      return wordsAt((px) => wordsHigh(metrics, f, w - 2 * cut.side, px), h, wordsMost(cut, h, name), wordSizes(w, h, false, 1, false), PICTURE) !== null;
    };
    expect(faceTexts().filter((f) => !whole(f)).map((f) => f.title)).toEqual([]);
  });
});
