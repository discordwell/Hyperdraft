// The game's terms (wiki/terms.ts; T7 r5, unit words; LN496, LN606): every id a part of the client anchors a term by is a
// term, every rule word of the pack's rules text is a term or a thing's name, every figure a popout gives is one the
// game's rules say at the pack's tuning (and moves with it), and the client hands the shell the whole registry.

import { describe, expect, it } from "vitest";
import type { CardDef, Game } from "../../../../packages/core/src/index.ts";
import { modulesOf, observe, rulesOf, setPath, statusTableOf } from "../../../../packages/core/src/index.ts";
import { termsShapeFaults } from "../../../../packages/wiki/src/load-terms.ts";
import type { GameTerms } from "../../../../packages/wiki/src/registry.ts";
import { compileTerms, findTerms, termIdOf } from "../../../../packages/wiki/src/registry.ts";
import { rolesOf } from "../../../../packages/wiki/src/roles.ts";
import { figureMisses } from "../../../../packages/wiki/src/term-figures.ts";
import { ruleWords } from "../../../../packages/wiki/src/rule-words.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import type { Feat } from "../../mechanics/feats.ts";
import { featsOn } from "../../mechanics/feats.ts";
import { cardFxOf, cardLineOf } from "../../mechanics/line/data.ts";
import type { BarRead } from "../../mechanics/types.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import { IDS, featShapes, reading, terms, termsFor } from "../../wiki/terms.ts";
import { registryOf, termsOf, words } from "../index.tsx";
import { KINDS, TERM, kindGlyph } from "../shape.tsx";

const TITLE = "Only Skating";

/** Every id `TERM` names, flattened. */
const termIds = (): string[] => Object.values(TERM).flatMap((v) => (typeof v === "string" ? [v] : Object.values(v)));

const byId = (t: GameTerms, id: string) => {
  const hit = t.terms.find((x) => x.id === id);
  if (hit === undefined) throw new Error(`no term ${id}`);
  return hit;
};

/** The pack with one tuning value set at a path under `tuning.mech`. */
const tuned = (g: Game, path: string, value: unknown): Game => ({ ...g, content: setPath(g.content, ["tuning", "mech", ...path.split(".")], value) as Game["content"] });

/** The game's module rules by id. */
const rules = new Map(modulesOf(game).flatMap((m) => rulesOf(game, m).map((r) => [r.id, r.text] as const)));

/** The feat terms, whose figures wait on a rule that names the feats by act (ask T7-feat-rule). */
const FEAT_TERMS = new Set([IDS.feat.hatTrick, IDS.feat.fourByFour, IDS.feat.groove, IDS.eightByFour, "feat"]);

/** The terms that are stops of the map with something to give. */
const STOPS = new Set(["fight", "hard-fight", "stash", "shop", "boss"]);

