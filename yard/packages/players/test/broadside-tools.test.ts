// The look and the weighing in a run of PONDEROUS (src/ship/tools.ts). Where the game's folder is not there, there is nothing to play.

import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Fight as DoorFight } from "../../sim/src/doors/broadside.ts";
import { twin } from "../../sim/test/broadside-twin.ts";
import { splitCommands } from "../src/hold/play.ts";
import { openShip } from "../src/ship/game.ts";
import type { Fight, Run, Ship } from "../src/ship/game.ts";
import { play } from "../src/ship/play.ts";
import { screenOf } from "../src/ship/screen.ts";
import { begun, stepped } from "../src/ship/store.ts";
import { look, weigh } from "../src/ship/tools.ts";

const GAME = new URL("../../../games/broadside/", import.meta.url);
/** The first fight of a run, with her at so much hull and nobody but the first Gunship. It comes up at her port bow, and at the end of its third turn it fires for 4. */
function gunship(g: Ship, turn: number, hull: number): Run {
  let kept = begun(g.run.start(4, "hard"));
  for (const key of ["card:0", "next:0", "after:0", "sail"]) ({ kept } = stepped(g, kept, key));
  kept = begun({ ...kept.run, fight: { ...kept.run.fight, late: [] } });
  for (let i = 1; i < turn; i++) ({ kept } = stepped(g, kept, "end"));
  return { ...kept.run, fight: { ...kept.run.fight, lights: hull } };
}
const lineOf = (told: readonly string[]): string => told.find((l) => l.startsWith("A  "))!.slice(3);
/** What the page hides, laid another way: the captain's cards and his sealed swing, every pile and all dice, and of the run what is still to be drawn. */
const behind = (s: Run): Run => ({ ...s, seed: s.seed + 77, fight: s.fight === null ? null : (twin(s.fight as unknown as DoorFight) as unknown as Fight), ...(s.here?.finds !== undefined && { here: { ...s.here, finds: s.here.finds.map((f, i) => (i < s.here!.shown! ? f : { steel: 99 })) } }) });

describe.skipIf(!existsSync(new URL("content/run.ts", GAME)))("the tools of a run of PONDEROUS", () => {
  // Promise: a fight that can be won now is won by the line that comes first, a turn that is the last one is told so, and a line can be typed as it stands (2026-12-25).
  it("finds the blow that wins now, says which turn is her last, and both in words that can be typed", async () => {
    const g = await openShip();
    for (const turn of [1, 2]) {
      // At the end of turn 3 it fires, and she has 2 hull left.
      const run = gunship(g, turn, 2), told = await look(g, run, []), line = lineOf(told), done = play(g, begun(run), splitCommands(line), 1);
      expect(told.join("\n")).toContain("won on all deals in 1 turn");
      expect(done.stop, line).toBeNull();
      expect(done.kept.run.log.at(-1), line).toMatchObject({ left: 2 });
    }
    expect((await look(g, gunship(g, 3, 2), ["End turn"])).join("\n")).toContain("to the end: lost on all deals");
  }, 120_000);

  // Promise: neither tool knows more than whoever reads the page (2026-12-25).
  it("looks the same whatever the page hides", async () => {
    const g = await openShip(), small = gunship(g, 2, 12), gun = small.fight!["hand"] as readonly { readonly id: string }[];
    const boss = g.run.meets(5, "match.rake", { deck: small.deck, parts: ["magazine"], sits: ["magazine", null, null, null, null, null], hull: 12, steel: 0, left: [] }), met = g.run.step(boss, "his").state;
    // Close to his end, so that the look is a short one.
    const him = { ...(met.fight as unknown as DoorFight).him!, lights: 4 }, near = { ...met, fight: { ...met.fight, him } as Fight };
    expect(gun.length).toBeGreaterThan(0);
    for (const [run, typed] of [[{ ...small, fight: { ...small.fight, late: [{ t: 7, kind: "chaser", from: [9, 2, 2] }] } } as Run, []], [near, ["End turn", "Swing to port; End turn"]]] as const) {
      const other = behind(run);
      expect(other.fight).not.toEqual(run.fight);
      // The screen names the used cards in the order in which they went, and that is no secret.
      const page = { ...other, fight: { ...other.fight, pile: run.fight!["pile"] } as Fight };
      expect(screenOf(g, begun(page), false)).toBe(screenOf(g, begun(run), false));
      expect(await look(g, other, typed, false)).toEqual(await look(g, run, typed, false));
    }
  }, 120_000);

  it("weighs the same answers in the same fights whatever comes, at every stop of a run", async () => {
    const g = await openShip(), { sailor } = (await import(new URL("play/run/sailor.mjs", GAME).href)) as { sailor(run: Ship["run"], fight: Ship["fight"], plan: string): (s: Run) => Run };
    const sails = sailor(g.run, g.fight, "best");
    let s = g.run.start(9, "hard"), stops = 0;
    const kinds = new Set<string>();
    while (s.end === null) {
      if (s.fight !== null) {
        // Every fight is won as it opens.
        const { him } = s.fight as { him: object | null };
        s = g.run.stands(s, { ...s.fight, over: "won", ...(him && { him: { ...him, lights: 0 } }) }, true);
        continue;
      }
      for (const knows of ["page", "all"] as const) {
        // No fight is fought: what each comes to is a number out of who meets whom.
        const asked: string[][] = [], said = [];
        for (const run of [s, behind(s)]) {
          const all: string[] = [];
          said.push(await weigh(g, run, knows, (use) => use(async (trials) => trials.map((t) => { const its = JSON.stringify(t); all.push(its); return (its.split("").reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) / 997) * 0.5; }))));
          asked.push(all);
        }
        expect(said[1], `act ${s.act + 1}, stop ${s.at}, ${knows}`).toEqual(said[0]);
        expect(asked[1]).toEqual(asked[0]);
        if (said[0]!.fights > 0) kinds.add(g.run.stopAt(s).kind);
      }
      stops++;
      s = sails(s);
    }
    expect(stops).toBeGreaterThan(10);
    expect([...kinds].sort()).toEqual(expect.arrayContaining(["captain", "fight", "gap", "quiet", "start", "yard"]));
  }, 60_000);
});
