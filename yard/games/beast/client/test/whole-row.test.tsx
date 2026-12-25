// Everybody in a fight stands whole inside its picture, on a desk and on a phone, in every fight there is and in a full
// row of each thing. Regression (seen by the coordinator on 18 pictures, 2026-12-23): a thing leans back to the right
// before its blow, the layout knew only how wide it is at rest, and the last one of every full row was cut by the edge. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/whole-row.test.tsx

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import type { DesignBox, FigureId } from "../../../../packages/shell/src/game.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { FOES, keyOf, staysIn } from "../../mechanics/cage/foes/index.ts";
import { foeFight, playIn } from "../../test/helpers/foe-fight.ts";
import { figureDrawn, figureFeet, look } from "../art.tsx";
import { DRESS } from "../dress.tsx";
import client from "../index.tsx";
import type { Model, Shape } from "../shape.tsx";
import { DROP, HERO, thingFigure } from "../shape.tsx";
import { bodies, landsAt, roomOf } from "../aim.ts";
import { ringAround } from "../fight.tsx";
import type { PhoneFightLayout } from "../phone/fight.tsx";
import { CAST_DRAWN } from "../skin/cast-drawn.ts";
import type { Stance } from "../skin/foe-acts.ts";
import { DOORMAN_READY, COMMANDS, COMMANDS_ALL, DRIVES, GRASPS, LEAPS, POUNCES, POURS, READY, SLAMS, STRUTS, foeActOf, stanced } from "../skin/foe-acts.ts";
import { SIDE_DOOR } from "../skin/names.ts";
import { CAST_RIGHT } from "../skin/reach.ts";
import { inFight } from "../skin/theatre.tsx";
import { fightLayout, sceneWith, standing } from "../table.tsx";
import { MIDDLE, UNIT, drawnOf } from "./drawn.ts";
import { caughtPart, press } from "./last-room.ts";
import { WRITES, writeTable } from "./write-table.ts";

const SIZES = [[1728, 934, "desk"], [1440, 900, "desk"], [844, 390, "phone"], [667, 331, "phone"]] as const;
const BOXES = SIZES.map(([w, h, form]) => {
  const b = boxFor({ w, h }, form, client.fillsWindow);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return { size: `${w}x${h}`, box: b.box };
});

function modelOf(state: unknown): Model {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return store.getSnapshot().model as Model;
}

/** Who is drawn past an edge of the picture, by how many px, and whose plate or next move is not at its feet and inside it. */
function cut(name: string, m: Model): readonly string[] {
  return BOXES.flatMap(({ size, box }) => {
    const scene = sceneWith(DRESS)(m, box)!, l = fightLayout(DRESS, m, box)!;
    const { w } = scene.rect;
    // The side door as it swings open too, for whoever waits at it.
    const bodies = scene.figures.flatMap((f) => (f.art === SIDE_DOOR ? [f.art, stanced(f.art, "let_in")] : [f.art]).flatMap((art) => {
      const { left, right, up } = drawnOf(art);
      const past = Math.max(left * f.height - f.feet.x, f.feet.x + right * f.height - w, up * f.height - f.feet.y);
      return past > 0.5 ? [`${name}, ${size}: ${art} by ${Math.round(past)}`] : [];
    }));
    const signs = l.things.filter((t) => t.stand === "loose").flatMap((t) => {
      const s = l.stands.get(t.figure)!, line = l.lines.get(t.uid)!;
      const inside = line.x >= l.stage.x && line.x + line.w <= l.stage.x + w && s.intent.x > l.stage.x && s.intent.x < l.stage.x + w && s.intent.y > l.stage.y;
      return inside ? [] : [`${name}, ${size}: the signs of ${t.figure}`];
    });
    return [...bodies, ...signs];
  });
}

