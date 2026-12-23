// A wall of Wren's that hits a foe is seen to (2026-12-22, seen on the page): a hit does not say what dealt it, and the
// replay had Wren swing once for each hit of a wall's. The Works here are the engine's, and the stage plays them.

import { describe, expect, it } from "vitest";
import type { Beat } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { foeFight, type Row } from "../../test/helpers/foe-fight.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { STONE_FROM, STOPPED } from "../foe-looks.ts";
import { planOf } from "../plan.ts";
import type { Shape } from "../shape.tsx";
import { HERO, KEY, foeFigure } from "../shape.tsx";
import { courseNow, firingAt, wallsThrew } from "../table.tsx";

/** The Work of a row before one foe of 900, the Woken Bear unless named, as the shell lays it out. */
function plays(row: Row, level: "light" | "off" = "light", key = "bear") {
  const f = foeFight([{ key, hp: 900 }], row, { lit: true, len: row.length });
  const s = { inner: f.s, row: row.flatMap((r, at) => (r === null || (typeof r === "object" && "stands" in r) ? [] : [{ uid: f.uids[at]! as unknown as number, at }])) };
  const r = engine.step(s, KEY.work);
  if (!r.ok) throw new Error(r.reason);
  const [before, after] = [engine.observe(s), engine.observe(r.state)];
  const laid = layoutReplay<Shape>(engine.present(s), { shown: engine.shown(r.log, before, after), panels: [] }, { engine: { fold: engine.fold }, cues, obs: after, before, timing: { level, reach: () => 0 } } as never, "normal").cues;
  const beats: readonly Beat[] = laid.flatMap((c) => c.beats);
  const who = foeFigure(f.foes[0]!);
  /** Wren's blows (`her` and how many), each hit on the foe, each blow it stops, and each stone with the block it comes from, in order. */
  const told = beats.flatMap((b): (string | number)[] =>
    b.beat === "attack" && b.who === HERO ? [`her ${b.hits}`] : b.beat === "hit" && b.who === who ? ["hit"] : b.beat === "own" && b.who === who && b.move === STONE_FROM ? [b.n!] : b.beat === "own" && b.move === STOPPED ? ["stopped"] : [],
  );
  return { told, laid, uids: f.uids.map((u) => u as unknown as number), before, blows: beats.flatMap((b) => (b.beat === "pose" && b.who === HERO ? [planOf(b)?.blows.length ?? 0] : [])) };
}
const turf = (health: number) => ({ stands: { kind: "turf" as const, health } });
const drystone = { stands: { kind: "wall" as const, health: 20 } };

describe("a wall's hit", () => {
  it("is a stone out of its own block, and Wren swings only for her own", () => {
    const { told, blows } = plays([null, "pick", turf(40), "pick", turf(20)]);
    expect(told).toEqual(["her 1", "hit", 2, "hit", "her 1", "hit", 2, "hit", 4, "hit"]);
    expect(blows.reduce((a, n) => a + n, 0)).toBe(2);
  });

  // 2026-12-23: the wall to the Brace's right is mended, and hits for nothing.
  it("is so under a Fold, where the wall just left of a Brace hits", () => {
    const { told, blows } = plays([{ stands: { kind: "fold", health: 40 } }, "brace", drystone]);
    expect(told).toEqual([0, "hit"]);
    expect(blows.every((n) => n === 0)).toBe(true);
  });

  it("has its wall heave as the stone leaves, once for each, in that turn only", () => {
    const { laid, uids, before } = plays([null, "pick", turf(40), "pick", turf(20)]);
    const heaved = (view: (typeof laid)[number]["view"]) => [2, 4].map((at) => wallsThrew({ obs: before, shown: null, view })[uids[at]!] ?? 0);
    expect([...new Set(laid.map((c) => heaved(c.view).join()))].slice(0, 4)).toEqual(["0,0", "1,0", "2,0", "2,1"]);
  });

  // Seen on the page: Wren's own card stayed lit while the wall hit, and the wall's number stood until the turn was over.
  it("lights its wall's block until the next card fires, and its number goes down with it", () => {
    const { laid, before } = plays([null, "pick", turf(40), "pick"]);
    const at = (view: (typeof laid)[number]["view"]) => {
      const m = { obs: before, shown: before, view };
      return [firingAt(m), courseNow(m)!.blocks[2]!.stands!.health].join();
    };
    const seen = laid.map((c) => at(c.view));
    // The Pick on block 2 (from 1), the wall with 40, then with 20; it mends 5 as it fires; the second Pick, and the wall with 25, then 13.
    expect(seen.filter((x, i) => x !== seen[i - 1]).slice(0, 8)).toEqual([",40", "1,40", "2,40", "2,20", "2,25", "3,25", "2,25", "2,13"]);
  });

  it("costs nothing with motion off, and still no blow of hers", () => {
    expect(plays([null, "pick", turf(40)], "off").told).toEqual(["her 1", "hit", "hit"]);
  });

  it("that a foe stops is no blow of hers either", () => {
    expect(plays(["pick", turf(40), "pick"], "light", "shell").told).toEqual(["her 1", "hit", 1, "stopped", "her 1", "stopped", 1, "stopped"]);
  });
});
