// The Beast's acts (skin/acts.ts; BRIEF 5.99, 2026-12-22): each card's blow is seen, by a row of its own that no other
// card shares, and he plays it where the card acts: there by the blow's frame, home after it, and an act cut short by the
// next card goes on from where he stands. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/hero-acts.test.tsx

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { ACTS, CHASE, DOOR, FALLS, REARS, WON, actNamed, goesTo, keyOf } from "../skin/acts.ts";
import type { Act } from "../../../../packages/shell/src/stage/director.ts";
import type { Body, Room } from "../skin/places.ts";
import { ROOM, TALL } from "../skin/places.ts";
import { LANDS, MOTIONS } from "../skin/motions.ts";
import { PROP_NAMES } from "../skin/props.ts";
import { SCENERY_NAMES } from "../skin/scenery.ts";
import { STAGED } from "../skin/staged.ts";
import { IN_A_FIGHT, inFight, roomOf } from "../skin/theatre.tsx";
import { TROPHY_PROPS } from "../skin/trophies.ts";
import { isDark } from "../skin/flies.ts";
import type { Shape } from "../shape.tsx";
import { HERO } from "../shape.tsx";
import { Vector3 } from "three";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { ThingPut } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { DRESS } from "../dress.tsx";
import client from "../index.tsx";
import { sceneWith } from "../table.tsx";

const CARDS = Object.keys(game.content.cards);
const NAMES = [...CARDS, CHASE, DOOR];

/** A thing half his height, two and a half heights off. */
const THING = { across: 2.5, up: -0.25, tall: 0.5 };
const act = (name: string, at: number, began = 1): Act => {
  const row = actNamed(name);
  return { name, began, at, to: row !== null && goesTo(row) ? THING : null, blows: { landed: at >= 0.5 ? 1 : 0, of: 1, next: 0 } };
};

type Him = ReturnType<typeof inFight>;
/** Plays him through an act from `from` to `to`, a frame every 17 ms of 700, and says where the last one put him. */
function play(him: Him, name: string, from: number, to: number, began = 1): readonly [number, number] {
  let place: readonly [number, number] = [0, 0];
  for (let at = from; ; at = Math.min(to, at + 0.024)) {
    place = him.animate(began + at * 0.7, 0, 0, act(name, at, began)) ?? [0, 0];
    if (at >= to) return place;
  }
}

