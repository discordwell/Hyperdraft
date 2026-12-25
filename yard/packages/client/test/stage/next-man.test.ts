// Whoever comes in after a man has fallen is seen to be another man: the fallen lies there before anybody comes, the next
// stands elsewhere in another coat, and no bar ever fills up again. Regression (2026-12-24): the Ragpicker fell, was gone
// within a second, and the next stood on his spot, the same picture, 18 of 18 under him.

import { afterAll, describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { Content, GameState } from "@yard/core";
import { legalActions, step } from "@yard/core";
import { firstTurnState, saveSession } from "../../src/shared/hooks/fixtures.ts";
import { legalOf } from "../../src/shared/app/legal.ts";
import { artIdOf, peopleOf } from "../../src/shared/assets/catalog.ts";
import { KNOWN } from "../../src/shared/assets/known.ts";
import { initAssets, newcomer, nthOf } from "../../src/shared/assets/resolve.ts";
import { encounterLayout } from "../../src/shared/layout/encounter.ts";
import { frameOf } from "../../src/shared/layout/screens.ts";
import { FALL_LANDS_MS } from "../../src/shared/theme/weight.ts";
import { COATS, coatOf } from "../../src/stage/coats.ts";
import type { Mounted } from "./stage-harness.ts";
import { mount } from "./stage-harness.ts";

/** Her Room, on Hard unless `regular` (where he may take back a kill), whoever stands there one blow from falling. */
function herRoomState(regular?: true): GameState {
  const state: GameState = firstTurnState(noir, "somebodys_been_in_her_room", regular === true ? {} : { hard: true });
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  for (const e of state.screen.enc.enemies) e.hp = 1;
  return state;
}

/** The same on the stage and still. */
function herRoom(o: { readonly reduced?: boolean; readonly regular?: true } = {}): Mounted {
  const state = herRoomState(o.regular);
  const m = mount({ prune: true, painted: () => true, ...o });
  if (o.reduced !== true) m.store.setSettings({ motion: "full" });
  m.store.load(saveSession(noir, state));
  m.run(600);
  return m;
}

const blowAt = (m: Mounted, uid: number): string => {
  const obs = m.store.getSnapshot().obs!;
  const hand = obs.screen.view === "encounter" ? obs.screen.hand : [];
  const l = legalOf(obs, "play").find((x) => x.action.target === uid && noir.content.cards[hand.find((c) => c.uid === x.action.card)!.card]!.type === "attack");
  if (l === undefined) throw new Error(`no blow at ${uid}`);
  return l.key;
};
const row = (m: Mounted): number[] => m.store.getSnapshot().view!.encounter!.enemies.map((e) => e.uid);
const rig = (m: Mounted, uid: number) => m.driver()!.director.rigs.get(uid);
/** Runs until somebody new is in the row as shown, and gives how long that took. */
const untilHeComes = (m: Mounted, uid: number): number => {
  const from = m.now();
  for (let i = 0; i < 400 && !row(m).includes(uid); i++) m.run(16);
  return m.now() - from;
};

describe("the next man", () => {
  it("comes in once the fallen has been seen lying, stands elsewhere in another coat, and the fallen lies on", () => {
    const m = herRoom();
    const [first] = row(m);
    const was = rig(m, first!)!.slot.final();
    expect(m.store.press(blowAt(m, first!))).toBeNull();
    for (let i = 0; i < 200 && row(m).includes(first!); i++) m.run(16);
    // Nobody is in the row, no bar and no health, until he has lain there half a second.
    expect(row(m)).toEqual([]);
    const next = first! + 1;
    expect(untilHeComes(m, next)).toBeGreaterThan(FALL_LANDS_MS + 500);
    expect(m.look(first!, m.now())).toMatchObject({ pose: "defeat", alpha: 1 });
    m.settle();
    m.run(1500);
    const [lies, stands] = [rig(m, first!)!, rig(m, next)!];
    expect(lies.slot.at(m.now())).toBeCloseTo(was, 0);
    expect(m.look(first!, m.now())!.value).toBeLessThan(0.6);
    expect(Math.abs(stands.slot.final() - was)).toBeGreaterThan(stands.height / 2);
    expect([stands.id, lies.coat, stands.coat]).toEqual([lies.id, 0, 1]);
    expect(coatOf(artIdOf(stands.id), stands.coat)).not.toBeNull();
    expect(m.driver()!.director.moving(m.now())).toBe(false);
  });

  it("comes at once when the next card is taken up, and keeps no card waiting", () => {
    const slow = herRoom(), quick = herRoom();
    for (const m of [slow, quick]) {
      m.store.press(blowAt(m, 1));
      for (let i = 0; i < 200 && row(m).includes(1); i++) m.run(16);
      m.run(FALL_LANDS_MS);
    }
    quick.store.select(quick.store.getSnapshot().encounter!.hand[0]!.uid);
    expect(untilHeComes(quick, 2)).toBeLessThan(40);
    expect(untilHeComes(slow, 2)).toBeGreaterThan(400);
    // A card played while he is still at the window: he stands there, and lands no second time. Regression (2026-12-24): his
    // knees bent on the floor he already stood on.
    expect(quick.store.press(legalOf(quick.store.getSnapshot().obs, "play")[0]!.key)).toBeNull();
    const bent: number[] = [];
    for (let i = 0; i < 40; i++) {
      quick.run(16);
      bent.push(quick.look(2, quick.now())!.crouch ?? 0);
    }
    expect(Math.max(...bent)).toBe(0);
    // Played before he is in, a card is taken, and the fallen lies there all the same.
    const m = herRoom();
    m.store.press(blowAt(m, 1));
    m.run(32);
    const l = legalOf(m.store.getSnapshot().obs, "play")[0]!;
    expect(m.store.press(l.key)).toBeNull();
    m.settle();
    m.run(600);
    expect(m.look(1, m.now())).toMatchObject({ pose: "defeat", alpha: 1 });
  });

  it("lies there with motion off too, and after UNDO of a later card, and stands again after UNDO of the blow", () => {
    const still = herRoom({ reduced: true });
    still.store.press(blowAt(still, 1));
    still.settle();
    still.run(600);
    expect(rig(still, 1)!.pose.final()).toBe("defeat");
    expect(rig(still, 2)!.slot.final()).not.toBe(rig(still, 1)!.slot.final());

    const m = herRoom({ regular: true });
    m.store.press(blowAt(m, 1));
    m.settle();
    m.run(1500);
    expect(m.store.press(legalOf(m.store.getSnapshot().obs, "play")[0]!.key)).toBeNull();
    m.settle();
    m.run(600);
    m.store.undo();
    m.run(100);
    expect(m.look(1, m.now())).toMatchObject({ pose: "defeat", alpha: 1 });
    m.store.undo();
    m.run(100);
    expect(row(m)).toEqual([1]);
    expect(m.look(1, m.now())).toMatchObject({ pose: "idle", alpha: 1, value: 1 });
  });

  it("has his bar and his chips where the fallen's were not, on a desk and on a phone", () => {
    for (const [w, h] of [[1728, 934], [1440, 900], [1024, 768], [844, 390]] as const) {
      const f = frameOf({ w, h });
      if (!f.ok) throw new Error("frame");
      const at = (n: number, floor: number) => encounterLayout(f.frame, { heights: Array.from({ length: n }, () => 1), tallest: 1, hand: 5, spendSlots: 2, augie: 0.17, floor });
      // The detective's own bar neither grows as the room empties nor lies on the one that goes out in it.
      for (const augie of [0.17, 0.42]) {
        const bar = (n: number, floor: number) => {
          const { x, w } = encounterLayout(f.frame, { heights: Array.from({ length: n }, () => 1), tallest: 1, hand: 5, spendSlots: 2, augie, floor }).playerPlate;
          return [Math.round(x), Math.round(x + w)];
        };
        expect([bar(0, 0), bar(1, 1)], `${w}x${h}`).toEqual([bar(1, 0), bar(1, 0)]);
      }
      for (const floor of [1, 2, 3])
        for (const n of [1, 2]) {
          // The last of a lot fell alone in the row.
          const fell = at(1, floor - 1), now = at(n, floor);
          const high = now.enemyHeights[0]!;
          expect(now.enemyFeet.every((p) => Math.abs(p.x - fell.enemyFeet[0]!.x) > high / 2), `${w}x${h} ${n} after lot ${floor}`).toBe(true);
          for (const p of now.enemyPlates) expect(p.x + p.w <= w + 0.5 && Math.abs(p.x - fell.enemyPlates[0]!.x) > 20, `${w}x${h}`).toBe(true);
        }
    }
  });
});

/** Once `who` is painted and has a body, as the page learns of him; the manifest says no more of anybody. */
async function painted(...who: readonly string[]): Promise<void> {
  for (const id of who) KNOWN.bodies.add(`char.${id}.idle`);
  await initAssets(noir.content, async () => null, async () => ({ stage: { spritePxPerUnit: 1882 }, characters: {}, people: {}, backgrounds: {}, casts: {} }));
}

describe("the second man of a trade", () => {
  const was = [...KNOWN.bodies];
  afterAll(async () => {
    KNOWN.bodies.clear();
    for (const b of was) KNOWN.bodies.add(b);
    await initAssets(noir.content, async () => null, async () => null);
  });

  it("is another person in his own clothes, where he waits, as he comes in and as he fights", async () => {
    await painted("ragpicker", "ragpicker_2");
    const m = herRoom();
    const [first] = row(m);
    const waits = () => [...m.driver()!.director.rigs.values()].filter((r) => r.kind === "waiting" && r.leaveAt === null).map((r) => [r.id, r.coat]);
    expect([rig(m, first!)!.id, waits()]).toEqual(["ragpicker", [["ragpicker_2", 0]]]);
    expect(m.store.press(blowAt(m, first!))).toBeNull();
    // Till he comes in he stays who he is, though the page knows by then that he has come.
    for (let i = 0; i < 400 && !row(m).includes(first! + 1); i++) {
      for (const [id, coat] of waits()) expect([id, coat]).toEqual(["ragpicker_2", 0]);
      m.run(16);
    }
    m.settle();
    m.run(600);
    expect([rig(m, first! + 1)!.id, rig(m, first! + 1)!.coat]).toEqual(["ragpicker_2", 0]);
    // The page loaded anew: the one who fell is in no row. Regression (2026-12-25): the next stood there in his coat.
    const l = legalActions(noir, herRoomState()).find((x) => x.key === blowAt(herRoom(), first!))!;
    const r = step(noir, herRoomState(), l.action);
    if (!r.ok) throw new Error("no such blow");
    const anew = mount({ prune: true, painted: () => true });
    anew.store.load(saveSession(noir, r.state));
    anew.run(600);
    expect([row(anew), rig(anew, first! + 1)!.id, rig(anew, first! + 1)!.coat]).toEqual([[first! + 1], "ragpicker_2", 0]);
  });

  it("goes round: the one fewest have been, then a coat, and one with a face of his own is nobody else", async () => {
    await painted("pickpocket", "pickpocket_2");
    const before: { figure: string | null; enemy: string }[] = [];
    const comes = (enemy: string, cast: string | null = null) => {
      const next = newcomer(enemy, cast, before, []);
      before.push({ figure: next.figure, enemy });
      return [next.figure, next.coat];
    };
    // The road kid wears the pickpocket's picture; "the lifter" is a name with no picture of its own.
    expect([comes("the_road_kid"), comes("pickpocket"), comes("pickpocket", "the lifter"), comes("pickpocket")]).toEqual([[null, 0], ["pickpocket_2", 0], [null, 1], ["pickpocket_2", 1]]);
    expect(comes("goon")).toEqual([null, 0]);
    // The wiki's rows of a fight are the same people in the same order.
    expect([0, 1, 2, 3].map((n) => nthOf("pickpocket", n))).toEqual([null, "pickpocket_2", null, "pickpocket_2"]);
  });
});

/** Alike as they stand side by side, and meant to be: beasts, things, and the many who come up out of the ground as one. */
const ALIKE: ReadonlySet<string> = new Set(["sewer_rat", "pale_crawler", "drowned_miner", "guest_from_below", "gallery_guest", "window_dummy_1", "window_dummy_2"]);

it("has another coat, or other people, for every picture that comes in again in a fight", () => {
  const c: Content = noir.content;
  const again = new Map<string, string>();
  for (const k of Object.values(c.cases)) {
    const seen = new Set<string>(), been = new Map<string, number>();
    for (const [i, lot] of [k.enemies, ...k.waves.map((w) => w.enemies)].entries()) {
      const them = lot.map((e) => {
        const n = been.get(artIdOf(e.enemy)) ?? 0, people = peopleOf(e.enemy);
        been.set(artIdOf(e.enemy), n + 1);
        return people[n % people.length]!;
      });
      for (const who of them) if (i > 0 && seen.has(who)) again.set(who, k.id);
      for (const who of them) seen.add(who);
    }
  }
  expect(again.size).toBeGreaterThan(15);
  expect([...again].filter(([id]) => !ALIKE.has(id) && COATS[id] === undefined)).toEqual([]);
});
