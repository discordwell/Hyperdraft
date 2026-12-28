// What Perkin Loy will do stands on him before he does it. Four of five who played him ran into the health he keeps in the open, nobody
// could read there that he comes for an old shell of hers, and the rules of the shell he goes into next were told once he was in it (2026-12-23).

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { shellsOf } from "../../mechanics/beasts/loy.ts";
import type { Tried } from "../engine.tsx";
import { engine } from "../engine.tsx";
import { aheadOf, encounterOf, enemyPlate, foeShown, toldOf } from "../table.tsx";
import { draw, encOf, fight, open } from "./page.tsx";

const goes = (state: GameState, starts: string): GameState => {
  const r = engine.step(state, engine.legal(engine.observe(state)).find((l) => l.key.startsWith(starts))!.key);
  if (!r.ok) throw new Error(r.reason);
  return r.state;
};
const page = (state: GameState) => { const o = engine.observe(state) as Tried, now = encounterOf(o)!; return { o, now, loy: now.enemies[0]! }; };
/** One blow into the shell he is in, however strong it is: he is out of it. */
function broken(state: GameState): GameState {
  Object.assign(encOf(state).enemies[0]!, { hp: 1, block: 0 });
  return goes(state, "play");
}
/** Out on the floor, once the King's shell has come down there, on his way to the next. */
function running(shells?: readonly string[]): GameState {
  const state = fight("a3_loy", { cards: "cut cut cut cut cut cut cut cut cut cut", hp: 9000 }), { loy } = (encOf(state).mech as unknown as { moult: { beasts: { loy: { shells: readonly string[] } } } }).moult.beasts;
  if (shells !== undefined) loy.shells = [loy.shells[0]!, ...shells, loy.shells.at(-1)!];
  return goes(broken(state), "endTurn");
}

it("in the open his sign has the health that no hit takes him below", () => {
  const state = running(), { loy, now } = page(state), says = toldOf(enemyPlate(loy, null, false, [], now)).find((s) => s.title.startsWith("Not below"))!;
  encOf(state).player.statuses.grit = 9000;
  expect(`${page(goes(state, "play")).loy.hp}`).toBe(says.number);
});

it("with the moult pointed at it is seen that he comes for her old shell, and how hard", () => {
  const state = running();
  encOf(state).player.block = 25;
  const { o, loy } = page(state), over = (e: typeof loy, enc: typeof o.climb) => enemyPlate(e, null, false, [], enc!).intent?.chips.map((c) => [c.glyph, c.n, c.times]), then = page(goes(state, "mech:moult"));
  expect(over(foeShown(loy, o.climb!), o.climb!)).toEqual(over(then.loy, then.now));
  expect(then.now.incoming.total).toBeGreaterThan(page(state).now.incoming.total);
});

it("the shell he goes into next says every rule it has before he is in it, as it stands on him there: on both levels, and late in a fight", () => {
  const all = [...shellsOf(game.content, 1), ...shellsOf(game.content, 2)];
  expect(all.length).toBeGreaterThan(3);
  for (const shell of all) for (const difficulty of ["regular", "hard"] as const) for (const turn of [2, 12]) {
    const state = running([shell, all.find((id) => id !== shell)!]);
    Object.assign(state.run, { difficulty });
    encOf(state).turn = turn;
    const { now, loy: before } = page(state), told = aheadOf(now)!.own.map((s) => `${s.title}. ${s.tip}`), { loy } = page(goes(state, "endTurn")), has = game.content.enemies[loy.enemy]!.traits ?? [], late = `${shell} on ${difficulty}, turn ${turn}`;
    expect(loy.enemy).toBe(shell);
    // On him the smell is said for the turn it is; how much a move grows by hangs on the move he shows.
    const on = has.filter((t) => t.id !== "wears").map((t) => ((now) => `${t.name}. ${now === undefined ? t.says : now.says.replace("If you moult this turn, it comes for you instead", "Moult while it is not attacking, and it comes for you").replace(/ Each time Loy makes this move.*$/, "")}`)(["knows", "smells_moult"].includes(t.id) ? loy.traits?.find((x) => x.id === t.id) : undefined));
    expect(told, late).toEqual(on);
    // And the blow of the turn after comes as the sign over his head had it, with the Might of a long fight in it.
    const comes = before.traits?.find((t) => t.id === "next") as { readonly hits?: readonly { readonly n: number; readonly times: number }[] } | undefined;
    expect(comes?.hits?.map(({ n, times }) => [n, times]) ?? [], late).toEqual(loy.intent!.parts.flatMap((p) => (p.part === "hit" ? [[p.perHit, p.hits]] : [])));
  }
});

// He sat there with nothing at his feet, and a stranger took him for spared, "then he was struck" (27).
it.each(["desk", "phone"] as const)("on the floor he has his health at his feet, and nothing there says that he can go: %s", (size) => {
  const last = fight("a3_loy", { cards: "cut cut cut cut cut" }), { loy } = (encOf(last).mech as unknown as { moult: { beasts: { loy: { at: number; shells: readonly string[] } } } }).moult.beasts;
  loy.at = loy.shells.length - 1;
  const state = broken(last), man = page(state).loy, drawn = draw(open(state), size), plate = new RegExp(`<div[^>]*data-plate-of="e${man.uid}"[^>]*>`).exec(drawn)?.[0];
  const means = enemyPlate(man, null, false).tip!;
  expect([plate?.includes(man.name), plate?.includes(means), drawn.includes(means)]).toEqual([true, false, true]);
});
