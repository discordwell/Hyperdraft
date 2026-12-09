// The reader stage with model readers (HD, 2026-12-08), on a camera that draws nothing: each "picture" is a file that
// holds what the page shows, and each stand-in model reader answers from it as a model with a given blind spot would.
// The stage's own parts are what is proved: the bill before the first call, the seats and their replacement, calls
// at most four at once, a tool that does not answer, the cache, and the check reading what the stage wrote.

import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import firstLook from "../../checks/screen/first-look.check.ts";
import type { FactsSet, Page } from "../../checks/screen/facts.ts";
import { screenOf } from "../../checks/screen/screen.ts";
import type { TestRoot } from "../../checks/screen/test/ctx.ts";
import { NO_GAME, testRoot } from "../../checks/screen/test/ctx.ts";
import { baseFrame, plantRoot } from "../../plants/screen/base.ts";
import { readersDir } from "../cache.ts";
import type { CalFrame } from "../calibrate.ts";
import { calibrationFrames } from "../calibrate.ts";
import type { Camera } from "../pictures.ts";
import { FIRST_LOOK } from "../questions.ts";
import { readerStage } from "../stage.ts";
import type { Answer, ModelReader, Picture } from "../types.ts";
import { ToolFault } from "../types.ts";

let t: TestRoot;
let pics: string;
beforeEach(() => {
  t = testRoot();
  pics = mkdtempSync(join(tmpdir(), "yard-readers-pics-"));
});
afterEach(() => {
  t.remove();
  rmSync(pics, { recursive: true, force: true });
});

/** What a page shows, written as its "picture". */
const truth = (a: Answer, at = ""): Picture => {
  const folder = mkdtempSync(join(pics, "p-"));
  writeFileSync(join(folder, "page.png"), JSON.stringify({ ...a, at }));
  return { file: join(folder, "page.png") };
};

/** What a "picture" shows, and the page it is of. */
const shows = (p: Picture): { readonly a: Answer; readonly at: string } => {
  const { at, ...a } = JSON.parse(readFileSync(p.file, "utf8")) as Record<string, string>;
  return { a, at: at! };
};

const reads = (p: Page | CalFrame["frame"]): Answer => ({ turn: "yours", asked: screenOf(p.facts).pending ?? "play", hand: "seen", glance: "clear" });

/** A camera that draws nothing: each picture holds what its page shows. `otherwise` names pages it cannot draw. */
function camera(events: string[], otherwise: readonly string[] = []): (set: FactsSet) => Promise<Camera> {
  return async () => {
    events.push("camera opened");
    await new Promise((r) => setTimeout(r, 5));
    return {
      async page(p) {
        events.push(`photo ${p.at}`);
        return otherwise.includes(p.at) ? { why: `${p.at}: drawn otherwise` } : { picture: truth(reads(p), p.at) };
      },
      async calibration(q) {
        events.push("photo calibration");
        return calibrationFrames(q).map((c) => ({ ...c, picture: truth(c.plant === undefined ? reads(c.frame) : { ...reads(c.frame), [c.plant.field]: c.plant.value }) }));
      },
      async closeBrowser() {
        events.push("browser closed");
      },
      async close() {
        events.push("pictures removed");
        rmSync(pics, { recursive: true, force: true });
      },
    };
  };
}

/** A stand-in model reader: reads the picture's file, with a blind spot. */
function model(id: string, events: string[], blind: (a: Answer) => Answer = (a) => a, opts: { tool?: string; down?: boolean; delay?: number; live?: { now: number; most: number }; many?: "each" | "leans" } = {}): ModelReader {
  const many = opts.many;
  return {
    ...(many === undefined
      ? {}
      : {
          async readMany(_q: unknown, pictures: readonly Picture[]) {
            events.push(`call ${id} x${pictures.length}`);
            if (pictures.every((p) => shows(p).at !== "")) events.push(`held ${pictures.map((p) => shows(p).at).join("|")}`);
            const each = pictures.map((p) => blind(shows(p).a));
            // A reader whose answers lean on each other: every picture answered as the first one.
            return { answers: many === "each" ? each : each.map(() => each[0]!), spend: { ms: 1500, input: 9000, output: 500 } };
          },
        }),
    kind: "model",
    id,
    version: `v-${id}`,
    tool: opts.tool ?? "the claude CLI",
    model: id,
    async read(_q, picture) {
      events.push(`call ${id}`);
      if (opts.live !== undefined) opts.live.most = Math.max(opts.live.most, ++opts.live.now);
      await new Promise((r) => setTimeout(r, opts.delay ?? 0));
      if (opts.live !== undefined) opts.live.now--;
      if (opts.down === true) throw new ToolFault(opts.tool ?? "the claude CLI", "exited 1: unable to connect");
      return { answer: blind(shows(picture).a), spend: { ms: 1000, input: 3000, output: 200 } };
    },
  };
}

