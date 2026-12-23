import { expect, test } from "vitest";
import { book, lexicon, tongue } from "../content/index.ts";
import type { Card, Use } from "../../../packages/run/src/types.ts";
import { type Look, tongue as makeTongue, verb } from "../../../packages/run/src/verbs.ts";
import type { Hands } from "../content/types.ts";

const look = (deck: readonly string[]): Look => ({ act: 1, acts: 3, health: 50, healthMax: 70, gold: 100, deck: deck.map((id, i) => ({ uid: `c${i}`, id, level: 0 })), artifacts: [] });
const read = (t: { spans: readonly { text: string; changed: boolean }[] }): string => t.spans.map((s) => (s.changed ? `[${s.text}]` : s.text)).join("");

test("a fight brings its own verbs, and a card's text, its worth and what its upgrade changed all come from them", () => {
  const hits: number[] = [];
  const verbs = {
    ...lexicon.verbs,
    ram: verb<{ n: number }, Hands>({ run: (_, p) => void hits.push(p.n), words: (p) => `Ram for ${p.n}`, worth: (p) => p.n, reads: ["speed"], aims: "foe" }),
    speed: verb<{ n: number }, Hands>({ run: () => {}, words: (p) => `Gain ${p.n} speed`, worth: (p) => 2 * p.n, makes: ["speed"] }),
    // A verb that holds others: said, weighed and done through the registry.
    moved: verb<{ then: readonly Use[] }, Hands>({ run: (c, p, t) => t.run(c, p.then), words: (p, t) => `If you moved: ${t.words(p.then).slice(0, -1)}`, worth: (p, at, t) => t.worth(p.then, at) / 2, inner: (p) => p.then }),
  };
  const base = { rarity: "common", build: "ram", job: "", up: [] } as const;
  const cards: Record<string, Card> = {
    ram: { ...base, cost: 2, does: [{ v: "moved", then: [{ v: "ram", n: 12 }] }], up: [{ does: [{ v: "moved", then: [{ v: "ram", n: 16 }] }, { v: "speed", n: 1 }] }, { cost: 1 }] },
    sail: { ...base, cost: 1, does: [{ v: "speed", n: 3 }] },
    stone: { ...base, cost: 1, does: [{ v: "gold", n: 1 }] },
  };
  const t = makeTongue<Hands>({ ...lexicon, verbs, cards, names: { ram: "Ram" } });

  expect(t.card("ram", 0)).toMatchObject({ name: "Ram", cost: 2, text: "If you moved: Ram for 12.", aims: null, more: true });
  expect(read(t.card("ram", 1))).toBe("If you moved: Ram for [16]. [Gain 1 speed.]");
  // The last upgrade changes the cost and no word.
  expect(t.card("ram", 2)).toMatchObject({ cost: 1, costChanged: true, more: false });
  expect(read(t.card("ram", 2))).toBe("If you moved: Ram for 16. Gain 1 speed.");

  expect(t.cardWorth("ram", 1, look([]))).toBeGreaterThan(t.cardWorth("ram", 0, look([])));
  expect(t.cardWorth("ram", 0, look(["sail", "sail"]))).toBeGreaterThan(t.cardWorth("ram", 0, look(["stone", "stone"])));
  t.run({} as Hands, t.face("ram", 0).does);
  expect(hits).toEqual([12]);
});

test("a curse makes any deck worse, one that only takes a place in the hand too", () => {
  for (const id of Object.keys(book.cards).filter((x) => book.cards[x]?.rarity === "curse")) expect(tongue.cardWorth(id, 0, look(book.starter)), id).toBeLessThan(0);
});

test("every card and artifact of the game can be read, and every upgrade changes what it says", () => {
  // A shop's press names a ware by its id alone.
  const ids = [book.cards, book.artifacts, book.shop.odd ?? {}].flatMap((x) => Object.keys(x));
  expect(new Set(ids).size).toBe(ids.length);
  const odd = /undefined|NaN|null|\[object|\.\./;
  for (const id of Object.keys(book.cards)) {
    for (let level = 0; level <= (book.cards[id]?.up.length ?? 0); level++) {
      const c = tongue.card(id, level);
      expect(c.text, id).toMatch(/^[A-Z].*\.$/);
      expect(c.text, id).not.toMatch(odd);
      if (level > 0) expect(c.costChanged || c.spans.some((s) => s.changed), `${id} at ${level}`).toBe(true);
    }
  }
  for (const id of Object.keys(book.artifacts)) {
    expect(tongue.artifactWords(id), id).toMatch(/^[A-Z].*\.$/);
    expect(tongue.artifactWords(id), id).not.toMatch(odd);
  }
});
