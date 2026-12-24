import * as THREE from "three";
import { expect, it } from "vitest";
import type { ActNo, EnemyId, GameState } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, observe, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { cardKey } from "../../content/cards.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { comingAfter } from "../skin/heirs.ts";
import { tellsOf } from "../skin/tells.ts";
import { makeFoe, placeOf } from "../skin/foes.ts";
import type { Tells } from "../skin/foes/kit.ts";
import { FLARE_MS, SAG, flareAt, join } from "../skin/foes/kit.ts";
import { PASSAGE } from "../skin/places.ts";
import { makePassage } from "../skin/theatre.tsx";
import { poses, sheet } from "../sprites.ts";

const keys = Object.keys(game.content.enemies);

/** What can be seen of a body at a moment: where each piece of it is, and how far up its lamps are. */
function seen(key: string, tells: Tells, blow = 0) {
  const foe = makeFoe(key), sight: number[] = [];
  foe.animate(4, blow, 0, null, tells);
  foe.root.updateMatrixWorld(true);
  foe.root.traverse((node) => { if (node instanceof THREE.Mesh) sight.push(...node.matrixWorld.elements, node.visible ? 1 : 0); });
  return { foe, sight: [...sight, ...foe.lamps].map((n) => Math.round(n * 1000)) };
}

it("gives every foe a body of its own that stands on the water, in its place, and is cheap to draw", () => {
  const shapes = new Set<string>();
  for (const key of keys) {
    const { foe, sight } = seen(key, {});
    expect(sight.every(Number.isFinite), key).toBe(true);
    let triangles = 0, pieces = 0;
    foe.root.traverse((node) => { if (node instanceof THREE.Mesh && node.visible) { pieces++; triangles += (node.geometry.index?.count ?? 0) / 3; } });
    expect(pieces, key).toBeLessThan(44);
    expect(triangles, key).toBeLessThan(57_000);
    shapes.add(`${pieces}:${triangles}`);
    const still = makeFoe(key);
    still.root.updateMatrixWorld(true);
    const { min, max } = new THREE.Box3().setFromObject(still.root, true);
    // One who wades has the rest of it under the water, where nothing of it is seen.
    expect(min.y, key).toBeGreaterThan(foe.wades ? -0.8 : -0.62);
    // The Eclipse in the whale hangs by cords that go up out of sight.
    expect(max.y, key).toBeLessThan(key === "moth_3_heart" ? 2.2 : 0.8);
  }
  // The two harbour lamps are one shape in two colours.
  expect(shapes.size).toBe(keys.length - 1);
});

