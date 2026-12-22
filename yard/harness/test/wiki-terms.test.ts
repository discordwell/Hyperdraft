// The wiki's checks of a game's terms (the YARD kit's design 2.6; rows LN473, LN4001): each fails its plant and passes its
// twin on the fixture game, the scaffold's registry passes all four, and a game with no registry passes each with one
// plain finding. `wiki.term-makers` reads the engine itself here (the fixture's fights take well under a second).

import { beforeAll, describe, expect, it } from "vitest";
import { game as scaffoldGame } from "../scaffold/content/index.ts";
import { terms as scaffoldTerms } from "../scaffold/wiki/terms.ts";
import type { Ctx, Game } from "../checks/types.ts";
import type { GameTerms } from "../../packages/wiki/src/registry.ts";
import { makerLines, rolesOf } from "../../packages/wiki/src/roles.ts";
import { goldText, statusTableOf, wordsOf } from "../../packages/core/src/index.ts";
import { seedsOf } from "../../packages/sim/src/index.ts";
import termUnused from "../checks/wiki/term-unused.check.ts";
import ruleWord, { definedWords, ruleWords } from "../checks/wiki/rule-word.check.ts";
import termFigures, { figuresIn } from "../checks/wiki/term-figures.check.ts";
import termMakers, { makerFaults, wayFaults } from "../checks/wiki/term-makers.check.ts";
import type { MakersSeen } from "../checks/wiki/makers-probe.ts";
import type { TermsCtx } from "../checks/wiki/terms-read.ts";
import type { MadeBy } from "../../packages/wiki/src/roles.ts";
import side from "../plants/wiki/maker-side.plant.ts";
import way from "../plants/wiki/maker-way.plant.ts";
import line from "../plants/wiki/maker-line.plant.ts";
import { probeMakers } from "../checks/wiki/makers-probe.ts";
import unsaid from "../plants/wiki/term-unsaid.plant.ts";
import unkeyed from "../plants/wiki/rule-word-unkeyed.plant.ts";
import typed, { TYPED } from "../plants/wiki/figure-typed.plant.ts";
import unlisted, { withMaker } from "../plants/wiki/maker-unlisted.plant.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: "/nonexistent", stamp: STAMP, workers: 0, plant: null };
const game = scaffoldGame as Game;
const withTerms = (terms: GameTerms | null) => ({ ...ctx, terms, title: "Stub" });
const codes = (v: { readonly faults?: readonly { readonly code: string }[] }) => (v.faults ?? []).map((f) => f.code);
const CHECKS = [termUnused, ruleWord, termFigures, termMakers];

describe("the wiki's checks of a game's terms", () => {
  it("are gates of the wiki's stages that never hold one", () => {
    for (const c of CHECKS) expect({ id: c.id, cls: c.cls, holds: c.holds.stage, stages: c.stages }).toEqual({ id: c.id, cls: "gate", holds: false, stages: ["W1", "F5"] });
  });

  it("pass a game with no registry, each with one plain finding", async () => {
    for (const c of CHECKS) {
      const v = await c.run(game, withTerms(null));
      expect({ id: c.id, state: v.state, faults: codes(v) }).toEqual({ id: c.id, state: "pass", faults: ["wiki.no-registry"] });
    }
  });

  it("pass the fixture game on the scaffold's registry, read from its terms file", async () => {
    for (const c of CHECKS) {
      const v = await c.run(game, ctx);
      expect({ id: c.id, state: v.state, faults: codes(v) }).toEqual({ id: c.id, state: "pass", faults: [] });
    }
  });
});

describe("wiki.term-unused", () => {
  it("fails a term no player text says", async () => {
    const made = await unsaid.make(game, ctx);
    const v = await termUnused.run(made.game, made.ctx);
    expect(v.faults!.map((f) => `${f.code} ${f.path}`)).toEqual(["wiki.term-unused games/stub/wiki/terms.ts#overflow"]);
  });

  it("leaves alone a status row nothing makes or says, and holds a status the game writes as a term", async () => {
    const v = await termUnused.run(game, ctx);
    expect(v.evidence).toContain("left alone: Grit, Exposed, Shaken, Bleeding");
    const own = { ...scaffoldTerms, terms: [...scaffoldTerms.terms, { id: "bleeding", name: "Bleeding", kind: "status" as const, short: "It bleeds.", page: [], rules: [], makes: [], reads: [] }] };
    expect(codes(await termUnused.run(game, withTerms(own)))).toEqual(["wiki.term-unused"]);
  });
});

