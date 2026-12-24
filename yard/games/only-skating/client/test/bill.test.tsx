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
import type { PartWhy } from "../bill.ts";
import { comesTo, heldByBlock, metByBlock } from "../bill.ts";
import type { Costs } from "../costs.ts";
import { costsOf } from "../costs.ts";
import type { End, LineTurn } from "../shape.tsx";
import { turnIn } from "../turn.tsx";

const PARTS = Object.keys(game.content.relics), HP = 60;
/** What a play may do here: any card, any end, any answer; a turn has three or four cards in it. */
const PLAYS_ON = 0.72;

/** What a part takes of her, as it is read: health back is hers, a Grip is no health, and a shield is Block. */
const SIGN: { readonly [K in PartWhy]?: number } = { mends: -1, grip: 0, block: 0, bares: 0 };
/** What the page's own numbers come to for one end, read as anybody reads them: all that shines is hers to lose, less her Block; what her Block holds whole lies pale, and then, as where nothing comes that Block stops, what shines is all of it. */
function byEye(c: Costs, e: End, block: number): number {
  const n = (x: number | string | null): number => Number(x ?? 0), lit = <T extends { readonly pale: boolean }>(xs: Iterable<T>): T[] => [...xs].filter((x) => !x.pale);
  const shines = lit(c.blows.values()).reduce((a, b) => a + n(b.n as number | null), 0) + lit(c.tail).reduce((a, p) => a + (SIGN[p.part.why] ?? 1) * n(p.n as number), 0) + (e.kind === "ride" || c.place === null || c.place.pale ? 0 : n(c.place.n as number));
  const shield = lit(c.tail).reduce((a, p) => a + (p.part.why === "block" ? 1 : p.part.why === "bares" ? -1 : 0) * n(p.n as number), block);
  return heldByBlock(e.bill, block) || metByBlock(e.bill) === 0 ? shines : shines - Math.max(0, shield);
}
/** What is wrong on the page while each end is pointed at, and at rest, where the numbers are the way on's. */
function misread(turn: LineTurn, hp: number, block: number): readonly string[] {
  return [null, ...turn.ends.map((e) => e.key)].flatMap((asked) => {
    const e = asked === null ? turn.ends.find((x) => x.kind === "ride") : turn.ends.find((x) => x.key === asked);
    if (e === undefined || e.after === null || e.after.bail !== undefined || e.after.takes >= hp) return [];
    const c = costsOf(turn, null, asked, { hp, block }, null), sum = byEye(c, e, block), is = e.after.takes - (e.gains ?? 0), price = c.prices.get(e.key)!.comes;
    const written = price === "hidden" || "stands" in price ? null : "gains" in price ? -price.gains : (price.n as number);
    return sum === is && written === is ? [] : [`${asked ?? "at rest"}: the page adds up to ${sum}, ${e.key} says ${written} and takes ${is}`];
  });
}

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
    if (turn !== null) wrong.push(...misread(turn, s.run.hp, enc.player.block).map((x) => `${f} turn ${enc.turn} ${x}: ${JSON.stringify(turn.ends.map((e) => [e.key, e.bill]))}`));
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