it("shows on a foe's body what its rule asks of you", () => {
  const before: Readonly<Record<string, readonly [Tells, Tells]>> = {
    "1_clam": [{ shut: 2 }, { shut: 0 }], "1_gull": [{ thief: 0 }, { thief: 1 }], "1_puff": [{ swells: 0 }, { swells: 9 }], "1_horse": [{ tide: 1 }, { wave: 1 }], "1_nest": [{ flame: 0 }, { flame: 4 }], "1_egg": [{ hatches: 2 }, { hatches: 1 }], "1_snuff": [{ light: 0 }, { light: 3 }], "1_master": [{ arms: 8 }, { arms: 3 }], "1_wright": [{ block: 0 }, { block: 30 }], "1_catfish": [{ light: 0 }, { light: 3 }],
    "2_wax": [{ light: 0 }, { light: 2 }], "2_leech": [{ light: 0 }, { light: 3 }], "2_beadle": [{ counts: 5 }, { counts: 2 }], "2_effigy": [{ asleep: 1 }, { asleep: 0 }],
    "2_chorister": [{ company: 0 }, { company: 0, echoes: 10 }], "2_verger": [{ locks: 2 }, { locks: 0 }], "2_window": [{ health: 1 }, { health: 0.4 }], "2_bell": [{ swells: 0 }, { swells: 8 }], "2_organ": [{ counts: 5 }, { counts: 1 }],
    "2_pipe": [{ company: 2, nth: 0 }, { company: 0, nth: 0 }], "2_organist": [{ next0: 1 }, { next0: 0, next2: 1 }],
    "2_ebb": [{ calls: 1 }, { calls: 0, hushed: 1 }], "2_flow": [{ calls: 1 }, { calls: 0 }], "2_abbot": [{ drawn: 0 }, { drawn: 1 }],
    // It is as tall as it is well, and its flame as long as its Flame.
    "2_candle": [{ health: 1 }, { health: 0.4, flame: 12 }],
    // A grave beside it for every card of yours it has buried.
    "2_sexton": [{ buries: 1 }, { buries: 2 }],
    // It hangs lower the less health it has.
    "3_jelly": [{ health: 1 }, { health: 0.2 }],
    // Cornered at half its health, it strikes twice from there: its crest is up and the cloak no longer shuts.
    "3_gull": [{ health: 0.6 }, { health: 0.5 }],
    // Its claw is whole, or cracked.
    "3_crab": [{ hide: 8 }, { hide: 0 }], "3_angler": [{ flame: 0 }, { flame: 8 }], "3_gloam": [{ light: 0 }, { light: 2 }], "3_weight": [{ next0: 0, next1: 1 }, { next0: 0, next1: 1, stops: 1 }],
    "3_lamprey": [{ fed: 0 }, { fed: 1 }], "3_dial": [{ next0: 1 }, { next0: 0, next1: 1 }], "3_mourner": [{ flame: 0 }, { flame: 4 }], "3_nautilus": [{ learns: 1 }, { learns: 2 }],
    // It waxes and wanes with its Block, and while it stands the sea stands up to it.
    "3_fallen": [{ pulls: 1 }, { pulls: 1, block: 24 }],
    "3_albatross": [{ wing: 0.7 }, { aloft: 1 }],
    "3_last": [{ light: 0 }, { light: 2 }], "3_light": [{ crust: 10 }, { crust: 9 }], "3_keeper": [{ health: 1 }, { health: 0.4 }], "3_lit": [{ light: 0 }, { light: 3 }],
    "3_whale": [{ belly: 0 }, { belly: 2 }], "3_rib": [{ health: 1 }, { health: 0.4 }], "3_heart": [{ caged: 3 }, { caged: 0 }],
  };
  for (const [name, [one, other]] of Object.entries(before)) {
    const key = `moth_${name}`;
    expect(keys, key).toContain(key);
    expect(seen(key, one).sight, key).not.toEqual(seen(key, other).sight);
  }
  // Struck, the spines come out.
  const reach = (hit: number) => { const foe = makeFoe("moth_3_urchin"); foe.animate(4, 0, hit); return new THREE.Box3().setFromObject(foe.root, true).getSize(new THREE.Vector3()).x; };
  expect(reach(1)).toBeGreaterThan(reach(0) * 1.15);
});

it("shows a rule that is over as over in a fight taken up again, where nobody saw it end", () => {
  const over: Tells = { guard: 0, crust: 0, hide: 0, shut: 0, spines: 0, heavy: 0, counts: 0, arms: 0, splits: 0, shoal: 0, learns: 0, locks: 0, calls: 0, withdraws: 0, light: 0, flame: 0, company: 0, next0: 0, next1: 0 };
  for (const key of keys) expect(seen(key, { health: 1 }).sight, key).toEqual(seen(key, { ...over, health: 1 }).sight);
});

it("shows a foe that is down on its knees, and up again for its last move", () => {
  const tall = (key: string, down: number, blow = 0) => { const foe = makeFoe(key); foe.animate(4, blow, 0, null, { down }); return new THREE.Box3().setFromObject(foe.root, true).max.y; };
  for (const key of keys.filter((k) => game.content.enemies[k as EnemyId]!.name.match(/^(Gloam|The Mourner)$/))) {
    expect(tall(key, 1), key).toBeLessThan(tall(key, 0) - 0.2);
    expect(tall(key, 1, 1), key).toBeGreaterThan(tall(key, 1));
  }
});