describe("the terms", () => {
  it("are a registry the wiki and the shell read: well formed, one id a term, every name read before a term", () => {
    expect(termsShapeFaults(terms)).toEqual([]);
    expect(() => compileTerms(terms, TITLE)).not.toThrow();
    expect(terms.game).toBe("only-skating");
    expect(terms.names).toEqual(expect.arrayContaining(Object.values(game.content.cards).map((c) => c.name)));
  });

  it("hold every id the client anchors a term by, and the client's ids are the file's", () => {
    const ids = new Set(terms.terms.map((t) => t.id));
    expect(termIds().filter((id) => !ids.has(id))).toEqual([]);
    expect(IDS.kind).toEqual(TERM.kind);
    expect(IDS.godTrick).toEqual(TERM.godTrick);
    expect(IDS.god).toEqual(TERM.god);
    expect([IDS.feat.ultimate, IDS.feat.hatTrick, IDS.feat.fourByFour, IDS.feat.groove, IDS.eightByFour]).toEqual([TERM.ultimate, TERM.hatTrick, TERM.fourByFour, TERM.groove, TERM.eightByFour]);
  });

  it("are handed to the shell whole: the game's terms over its status rows", () => {
    const given = words.terms;
    expect(given).toBeDefined();
    const ids = new Set(given!.terms.map((t) => t.id));
    for (const t of terms.terms) expect(ids.has(t.id), t.id).toBe(true);
    for (const d of statusTableOf(game)) expect(ids.has(termIdOf(d.id)), `the status ${d.name}`).toBe(true);
    expect(given!.names).toEqual(terms.names);
  });

  it("cover every rule word of the pack's words: each is a term or a thing's name", async () => {
    const found = await ruleWords(game, terms, TITLE);
    // A word inside a name the registry reads first (a blessing's: "Up the Sleeve") is the name's; the harness's own
    // reading of names knows a pack's content alone (the blessings are the debt's), so such a word is left out here.
    const names = terms.names ?? [];
    const inName = (w: string) => names.some((n) => new RegExp(`(^|\\W)${w}(\\W|$)`).test(n));
    expect(found.words.filter((w) => !inName(w.word)).map((w) => `${w.word} (${w.kind}: ${w.places.slice(0, 2).join(", ")})`)).toEqual([]);
    expect(found.examined).toBeGreaterThan(100);
  });

  it("say each kind of trick's name with its one symbol, and what the kind is for (LN606, LN617)", () => {
    for (const k of KINDS) expect(byId(terms, IDS.kind[k]).glyph, k).toBe(kindGlyph(k));
    // 2026-12-19, the owner (LN604, LN607, LN609, LN610): spin the damage, grind the Block, Hands the Grip that keeps her
    // on the board, flip the decay it saves.
    expect(byId(terms, IDS.kind.spin).short).toMatch(/^Spin is for big damage/);
    expect(byId(terms, IDS.kind.grind).short).toMatch(/^Grind is for Block/);
    expect(byId(terms, IDS.kind.hands).short).toMatch(/Grip saves you from a wipe-out/);
    expect(byId(terms, IDS.kind.flip).short).toMatch(/^Flip protects your line.*decays/);
    // Each popout is a line or two (the registry's popout).
    for (const t of terms.terms) expect(t.short.split(/(?<=[.!?])\s+/).length, `${t.name}: ${t.short}`).toBeLessThanOrEqual(2);
  });

  // Regression (2026-12-24): the slip for a word on a card was 143 px high and lay over the names of the cards at both its sides.
  // Two lines of it end above them, and a third is as much as one may have; a line holds 33 letters or so (skin.tsx `slip`).
  it("say what a word on a card is in two short sentences", () => {
    const deck = Object.keys(game.content.cards), s = fightOf(game, fight("a1-first-boots"), deck, { act: 1 });
    const said = new Set(observe(game, s).run.deck.flatMap((c) => findTerms(compileTerms(terms), c.text).map((x) => x.term.id)));
    const words = terms.terms.filter((t) => said.has(t.id) && !Object.values(IDS.god).includes(t.id as never));
    expect(words.length).toBeGreaterThan(15);
    expect(words.filter((t) => t.short.length > 78).map((t) => `${t.name}: ${t.short}`)).toEqual([]);
    // Those on a starting hand have two lines at most.
    expect(words.filter((t) => [...Object.values(IDS.kind), "block", "grip"].includes(t.id) && t.short.length > 66).map((t) => t.name)).toEqual([]);
  });

  it("say of grind what its cards do: most grind tricks gain Block", () => {
    const gainsBlock = (c: CardDef): boolean => c.type !== "junk" && (JSON.stringify(c.base.effect).includes('"op":"block"') || cardLineOf(game, c)?.reader?.pays === "block");
    const grinds = Object.values(game.content.cards).filter((c) => cardLineOf(game, c)?.kind === "grind");
    expect(grinds.length).toBeGreaterThan(0);
    expect(grinds.filter(gainsBlock).length * 2).toBeGreaterThan(grinds.length);
  });

  it("give only figures the rules they rest on say, the feats' while no rule names them by act", async () => {
    // The questions' figures are measured in play (test/wiki-questions.test.ts), most of them on no rule's page.
    // A map stop's are the run's own (`economy`, `STASH`), read from them as the page is made, and no rule says them.
    const r = await figureMisses(game, { ...terms, terms: terms.terms.filter((t) => !STOPS.has(t.id)), questions: {} }, TITLE);
    expect(r.unknown).toEqual([]);
    const featRule = rules.has("debt.feats");
    expect(r.misses.filter((m) => featRule || !FEAT_TERMS.has(m.term)).map((m) => `${m.name}: ${m.figures.join(", ")}`)).toEqual([]);
    expect(r.examined).toBeGreaterThan(100);
  });

  it("read their figures from the pack's tuning, so a tuned number never leaves a popout behind", () => {
    expect(byId(terms, IDS.kind.spin).short).toBe("Spin is for big damage. Each one multiplies your landing.");
    expect(byId(terms, "closing-in").short).toContain("2 at first, doubling each turn");
    expect(byId(terms, "wipe-out").short).toContain("4 more health, and one energy less");
    expect(byId(terms, "blessing").short).toContain("2 an act and 8 a run");
    const g = tuned(tuned(tuned(game, "line.closing", { first: 3, times: 2 }), "line.wipeOut", { hp: 6, energy: 2 }), "debt.perRun", 6);
    const t = termsFor(g);
    expect(byId(t, "closing-in").short).toContain("3 at first");
    expect(byId(t, "wipe-out").short).toContain("6 more health, and two energy less");
    expect(byId(t, "blessing").short).toContain("2 an act and 6 a run");
    // T7 r5 p1 (first-timer 19; LN664): the secret ending's popout keeps its recipe off the rules list; its page, made of
    // the rules it rests on, still says the blessings at the pack's tuning.
    expect(byId(t, "skate-with-her").short).not.toMatch(/blessing|Eight by Four|8x4/i);
    expect(byId(t, "skate-with-her").page.join(" ")).toContain("6 a run");
    // The rule the page is made of moves with it: the page keeps no rule of its own (B5.29-page-says).
    expect(byId(t, "closing-in").page.join(" ")).toContain("3, then 6");
  });

  it("make each feat the shape the feats' own function makes it (LN611, LN621)", () => {
    const f = featShapes();
    const has = (feat: Feat, bar: BarRead, act: number): boolean => featsOn(bar, act).some((x) => x.feat === feat);
    const one = (n: number): BarRead => ({ spin: n, grind: 0, hands: 0, flip: 0 });
    expect(has("ultimate", one(f.ultimate.of), 1) && !has("ultimate", one(f.ultimate.of - 1), 1)).toBe(true);
    const kinds = (n: number): BarRead => ({ spin: n > 0 ? 1 : 0, grind: n > 1 ? 1 : 0, hands: n > 2 ? 1 : 0, flip: n > 3 ? 1 : 0 });
    expect(has("hatTrick", kinds(f.hatTrick.kinds), 1) && !has("hatTrick", kinds(f.hatTrick.kinds - 1), 1)).toBe(true);
    expect(has("fourByFour", { spin: f.fourByFour.of, grind: 1, hands: 1, flip: 1 }, 2) && !has("fourByFour", { spin: f.fourByFour.of, grind: 1, hands: 1, flip: 0 }, 2)).toBe(true);
    const all = (n: number): BarRead => ({ spin: n, grind: n, hands: n, flip: n });
    expect(has("groove", all(f.groove.of), 3) && !has("groove", all(f.groove.of - 1), 3)).toBe(true);
    expect(featsOn(all(f.eightByFour.of), 4).filter((x) => x.feat === "groove").length).toBe(f.eightByFour.grooves);
    expect(f.hatTrick.acts).toEqual([1]);
    expect(f.fourByFour.acts).toEqual([2]);
    expect(byId(terms, "feat").short).toBe("A feat lets a debt go as you land. The gods ask an Ultimate or a Hat Trick in Act 1, a 4x4 in Act 2 and the Emperor's Own Groove in Acts 3 and 4.");
  });

  it("read their makers and readers from the pack's data, tier by tier", () => {
    const roles = rolesOf(game, reading);
    // Boneless puts a Hands on the bar once fixed, and only then gives Grip.
    expect(roles.tiers("hands", "makes", "boneless")).toEqual([1]);
    expect(roles.tiers("grip", "makes", "boneless")).toEqual([1]);
    // A card makes a kind exactly when it prints it at some tier or a clause of it puts it on the bar.
    for (const c of Object.values(game.content.cards)) {
      const line = cardLineOf(game, c);
      for (const k of KINDS) {
        const puts = cardFxOf(c)?.fx.some((tier) => tier.some((x) => x.do.some((d) => d.kind === k || d.act === "fill" || d.act === "suits"))) === true;
        const prints = puts || (line !== null && line.symbols.some((s) => (s[k] ?? 0) > 0));
        expect(byId(terms, IDS.kind[k]).makes.some((r) => r.kind === "card" && r.id === c.id), `${c.name}, ${k}`).toBe(prints);
      }
    }
    expect(byId(terms, "spin").makes).toContainEqual({ kind: "trophy", id: "bell_metal_bearings" });
    expect(byId(terms, "block").makes).toContainEqual({ kind: "card", id: "brace" });
    expect(byId(terms, "grabbed").makes).toContainEqual({ kind: "foe", id: "brute" });
  });
});

