// The story's names. The synthesis's rule (T2): ids are the roles people and facts play, never their names, and no
// identifier in code or content carries the title or the hook, so changing either later is cheap (delve's LN12, the
// owner, 2026-12-08, kept as every game's rule). This reads the title from the manifest, so it names no title itself,
// and fails on any key of the bible or the pack that carries one of its words, or a cast member's name.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";

const manifest = JSON.parse(readFileSync(new URL("../game.json", import.meta.url), "utf8")) as { readonly title: string };

const SMALL = new Set(["the", "a", "an", "of", "and", "in", "on", "to"]);

/** A name's words, lower case: `boss-1.harm` is boss, harm; `kitFixed` is kit, fixed. */
const wordsOf = (key: string): readonly string[] =>
  key.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 0);

/** Every key the bible gives a thing: people, facts, scenes, groups, objects, the kit's kinds, dated events. */
function bibleKeys(): readonly string[] {
  return [
    ...story.cast.map((p) => p.id),
    ...story.facts.map((f) => f.id),
    ...story.scenes.flatMap((s) => [s.key, ...(s.group === undefined ? [] : [s.group])]),
    ...story.objects.map((o) => o.id),
    ...story.pictures.map((p) => p.key),
    ...(story.collectible?.kinds ?? []),
    ...Object.keys(story.chronology?.events ?? {}),
  ];
}

/** Every key of the pack's content tables (cards, enemies, cases, people, and any table a later stage adds). */
function contentKeys(): readonly string[] {
  return Object.values(game.content as Record<string, unknown>).flatMap((table) =>
    typeof table === "object" && table !== null && !Array.isArray(table) ? Object.keys(table) : [],
  );
}

describe("the story's names", () => {
  const title = wordsOf(manifest.title).filter((w) => !SMALL.has(w));

  it("reads a title of its own from the manifest", () => {
    expect(title.length).toBeGreaterThan(0);
  });

  it("gives no key of the bible or the pack a word of the title", () => {
    const carrying = [...bibleKeys(), ...contentKeys()].filter((k) => wordsOf(k).some((w) => title.includes(w)));
    expect(carrying).toEqual([]);
  });

  it("keys the cast by role, never by a person's name", () => {
    const names = story.cast.flatMap((p) => wordsOf(p.name).filter((w) => !SMALL.has(w)));
    const carrying = bibleKeys().filter((k) => wordsOf(k).some((w) => names.includes(w)));
    expect(carrying).toEqual([]);
  });
});

describe("the hook's home", () => {
  it("is the manifest, beside the title, as one sentence", () => {
    const m = readManifest("beast");
    expect(m.title).toBe(manifest.title);
    expect(m.hook).toMatch(/^[A-Z][^.]*\.$/);
  });
});

// The loss is the one place the joke turns on the Beast: his cell has never had a lock, and now it has (section 8).
describe("the loss", () => {
  it("is in the bible's strings as story text, so the words checks read it", () => {
    const loss = (story.strings ?? []).filter((s) => s.path.startsWith("loss/"));
    expect(loss.map((s) => s.story)).toEqual([true, true]);
  });
});

/** Every line a scene can show: its way in, its lines, its way out. */
const linesOf = (s: (typeof story.scenes)[number]) => [...(s.opening ? [s.opening] : []), ...(s.lines ?? []), ...(s.close ? [s.close] : [])];

// The referee's findings on round 1 that a test can hold (run/results/T2/r1/p0/referee.md, findings 2, 5 and 9).
describe("the first boss", () => {
  const boss = story.cast.find((p) => p.id === story.spine.bosses[0]!.boss)!;
  const bare = boss.name.replace(/^the /i, "");

  // Finding 9: one close said "sits in his cell"; it is a thing in every other line.
  it("is 'it' in every line that names it", () => {
    const wrong = story.scenes.flatMap(linesOf).filter((l) => l.text.includes(bare) && /\b(he|his|him)\b/i.test(l.text));
    expect(wrong.map((l) => l.text)).toEqual([]);
  });

  // Finding 2: a thing with its hands over its face is the look of the wiki's shy entry, which the research holds as
  // unsettled and not for the game (LN12 (2)). This one counts with its face to the wall.
  it("is never drawn with its hands over its face", () => {
    const wrong = story.scenes.flatMap(linesOf).filter((l) => /hands? over (its|his|her|their) (face|eyes)/i.test(l.text));
    expect(wrong.map((l) => l.text)).toEqual([]);
  });
});

// Finding 5 (L14): after the first fight a run read two home scenes back to back before it could choose a door. Now it
// reads one, and the keeper comes back after the first door.
describe("the stretch between the first fight and the first door", () => {
  const at = (s: (typeof story.scenes)[number]) => s.act * 100 + s.day;
  const first = Math.min(...story.scenes.filter((s) => s.slot === "cold-open").map(at));

  it("holds one home scene", () => {
    const between = story.scenes.filter((s) => s.slot === "office" && at(s) > first && at(s) < first + 1);
    expect(between.map((s) => s.key)).toHaveLength(1);
  });

  // A piece can play on any day from its own on, so one dated before her return may meet a run she is not yet in.
  it("gives the keeper no line before she comes back", () => {
    const back = story.scenes.filter((s) => at(s) > first && linesOf(s).some((l) => l.by === "keeper")).map(at);
    const home = Math.min(...story.scenes.filter((s) => s.slot === "office" && linesOf(s).some((l) => l.by === "keeper")).map(at));
    expect(back.filter((t) => t < home)).toEqual([]);
  });
});

