// The standing screen checks that read frame facts (BUILD.md S2): each fails its plants on the planted page alone and
// passes the same frame unplanted, and the two cases S1 left open are decided as the check says.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { FrameFactsV1 as FrameFacts } from "../facts.ts";
import type { Mutable } from "../../../plants/screen/base.ts";
import { baseFrame, plantRoot } from "../../../plants/screen/base.ts";
import clipping, { POINTER, clipping as clippingOf } from "../clipping.check.ts";
import pendingChoice from "../pending-choice.check.ts";
import glyphs from "../glyphs.check.ts";
import wordsFight from "../words-at-rest-fight.check.ts";
import wordsOther from "../words-at-rest.check.ts";
import clippedMoveOn, { SIZE as CLIPPED_SIZE } from "../../../plants/screen/clipped-move-on.plant.ts";
import clippedByFrame from "../../../plants/screen/clipped-by-frame.plant.ts";
import handCovered from "../../../plants/screen/hand-covered.plant.ts";
import noVisibleCause from "../../../plants/screen/no-visible-cause.plant.ts";
import choicePanelHidden from "../../../plants/screen/choice-panel-hidden.plant.ts";
import wordsWall from "../../../plants/screen/words-wall.plant.ts";
import wordsBoard from "../../../plants/screen/words-board.plant.ts";
import intentAsWords from "../../../plants/screen/intent-as-words.plant.ts";
import statusWithoutCount from "../../../plants/screen/status-without-count.plant.ts";
import type { TestRoot } from "./ctx.ts";
import { faultsOf, onFrames, onPlant, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => void (t = testRoot()));
afterEach(() => t.remove());

