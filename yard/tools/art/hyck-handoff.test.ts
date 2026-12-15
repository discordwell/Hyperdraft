// The HY check's own plant of gap 3 (the art handoff's change list). On the fixture game `kiln`, one tuning round that
// adds a card, drops one and gives a third a new id under its old name: the handoff written again lists exactly those
// three, and the final painted under the old id is lost to its key and listed as named by no key.
//
// Run: node_modules/.bin/vitest run --config tools/art/vitest.config.ts hyck-handoff.test.ts (from yard/). No picture is
// read: the finals are empty files.

import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { parseManifest } from "../../packages/core/node/manifest.ts";
import { writeHandoff } from "./handoff.ts";

const FIXTURE = join(import.meta.dirname, "test-handoff", "repo");
const CONTENT = "yard/games/kiln/content/index.ts";
const FINALS = "art-runs/yard-kiln/final/glaze";
const top = mkdtempSync(join(tmpdir(), "yard-hyck-handoff-"));
afterAll(() => rmSync(top, { recursive: true, force: true }));

function manifest(root: string) {
  const shown = "yard/games/kiln/game.json";
  return parseManifest(JSON.parse(readFileSync(join(root, shown), "utf8")), "kiln", shown, root, (p) => existsSync(join(root, p)));
}

describe("the handoff's change list after a tuning round", () => {
  it("names the one card added, the one dropped and the one renamed, and nothing else", async () => {
    const root = join(top, "repo");
    cpSync(FIXTURE, root, { recursive: true });
    for (const p of [`${FINALS}/card.tongs.webp`, `${FINALS}/card.glaze.webp`]) {
      mkdirSync(dirname(join(root, p)), { recursive: true });
      writeFileSync(join(root, p), "");
    }
    const out = join(root, "out");
    const first = await writeHandoff(manifest(root), { out, at: "2026-12-14T12:00:00.000Z", commit: "aaaaaaa" });
    expect(first.handoff.since).toBeNull();
    // The round: Tongs gets a new id under its name, Glaze Pot is cut, a Poker is added. A copy of its own, as a later
    // checkout is (a module once read keeps its first text in this process).
    const after = join(top, "after");
    cpSync(root, after, { recursive: true });
    const file = join(after, CONTENT);
    const text = readFileSync(file, "utf8")
      .replace('tongs: { id: "tongs", name: "Tongs" },', 'fire_tongs: { id: "fire_tongs", name: "Tongs" },')
      .replace('glaze: { id: "glaze", name: "Glaze Pot" },', 'poker: { id: "poker", name: "Poker" },')
      .replace('starterDeck: ["tongs"]', 'starterDeck: ["fire_tongs"]');
    expect(text).toContain("fire_tongs");
    expect(text).toContain("poker");
    writeFileSync(file, text);
    const out2 = join(after, "out");
    const again = await writeHandoff(manifest(after), { out: out2, since: join(out, "art-handoff.json"), at: "2026-12-14T13:00:00.000Z", commit: "bbbbbbb" });
    const s = again.handoff.since!;
    expect([s.added, s.dropped, s.renamed, s.reworded]).toEqual([["card.poker"], ["card.glaze"], [{ from: "card.tongs", to: "card.fire_tongs", by: "name" }], []]);
    expect([s.from.at, s.from.commit]).toEqual(["2026-12-14T12:00:00.000Z", "aaaaaaa"]);
    // The final under the old id no longer belongs to a key: the renamed key stands on nothing until it is moved.
    expect(again.handoff.keys.find((k) => k.file === "card.fire_tongs")!.has).toBe("nothing");
    expect(again.handoff.unclaimed).toEqual(expect.arrayContaining(["card.tongs", "card.glaze"]));
    // A third run on the same content changes nothing.
    const third = await writeHandoff(manifest(after), { out: out2, at: "2026-12-14T14:00:00.000Z", commit: "ccccccc" });
    const t = third.handoff.since!;
    expect([t.added, t.dropped, t.renamed, t.reworded, t.finals.gained, t.finals.lost]).toEqual([[], [], [], [], [], []]);
  });
});
