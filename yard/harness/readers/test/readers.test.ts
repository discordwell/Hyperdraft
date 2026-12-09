// The readers (BUILD.md S2: "A reader that passes the planted tray is replaced. Verdicts are cached by frame hash, and
// no model call runs inside a loop's budget."), proved with the scripted readers.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import firstLook from "../../checks/screen/first-look.check.ts";
import { factsSubdir, openFacts } from "../../checks/screen/facts.ts";
import type { FrameFactsV1 as FrameFacts } from "../../checks/screen/facts.ts";
import type { Mutable } from "../../plants/screen/base.ts";
import { baseFrame, plantRoot } from "../../plants/screen/base.ts";
import { layTray } from "../../plants/screen/hand-covered.plant.ts";
import firstLookTray from "../../plants/screen/first-look-tray.plant.ts";
import firstLookUnread from "../../plants/screen/first-look-unread.plant.ts";
import firstLookForged from "../../plants/screen/first-look-forged.plant.ts";
import firstLookStale, { pictureOf, withLook } from "../../plants/screen/first-look-stale.plant.ts";
import firstLookCopied from "../../plants/screen/first-look-copied.plant.ts";
import { keyFile } from "../sign.ts";
import type { TestRoot } from "../../checks/screen/test/ctx.ts";
import { NO_GAME, onPlant, testRoot } from "../../checks/screen/test/ctx.ts";
import { openCache } from "../cache.ts";
import { calibrate, calibrationFrames } from "../calibrate.ts";
import { frameKey } from "../frames.ts";
import { lookIn } from "../look.ts";
import { FIRST_LOOK } from "../questions.ts";
import { FAULTY, HONEST, SCRIPTED_POOL, asked } from "../scripted.ts";
import { main as stageMain, readerStage } from "../stage.ts";

let t: TestRoot;
beforeEach(() => void (t = testRoot()));
afterEach(() => t.remove());

describe("calibration", () => {
  it("trusts each honest reader: the known-good frames read, the tray and the wall do not", async () => {
    for (const r of HONEST) {
      const c = await calibrate(r, FIRST_LOOK, calibrationFrames(FIRST_LOOK), "run");
      expect(c.frames.map((f) => [f.name, f.got]), r.id).toEqual(c.frames.map((f) => [f.name, f.expect]));
      expect(c.trusted).toBe(true);
    }
  });

  it("replaces a reader that passes the planted tray, one that passes the wall, and one that fails a good frame", async () => {
    const ctx = plantRoot(t.ctx, "stage", [baseFrame("exhaust"), baseFrame("scry")]);
    const r = await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool: SCRIPTED_POOL });
    expect(r.trusted.map((c) => c.reader)).toEqual(HONEST.map((x) => x.id));
    expect(r.replaced).toEqual([
      { reader: `${FAULTY.passesTray.id}@scripted-1`, why: 'passed the plant "the tray over the hand (an exhaust choice)"' },
      { reader: `${FAULTY.passesWall.id}@scripted-1`, why: 'passed the plant "a wall of words (a scry choice)"' },
      { reader: `${FAULTY.failsGood.id}@scripted-1`, why: expect.stringMatching(/^failed the known-good frame "an exhaust choice, as the trunk draws it" \(the hand reads as hidden\)/) },
    ]);
    // The replaced readers read no frame of the game: only the calibration frames.
    const cache = openCache(ctx.root, ctx.gameId, { sign: true });
    const got = await openFacts(ctx);
    if (!("set" in got)) throw new Error(got.why);
    for (const page of got.set.pages()) {
      const who = [...cache.answers(FIRST_LOOK.id, frameKey(page.frame.hash, page.size, page.facts), lookIn(page.facts)).keys()];
      expect(who.sort()).toEqual(HONEST.map((x) => `${x.id}@scripted-1`).sort());
    }
  });
});

