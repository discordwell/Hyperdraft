// The story's names and its promises that a test can hold (T2's synthesis). Ids are the roles people and facts play,
// never their names, and no identifier in the bible carries the title or the hook, so changing either later is cheap
// (delve's LN12, the owner, 2026-12-08, kept as every game's rule). This reads the title from the manifest, so it names
// no title itself.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { RULES, fromBible, linesOf } from "../../../packages/lint/src/story/index.ts";
import { page, parties, story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";

const manifest = JSON.parse(readFileSync(new URL("../game.json", import.meta.url), "utf8")) as { readonly title: string; readonly hook?: string };
const ownerWords = JSON.parse(readFileSync(new URL("../bible/owner-words.json", import.meta.url), "utf8")) as readonly { readonly text: string; readonly said: string }[];
const screens = JSON.parse(readFileSync(new URL("../bible/screens.json", import.meta.url), "utf8")) as { readonly marks: readonly { readonly screen: string; readonly why?: string }[] };
const docs = new URL("../../../../docs/yard/only-skating/", import.meta.url);
const synthesis = readFileSync(new URL("story/synthesis.md", docs), "utf8");
const searched = JSON.parse(readFileSync(new URL("research/names/searched.json", docs), "utf8")) as { readonly searched: readonly { readonly name: string; readonly taken: string }[] };

const SMALL = new Set(["the", "a", "an", "of", "and", "in", "on", "to"]);

/** A name's words, lower case: `boss-1.harm` is boss, harm. */
const wordsOf = (key: string): readonly string[] =>
  key.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 0);

/** Every key the bible gives a thing: people, facts, scenes, groups, objects, parties, the page's stops. */
function bibleKeys(): readonly string[] {
  return [
    ...story.cast.map((p) => p.id),
    ...story.facts.map((f) => f.id),
    ...story.scenes.flatMap((s) => [s.key, ...(s.group === undefined ? [] : [s.group])]),
    ...story.objects.map((o) => o.id),
    ...story.pictures.map((p) => p.key),
    ...Object.keys(parties),
    ...Object.keys(page),
  ];
}

const allLines = story.scenes.flatMap((s) => linesOf(s).map((l) => ({ scene: s.key, by: l.by, text: l.text })));
const strings = story.strings ?? [];

describe("the story's names", () => {
  const title = wordsOf(manifest.title).filter((w) => !SMALL.has(w));
  const names = [...story.cast.map((p) => p.name), ...Object.values(parties).map((p) => p.name)].flatMap((n) => wordsOf(n).filter((w) => !SMALL.has(w)));

  it("reads a title of its own from the manifest", () => {
    expect(title.length).toBeGreaterThan(0);
  });

  it("gives no key of the bible a word of the title", () => {
    expect(bibleKeys().filter((k) => wordsOf(k).some((w) => title.includes(w)))).toEqual([]);
  });

  it("keys the cast and the parties by role, never by a name", () => {
    expect(bibleKeys().filter((k) => wordsOf(k).some((w) => names.includes(w)))).toEqual([]);
  });

  // LN282 (the T2 referee's finding 8): a string path is a key too. The dark gods' ten carry a word of their cast name
  // until the lane that owns the debt renames them with the lookup that reads one (ask T7-story-ids): empty this then.
  const AWAITING_T7_STORY_IDS = ["gods/let-off", ...[1, 2, 3].flatMap((a) => ["offer", "taken", "refused"].map((k) => `gods/${k}/act-${a}`))];
  it("gives no string path a word of the title or of a name, but the ten awaiting ask T7-story-ids", () => {
    const offenders = strings.map((s) => s.path).filter((p) => wordsOf(p).some((w) => title.includes(w) || names.includes(w)));
    expect([...offenders].sort()).toEqual([...AWAITING_T7_STORY_IDS].sort());
  });

  // LN282 (finding 8): the helper that put the hook's object in every scene was named for the object itself.
  it("names no helper of the bible by a word of the title or of the hook's object", () => {
    const src = readFileSync(new URL("../bible/story.ts", import.meta.url), "utf8");
    const ids = [...src.matchAll(/\b(?:const|let|function|type)\s+([A-Za-z_$][\w$]*)/g)].map((m) => m[1]!);
    const hook = story.objects.flatMap((o) => o.hook ?? []).flatMap(wordsOf);
    expect(hook.length).toBeGreaterThan(0);
    expect(ids.filter((id) => wordsOf(id).some((w) => title.includes(w) || hook.includes(w)))).toEqual([]);
  });
});

