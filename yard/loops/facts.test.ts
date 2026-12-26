// What the facts step reads of a game's pages (facts.ts, phone-facts.ts).

import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { clientFrames } from "../packages/client/gfx/client-frames.ts";
import { CLIENT_FRAMES } from "../packages/client/gfx/frames.ts";
import { testDir } from "../packages/tmp/src/test.ts";
import { framesV1, plantPlaces } from "./facts.ts";
import { tipPlan } from "./phone-facts.ts";

// 2026-12-09: after a change of the cards the step read the frames of the old ones, and every one was refused.
it("the frames of another content are made again, not read", async () => {
  const stamp = `${CLIENT_FRAMES}.hash`, kept = [CLIENT_FRAMES, stamp].map((f) => [f, existsSync(f) ? readFileSync(f) : null] as const), recorded = join(testDir("yard-facts-frames-"), "frames.jsonl");
  try {
    await clientFrames();
    const frame = JSON.parse(readFileSync(CLIENT_FRAMES, "utf8").split("\n")[0]!) as object, one = (id: string): string => `${JSON.stringify({ ...frame, id })}\n`;
    writeFileSync(recorded, one("recorded"));
    writeFileSync(CLIENT_FRAMES, one("of the old cards"));
    writeFileSync(stamp, "0000000000000000");
    const ids = (await framesV1(recorded, undefined)).map((f) => f.id);
    expect([ids[0], ids.length > 1, ids.includes("of the old cards")]).toEqual(["recorded", true, false]);
  } finally {
    for (const [f, bytes] of kept) if (bytes === null) rmSync(f, { force: true });
    else writeFileSync(f, bytes);
  }
});

// 2026-12-09: a game in which no choice is ever open could not pass, as the step wanted a page of one to lay a fault in.
it("a fault is laid in a page of the game's own, and in the stub's where the game has no such page", () => {
  const on = (game: string, choice: boolean) => ((p) => [p.play.on, p.choice.on])(plantPlaces(game, "stub", { play: true, choice }));
  expect([on("game", true), on("game", false), on("stub", false)]).toEqual([["own", "own"], ["own", "reference"], ["own", "none"]]);
});

// 2026-12-19: a control that is off, whose reason no finger could open, passed; and what was not tried was counted nowhere.
it("a finger tries one of each kind of thing that has words, those that are off too, and what it leaves is named", () => {
  const press = (id: string, tip: string | null, acts = false, disabled = false) => ({ id, tip, acts, disabled });
  const { tried, untried } = tipPlan([press("control:undo", "Undo", false, true), press("tip:99 gold", "99 gold"), press("tip:114 gold", "114 gold"), press("card:1", null), press("action:buyCard:3", "Buy", true)], new Set(), 2);
  expect([tried.map((p) => p.id), untried]).toEqual([["control:undo", "tip:99 gold"], ["acts action:buyCard"]]);
});