describe("the cache", () => {
  it("is keyed by the frame's hash: a second stage asks nothing, and a frame drawn differently is asked again", async () => {
    const ctx = plantRoot(t.ctx, "cached", [baseFrame("exhaust")]);
    const first = await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool: HONEST });
    expect([first.frames, first.asked, first.cached]).toEqual([5, 15, 0]);
    const again = await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool: HONEST });
    expect([again.asked, again.cached]).toEqual([0, 15]);
    // The same frame drawn with a tray over the hand at one size is another picture: that page alone is asked again.
    const file = join(ctx.root, factsSubdir(ctx.gameId), "0-1440x900.json");
    const page = JSON.parse(readFileSync(file, "utf8")) as Mutable<FrameFacts>;
    layTray(page);
    writeFileSync(file, JSON.stringify(page));
    const changed = await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool: HONEST });
    expect([changed.asked, changed.cached]).toEqual([3, 12]);
    expect(openCache(ctx.root, ctx.gameId).size).toBe(18);
  });

  it("keys a page by what is drawn, not by the client build that drew it", () => {
    const f = baseFrame("exhaust");
    const page = f.pages["1440x900"]!;
    const k = frameKey(f.hash, "1440x900", page);
    expect(frameKey(f.hash, "1440x900", { ...page, build: "another build" })).toBe(k);
    expect(frameKey(f.hash, "1024x768", page)).not.toBe(k);
    const covered = structuredClone(page) as Mutable<FrameFacts>;
    layTray(covered);
    expect(frameKey(f.hash, "1440x900", covered)).not.toBe(k);
  });
});