it("hangs the two harbour lamps on one chain, whole while either lunges, and lets it go when one stands alone", () => {
  const ends = (company: number, blow: number) => {
    const two = ["moth_1_port", "moth_1_star"].map((key, i) => {
      const foe = makeFoe(key), place = new THREE.Group().add(foe.root);
      place.position.set(i === 0 ? 0.4 - 0.9 * blow : 2.2, 0.3 * blow * (1 - i), 0);
      foe.animate(4.3, i === 0 ? blow : 0, 0, null, { company });
      place.updateWorldMatrix(true, true);
      return foe.tie!;
    });
    join(two[0]!, two[1]!);
    return two.map((t) => t.part.localToWorld(new THREE.Vector3(100 * t.way, -SAG, 0)));
  };
  for (const blow of [0, 1]) {
    const [left, right] = ends(1, blow);
    expect(Math.hypot(left!.x - right!.x, left!.y - right!.y)).toBeLessThan(0.001);
  }
  const [left, right] = ends(0, 0);
  expect(right!.x - left!.x).toBeGreaterThan(0.5);
});

it("tells a body the light you hold, its health, its own rule's number and the move it shows", () => {
  const save = client.frames.scripted().find((f) => f.id === "fight-choice")?.save as GameState, o = client.engine.observe(save);
  if (o.screen.view !== "encounter") throw new Error("not a fight");
  const e = o.screen.enemies[0]!, tells = tellsOf(o, { ...o.screen, energy: 2, turn: 1, enemies: o.screen.enemies.map((x) => ({ ...x, hp: x.maxHp / 2 })) } as never, e);
  expect(tells.light).toBe(2);
  expect(tells.health).toBeCloseTo(0.5);
  expect(tells.company).toBe(o.screen.enemies.length - 1);
  expect(tells.belly).toBe(0);
  const move = Number(/_(\d+)$/.exec(e.intent?.action ?? "")?.[1] ?? -1);
  if (move >= 0) expect(tells[`next${move}`]).toBe(1);
});

it("draws every foe for a screen without WebGL, each pose unlike the others", () => {
  const drawn = new Set<string>();
  for (const key of keys) for (const pose of poses(`enemy/${key}`)) {
    const svg = sheet(`enemy/${key}`, pose);
    expect(svg, `${key} ${pose}`).not.toBeNull();
    expect(svg, `${key} ${pose}`).not.toMatch(/NaN|undefined/);
  }
  for (const key of keys) drawn.add(sheet(`enemy/${key}`)!);
  expect(drawn.size).toBe(keys.length);
});

