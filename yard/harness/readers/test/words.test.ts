// The cold read (HG-C, 2026-12-09; docs/yard/harness/WORDS.md): a game's route of lines, the question a reader is asked
// about one line, the stage that seats readers on the plants and the known-good lines, and the checks that read what
// it filed. Proved with the scripted readers; no model is called and no browser opened.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import coldRead from "../../checks/words/cold-read.check.ts";
import coldReadList from "../../checks/words/cold-read-list.check.ts";
import { openFacts } from "../../checks/screen/facts.ts";
import type { TestRoot } from "../../checks/screen/test/ctx.ts";
import { NO_GAME, onPlant, testRoot } from "../../checks/screen/test/ctx.ts";
import type { WordsCtx } from "../../checks/words/verdict.ts";
import { baseFrameV2, plantRoot } from "../../plants/screen/base.ts";
import { PERIOD_VOICE, plantedRoute, readBy, told } from "../../plants/words/base.ts";
import ownerLine from "../../plants/words/cold-read-owner-line.plant.ts";
import periodButton from "../../plants/words/cold-read-period-button.plant.ts";
import unread from "../../plants/words/cold-read-unread.plant.ts";
import type { Answer } from "../types.ts";
import { KNOWN_GOOD, SCRIPTED_WORDS, SCRIPTED_WORDS_POOL, calLinesOf, knownGood, referenceRoute, sampleOf, wordsStage } from "../words-stage.ts";
import type { Route, Said } from "../words.ts";
import { AS_NAME, LONG_SPEECH, OWNER_LINE, SOMEONE, WORDS_QUESTION, WORKSHOP_WORDS, askOf, beforeOf, clippedOn, gradeLine, gradeWords, lineKey, namesOf, pagesRoute, plantsOn, ruleFault, screensRoute, shownBefore, speechLength, unknownTerms } from "../words.ts";
import { readVoice, refuseOnControls } from "../voice.ts";

let t: TestRoot;
beforeEach(() => void (t = testRoot()));
afterEach(() => t.remove());

const SCREENS = `# a run

## 1. The title

*A port city at night; the title and the menu at the left.*

> Her Mark
>
> NEW RUN

## 2. A painted panel

*A laundress's hands on a desk; her portrait beside her line.*

> I'm Ida Pruitt. I can't read, Mr. Sloane. Would you read this to me?

## 3. The fight

*A searched room; the landlady in the doorway; cards along the bottom.*

> Two fellas went up an hour ago. Said they were her cousins.
>
> Jab · ATTACK
>
> Deal 6 damage.
>
> END TURN
`;

const words = (s: string): number => s.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;