describe("the terms in a sentence", () => {
  const c = compileTerms(registryOf(game), TITLE);
  const marked = (text: string) => findTerms(c, text).map((h) => h.term.id);

  it("mark the rule words of a card's text, each as written", () => {
    expect(marked("+4 to the line. A spin and a Hands. Gain 4 Block.")).toEqual(["line", "spin", "hands", "block"]);
    expect(marked("Gain 7 Block for each Ultimate you land.")).toEqual(["block", "ultimate", "land"]);
    expect(marked("The gods ask an Ultimate or a Hat Trick.")).toEqual(["ultimate", "hat-trick"]);
  });

  // Regression (T7 r5, unit words): a place's or a person's words are no term's. The act's place "No Man's Land" marked
  // "Land" as the landing, and "Scuff asleep against her bag" marked "asleep" as a blessing's sleep.
  it("leave a name's words and a word in another sense unmarked", () => {
    expect(marked("Act Two: No Man's Land")).not.toContain("land");
    expect(marked("The gatehouse at night, Scuff asleep against her bag.")).toEqual([]);
    expect(marked("Kick Turn")).toEqual([]);
    expect(marked("Pressure Flip")).toEqual([]);
    expect(marked("The Catch's Bailiff walks in for this fight.")).toEqual([]);
  });

  it("say the same meaning by every word a term is written as", () => {
    const m = termsOf(game);
    expect(m["ride"]).toBe(m["riding"]);
    expect(m["landing"]).toBe(m["land"]);
    expect(m["Grip"]).toBe(byId(terms, "grip").short);
  });
});
