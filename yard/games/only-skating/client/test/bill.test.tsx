// The numbers of the page that say what an end of the turn costs her add up by eye (bill.ts): the blows over the foes and the
// other parts, less her Block, are the number on the button, and that is what the engine then takes. Every fight of the game is
// played by turns nobody chose, with parts and cards nobody chose, and every end open at every moment is counted.
import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions, observe, step } from "../../../../packages/core/src/index.ts";
import { rand } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { CARD_KEYS, FIGHT_KEYS, STARTER, fight } from "../../content/keys.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import { comesTo } from "../bill.ts";
import { turnIn } from "../turn.tsx";

const PARTS = Object.keys(game.content.relics), HP = 60;
/** What a play may do here: any card, any end, any answer; a turn has three or four cards in it. */
const PLAYS_ON = 0.72;

function counted(f: (typeof FIGHT_KEYS)[number], seed: number): { readonly ends: number; readonly wrong: readonly string[] } {
  const r = rand(seed * 7919 + FIGHT_KEYS.indexOf(f)), pick = <T,>(xs: readonly T[]): T => xs[r.below(xs.length)]!;
  const some = <T,>(n: number, xs: readonly T[]): T[] => Array.from({ length: n }, () => pick(xs));
  let s: GameState = fightOf(game, fight(f), [...STARTER, ...some(10, CARD_KEYS)], { seed, hp: HP, act: Number(f[1]) as 1 | 2 | 3 | 4, parts: some(1 + r.below(4), PARTS), difficulty: r.chance(0.5) ? "hard" : "regular" });
  const g = gameForRun(game, s.run), wrong: string[] = [];
  let ends = 0;
  for (let i = 0; i < 60 && s.screen.screen === "encounter"; i++) {
    const enc = s.screen.enc, turn = turnIn(g, s, observe(g, s));
    for (const e of turn?.ends ?? []) {
      ends++;
      if (e.after === null || e.after.bail !== undefined || e.after.takes >= s.run.hp) continue;
      const net = comesTo(e.bill, enc.player.block), lost = e.after.takes - (e.gains ?? 0);
      if (net !== lost) wrong.push(`${f} turn ${enc.turn} ${e.key}: ${JSON.stringify(e.bill)} less ${enc.player.block} is ${net}, and it takes ${lost}`);
    }
    const legal = legalActions(g, s), stop = legal.filter((l) => l.action.t === "endTurn"), go = legal.filter((l) => l.action.t !== "endTurn");
    const x = step(g, s, (go.length > 0 && (stop.length === 0 || r.chance(PLAYS_ON)) ? pick(go) : pick(stop)).action, { events: false });
    if (!x.ok) throw new Error("a legal action was refused");
    s = x.state;
    // She is kept on her feet, so that the late turns are counted too.
    if (s.run.hp < HP / 2) (s = structuredClone(s)).run.hp = HP;
  }
  return { ends, wrong };
}

it("the blows and the parts, less her Block, are what every end of every fight takes", () => {
  const all = FIGHT_KEYS.map((f, i) => counted(f, 1 + i));
  expect(all.flatMap((x) => x.wrong)).toEqual([]);
  expect(all.reduce((n, x) => n + x.ends, 0)).toBeGreaterThan(1000);
}, 300_000);