describe("screen.first-look reads the cache and calls no reader", () => {
  it("is untrusted until two readers passed calibration, and asks no reader", async () => {
    const ctx = plantRoot(t.ctx, "empty", [baseFrame("exhaust")]);
    const before = asked.count;
    const v = await firstLook.run(NO_GAME, ctx);
    expect(v.state).toBe("untrusted");
    expect(v.evidence).toMatch(/0 model readers passed calibration .* 2 must decide/);
    expect(asked.count).toBe(before);
  });

  it("passes frames two trusted readers say read, and fails the planted tray though an untrusted reader passed it", async () => {
    const ok = plantRoot(t.ctx, "reads", [baseFrame("exhaust"), baseFrame("scry")]);
    await readerStage({ root: ok.root, gameId: ok.gameId, question: FIRST_LOOK, pool: HONEST });
    const before = asked.count;
    expect((await firstLook.run(NO_GAME, ok)).state).toBe("pass");
    expect(asked.count).toBe(before);
    const v = await onPlant(firstLook, firstLookTray, t.ctx);
    expect(v.faults!.map((f) => `${f.code} ${f.path}`)).toEqual(["screen.first-look run/newcomer/regular/1056129/477 @1440x900"]);
    expect(v.faults![0]!.message).toMatch(/does not read \(3 of 3 trusted readers\): the hand reads as hidden/);
  });

  it("counts no answer of a reader that was not trusted, whatever it says", async () => {
    const f = baseFrame("exhaust");
    const ctx = plantRoot(t.ctx, "untrusted-answers", [f]);
    const cache = openCache(ctx.root, ctx.gameId, { sign: true });
    const run = `${f.pages["1440x900"]!.build}+plant:untrusted-answers`;
    const frames = calibrationFrames(FIRST_LOOK);
    for (const r of [HONEST[0]!, HONEST[1]!, FAULTY.passesTray, FAULTY.passesWall]) cache.putCalibration(await calibrate(r, FIRST_LOOK, frames, run));
    // One trusted reader and both untrusted ones answered each page "reads": three yeses, one of them trusted.
    const yes = { turn: "yours", asked: "exhaustFromHand", hand: "seen", glance: "clear" };
    for (const [size, page] of Object.entries(f.pages))
      for (const r of [HONEST[0]!, FAULTY.passesTray, FAULTY.passesWall]) cache.put({ key: frameKey(f.hash, size, page), question: FIRST_LOOK.id, reader: r.id, version: r.version, answer: yes, at: "", look: lookIn(page) });
    const v = await firstLook.run(NO_GAME, ctx);
    expect(v.faults!.map((x) => x.message)).toEqual(Array(5).fill("no verdict: 1 trusted readers answered this frame as drawn"));
  });

  // The HD check (2026-12-09): a stage whose reader did not answer seats the next one, and a later stage on the same
  // build seats the first again, so four trusted calibrations stand on file and the check counts all four. Two of
  // four saying "reads" passed a page the other two failed.
  it("gives no verdict when the trusted readers split evenly", async () => {
    const f = baseFrame("exhaust");
    const ctx = plantRoot(t.ctx, "even-split", [f]);
    const cache = openCache(ctx.root, ctx.gameId, { sign: true });
    const run = `${f.pages["1440x900"]!.build}+plant:even-split`;
    const four = [...HONEST, { ...HONEST[0]!, id: "honest-fourth" }];
    for (const r of four) cache.putCalibration(await calibrate(r, FIRST_LOOK, calibrationFrames(FIRST_LOOK), run));
    const yes = { turn: "yours", asked: "exhaustFromHand", hand: "seen", glance: "clear" };
    const no = { ...yes, hand: "hidden" };
    for (const [size, page] of Object.entries(f.pages))
      four.forEach((r, i) => cache.put({ key: frameKey(f.hash, size, page), question: FIRST_LOOK.id, reader: r.id, version: r.version, answer: i < 2 ? yes : no, at: "", look: lookIn(page) }));
    const v = await firstLook.run(NO_GAME, ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((x) => `${x.code} ${x.message}`)).toEqual(Array(5).fill("screen.no-verdict no verdict: the trusted readers split 2 to 2"));
  });

  // The HD notes (2026-12-09): the graphics lane's seat writes the readers' folder, so an answer typed into it counted.
  it("counts no answer typed into the folder: one unsigned, one signed and then edited", async () => {
    const v = await onPlant(firstLook, firstLookForged, t.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code)).toEqual(["screen.first-look"]);
    expect(v.evidence).toMatch(/[1-9]\d* lines on file not signed for \S+ by this machine.s reader stage, not counted/);
  });

  // The HE check (2026-12-09), on the real path: a hand filtered to 12% after a first read kept its old answers.
  it("counts no answer given on a picture the page no longer shows, and the stage asks it again", async () => {
    const v = await onPlant(firstLook, firstLookStale, t.ctx);
    expect(v.state).toBe("fail");
    expect(new Set(v.faults!.map((f) => f.code))).toEqual(new Set(["screen.no-verdict"]));
    const made = await firstLookStale.make(NO_GAME, t.ctx);
    const again = await readerStage({ root: made.ctx.root, gameId: made.ctx.gameId, question: FIRST_LOOK, pool: HONEST });
    expect([again.asked, again.cached]).toEqual([15, 0]);
    expect((await firstLook.run(NO_GAME, made.ctx)).state).toBe("pass");
    // Asked once: a stage after that asks nothing.
    expect((await readerStage({ root: made.ctx.root, gameId: made.ctx.gameId, question: FIRST_LOOK, pool: HONEST })).asked).toBe(0);
  });

  it("keeps an answer for a page drawn again with noise under the tolerance", async () => {
    const f = withLook(baseFrame("exhaust"), 1);
    const ctx = plantRoot(t.ctx, "look-noise", [f]);
    await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool: HONEST });
    // Every pixel of the hand moved by a few levels: anti-aliasing's order of noise, not a veil.
    const { lookOf } = await import("../look.ts");
    const dir = join(ctx.root, factsSubdir(ctx.gameId));
    const index = JSON.parse(readFileSync(join(dir, "index.json"), "utf8")) as { frames: { files: Record<string, string> }[] };
    for (const [size, file] of Object.entries(index.frames[0]!.files)) writeFileSync(join(dir, file), JSON.stringify({ ...f.pages[size], look: lookOf(pictureOf(f.pages[size]!, 0.97)) }));
    expect((await firstLook.run(NO_GAME, ctx)).state).toBe("pass");
    expect((await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool: HONEST })).asked).toBe(0);
  });

  // The HE check (2026-12-09): the fixture's signed answers, copied into a planted game's folder, passed its first look.
  it("counts no answer signed for another game, copied into the folder", async () => {
    const v = await onPlant(firstLook, firstLookCopied, t.ctx);
    expect(v.state).toBe("fail");
    expect(new Set(v.faults!.map((f) => f.code))).toEqual(new Set(["screen.no-verdict"]));
    expect(v.evidence).toMatch(/[1-9]\d* lines on file not signed for \S+ by this machine's reader stage, not counted/);
  });

  // Answers on file from before the signature named the game and the answer its picture: not counted, asked once.
  it("asks again, once, a page whose answers were signed before they named their game and picture", async () => {
    const ctx = plantRoot(t.ctx, "old-lines", [baseFrame("exhaust")]);
    await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool: HONEST });
    const { readersDir } = await import("../cache.ts");
    const { signerAt } = await import("../sign.ts");
    const signer = signerAt(keyFile(ctx.root), false)!;
    const file = join(readersDir(ctx.root, ctx.gameId), "answers.jsonl");
    // Each line as the stage signed it before HF: no game, no look.
    const lines = readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => {
      const { sig: _s, game: _g, look: _l, ...rest } = JSON.parse(l) as Record<string, unknown>;
      return JSON.stringify({ ...rest, sig: signer.sign(rest) });
    });
    writeFileSync(file, `${lines.join("\n")}\n`);
    const v = await firstLook.run(NO_GAME, ctx);
    expect(v.state).toBe("fail");
    expect(v.evidence).toMatch(/15 lines signed before answers named their game and picture, not counted/);
    const again = await readerStage({ root: ctx.root, gameId: ctx.gameId, question: FIRST_LOOK, pool: HONEST });
    expect(again.asked).toBe(15);
    expect((await firstLook.run(NO_GAME, ctx)).state).toBe("pass");
  });

  it("counts nothing signed with another machine's key, and says so", async () => {
    const ok = plantRoot(t.ctx, "other-machine", [baseFrame("exhaust")]);
    await readerStage({ root: ok.root, gameId: ok.gameId, question: FIRST_LOOK, pool: HONEST });
    expect((await firstLook.run(NO_GAME, ok)).state).toBe("pass");
    writeFileSync(keyFile(ok.root), `${"ab".repeat(32)}\n`);
    const v = await firstLook.run(NO_GAME, ok);
    expect(v.state).toBe("untrusted");
    expect(v.evidence).toMatch(/lines on file not signed for \S+ by this machine's reader stage/);
    // The stage asks again what no longer verifies.
    const again = await readerStage({ root: ok.root, gameId: ok.gameId, question: FIRST_LOOK, pool: HONEST });
    expect(again.asked).toBeGreaterThan(0);
    expect((await firstLook.run(NO_GAME, ok)).state).toBe("pass");
  });

  it("fails a frame with no verdict and does not call a reader for one", async () => {
    const made = await firstLookUnread.make(NO_GAME, t.ctx);
    const before = asked.count;
    const v = await firstLook.run(made.game, made.ctx);
    expect(asked.count).toBe(before);
    expect(new Set(v.faults!.map((f) => f.code))).toEqual(new Set(["screen.no-verdict"]));
    expect(v.faults!.map((f) => f.path)).toEqual(["1024x768", "1280x720", "1440x900", "1920x1080", "2560x1440"].map((s) => `run/greedy/regular/1057018/268 @${s}`));
  });

  // Regression (wave 2a integration): the check's own evidence says to run the reader stage, and the stage wrote the
  // scripted readers' answers into this tree's runs/, after which screen.first-look trusted them as a panel.
  it("the reader stage writes no scripted answer into this tree's games", async () => {
    const tree = fileURLToPath(new URL("../../../", import.meta.url));
    const readers = join(tree, "games", "four-dollars", "readers");
    const before = existsSync(readers);
    expect(await stageMain(["--root", tree, "--scripted"])).toBe(2);
    expect(existsSync(readers)).toBe(before);
  });

  // HD (2026-12-08): the scripted readers pass calibration by design. On the game itself (no plant) the check counts
  // only model readers, so a scripted panel written anywhere leaves it untrusted.
  it("is untrusted on the game itself when only scripted readers passed calibration", async () => {
    const planted = plantRoot(t.ctx, "scripted-only", [baseFrame("exhaust"), baseFrame("scry")]);
    await readerStage({ root: planted.root, gameId: planted.gameId, question: FIRST_LOOK, pool: HONEST });
    expect((await firstLook.run(NO_GAME, planted)).state).toBe("pass");
    const v = await firstLook.run(NO_GAME, { ...planted, plant: null });
    expect(v.state).toBe("untrusted");
    expect(v.evidence).toMatch(/^0 model readers passed calibration .* \(and 3 scripted, which judge no game\)/);
  });

  it("imports no reader: only the cache, the frame hash and the question", () => {
    const of = (f: string) => [...readFileSync(new URL(`../../checks/screen/${f}`, import.meta.url), "utf8").matchAll(/^import .* from "([^"]+)";$/gm)].map((m) => m[1]!).filter((p) => p.includes("readers/"));
    expect(of("first-look.check.ts")).toEqual(["../../readers/questions.ts"]);
    expect(of("intro-read.check.ts")).toEqual(["../../readers/intro.ts"]);
    expect(of("readers-verdict.ts")).toEqual(["../../readers/types.ts", "../../readers/cache.ts", "../../readers/frames.ts", "../../readers/look.ts"]);
  });
});
