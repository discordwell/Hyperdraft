// The story's names. The synthesis's rule (T2): ids are the roles people and facts play, never their names, and no
// identifier in code or content carries the title or the hook, so changing either later is cheap (delve's LN12, the
// owner, 2026-12-08, kept as every game's rule). This reads the title from the manifest, so it names no title itself,
// and fails on any key of the bible or the pack that carries one of its words, or a cast member's name.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { HERO, type IntroLine } from "../../../packages/core/src/index.ts";
import { everyRun } from "../../../packages/lint/src/story/runs.ts";
import { fromBible } from "../../../packages/lint/src/story/types.ts";
import { story } from "../bible/story.ts";
import { UNLOCKED_SAYS } from "../content/act3/script.ts";
import type { Foe, Piece } from "../content/act1/index.ts";
import { ACT_ONE_PIECES as PIECES, sceneOf } from "../content/act1/index.ts";
import { HOST } from "../content/fights.ts";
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
  // The owner's hook (2026-12-13, through Codex) is two sentences, the second ending on a quoted title.
  it("is the manifest, beside the title, in whole sentences", () => {
    const m = readManifest("beast");
    expect(m.title).toBe(manifest.title);
    expect(m.hook).toMatch(/^[A-Z].*[.!?][”"]?$/);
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

  // Finding 9: one close said "sits in his cell" of a boss every other line called "it". Since A4 r3 the first boss is
  // the Grey Man (LN701), a man: "he" in every line that names him, and never "it".
  it("is 'he' in every line that names him", () => {
    const wrong = story.scenes.flatMap(linesOf).filter((l) => l.text.includes(bare) && /\b(it|itself)\b/i.test(l.text));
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
// reads none (2026-12-23: the first trophy lies in a storeroom, and nobody speaks there).
describe("the stretch between the first fight and the first door", () => {
  const at = (s: (typeof story.scenes)[number]) => s.act * 100 + s.day;
  const first = Math.min(...story.scenes.filter((s) => s.slot === "cold-open").map(at));

  it("holds no scene", () => {
    const between = story.scenes.filter((s) => s.slot === "office" && at(s) > first && at(s) < first + 1);
    expect(between.map((s) => s.key)).toEqual([]);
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
      ["a1-gym", /\bcount/i],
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

  // Regression (ask T7-close-true, the looker-rules, T7 r3; T5-barricade-close): a way out was the bible's fixed close
  // whatever the fight did, so a run that caged two guards one at a time read "two guards in one cell, with a chalk mark
  // on the door for each of them". The door shuts on whatever is in the cage, one cell a shut, and the days on a door are
  // the cage's own count. So a close of a room the pack deals claims no cell shared or kept apart and no chalk or days.
  // A1 r1, the verifier's finding 3: The Showers, One Wish and The Drain closed on hands gone back down the drain, where
  // the fight is won only by shutting every thing in. So a close claims nothing got away either.
  it("is true however the fight is won: no cell shared or kept apart, no chalk or days on a door, nothing got away", () => {
    const claims =
      /\b(one cell|one cage|together|of (its|their|his) own|each got|a cell with)\b|\bchalk|\bdays?\b|\b(they're|they are|both|all)\b[^.]*\bin a (cell|cage)\b|\b(gone|went|going|got|crawled|slid) back (down|out|under)\b|\blet go\b|\b(got|ran|crawled) (away|off)\b|\bescaped?\b/i;
    const wrong = PIECES.map((p) => [p.key, sceneOf(p.scene).close?.text ?? ""] as const).filter(([, t]) => claims.test(t));
    expect(wrong.map(([key, t]) => `${key}: ${t}`)).toEqual([]);
  });

  // Finding 3: every cell is on his own block, at the bottom (synthesis 5.1). A catch made upstairs waits in a cage, so
  // no way out puts a cell where the gate can be seen.
  it("puts no cell in sight of the gate", () => {
    const wrong = story.scenes.flatMap((s) => (s.close ? [s.close.text] : [])).filter((t) => /\bcells?\b/i.test(t) && /\bgate\b/i.test(t));
    expect(wrong).toEqual([]);
  });
});

// Regression (asks T7-tenant-moth, T7-room-lines, T7-cell-nine-line, T5-room-story; the lookers and the first-timer,
// T7 r2 to r5, T5 r3): a room's lines named what its fight does not hold. The Tenant was "this man" over one D-Class,
// the Coat Rack a coat rack over an Researcher, the Gym "something doing push-ups" over rats and a guard, One Wish
// "something very old" over one Fox Shield, and Cell Nine's scene "The Counting Man. Do not hide from it." over rats,
// hands and a moth. Each thing the pack deals is named by its kind's word; a possessive names whose a place is.
describe("a room's lines", () => {
  const WORD: Readonly<Record<Foe, RegExp>> = {
    moth: /\bprisoners?\b/i,
    chair: /\bdoctors\b/i,
    guard: /\bguards?\b/i,
    hands: /\bshields?\b/i,
    rats: /\bsomething red\b/i,
    eyes: /\beyes\b/i,
    monitor: /\bmonitor\b/i,
    grey: /\bGrey Man\b(?!'s)/,
    third_chair: /\bbattering ram\b/i,
    captain: /\bofficer\b/i,
    shoes: /\bonly my camera\b/i,
    tapper: /\bblack statue\b/i,
    gold: /\bman at a desk\b/i,
    twin: /\bsame (thing|somebody)\b/i,
    old_wing: /\bclicking\b/i,
    scp_173: /\bSCP-173\b/,
    scp_096: /\bSCP-096\b/,
    scp_1048: /\bSCP-1048\b/,
    bear: /\bbears?\b|\ba paw\b/i,
    scp_939: /\bSCP-939\b/,
    scp_2006: /\bSCP-2006\b/,
    balloons: /\bballoons?\b/i,
    hut: /\bhouses?\b/i,
    gorilla: /\bgorillas?\b/i,
    king: /\bbowling ball\b/i,
    pin: /\bpins\b/i,
    lizard: /\blizards?\b/i,
    penguin: /\bpenguin\b/i,
    scout: /\bvery small\b/i,
    squonk: /\bcrying\b/i,
  };
  const dealt = (p: Piece): readonly Foe[] => [...p.things, ...(p.then?.things ?? [])];
  const said = (p: Piece): string => linesOf(sceneOf(p.scene)).map((l) => l.text).join(" ");
  const named = (p: Piece): Foe[] => (Object.keys(WORD) as Foe[]).filter((k) => WORD[k].test(said(p)));

  it("name no kind of thing their room does not deal", () => {
    const wrong = PIECES.flatMap((p) => named(p).filter((k) => !dealt(p).includes(k)).map((k) => `${p.key}: names ${k}`));
    expect(wrong).toEqual([]);
  });

  // Regression (a first-time player and the coordinator, 2026-12-22): clerks "in the filing cabinets" stood in the open, a
  // guard "riding" a chair stood beside it, a clerk "under the one desk" had no desk, and a merge brought two of them back
  // the same day. The stage stands every thing of a fight in one row on the floor, so a way in puts none of them in, on or
  // under something. What stands behind another in that row may be said to.
  it("put none of their things in, on or under something no picture draws", () => {
    const PLACED = /\b(riding|hiding (in|under)|on the glass|in (both|the) doorways?|in the rafters|holding on to|at its desk|at the head of|over its head)\b/i;
    const wrong = story.scenes.filter((s) => s.fight).flatMap((s) => (PLACED.exec(s.opening?.text ?? "") ?? []).slice(0, 1).map((w) => `${s.key}: ${w}`));
    expect(wrong).toEqual([]);
  });

  // The rooms a reader found naming someone else, and since A4 every room but the middle one, whose things crowd round
  // a locker and are named by no kind.
  it("name a thing their room deals, in every room but the middle one", () => {
    const bare = PIECES.filter((p) => p.kind !== "middle" && !named(p).some((k) => dealt(p).includes(k)));
    expect(bare.map((p) => p.key)).toEqual([]);
  });
});

// Regression (asks T7-ruth-cold, T7-intro-lines; the first-timer, T7 r3): Ruth stood unnamed in the intro's first picture,
// because the pack's intro gave that screen three lines and the client drew its own copy without hers, and her "She shut
// the shelter" named nobody the player had met. The pack's intro is a picture and a line or two a screen, Ruth speaks
// under her name on the first, and the client draws it.
describe("the intro and the first scenes", () => {
  const keeper = story.cast.find((c) => c.id === "keeper")!.name;
  const screens = game.content.intro?.screens ?? [];
  const by = (l: IntroLine): string | null => (typeof l === "string" ? null : l.by);

  it("give each of the intro's screens a line or two, and Ruth hers under her name on the first", () => {
    expect(screens.map((s) => s.lines.length === 1 || s.lines.length === 2)).toEqual(screens.map(() => true));
    expect(screens[0]!.lines.map(by)).toContain(keeper);
  });

  // 2026-12-23, the coordinator: "the Doorman says 'After you.', the Beast says 'No, after you.', and the Doorman walks off
  // ahead. That is all of it". So the ending explains nothing.
  it("send the Doorman ahead, and no line of the ending says why he cannot refuse", () => {
    expect(screens[1]!.lines.map((l) => [by(l), typeof l === "string" ? l : l.text])).toEqual([["The Doorman", "After you."], ["The Beast", "No, after you."]]);
    expect(story.scenes.find((s) => s.slot === "ending")!.lines!.filter((l) => /\bcan't say no\b/.test(l.text))).toEqual([]);
  });

  it("say the Beast's lines through the core's hero speaker", () => {
    expect(HOST).toBe(HERO);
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
  const runner = story.cast.find((p) => p.role === "recurring" && p.fear !== undefined && /\bBeast\b/.test(p.fear));

  it("has one thing that runs from him in every act, on scenes every run sees", () => {
    expect(runner).toBeDefined();
    // Of a row's three rooms a run sees one, so all three have to have it.
    const speaks = (s: (typeof story.scenes)[number]): boolean => linesOf(s).some((l) => l.by === runner!.id);
    expect([1, 2, 3].filter((act) => everyRun(fromBible(story), speaks, (s) => s.act === act))).toEqual([1, 2, 3]);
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
    expect(key).toEqual(["Fight", "Hard fight", "Unknown", "Lockers", "Rest", "Shop", "Boss"]);
  });
});

// Round 5 (LN196, LN197, LN198; the owner, 2026-12-12): the game's last boss is SCP-3125 from the SCP Wiki, fought at
// the gate and finished on the Beast's video. The Porter stays the villain, and Act 1 stays as it was built.
// A4 r3 (2026-12-21, LN696): the villain is the Doorman, in the Porter's place, and he is fought at the gate first.
describe("the last boss", () => {
  const at = (s: (typeof story.scenes)[number]) => s.act * 100 + s.day;
  const lastAct = Math.max(...story.scenes.map((s) => s.act));
  const last = story.spine.bosses.find((b) => b.act === lastAct)!;
  const fight = story.scenes.find((s) => s.key === last.scene)!;
  const ending = story.scenes.find((s) => s.slot === "ending")!;
  const touches = (s: (typeof story.scenes)[number]) =>
    (s.meets ?? []).some((m) => m.person === last.boss) || (s.names?.people ?? []).includes(last.boss) || linesOf(s).some((l) => l.by === last.boss);
  const hints = (s: (typeof story.scenes)[number]) => linesOf(s).filter((l) => l.hint !== undefined).length + (s.drawn ?? []).length;

  // LN192, LN198: the villain is behind every act, and he is at the gate in the last fight. LN696: he is the Doorman,
  // and he says the owner's line, exact, as he unlocks his own cell.
  it("is not the villain, who holds the gate in its fight and unlocks his own cell there", () => {
    expect(last.boss).not.toBe(story.spine.villain);
    expect(story.cast.find((p) => p.id === last.boss)?.role).toBe("boss");
    expect(story.cast.find((p) => p.id === story.spine.villain)?.name).toBe("the Doorman");
    expect(linesOf(fight).some((l) => l.by === story.spine.villain && l.text === UNLOCKED_SAYS)).toBe(true);
    expect(fight.close?.text).toMatch(/\bcage\b/);
  });

  // As in Act 1's late scene, the keeper reads the boss's page on a scene every run sees, before the fight: the last guard
  // post, whichever of its three rooms stands there.
  it("has its page read by the keeper before the fight, on a row every run comes through", () => {
    const met = story.scenes.filter((s) => (s.meets ?? []).some((m) => m.person === last.boss && m.by === "keeper"));
    expect([...new Set(met.map((s) => `${s.act}/${s.day}/${s.slot}`))]).toEqual([`${lastAct}/10/late`]);
    expect(everyRun(fromBible(story), (s) => met.includes(s), (s) => at(s) < at(fight))).toBe(true);
  });

  // LN198: "Act 1's villain and outline stay", and Act 2 only leads up to it.
  it("is named by no scene before the last act, and Act 1 holds no hint of it", () => {
    expect(story.scenes.filter((s) => s.act < lastAct && touches(s)).map((s) => s.key)).toEqual([]);
    expect(story.scenes.filter((s) => s.act === 1 && hints(s) > 0).map((s) => s.key)).toEqual([]);
    expect(story.scenes.filter((s) => s.act === 2).reduce((n, s) => n + hints(s), 0)).toBeGreaterThan(0);
  });

  // 2026-12-23, the coordinator: "The smudge on the lens is never mentioned again: not by him, by Ruth or by a tip."
  it("sits on his lens from Act 2 on, and nobody speaks of it", () => {
    const every = [...story.scenes.flatMap((s) => linesOf(s).map((l) => l.text)), ...(story.strings ?? []).map((s) => s.text)];
    expect(every.filter((t) => /\bsmudge|\blens\b/i.test(t))).toEqual([]);
    expect(story.scenes.filter((s) => (s.drawn ?? []).length > 0).map((s) => s.key)).toEqual(["a2-late", "a3-open", "a3-home"]);
  });

  // LN194: whatever the mechanic becomes, a thing that is beaten goes into a box. The last boss too.
  it("goes into a box when it is beaten", () => {
    expect(fight.close?.text).toMatch(/\bcage\b/);
    expect(linesOf(ending).some((l) => l.by === "player" && /\bshut it in\b/.test(l.text))).toBe(true);
  });

  // LN197: "you basically overwhelm it by ... putting it on video and that's the ending. I mean you have to beat it".
  // So the fight comes first, the video opens the ending, and round 4's ending follows it to its last word.
  it("is put on video at the head of the ending, which still ends on the count", () => {
    const lines = linesOf(ending);
    const video = lines.findIndex((l) => l.by === "player" && /\bEverybody\b/.test(l.text) && /at once/.test(l.text));
    const plea = lines.findIndex((l) => l.by === last.boss);
    const gate = lines.findIndex((l) => /\bwalk you down\b/.test(l.text));
    expect(video).toBe(0);
    expect(plea).toBeGreaterThan(video);
    expect(gate).toBeGreaterThan(plea);
    expect(lines.at(-1)?.text).toBe("Day one.");
    expect(at(ending)).toBeGreaterThan(at(fight));
  });

  // LN12 (2), LN198: the one entry the game takes is credited by its id, its title, its author, the wiki and the licence.
  it("is credited in the bible's strings", () => {
    const credit = (story.strings ?? []).filter((s) => s.path === "credits/entries/scp-3125");
    expect(credit).toHaveLength(1);
    for (const part of ["SCP-3125", "The Escapee", "qntm", "the SCP Wiki", "CC BY-SA 3.0"]) expect(credit[0]!.text, part).toContain(part);
    expect(credit[0]!.story).toBe(false);
  });

  // LN709 (A4 r3, the act-two author, 2026-12-21): each famous SCP the game takes (LN703) carries its wiki credit in the
  // form SCP-3125's uses: its number and title, its authors, the wiki, its page and the licence, and is no line of story.
  // A4 r3, the act-one author: a tale the game takes (LN709: the Grey Man credits There Is No Antimemetics Division) is
  // credited the same way under its own page, by its title where an entry has its number and title.
  it("credits every entry the game takes in the same form, under the entry's own page", () => {
    const credits = (story.strings ?? []).filter((s) => s.path.startsWith("credits/entries/"));
    for (const c of credits) {
      const page = c.path.slice("credits/entries/".length);
      // SCP-2521's entry goes by its signs, for it comes for whoever writes its number down.
      const named = page === "scp-2521" ? `"●●\\|●●●●●\\|●●\\|●"` : page.startsWith("scp-") ? `"${page.toUpperCase()}" \\("[^"]+"\\)` : `"[^"]+"`;
      expect([c.path, new RegExp(`^${named} by .+, from the SCP Wiki, page ${page}, licensed under CC BY-SA 3\\.0\\. `).test(c.text), c.story]).toEqual([c.path, true, false]);
    }
    for (const page of ["scp-914", "scp-049", "scp-106", "scp-173", "scp-096", "scp-1048", "scp-939", "scp-2006", "scp-1471", "scp-3199", "scp-261", "antimemetics-division-hub"]) expect(credits.map((c) => c.path)).toContain(`credits/entries/${page}`);
    // A4 r3, the act-three author (LN709): Act 3's three elites, and SCP-3125 under There Is No Antimemetics Division too.
    for (const page of ["scp-079", "scp-035", "scp-682", "scp-2317", "scp-3125"]) expect(credits.map((c) => c.path)).toContain(`credits/entries/${page}`);
    expect(credits.find((c) => c.path === "credits/entries/antimemetics-division-hub")?.text).toMatch(/SCP-3125/);
  });

  // 2026-12-24: soldiers and famous numbers took the places of the ordinary creatures, each with its line, and a number that leaves takes its line along.
  it("credits every number a thing of the pack goes by, no other but the Shop's and the furnace's, and says so in the wiki's licence file", () => {
    const entries = (story.strings ?? []).filter((s) => s.path.startsWith("credits/"));
    const credited = entries.flatMap((s) => /^credits\/entries\/(scp-\d+)$/.exec(s.path)?.[1] ?? []);
    const things = Object.values(game.content.enemies).flatMap((e) => (e.name.startsWith("●") ? ["scp-2521"] : /^SCP-\d+/.exec(e.name)?.[0].toLowerCase() ?? []));
    expect([...new Set([...things, "scp-261", "scp-457"])].sort()).toEqual([...credited].sort());
    const file = readFileSync(new URL("../wiki/LICENCE.md", import.meta.url), "utf8").replace(/\s+/g, " ");
    expect(entries.filter((s) => !file.includes(`- ${s.text}`)).map((s) => s.path)).toEqual([]);
  });
});