// The referee's findings on round 2 that a test can hold (run/results/T2/r2/p0/referee.md, findings 1 and 3).
describe("a way out", () => {
  const closeOf = (key: string) => story.scenes.find((s) => s.key === key)?.close?.text ?? "";

  // Finding 1 (B5.14-pieces): four closes said the optional step was done, so a run that left the step read that it had
  // counted the rats, given the prizes or chalked the hundredth mark. A close leaves its step to do. Each row is a
  // piece and the words its close once used for its step's deed.
  it("never says its optional step was done", () => {
    const deeds: readonly (readonly [string, RegExp])[] = [
      ["a1-drains", /\bcount/i],
      ["a2-overtime", /\bprize/i],
      ["a2-lab", /\b(bed|nicer)\b/i],
      // Round 3's referee left this one open: "It still has one day to go." is false for a run that took the step.
      ["a2-white-room", /\b(hundredth|wait with|one day to go)\b/i],
    ];
    for (const [key] of deeds) expect(story.scenes.find((s) => s.key === key)?.optional, key).toBeDefined();
    expect(deeds.filter(([key, deed]) => deed.test(closeOf(key))).map(([key]) => `${key}: ${closeOf(key)}`)).toEqual([]);
  });

  // Round 3's referee, open: a close said every one of the lab's things had a cell, and its follow-up then found one that
  // got away. A piece another piece follows never says it caught them all.
  it("claims no clean sweep where a follow-up finds one more", () => {
    const followed = new Set(story.scenes.flatMap((s) => (s.follows === undefined ? [] : [s.follows])));
    const wrong = [...followed].filter((key) => /\b(every one of them|all of them|every last)\b/i.test(closeOf(key)));
    expect(wrong.map((key) => `${key}: ${closeOf(key)}`)).toEqual([]);
  });

  // Finding 3: every cell is on his own block, at the bottom (synthesis 5.1). A catch made upstairs waits in a cage, so
  // no way out puts a cell where the gate can be seen.
  it("puts no cell in sight of the gate", () => {
    const wrong = story.scenes.flatMap((s) => (s.close ? [s.close.text] : [])).filter((t) => /\bcells?\b/i.test(t) && /\bgate\b/i.test(t));
    expect(wrong).toEqual([]);
  });
});

// Round 4 (LN18, LN19): the Beast hosts the video and tells the run, so no line is the narrator's, and the things that
// are afraid of him are met on every run.
describe("the host", () => {
  const all = story.scenes.flatMap((s) => [...linesOf(s), ...(s.optional?.lines ?? [])]);

  it("tells every line that is nobody else's", () => {
    expect(all.filter((l) => l.by === "narrator").map((l) => l.text)).toEqual([]);
  });

  it("gives every other line to a person of the cast", () => {
    const cast = new Set(story.cast.map((p) => p.id));
    const wrong = all.filter((l) => !cast.has(l.by));
    expect(wrong.map((l) => `${l.by}: ${l.text}`)).toEqual([]);
  });
});

describe("the fear", () => {
  const spine = story.scenes.filter((s) => s.group === undefined && ["intro", "call", "office", "midpoint", "late", "boss", "cutscene", "ending"].includes(s.slot));
  const runner = story.cast.find((p) => p.role === "recurring" && p.fear !== undefined && /\bBeast\b/.test(p.fear));

  it("has one thing that runs from him in every act, on scenes every run sees", () => {
    expect(runner).toBeDefined();
    const acts = new Set(spine.filter((s) => linesOf(s).some((l) => l.by === runner!.id)).map((s) => s.act));
    expect([...acts].sort()).toEqual([1, 2, 3]);
  });

  // The Counting Man is caged at Act 1's end, not gone: it speaks again, so the cast must not mark it gone.
  it("lets the first boss ask after him later", () => {
    const boss = story.cast.find((p) => p.id === story.spine.bosses[0]!.boss)!;
    expect(boss.gone).toBeUndefined();
    expect(story.scenes.some((s) => s.act > 1 && linesOf(s).some((l) => l.by === boss.id))).toBe(true);
  });
});

// LN21, LN22: the run is travelled on a plan whose rows are the bible's days. Every path runs through the middle room
// and the last guard post, so those two rows hold a spine scene in every act and no pool piece.
describe("the plan's rows", () => {
  const acts = [...new Set(story.scenes.map((s) => s.act))];

  it("puts the midpoint on row 6 and the late scene on row 10 in every act", () => {
    for (const act of acts) {
      expect(story.scenes.find((s) => s.act === act && s.slot === "midpoint")?.day, `act ${act} midpoint`).toBe(6);
      expect(story.scenes.find((s) => s.act === act && s.slot === "late")?.day, `act ${act} late`).toBe(10);
      expect(story.scenes.find((s) => s.act === act && s.slot === "boss")?.day, `act ${act} boss`).toBe(12);
    }
  });

  it("keeps every pool piece on rows 2 to 9, where the paths branch", () => {
    const wrong = story.scenes.filter((s) => ["pool", "follow-up", "elite", "street"].includes(s.slot) && (s.day < 2 || s.day > 9));
    expect(wrong.map((s) => `${s.key}: row ${s.day}`)).toEqual([]);
  });

  // More hard fights than one way can take, so which to leave is a choice on every floor (6.2).
  it("gives every act at least three hard fights", () => {
    for (const act of acts) expect(story.scenes.filter((s) => s.act === act && s.slot === "elite").length, `act ${act}`).toBeGreaterThanOrEqual(3);
  });

  it("says the plan's kinds in plain words of the game's own", () => {
    const key = (story.strings ?? []).filter((s) => s.path.startsWith("plan/key/")).map((s) => s.text);
    expect(key).toEqual(["Fight", "Hard fight", "Unknown", "Stores", "Rest", "Shop", "Boss"]);
  });
});