describe("wiki.rule-word", () => {
  it("fails a count the rules name that no term covers", async () => {
    const made = await unkeyed.make(game, ctx);
    const v = await ruleWord.run(made.game, made.ctx);
    expect(v.faults!.map((f) => f.message)).toEqual(['"Drunk" reads like a rule (the name of a count the screen shows) and is no term: it stands in rules.drink.refuse, rules.drink.drop']);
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

  // The verifier of 2026-12-19: the Delve's "the Fold", short for its card Raise the Fold, read as a rule word.
  it("takes the end of a name after its \"the\" as the name (the Fold of Raise the Fold)", async () => {
    const [id, card] = Object.entries(game.content.cards)[0]!;
    const named = { ...game, content: { ...game.content, cards: { ...game.content.cards, [id]: { ...card, name: "Raise the Fold" } } } } as Game;
    const said = statusTableOf(named).map((d) => (d.id === "bleeding" ? { ...d, note: "Each wall gains while the Fold stands, and a Fold lying flat rings nothing." } : d));
    const words = (await ruleWords({ ...named, statuses: said } as Game, scaffoldTerms, "Stub")).words.filter((w) => w.kind === "capitalised");
    expect(words.map((w) => w.word)).toEqual([]);
  });
});

describe("wiki.term-figures", () => {
  const withLine = (id: string, page: string, also: Partial<GameTerms["terms"][number]> = {}) => withTerms({ ...scaffoldTerms, terms: scaffoldTerms.terms.map((t) => (t.id === id ? { ...t, ...also, page: [...t.page, page] } : t)) });

  it("fails a figure none of the term's sources says", async () => {
    const made = await typed.make(game, ctx);
    const v = await termFigures.run(made.game, made.ctx);
    expect(v.faults!.map((f) => `${f.code}: ${f.message}`)).toEqual(["wiki.figure-unbacked: Drunk says 2, which none of the 2 rules, notes and things named it rests on says"]);
  });

  // The verifier of 2026-12-19: a figure was held to every figure of every maker and reader, so the Beast's bar "3 health
  // for each bar short" (the rule says 2) passed on a reader's "3 more", and "a third softer" passed where the note says
  // "a quarter": a share in words was no figure.
  it("fails a typed figure a maker of the term says elsewhere, and a share in words the rule does not say", async () => {
    expect(TYPED).toContain("2");
    const masked = withLine("drunk", "It drops by 5 as your turn starts.", { makes: [{ kind: "card", id: "scaffold_guard" }] });
    expect(codes(await termFigures.run(game, masked))).toEqual(["wiki.figure-unbacked"]);
    expect(codes(await termFigures.run(game, withLine("drunk", "It drops by half as your turn starts.")))).toEqual(["wiki.figure-unbacked"]);
    expect(codes(await termFigures.run(game, withLine("drunk", "It drops by 1 as your turn starts.")))).toEqual([]);
  });

  it("passes a figure the thing its sentence names says, and fails a figure in a sentence that rests on nothing", async () => {
    expect(codes(await termFigures.run(game, withLine("block", "A Scaffold Guard gains 5 of it, 8 raised.")))).toEqual([]);
    expect(codes(await termFigures.run(game, withLine("block", "A hit takes 5 of it.")))).toEqual(["wiki.figure-unheld"]);
  });

  it("holds the questions a term's page answers to the same sources as its lines", async () => {
    const asked = (a: string) => withTerms({ ...scaffoldTerms, questions: { "t:drunk": [{ id: "drunk-drop", q: "How fast does it wear off?", a }] } });
    expect(codes(await termFigures.run(game, asked("It drops by 1 as your turn starts.")))).toEqual([]);
    expect(codes(await termFigures.run(game, asked("It drops by 2 as your turn starts.")))).toEqual(["wiki.figure-unbacked"]);
  });

  // 2026-12-21: the Beast's prize money says what a Hard fight and a boss pay, read from its `economy.gold`; no rule does.
  it("passes what a fight pays on the money's own term, read from the pack, and fails it on another's or typed wrong", async () => {
    const paid = (id: string, forms: readonly string[], line: string) => withLine(id, line, { forms });
    const { elite } = scaffoldGame.content.economy.gold;
    expect(codes(await termFigures.run(game, paid("block", ["gold"], `A Hard fight pays ${goldText(elite)}.`)))).toEqual([]);
    expect(codes(await termFigures.run(game, paid("block", ["gold"], "A Hard fight pays 31.")))).toEqual(["wiki.figure-unbacked"]);
    expect(codes(await termFigures.run(game, withLine("block", `A Hard fight pays ${goldText(elite)}.`)))).toEqual(["wiki.figure-unheld"]);
  });

  // 2026-12-21: the Beast's Rest says how much a rest heals, and its Read how many cards it makes better.
  it("passes what a day off gives on that day off's own term, read from the pack's economy, and fails it on another's or typed wrong", async () => {
    const { restHeal, studyUpgrades } = scaffoldGame.content.economy;
    const rest = (id: string, line: string) => withLine(id, line, { forms: [wordsOf(scaffoldGame).dayOffName.rest] });
    expect(codes(await termFigures.run(game, rest("block", `You heal ${restHeal / 100}% of your full health, or make ${studyUpgrades} cards better.`)))).toEqual([]);
    expect(codes(await termFigures.run(game, rest("block", "You heal 31% of your full health.")))).toEqual(["wiki.figure-unbacked"]);
    expect(codes(await termFigures.run(game, withLine("block", `You heal ${restHeal / 100}% of your full health.`)))).toEqual(["wiki.figure-unheld"]);
  });

  it("fails a rule, card, trophy or foe a term names that the game has none of", async () => {
    const typo = withTerms({ ...scaffoldTerms, terms: scaffoldTerms.terms.map((t) => (t.id === "drunk" ? { ...t, rules: ["drink.drop", "drink.dorp"], makes: [{ kind: "card", id: "scaffold_gaurd" }] } : t)) });
    const v = await termFigures.run(game, typo);
    expect(v.faults!.map((f) => `${f.code}: ${f.message}`)).toEqual([
      "wiki.unknown-id: Drunk names the rule drink.dorp, which the game has none of: its page drops the link without a word",
      "wiki.unknown-id: Drunk names the card scaffold_gaurd, which the game has none of: its page drops the link without a word",
    ]);
  });

  it("reads figures in digits, in words and in shares", () => {
    expect(figuresIn("Deal 6 twice, then one more; 30% of 2.5. Gain 06. Once played, it is out.")).toEqual(["6", "2", "1", "30", "2.5"]);
    expect(figuresIn("Half again as much; a third less; a quarter softer; two thirds; three quarters.")).toEqual(["1/2", "1/3", "1/4", "2", "2/3", "3", "3/4"]);
  });
});

describe("wiki.term-makers", () => {
  let planted: Game;
  let seen: MakersSeen;
  beforeAll(async () => {
    planted = withMaker(game).game;
    seen = await probeMakers(planted, { seeds: seedsOf("dev", 2), most: 8, fights: 3, steps: 40, links: {} });
  });

  it("fails a card the engine sees make a status that its term does not list", async () => {
    const made = await unlisted.make(game, ctx);
    const v = await termMakers.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.message)).toEqual([expect.stringMatching(/^the card scaffold_strike makes Exposed in the engine's fights \(at tier 0, 1\)/)]);
  });

  it("passes the same game with the maker its data gives, and fails a listed maker no probe sees", () => {
    expect(seen.cards["scaffold_strike"]).toEqual({ exposed: [0, 1] });
    const roles = rolesOf(planted);
    const exposed = (makes: GameTerms["terms"][number]["makes"]) => [{ id: "exposed", name: "Exposed", kind: "status" as const, short: "Hits on it deal more.", page: [], rules: [], makes, reads: [] }];
    expect(roles.makes("exposed")).toEqual([{ kind: "card", id: "scaffold_strike" }]);
    expect(makerFaults(exposed(roles.makes("exposed")), seen, "f").faults).toEqual([]);
    const extra = makerFaults(exposed([...roles.makes("exposed"), { kind: "card", id: "scaffold_brace" }]), seen, "f").faults;
    expect(extra.map((f) => `${f.code}: ${f.message}`)).toEqual(["wiki.maker-unseen: Exposed's makes lists the card scaffold_brace, which no probe saw make it at any tier"]);
  });

  // The verifier of 2026-12-19, round 2: Loud Hammer, whose Guard comes as the Work ends and is gone as the next turn
  // starts, was never seen making Guard, the trophies' fights being read only after the whole step.
  it("sees a trophy make what it gives as the turn ends and is gone as the next starts", async () => {
    const shield = { id: "scaffold_shield", name: "Scaffold Shield", rarity: "common", passives: { triggers: [{ on: "turnEnd", when: null, effect: [{ op: "block", amount: 7 }] }], statics: [] } };
    const withShield = { ...game, content: { ...game.content, relics: { ...game.content.relics, [shield.id]: shield } } } as unknown as Game;
    const got = await probeMakers(withShield, { seeds: seedsOf("dev", 2), most: 4, fights: 3, steps: 40, links: {}, block: "block" });
    expect(got.trophies["scaffold_shield"]).toEqual(["block"]);
    expect(got.ways["trophy:scaffold_shield"]).toEqual({ block: ["you"] });
  });

  // The verifier of 2026-12-19, round 2: on both drafts every maker-unseen finding was a real maker whose moment the probe
  // never reaches (a wall a foe hits on its own turn), so the gate read "fail" on each game for nothing it could mend.
  it("takes a listed maker no probe sees as the reading's when the reading says why no probe reaches it, and fails a reason the engine belies", () => {
    const exposed = [{ id: "exposed", name: "Exposed", kind: "status" as const, short: "Hits on it deal more.", page: [], rules: [], makes: [{ kind: "card" as const, id: "scaffold_strike" }, { kind: "card" as const, id: "scaffold_brace" }], reads: [] }];
    const why = "it gives Exposed only on the foes' turn";
    const excused = makerFaults(exposed, seen, "f", [{ ref: { kind: "card", id: "scaffold_brace" }, term: "exposed", why }]);
    expect(excused.faults).toEqual([]);
    expect(excused.unreached).toEqual([`scaffold_brace for Exposed (${why})`]);
    const belied = makerFaults(exposed, seen, "f", [
      { ref: { kind: "card", id: "scaffold_brace" }, term: "exposed", why },
      { ref: { kind: "card", id: "scaffold_strike" }, term: "exposed", why },
      { ref: { kind: "card", id: "scaffold_guard" }, term: "exposed", why },
    ]);
    expect(belied.faults.map((f) => `${f.code}: ${f.message}`)).toEqual([
      "wiki.unseen-stale: the terms' reading says no probe reaches the card scaffold_strike making Exposed, and the engine's fights see it make it: take it off `unseen`",
      "wiki.unseen-stale: the terms' reading says no probe reaches the card scaffold_guard making Exposed, and Exposed's makes does not list it",
    ]);
  });

  it("fails a maker the terms' reading says gives a status to you, which the engine sees give it to foes", async () => {
    const made = await side.make(game, ctx);
    const v = await termMakers.run(made.game, made.ctx);
    expect(v.faults!.map((f) => `${f.code}: ${f.message}`)).toEqual(["wiki.maker-side: the card scaffold_strike gives foes Exposed in the engine's fights, and the terms' reading says it gives foes and you Exposed"]);
    expect(seen.ways["card:scaffold_strike"]?.["exposed"]).toEqual(expect.arrayContaining(["fresh", "more"]));
  });

  // The verifier of 2026-12-19: Run the Crack, which gives Cracks to foes holding none, was written as only adding to
  // Cracks a foe holds; a card that only passes one foe's Cracks on would be written as putting them on from nothing.
  it("fails a maker said only to add that gives a foe with none, and one said to put on from nothing that only passes on", () => {
    const t = { id: "cracks", name: "Cracks", kind: "status" as const, short: "s", page: [], rules: [], makes: [{ kind: "card" as const, id: "run" }], reads: [] };
    const by = (ways: MadeBy["ways"]) => () => [{ ref: { kind: "card" as const, id: "run" }, on: ["foes" as const], ways }];
    const saw = (got: MakersSeen["ways"][string][string]): MakersSeen => ({ ...seen, ways: { "card:run": { cracks: got } } });
    expect(wayFaults([t], by(["adds"]), saw(["passed", "more"]), "f").map((f) => f.code)).toEqual(["wiki.maker-way"]);
    expect(wayFaults([t], by(["puts"]), saw(["passed", "more"]), "f").map((f) => f.code)).toEqual(["wiki.maker-way"]);
    expect(wayFaults([t], by(["passes"]), saw(["passed", "more"]), "f")).toEqual([]);
    expect(wayFaults([t], by(["passes"]), saw(["fresh"]), "f").map((f) => f.code)).toEqual(["wiki.maker-way"]);
    expect(wayFaults([t], by(["puts"]), saw(["fresh", "more"]), "f")).toEqual([]);
    expect(wayFaults([t], by(["puts"]), saw(["you"]), "f").map((f) => f.message)).toEqual(["the card run gives you Cracks in the engine's fights, and the terms' reading says it gives foes Cracks"]);
  });

  // The verifier of 2026-12-19, round 2: a reading that says Feather and Plug (which only doubles a foe's Cracks) puts
  // Cracks on from nothing, or passes a foe's on, wrote "To give a foe Cracks, lay Feather and Plug" and raised nothing,
  // though the engine saw it only add to Cracks a foe held. Each way the reading says is one the engine sees.
  it("fails a way the reading says that the engine, seeing the maker give foes the status, never sees", () => {
    const t = { id: "cracks", name: "Cracks", kind: "status" as const, short: "s", page: [], rules: [], makes: [{ kind: "card" as const, id: "plug" }], reads: [] };
    const by = (ways: MadeBy["ways"]) => () => [{ ref: { kind: "card" as const, id: "plug" }, on: ["foes" as const], ways }];
    const saw = (got: MakersSeen["ways"][string][string]): MakersSeen => ({ ...seen, ways: { "card:plug": { cracks: got } } });
    expect(wayFaults([t], by(["puts"]), saw(["more"]), "f").map((f) => `${f.code}: ${f.message}`)).toEqual([
      "wiki.maker-way: the card plug only adds to the Cracks a foe holds in the engine's fights, and the terms' reading says it puts Cracks on from nothing",
    ]);
    expect(wayFaults([t], by(["passes"]), saw(["more"]), "f").map((f) => `${f.code}: ${f.message}`)).toEqual([
      "wiki.maker-way: the card plug never gives Cracks to a foe holding none while another foe holds some in the engine's fights, and the terms' reading says it passes a foe's Cracks on to other foes",
    ]);
    expect(wayFaults([t], by(["puts", "adds"]), saw(["fresh"]), "f").map((f) => `${f.code}: ${f.message}`)).toEqual([
      "wiki.maker-way: the card plug never adds to the Cracks a foe holds in the engine's fights, and the terms' reading says it adds to them",
    ]);
    expect(wayFaults([t], by(["adds"]), saw(["more"]), "f")).toEqual([]);
    expect(wayFaults([t], by(["passes", "adds"]), saw(["passed", "more"]), "f")).toEqual([]);
    expect(wayFaults([t], by(["puts", "adds"]), saw(["fresh", "passed", "more"]), "f")).toEqual([]);
  });

  // The verifier of 2026-12-19, round 2: round 1's wrong Rise line, written by hand on a page whose reading was right,
  // passed all four checks.
  it("fails a status's page line that says a maker gives it otherwise than the reading, or leaves a maker off its line", async () => {
    const made = await line.make(game, ctx);
    const v = await termMakers.run(made.game, made.ctx);
    expect(v.faults!.map((f) => `${f.code}: ${f.message}`)).toEqual([
      `wiki.maker-line: Exposed's page names the card scaffold_strike in "To gain Exposed", and the terms' reading says it gives foes Exposed (puts)`,
      "wiki.maker-line: the terms' reading says the card scaffold_strike gives foes Exposed (puts), and no line of Exposed's page that says so names it",
    ]);
    const twin = made.ctx as TermsCtx;
    const fixed = { ...twin, terms: { ...twin.terms!, terms: twin.terms!.terms.map((t) => (t.id === "exposed" ? { ...t, page: makerLines(t.name, rolesOf(made.game, twin.reading).made(t.id), (r) => `play ${made.game.content.cards[r.id as keyof typeof made.game.content.cards]!.name}`) } : t)) } };
    expect(fixed.terms.terms.find((t) => t.id === "exposed")!.page).toEqual(["To give a foe Exposed, play Scaffold Strike."]);
    expect((await termMakers.run(made.game, fixed)).faults).toEqual([]);
  });

  it("fails a maker the terms' reading says puts a status on from nothing, which the engine sees only add to a foe's", async () => {
    const made = await way.make(game, ctx);
    const v = await termMakers.run(made.game, made.ctx);
    expect(v.faults!.map((f) => `${f.code}: ${f.message}`)).toEqual(["wiki.maker-way: the card scaffold_strike only adds to the Exposed a foe holds in the engine's fights, and the terms' reading says it puts Exposed on from nothing"]);
  });
});
