// The intro question and its gate (L109; the HD notes, 2026-12-09: "the intro question is not built"). The question's
// options are the game's own words; the gate fails a game with no intro page, and reads the readers' answers as the
// first look's are read.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Game } from "../../checks/types.ts";
import introRead from "../../checks/screen/intro-read.check.ts";
import introMissing from "../../plants/screen/intro-missing.plant.ts";
import introUnread from "../../plants/screen/intro-unread.plant.ts";
import { INTRO, introFrame } from "../../plants/screen/intro-base.ts";
import { plantRoot } from "../../plants/screen/base.ts";
import { game as scaffold } from "../../scaffold/content/index.ts";
import type { TestRoot } from "../../checks/screen/test/ctx.ts";
import { faultsOf, onPlant, testRoot } from "../../checks/screen/test/ctx.ts";
import { openCache } from "../cache.ts";
import { frameKey } from "../frames.ts";
import { lookIn } from "../look.ts";
import { declaredIntro, introQuestion } from "../intro.ts";
import { promptOf } from "../models.ts";

const game = scaffold as unknown as Game;
let t: TestRoot;
beforeEach(() => void (t = testRoot("stub")));
afterEach(() => t.remove());

describe("the intro question", () => {
  it("offers the declared answers beside the game's own words, and grades by the declared ones alone", () => {
    const q = introQuestion(game, INTRO);
    expect(q.fields["who"]).toEqual({ hero: "the hero", other1: "Scaffold Dummy", unclear: expect.any(String) });
    expect(Object.values(q.fields["doing"]!)).toContain(INTRO.doing);
    expect(Object.keys(q.fields["doing"]!).length).toBeGreaterThan(2);
    const page = introFrame().pages["1440x900"]!;
    expect(q.applies(page)).toBe(true);
    expect(q.applies(introFrame().pages["1024x768"]!)).toBe(false);
    expect(declaredIntro(page)).toEqual(INTRO);
    expect(q.grade({ who: "hero", doing: "aim" }, page).reads).toBe(true);
    expect(q.grade({ who: "other1", doing: "aim" }, page).why).toMatch(/Scaffold Dummy/);
    // The reader is told the options by key, never which is right.
    expect(promptOf(q, "plain")).toContain("- hero: the hero");
    expect(promptOf(q, "plain")).not.toMatch(/\b(right|correct)\b/);
  });

  it("calibrates on a plant that takes out who the player is", () => {
    const q = introQuestion(game, INTRO);
    expect(q.calibrate?.plants["no-who"]).toMatchObject({ field: "who", value: "unclear" });
  });
});

describe("screen.intro-read", () => {
  it("fails a game whose frames hold no intro page", async () => {
    const v = await onPlant(introRead, introMissing, t.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code)).toEqual(["screen.no-intro"]);
  });

  it("fails an intro the trusted readers say does not say who the player is", async () => {
    const v = await onPlant(introRead, introUnread, t.ctx);
    expect(v.state).toBe("fail");
    expect(faultsOf(v)).toEqual(["screen.intro-read intro @1440x900"]);
    expect(v.faults![0]!.message).toMatch(/the introduction does not read \(3 of 3 trusted readers\): it reads as "the page does not say who the player is"/);
  });

  it("fails a game whose client kept the template's stand-in intro", async () => {
    const other = testRoot("four-dollars");
    try {
      const v = await introRead.run(game, plantRoot(other.ctx, "kept-template", [introFrame()]));
      expect(v.state).toBe("fail");
      expect(v.faults!.map((f) => f.code)).toEqual(["screen.intro-scaffold"]);
    } finally {
      other.remove();
    }
  });

  it("is untrusted with no reader, and passes an intro two trusted readers read", async () => {
    const f = introFrame();
    const ctx = plantRoot(t.ctx, "intro-reads", [f]);
    expect((await introRead.run(game, ctx)).state).toBe("untrusted");
    const cache = openCache(ctx.root, ctx.gameId, { sign: true });
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const run = (JSON.parse(readFileSync(join(ctx.root, "loops/.cache/stub/facts/index.json"), "utf8")) as { build: string }).build;
    for (const r of ["a", "b"]) {
      cache.putCalibration({ question: "intro", reader: r, version: `v-${r}`, kind: "model", run, trusted: true, frames: [], at: "" });
      cache.put({ key: frameKey(f.hash, "1440x900", f.pages["1440x900"]!), question: "intro", reader: r, version: `v-${r}`, answer: { who: "hero", doing: "aim" }, at: "", look: lookIn(f.pages["1440x900"]!) });
    }
    const v = await introRead.run(game, ctx);
    expect(faultsOf(v)).toEqual([]);
    expect(v.evidence).toMatch(/1 intro pages; 1 read by 2 or more of 2 trusted readers/);
  });
});

describe("the client template", () => {
  it("scripts a frame of the run's introduction, and declares what it says", async () => {
    const facts = new URL("../../scaffold/client/facts.tsx", import.meta.url).href;
    const frames = ((await import(facts)) as { readonly frames: { scripted(): readonly { readonly id: string; readonly tags: readonly string[]; readonly save: unknown }[] } }).frames.scripted();
    const intro = frames.filter((f) => f.tags.includes("intro"));
    expect(intro.map((f) => f.id)).toEqual(["intro"]);
    expect(intro[0]!.save).not.toBeNull();
    const index = new URL("../../scaffold/client/index.tsx", import.meta.url);
    expect((await import("node:fs")).readFileSync(index, "utf8")).toMatch(/intro: INTRO,/);
    const { INTRO: TEMPLATE } = await import("../../scaffold/client/intro.ts");
    expect(TEMPLATE).toEqual({ lines: expect.any(Array), ...INTRO });
  });
});