// LN282 (the T2 referee's finding 3): the run's opening choice is one rule, the pack's, said the same way in the screen
// list and in the story's telling: two things left by earlier skaters, one taken, and the gods' wrapped gift beside them.
describe("the run's opening choice", () => {
  const count = ["no", "one", "two", "three", "four", "five"];
  const choice = game.content.firstChoice!;
  const neow = screens.marks.find((m) => m.screen === "Neow (run start)")?.why ?? "";
  const start = synthesis.indexOf("**The run's opening choice.**");
  const told = start < 0 ? "" : synthesis.slice(start, synthesis.indexOf("\n\n", start)).replace(/\s+/g, " ");

  it("is the pack's: after the first fight, two board parts of which one is taken, and one gift of the gods beside them", () => {
    expect(choice.at).toBe("firstFight");
    expect(choice.relics).toHaveLength(2);
    expect(choice.cards ?? []).toEqual([]);
    expect(DEBT_TUNING.shown.stash).toBe(1);
  });

  for (const [where, text] of [["bible/screens.json", neow], ["the story synthesis, 6.4", told]] as const)
    it(`is said the same way in ${where}`, () => {
      expect(text).toContain(`${count[choice.relics!.length]} things left by earlier skaters, of which she takes one`);
      expect(text).toContain("a third wrapped in a page with DON'T written on it");
      expect(text).toMatch(/take (it )?as well or leave/);
      expect(text).not.toMatch(/three things|one of the three/i);
    });
});

// LN281 with LN282 (the T2 referee's finding 4): the armoured knights stand in a picture every run sees, and a player
// knows them by the trope's free parts, never by a cue of the other game's design.
describe("the armoured knights", () => {
  it("stand in the intro's first picture, which every run sees", () => {
    const intro = story.scenes.find((s) => s.slot === "intro")!;
    expect(intro.lines![0]!.when).toContain(parties.knights.name);
  });

  it("are known at a glance by none of the cues LN281 bars, nor are the knights who turned", () => {
    const barred = /\b(shoulder (plates?|pads?|guards?)|backpacks?|power (units?|packs?)|skulls?|eagles?|wings?|winged|numerals?|heraldry|tabards?|badges?|grilled|grilles?|beak(ed|s)?|rifles?|great helms?)\b/i;
    for (const id of ["knights", "turncoats"] as const) expect(parties[id].glance, id).not.toMatch(barred);
  });
});

// LN282 (the T2 referee's finding 7) and LN358: the Cook is renamed, the new name searched against existing works, and
// both judged in the research's list.
describe("the Cook's name", () => {
  const cook = story.cast.find((c) => c.id === "boss-2")!.name;
  const taken = (name: string) => searched.searched.find((r) => r.name === name)?.taken ?? "";

  it("is searched and taken, and the old one is recorded as renamed to it", () => {
    expect(taken(cook)).toBe("as proposed");
    expect(taken("Gristle the Cook")).toMatch(new RegExp(`^renamed ${cook}\\b`));
  });

  it("is the old one nowhere: not in the bible, nor on any foe, person, fight or intro of the pack", () => {
    const pack = game.content;
    const said = JSON.stringify([story, parties, page, pack.enemies, pack.people, pack.cases, pack.intro]);
    expect(said).not.toMatch(/gristle/i);
    expect(Object.values(pack.enemies).map((e) => e.name)).toContain(cook);
  });
});

// LN282 (the T2 referee's findings 5 and 6): the lines read aloud and said again, each where it stood; then the two kinds
// of fault they were, held on every line.
describe("the lines said again at T7", () => {
  const sceneSays = (key: string) => linesOf(story.scenes.find((s) => s.key === key)!).map((l) => l.text);
  const SAID_AGAIN: readonly (readonly [string, string])[] = [
    ["a3-boss", "Whatever you sold the others, sir, sell it to me."],
    ["a2-bigger", "Still not signing it."],
    ["a1-boss", "I've got four coins and a zine."],
    ["a2-debt", "I'm all right as I am."],
    ["a3-oath", "No thanks."],
  ];
  for (const [key, old] of SAID_AGAIN)
    it(`${key} no longer says "${old}"`, () => {
      expect(sceneSays(key)).not.toContain(old);
    });

  it("give the gods' offer at Act 1's Rests a stair it can point at", () => {
    const offer = strings.find((s) => s.path === "gods/offer/act-1")!.text;
    expect(offer).not.toMatch(/\bthose (stairs|steps)\b/);
  });

  it("count no coin in a line: the bar counts it", () => {
    const coins = /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|a few) (coins?|crowns?|pence)\b/i;
    expect([...allLines.map((l) => l.text), ...strings.map((s) => s.text)].filter((t) => coins.test(t))).toEqual([]);
  });

  it("draw a picture in every way in or out with no words, never a caption", () => {
    const pictures = story.scenes.flatMap((s) => linesOf(s).filter((l) => l.text === "").map((l) => `${s.key}: ${l.when ?? ""}`));
    expect(pictures.length).toBeGreaterThan(0);
    expect(pictures.filter((p) => /: (this|here|that) is\b/i.test(p))).toEqual([]);
  });
});