describe("everybody in a fight", () => {
  it("stands whole inside the picture in every fight as it begins, Regular and Hard", () => {
    const deck = game.content.starterDeck.map((card) => ({ card, upgraded: false }));
    const fights = Object.keys(game.content.cases).flatMap((id) => (["regular", "hard"] as const).map((difficulty) => ({ id, difficulty })));
    expect(fights.length).toBeGreaterThan(100);
    expect(fights.flatMap(({ id, difficulty }) => cut(`${id} on ${difficulty}`, modelOf(encounterState(game, { caseId: id as CaseId, difficulty, soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 5))))).toEqual([]);
  }, 120_000);

  it("stands whole inside it with one to six of each thing in the row, all loose or the first in the open cage", () => {
    const rows = Object.keys(FOES).flatMap((key) => [1, 2, 3, 4, 5, 6].flatMap((n) => [false, true].map((first) => ({ key, n, first }))));
    expect(rows.flatMap(({ key, n, first }) => cut(`${n} of ${key}${first ? ", one in the cage" : ""}`, modelOf(foeFight(Array.from({ length: n }, (_, k) => (first && k === 0 ? { key, in: true as const } : key)), ["duck"]).s)))).toEqual([]);
  }, 120_000);
});

/** Whatever of a boss is drawn outside the ring round it, by more than a px. */
function outOfRing(name: string, m: Model): readonly string[] {
  return BOXES.flatMap(({ size, box }) => {
    const scene = sceneWith(DRESS)(m, box)!, l = fightLayout(DRESS, m, box)!, body = bodies(l, scene, enemyIn(m), game), phone = (l as Partial<PhoneFightLayout>).phone;
    return scene.figures.flatMap((f) => {
      const t = l.things.find((x) => x.figure === f.id), own = body.get(f.id);
      if (own === undefined || t?.stand !== "loose" || figureDrawn(f.art) === null) return [];
      const plate = phone?.columns.find((c) => c.id === f.id)?.r ?? l.lines.get(t.uid)!;
      const ring = ringAround(own, plate, 0), { left, right, up } = drawnOf(f.art), x = l.stage.x + f.feet.x;
      const past = Math.max(ring.x - x + left * f.height, x + right * f.height - ring.x - ring.w, ring.y - l.stage.y - f.feet.y + up * f.height);
      return past > 1 ? [`${name}, ${size}: ${f.art} by ${Math.round(past)}`] : [];
    });
  });
}
const enemyIn = (m: Model) => (uid: number): string => (standing(m).find((e) => (e.uid as unknown as number) === uid)?.enemy as string | undefined) ?? "";

// As asked, 2026-12-24: what is aimed at is met by any part of it that is drawn. Regression: a figure's ring knew it at rest
// alone, and The Doorman's arm, reaching for a door, and SCP-1471's, laid on him, stood out of theirs.
describe("the ring round a loose boss", () => {
  it("has all that is drawn of it, in every fight as it begins and in a row of three of each", () => {
    const deck = game.content.starterDeck.map((card) => ({ card, upgraded: false }));
    const fights = Object.keys(game.content.cases).flatMap((id) => outOfRing(id, modelOf(encounterState(game, { caseId: id as CaseId, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 5))));
    const rows = Object.keys(FOES).flatMap((key) => outOfRing(`3 of ${key}`, modelOf(foeFight([key, key, key], ["duck"]).s)));
    expect([...fights, ...rows]).toEqual([]);
  }, 120_000);

  it("is met by a press on the farthest corner of it", () => {
    for (const key of Object.keys(FOES)) {
      const m = modelOf(foeFight([key], ["duck"]).s);
      for (const { size, box } of BOXES) {
        const scene = sceneWith(DRESS)(m, box)!, l = fightLayout(DRESS, m, box)! as PhoneFightLayout, t = l.things.find((x) => x.stand === "loose"), f = scene.figures.find((x) => x.id === t?.figure);
        if (t === undefined || f === undefined || figureDrawn(f.art) === null) continue;
        const room = roomOf(l, box.form === "phone" ? l.hand.y : l.bandTop, bodies(l, scene, enemyIn(m), game)), { right, up } = drawnOf(f.art);
        const corner = { x: l.stage.x + f.feet.x + right * f.height - 1, y: l.stage.y + f.feet.y - up * f.height + 1 };
        expect([key, size, landsAt({ ...room, beside: 0 }, corner)]).toEqual([key, size, DROP.thing(t.uid)]);
      }
    }
  }, 120_000);
});

describe("the way SCP-939 comes for him", () => {
  // Asked for so (2026-12-24): its way to him must not pass through the cage's front.
  it("goes over the top of the cage, there and home", () => {
    const m = modelOf(playIn(foeFight(["scp_939"], ["hello"]), 0).s), who = m.obs!.screen.view === "encounter" ? thingFigure(m.obs!.screen.enemies[0]!.uid) : HERO;
    for (const { size, box } of BOXES) {
      const l = fightLayout(DRESS, m, box)!, s = l.stands.get(who)!, him = l.stands.get(HERO)!, unit = s.height * UNIT;
      const { root, animate } = inFight(sceneWith(DRESS)(m, box)!.figures.find((x) => x.id === who)!.art), built = root.clone(false), over: number[] = [];
      let nearest = Number.POSITIVE_INFINITY;
      for (let k = 0; k <= 60; k++) {
        root.position.copy(built.position);
        root.quaternion.copy(built.quaternion);
        root.scale.copy(built.scale);
        animate(3 + k / 60, 0, 0, { name: LEAPS, began: 3, at: k / 60, to: { across: (him.feet.x - s.feet.x) / unit, up: 0, tall: him.height / s.height }, blows: { landed: k < 30 ? 0 : 1, of: 1, next: 0 } });
        root.updateMatrixWorld(true);
        const { min, max } = new THREE.Box3().setFromObject(root, true), left = s.feet.x + min.x * unit, right = s.feet.x + max.x * unit;
        nearest = Math.min(nearest, left);
        if (left < l.cage.x + l.cage.w && right > l.cage.x) over.push(s.feet.y - MIDDLE * s.height - min.y * unit - l.cage.y);
      }
      expect(over.length, `${size}: over it`).toBeGreaterThan(10);
      expect(Math.max(...over), `${size}: its lowest foot under the cage's top, in px`).toBeLessThanOrEqual(2);
      expect(nearest, `${size}: at him`).toBeLessThan(him.feet.x + 0.3 * him.height);
    }
  });
});

/**
 * How far left of his feet a blow ends, in his heights: over his belly, his chest or his face as he stands and as it throws
 * him off, and not past him. Measured on his body (skin/figures/beast.glb): his trunk goes from 0.3 left of his feet to 0.17
 * right of them, his face from 0.17 left to 0.03 right, and a blow has that 0.15 further left. Regression (filmed, 2026-12-25):
 * the blows were right for the narrower one drawn in code, and ended at his sleeve, his shoulder or beside his ear.
 */
const ON_HIM = { from: 0.08, arm: 0.02, to: 0.25 } as const;

/** What is drawn of one that strikes him in a move of its own, in px of the page, as `landed` of its blows are in and it is so far to the next, and where he stands. */
function striking(m: Model, who: FigureId, box: DesignBox, pose: string, of: number) {
  const l = fightLayout(DRESS, m, box)!, s = l.stands.get(who)!, him = l.stands.get(HERO)!, unit = s.height * UNIT, floor = s.feet.y - MIDDLE * s.height;
  const { root, animate } = inFight(sceneWith(DRESS)(m, box)!.figures.find((x) => x.id === who)!.art), built = root.clone(false);
  const drawn = (landed: number, next: number) => {
    // A figure whose limbs follow it is given half a second to come to the pose.
    for (let before = 14; before >= 0; before--) {
      root.position.copy(built.position);
      root.quaternion.copy(built.quaternion);
      root.scale.copy(built.scale);
      animate(3 + landed + next - before / 30, 0, 0, { name: pose, began: 3, at: landed === 0 ? next / 2 : 0.5, to: { across: (him.feet.x - s.feet.x) / unit, up: 0, tall: him.height / s.height }, blows: { landed, of, next } });
    }
    root.updateMatrixWorld(true);
    const points: THREE.Vector3[] = [];
    root.traverse((x) => {
      if (!(x instanceof THREE.Mesh) || !x.visible) return;
      const at = x.geometry.getAttribute("position");
      for (let i = 0; i < at.count; i += 7) points.push(x.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(x.matrixWorld));
    });
    return points.map((p) => ({ x: s.feet.x + p.x * unit, y: floor - p.y * unit }));
  };
  return { him, /** How high over his feet the lowest of it is that is over him. */ over: (landed: number, next: number): number => Math.min(...drawn(landed, next).filter((p) => Math.abs(p.x - him.feet.x) < 0.3 * him.height).map((p) => him.feet.y - p.y)), nearest: (landed: number, next: number): number => Math.min(...drawn(landed, next).map((p) => p.x)), farthest: (landed: number, next: number): number => Math.max(...drawn(landed, next).map((p) => p.x)) };
}

// Regression (filmed, 2026-12-24): its arms folded up at the first of five blows and nothing of it came near him.
describe("the way SCP-3125 strikes him", () => {
  it("has an arm on him as each of its five blows lands, and off him between two", () => {
    const m = modelOf(caughtPart()), who = thingFigure(standing(m).find((e) => (e.enemy as string).endsWith("scp_3125"))!.uid as unknown as number);
    for (const { size, box } of BOXES) {
      const { him, nearest } = striking(m, who, box, GRASPS, 5);
      for (const k of [1, 2, 3, 4, 5]) {
        const on = nearest(k, 0);
        expect(on, `${size}: blow ${k}`).toBeLessThan(him.feet.x - ON_HIM.arm * him.height);
        expect(on, `${size}: blow ${k}, not past him`).toBeGreaterThan(him.feet.x - ON_HIM.to * him.height);
        expect(nearest(k - 1, 0.5), `${size}: before blow ${k}`).toBeGreaterThan(on + 0.3 * him.height);
      }
    }
  });
});

// Regression (filmed, 2026-12-25): it slid to him and back in an arc, one held pose with its feet in the air, and its hug hugged nobody.
describe("the way SCP-1048 hugs him", () => {
  it("walks to him on the floor and stands against his leg with its arms over it as the blow lands", () => {
    const act = foeActOf(STRUTS)!, to = { across: -3, up: 0, tall: 2 }, way = [60, 120, 180, 240, 300, 360, 420].map((t) => act.at(t, to));
    expect(Math.max(...way.map((p) => p.up ?? 0))).toBeLessThan(0.03);
    expect(new Set(way.map((p) => Math.floor(p.steps ?? 0))).size).toBeGreaterThanOrEqual(3);
    const m = modelOf(foeFight([{ key: "scp_1048", move: "Big Hug" }], ["duck"]).s), who = thingFigure(standing(m)[0]!.uid as unknown as number);
    for (const { size, box } of BOXES) {
      const { him, nearest, farthest } = striking(m, who, box, STRUTS, 1);
      expect(nearest(1, 0), `${size}: its arms are over his leg`).toBeLessThan(him.feet.x + 0.1 * him.height);
      expect(farthest(1, 0), `${size}: it stands beside him`).toBeGreaterThan(him.feet.x + 0.2 * him.height);
    }
  });
});

// Regression (filmed, 2026-12-24): the one pose he strikes in slid over the floor and back, drawn back from nothing.
describe("the way the Doorman strikes him", () => {
  it("draws back before he sets out and between two blows, and has his door on him, or his gloves, as each lands", () => {
    for (const [key, pose] of [["gate_one", SLAMS], ["gate_chains", SLAMS], ["gate_two", POURS]] as const) {
      const m = modelOf(foeFight([key], ["duck"]).s), who = thingFigure(standing(m)[0]!.uid as unknown as number);
      for (const { size, box } of BOXES) {
        const { him, nearest } = striking(m, who, box, pose, 2), name = `${key}, ${size}`;
        expect(nearest(0, 0.2), `${name}: drawn back`).toBeGreaterThan(nearest(0, 0) + 0.02 * him.height);
        for (const k of [1, 2]) {
          expect(nearest(k, 0), `${name}: blow ${k}`).toBeLessThan(him.feet.x - ON_HIM.from * him.height);
          expect(nearest(k, 0), `${name}: blow ${k}, not past him`).toBeGreaterThan(him.feet.x - ON_HIM.to * him.height);
        }
        expect(nearest(1, 0.5), `${name}: between the two`).toBeGreaterThan(nearest(1, 0) + 0.12 * him.height);
      }
    }
  });
});

// Regression (filmed, 2026-12-25): with each blow the whole machine, several tons of it, rose off the floor and slid at him.
describe("the way SCP-914 strikes him", () => {
  it("has its rod on him as each blow lands, half home between two, and stands where it stood", () => {
    const m = modelOf(foeFight(["scp_914"], ["duck"]).s), who = thingFigure(standing(m)[0]!.uid as unknown as number);
    for (const { size, box } of BOXES) {
      const { him, nearest, farthest } = striking(m, who, box, DRIVES, 2);
      for (const k of [1, 2]) {
        expect(nearest(k, 0), `${size}: blow ${k}`).toBeLessThan(him.feet.x - ON_HIM.from * him.height);
        expect(nearest(k, 0), `${size}: blow ${k}, not past him`).toBeGreaterThan(him.feet.x - ON_HIM.to * him.height);
        expect(Math.abs(farthest(k, 0) - farthest(0, 0)), `${size}: it stays`).toBeLessThan(0.02 * him.height);
      }
      expect(nearest(1, 0.45), `${size}: between the two`).toBeGreaterThan(nearest(1, 0) + 0.3 * him.height);
    }
  });
});

// Regression (filmed, 2026-12-24): she slid over the floor to touch him with a hand, and did not draw it back between two blows.
describe("the way O5 strikes him", () => {
  it("has a shutter down on his head as each blow lands, off it between two, and stands where she stood", () => {
    const m = modelOf(foeFight(["director"], ["duck"]).s), who = thingFigure(standing(m)[0]!.uid as unknown as number);
    for (const { size, box } of BOXES) {
      for (const [pose, of] of [[COMMANDS, 2], [COMMANDS_ALL, 1]] as const) {
        const { him, over, farthest } = striking(m, who, box, pose, of), name = `${pose}, ${size}`;
        expect(over(0, 0), `${name}: before it`).toBe(Number.POSITIVE_INFINITY);
        for (let k = 1; k <= of; k++) {
          const on = over(k, 0);
          expect(on, `${name}: blow ${k}`).toBeLessThan(0.8 * him.height);
          expect(on, `${name}: blow ${k}, not through him`).toBeGreaterThan(0.45 * him.height);
          expect(over(k - 1, 0.5), `${name}: before blow ${k}`).toBeGreaterThan(on + 0.15 * him.height);
          expect(Math.abs(farthest(k, 0) - farthest(0, 0)), `${name}: she stays`).toBeLessThan(0.25 * him.height);
        }
      }
    }
  });
});

// 2026-12-24, as asked: "they should all attack at once". Each of the five jumps at him from its own place.
describe("the way SCP-3125's spiders come for him", () => {
  it("is on him from every place in both ranks, and never out of the picture", () => {
    let state = caughtPart();
    for (let turn = 2; turn <= 7; turn++) state = press(state, "endTurn:press");
    const m = modelOf(state), spiders = standing(m).filter((e) => (e.enemy as string).endsWith("spider")).map((e) => thingFigure(e.uid as unknown as number));
    expect(spiders).toHaveLength(5);
    const wrong = BOXES.flatMap(({ size, box }) => {
      const l = fightLayout(DRESS, m, box)!, scene = sceneWith(DRESS)(m, box)!, him = l.stands.get(HERO)!;
      return spiders.flatMap((who, place) => {
        const s = l.stands.get(who)!, unit = s.height * UNIT, floor = s.feet.y - MIDDLE * s.height;
        const { root, animate } = inFight(scene.figures.find((x) => x.id === who)!.art), built = root.clone(false);
        let [nearest, highest] = [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY];
        for (let k = 0; k <= 60; k++) {
          root.position.copy(built.position);
          root.quaternion.copy(built.quaternion);
          root.scale.copy(built.scale);
          animate(3 + k / 60, 0, 0, { name: POUNCES, began: 3, at: k / 60, to: { across: (him.feet.x - s.feet.x) / unit, up: 0, tall: him.height / s.height }, blows: { landed: k < 30 ? 0 : 1, of: 1, next: 0 } });
          root.updateMatrixWorld(true);
          const { min, max } = new THREE.Box3().setFromObject(root, true), left = s.feet.x + min.x * unit;
          nearest = Math.min(nearest, left);
          highest = Math.min(highest, floor - max.y * unit - l.stage.y);
        }
        const said = (what: string, px: number) => `${size}, place ${place + 1}: ${what} by ${Math.round(px)}`;
        return [
          ...(nearest > him.feet.x + 0.1 * him.height ? [said("short of him", nearest - him.feet.x)] : []),
          ...(highest < 0 ? [said("out of the picture", -highest)] : []),
        ];
      });
    });
    expect(wrong).toEqual([]);
  }, 120_000);
});

/** How a thing stands in the row by its own rule (table.tsx `stanceOf`), beside how it stands before a blow (`READY`). */
const BY_RULE: Readonly<Record<string, readonly Stance[]>> = {
  hands: ["holds"], clerk: ["snaps"], copy: ["apes"], vents: ["hides"], kennel_dog: ["listens"], head: ["order"], big_moth: ["leans"], spider: ["thins"],
  scp_2006: ["seen_it"], scp_1471: ["lays_by"], scp_939: ["hears"], scp_3199: ["egg", "tiny"], scp_096: ["sobs", "seen"], scp_173: ["watched"], scp_035: ["fell"], scp_049: ["writes"], scp_106: ["in_wall"], scp_914: ["ajar", "gapes", "fine", "veryFine", "rough", "coarse"],
  gate_one: Object.values(DOORMAN_READY), gate_two: Object.values(DOORMAN_READY), gate_chains: Object.values(DOORMAN_READY), gate_fire: Object.values(DOORMAN_READY),
};

describe("the room a figure leaning back is given", () => {
  // The line to write in skin/reach.ts for a figure whose shape or stance changed, or a new one, is in the failure;
  // write-table.ts has the command that writes them all.
  it("is as far right as it is drawn, however it stands", () => {
    // One that stays in the cage is drawn there and never in the row.
    const measured = Object.keys(game.content.enemies).filter((id) => !staysIn(id)).map((id) => {
      const art = look.figureArt(id), ready = READY[keyOf(id)] ?? [];
      const ways = [...(typeof ready === "string" ? [ready] : Object.values(ready)), ...(BY_RULE[keyOf(id)] ?? [])];
      const right = Math.max(...[art, ...ways.map((so) => stanced(art, so)), stanced(art, ...ways.slice(0, 2))].map((key) => drawnOf(key).right));
      return [art, Math.ceil((right - figureFeet(art)) * 100) / 100] as const;
    });
    if (WRITES) return writeTable("reach.ts", "CAST_RIGHT", Object.fromEntries(measured));
    expect(CAST_RIGHT).toEqual(Object.fromEntries(measured));
    expect(CAST_RIGHT[HERO]).toBeUndefined();
  });
});

const up2 = (n: number): number => Math.ceil(Math.round(n * 1e4) / 100) / 100 + 0;
/** The box of a figure's art key as `CAST_DRAWN` has it: rounded up, so no part is left out. */
const boxOf = (art: string): readonly [number, number, number] => {
  const { left, right, up } = drawnOf(art);
  return [up2(left), up2(right), up2(up)];
};

describe("the ring round a boss", () => {
  // The line to write in skin/cast-drawn.ts for one whose shape or stance changed, or a new one, is in the failure.
  it("goes by as much as is drawn of it, however it stands", () => {
    const measured: Record<string, Record<string, readonly [number, number, number]>> = {};
    for (const [id, def] of Object.entries(game.content.enemies)) {
      if (def.role !== "boss" || staysIn(id)) continue;
      const art = look.figureArt(id), ready = READY[keyOf(id)] ?? [], moves = typeof ready === "string" ? [ready] : Object.values(ready), rules = BY_RULE[keyOf(id)] ?? [];
      const boxes: Record<string, readonly [number, number, number]> = (measured[art] ??= { rest: boxOf(art) });
      for (const so of [...moves, ...rules, "sleeps" as const]) boxes[so] = boxOf(stanced(art, so));
      // Its rule and its move together, where that is more than both, or much less.
      for (const rule of rules) for (const move of moves) {
        const both = boxOf(stanced(art, rule, move)), past = both.map((n, i) => n - Math.max(boxes[rule]![i]!, boxes[move]![i]!));
        if (rule !== move && past.some((n) => n > 0.02 || n < -0.1)) boxes[`${rule}+${move}`] = both;
      }
    }
    if (WRITES) return writeTable("cast-drawn.ts", "CAST_DRAWN", measured);
    expect(CAST_DRAWN).toEqual(measured);
  }, 120_000);
});
