// Whoever lies on a room's floor lies beside the last figure of its row, across nobody, in every fight there is, on a desk
// and on a phone (client/fallen.tsx `fallenLaid`). Regression (2026-12-23, seen on a phone): in the Laundry one lay across
// the third moth's head, as if it wore him. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/lying.test.tsx

import { describe, expect, it } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { DRESS } from "../dress.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { BeastObs, BeastState, Fallen, FallenRole, Model, Shape } from "../shape.tsx";
import { fallenFigure } from "../shape.tsx";
import type { FightLayout } from "../table.tsx";
import { cellBox, comingOf, encounterOf, fightLayout, sizeOf } from "../table.tsx";

const DECK = ["surprise", "put_up_bars", "surprise", "hello", "duck", "surprise", "put_up_bars", "duck", "hello", "surprise"] as const;
const SIZES = [[844, 390, "phone"], [667, 331, "phone"], [1728, 934, "desk"]] as const;
/** As many as any room holds, each of another role. */
const THREE = (["dclass", "scientist", "soldier"] as const satisfies readonly FallenRole[]).map((role, n): Fallen => ({ id: fallenFigure(n + 1), role, who: `D-${4100 + n}`, liked: 3, subscribed: false }));

const fight = (id: string, difficulty: "regular" | "hard", seed: number): BeastState =>
  encounterState(game, { caseId: id as CaseId, difficulty, soured: false, deck: DECK.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, seed) as unknown as BeastState;
/** Whether somebody waits at a side door in it on Hard (content/hard.ts). */
const atTheDoor = (id: string): boolean => game.content.cases[id as CaseId]!.hardWaves !== undefined;

/** A fight as dealt, with three on its floor. */
function dealt(id: string, difficulty: "regular" | "hard"): Model {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(fight(id, difficulty, 3));
  store.settleNow();
  const m = store.getSnapshot().model as Model, obs = { ...m.obs!, fallen: THREE };
  return { ...m, obs, shown: obs };
}

const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Everybody who stands in the picture, from the head to the feet, each thing as far right as it leans before a blow (nobody at the side door does) and in the cell it would be shut in too, and the cage. */
const upright = (l: FightLayout, enemyOf: ReadonlyMap<number, string>): readonly (readonly [string, Rect])[] => [
  ["he", l.hero.box],
  ["the cage", l.cage],
  ...l.things.map((t) => [t.figure, t.box] as const),
  ...l.things.filter((t) => t.stand !== "cage" && !l.doors.some((d) => d.id === `door:${t.figure}`)).map((t) => { const { feet, height } = l.stands.get(t.figure)!; return [`${t.figure} as drawn`, { x: feet.x, y: feet.y - height, w: sizeOf(enemyOf.get(t.uid) ?? "", game).right! * height, h: height }] as const; }),
  ...l.things.filter((t) => t.stand !== "cage").map((t) => [`${t.figure}'s cell`, cellBox({ stands: [l.stands.get(t.figure)!], enemies: [enemyOf.get(t.uid) ?? ""], g: game })] as const),
  ...l.doors.map((d) => [d.id, { x: d.feet.x - 0.42 * d.height, y: d.feet.y - d.height, w: 0.84 * d.height, h: d.height }] as const),
];

describe("whoever lies on the floor", () => {
  it("lies across nobody who stands, in every fight, on a desk and on two phones", () => {
    const cases = Object.keys(game.content.cases);
    const drawn = new Map<number, number>();
    for (const id of cases)
      for (const difficulty of ["regular", "hard"] as const) {
        const m = dealt(id, difficulty);
        const enemyOf = new Map([...encounterOf(m.obs)!.enemies.map((e) => [e.uid as unknown as number, e.enemy as string] as const), ...comingOf(m).map((c) => [c.uid, c.enemy] as const)]);
        for (const [w, h, form] of SIZES) {
          const b = boxFor({ w, h }, form, client.fillsWindow);
          if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
          const l = fightLayout(DRESS, m, b.box)!, at = `${id} on ${difficulty}, ${w}x${h}`;
          if (l.fallen.length > 0) drawn.set(w, (drawn.get(w) ?? 0) + 1);
          for (const { figure, box } of l.fallen) {
            expect([box.x >= l.window.x, box.x + box.w <= l.window.x + l.window.w, box.y >= l.stage.y, box.y + box.h <= l.ground], `${at}: ${figure} on the floor`).toEqual([true, true, true, true]);
            for (const [who, r] of upright(l, enemyOf)) expect(meets(box, r) ? `${figure} across ${who}` : null, at).toBeNull();
          }
        }
      }
    // A phone has the floor over END TURN for them in every fight; a wide desk's row gives them theirs in two
    // of five at least (2026-12-24: the task forces' shields, poles and ram, the small fry in threes and fives, a truck, three dogs and three
    // doors take more of the floor than what stood there; it was half).
    const all = 2 * cases.length;
    expect([drawn.get(844), drawn.get(667)]).toEqual([all, all]);
    expect(drawn.get(1728)!).toBeGreaterThan(0.4 * all);
  }, 60_000);

  it("is nobody where somebody waits at the side door, who stands there until its turn comes", () => {
    const id = Object.keys(game.content.cases).find(atTheDoor)!;
    const held = (difficulty: "regular" | "hard"): number => Array.from({ length: 60 }, (_, seed) => (engine.observe(fight(id, difficulty, seed)) as BeastObs).fallen.length).reduce((a, n) => a + n, 0);
    expect(held("regular")).toBeGreaterThan(0);
    expect(held("hard")).toBe(0);
  });
});