describe("screen.clipping", () => {
  it("fails facts with a control outside the window, at that size and no other", async () => {
    const v = await onPlant(clipping, clippedMoveOn, t.ctx);
    expect(v.state).toBe("fail");
    expect(faultsOf(v)).toEqual([`screen.clipped run/careless/hard/1056024/148 @${CLIPPED_SIZE}`]);
    expect(v.faults![0]!.message).toMatch(/END TURN.* stands past the window's right edge/);
  });

  it("fails a control cut by the frame around it inside the window", async () => {
    const v = await onPlant(clipping, clippedByFrame, t.ctx);
    expect(faultsOf(v)).toEqual(["screen.clipped run/careless/hard/1056024/148 @1440x900"]);
    expect(v.faults![0]!.message).toMatch(/is cut by a frame around it/);
  });

  it("passes the same turn unplanted, and says what it allowed", async () => {
    const v = await onFrames(clipping, t.ctx, [baseFrame("turnStart")]);
    expect(v.state).toBe("pass");
    expect(v.examined).toBe(5);
    expect(v.evidence).toMatch(/allowed on \d+ pages: a picture with a hover label/);
  });

  it("allows a waiting figure the stage stands mostly past the edge, and says why", async () => {
    // The Bootlegger at 1024 by 768 on this wave: 42 of 149 px in view, the least on the trunk.
    const wave = baseFrame("wave");
    const page = wave.pages["1024x768"]!;
    const r = clippingOf(page);
    expect(r.faults).toEqual([]);
    const figure = page.controls.find((c) => c.attrs["stander"] === "waiting" && c.box.x + c.box.w > page.page.window.w);
    expect(figure).toBeDefined();
    expect(r.allowed).toContainEqual({ control: figure!.id, reason: "picture" });
    const v = await onFrames(clipping, t.ctx, [wave]);
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/framing, not a clipped control/);
  });

  it("fails a picture cut to less than a pointer's target", async () => {
    const wave = baseFrame("wave");
    const page = wave.pages["1024x768"] as Mutable<FrameFacts>;
    const figure = page.controls.find((c) => c.attrs["stander"] === "waiting" && c.box.x + c.box.w > page.page.window.w)!;
    figure.box.x = page.page.window.w - (POINTER - 4);
    figure.seen = { x: figure.box.x, y: figure.box.y, w: POINTER - 4, h: figure.box.h };
    const r = clippingOf(page);
    expect(r.faults.map((x) => x.control)).toEqual([figure.id]);
    expect(r.faults[0]!.message).toMatch(/less than 24 by 24 px of it is left to point at/);
  });

  it("allows Study's buttons scrolled below the window, and says why", async () => {
    const study = baseFrame("study");
    for (const size of ["1024x768", "1280x720", "2560x1440"]) {
      const r = clippingOf(study.pages[size]!);
      expect(r.faults, size).toEqual([]);
      expect(r.allowed.some((a) => a.reason === "scrolled" && a.control.startsWith("action:upgrade:")), size).toBe(true);
    }
    const v = await onFrames(clipping, t.ctx, [study]);
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/scrolled out of view inside a scroller that ends inside the window/);
  });

  it("fails a button in a scroller when nothing shows the scroller ending inside the window", async () => {
    const study = baseFrame("study");
    const page = study.pages["1024x768"] as Mutable<FrameFacts>;
    const { h } = page.page.window;
    // Every upgrade the window cuts now reaches the window's bottom: the scroller runs past the window.
    for (const c of page.controls)
      if (c.scroller && c.box.y + c.box.h > h) {
        c.seen = { x: c.box.x, y: c.box.y, w: c.box.w, h: h - c.box.y };
        c.clip = "both";
      }
    const r = clippingOf(page);
    expect(r.faults.length).toBeGreaterThan(0);
    expect(r.faults[0]!.message).toMatch(/nothing on the page shows the scroller ending inside the window on the bottom/);
  });

  it("is untrusted on facts of another client build than the one under the root", async () => {
    const ctx = plantRoot(t.ctx, "stale-build", [baseFrame("turnStart")]);
    mkdirSync(join(ctx.root, "packages", "client", "dist"), { recursive: true });
    writeFileSync(join(ctx.root, "packages", "client", "dist", "index.html"), "<!doctype html><title>another build</title>");
    const v = await clipping.run({} as never, ctx);
    expect(v.state).toBe("untrusted");
    expect(v.evidence).toMatch(/the facts are of client build .*, the client under the root is .*: run `pnpm gfx`/);
  });

  // Regression (2026-12-08, the X5 check): another game's facts copied into this game's folder, with no build under
  // the root to compare, were read as this game's pages and every check passed on them.
  it("is untrusted on facts whose index names another game", async () => {
    const ctx = plantRoot(t.ctx, "other-game", [baseFrame("turnStart")]);
    const file = join(ctx.root, "loops", ".cache", "four-dollars", "facts", "index.json");
    writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, "utf8")), game: "stub" }));
    const v = await clipping.run({} as never, ctx);
    expect([v.state, v.evidence]).toEqual(["untrusted", "the facts are stub's pages, not four-dollars's: run pnpm gfx --game four-dollars"]);
    writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, "utf8")), game: "four-dollars" }));
    expect((await clipping.run({} as never, ctx)).examined).toBe(5);
  });

  it("is blind for a game no client draws, and with no facts, saying which", async () => {
    const other = testRoot("anchor");
    try {
      const v = await clipping.run({} as never, other.ctx);
      expect([v.state, v.evidence]).toEqual(["blind", "anchor has no client: yard/games/anchor/game.json names none, so no page of it is drawn"]);
    } finally {
      other.remove();
    }
    const v = await clipping.run({} as never, t.ctx);
    expect(v.state).toBe("blind");
    expect(v.evidence).toMatch(/^no frame facts for four-dollars: run pnpm gfx --game four-dollars/);
  });

  // Regression (X5.1): the facts were one folder for every game, and every check pinned to the first game, so a second
  // game's pages could never be read and its checks said "examined 0" with no cause past the pin.
  it("reads the facts of the game it is run on, from that game's folder alone", async () => {
    const ctx = plantRoot(t.ctx, "per-game", [baseFrame("turnStart")]);
    expect(existsSync(join(ctx.root, "loops", ".cache", "four-dollars", "facts", "index.json"))).toBe(true);
    expect((await clipping.run({} as never, ctx)).examined).toBe(5);
    const probe = await clipping.run({} as never, { ...ctx, gameId: "probe" });
    expect(probe.state).toBe("blind");
  });
});

