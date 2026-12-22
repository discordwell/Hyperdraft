// The story's names and its promises that a test can hold (T2's synthesis). Ids are the roles people and facts play,
// never their names, and no identifier in the bible carries the title or the hook, so changing either later is cheap
// (delve's LN12, the owner, 2026-12-08, kept as every game's rule). This reads the title from the manifest, so it names
// no title itself.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { RULES, fromBible, linesOf, sampleRuns } from "../../../packages/lint/src/story/index.ts";
import type { Scene } from "../../../packages/lint/src/story/types.ts";
import { chart, story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { FIGHTS, FIGHT_KEYS, fight } from "../content/keys.ts";

const manifest = JSON.parse(readFileSync(new URL("../game.json", import.meta.url), "utf8")) as { readonly title: string; readonly hook?: string };
const ownerWords = JSON.parse(readFileSync(new URL("../bible/owner-words.json", import.meta.url), "utf8")) as readonly { readonly text: string; readonly said: string }[];

const SMALL = new Set(["the", "a", "an", "of", "and", "in", "on", "to"]);

/** A name's words, lower case: `boss-1.harm` is boss, harm. */
const wordsOf = (key: string): readonly string[] =>
  key.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 0);

/** Every key the bible gives a thing: people, facts, scenes, groups, objects, the chart's stops. */
function bibleKeys(): readonly string[] {
  return [
    ...story.cast.map((p) => p.id),
    ...story.facts.map((f) => f.id),
    ...story.scenes.flatMap((s) => [s.key, ...(s.group === undefined ? [] : [s.group])]),
    ...story.objects.map((o) => o.id),
    ...story.pictures.map((p) => p.key),
    ...Object.keys(chart),
  ];
}

describe("the story's names", () => {
  const title = wordsOf(manifest.title).filter((w) => !SMALL.has(w));

  it("reads a title of its own from the manifest", () => {
    expect(title.length).toBeGreaterThan(0);
  });

  it("gives no key of the bible a word of the title", () => {
    expect(bibleKeys().filter((k) => wordsOf(k).some((w) => title.includes(w)))).toEqual([]);
  });

  it("keys the cast by role, never by a person's name", () => {
    const names = story.cast.flatMap((p) => wordsOf(p.name).filter((w) => !SMALL.has(w)));
    expect(bibleKeys().filter((k) => wordsOf(k).some((w) => names.includes(w)))).toEqual([]);
  });
});

describe("the hook's home", () => {
  it("is the manifest, beside the title, as who you are and then the main rule", () => {
    const m = readManifest("last-train");
    expect(m.title).toBe(manifest.title);
    // Who you are, then the main rule: a sentence each (BRIEF 5.99, "The shelf says who you are and then the main rule").
    expect(m.hook).toMatch(/^[A-Z][^.]*\. [A-Z][^.]*\.$/);
  });
});