const sees = (a: Answer): Answer => a;
const neverCovered = (a: Answer): Answer => ({ ...a, hand: "seen" });

describe("the reader stage with model readers", () => {
  it("prints the bill before the first call, replaces a reader that passes a plant, and writes what the check reads", async () => {
    const ctx = plantRoot(t.ctx, "stage", [baseFrame("exhaust"), baseFrame("scry")]);
    const events: string[] = [];
    const pool = [model("blind", events, neverCovered), model("a", events, sees), model("b", events, sees, { tool: "the codex CLI" }), model("c", events, sees)];
    const r = await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool, camera: camera(events), log: (l) => events.push(`log ${l}`) });
    expect(r.code).toBe(0);
    expect(r.trusted.map((c) => c.reader)).toEqual(["a", "b", "c"]);
    expect(r.replaced).toEqual([{ reader: "blind@v-blind", why: 'passed the plant "the tray over the hand (an exhaust choice)"' }]);
    expect([r.frames, r.asked, r.cached]).toEqual([10, 30, 0]);
    // The bill, then calibration, then the pages photographed, the browser closed, the pages asked, the pictures removed.
    const first = events.findIndex((e) => e.startsWith("call "));
    expect(events.slice(0, 3).every((e) => e.startsWith("log bill: ") || e.startsWith("log   "))).toBe(true);
    expect(events[0]).toMatch(/^log bill: first-look on four-dollars, build .*: 10 pages asked of 10 .*; 4 readers in the pool \(blind, a, b, c\), a panel of 3$/);
    expect(events.indexOf("photo calibration")).toBeLessThan(first);
    // Regression (HD, 2026-12-08): the three readers of a wave each opened a camera, three browsers at once, and drew
    // the calibration pictures three times. One camera, one drawing.
    expect(events.filter((e) => e === "camera opened" || e === "photo calibration")).toEqual(["camera opened", "photo calibration"]);
    expect(events.at(-1)).toBe("pictures removed");
    expect(events.indexOf("browser closed")).toBeLessThan(events.lastIndexOf("call a"));
    expect(existsSync(pics)).toBe(false);
    // The check counts model readers on the game itself.
    const v = await firstLook.run(NO_GAME, { ...ctx, plant: null });
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/10 pages with a pending choice; 10 read by 2 or more of 3 trusted readers \(a@v-a, b@v-b, c@v-c\)/);
  });

  it("asks nothing again on the same build: the calibration and the answers are on file", async () => {
    const ctx = plantRoot(t.ctx, "again", [baseFrame("exhaust")]);
    const events: string[] = [];
    const pool = () => [model("a", events), model("b", events), model("c", events)];
    await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool: pool(), camera: camera(events) });
    events.length = 0;
    const again = await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool: pool(), camera: camera(events), log: (l) => events.push(`log ${l}`) });
    expect([again.code, again.asked, again.cached]).toEqual([0, 0, 15]);
    expect(events.filter((e) => !e.startsWith("log "))).toEqual([]);
    expect(events.some((e) => /a call, at the last calibrations: 1\.0 s, 3000 tokens in and 200 out/.test(e))).toBe(true);
  });

  it("runs at most four calls at once", async () => {
    const ctx = plantRoot(t.ctx, "at-once", [baseFrame("exhaust"), baseFrame("scry")]);
    const events: string[] = [];
    const live = { now: 0, most: 0 };
    const pool = ["a", "b", "c"].map((id) => model(id, events, sees, { delay: 3, live }));
    await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool, camera: camera(events) });
    expect(live.most).toBe(4);
  });

  it("seats the next reader when the other family's tool does not answer, and says so", async () => {
    const ctx = plantRoot(t.ctx, "codex-down", [baseFrame("exhaust")]);
    const events: string[] = [];
    const lines: string[] = [];
    const pool = [model("a", events), model("x", events, sees, { tool: "the codex CLI", down: true }), model("b", events), model("c", events)];
    const r = await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool, camera: camera(events), log: (l) => lines.push(l) });
    expect(r.code).toBe(0);
    expect(r.trusted.map((c) => c.reader)).toEqual(["a", "b", "c"]);
    expect(r.unreachable).toEqual([{ reader: "x@v-x", tool: "the codex CLI", why: "the codex CLI: exited 1: unable to connect" }]);
    expect(lines).toContain("  the codex CLI did not answer for x: the codex CLI: exited 1: unable to connect; the next reader takes its seat");
    expect(lines).toContain("  seated: a (a), b (b), c (c); no seat of another model family");
  });

  it("names the tool that did not answer, exits 3 and writes nothing", async () => {
    const ctx = plantRoot(t.ctx, "down", [baseFrame("exhaust")]);
    const events: string[] = [];
    const lines: string[] = [];
    const pool = ["a", "b", "c", "d"].map((id) => model(id, events, sees, { down: true }));
    const r = await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool, camera: camera(events), log: (l) => lines.push(l) });
    expect(r.code).toBe(3);
    expect(lines.at(-1)).toMatch(/^FAIL: the claude CLI did not answer \(a@v-a: .*\); 0 readers seated, 2 must decide\. Nothing written\.$/);
    expect(existsSync(readersDir(ctx.root, ctx.gameId))).toBe(false);
    expect((await firstLook.run(NO_GAME, { ...ctx, plant: null })).state).toBe("untrusted");
  });

  it("fails a page it cannot draw as its facts say, and asks no reader of it", async () => {
    const ctx = plantRoot(t.ctx, "otherwise", [baseFrame("exhaust")]);
    const events: string[] = [];
    const pool = ["a", "b", "c"].map((id) => model(id, events));
    const r = await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool, camera: camera(events, ["run/newcomer/regular/1056129/477 @1440x900"]) });
    expect(r.code).toBe(1);
    expect(r.notDrawn).toEqual(["run/newcomer/regular/1056129/477 @1440x900: drawn otherwise"]);
    expect(r.asked).toBe(12);
    const v = await firstLook.run(NO_GAME, { ...ctx, plant: null });
    expect(v.faults!.map((f) => `${f.code} ${f.path}`)).toEqual(["screen.no-verdict run/newcomer/regular/1056129/477 @1440x900"]);
  });

  it("asks no reader of a page whose pending choice the question has no words for, and says where to add them", async () => {
    const f = baseFrame("scry");
    for (const page of Object.values(f.pages)) (page as { engine: { pending: string | null } }).engine.pending = "discardOne";
    const ctx = plantRoot(t.ctx, "unaskable", [baseFrame("exhaust"), f]);
    const events: string[] = [];
    const pool = ["a", "b", "c"].map((id) => model(id, events));
    const r = await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool, camera: camera(events) });
    expect([r.code, r.pages, r.asked]).toEqual([1, 5, 15]);
    expect(r.unaskable[0]).toBe("run/greedy/regular/1057018/268 @1024x768: the question has no words for the pending choice discardOne: add them to CHOICES in harness/readers/questions.ts");
    expect(events.some((e) => e.includes("1057018"))).toBe(false);
  });

  it("asks a sample of the pages when told, picked by a hash of each page's name", async () => {
    const ctx = plantRoot(t.ctx, "sample", [baseFrame("exhaust"), baseFrame("scry")]);
    const events: string[] = [];
    const pool = ["a", "b", "c"].map((id) => model(id, events));
    const r = await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool, camera: camera(events), sample: 4 });
    expect([r.frames, r.pages, r.asked]).toEqual([10, 4, 12]);
    const again = await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool, camera: camera([]), sample: 4 });
    expect(again.asked).toBe(0);
  });
});

