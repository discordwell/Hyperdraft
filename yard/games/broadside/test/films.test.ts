// A turn is shown as acts, one after another (play/grid/board/acts.js), and the stage asks each of them where it happens. Regression
// (2026-12-23, found by site.check.mjs --act 2): a Destroyer that sent its torpedo worked on nobody, the stage looked for a place it
// did not have, and the turn stood still until the player pressed something.

import { expect, it } from "vitest";
import { acts } from "../play/grid/board/acts.js";
import { bodies } from "../play/grid/board/future.js";
import * as fight from "../play/grid/shadow/rules.mjs";

type Happening = { readonly t: string; readonly how?: string; readonly piece?: { readonly id: string } };
type Act = { readonly do: string; readonly id: string; readonly to?: string; readonly at?: readonly number[] };

it("whoever works in a turn, works at a place on the board", () => {
  const lost: Act[] = [];
  let sent = 0;
  for (let seed = 1; seed <= 2; seed++) {
    let s = fight.start(seed, fight.ROAD.acts[1]!.captains[seed % 3]!, "hard", { deck: Array(12).fill("destroyer"), parts: [], lights: 12, max: 12 });
    for (let turn = 0; turn < 8 && !fight.over(s); turn++) {
      const keys = ["his:", ...fight.legal(fight.turned(s)).filter((k: { key: string }) => k.key.startsWith("card:")).slice(0, 1).map((k: { key: string }) => k.key), "end"];
      for (const key of keys) {
        if (fight.over(s) || (key !== "his:" && key !== "end" && !fight.legal(s).some((k: { key: string }) => k.key === key))) continue;
        const before = bodies(fight.see(s)) as { id: string }[];
        const { state, events } = fight.step(s, key) as { state: typeof s; events: Happening[] };
        const known = new Set([...before.map((b) => b.id), ...events.flatMap((e) => (e.t === "new" ? [e.piece!.id] : []))]);
        sent += events.filter((e) => e.t === "work" && e.how === "send").length;
        lost.push(...(acts(events, before) as Act[]).filter((a) => (a.do === "work" && !known.has(a.to!) && !a.at) || (a.do === "strike" && !a.at)));
        s = state;
      }
    }
  }
  expect(sent).toBeGreaterThan(0);
  expect(lost).toEqual([]);
});
