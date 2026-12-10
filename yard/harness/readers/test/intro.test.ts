// The intro question and its gate (L109; the HD notes, 2026-12-09: "the intro question is not built"). The question's
// options are the game's own words; the gate fails a game with no intro page, and reads the readers' answers as the
// first look's are read.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Game } from "../../checks/types.ts";
import introRead from "../../checks/screen/intro-read.check.ts";
import introMissing from "../../plants/screen/intro-missing.plant.ts";
import introUnread from "../../plants/screen/intro-unread.plant.ts";
import { INTRO, SCREENS, SCREENS_INTRO, introFrame, introScreenFrames } from "../../plants/screen/intro-base.ts";
import introScreenMissing from "../../plants/screen/intro-screen-missing.plant.ts";
import introStandIn from "../../plants/screen/intro-stand-in.plant.ts";
import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import { openFacts } from "../../checks/screen/facts.ts";
import { pagesRoute } from "../words.ts";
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

// Asks T2-intro-pictures (the second and third games' story stages, 2026-12-10; BRIEF 5.24, the owner: "Give me an actual
// intro... a couple of screens for cutscenes"): an introduction of pictured screens, drawn one at a time.
describe("an introduction of screens", () => {
  it("is asked of its last screen, the lines of the screens before it told in order", () => {
    const frames = introScreenFrames();
    const declared = declaredIntro(frames[2]!.pages["1440x900"]!)!;
    expect(declared).toEqual({ ...SCREENS_INTRO, screens: SCREENS });
    // Every screen's page declares the same intro, so the reader stage builds one question from any of them.
    expect(declaredIntro(frames[0]!.pages["1440x900"]!)).toEqual(declared);
    const q = introQuestion(game, declared);
    expect(frames.map((f) => q.applies(f.pages["1440x900"]!))).toEqual([false, false, true]);
    expect(q.ask).toContain('The screens before this one said, in order: screen 1: You are the courier, and the road is long.; screen 2: At its end stands the last town.. This picture is the last screen');
    expect(q.ask).not.toContain("Gatekeeper");
    // The plant takes the line that says who out of the told screens as well as off the picture.
    const planted = q.calibrate!.plants["no-who"]!.question!;
    expect(planted.ask).toContain("screen 1: (no words); screen 2: At its end stands the last town.");
    expect(planted.ask).not.toMatch(/courier/);
    // One page of words is asked as it always was.
    expect(introQuestion(game, INTRO).ask).toMatch(/^This is the page a new run of a game opens with/);
    expect(introQuestion(game, INTRO).calibrate!.plants["no-who"]!.question).toBeUndefined();
  });

  it("passes the gate's screens part when every screen is recorded and draws its lines, and the readers' verdict decides", async () => {
    const frames = introScreenFrames();
    const ctx = plantRoot(t.ctx, "intro-screens", frames);
    const before = await introRead.run(game, ctx);
    expect(before.state).toBe("untrusted");
    expect(before.faults ?? []).toEqual([]);
    const cache = openCache(ctx.root, ctx.gameId, { sign: true });
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const run = (JSON.parse(readFileSync(join(ctx.root, "loops/.cache/stub/facts/index.json"), "utf8")) as { build: string }).build;
    const last = frames[2]!;
    for (const r of ["a", "b"]) {
      cache.putCalibration({ question: "intro", reader: r, version: `v-${r}`, kind: "model", run, trusted: true, frames: [], at: "" });
      cache.put({ key: frameKey(last.hash, "1440x900", last.pages["1440x900"]!), question: "intro", reader: r, version: `v-${r}`, answer: { who: "hero", doing: "aim" }, at: "", look: lookIn(last.pages["1440x900"]!) });
    }
    const v = await introRead.run(game, ctx);
    expect(faultsOf(v)).toEqual([]);
    expect(v.evidence).toMatch(/^3 intro screens, 3 recorded at 1440x900; .*1 intro pages; 1 read by 2 or more of 2 trusted readers/);
  });

  it("fails a screen with no recorded frame, a picture drawn as its stand-in, and a line or a speaker not drawn", async () => {
    const missing = await onPlant(introRead, introScreenMissing, t.ctx);
    expect(missing.state).toBe("fail");
    expect(missing.faults!.map((f) => [f.code, f.message])).toEqual([["screen.intro-screen-missing", "screen 2 of the introduction's 3 (its picture panel/town) has no recorded frame, so nothing reads it"]]);
    const standIn = await onPlant(introRead, introStandIn, t.ctx);
    expect(standIn.state).toBe("fail");
    expect(faultsOf(standIn)).toEqual(["screen.intro-stand-in intro-2 @1440x900"]);
    expect(standIn.faults![0]!.message).toMatch(/screen 2's picture panel\/town is drawn as its stand-in/);
    const cut = introScreenFrames();
    for (const p of Object.values(cut[2]!.pages) as FrameFactsV2[]) (p as { text: FrameFactsV2["text"] }).text = p.text.filter((r) => r.text !== "Nobody passes at night." && r.text !== "The Gatekeeper");
    const v = await introRead.run(game, plantRoot(t.ctx, "intro-cut", cut));
    expect(v.faults!.map((f) => f.message)).toEqual(['screen 3: its line "Nobody passes at night." is not drawn whole', 'screen 3: "The Gatekeeper", who says "Nobody passes at night.", is not drawn over it']);
  });

  // And the page under the introduction is not read there: a fight's labels under it were met before its first line.
  it("is met by the cold read's route in its screens' order, whatever order the frames were recorded in, and the page under it is not", async () => {
    const own = new Set(SCREENS.flatMap((s) => s.lines.flatMap((l) => [l.text, ...(l.by === null ? [] : [l.by])])));
    const cover = { tag: "div", region: "intro", label: "", control: null, veil: false, overlay: null };
    const frames = introScreenFrames();
    for (const f of frames)
      for (const p of Object.values(f.pages) as FrameFactsV2[]) {
        (p as { text: FrameFactsV2["text"] }).text = p.text.map((r) => (own.has(r.text) ? r : { ...r, over: cover }));
        (p as { controls: FrameFactsV2["controls"] }).controls = p.controls.map((c) => ({ ...c, inert: true, coveredBy: [cover] }));
      }
    const [a, b, c] = frames;
    const ctx = plantRoot(t.ctx, "intro-route", [c!, a!, b!]);
    const got = await openFacts(ctx);
    if (!("set" in got)) throw new Error(got.why);
    const said = pagesRoute("stub", got.set).lines.filter((l) => l.screen.startsWith("intro")).map((l) => l.text);
    expect(said).toEqual(["You are the courier, and the road is long.", "At its end stands the last town.", "Carry the letter through its gate.", "The Gatekeeper", "Nobody passes at night."]);
  });
});

describe("the client template", () => {
  it("scripts a frame of each screen of the run's introduction, in order, and declares what it says", async () => {
    const facts = new URL("../../scaffold/client/facts.tsx", import.meta.url).href;
    const frames = ((await import(facts)) as { readonly frames: { scripted(): readonly { readonly id: string; readonly tags: readonly string[]; readonly save: unknown }[] } }).frames.scripted();
    const intro = frames.filter((f) => f.tags.includes("intro"));
    expect(intro.map((f) => [f.id, f.tags.filter((t) => t.startsWith("intro-screen:"))])).toEqual([["intro", ["intro-screen:1"]], ["intro-2", ["intro-screen:2"]], ["intro-3", ["intro-screen:3"]]]);
    expect(intro[0]!.save).not.toBeNull();
    const index = new URL("../../scaffold/client/index.tsx", import.meta.url);
    expect((await import("node:fs")).readFileSync(index, "utf8")).toMatch(/intro: INTRO,/);
    const { INTRO: TEMPLATE } = await import("../../scaffold/client/intro.ts");
    expect(TEMPLATE).toEqual({ screens: expect.any(Array), ...INTRO });
    expect(TEMPLATE.screens!.map((s) => s.picture)).toEqual(["panel/intro_dark", "panel/intro_grid", "panel/intro_bottom"]);
  });
});