describe("the hook's home", () => {
  it("is the manifest, beside the title, as one sentence", () => {
    const m = readManifest("only-skating");
    expect(m.title).toBe(manifest.title);
    expect(m.hook).toMatch(/^[A-Z][^.]*\.$/);
  });
});

// WORDS rule 10: a line the owner worded is kept as he wrote it, as a line of its own, so the cold read knows it his.
describe("the owner's words", () => {
  const letOff = "yeah, consequences are for other people.";

  it("lists one line, dated", () => {
    expect(ownerWords.map((w) => w.text)).toEqual([letOff]);
    for (const w of ownerWords) expect(w.said).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  // LN264: built first exactly as given, to the letter. It is what the dark gods say when a landed 720 lets her off.
  it("puts LN264 on one screen exactly as he wrote it: where a landed 720 lets her off a debt", () => {
    expect(strings.filter((t) => t.text === letOff).map((t) => t.path)).toEqual(["gods/let-off"]);
  });

  // The 720 is the player's to land (LN263): no cutscene lands one for her, and no scene says the line as if she had.
  it("says it in no scene, so no run hears it that did not land the trick", () => {
    expect(allLines.filter((l) => /consequences/i.test(l.text)).map((l) => l.scene)).toEqual([]);
  });

  it("has the Levy say booty in earnest, in the call (LN259)", () => {
    const call = story.scenes.find((s) => s.act === 1 && s.slot === "call")!;
    expect(call.lines!.some((l) => l.by === "chaser" && /\bbooty\b/.test(l.text))).toBe(true);
  });

  it("has the mentor say it never ends well, in the intro (LN262)", () => {
    const intro = story.scenes.find((s) => s.slot === "intro")!;
    expect(intro.lines!.some((l) => l.by === "mentor" && l.text.includes("It never ends well."))).toBe(true);
  });
});

// LN266, LN270, LN274: the theme's own names are another game's, and none is said or written anywhere in the bible.
describe("the names that belong to another game", () => {
  it("are in no line, name, title or string", () => {
    const theirs = /\b(imperial guard|orks?|trazyn|chaos|warhammer|necrons?|space marines?|astartes|grim darkness)\b/i;
    const texts = [
      ...allLines.map((l) => l.text),
      ...strings.map((t) => t.text),
      ...story.cast.map((p) => p.name),
      ...story.scenes.map((s) => s.title),
      ...story.facts.map((f) => f.says),
      ...Object.values(parties).flatMap((p) => [p.name, p.trope, p.want, p.glance]),
      manifest.title,
      manifest.hook ?? "",
    ];
    expect(texts.filter((t) => theirs.test(t))).toEqual([]);
  });

  // LN268: no notice that a character is someone's copyright.
  it("carry no copyright notice", () => {
    expect([...allLines.map((l) => l.text), ...strings.map((t) => t.text)].filter((t) => /copyright|trademark|©|®|™/i.test(t))).toEqual([]);
  });
});

// LN261: the collector is met in every act by what he and his servants do to the ground, and is the last boss.
describe("the three bosses and the villain behind them", () => {
  it("are three people, none of them the villain, and the villain is never fought", () => {
    const bosses = story.spine.bosses.map((b) => b.boss);
    expect(bosses).toEqual(["boss-1", "boss-2", "boss-3"]);
    expect(bosses).not.toContain(story.spine.villain);
    expect(story.scenes.filter((s) => s.fight === true && linesOf(s).some((l) => l.by === story.spine.villain) && s.slot !== "boss").map((s) => s.key)).toEqual([]);
  });

  it("put the collector's servants in every act", () => {
    for (const act of [1, 2, 3]) expect(story.scenes.some((s) => s.act === act && linesOf(s).some((l) => l.by === "sweeper")), `act ${act}`).toBe(true);
    expect(parties.keepers.acts).toEqual([1, 2, 3]);
  });
});

// LN273: many parties, each with its own want; LN269: the five tropes the owner named are among them.
describe("the parties", () => {
  it("are fifteen, each with a want of its own", () => {
    const wants = Object.values(parties).map((p) => p.want);
    expect(wants).toHaveLength(15);
    expect(new Set(wants).size).toBe(wants.length);
  });

  it("hold the tropes the owner named", () => {
    const tropes = Object.values(parties).map((p) => p.trope).join("; ");
    for (const t of ["armoured knights of a fanatic empire", "conscript infantry", "skeletal metal undead", "green brutes"]) expect(tropes).toContain(t);
    // The dark gods sell, and are no party of fighters: their collectors are.
    expect(story.cast.some((p) => p.id === "sellers")).toBe(true);
  });

  it("each stand in a fight of every act they are listed in, and nowhere else", () => {
    for (const [id, p] of Object.entries(parties)) {
      const acts = [...new Set(Object.entries(page).filter(([, s]) => s.party === id).map(([k]) => story.scenes.find((s) => s.key === k)!.act))].sort();
      // The Bailiffs come wherever a debt lands, in any act (T3's); the story gives them one piece of their own.
      if (id === "collectors") expect(acts).toEqual([3]);
      else expect(acts, id).toEqual([...p.acts]);
    }
  });
});

describe("the pool", () => {
  const pool = (act: number) => story.scenes.filter((s) => s.act === act && ["pool", "follow-up", "elite", "street"].includes(s.slot));

  it("is largest in Act 1 (L15), and every act links a pair (L14)", () => {
    expect(pool(1).length).toBeGreaterThan(pool(2).length);
    expect(pool(2).length).toBeGreaterThan(pool(3).length);
    for (const act of [1, 2, 3]) expect(pool(act).some((s) => s.follows !== undefined)).toBe(true);
  });

  it("stands no piece past row 9: the late scene, the Rest stops and the boss follow", () => {
    expect(story.scenes.filter((s) => ["pool", "follow-up", "elite"].includes(s.slot) && s.day > 9).map((s) => s.key)).toEqual([]);
  });

  // No stop kind the engine lacks: every piece is a fight at a spot, and a spot's trick is its fight's optional step.
  it("is fights at spots, each marked on the page with its party and its spot's shape", () => {
    const cases = story.scenes.filter((s) => ["cold-open", "pool", "follow-up", "elite"].includes(s.slot));
    expect(cases.filter((s) => s.fight !== true).map((s) => s.key)).toEqual([]);
    expect(cases.filter((s) => page[s.key] === undefined).map((s) => s.key)).toEqual([]);
    expect(Object.keys(page).filter((k) => !cases.some((s) => s.key === k))).toEqual([]);
    for (const s of cases) expect(page[s.key]!.stop === "hard-fight", s.key).toBe(s.slot === "elite");
  });
});

// L75: nothing counts down, and no line announces a turn or a time.
describe("no clock", () => {
  it("is in no line or string", () => {
    const clock = /\b(\d+ (turns?|minutes?|seconds?|hours?)|countdown|timer|time is running|before (noon|midnight|dawn|dusk)|at (noon|midnight|dawn|dusk))\b/i;
    expect([...allLines.map((l) => l.text), ...strings.map((t) => t.text)].filter((t) => clock.test(t))).toEqual([]);
  });
});

// The ending reads what the run did (synthesis 8.4): two tellings of one picture, and the 720 is in neither.
describe("the ending", () => {
  it("has two tellings of the salesman's end, one a run", () => {
    expect(story.scenes.filter((s) => s.group === "a3-other").map((s) => s.slot)).toEqual(["ending", "ending"]);
  });

  it("lands no 720 for the player", () => {
    const end = story.scenes.filter((s) => s.slot === "ending");
    expect(end.flatMap((s) => linesOf(s)).filter((l) => /720|seven-twenty/i.test(`${l.text} ${l.when ?? ""}`))).toEqual([]);
  });
});

// The loss is in the bible's strings as story text, so the words checks read it.
describe("the loss", () => {
  it("is story text", () => {
    expect(strings.filter((s) => s.path.startsWith("loss/")).map((s) => s.story)).toEqual([true, true]);
  });
});

// The fifteen story rules, read on the bible as the stage's gate reads them: no finding.
describe("the story rules", () => {
  const read = fromBible(story);
  for (const rule of RULES)
    it(`${rule.id} finds nothing`, () => {
      const r = rule.read(read);
      expect(r.read).toBe(true);
      if (r.read) expect(r.found).toEqual([]);
    });
});
