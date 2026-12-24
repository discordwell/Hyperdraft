// Everybody in a fight stands whole inside its picture, on a desk and on a phone, in every fight there is and in a full
// row of each thing. Regression (seen by the coordinator on 18 pictures, 2026-12-23): a thing leans back to the right
// before its blow, the layout knew only how wide it is at rest, and the last one of every full row was cut by the edge. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/whole-row.test.tsx

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { FOES } from "../../mechanics/cage/foes/index.ts";
import { foeFight, playIn } from "../../test/helpers/foe-fight.ts";
import { figureRight } from "../art.tsx";
import { DRESS } from "../dress.tsx";
import client from "../index.tsx";
import type { Model, Shape } from "../shape.tsx";
import { DROP, HERO, thingFigure } from "../shape.tsx";
import { bodies, landsAt, roomOf } from "../aim.ts";
import { ringAround } from "../fight.tsx";
import type { PhoneFightLayout } from "../phone/fight.tsx";
import { CAST_DRAWN } from "../skin/cast-drawn.ts";
import { LEAPS, stanced } from "../skin/foe-acts.ts";
import { SIDE_DOOR } from "../skin/names.ts";
import { inFight } from "../skin/theatre.tsx";
import { fightLayout, sceneWith, standing } from "../table.tsx";
import { MIDDLE, UNIT, drawnOf, measured } from "./drawn.ts";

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

/** How far an arm of The Hands reaches to whom it holds, in an art key: it lies on that one, and a press there is that one's. */
const REACHES = /\+to\d+/;

/** Whatever of a loose thing is drawn outside the ring round it, by more than a px. */
function outOfRing(name: string, m: Model): readonly string[] {
  return BOXES.flatMap(({ size, box }) => {
    const scene = sceneWith(DRESS)(m, box)!, l = fightLayout(DRESS, m, box)!, body = bodies(l, scene, enemyIn(m), game), phone = (l as Partial<PhoneFightLayout>).phone;
    return scene.figures.flatMap((f) => {
      const t = l.things.find((x) => x.figure === f.id), own = body.get(f.id);
      if (own === undefined || t?.stand !== "loose") return [];
      const plate = phone?.columns.find((c) => c.id === f.id)?.r ?? l.lines.get(t.uid)!;
      const ring = ringAround(own, plate, 0), { left, right, up } = drawnOf(f.art.replace(REACHES, "")), x = l.stage.x + f.feet.x;
      const past = Math.max(ring.x - x + left * f.height, x + right * f.height - ring.x - ring.w, ring.y - l.stage.y - f.feet.y + up * f.height);
      return past > 1 ? [`${name}, ${size}: ${f.art} by ${Math.round(past)}`] : [];
    });
  });
}
const enemyIn = (m: Model) => (uid: number): string => (standing(m).find((e) => (e.uid as unknown as number) === uid)?.enemy as string | undefined) ?? "";

// "It can be taken by any part of it that is drawn" (2026-12-24). Regression: The Tapper's slab leaned a third of itself out of its ring.
describe("the ring round a thing", () => {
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
        if (t === undefined || f === undefined) continue;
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

describe("the room round a figure", () => {
  // The line to write in skin/cast-drawn.ts for a figure whose shape or stance changed, or a new one, is in the failure.
  it("is as much as is drawn of it, however it stands", () => {
    expect(CAST_DRAWN).toEqual(measured());
    // The farthest right it is drawn: The Tapper's slab before its blow.
    expect(figureRight("enemy/beast_tapper")).toBe(CAST_DRAWN["enemy/beast_tapper"]!["tilts"]![1]);
  }, 120_000);
});