it("knows everyone who can still come into a fight before they come, so that their bodies are built by then", () => {
  const came = new Set<string>();
  // Struck down at once, and struck to half first; with energy held as they fall, and with none.
  for (const [id, room] of Object.entries(game.content.cases)) for (const left of [() => 1, (most: number) => Math.floor(most / 2) + 2]) for (const energy of [1, 9]) {
    const state = newRun(game, { seed: seed(3), difficulty: "hard", deck: Array.from({ length: 12 }, () => ({ card: cardKey("wake"), upgraded: false })) });
    state.run.act = Number(/_(\d)_/.exec(id)![1]) as ActNo;
    // Nobody here blocks, and everyone still to come has to come.
    state.run.maxHp = state.run.hp = 999;
    startEncounter({ game, state, log: createLog(false) }, { caseId: room.id, soured: false, street: null });
    let now: GameState = state;
    for (let turns = 0; turns < 60 && now.screen.screen === "encounter"; turns++) {
      const { enc } = now.screen as { enc: { enemies: { hp: number; maxHp: number; enemy: EnemyId; uid: number }[]; player: { energy: number } } };
      now.run.hp = now.run.maxHp;
      enc.player.energy = energy;
      for (const e of enc.enemies) e.hp = Math.min(e.hp, left(e.maxHp));
      const before = observe(game, now), keeper = room.tier === "boss";
      if (before.screen.view !== "encounter") break;
      const known = comingAfter(before.screen.enemies.map((e) => e.enemy), state.run.act, keeper).slice(), there = new Set(before.screen.enemies.map((e) => e.uid));
      const next = step(game, now, (before.legal.find((l) => l.key.startsWith("play:")) ?? before.legal.find((l) => l.key.startsWith("endTurn"))!).action);
      if (!next.ok) throw new Error(next.rejected.reason);
      now = next.state;
      const after = observe(game, now);
      if (after.screen.view !== "encounter") break;
      for (const e of after.screen.enemies) if (!there.has(e.uid)) {
        came.add(e.enemy);
        expect(known, `${e.enemy} comes in ${id}`).toContain(e.enemy);
        known.splice(known.indexOf(e.enemy), 1);
      }
    }
  }
  // The fights reached everyone who is never there from the start.
  const there = new Set(Object.values(game.content.cases).flatMap((c) => (c.enemies ?? []).map((e) => e.enemy as string)));
  expect(keys.filter((k) => !there.has(k) && !came.has(k))).toEqual([]);
});

it("goes inside the Whale with those who stand there, by way of the dark and back out by it, or at once where the page stands still", () => {
  expect([["moth_3_whale"], ["moth_3_rib", "moth_3_heart"], ["moth_3_heart"], ["moth_3_light"], []].map(placeOf)).toEqual([null, "belly", "belly", null, null]);
  const over = PASSAGE.wait + PASSAGE.ms, passage = makePassage(), ways = (from: number) => Array.from({ length: 40 }, (_, i) => Math.round(1000 * (passage.at(from + (i * over) / 39)?.way ?? 0)));
  passage.go(1000, "belly");
  const into = ways(1000);
  expect([into[0], into.at(-1)]).toEqual([0, 2000]);
  expect(into).toEqual([...into].sort((a, b) => a - b));
  // All dark for a moment, in which the one place becomes the other.
  expect(into.filter((way) => way === 1000).length).toBeGreaterThan(1);
  expect([passage.moving(1000), passage.moving(1000 + over)]).toEqual([true, false]);
  passage.go(9000, null);
  expect(ways(9000)).toEqual(into.map((way) => 2000 - way));
  expect(passage.at(9000 + over)).toBeNull();
  passage.settle("belly", true);
  expect([passage.at(9000), passage.moving(9000)]).toEqual([{ place: "belly", way: 2 }, false]);
});

// 2026-12-23: every light of a foe burned all the way out and home, and a white glare hid its face while it struck.
it("flares a foe's lights for a moment as its blow lands, and lets its face be seen on the way there and back", () => {
  for (const ms of [-200, -1, FLARE_MS, 200]) expect(flareAt(ms), `${ms}`).toBe(0);
  expect(flareAt(30)).toBeGreaterThan(0.9);
  for (const key of keys) {
    // In the middle of a move of its own, all the way out.
    const lamps = (attack: number, flares: number) => { const foe = makeFoe(key); foe.animate(4, attack, 0, { name: `${key}_9`, began: 0, at: 0.5, to: null, blows: { landed: 1, of: 1, next: 0 } }, { health: 1, light: 3, flares }); return [...foe.lamps]; };
    const [still, out, lands] = [lamps(0, 0), lamps(1, 0), lamps(1, 1)];
    out.forEach((l, i) => expect(l, `${key} lamp ${i}`).toBeLessThanOrEqual(still[i]! + 0.2));
    expect(Math.max(...lands.map((l, i) => l - out[i]!)), key).toBeGreaterThan(0.5);
  }
});
