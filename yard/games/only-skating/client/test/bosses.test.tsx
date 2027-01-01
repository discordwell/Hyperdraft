// The doors to the bosses (doors.ts; the owner, 2026-12-24): each boss the content lists has a start by its fight's key,
// which opens on his act's map with his stop alone before her; one press goes in to him, with what a run brings on Hard;
// and whatever it opens with is in the pack.

import { describe, expect, it } from "vitest";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { BOSSES, card, fight } from "../../content/keys.ts";
import { edit } from "../../test/helpers/fight.ts";
import { DOORS } from "../doors.ts";
import { engine } from "../engine.tsx";
import { encounterOf, layoutFor } from "../table.tsx";
import type { El } from "./page.tsx";
import { FORMS, boxAt, elements, markup, storeAt } from "./page.tsx";

describe("the doors to the bosses", () => {
  it("are one for each boss, by his fight's key", () => {
    expect(Object.keys(engine.starts ?? {})).toEqual(expect.arrayContaining(Object.keys(BOSSES)));
  });

  it("open on the map with him alone to go to, whichever deck is dealt, and one press goes in to him", () => {
    for (const [key, open] of Object.entries(DOORS))
      for (const of of [0, 1, 2]) {
        const state = open(of), at = `${key} with deck ${of}`;
        const map = engine.observe(state).run.map!, ways = engine.legal(engine.observe(state)).filter((l) => (l.key as string).startsWith("travel:"));
        expect([map.stops.find((s) => s.kind === LAST_STOP)!.case, ways.length, state.run.difficulty], at).toEqual([fight(key), 1, "hard"]);
        const r = engine.step(state, ways[0]!.key);
        expect(r.ok && r.state.screen.screen === "encounter" && r.state.screen.enc.caseId, at).toBe(fight(key));
        for (const c of Object.values(state.run.deck)) expect(engine.observe(state).run.deck.find((d) => d.uid === c.uid)?.name, `${at}: ${c.card}`).toBeTruthy();
      }
  });
});

// Regression (a stranger's run, 2027-01-01): Quick Feet lay over the number the Collector hits for, all through his fight.
it.each(FORMS)("three of her cards in play lie on nothing a boss is about to do, in any of their fights (%s)", (form) => {
  const px = (e: El, of: string): number => Number(new RegExp(`(?:^|;)${of}:(-?[\\d.]+)px`).exec(e.attrs["style"] ?? "")?.[1] ?? NaN);
  for (const [key, open] of Object.entries(DOORS)) {
    const at = open(1), deck = Object.keys(at.run.deck).map(Number), top = Math.max(...deck), styles = ["vertigo", "quick_feet", "hangtime"];
    const s = { ...at, run: { ...at.run, deck: { ...at.run.deck, ...Object.fromEntries(styles.map((k, i) => [top + 1 + i, { ...at.run.deck[top as never]!, uid: top + 1 + i, card: card(k as never), upgraded: false, tier: 0 }])) } } };
    const on = engine.step(s as never, engine.legal(engine.observe(s as never)).find((l) => (l.key as string).startsWith("travel:"))!.key);
    if (!on.ok) throw new Error(`${key}: nobody goes in`);
    const state = edit(game, on.state as never, (es) => { for (let i = 1; i <= 3; i++) { for (const p of ["window", "unseen", "discard"] as const) es.enc.piles[p] = es.enc.piles[p].filter((u) => u !== top + i); es.enc.piles.hand = es.enc.piles.hand.filter((h) => h.uid !== top + i); es.enc.piles.habits.push((top + i) as never); } for (const e of es.enc.enemies) e.justIn = false; });
    const store = storeAt(state), box = boxAt(form), row = elements(markup(store, box)).find((e) => e.attrs["data-region"] === "in-play")!;
    const signs = layoutFor(box, encounterOf(store.obs())!).foes.map((f) => f.intent);
    expect(row, key).toBeDefined();
    for (const i of signs) if (px(row, "top") < i.y && px(row, "top") + px(row, "height") > i.y - 60) expect(px(row, "left") + px(row, "width"), key).toBeLessThan(i.x - 20);
  }
});
