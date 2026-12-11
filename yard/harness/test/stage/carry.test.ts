// A stage's lane that holds an older round's work at a send-back (run/carry.ts; found 2026-12-10): the second game's
// slice stage, sent round again, held an earlier round's fixes that never reached the trunk, merging the trunk into its
// lane conflicted, and the runner said to merge by hand. Now the round a send-back opened carries that work as a patch
// with its listing, keeps the branch under another name, starts from the trunk, and tells its first agent by a late
// note to apply the patch or drop it with reasons; the trunk then merges with no hand.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { readLateNotes } from "../../brief/late-notes.ts";
import { carryOlderRound } from "../../run/carry.ts";
import { startStage, trunkIntoHeld } from "../../run/stage.ts";
import { initRun } from "../../run/state.ts";
import { CONFIG_DIR, type Scratch, run, scratch, write } from "./scratch.ts";
import { rmSync } from "node:fs";

const made: Scratch[] = [];
afterAll(() => {
  made.forEach((s) => s.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const at = (s: Scratch, stage: string) => ({ repo: s.repo, game: s.game, stage });
const AT = "2026-12-11T02:00:00.000Z";

/** A stage whose lane holds round 1's fix to a file the trunk then changes too. */
function sentBackWithOlderWork(): { readonly s: Scratch; readonly wt: string; readonly dir: string } {
  const s = scratch();
  made.push(s);
  startStage(at(s, "A3"));
  const wt = s.lanes["gameplay"]!;
  write(wt, "yard/games/demo/content/cards.ts", "export const cards = ['round 1 fix'];\n");
  run(wt, ["add", "-A"]);
  run(wt, ["commit", "-qm", "A3 r1: the fixer's fix"]);
  // The stages the send-back redid change the same file on the trunk.
  write(s.repo, "yard/games/demo/content/cards.ts", "export const cards = ['redone upstream'];\n");
  run(s.repo, ["add", "-A"]);
  run(s.repo, ["commit", "-qm", "A1 r2: the rules redone"]);
  const dir = join(s.root, "runs", "demo");
  initRun(dir, { game: "demo", theme: "a test", stops: [], created: AT });
  return { s, wt, dir };
}

describe("a send-back's round whose lane holds an older round's work", () => {
  it("as before: merging the trunk into the lane conflicts, and would need a hand", async () => {
    const { s } = sentBackWithOlderWork();
    const m = await trunkIntoHeld(at(s, "A3"));
    expect(m.kind).toBe("conflict");
  });

  it("is carried as a patch with its listing, the branch kept, the round started from the trunk, and its first agent told", async () => {
    const { s, wt, dir } = sentBackWithOlderWork();
    const c = carryOlderRound({ repo: s.repo, game: "demo", dir, id: "A3", round: 2, role: "following", part: 0, now: AT });
    expect(c).not.toBeNull();
    expect(readFileSync(c!.patch, "utf8")).toContain("+export const cards = ['round 1 fix'];");
    expect(readFileSync(c!.listing, "utf8")).toMatch(/A3 r1: the fixer's fix/);
    expect(c!.kept).toBe("yard/demo/A3-carried-r2");
    expect(run(s.repo, ["log", "-1", "--format=%s", c!.kept]).trim()).toBe("A3 r1: the fixer's fix");
    const note = readLateNotes(dir).find((n) => n.id === c!.note)!;
    expect(note.placed).toBe("A3");
    expect(note.rule).toMatch(/carried as the patch run\/results\/A3\/r2\/carried\.patch .* its first agent applies that patch or drops it, part by part, and says which and why/);
    // The stage starts again from the trunk, and the trunk merges with no hand.
    const started = startStage(at(s, "A3"));
    expect(started.ok).toBe(true);
    expect(run(wt, ["rev-parse", "--abbrev-ref", "HEAD"]).trim()).toBe("yard/demo/A3");
    expect(readFileSync(join(wt, "yard/games/demo/content/cards.ts"), "utf8")).toBe("export const cards = ['redone upstream'];\n");
    expect((await trunkIntoHeld(at(s, "A3"))).kind).toBe("current");
    // Run again for the same round, it carries nothing more.
    expect(carryOlderRound({ repo: s.repo, game: "demo", dir, id: "A3", round: 2, role: "following", part: 0, now: AT })).toBeNull();
  });

  it("leaves a round no send-back opened, and a later part of a round, as they were", () => {
    const { s, dir } = sentBackWithOlderWork();
    expect(carryOlderRound({ repo: s.repo, game: "demo", dir, id: "A3", round: 2, role: "fix", part: 0, now: AT })).toBeNull();
    expect(carryOlderRound({ repo: s.repo, game: "demo", dir, id: "A3", round: 2, role: "following", part: 1, now: AT })).toBeNull();
    expect(existsSync(join(dir, "results", "A3", "r2", "carried.patch"))).toBe(false);
    expect(run(s.repo, ["rev-parse", "--abbrev-ref", "yard/demo/A3"]).trim()).toBe("yard/demo/A3");
  });
});
