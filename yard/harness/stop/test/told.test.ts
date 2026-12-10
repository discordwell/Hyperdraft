// The story told plainly on every stop's page (BRIEF 5.22, the owner: "Tell me the story; tell me the words you're using
// so I can iterate on it"; row B5.22-story-shown). The first game's was written by hand once
// (docs/yard/noir/words/owner-lines.md); no later game's page told its lines. On a planted bible: two acts with a card
// between them, a scene of several a run sees one of, one the player may take, one on Hard, a line the owner worded, a
// line by someone the cast does not name, and an ending.

import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { NO_LINES, WRITE_OVER, toldOf } from "../story.ts";
import { writeStopPage } from "../write.ts";
import { fixtureCopy, fixtureManifest } from "../../test/fixtures/games.ts";
import { type FixtureRun, HARNESS, hoursLater, runAtStop } from "./fixture.ts";

const cast = [
  { id: "p-keeper", name: "the Keeper", role: "detective" },
  { id: "p-villain", name: "Vera Holt", role: "villain" },
  { id: "p-ally", name: "Ida", role: "ally" },
];
const n = (text: string) => ({ by: "narrator", text });
const say = (by: string, text: string, when?: string) => ({ by, text, ...(when ? { when } : {}) });
/** Written out of order on purpose: the telling orders a run's scenes by act and day. */
const scenes = [
  { key: "k-a1-boss", act: 1, day: 12, slot: "boss", title: "The Lamp Room", opening: say("p-villain", "You came all this way to sit in the dark."), close: n("The wick takes.") },
  { key: "k-a1-intro", act: 1, day: 0, slot: "intro", title: "Nine O'Clock", lines: [n("The lamp went out at nine."), say("p-ally", "Will you light it?", "as it *opens*")] },
  { key: "k-a1-stairs", act: 1, day: 1, slot: "cold-open", group: "g-open", title: "The Stairs", opening: say("p-keeper", "Up, then.") },
  { key: "k-a1-cellar", act: 1, day: 1, slot: "cold-open", group: "g-open", title: "The Cellar", opening: say("p-keeper", "Down, then.") },
  { key: "k-a1-well", act: 1, day: 2, slot: "pool", title: "The Well", close: say("p-villain", "Let it go out.") },
  { key: "k-a1-late", act: 1, day: 6, slot: "late", hard: true, title: "The Long Night", opening: n("The oil runs low.") },
  { key: "k-a2-open", act: 2, day: 0, slot: "cutscene", title: "The Tower Door", lines: [say("p-stranger", "Nobody comes up here.")] },
  { key: "k-a2-end", act: 2, day: 13, slot: "ending", title: "Lit", lines: [n("The lamp burns all night.")] },
];
const bible = { spine: { villain: "p-villain" }, cast, scenes, seams: [{ from: 1, to: 2, steps: [{ kind: "act-card", words: "Act Two: The Tower" }] }] };
const every = scenes.flatMap((s) => [...(s.opening ? [s.opening] : []), ...(s.lines ?? []), ...(s.close ? [s.close] : [])]);
const owner = new Map([["will you light it?", "2026-12-10"]]);
const m = { title: "The Lamp", hook: "A lamp goes out, and you must light it." };

describe("the story told plainly", () => {
  const t = toldOf(m, bible as never, owner, "yard/games/lamp/bible/story.ts");
  if ("missing" in t) throw new Error(t.missing);

  it("opens on the title and the hook, and says that a line he words is his", () => {
    expect(t.text.split("\n").slice(0, 5)).toEqual(["The Lamp", "", m.hook, "", WRITE_OVER]);
  });

  it("tells every line, with who says it, in the order a run plays them, each act under its own card's words, and how it ends", () => {
    expect(t.lines).toBe(every.length);
    const order = [
      "Act One",
      "Nine O'Clock",
      "  The lamp went out at nine.",
      "  Ida, as it opens: Will you light it? (your words)",
      "The Stairs (one of two a run sees)",
      "  The Keeper: Up, then.",
      "The Cellar (one of two a run sees)",
      "  The Keeper: Down, then.",
      "The Well (if you take it)",
      "  Vera Holt: Let it go out.",
      "The Long Night (on Hard)",
      "  The oil runs low.",
      "The Lamp Room",
      "  Vera Holt: You came all this way to sit in the dark.",
      "  The wick takes.",
      "Act Two: The Tower",
      "The Tower Door",
      "  A voice: Nobody comes up here.",
      "How it ends",
      "Lit",
      "  The lamp burns all night.",
    ];
    const at = order.map((l) => t.text.split("\n").indexOf(l));
    expect(at.filter((i) => i < 0).length, order.filter((_, i) => at[i]! < 0).join(" | ")).toBe(0);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });

  it("holds nothing of the workshop: no key, no person's id, no slot", () => {
    for (const w of [...scenes.flatMap((s) => [s.key, s.slot, s.group ?? "k-"]), ...cast.map((p) => p.id), "narrator", "spine", "pool", "seam", "bible", "act-card", "p-stranger"]) expect(t.text, w).not.toContain(w);
  });

  it("shows a speaker the game gives no name by where they first speak, the id kept for the maintainer", () => {
    expect(t.speakers).toEqual([{ id: "p-stranger", shown: "A voice", from: "where they speak", first: "The Tower Door" }]);
  });
});

describe("on the stop page", () => {
  const made: FixtureRun[] = [];
  const copies: { remove(): void }[] = [];
  afterEach(() => {
    made.splice(0).forEach((f) => f.remove());
    copies.splice(0).forEach((c) => c.remove());
  });
  const page = async (root: string, n: 1 | 2): Promise<string> => {
    const f = runAtStop(n, { game: "lamp" });
    made.push(f);
    return readFileSync((await writeStopPage({ dir: f.dir, n, now: hoursLater(11), harness: HARNESS, manifest: fixtureManifest("lamp", root) })).file, "utf8");
  };
  const part = (html: string, id: string): string => {
    const a = html.indexOf(`<section id="${id}">`);
    return a < 0 ? "" : html.slice(a, html.indexOf("</section>", a));
  };

  it("gives it at every stop as text he can write over, the lines the owner worded marked his", async () => {
    const copy = fixtureCopy();
    copies.push(copy);
    writeFileSync(join(copy.root, "yard/games/lamp/bible/story.ts"), `export const story = ${JSON.stringify(bible)};\n`);
    writeFileSync(join(copy.root, "yard/games/lamp/bible/owner-words.json"), JSON.stringify([{ text: "Will you light it?", said: "2026-12-10" }]));
    for (const stop of [1, 2] as const) {
      const told = part(await page(copy.root, stop), "told");
      expect(told).toMatch(/<textarea class="told"[^>]*>The Lamp\n/);
      expect(told).toContain("  Ida, as it opens: Will you light it? (your words)");
      expect(told).toContain(`Every line in the order a run plays it, ${every.length} in all.`);
      expect(told).toContain("A speaker the game gives no name is shown by where they first speak.");
      expect(told).not.toContain("p-stranger");
    }
  });

  it("says in one sentence that a game with no lines yet has none", async () => {
    const copy = fixtureCopy();
    copies.push(copy);
    rmSync(join(copy.root, "yard/games/lamp/bible/story.ts"));
    expect(part(await page(copy.root, 1), "told")).toContain(`<p class="muted">${NO_LINES}</p>`);
    // The fixture's own bible has a villain and no scene: no line yet, said as such.
    expect(part(await page(join(import.meta.dirname, "../../test/fixtures/repo"), 1), "told")).toContain("The story has no line yet: its scenes hold none.");
  });
});
