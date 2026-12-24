// A hit that passes walls, said while the foe that has it stands (a player's notes on a whole Hard run, 2026-12-22): the
// Lamp-thief's three hits of 9 took 27 health while three walls stood whole, its move hidden in the Old Country's dark,
// and each wall's badge said "A hit that gets past your Guard strikes it before it reaches you." The fight was right
// (its Snatch reaches past walls); the page said nothing of it.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActionDef, CaseId, Difficulty, EnemyId, RelicId } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { THIEF } from "../../content/act3/foes.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { wallLine } from "../course.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { alone } from "../../test/helpers/alone.ts";
import { courseOf, encounterOf, marksHere, marksOf, pastWalls, reachingMoves } from "../table.tsx";

const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");

function render(state: DelveState): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

function fight(caseId: string, cards: readonly string[], difficulty: Difficulty = "hard"): DelveState {
  const deck = cards.map((k) => ({ card: kindId(k as never) as never, upgraded: true, tier: 1 }));
  return { inner: alone(encounterState(game, { caseId: caseId as CaseId, difficulty, soured: false, deck, relics: [] as RelicId[], flags: [], hp: 90 }, 77)), row: [] };
}

function press(s: DelveState, key: string): DelveState {
  const r = engine.step(s, key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
}

/** The state with each card of kind `card` in the hand laid on the first block that takes it. */
function layAll(s: DelveState, card: string): DelveState {
  const o = engine.observe(s).inner;
  const uids = o.run.deck.filter((c) => c.card === kindId(card as never)).map((c) => c.uid as unknown as number);
  let at = s;
  for (const uid of uids) {
    const lay = engine.observe(at).legal.find((l) => l.key.startsWith(`lay:${uid}@`));
    if (lay !== undefined) at = press(at, lay.key);
  }
  return at;
}

const thief = Object.values(game.content.enemies).find((e) => e.name === "Lamp-thief")!;

/** The blows over the foes' heads, by their signs. */
const chipsOf = (page: string) => [...page.matchAll(/data-chip-glyph="(hit|reach)"/g)].map((m) => m[1]);
/** What the first foe's hover says of the hits it has that pass walls: its row's title on the page, and its words. */
function reachSaid(s: DelveState): { readonly listed: boolean; readonly line: string | undefined } {
  const o = engine.observe(s), e = encounterOf(o.inner)!.enemies[0]!;
  const mark = marksHere(o, e, o.turn!.after).find((k) => k.glyph === "reach");
  return { listed: mark !== undefined && new RegExp(`data-lists="[^"]*${mark.tip.title}`).test(render(s)), line: mark?.tip.line };
}
const walls = (s: DelveState) => (courseOf(engine.observe(s))?.blocks ?? []).flatMap((b) => (b.stands?.wall === true ? [b.stands.health] : []));

describe("a foe whose hits pass walls", () => {
  it("the Lamp-thief's Snatch takes health and, with a light lit for him, leaves every wall whole, and its hover says so before it does and the walls while it stands", () => {
    // It slips in first, past a Work with nothing laid, and shows its Snatch as the walls go up.
    // The light is for him to take after his move: with none lit he takes her thickest wall then, on Hard (test/foe-thief.test.ts).
    const laid = layAll(layAll(press(fight("delve_fight_306", ["wall", "wall", "lamp", "pick", "pick"]), KEY.work), "wall"), "lamp");
    if (laid.inner.screen.screen !== "encounter") throw new Error("no fight");
    const next = laid.inner.screen.enc.enemies[0]!.intent?.action;
    expect(thief.pattern.actions.find((a) => a.id === next)?.name).toBe("Snatch");
    const before = render(laid);
    // Over its head, in the arrow's place, and in its hover.
    expect(chipsOf(before)).toEqual(["reach"]);
    expect(reachSaid(laid)).toEqual({ listed: true, line: "Its Snatch reaches past your walls. Your Guard still takes it first." });
    // The fight itself.
    const built = engine.observe(laid).turn!.after.walls.map((w) => w.health);
    const struck = press(laid, KEY.work);
    expect(built).toHaveLength(2);
    expect(walls(struck), "the walls stand as the Work built them").toEqual(built);
    expect(laid.inner.run.hp - struck.inner.run.hp, "a hit past them for each light in its sack, on Hard as many as it strikes at most").toBe(Math.min(THIEF.opens[1], THIEF.most[1]) * THIEF.snatch[1]);
    // The badge over each wall, while the thief stands there.
    const page = render(struck);
    // Then, on Hard from turn 2 on, what of every blow comes from behind her.
    const said = pastWalls(engine.observe(struck))!;
    expect(said).toMatch(/^But the Lamp-thief's Snatch reaches past it\./);
    expect(page).toContain(html(wallLine(said)));
    expect(page).not.toContain(html(wallLine(null)));
  });

  // As asked, 2026-12-24: on Hard, from turn two, "he takes her thickest wall" where she has no light lit.
  it("with no light lit the Snatch goes past her walls as well, and after it he takes the thickest, which the page marks before Work", () => {
    const laid = layAll(press(fight("delve_fight_306", ["wall", "wall", "brace", "pick", "pick"]), KEY.work), "wall"), built = engine.observe(laid).turn!.after.walls.map((w) => w.health);
    expect(built).toHaveLength(2);
    expect(render(laid)).toContain('data-sign="takes"');
    const struck = press(laid, KEY.work), left = [...built].sort((a, b) => a - b).slice(0, 1);
    expect(walls(struck), "the other as the Work built it").toEqual(left);
    expect(laid.inner.run.hp - struck.inner.run.hp).toBe(Math.min(THIEF.opens[1], THIEF.most[1]) * THIEF.snatch[1]);
  });

  it("while a card on the course holds such hits to the walls, the badge makes no exception and the mark says so", () => {
    // Built on turn two, past the blow he slips in with, which would break it, with a light beside it for him to take in its place.
    const stood = press(layAll(layAll(press(fight("delve_fight_306", ["wall", "lamp", "getbehind", "getbehind", "getbehind"]), KEY.work), "wall"), "lamp"), KEY.work);
    expect(walls(stood)).toHaveLength(1);
    const s = layAll(stood, "getbehind");
    expect(pastWalls(engine.observe(s))).toBeNull();
    const page = render(s);
    expect(page).toContain(html(wallLine(null)));
    expect(reachSaid(s)).toEqual({ listed: true, line: "Its Snatch reaches past your walls, but a card on your blocks makes them take it this turn." });
    // Its blow is a plain one that turn, and says no more that it passes them.
    const snatch = press(fight("delve_fight_306", ["wall", "getbehind", "getbehind", "getbehind", "getbehind"]), KEY.work);
    expect([snatch, layAll(snatch, "getbehind")].map((x) => chipsOf(render(x)))).toEqual([["reach"], ["hit"]]);
  });

  it("reads each foe's moves at the run's difficulty, and says when only part of a move passes", () => {
    const of = (d: Difficulty, enemy: string) => reachingMoves(engine.observe(fight("delve_fight_306", ["wall"], d)).inner, enemy);
    const foe = (name: string) => Object.entries(game.content.enemies).find(([, e]) => e.name === name)![0];
    // 2026-12-22 (the foes' round): the Foreman's Sweep passes walls on Regular as on Hard, where it did on Hard alone.
    for (const d of ["regular", "hard"] as const) expect(of(d, foe("Foreman")), d).toEqual([{ name: "Sweep", whole: true }]);
    // No foe's reach is Hard's alone now, so a Sweep that lands as the wolf's Bite on Hard says which of the two is read.
    // The content never changes under a run (core's `fact`), so it is another Sweep that stands in the Foreman's pattern here.
    const actions = (enemy: string) => game.content.enemies[enemy as EnemyId]!.pattern!.actions as readonly ActionDef[] as ActionDef[];
    const his = actions(foe("Foreman")), at = his.findIndex((a) => a.name === "Sweep"), was = his[at]!;
    try {
      his[at] = { ...was, hardEffect: actions("delve_wolf").find((a) => a.name === "Bite")!.effect };
      expect([of("regular", foe("Foreman")), of("hard", foe("Foreman"))]).toEqual([[{ name: "Sweep", whole: true }], []]);
    } finally {
      his[at] = was;
    }
    expect(of("hard", "delve_wolf")).toEqual([]);
    expect(of("hard", foe("The King")).map((x) => [x.name, x.whole])).toEqual([["Stand in the Dark", true], ["Great Blow", false]]);
  });

  // 2026-12-24, as asked: Guard meets every hit, so the dark on the meadow takes nothing from this line.
  it("says that Guard still takes such a hit first, in the meadow's dark and in the light", () => {
    const foe = { uid: 2, name: "Great Digger", front: false, night: false, snaps: 0 };
    const said = (lit: boolean) => marksOf({ ...foe, lit }, "fell", null, false, { moves: [{ name: "Dig Under", whole: true }], held: false }).find((k) => k.glyph === "reach")!.tip.line;
    expect([said(false), said(true)]).toEqual(Array(2).fill("Its Dig Under reaches past your walls. Your Guard still takes it first."));
    expect(marksOf({ ...foe, lit: true }, "fell").some((k) => k.glyph === "reach")).toBe(false);
  });
});