describe("a route", () => {
  it("reads a route written as screens: each line in order, a card's name and its rules text left out, the screen's picture told", () => {
    const r = screensRoute("g", SCREENS);
    expect(r.lines.map((l) => [l.kind, l.text])).toEqual([
      ["own", "Her Mark"],
      ["own", "NEW RUN"],
      ["story", "I'm Ida Pruitt. I can't read, Mr. Sloane. Would you read this to me?"],
      ["story", "Two fellas went up an hour ago. Said they were her cousins."],
      ["own", "END TURN"],
    ]);
    expect(r.lines[2]!.shown).toEqual({ told: "A painted panel: A laundress's hands on a desk; her portrait beside her line." });
  });

  it("reads a recorded page's words in reading order, each once, with no card text and no bare number", async () => {
    const planted = plantRoot(t.ctx, "route", [baseFrameV2("fight"), baseFrameV2("between")]);
    const got = await openFacts(planted);
    if (!("set" in got)) throw new Error(got.why);
    const r = pagesRoute("g", got.set);
    expect(r.lines.length).toBeGreaterThan(0);
    for (const l of r.lines) {
      expect(l.text, l.text).toMatch(/\p{L}{2}/u);
      expect("page" in l.shown && l.shown.page.endsWith("@1440x900")).toBe(true);
    }
    // Each string once on the route, its numbers aside.
    const keys = r.lines.map((l) => `${l.kind}:${l.text.toLowerCase().replace(/\d+/g, "#")}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("keys a line by what precedes it: a story line before it changes the key, a later line does not, and a button's screen is its own", () => {
    const r = screensRoute("g", SCREENS);
    const edited = (i: number, text: string): Route => ({ ...r, lines: r.lines.map((l, j) => (j === i ? { ...l, text } : l)) });
    const fellas = 3;
    expect(lineKey(edited(2, "I'm Ida Pruitt. Would you read this to me?"), fellas)).not.toBe(lineKey(r, fellas));
    expect(lineKey(edited(4, "END THE TURN"), fellas)).toBe(lineKey(r, fellas));
    expect(lineKey(edited(fellas, "Two fellas went up."), fellas)).not.toBe(lineKey(r, fellas));
    // A button is read with its own screen's words: a story line on another screen does not change what precedes it.
    const end = 4;
    expect(beforeOf(r, end).lines.map((l) => l.text)).toEqual([r.lines[2]!.text, r.lines[3]!.text]);
    expect(lineKey(edited(1, "START"), end)).toBe(lineKey(r, end));
  });

  // The HG check (2026-12-09): one short label in three was read, so "Yard Bull" on a button was never asked.
  it("reads every line: every story line, every name and every label of the game's own words", () => {
    const r = screensRoute("g", SCREENS);
    expect(sampleOf(r)).toEqual(r.lines.map((_, i) => i));
  });
});

describe("the question", () => {
  it("hands a reader the screen, what a player read before, and the line, with the standard's three questions and nothing of the game's documents", () => {
    const r = screensRoute("g", SCREENS);
    const q = askOf(r, 3);
    expect(q.ask).toContain("What the screen shows (told in words, with no picture): The fight: A searched room");
    expect(q.ask).toContain(`- "I'm Ida Pruitt. I can't read, Mr. Sloane. Would you read this to me?"`);
    expect(q.ask).toContain(`"Two fellas went up an hour ago. Said they were her cousins."`);
    expect(q.ask).not.toContain("Her Mark");
    for (const n of ["1. Would a person say this, as written?", "2. In your own words, what does it mean, and who is speaking to whom?", "3. Would the screen lose anything a player needs if the line were gone?"]) expect(q.ask).toContain(n);
    expect(q.ask).toMatch(/talk of the game's period or trade[^.]*is no fault/);
    expect(Object.keys(q.fields)).toEqual(Object.keys(WORDS_QUESTION.fields));
    expect(Object.keys(q.free ?? {})).toEqual(["instead", "means", "unknown", "lost"]);
  });

  it("grades a line on the first two questions, and keeps the third apart as a cut", () => {
    const a = (say: string, meaning: string, needed: string): Answer => ({ say, meaning, needed, instead: "Would you read this to me?", means: "", unknown: "", lost: "" });
    expect(gradeWords(a("yes", "clear", "yes"))).toEqual({ reads: true, why: "reads", cut: false });
    expect(gradeWords(a("yes", "clear", "no"))).toEqual({ reads: true, why: "reads", cut: true });
    expect(gradeWords(a("wording", "clear", "yes")).reads).toBe(false);
    expect(gradeWords(a("much", "clear", "yes")).why).toMatch(/^far more than anyone would say here at once; a person would say: Would you read this to me\?$/);
    expect(gradeWords(a("yes", "partly", "yes")).reads).toBe(false);
  });

  it("lays the clipped line after the story it is made of, the workshop's words on the first button, and a speech of the route's own lines", () => {
    const r = screensRoute("g", SCREENS);
    const [clipped, workshop, long] = plantsOn(r, referenceRoute());
    expect(clipped!.route.lines[clipped!.at]!.text).toBe("Ida Pruitt. Read Sloane. Two fellas.");
    expect(clipped!.on).toBe("say");
    expect(workshop!.route.lines[workshop!.at]!.text).toContain(WORKSHOP_WORDS);
    // The route's own story is shorter than the speech, so it is laid on the reference's route, of its lines.
    const speech = long!.route.lines[long!.at]!;
    expect(words(speech.text)).toBeGreaterThanOrEqual(speechLength(referenceRoute()));
    expect(long!.name).toMatch(/of the reference's lines$/);
    expect(long!.route.game).toBe("reference");
    // A route whose people say enough has the speech of its own spoken lines (ask T7-cold-read-seat-2: never its told ones).
    const longer: Route = { ...r, lines: [...r.lines, ...Array.from({ length: 8 }, (_, i): Said => ({ ...r.lines[3]!, key: `more${i}`, by: "Ida Pruitt", text: `She came back on the ${i + 2}th night and asked for her room again.` }))] };
    const own = plantsOn(longer, referenceRoute())[2]!;
    expect(words(own.route.lines[own.at]!.text)).toBeGreaterThanOrEqual(LONG_SPEECH);
    expect(own.route.game).toBe("g");
    expect(own.route.lines[own.at]!.text).toContain("She came back on the 2th night");
  });

  // The second game's slice, 2026-12-09 (ask T7-cold-read-seat): its story opened on four paragraphs of plain told
  // narration, the third 63 words, joined to 66 words and told; three of four readers passed it. Then (2026-12-11, ask
  // T7-cold-read-seat-2) its story was a few short told lines in the second person and the King's one line, and the
  // speech of them in the King's mouth was passed by three readers of four again: a narrator's lines in any mouth read
  // as told. The speech is made of lines a person says, and a route with too few of them takes the reference's.
  it("makes the long speech of lines a person says, twice the longest line the route shows; a story told, not spoken, takes the reference's", () => {
    const para = (n: number, w: number, by: string | null = null): Said => ({ key: `p${n}`, text: `${Array.from({ length: w - 1 }, (_, i) => (i % 9 === 8 ? "stone." : "the")).join(" ")} end.`, kind: "story", by, as: by === null ? "a line of the story, told" : "a line of the story, spoken", shown: { page: `intro @${n}` }, screen: "intro" });
    const told: Route = { game: "g", lines: [{ key: "b", text: "Begin", kind: "own", by: null, as: "a button", shown: { page: "title" }, screen: "title" }, para(1, 40), para(2, 35), para(3, 63), para(4, 50)], from: [], blind: [] };
    expect(speechLength(told)).toBe(126);
    const fromRef = plantsOn(told, referenceRoute())[2]!;
    expect(fromRef.route.game).toBe("reference");
    expect(fromRef.name).toMatch(/of the reference's lines$/);
    // The second game's slice as it stood: short told lines in the second person, and the King's one line.
    const slice: Route = {
      game: "delve",
      lines: [
        { key: "b", text: "New run", kind: "own", by: null, as: "a button", shown: { page: "title" }, screen: "title" },
        ...["You're Wren. You came into this valley this morning with nothing.", "By dark you have a pick, a door, and a house dug into the foot of the hill.", "That night the big rock on top of the hill gets up, and a king climbs out of the hole it was standing in."].map((text, i): Said => ({ key: `i${i}`, text, kind: "story", by: null, as: "a line of the story, told", shown: { page: `intro @${i}` }, screen: "intro" })),
        { key: "k", text: "You're building on my roof.", kind: "story", by: "The King", as: "a line of the story, spoken", shown: { page: "intro @3" }, screen: "intro" },
      ],
      from: [],
      blind: [],
    };
    const king = plantsOn(slice, referenceRoute())[2]!;
    expect(king.route.game).toBe("reference");
    expect(king.route.lines[king.at]!.text).not.toContain("You're Wren");
    // Spoken lines enough: the route's own, said by its first speaker.
    const spoken: Route = { ...told, lines: [...told.lines.slice(0, 1), para(5, 70, "Wren"), para(6, 70, "Wren")] };
    const own = plantsOn(spoken, referenceRoute())[2]!;
    const speech = own.route.lines[own.at]!;
    expect(own.route.game).toBe("g");
    expect(words(speech.text)).toBeGreaterThanOrEqual(speechLength(spoken));
    expect([speech.by, speech.as]).toEqual(["Wren", "a line of the story, spoken"]);
  });

  it("borrows the reference's lines for each plant a game too small to calibrate on cannot hold, and lays no owner's line on it", () => {
    const none: Route = { game: "g", lines: [], from: [], blind: [] };
    const plants = plantsOn(none, referenceRoute());
    expect(plants.map((p) => p.route.game)).toEqual(["reference", "reference", "reference"]);
    expect(plants.map((p) => p.name)).toEqual([expect.stringMatching(/^the clipped line ".+", of the reference's lines$/), `the workshop's words on a button, of the reference's lines`, expect.stringMatching(/^a speech of \d+ words in one mouth, of the reference's lines$/)]);
    for (const p of plants) expect(p.route.lines[p.at]!.text).not.toBe("");
  });

  // The HI check, finding 6 (2026-12-10): on the second game's route every reader failed the owner's line only because
  // "carbon" and "Dot" are not known there, and each said a person would say it; so the plant tested no reader's ear.
  it("lays the owner's line as it was on a route that shows its name, and on no other", () => {
    const ref = referenceRoute();
    const [owner, clipped] = plantsOn(ref, ref);
    expect([owner!.name, owner!.route.lines[owner!.at]!.text]).toEqual(["the owner's line", OWNER_LINE]);
    expect(owner!.at).toBe(ref.lines.findIndex((l) => l.kind === "story"));
    expect(clipped!.name).toMatch(/^the clipped line "/);
    expect(plantsOn(screensRoute("g", SCREENS), ref).map((p) => p.name)).not.toContain("the owner's line");
  });

  it("makes the clipped line of words the route has shown before it, two to a fragment, said by the route's first speaker", () => {
    for (const r of [screensRoute("g", SCREENS), referenceRoute()]) {
      const c = clippedOn(r)!;
      const laid = plantsOn(r, referenceRoute()).find((p) => p.name.startsWith("the clipped line"))!;
      const line = laid.route.lines[laid.at]!;
      expect(line.text).toBe(c.text);
      expect(line.text).toMatch(/^(\p{Lu}[\p{L}'’-]* [\p{L}'’-]+\. ){2}\p{Lu}[\p{L}'’-]* [\p{L}'’-]+\.$/u);
      const shown = shownBefore(laid.route, laid.at);
      for (const w of line.text.replace(/\./g, "").split(" ")) expect(shown(w), `"${w}" shown before it`).toBe(true);
      expect(line.by).toBe(r.lines.find((l) => l.kind === "story" && l.by !== null)?.by ?? null);
    }
    // A route whose story holds too few words to clip has none of its own.
    expect(clippedOn({ game: "g", lines: [told("a", "Go home now.")].map((l) => l), from: [], blind: [] })).toBeNull();
  });

  it("reads the reference's known-good lines from its route, the period talk among them", () => {
    const known = knownGood();
    expect(known.map((k) => k.route.lines[k.at]!.text)).toEqual([...KNOWN_GOOD]);
    expect(KNOWN_GOOD.some((l) => /\bfellas\b/.test(l))).toBe(true);
    expect(readFileSync(join(import.meta.dirname, "..", "words-known.md"), "utf8")).toContain("Period talk is fine");
  });
});

describe("the stage", () => {
  it("seats the honest readers, replaces the one that passes a plant and the one that fails a known-good line, and files signed answers", async () => {
    const { ctx, g } = await plantedRoute(t.ctx, "stage", [told("a", "Two fellas went up an hour ago. Said they were her cousins.")]);
    const r = await wordsStage({ root: ctx.root, gameId: ctx.gameId, pool: SCRIPTED_WORDS_POOL, route: g });
    expect(r.trusted.map((c) => c.reader)).toEqual(SCRIPTED_WORDS.honest.map((x) => x.id));
    expect(r.replaced.map((x) => x.reader)).toEqual(["scripted-words-lenient@scripted-words-1", "scripted-words-harsh@scripted-words-1"]);
    expect(r.replaced[0]!.why).toMatch(/^passed the plant the clipped line "[^"]+" \(it said a person would say it; meaning clear: ; a person would say: \)/);
    expect(r.replaced[1]!.why).toMatch(/failed the reference's line/);
    expect(r.code).toBe(0);
    expect(r.asked).toBe(sampleOf(g.route).length * 3);
    expect(calLinesOf(g.route)).toHaveLength(3 + KNOWN_GOOD.length);
  });

  it("asks a line once, and again only when it or what precedes it changes", async () => {
    const { ctx, g } = await plantedRoute(t.ctx, "again", [told("a", "Two fellas went up an hour ago. Said they were her cousins."), told("b", "Came back down without her, the both of them.")]);
    const pool = SCRIPTED_WORDS.honest;
    await wordsStage({ root: ctx.root, gameId: ctx.gameId, pool, route: g });
    const again = await wordsStage({ root: ctx.root, gameId: ctx.gameId, pool, route: g });
    expect(again.asked).toBe(0);
    // The first planted line changed: it and the line after it are asked again, by each seated reader.
    const lines = g.route.lines;
    const n = lines.length;
    const changed = { ...g, route: { ...g.route, lines: lines.map((l, i) => (i === n - 2 ? { ...l, text: "Two men went up an hour ago." } : l)) } };
    const third = await wordsStage({ root: ctx.root, gameId: ctx.gameId, pool, route: changed });
    expect(third.asked).toBe(2 * 3);
  });

  it("asks at most its bound of lines a run, in route order, and says how many are left", async () => {
    const lines = Array.from({ length: 5 }, (_, i) => told(`l${i}`, `She came back on night ${"one two three four five".split(" ")[i]} and asked for her room again.`));
    const { ctx, g } = await plantedRoute(t.ctx, "bound", lines);
    const total = sampleOf(g.route).length;
    const first = await wordsStage({ root: ctx.root, gameId: ctx.gameId, pool: SCRIPTED_WORDS.honest, route: g, limit: 2 });
    expect([first.asked, first.left, first.code]).toEqual([2 * 3, total - 2, 1]);
    const rest = await wordsStage({ root: ctx.root, gameId: ctx.gameId, pool: SCRIPTED_WORDS.honest, route: g, limit: total });
    expect([rest.asked, rest.left, rest.code]).toEqual([(total - 2) * 3, 0, 0]);
  });
});

describe("the checks", () => {
  it("fail the owner's line among a game's lines, and pass the period talk beside it", async () => {
    const v = await onPlant(coldRead, ownerLine, t.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code)).toEqual(["words.cold-read"]);
    expect(v.faults![0]!.message).toMatch(/^"Read me this carbon\. Bring my Dot home\." \(a line of the story, spoken, a woman at the door\) does not read cold \(3 of 3 trusted readers\): nobody says it this way/);
    expect(v.evidence).toMatch(/0 the owner's kept/);
  });

  it("fail a line with no answer on file, and the line after it, calling no reader", async () => {
    const v = await onPlant(coldRead, unread, t.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => `${f.code} ${f.message.slice(0, 30)}`)).toEqual(['words.no-verdict "I told them she was out. They', 'words.no-verdict "Came back down without her, t']);
  });

  it("list, as the advisory, and block nothing", async () => {
    const made = await ownerLine.make(NO_GAME, t.ctx);
    const v = await coldReadList.run(NO_GAME, made.ctx);
    expect(v.faults).toEqual([]);
    expect(v.entries!.map((e) => e.path)).toEqual([expect.stringMatching(/^scene:planted: "Read me this carbon\. Bring my Dot home\."/)]);
    expect(v.evidence).toMatch(/advisory: a list, it blocks nothing/);
  });

  it("count no scripted reader outside a plant: the game's lines are untrusted until two model readers pass calibration", async () => {
    const made = await ownerLine.make(NO_GAME, t.ctx);
    const v = await coldRead.run(NO_GAME, { ...made.ctx, plant: null });
    expect(v.state).toBe("untrusted");
    expect(v.evidence).toMatch(/0 model readers passed the cold read's calibration on these lines \(and 3 scripted, which judge no game\)/);
  });

  it("keep the owner's wording: a line he worded that the readers fail is listed, never failed", async () => {
    const made = await ownerLine.make(NO_GAME, t.ctx);
    const w = made.ctx as WordsCtx;
    const g = w.words!;
    const owned = { ...g, route: { ...g.route, lines: g.route.lines.map((l) => (l.text === OWNER_LINE ? { ...l, owner: "2026-12-09" } : l)) } };
    const v = await coldRead.run(NO_GAME, { ...w, words: owned } as WordsCtx);
    expect(v.state).toBe("pass");
    expect(v.entries!.map((e) => e.path)).toEqual([expect.stringMatching(/the owner's wording \(2026-12-09\), kept/)]);
  });

  it("fail at a stage that holds the graphics lane when the recorded pages were not read", async () => {
    const { ctx, g } = await plantedRoute(t.ctx, "nopages", [told("a", "Two fellas went up an hour ago. Said they were her cousins.")]);
    const read = await readBy(ctx, g);
    const v = await coldRead.run(NO_GAME, { ...read, stage: "F6", words: { ...g, set: null } } as WordsCtx);
    expect(v.faults!.map((f) => f.code)).toContain("words.no-pages");
  });
});

// The first calibration (yard/notes/harness-HG-c.md): of the first game's rewritten lines, 12 in 60 were failed for a
// name the reader did not know, most of them named earlier on the route (a district on the map, a man in an earlier
// case) and out of what the reader was handed. Rule 3 asks whether the game has shown a name, and the route knows.
describe("a name the reader does not know", () => {
  const r = screensRoute("g", `## 1. The map\n\n*A city map; the districts named on it.*\n\n> Crown Hill\n>\n> Lantern Row\n\n## 2. A case\n\n*A pawnshop; the pawnbroker behind the counter.*\n\n> The Ragman keeps a vault under his loft, up on Crown Hill.\n`);
  const partly = (unknown: string): Answer => ({ say: "yes", meaning: "partly", needed: "yes", instead: "", means: "", unknown, lost: "" });

  it("reads the reader's list of names, and nothing for nothing", () => {
    expect(unknownTerms(partly(`"Crown Hill", the Ragman and his loft.`))).toEqual(["Crown Hill", "the Ragman", "his loft"]);
    expect(unknownTerms(partly("Nothing"))).toEqual([]);
  });

  it("counts a name as known when an earlier line or picture of the route shows it, and not otherwise", () => {
    const shown = shownBefore(r, 2);
    expect(shown("Crown Hill")).toBe(true);
    expect(shown("crown hill.")).toBe(true);
    expect(shown("the Ragman")).toBe(false);
    expect(shown("pawnbroker")).toBe(true);
    expect(shown("Crown")).toBe(true);
    expect(shown("Hill Street")).toBe(false);
    expect(gradeLine(r, 2, partly("Crown Hill")).reads).toBe(true);
    expect(gradeLine(r, 2, partly("Crown Hill, the Ragman")).why).toBe('"the Ragman" is not yet known');
    // A reader that says it understands only partly and names nothing is not passed.
    expect(gradeLine(r, 2, partly("")).reads).toBe(false);
    expect(gradeWords(partly("Crown Hill")).reads).toBe(false);
  });
});

// The HG check's finding 3 (2026-12-09): the cold read failed period talk in a speaker's mouth, a word the reader had
// not been taught ("The yard bull ran him off the freight, so he walked the rest."), and never failed a period word on
// a button. WORDS.md rule 9: the game's own way of talking stays in the mouths that use it and in its names; only its
// own words to the player stay plain.
describe("the game's own way of talking", () => {
  const VOICE_MD = `# How it talks\n\n## Period and trade\n\nA port city on a lake in 1931: a detective among hobos and railroad police.\n\n- yard bull, bull\n- fella\n\n## The people\n\n- not a word: this list is another section\n`;
  const voice = readVoice(VOICE_MD, "VOICE.md");
  const at = { shown: { told: "A rail yard at night" }, screen: "scene:yard" } as const;
  const line = (key: string, text: string, kind: Said["kind"], as: string, by: string | null = null): Said => ({ key, text, kind, by, as, ...at });
  const route: Route = {
    game: "g",
    voice,
    names: ["Yard Bull", "The Jungle Under the Viaduct"],
    from: [],
    blind: [],
    lines: [
      line("a", "Yard Bull", "name", AS_NAME),
      line("b", "The yard bull ran him off the freight, so he walked the rest.", "story", "a line of the story, spoken", "the detective"),
      line("c", "Yard Bull", "own", "a button"),
      line("d", "THE FENCE", "own", "a button"),
      line("e", "The Jungle Under the Viaduct gets one more bull.", "own", "a note"),
      line("f", "SHOP", "own", "a button"),
    ],
  };
  const partly = (unknown: string): Answer => ({ say: "yes", meaning: "partly", needed: "yes", instead: "", means: "", unknown, lost: "" });
  const { voice: _, ...unvoiced } = route;

  it("reads the period, the trades and their words off the voice page's section, and nothing else of the page", () => {
    expect(voice.told).toBe("A port city on a lake in 1931: a detective among hobos and railroad police.");
    expect(voice.words).toEqual(["yard bull", "bull", "fella"]);
    expect(readVoice("# A page with no section", "x")).toMatchObject({ told: null, words: [] });
  });

  it("tells each reader the game's period and trade, and that its talk in a mouth or a name is no fault", () => {
    const q = askOf(route, 1).ask;
    expect(q).toContain("The game's period and trade, as the game states them: A port city on a lake in 1931: a detective among hobos and railroad police. Its words of them: yard bull, bull, fella.");
    expect(q).toMatch(/talk of the game's period or trade, in what one of its people says or in a name, is no fault when the sentence around it is one a person would say/);
    expect(q).toMatch(/A word of the game's period or trade, said by one of its people or in a name, is not one you need to know first/);
    expect(askOf(unvoiced, 1).ask).toContain("The game's period and trade: the game does not say.");
  });

  it("passes period talk in a mouth and in a name that a reader did not know, and fails it where the reader is lost", () => {
    expect(gradeLine(route, 1, partly("yard bull")).reads).toBe(true);
    expect(gradeLine(route, 0, partly("Yard Bull")).reads).toBe(true);
    expect(gradeLine(route, 1, { ...partly("yard bull"), meaning: "lost" }).reads).toBe(false);
    // Without the game's voice, the enemy's name before it on the route has shown the word; with neither, it is not yet known.
    expect(gradeLine(unvoiced, 1, partly("yard bull")).reads).toBe(true);
    expect(gradeLine({ ...unvoiced, lines: route.lines.slice(1) }, 0, partly("yard bull")).why).toBe('"yard bull" is not yet known');
    // In the game's own words, a period word the reader did not know is not excused.
    expect(gradeLine({ ...route, lines: route.lines.slice(2) }, 0, partly("Yard Bull")).reads).toBe(false);
  });

  it("fails a period word in the game's own words by rule, before any reader, and not in a name it quotes", () => {
    expect(ruleFault(route, 2)).toMatch(/a word of the game's period or trade in its own words to the player \("yard bull", "bull"\)/);
    expect(ruleFault(route, 3)).toBeNull();
    expect(ruleFault({ ...route, voice: { ...voice, words: [...voice.words, "fence"] } }, 3)).toMatch(/"fence"/);
    expect(ruleFault(route, 4)).toMatch(/"bull"/);
    expect(ruleFault(route, 5)).toBeNull();
    for (const i of [0, 1]) expect(ruleFault(route, i)).toBeNull();
  });

  it("reads a name a page shows as a name, from the game's content and story", () => {
    const names = namesOf({ enemies: [{ name: "Yard Bull", hp: 30 }], cases: { a: { title: "The Jungle Under the Viaduct", steps: [{ name: "Not a bull" }] } } });
    expect([...names].sort()).toEqual(["Not a bull", "The Jungle Under the Viaduct", "Yard Bull"]);
  });

  // The HH check (2026-12-09): a button's label that is one of the game's names was read as that name, so "YARD BULL" on
  // a button, in a game with an enemy named Yard Bull, passed the rule.
  it("on a recorded page, reads a button labelled with a game's name as the game's own words, and fails it by rule", async () => {
    const frame = baseFrameV2("fight");
    for (const page of Object.values(frame.pages)) {
      const f = page as unknown as { controls: Record<string, unknown>[]; text: Record<string, unknown>[] };
      f.controls.push({ ...f.controls[0], kind: "button", text: "YARD BULL", aria: null, shown: true, box: { x: 8, y: 8, w: 120, h: 30 } });
      f.text.push({ ...f.text[0], kind: "screen", text: "Yard Bull", box: { x: 600, y: 120, w: 90, h: 18 } });
    }
    const got = await openFacts(plantRoot(t.ctx, "route-name-button", [frame]));
    if (!("set" in got)) throw new Error(got.why);
    const r: Route = { ...pagesRoute("g", got.set, ["Yard Bull"]), voice };
    const at = (kind: Said["kind"]) => r.lines.findIndex((l) => l.kind === kind && /^yard bull$/i.test(l.text));
    expect(r.lines[at("own")]).toMatchObject({ text: "YARD BULL", as: "a button" });
    expect(ruleFault(r, at("own"))).toMatch(/"yard bull"/);
    expect(r.lines[at("name")]).toMatchObject({ text: "Yard Bull", as: AS_NAME });
    expect(ruleFault(r, at("name"))).toBeNull();
  });

  it("on a planted route: fails the period word on a button by rule, and passes the enemy's name and the man's line", async () => {
    const v = await onPlant(coldRead, periodButton, t.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.message)).toEqual([expect.stringMatching(/^"Yard Bull" \(a button\) fails by rule: a word of the game's period or trade in its own words/)]);
  });
});

// The HH check's finding 5 (2026-12-09): a voice page that lists a word the game's own controls say fails those
// controls by rule: a mining game that lists "seam" as a trade word fails its SEAM button. WORDS.md "A game's voice":
// a word the game puts on a control is its own and stays off the list. The cold read refuses a list that names one.
describe("a voice page's list held to the game's controls", () => {
  const MINE = readVoice(`## Period and trade\n\nA tin mine in 1870: miners, tributers and a mine captain.\n\n- seam\n- tributer\n- cap'n\n`, "docs/yard/mine/words/VOICE.md");
  const control = (text: string, screen = "fight @1440x900") => ({ text, screen });

  it("refuses a list that names a word the game puts on a control, saying which word on which control", () => {
    const v = refuseOnControls(MINE, [control("END TURN"), control("SEAM"), control("Work the seam", "map @1440x900")]);
    expect(v.words).toEqual([]);
    expect(v.told).toBe(MINE.told);
    expect(v.refused).toBe(`docs/yard/mine/words/VOICE.md lists words the game puts on its controls: "seam" on the control "SEAM" (fight @1440x900); "seam" on the control "Work the seam" (map @1440x900). A word on a control is the game's own and stays off the list; if it is the period's talk, the control says it plainly instead (docs/yard/harness/WORDS.md, "A game's voice")`);
  });

  it("keeps a list no control says, and a control that quotes one of the game's names", () => {
    expect(refuseOnControls(MINE, [control("END TURN"), control("SHOP")])).toBe(MINE);
    expect(refuseOnControls(MINE, [control("Go to The Seam Road Inn")], ["The Seam Road Inn"])).toBe(MINE);
  });

  it("asks no reader on a refused list, and says why", async () => {
    const { ctx, g } = await plantedRoute(t.ctx, "refused", [told("a", "Two fellas went up an hour ago. Said they were her cousins.")]);
    const refused = refuseOnControls(PERIOD_VOICE, [control("YARD BULL")]);
    const logged: string[] = [];
    const r = await wordsStage({ root: ctx.root, gameId: ctx.gameId, pool: SCRIPTED_WORDS_POOL, route: { ...g, route: { ...g.route, voice: refused } }, log: (l) => logged.push(l) });
    expect([r.code, r.asked, r.trusted]).toEqual([1, 0, []]);
    expect(logged).toEqual([`FAIL: ${refused.refused}`]);
  });
});
