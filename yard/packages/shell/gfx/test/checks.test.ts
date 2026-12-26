// The checks that look at a game's pictures: what each of them once passed, or blamed, and should not have. Each on a
// small page or recording made wrong on purpose.

import type { Page } from "@playwright/test";
import { describe, expect, it } from "vitest";
import { allWell } from "../card-manners.ts";
import type { Pixels } from "../cover.ts";
import { shownOf } from "../cover.ts";
import { perform } from "../drive.ts";
import { controlsMissing, frameProblems } from "../run.ts";
import type { StageFrame, StageTrack } from "../stage-contract.ts";
import { fallbackFaults, replayDiffers, unbeatenMoves } from "../stage-contract.ts";

// 2026-12-24: no hand of Put It Down could be laid, and its report ended in "nothing is covered, cut, too small or jumps".
it("all is well only of what was looked at", () => {
  const read = { hands: [5, 8], lists: ["deck"], found: [] };
  expect(allWell(read)).toMatch(/^nothing is/);
  expect(allWell({ ...read, hands: [] })).toMatch(/in its lists$/);
  expect(allWell({ ...read, hands: [], lists: [] })).toBeNull();
});

// 2026-12-19: a shop's removals are drawn once their opener is pressed, and Delve's phone run failed at it. 2026-12-20: an
// opener that was hidden passed.
it("a legal action is missing by name where neither its control nor one that opens it is drawn", () => {
  const read = (on: boolean, drawn: readonly number[] | null) => ({ kind: "service", controls: [{ key: "removeCard:4", at: "[data-its-own]", on, via: drawn === null ? null : [{ sel: "[data-opener]", drawn }] }] });
  expect(controlsMissing(read(false, [0]))).toEqual([]);
  expect(controlsMissing(read(true, []))).toEqual([]);
  expect(controlsMissing(read(false, []))).toEqual([expect.stringMatching(/^removeCard:4 .*\[data-its-own\].*\[data-opener\]/)]);
  expect(controlsMissing(read(false, null))).toEqual([expect.stringMatching(/^removeCard:4 .*\[data-its-own\]/)]);
});

// 2026-12-23: a new fight called its squares otherwise than the game's drags did, and the lockstep waited two minutes for
// each card before it took it another way, with no word why.
it("a drag to a place the page has not fails at once, and names the place", { timeout: 2000 }, async () => {
  const drag = { kind: "drag", from: "[data-card-uid='3']", to: "[data-drop='sq-2']" };
  const page = {
    evaluate: async (_: unknown, asked: unknown) => (asked === "play:3" ? drag : Array.isArray(asked) ? { x: 1, y: 1, dx: 0, dy: 0 } : "fight"),
    locator: (at: string) => ({ count: async () => (at === drag.from ? 1 : 0), first: () => ({ boundingBox: () => new Promise(() => undefined) }) }),
  } as unknown as Page;
  await expect(perform(page, "play:3")).rejects.toThrow(/\[data-drop='sq-2'\].*nothing on the fight page/);
});

// 2026-12-11: every frame held where a blow lands failed, whatever the page drew.
it("a frame held in the middle of a step is not held to the numbers after it", () => {
  const got = { said: [], loads: [], page: ["truth: fright:e1 shows 5, the engine says 6", "words: 31 words at rest"], missing: ["play:8 is legal and its control is not on the fight page"] };
  expect(frameProblems({ tags: ["moment:endTurn:hold"] }, got)).toEqual(["words: 31 words at rest"]);
  expect(frameProblems({ tags: ["page:fight"] }, got)).toHaveLength(3);
});

// 2026-12-09: a choice whose cards had their words under a bar passed, for half a card is still half as bright.
it("a card whose words lie under a bar counts as covered, and one with a badge on its corner does not", () => {
  const W = 200, H = 170, box = { x: 40, y: 0, w: 120, h: H };
  const photo = (over: (x: number, y: number) => number | null): Pixels => {
    const rgba = new Uint8Array(W * H * 4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const [cx, cy] = [x - box.x, y - box.y], words = cy > 95 && cy < 160 && cy % 12 < 6 && cx > 10 && cx < 110, motif = cy > 30 && cy < 80 && cx > 20 && cx < 100;
      const v = cx < 0 || cx >= box.w ? 40 : (over(cx, cy) ?? (motif ? ((cx + cy) % 17 < 8 ? 30 : 90) : words ? ((cx * 7) % 5 < 3 ? 20 : 235) : 235 + ((cx * 3 + cy) % 4)));
      rgba.set([v, v, v, 255], (y * W + x) * 4);
    }
    return { width: W, height: H, rgba };
  };
  const bare = photo(() => null), shown = (over: (x: number, y: number) => number | null) => shownOf(photo(over), bare, [{ uid: 1, name: "a card", box, alpha: 1, layers: [] }])[0]!.shown;
  expect(shown(() => null)).toBe(1);
  expect(shown((_, y) => (y >= 77 ? 36 : null))).toBeLessThan(0.1);
  expect(shown((x, y) => (x >= 70 && y < 40 ? 200 : null))).toBeGreaterThan(0.9);
});

describe("a stage's recording", () => {
  const figure = (id: string, x: number) => ({ id, pose: "idle", x, y: 500, alpha: 1, box: { x: x - 50, y: 300, w: 100, h: 200 } });
  /** The hero steps out to the first foe and back while his attack plays, and the page rests; `e1` and `e2` stand where `foes` says. */
  const track = (hero: (i: number) => number = (i) => (i >= 2 && i <= 5 ? 300 : 200), foe: (i: number) => number = () => 1000): StageTrack => {
    const first = Array.from({ length: 12 }, (_, i): StageFrame => ({ figures: [figure("player", hero(i)), figure("e1", 800), figure("e2", foe(i))], cues: i === 0 ? 0 : 1, busy: i < 8 }));
    return { drawn: "2d", query: "", from: "fight", key: "play:1", stepMs: 50, first, second: first, cues: [{ beats: [{ beat: "attack", who: "player", at: ["e1"] }, { beat: "hit", who: "e1" }], at: 0, dur: 400, snap: false, replay: 1 }] };
  };
  const codes = (t: StageTrack): readonly string[] => unbeatenMoves(t).map((f) => f.code);

  it("passes where every move is told, and drawn the same twice", () => {
    expect([codes(track()), replayDiffers(track())]).toEqual([[], null]);
  });

  it("names a figure that moves untold, one that moves at rest, and one that a second playing draws elsewhere", () => {
    expect(codes(track(undefined, (i) => (i >= 4 ? 1010 : 1000)))).toEqual(["screen.stage-unbeaten-move"]);
    expect(codes(track((i) => (i === 11 ? 204 : 200)))).toEqual(["screen.stage-moves-at-rest"]);
    expect(replayDiffers({ ...track(), second: track((i) => (i === 4 ? 330 : 200)).first })).toMatch(/^frame 2 .*player/);
  });

  it("names whom the painted stage left out where the game's own may not draw", () => {
    const read = { how: "nowebgl", scene: ["player", "e1"], drawn: ["player", "e1"], theatre: false } as const;
    expect(fallbackFaults(read)).toBeNull();
    expect(fallbackFaults({ ...read, drawn: ["player"] })?.text).toMatch(/e1/);
  });
});
