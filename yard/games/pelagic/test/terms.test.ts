// The game's words (content/terms.ts): each has a page the wiki can read, rests on rules the game has, gives no number they
// do not say, and is found where a card, a keepsake, a foe or a rule prints it. What makes a word and what reads it comes
// from the cards' own lines.

import { describe, expect, it } from "vitest";
import { modulesOf, rulesOf } from "../../../packages/core/src/index.ts";
import { figureMisses } from "../../../packages/wiki/src/term-figures.ts";
import { ruleWords } from "../../../packages/wiki/src/rule-words.ts";
import { termsShapeFaults } from "../../../packages/wiki/src/load-terms.ts";
import { compileTerms, findTerms } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import { TERM, terms, termsOf } from "../content/terms.ts";
import { foeOf } from "../mechanics/fall/data.ts";
import { strike, wait, withHunt } from "./helpers/hunt.ts";
import { collecting } from "./helpers/run.ts";

const TITLE = "Pelagic";
const compiled = compileTerms(terms, TITLE);
const of = (id: string) => terms.terms.find((t) => t.id === id)!;
/** The words a text uses, as the page would link them. */
const said = (text: string): string[] => findTerms(compiled, text).map((h) => h.term.id);

describe("the game's words", () => {
  it("have a page each, and each question stands on a page there is", () => {
    expect(termsShapeFaults(terms)).toEqual([]);
    const { cards, relics, enemies } = game.content;
    const rules = modulesOf(game).flatMap((m) => rulesOf(game, m).map((r) => r.id));
    const ids = new Set([
      ...terms.terms.map((t) => `t:${t.id}`),
      ...Object.entries({ c: cards, r: relics, e: enemies }).flatMap(([kind, things]) => Object.keys(things).map((id) => `${kind}:${id}`)),
      ...[...rules, ...(terms.pages ?? []).map((p) => p.id)].map((id) => `u:${id}`),
    ]);
    expect(Object.keys(terms.questions ?? {}).filter((p) => !ids.has(p))).toEqual([]);
  });

  it("each line of a page names its word again, so it can be read alone", () => {
    const lost = terms.terms.flatMap((t) => t.page.filter((line) => !said(line).includes(t.id)).map((line) => `${t.id}: ${line}`));
    expect(lost).toEqual([]);
  });

  // The words between fights change with the collection's switch (mechanics/types.ts `FallTuning.collection`).
  it.each([false, true])("rest on rules the game has, and give no number those do not say (cards kept at home: %s)", async (home) => {
    const g = collecting(home);
    const words = termsOf(g);
    const known = new Set(modulesOf(g).flatMap((m) => rulesOf(g, m).map((r) => r.id)));
    expect(words.terms.flatMap((t) => t.rules.filter((r) => !known.has(r)).map((r) => `${t.id}: ${r}`))).toEqual([]);
    const { misses, unknown } = await figureMisses(g, words, TITLE);
    expect([misses, unknown]).toEqual([[], []]);
  });

  it("every word the game prints like a rule's has its page", async () => {
    const { words } = await ruleWords(game, terms, TITLE);
    expect(words).toEqual([]);
  });

  it("hold what only a foe does while a foe in the game does it", () => {
    const has = (g: typeof game, ...ids: readonly string[]) => ids.map((id) => termsOf(g).terms.some((t) => t.id === id));
    const lit = (g: typeof game) => termsOf(g).terms.find((t) => t.id === TERM.glow)!.page.length;
    const hunted = (h: Parameters<typeof withHunt>[1]) => withHunt(game, h);
    expect(has(hunted({ dark: true, turns: [[wait], [strike(9, "heavy")]] }), TERM.dark, TERM.glowing)).toEqual([true, true]);
    const used = Object.values(game.content.enemies).some((d) => foeOf(game, d.id)?.dark === true);
    expect(has(game, TERM.dark, TERM.glowing)).toEqual([used, used]);
    expect(lit(game)).toBe(used ? 1 : 0);
  });

  it("the hunt's capital word and the follower's small one lead to their own pages", () => {
    expect(said("Eat 3")).toEqual([TERM.eatIntent]);
    expect(said("a follower told to eat")).toEqual([TERM.follower, TERM.eat]);
    expect(said("Strike 5")).toEqual([TERM.strikeIntent]);
    expect(said("When it strikes")).toEqual([TERM.strike]);
    expect(said("It Grows 1.")).toEqual([TERM.grow]);
    expect(said("it grows 1")).toEqual([TERM.grows]);
    expect(said("Act: it splits in two")).toEqual([TERM.act]);
    expect(said("from Act 3")).toEqual([]);
  });

  it("know the cards that make them and the cards that read them", () => {
    const ids = (refs: readonly { readonly id: string }[]) => refs.map((r) => r.id);
    expect(ids(of(TERM.vent).makes)).toEqual(expect.arrayContaining(["boil_up", "eelpout", "ventworm", "hot_light", "down_they_go"]));
    expect(ids(of(TERM.vent).reads)).toEqual(expect.arrayContaining(["vent_shrimp", "vent_skate", "pumice"]));
    expect(ids(of(TERM.join).reads)).toEqual(expect.arrayContaining(["sea_lily", "false_bottom", "comb_jelly", "cork"]));
    expect(ids(of(TERM.dazzled).makes)).toContain("bomber_worm");
    expect(ids(of(TERM.gulp).makes)).toEqual(expect.arrayContaining(["sea_cucumber", "glass_shrimp", "hollow_stone"]));
    // A card that says nothing of a word is not on its page.
    expect([...ids(of(TERM.vent).makes), ...ids(of(TERM.vent).reads)]).not.toContain("grouper");
  });
});
