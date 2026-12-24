// The wiki's entries (wiki/book.ts), which the build writes out of the rules: whole, and in the words the game itself uses.

import { expect, test } from "vitest";
import { bare, entryFaults } from "../../../../packages/wiki/src/entries.ts";
import { ARTIFACTS } from "../../content/artifacts.ts";
import { TURN } from "../../content/says.ts";
import { CARDS } from "../../fight/cards.ts";
import { GROUPS, KINDS } from "../../fight/foes.ts";
import { entries } from "../../wiki/book.ts";
import { terms } from "../../wiki/terms.ts";
import { art } from "../art.tsx";
import { glyphs } from "../glyphs.tsx";
import client from "../index.tsx";
import { faceOf } from "../parts.tsx";
import { DRESS } from "../skin-wiki.tsx";

const ids = (of: readonly { readonly id: string }[]): readonly string[] => of.map((x) => x.id).sort();

test("every key, person, thing, word and fight of the game has its page, and no link leads nowhere", () => {
  expect(entryFaults(entries)).toEqual([]);
  expect(ids(entries.cards)).toEqual(Object.keys(CARDS).sort());
  expect(ids(entries.foes)).toEqual(Object.keys(KINDS).filter((id) => KINDS[id]!.thing !== true).sort());
  expect(ids(entries.relics)).toEqual(Object.keys(ARTIFACTS).sort());
  expect(ids(entries.words)).toEqual(terms.terms.map((t) => t.id).sort());
  expect(ids(entries.fights)).toEqual(Object.keys(GROUPS).sort());
});

test("a key's page says what the key says in the hand, as it is found and tuned", () => {
  for (const c of entries.cards) c.tiers.forEach((t, tier) => expect(t.text.map((s) => bare(s.text)).join(" "), `${c.id} ${tier}`).toBe(faceOf(c.id, tier).text));
});

test("how it goes begins with a turn in three signs", () => {
  expect(entries.how?.turn.map((t) => t.shows)).toEqual(TURN.map((t) => [`glyph:${t.glyph}`]));
  // The second and the third begin with what is done, which stands over them here.
  expect(entries.how?.turn.map((t, i) => `${i === 0 ? "" : `${t.head}. `}${bare(t.text)}`)).toEqual(TURN.map((t) => t.says));
});

test("a sign over a head is called what the board calls it, and each picture is there", () => {
  for (const s of entries.signs) expect(s.name, s.sign).toBe(glyphs[s.sign]?.title);
  for (const f of entries.foes) expect(client.art.figure(`enemy/${f.id}`, "idle"), f.id).not.toBeNull();
  for (const r of entries.relics) expect(art.picture(`relic/${r.id}`) !== null || art.standIn(`relic/${r.id}`) !== undefined, r.id).toBe(true);
});

test("a person's page draws the slope he slides from, and the lift's draws none", () => {
  const { Eyes } = DRESS;
  for (const f of entries.foes) expect(Eyes === undefined ? undefined : (Eyes as (p: { aims: readonly string[] }) => unknown)({ aims: f.aims ?? [] }) !== null, f.id).toBe(KINDS[f.id]!.way !== "lift");
});