describe("the Beast's acts", () => {
  it("gives every card a row of its own, and no family's stand-in", () => {
    expect(CARDS.filter((id) => ACTS[keyOf(id)] === undefined)).toEqual([]);
  });

  it("has no two cards do the same: another motion, another thing in his hand, or another place", () => {
    const seen = new Map<string, string[]>();
    for (const id of CARDS) {
      const row = ACTS[keyOf(id)]!, says = JSON.stringify([row.motion, row.hand ?? "bare", row.hand === undefined ? row.stand ?? MOTIONS[row.motion].stand : ""]);
      seen.set(says, [...(seen.get(says) ?? []), id]);
    }
    expect([...seen.values()].filter((ids) => ids.length > 1)).toEqual([]);
  });

  it("names no card the pack does not have, and builds nothing that he never holds and no picture or trophy shows", () => {
    const ids = new Set(Object.keys(game.content.cards).map(keyOf));
    expect(Object.keys(ACTS).filter((key) => !ids.has(key))).toEqual([]);
    const shown = new Set(Object.values(STAGED).flatMap(({ him, things = [] }) => [him?.holds?.name, ...things.map(({ name }) => name)]));
    const held = new Set([...NAMES, REARS, ...Object.values(WON)].map((name) => actNamed(name)?.hand));
    expect(PROP_NAMES.filter((name) => !held.has(name) && !shown.has(name) && !TROPHY_PROPS.has(name))).toEqual([]);
    expect(SCENERY_NAMES.filter((name) => !shown.has(name))).toEqual([]);
  });

  it("goes to the thing for every card that aims at one", () => {
    const aims = Object.values(game.content.cards).filter((card) => /"sel":"chosen"/.test(JSON.stringify(card)));
    expect(aims.length).toBeGreaterThan(20);
    expect(aims.map((card) => card.id).filter((id) => !goesTo(actNamed(id)!))).toEqual([]);
  });

  it("goes where the card acts, and is there on the blow's frame, and home after it", { timeout: 60_000 }, () => {
    const him = inFight(HERO);
    const wrong: string[] = [];
    NAMES.forEach((name, k) => {
      const row = actNamed(name)!, began = 10 * (k + 1);
      const [across, up] = play(him, name, 0, 0.5, began);
      const stand = row.stand ?? MOTIONS[row.motion].stand;
      const off = Math.abs(across - (goesTo(row) ? THING.across : stand === "door" ? ROOM.cage[1] : 0));
      if (off > 1) wrong.push(`${name} strikes from ${across.toFixed(2)}`);
      if (up > 0.5) wrong.push(`${name} is ${up.toFixed(2)} off the floor`);
      const home = play(him, name, 0.5, 1, began);
      if (Math.abs(home[0]) + Math.abs(home[1]) > 0.01) wrong.push(`${name} ends at ${home[0].toFixed(2)}, ${home[1].toFixed(2)}`);
    });
    expect(wrong).toEqual([]);
  });

  it("goes on from where he stands when the next card cuts an act short, and walks home when none does", () => {
    const him = inFight(HERO);
    const [there] = play(him, "beast_surprise", 0, 0.6, 1);
    expect(there).toBeGreaterThan(1.5);
    const [next] = him.animate(1.44, 0, 0, act("beast_put_up_bars", 0, 1.44)) ?? [0];
    expect(Math.abs(next - there)).toBeLessThan(0.05);
    const [cut] = play(him, "beast_put_up_bars", 0, 0.2, 1.44);
    const [first] = him.animate(1.6, 0, 0, null) ?? [0];
    expect(Math.abs(first - cut)).toBeLessThan(0.15);
    for (let t = 1.62; t < 2.1; t += 0.017) him.animate(t, 0, 0, null);
    expect(him.animate(2.1, 0, 0, null)).toEqual([0, 0]);
  });

  it("goes down by the run's last blow and stays down, above the floor", () => {
    const him = inFight(HERO), at3 = new Vector3();
    const head = (at: number): number => {
      him.animate(1 + at * 2.4, 0, 0, act(FALLS, at));
      him.root.updateMatrixWorld(true);
      return him.root.getObjectByName("head")!.getWorldPosition(at3).y;
    };
    const stood = head(0), lies: number[] = [];
    for (let at = 0; at <= 1; at += 0.01) {
      const y = head(at);
      if (at > LANDS * 1.9) lies.push(y);
    }
    expect(Math.max(...lies)).toBeLessThan(stood - 0.4);
    expect(Math.min(...lies)).toBeGreaterThan(-0.5);
  });

  it("is asked for his cards alone: a pose that is no card's keeps the stage's own blow", () => {
    const { plays } = inFight(HERO) as { plays?: (name: string) => boolean | "goes" };
    expect(CARDS.map((id) => plays?.(id)).every((x) => x === "goes")).toBe(true);
    // Nor does a thing play one: its own acts are its rule's (foe-acts.ts).
    const { plays: thing } = inFight("enemy/beast_moth") as { plays?: (name: string) => boolean | "goes" };
    expect([plays?.("attack"), plays?.("play"), ...["attack", "play", ...CARDS].map((x) => thing?.(x))].filter((x) => x !== false)).toEqual([]);
  });

  // Regression (a new player's picture, 2026-12-22): he stood in front of SCP-173 as its fright landed, so it was seen by
  // nobody. He goes to a thing, stands by it and comes home behind everything out in the room. Where one as tall as he is
  // stands there he may go before the others (2026-12-25: SCP-914 hid him at the blow): never before the one he frightens,
  // and on the blow before nobody shorter than he is. By 0.6 he runs home, past the open cage and who is in it.
  it("covers nobody: never the one he frightens, on the blow nobody shorter than he is, and no one at all where none is as tall as he is", { timeout: 120_000 }, () => {
    const inside = (key: string): ThingPut => ({ key, in: true });
    const rooms: readonly (readonly ThingPut[])[] = [["scp_173"], ["bear"], [inside("moth"), "scp_173", "chair"], ["moth", "guard", "chair"], ["moth", "chair", "guard", "hands"]];
    // One card for each way he goes there.
    const ways = new Map(CARDS.filter((id) => goesTo(actNamed(id)!)).map((id) => { const row = actNamed(id)!, motion = MOTIONS[row.motion]; return [JSON.stringify([row.motion, row.stand ?? motion.stand, isDark(row.fly ?? motion.fly)]), id]; }));
    const him = inFight(HERO), at3 = new Vector3(), wrong: string[] = [];
    let began = 1000;
    for (const [w, h] of [[1728, 934], [844, 390]] as const) for (const row of rooms) {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "instant" });
      store.loadFixture(foeFight(row, [], { bars: 60 }).s as Shape["state"]);
      store.settleNow();
      const box = boxFor({ w, h }, h < 500 ? "phone" : "desk");
      if (!box.ok) throw new Error(`no box at ${w} by ${h}`);
      const room: Room = roomOf(sceneWith(DRESS)(store.getSnapshot().model, box.box)!);
      const out = room.others!.filter((b) => b.who !== undefined);
      expect(out.length, "things out in the room").toBe(row.filter((x) => typeof x === "string").length);
      for (const name of ways.values()) for (const it of out) {
        began += 10;
        const to = { across: (it.from + it.to) / 2, up: 0, tall: it.tall, who: it.who! };
        const says = `${name} at ${it.who!} of ${out.length}, ${w} wide`;
        for (let k = 0; k <= 20; k++) {
          const at = k / 20;
          him.animate(began + at * 0.7, 0, 0, { name, began, at, to, blows: { landed: at >= 0.5 ? 1 : 0, of: 1, next: 0 } }, null, room);
          him.root.updateMatrixWorld(true);
          const head = him.root.getObjectByName("head")!.getWorldPosition(at3);
          const covered = room.others!.filter((b) => head.x + 0.25 > b.from && head.x - 0.25 < b.to && head.z > -0.5), asTall = (b: Body): boolean => b.tall / IN_A_FIGHT.size >= TALL;
          const never = covered.filter((b) => b.who === it.who || !room.others!.some(asTall) || (at >= 0.45 && at <= 0.55 && !asTall(b)));
          if (never.length > 0) wrong.push(`${says}: before ${never.map((b) => `${b.who ?? "one in the cage"} ${b.from.toFixed(2)}..${b.to.toFixed(2)}`).join(" and ")} at ${at}, x ${head.x.toFixed(2)}`);
          // By the thing on the blow, unless the dark is his: then he may light it from his own place. A little further off beside
          // Site Security, whose pole reaches past him on both sides (2026-12-24; 1.25 until then).
          const past = [...out].sort((a, b) => a.to - b.to).at(-1)!, row1 = actNamed(name)!, goal = (row1.stand ?? MOTIONS[row1.motion].stand) === "end" ? past : it;
          if (at === 0.5 && !isDark(row1.fly ?? MOTIONS[row1.motion].fly) && Math.max(goal.from - head.x, head.x - goal.to) > 1.4) wrong.push(`${says}: ${Math.max(goal.from - head.x, head.x - goal.to).toFixed(2)} from it`);
        }
      }
    }
    expect([...new Set(wrong)]).toEqual([]);
  });
});
