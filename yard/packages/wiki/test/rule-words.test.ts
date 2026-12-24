// The readings of a game's rules and of its wiki's terms: a word that reads like a rule and is no term (rule-words.ts), and
// a figure a term's page gives that nothing it rests on says (term-figures.ts). On the scaffold's pack and its terms.

import { describe, expect, it } from "vitest";
import { game as scaffoldGame } from "../../../harness/scaffold/content/index.ts";
import { terms as scaffoldTerms } from "../../../harness/scaffold/wiki/terms.ts";
import type { Game } from "../../core/src/index.ts";
import { goldText, statusTableOf, wordsOf } from "../../core/src/index.ts";
import type { GameTerms } from "../src/registry.ts";
import { definedWords, ruleWords } from "../src/rule-words.ts";
import { figureMisses, figuresIn } from "../src/term-figures.ts";

const game = scaffoldGame as Game;

describe("a word that reads like a rule", () => {
  it("is found where it is a count the rules name that no term covers", async () => {
    const terms = { ...scaffoldTerms, terms: scaffoldTerms.terms.filter((t) => t.id !== "drunk") };
    expect((await ruleWords(game, terms, "Stub")).words).toEqual([{ word: "Drunk", kind: "count", places: ["rules.drink.refuse", "rules.drink.drop"] }]);
    expect((await ruleWords(game, scaffoldTerms, "Stub")).words).toEqual([]);
  });

  it("reads the words a rule quotes or bolds, three words at most", () => {
    expect(definedWords('"Next" is the block just right of it; "To the right" is every block. **Work** fires. "Something stirs out in the dark."')).toEqual(["Next", "To the right", "Work"]);
  });

  it("finds a word capitalised inside a sentence, never a sentence's first word, a name or a term", async () => {
    // A status's note is player text: Bleeding's, written here.
    const said = (text: string): Game => ({ ...game, statuses: statusTableOf(game).map((d) => (d.id === "bleeding" ? { ...d, note: text } : d)) }) as Game;
    const words = async (text: string) => (await ruleWords(said(text), scaffoldTerms, "Stub")).words.filter((w) => w.kind === "capitalised").map((w) => w.word);
    // A name's plural and a foe's move are names ("Scaffold Strikes", the Dummy's "Swing").
    const probe = await words("Deal it twice. Then Play Scaffold Strikes with Block, a Swing and the Old Seam: Stub is the title.");
    expect(probe).toEqual(["Play", "Old Seam"]);
  });

  // The Delve's "the Fold", short for its card Raise the Fold, read as a rule word.
  it("takes the end of a name after its \"the\" as the name (the Fold of Raise the Fold)", async () => {
    const [id, card] = Object.entries(game.content.cards)[0]!;
    const named = { ...game, content: { ...game.content, cards: { ...game.content.cards, [id]: { ...card, name: "Raise the Fold" } } } } as Game;
    const said = statusTableOf(named).map((d) => (d.id === "bleeding" ? { ...d, note: "Each wall gains while the Fold stands, and a Fold lying flat rings nothing." } : d));
    const words = (await ruleWords({ ...named, statuses: said } as Game, scaffoldTerms, "Stub")).words.filter((w) => w.kind === "capitalised");
    expect(words.map((w) => w.word)).toEqual([]);
  });
});

