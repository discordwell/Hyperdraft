// Her Shell as it stands on her. A blow that knocked some off blanked all of her for half a second: the rim of bare leaf
// under every figure was laid under the paint that comes off her too, over her (2026-12-23).

import { describe, expect, it } from "vitest";
import type { StageScene } from "../../../../packages/shell/src/game.ts";
import { Company } from "../stage/company.ts";
import { spared } from "../stage/paint.ts";

const scene = (shell: number, old: number): StageScene => ({ rect: { x: 0, y: 0, w: 1280, h: 720 }, backdrop: "ground/hanger-wood", figures: [{ id: "player", art: "hero", feet: { x: 300, y: 500 }, height: 400, faces: "right", mood: { full: shell / 30, old: old / 30 } }, { id: "e1", art: "enemy/trapjaw", feet: { x: 900, y: 500 }, height: 400, faces: "left", mood: {} }] }) as unknown as StageScene;
const hers = (c: Company, t: number) => c.at(t).looks.filter((l) => l.who === "player");

describe("her Shell on her body", () => {
  it("comes off her without her going with it", () => {
    const company = new Company();
    company.place(scene(20, 10), 0, false);
    company.snap();
    company.place(scene(10, 10), 1000, true);
    const [her, fell] = hers(company, 1100);
    expect(fell!.made!.fell).toBeDefined();
    expect(spared(fell!)).toBe(false);
    expect(spared(her!)).toBe(true);
  });
  it("hardens from below as her turn begins, its gold last, and stays so", () => {
    const company = new Company();
    company.place(scene(22, 15), 0, false);
    company.snap();
    expect(hers(company, 10)[0]!.made!.hard.map((k) => Math.round(k * 30))).toEqual([15, 15]);
    company.beat({ beat: "own", who: "player", move: "hardens", ms: 300 } as never, 1000, 300);
    const [blue, gold] = hers(company, 1150)[0]!.made!.hard;
    expect(blue).toBeGreaterThan(gold);
    // The step still plays, and its page says yet how it was.
    company.place(scene(22, 15), 1200, true);
    expect(hers(company, 1400)[0]!.made!.hard.map((k) => Math.round(k * 30))).toEqual([22, 22]);
  });
});