describe("several pages in one call", () => {
  it("is used by a reader whose answers on the calibration pictures, asked together, agree, and by no other", async () => {
    const ctx = plantRoot(t.ctx, "together", [baseFrame("exhaust"), baseFrame("scry")]);
    const events: string[] = [];
    const lines: string[] = [];
    const pool = [model("each", events, sees, { many: "each" }), model("leans", events, sees, { many: "leans" }), model("one", events)];
    const r = await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool, camera: camera(events), log: (l) => lines.push(l) });
    expect([r.code, r.asked]).toEqual([0, 30]);
    expect(lines.find((l) => l.startsWith("  each, "))).toBe("  each, the calibration pictures in one call: agrees (every frame as one a call), 1.5 s and 9000 tokens in; asks up to 5 pages a call");
    expect(lines.find((l) => l.startsWith("  leans, "))).toMatch(/^ {2}leans, the calibration pictures in one call: does not agree \(.*the tray over the hand \(an exhaust choice\): hand is seen.*\), 1\.5 s and 9000 tokens in; asks one page a call$/);
    // The trial (one call of the four calibration pictures), then the ten pages in two calls.
    expect(events.filter((e) => e.startsWith("call each"))).toEqual(["call each", "call each", "call each", "call each", "call each x4", "call each x5", "call each x5"]);
    expect(events.filter((e) => e === "call leans")).toHaveLength(4 + 10);
    // A call of several pages holds as many frames as it can: here both, in each call, not one frame's sizes.
    const held = events.filter((e) => e.startsWith("held ")).map((e) => e.slice(5).split("|"));
    expect(held.map((h) => h.length)).toEqual([5, 5]);
    for (const h of held) expect(new Set(h.map((at) => at.split(" @")[0])).size, h.join(", ")).toBe(2);
    expect((await firstLook.run(NO_GAME, { ...ctx, plant: null })).state).toBe("pass");
  });
});

describe("the cache's place", () => {
  it("is the game's own folder, which the graphics lane holds", async () => {
    const { lanePaths } = await import("../../run/lanes.ts");
    expect(readersDir("/y", "g")).toBe("/y/games/g/readers");
    expect(lanePaths("graphics", "g")).toContain("yard/games/g/readers/**");
  });
});