describe("a figure on a term's page", () => {
  const withLine = (id: string, page: string, also: Partial<GameTerms["terms"][number]> = {}): GameTerms => ({ ...scaffoldTerms, terms: scaffoldTerms.terms.map((t) => (t.id === id ? { ...t, ...also, page: [...t.page, page] } : t)) });
  /** Why each term with a figure nothing says fails: no source of it says the figure, or the sentence rests on nothing. */
  const unsaid = async (terms: GameTerms): Promise<string[]> => (await figureMisses(game, terms, "Stub")).misses.map((m) => (m.sources === 0 ? "rests on nothing" : "no source says it"));

  it("is one its rules, notes or things say, all through the scaffold's own terms", async () => {
    expect(await figureMisses(game, scaffoldTerms, "Stub")).toMatchObject({ misses: [], unknown: [] });
  });

  it("is found where none of the term's sources says it", async () => {
    const { misses } = await figureMisses(game, withLine("drunk", "It drops by 2 as your turn starts."), "Stub");
    expect(misses.map((m) => [m.name, m.figures])).toEqual([["Drunk", ["2"]]]);
  });

  // A figure was held to every figure of every maker and reader, so the Beast's bar "3 health
  // for each bar short" (the rule says 2) passed on a reader's "3 more", and "a third softer" passed where the note says
  // "a quarter": a share in words was no figure.
  it("fails a typed figure a maker of the term says elsewhere, and a share in words the rule does not say", async () => {
    const masked = withLine("drunk", "It drops by 5 as your turn starts.", { makes: [{ kind: "card", id: "scaffold_guard" }] });
    expect(await unsaid(masked)).toEqual(["no source says it"]);
    expect(await unsaid(withLine("drunk", "It drops by half as your turn starts."))).toEqual(["no source says it"]);
    expect(await unsaid(withLine("drunk", "It drops by 1 as your turn starts."))).toEqual([]);
  });

  it("passes a figure the thing its sentence names says, and fails a figure in a sentence that rests on nothing", async () => {
    expect(await unsaid(withLine("block", "A Scaffold Guard gains 5 of it, 8 raised."))).toEqual([]);
    expect(await unsaid(withLine("block", "A hit takes 5 of it."))).toEqual(["rests on nothing"]);
  });

  it("holds the questions a term's page answers to the same sources as its lines", async () => {
    const asked = (a: string): GameTerms => ({ ...scaffoldTerms, questions: { "t:drunk": [{ id: "drunk-drop", q: "How fast does it wear off?", a }] } });
    expect(await unsaid(asked("It drops by 1 as your turn starts."))).toEqual([]);
    expect(await unsaid(asked("It drops by 2 as your turn starts."))).toEqual(["no source says it"]);
  });

  // The Beast's prize money says what a Hard fight and a boss pay, read from its `economy.gold`; no rule does.
  it("passes what a fight pays on the money's own term, read from the pack, and fails it on another's or typed wrong", async () => {
    const paid = (id: string, forms: readonly string[], line: string) => withLine(id, line, { forms });
    const { elite } = scaffoldGame.content.economy.gold;
    expect(await unsaid(paid("block", ["gold"], `A Hard fight pays ${goldText(elite)}.`))).toEqual([]);
    expect(await unsaid(paid("block", ["gold"], "A Hard fight pays 31."))).toEqual(["no source says it"]);
    expect(await unsaid(withLine("block", `A Hard fight pays ${goldText(elite)}.`))).toEqual(["rests on nothing"]);
  });

  // The Beast's Rest says how much a rest heals, and its Read how many cards it makes better.
  it("passes what a day off gives on that day off's own term, read from the pack's economy, and fails it on another's or typed wrong", async () => {
    const { restHeal, studyUpgrades } = scaffoldGame.content.economy;
    const rest = (id: string, line: string) => withLine(id, line, { forms: [wordsOf(scaffoldGame).dayOffName.rest] });
    expect(await unsaid(rest("block", `You heal ${restHeal / 100}% of your full health, or make ${studyUpgrades} cards better.`))).toEqual([]);
    expect(await unsaid(rest("block", "You heal 31% of your full health."))).toEqual(["no source says it"]);
    expect(await unsaid(withLine("block", `You heal ${restHeal / 100}% of your full health.`))).toEqual(["rests on nothing"]);
  });

  it("fails a rule, card, trophy or foe a term names that the game has none of", async () => {
    const typo: GameTerms = { ...scaffoldTerms, terms: scaffoldTerms.terms.map((t) => (t.id === "drunk" ? { ...t, rules: ["drink.drop", "drink.dorp"], makes: [{ kind: "card", id: "scaffold_gaurd" }] } : t)) };
    expect((await figureMisses(game, typo, "Stub")).unknown.map((u) => [u.name, u.what])).toEqual([["Drunk", "the rule drink.dorp"], ["Drunk", "the card scaffold_gaurd"]]);
  });

  it("reads figures in digits, in words and in shares", () => {
    expect(figuresIn("Deal 6 twice, then one more; 30% of 2.5. Gain 06. Once played, it is out.")).toEqual(["6", "2", "1", "30", "2.5"]);
    expect(figuresIn("Half again as much; a third less; a quarter softer; two thirds; three quarters.")).toEqual(["1/2", "1/3", "1/4", "2", "2/3", "3", "3/4"]);
  });
});