describe("screen.pending-choice", () => {
  it("fails a planted overlay over the hand", async () => {
    const v = await onPlant(pendingChoice, handCovered, t.ctx);
    expect(v.state).toBe("fail");
    expect(new Set(faultsOf(v))).toEqual(new Set(["screen.hand-covered run/newcomer/regular/1056129/477 @1440x900"]));
    expect(v.faults!.length).toBe(4);
  });

  it("fails a disabled control with no visible cause", async () => {
    const v = await onPlant(pendingChoice, noVisibleCause, t.ctx);
    expect(faultsOf(v)).toEqual(["screen.no-visible-cause run/careless/hard/1056024/148 @1280x720"]);
    expect(v.faults![0]!.message).toMatch(/only its tooltip does: "Finish the choice first."/);
  });

  // Regression (wave 2a integration): with the drawn-words test removed from `visibleCause`, every test stayed green.
  // aria-describedby can point at an element that is not drawn (a tooltip's body, a hidden note); its words count
  // as a cause only when they are on the screen at rest.
  it("counts a described cause only when its words are drawn on the screen", async () => {
    const f = baseFrame("turnStart");
    const page = f.pages["1280x720"] as Mutable<FrameFacts>;
    const end = page.controls.find((c) => c.moveOn === "end-turn")!;
    end.disabled = true;
    end.why = ["described: Finish the choice first."];
    const hidden = await onFrames(pendingChoice, t.ctx, [f], "described-hidden");
    expect(faultsOf(hidden)).toEqual(["screen.no-visible-cause run/careless/hard/1056024/148 @1280x720"]);
    const drawnRun = page.text.find((x) => x.kind !== "tooltip" && x.text.trim().split(/\s+/).length >= 2)!;
    end.why = [`described: ${drawnRun.text}`];
    expect((await onFrames(pendingChoice, t.ctx, [f], "described-drawn")).state).toBe("pass");
  });

  it("fails a pending choice whose panel is not drawn", async () => {
    const v = await onPlant(pendingChoice, choicePanelHidden, t.ctx);
    expect(faultsOf(v).sort()).toEqual(["screen.choice-unseen run/newcomer/regular/1056129/477 @1024x768", "screen.no-visible-cause run/newcomer/regular/1056129/477 @1024x768"]);
  });

  it("passes the choices as the trunk draws them: END TURN waits with the prompt on screen; undo is listed", async () => {
    const v = await onFrames(pendingChoice, t.ctx, [baseFrame("exhaust"), baseFrame("scry"), baseFrame("turnStart")]);
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/10 pages with a pending choice/);
    expect(v.evidence).toMatch(/disabled and listed, not failed \(they move nothing on\): Z \(Nothing to undo\)/);
  });

  // The trunk's own fault (notes/harness-S2.notes.md): a lead's FOLLOW greyed with its reason only on hover.
  it("fails the case file's FOLLOW, disabled with its reason only in its tooltip", async () => {
    const v = await onFrames(pendingChoice, t.ctx, [baseFrame("caseFile")]);
    expect(v.state).toBe("fail");
    expect(faultsOf(v).length).toBe(5);
    expect(v.faults![0]!.message).toBe('"FOLLOW" is disabled and nothing on the screen says why; only its tooltip does: "Another lead must be followed today."');
  });
});

describe("screen.words-at-rest-fight and screen.words-at-rest", () => {
  it("fails a wall of words on the fight screen, against the target's count", async () => {
    const v = await onPlant(wordsFight, wordsWall, t.ctx);
    expect(faultsOf(v)).toEqual(["screen.words-at-rest run/careless/hard/1056024/148 @1440x900", "screen.words-at-rest run/careless/hard/1056024/148 @1440x900"]);
    expect(v.faults![0]!.message).toMatch(/^63 words at rest on the fight screen, over 30/);
    expect(v.faults![1]!.message).toMatch(/^a block of 40 words/);
  });

  it("passes the fight unplanted", async () => {
    expect((await onFrames(wordsFight, t.ctx, [baseFrame("turnStart"), baseFrame("scry")])).state).toBe("pass");
  });

  it("lists, and blocks nothing, a screen between fights over its budget", async () => {
    const v = await onPlant(wordsOther, wordsBoard, t.ctx);
    expect(wordsOther.cls).toBe("advisory");
    expect(v.state).toBe("fail");
    expect(v.entries!.map((e) => e.path)).toEqual([expect.stringMatching(/^run\/expert\/regular\/1056045\/346#file @1920x1080: \d+ words on file over 90/)]);
    expect((await onFrames(wordsOther, t.ctx, [baseFrame("caseFile")])).state).toBe("pass");
  });
});

describe("screen.glyphs", () => {
  it("fails an intent written in words and a status with no count away from its owner", async () => {
    expect(faultsOf(await onPlant(glyphs, intentAsWords, t.ctx))).toEqual(["screen.glyph run/careless/hard/1056024/148 @1440x900"]);
    const v = await onPlant(glyphs, statusWithoutCount, t.ctx);
    expect(v.faults!.map((f) => f.message)).toEqual(["the status exposed of 2 shows no count", "the status exposed of enemy 2 is not drawn under it"]);
  });

  it("passes the trunk's intents and statuses", async () => {
    expect((await onFrames(glyphs, t.ctx, [baseFrame("turnStart"), baseFrame("exhaust"), baseFrame("wave")])).state).toBe("pass");
  });
});
