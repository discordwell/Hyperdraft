// Everybody in a fight stands whole inside its picture, on a desk and on a phone, in every fight there is and in a full
// row of each thing. Regression (seen by the coordinator on 18 pictures, 2026-12-23): a thing leans back to the right
// before its blow, the layout knew only how wide it is at rest, and the last one of every full row was cut by the edge. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/whole-row.test.tsx

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { DesignBox, FigureId } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { FOES } from "../../mechanics/cage/foes/index.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { figureDrawn } from "../art.tsx";
import { DRESS } from "../dress.tsx";
import client from "../index.tsx";
import type { Model, Shape } from "../shape.tsx";
import { DROP, HERO, thingFigure } from "../shape.tsx";
import { bodies, landsAt, roomOf } from "../aim.ts";
import { ringAround } from "../fight.tsx";
import type { PhoneFightLayout } from "../phone/fight.tsx";
import { COMMANDS, COMMANDS_ALL, DRIVES, GRASPS, LEAPS, LUNGES, POUNCES, POURS, SLAMS, STRUTS, foeActOf, stanced } from "../skin/foe-acts.ts";
import { SIDE_DOOR } from "../skin/names.ts";
import { inFight } from "../skin/theatre.tsx";
import { fightLayout, sceneWith, standing } from "../table.tsx";
import { MIDDLE, UNIT, drawnOf } from "./drawn.ts";
import { caughtPart, press } from "./last-room.ts";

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
  return { him, /** How far under the cage's top the lowest of it is as it passes there, in px. */ under: (next: number): number => Math.max(...drawn(0, next).filter((p) => p.x > l.cage.x && p.x < l.cage.x + l.cage.w).map((p) => p.y - l.cage.y)), /** How high over his feet the lowest of it is that is over him. */ over: (landed: number, next: number): number => Math.min(...drawn(landed, next).filter((p) => Math.abs(p.x - him.feet.x) < 0.3 * him.height).map((p) => him.feet.y - p.y)), nearest: (landed: number, next: number): number => Math.min(...drawn(landed, next).map((p) => p.x)), farthest: (landed: number, next: number): number => Math.max(...drawn(landed, next).map((p) => p.x)) };
}

/** Those who strike him in a move of their own, each by the pose it is, and how many blows are tried. */
const STRIKE = [
  ["scp_3125", GRASPS, 5], ["gate_one", SLAMS, 2], ["gate_chains", SLAMS, 2], ["gate_two", POURS, 2], ["scp_914", DRIVES, 2], ["director", COMMANDS, 2], ["director", COMMANDS_ALL, 1], ["scp_1048", STRUTS, 1], ["scp_682", LUNGES, 1], ["scp_939", LEAPS, 1],
] as const;

// Regression (filmed, 2026-12-24 and 25): arms that folded up short of him, a machine of several tons and O5 herself that slid over the floor to him, a hug that hugged
// nobody, jaws that shut past him at the picture's edge.
describe("whoever strikes him", () => {
  it("has it on him as each blow lands, neither short of him nor past him, and off him between two; the machine and O5 do it from where they stand", () => {
    const wrong: string[] = [];
    for (const [key, pose, of] of STRIKE) {
      const m = modelOf(key === "scp_3125" ? caughtPart() : foeFight([key], ["duck"]).s), who = thingFigure(standing(m).find((e) => (e.enemy as string).endsWith(key))!.uid as unknown as number);
      for (const { size, box } of BOXES.filter((_, k) => k % 2 === 0)) {
        const { him, nearest, farthest, over, under } = striking(m, who, box, pose, of), tall = him.height, say = (ok: boolean, what: string): void => void (ok || wrong.push(`${key} ${pose}, ${size}: ${what}`));
        // As asked, 2026-12-24: SCP-939 goes over the top of the cage and not through its front.
        if (key === "scp_939") say(Math.max(...Array.from({ length: 9 }, (_, k) => under((k + 1) / 10))) <= 2, "it goes through the cage");
        // Hers comes down on his head from above; SCP-1048 stands beside his leg.
        const down = key === "director", [short, past] = key === "scp_1048" ? [-0.1, ON_HIM.to] : key === "scp_939" || key === "scp_682" ? [-0.3, Infinity] : [ON_HIM.arm, ON_HIM.to];
        for (let k = 1; k <= of; k++) {
          const on = down ? over(k, 0) : nearest(k, 0), before = down ? over(k - 1, 0.5) : nearest(k - 1, 0.5);
          say(down ? on < 0.8 * tall : on < him.feet.x - short * tall, `blow ${k} is short of him`);
          say(down ? on > 0.45 * tall : on > him.feet.x - past * tall, `blow ${k} is past him`);
          say(before > on + 0.12 * tall, `it is on him before blow ${k}`);
          if (down || key === "scp_914") say(Math.abs(farthest(k, 0) - farthest(0, 0)) < 0.25 * tall, "it has left its place");
        }
      }
    }
    // SCP-1048 walks to him on the floor, step by step.
    const way = [60, 120, 180, 240, 300, 360, 420].map((t) => foeActOf(STRUTS)!.at(t, { across: -3, up: 0, tall: 2 }));
    if (way.some((p) => (p.up ?? 0) >= 0.03) || new Set(way.map((p) => Math.floor(p.steps ?? 0))).size < 3) wrong.push("scp_1048 slides to him");
    expect(wrong).toEqual([]);
  }, 120_000);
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