// WORDS rule 10: a line the owner worded is kept as he wrote it, as a line of its own, so the cold read knows it his.
describe("the owner's words", () => {
  const shown = new Set([...story.scenes.flatMap((s) => linesOf(s).map((l) => l.text)), ...(story.strings ?? []).map((t) => t.text)]);

  it("lists five lines, each dated", () => {
    expect(ownerWords).toHaveLength(5);
    for (const w of ownerWords) expect(w.said).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("puts every one of them on a screen exactly as he wrote it", () => {
    expect(ownerWords.filter((w) => !shown.has(w.text)).map((w) => w.text)).toEqual([]);
  });

  it("tells LN210 whole, in his order, as the intro's captions", () => {
    const captions = story.scenes.find((s) => s.slot === "intro")!.lines!.filter((l) => l.by === "narrator").map((l) => l.text);
    expect(captions.join(" ")).toBe("You are a cow and you died in a slaughterhouse and then, to add insult to injury, went to Cow Hell. And then you stole a train and now you're escaping Cow Hell.");
  });

  it("gives LN213 to the stoker, in the call", () => {
    const call = story.scenes.find((s) => s.act === 1 && s.slot === "call")!;
    expect(call.lines!.some((l) => l.by === "stoker" && l.text === "Keep the boiler hot, pick up damned souls, and don't stop for anything.")).toBe(true);
  });
});

// LN220: the three bosses are his, by his names, in his order, and the last is the villain himself.
describe("the three bosses", () => {
  it("are the Hangman Express, the Company Town and the Devil Himself", () => {
    const titles = story.spine.bosses.map((b) => story.scenes.find((s) => s.key === b.scene)!.title);
    expect(titles).toEqual(["The Hangman Express", "The Company Town", "The Devil Himself"]);
    expect(story.spine.bosses[2]!.boss).toBe(story.spine.villain);
  });
});

describe("the pool", () => {
  const pool = (act: number) => story.scenes.filter((s) => s.act === act && ["pool", "follow-up", "elite", "street"].includes(s.slot));

  it("is largest in Act 1 (L15), and every act links a pair (L14)", () => {
    expect(pool(1).length).toBeGreaterThan(pool(2).length);
    expect(pool(2).length).toBeGreaterThan(pool(3).length);
    for (const act of [1, 2, 3]) expect(pool(act).some((s) => s.follows !== undefined)).toBe(true);
  });

  it("marks every case on the chart, and every fight with where its trouble comes from", () => {
    const cases = story.scenes.filter((s) => ["cold-open", "pool", "follow-up", "elite"].includes(s.slot));
    expect(cases.filter((s) => chart[s.key] === undefined).map((s) => s.key)).toEqual([]);
    expect(Object.keys(chart).filter((k) => !cases.some((s) => s.key === k))).toEqual([]);
    for (const s of cases) {
      const c = chart[s.key]!;
      expect(c.trouble !== undefined, s.key).toBe(s.fight === true);
      expect(c.stop === "hard-fight", s.key).toBe(s.slot === "elite");
    }
  });
});

// LN275 (T2 referee findings 1 and 2): a pool piece's row is only the lowest it can stand on, and a row's scene plays
// before that row's stop, so these read the runs as they are dealt (the story lint's sampler, which deals a row's stop
// after a row scene with no fight, as the core plays it), never a piece's own row.
describe("the rows a run deals", () => {
  const runs = sampleRuns(fromBible(story), 1000);

  /** The scenes each run shows after `from` and before `to`, with the runs that show each, where `test` holds. */
  function shownBetween(from: string, to: string, test: (s: Scene) => boolean): readonly string[] {
    const n = new Map<string, number>();
    for (const run of runs) {
      const keys = run.scenes.map((s) => s.key);
      const [a, b] = [keys.indexOf(from), keys.indexOf(to)];
      expect(a >= 0 && b > a, `run ${run.seed} shows ${from} before ${to}`).toBe(true);
      for (const s of run.scenes.slice(a + 1, b)) if (test(s)) n.set(s.key, (n.get(s.key) ?? 0) + 1);
    }
    return [...n].map(([k, c]) => `${k} in ${c} of ${runs.length} runs`);
  }

  it("has Buck speak in no scene shown while the hook has him, from The Back Carriage to the boss", () => {
    expect(shownBetween("a1-late", "a1-boss", (s) => linesOf(s).some((l) => l.by === "ox"))).toEqual([]);
  });

  it("names the back carriage in no scene shown after the hook has taken it, until the boss", () => {
    const words = (s: Scene) => [s.title, ...linesOf(s).map((l) => l.text), ...(s.optional === undefined ? [] : [s.optional.name])];
    expect(shownBetween("a1-late", "a1-boss", (s) => words(s).some((w) => /\bback carriage\b/i.test(w)))).toEqual([]);
  });

  it("has the Devil speak in no scene shown after the intro leaves him on foot and before he rides up", () => {
    expect(shownBetween("a1-intro", "a1-mid", (s) => linesOf(s).some((l) => l.by === "villain"))).toEqual([]);
  });
});

// LN276 (T2 referee finding 4): his hands call the Devil the Boss, so no word of the chart calls a stop that.
describe("the Boss", () => {
  it("is the Devil alone: the chart's key names the act's last stop by the end of the line", () => {
    expect((story.strings ?? []).filter((s) => s.path.startsWith("chart/") && /\bBoss\b/.test(s.text)).map((s) => `${s.path}: ${s.text}`)).toEqual([]);
    expect(story.strings?.find((s) => s.path === "chart/key/boss")?.text).toBe("End of the line");
  });
});

// LN304, LN308, LN310, LN313: CowTrain is the railway and CowTrans the authority over the roads and rails, named in play
// and not only on the title. Regression (T7 r1 verifier finding 2): no line of the bible named either, so a run showed
// them only as two small marks on the title.
describe("CowTrain and CowTrans", () => {
  /** What a run of Act 1 is told: each dealt fight's opening line, and the shop's line. */
  const act1 = [
    ...Object.values(FIGHTS).filter((f) => f.act === 1).map((f) => story.scenes.find((s) => s.key === f.scene)?.opening?.text ?? ""),
    story.strings?.find((s) => s.path === "shop/act-1")?.text ?? "",
  ];
  it("are each said in Act 1, in a fight's opening line or at the shop", () => {
    expect(act1.some((t) => /\bCowTrain\b/.test(t))).toBe(true);
    expect(act1.some((t) => /\bCowTrans\b/.test(t))).toBe(true);
  });
  it("are said by the first fight every run meets, the cold open", () => {
    const [first] = game.content.acts[0].coldOpens;
    const key = FIGHT_KEYS.find((k) => fight(k) === first)!;
    expect(story.scenes.find((s) => s.key === FIGHTS[key].scene)?.opening?.text ?? "").toMatch(/\bCowTrans\b/);
  });
});

// The turn (7.4): the Devil makes the jokes for two acts and none in the third, until the cattle guard. He is silent
// from the last offer until he comes for the cab himself, where he speaks twice: as he comes, and as he falls.
describe("the Devil's silence", () => {
  it("gives him no line in Act 3 between the last offer and his own fight, and there one as he comes and one as he falls", () => {
    const quiet = story.scenes.filter((s) => s.act === 3 && s.slot !== "cutscene" && s.slot !== "ending");
    expect(quiet.filter((s) => linesOf(s).some((l) => l.by === "villain")).map((s) => s.key)).toEqual(["a3-boss"]);
    const boss = quiet.find((s) => s.key === "a3-boss")!;
    expect(boss.opening?.by).toBe("villain");
    expect(boss.lines?.filter((l) => l.by === "villain").length).toBe(1);
    for (const l of linesOf(boss)) if (l.by === "villain") expect(l.text).not.toMatch(/ma'am/i);
  });

  it("gives Daisy no for an answer three times", () => {
    const noes = story.scenes.filter((s) => linesOf(s).some((l) => l.by === "player" && l.text === "No.")).map((s) => s.key);
    expect(noes).toEqual(["a1-mid", "a2-mid", "a3-open"]);
  });
});

// The loss is in the bible's strings as story text, so the words checks read it.
describe("the loss", () => {
  it("is two lines of story text", () => {
    expect((story.strings ?? []).filter((s) => s.path.startsWith("loss/")).map((s) => s.story)).toEqual([true, true]);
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
