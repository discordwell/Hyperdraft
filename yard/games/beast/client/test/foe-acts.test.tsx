// What a thing's body does as its own rule works (skin/foe-acts.ts; 2026-12-22): a row for every sign, seen by the time
// the rule lands and over by itself, aimed at what the rule touches, and never held for. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/foe-acts.test.tsx

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { cloneState, createLog, foldEvents, legalAction, newRun, observe, playerEvents, playerView, seed, startEncounter, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import type { EventBlock, GameEvent } from "../../../../packages/core/src/index.ts";
import type { Log, MotionLevel } from "../../../../packages/shell/src/game.ts";
import type { Act } from "../../../../packages/shell/src/stage/director.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { cueTiming } from "../../../../packages/shell/src/stage/timing.ts";
import { ACT_THREE_THINGS } from "../../content/act3/things.ts";
import { ONE_HAND } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { FOES, keyOf } from "../../mechanics/cage/foes/index.ts";
import { BREATH_FROM } from "../../mechanics/cage/foes/scp_939.ts";
import type { CageState, SignKind } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { foeFight, lineOf, playIn, press } from "../../test/helpers/foe-fight.ts";
import { cues } from "../beats.tsx";
import type { BeastEvent, BeastObs, Shape } from "../shape.tsx";
import { HERO, thingFigure } from "../shape.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { ROOM_OPENS, UNFOLDS } from "../room-door.ts";
import { castKind, makeCast, type Figure } from "../skin/cast.ts";
import { GIVES } from "../skin/prize-box.ts";
import { inFight, type CagedScene } from "../skin/theatre.tsx";
import { paled } from "../skin/kit.ts";
import type { Stance } from "../skin/foe-acts.ts";
import { ACT_LEAD } from "../../../../packages/shell/src/stage/weight.ts";
import { ANSWERS, BARES, BARES_FOR, COMMANDS, COMMANDS_ALL, DOORMAN_READY, FOE_ACTS, FOE_LEAD, GOES_OVER, LEAPS, PEEKS, POUNCE, POUNCES, READY, SEARCHES, STANCES, SWEPT, foeActOf, isKey, isShut, readyFor, stanced, standing, unstanced } from "../skin/foe-acts.ts";
import { toldAfter } from "../slice.tsx";
import { sceneOf } from "../table.tsx";

const NAMES = [...Object.keys(FOE_ACTS), ANSWERS];
/** Him, four of its own heights off to the left, twice as tall. */
const HIM = { across: -4, up: 0, tall: 2 };

const thing = makeCast("enemy/beast_third_chair");
/** Where a thing's middle is, how it is turned and how big it is, `ms` into an act; its root is put back first, as the stage does every frame. */
function stands(name: string, ms: number, to: Act["to"] = HIM): readonly number[] {
  const { root, animate } = thing;
  root.position.set(0, 0, 0);
  root.rotation.set(0, 0, 0);
  root.scale.set(1, 1, 1);
  animate(0, 0, 0, { name, began: 1, at: ms / foeActOf(name)!.ms, to, blows: { landed: 0, of: 0, next: 0 } });
  return [...root.position.toArray(), Math.sin(root.rotation.y), Math.cos(root.rotation.y), root.rotation.z, ...root.scale.toArray()];
}
const REST = [0, 0, 0, 0, 1, 0, 1, 1, 1];
const off = (name: string, ms: number, to?: Act["to"]): number => Math.max(...stands(name, ms, to).map((x, i) => Math.abs(x - REST[i]!)));

describe("a thing's own acts", () => {
  // Regression (2026-12-23): SCP-106 sinks as the turn ends, and his blow, begun under that, landed on him from across the room.
  it("leave its crossing to the stage where the act stays in its place, so a blow that begins under it still comes to him", () => {
    const { plays } = makeCast("enemy/beast_a2_scp_106");
    expect(plays?.("sinks")).toBe(true);
    for (const name of NAMES) expect(plays?.(name), name).toBe(foeActOf(name)!.aim === "none" ? true : "goes");
  });

  it("start and end as it stands, and are seen by the time the rule lands", () => {
    for (const name of NAMES) {
      const { ms } = foeActOf(name)!;
      expect([off(name, 0), off(name, ms)].map((x) => x < 0.02), name).toEqual([true, true]);
      const body = Math.max(...[0.5, 0.75, 1, 1.15].map((k) => off(name, k * FOE_LEAD)));
      // SCP-1471 takes no step for its blow, as asked (2026-12-24): only its arms and its jaw are seen.
      if (name === "strikes") expect([body, foeActOf(name)!.at(FOE_LEAD, null).attack], name).toEqual([0, 1]);
      // What its own body does and not the stage is no less seen: SCP-106 goes down into his pool, and what winds up draws back what it strikes with (big/).
      else expect(Math.max(body, ...[0.5, 0.75, 1, 1.15].map((k) => { const pose = foeActOf(name)!.at(k * FOE_LEAD, null); return Math.max(Math.abs(pose.own ?? 0), -(pose.attack ?? 0)); })), name).toBeGreaterThan(0.05);
      expect(ms, name).toBeGreaterThan(FOE_LEAD);
    }
  });

  it("keep its foot on the floor however it tips or grows", () => {
    for (const name of ["forgets", "barks", "caps"]) {
      const { root, animate } = makeCast("enemy/beast_a2_clerk");
      animate(0, 0, 0, { name, began: 1, at: 0.2, to: null, blows: { landed: 0, of: 0, next: 0 } });
      root.updateMatrixWorld(true);
      expect(new THREE.Vector3(0, -0.5, 0).applyMatrix4(root.matrixWorld).y, name).toBeCloseTo(-0.5 + (foeActOf(name)!.at(0.2 * foeActOf(name)!.ms, null).up ?? 0), 3);
    }
  });

  it("go to him where the rule hits him, and come home", () => {
    for (const name of ["rams"]) {
      const [x] = stands(name, FOE_LEAD);
      expect(x! < -2.8 && x! > -4, `${name} ${x}`).toBe(true);
    }
  });
});

describe("a blow on him", () => {
  it("lights him for under a tenth of a second and never turns him to paper, however hard it was", () => {
    for (const force of [0, 0.5, 1]) {
      // What a blow's light runs down over (packages/shell/src/stage/director.ts, the impact).
      const ms = 200 + 240 * force;
      expect(paled(1, true)).toBeLessThanOrEqual(0.25);
      expect(paled(1 - 100 / ms, true)).toBe(0);
    }
    expect(paled(1, false)).toBeGreaterThan(0.5);
  });
});

describe("how a thing stands while its rule holds it so", () => {
  const box = boxFor({ w: 1728, h: 934 });
  if (!box.ok) throw new Error("no box");
  const modelOf = (f: Pick<FoeFight, "s">) => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(f.s as Shape["state"]);
    store.settleNow();
    return store.getSnapshot().model;
  };
  const drawn = (f: Pick<FoeFight, "s" | "things">, m = modelOf(f)) => {
    const { figures } = sceneOf(m, box.box)!;
    return f.things.map((uid) => figures.find((x) => x.id === thingFigure(uid))!);
  };
  const BEFORE_A_BLOW = new Set<Stance>(Object.values(READY).flatMap((x) => (typeof x === "string" ? [x] : Object.values(x))));
  /** How each thing stands by its rule, and how it stands before a blow of its own. */
  const stance = (f: Pick<FoeFight, "s" | "things">, m = modelOf(f)) => drawn(f, m).map((x) => unstanced(x.art)[1].find((so) => !BEFORE_A_BLOW.has(so) && !isKey(so)) ?? null);
  const ready = (f: Pick<FoeFight, "s" | "things">, m = modelOf(f)) => drawn(f, m).map((x) => unstanced(x.art)[1].find((so) => BEFORE_A_BLOW.has(so)) ?? null);

  it("is what the fight says of it now", () => {
    expect(stance(foeFight(["patient", { key: "patient", in: true }], ["duck"]))).toEqual([null, "lies"]);
    expect(stance(foeFight(["big_moth", "monitor"], ["duck"]))).toEqual([null, null]);
    expect(stance(foeFight(["big_moth", { key: "monitor", in: true }], ["duck"], { bars: 40 }))).toEqual(["leans", null]);
    const h = foeFight(["head", "monitor"], ["surprise", "duck"]);
    expect([h, playIn(h, 0, 1), playIn(playIn(h, 0, 1), 1)].map((g) => stance(g)[0])).toEqual([null, "order", null]);
    const v = foeFight(["vents", "monitor"], ["surprise", "duck"]);
    expect([v, playIn(v, 1), playIn(playIn(v, 1), 0, 1)].map((g) => stance(g)[0])).toEqual([null, null, "hides"]);
    // Each card shuts an eye of its two, and the card held the one it would take (2026-12-23).
    const shut = (g: FoeFight, m = modelOf(g)) => unstanced(drawn(g, m)[0]!.art)[1].filter((so) => so.startsWith("eye_")).length;
    expect([v, playIn(v, 1), playIn(playIn(v, 1), 0, 1)].map((g) => shut(g))).toEqual([0, 1, 2]);
    expect(shut(v, { ...modelOf(v), play: `play:${v.hand[1]}` as never })).toBe(1);
    expect(stance(foeFight(["hands", "monitor"], ["duck"]))).toEqual(["holds", null]);
    expect(stance(foeFight(["monitor", "hands"], ["duck"]))).toEqual([null, null]);
    // His arm is back across the next one, and off him while a card is held that sends the shield in (2026-12-23).
    const scared = foeFight([{ key: "hands", fright: 7 }, "monitor"], ["surprise", "duck"]);
    const over = (k: number) => stance(scared, { ...modelOf(scared), play: `play:${scared.hand[0]}:e${scared.things[k]}` as NonNullable<Shape["model"]["play"]> })[0];
    expect([over(0), over(1)]).toEqual([null, "holds"]);
    expect(stance(foeFight([{ key: "bear", in: true }, { key: "monitor", in: true }], ["duck"], { bars: 40 }))).toEqual(["hugs", null]);
    expect(stance(foeFight([{ key: "bear", in: true }, "monitor"], ["duck"]))).toEqual([null, null]);
    // Law's Left Hand has his beam on the hand while there is a card in it to shoot at.
    const desk = foeFight(["clerk"], ["duck"]);
    expect([desk, playIn(desk, 0)].map((g) => stance(g)[0])).toEqual(["snaps", null]);
    // The Wrong Copy has him in its eye while he holds a card he can aim at another.
    const mirror = foeFight(["copy", "scp_914"], ["surprise", "duck"]);
    expect([mirror, playIn(mirror, 0, 1), foeFight(["copy"], ["surprise"])].map((g) => stance(g)[0])).toEqual(["apes", null, null]);
    // The swarm climbs the bars once one more card is more than they hold.
    const heap = foeFight([{ key: "rats", in: true }, "monitor"], ["duck", "duck"], { bars: 6 });
    expect([heap, playIn(heap, 0), playIn(playIn(heap, 0), 1)].map((g) => stance(g)[0])).toEqual([null, null, "strains"]);
    expect(stance(foeFight(["rats", { key: "monitor", in: true }], ["duck"], { bars: 40 }))).toEqual([null, null]);
    // All of them shove at the bars where they are too few to hold them, and none does while they hold.
    const crowd = (bars: number) => foeFight([{ key: "moth", in: true }, { key: "guard", in: true }, "clerk"], ["duck"], { bars });
    expect([40, 2].map((bars) => stance(crowd(bars)))).toEqual([[null, null, "snaps"], ["shoves", "shoves", "snaps"]]);
    const statue = foeFight(["scp_173", "clerk"], ["surprise", "duck"], { bars: 0 });
    expect([statue, playIn(statue, 0, 0), playIn(playIn(statue, 0, 0), 1)].map((g) => stance(g)[0])).toEqual([null, "watched", null]);
    // His eyes are on it for as long, and on it or off it before the card that does so is let go (2026-12-23).
    const looked = playIn(statue, 0, 0), gazes = (g: FoeFight, play?: string) => (sceneOf({ ...modelOf(g), ...(play === undefined ? {} : { play: play as NonNullable<Shape["model"]["play"]> }) }, box.box) as CagedScene).gaze === true;
    expect([statue, looked, playIn(looked, 1)].map((g) => gazes(g))).toEqual([false, true, false]);
    expect([gazes(statue, `play:${statue.hand[0]}:e${statue.things[0]}`), gazes(statue, `play:${statue.hand[0]}:e${statue.things[1]}`), gazes(looked, `play:${looked.hand[1]}`)]).toEqual([true, false, false]);
    // SCP-096 sits with its back to him until a card is aimed at it.
    const shy = foeFight(["scp_096", "clerk"], ["surprise", "hello"], { bars: 0 });
    expect([shy, playIn(shy, 1), playIn(shy, 0, 1), playIn(shy, 0, 0)].map((g) => stance(g)[0])).toEqual(["sobs", "sobs", "sobs", "seen"]);
    // SCP-2006 has seen that before: from the moment such a card is held until all it does is told (asked for so, 2026-12-24); in the cage it sits.
    const seen = playIn(foeFight(["scp_2006"], ["surprise", "surprise", "duck"], { bars: 0 }), 0, 0), as = (told: Partial<Shape["model"]>) => stance(seen, { ...modelOf(seen), ...told })[0];
    const playing = toldAfter(null, { cue: { t: "block", edge: "start", block: { block: "play", label: "", children: [{ e: "cardMoved", card: seen.hand[1], from: "hand", to: "resolving", index: 0 }] }, within: [] } } as never);
    expect([as({}), as({ aim: seen.hand[1]! }), as({ aim: seen.hand[2]! }), as({ told: playing })]).toEqual([null, "seen_it", null, "seen_it"]);
    expect(toldAfter(playing, { cue: { t: "block", edge: "end", block: { block: "play", label: "", children: [] }, within: [] } } as never)?.plays).toBeUndefined();
    expect(stance(foeFight([{ key: "scp_2006", in: true }], ["duck"], { bars: 40 }))).toEqual(["huddles"]);
    // The last dog of a pack sits back at its nerve while it waits for tomorrow.
    const pack = foeFight([{ key: "kennel_dog", fright: 19 }, { key: "kennel_dog", fright: 19 }], ["hello"], { bars: 20 });
    expect([pack, playIn(pack, 0)].map((g) => stance(g)[1])).toEqual([null, "listens"]);
    // SCP-035 lies there once whoever wore it is in.
    const worn = foeFight(["scp_035", { key: "monitor", fright: lineOf(foeFight(["monitor"]), 0).nerve - 1 }], ["surprise", "duck"], { bars: 0 });
    expect([worn, playIn(worn, 0, 1)].map((g) => stance(g)[0])).toEqual([null, "fell"]);
    const dial = foeFight(["scp_914"], ["surprise"]);
    expect([stance(dial), stance(playIn(dial, 0, 0))]).toEqual([["ajar"], ["gapes"]]);
  });

  it("has SCP-939 hear a Loud card while he holds it, go down before its leap once he has played one, and lie in the cage", () => {
    const f = foeFight(["scp_939"], ["hello", "duck"]), holds = (i: number) => stance(f, { ...modelOf(f), play: `play:${f.hand[i]}` as NonNullable<Shape["model"]["play"]> })[0];
    expect([stance(f)[0], ready(f)[0], holds(0), holds(1)]).toEqual([null, null, "hears", null]);
    expect([playIn(f, 0), playIn(f, 1)].map((g) => ready(g)[0])).toEqual(["springs", null]);
    expect(stance(foeFight([{ key: "scp_939", in: true }], ["duck"], { bars: 40 }))).toEqual(["curls"]);
  });

  it("has the prize it was given at its feet from the moment that is told, and no more once it is in the cage", () => {
    const f = foeFight(["patient", "monitor"], ["prize", "duck"], { hp: 60 }), held = playIn(f, 0, 0), wears = (g: FoeFight, told: Partial<Shape["model"]> = {}) => drawn(g, { ...modelOf(g), ...told }).map((x) => unstanced(x.art)[1].includes("prized"));
    const told = toldAfter(null, { cue: { t: "event", event: { e: "mech", by: CAGE, ev: "prized", n: 0, about: { foe: f.things[0] } }, within: [] } } as never);
    expect([wears(f), wears(f, { told }), wears(held)]).toEqual([[false, false], [true, false], [true, false]]);
    expect(wears(foeFight([{ key: "patient", in: true }, "monitor"], ["duck"], { bars: 40 }))).toEqual([false, false]);
    // It stands on the floor there, and is gone once the lid has been off.
    const { root, animate, becomes } = inFight(drawn(held)[0]!.art) as Figure, box = () => root.getObjectByName("prize"), act = (at: number) => ({ name: PEEKS, began: 1, at, to: null, blows: { landed: 0, of: 0, next: 0 } });
    animate(0, 0, 0);
    root.updateMatrixWorld(true);
    expect(box()?.visible).toBe(true);
    expect(new THREE.Box3().setFromObject(box()!, true).min.y).toBeCloseTo(-0.5, 1);
    animate(2, 0, 0, act(1));
    animate(2.1, 0, 0);
    expect(box()?.visible).toBe(false);
    expect(becomes?.(drawn(f)[0]!.art)).toBe(true);
  });

  it("keeps the box it was given as the stage sets its clock back with how it stands", () => {
    const { root, animate, becomes } = inFight("enemy/beast_scp_2006+boos") as Figure, box = () => root.getObjectByName("prize")?.visible;
    animate(20, 0, 0);
    becomes?.("enemy/beast_scp_2006+boos+prized");
    const seen = [29.4, 29.6, 30.2].map((time) => (animate(time, 0, 0), box()));
    becomes?.("enemy/beast_scp_2006+prized");
    expect([...seen, ...[23.8, 23.9].map((time) => (animate(time, 0, 0), box()))]).toEqual([false, true, true, true, true]);
  });

  // Regression (filmed, 2026-12-24): one card's act is shorter than another's, and between his box and this one there was none.
  it("has the box at its feet as his own goes out of his hand, however long his act is", () => {
    const hero = inFight("hero"), { root, animate, becomes } = inFight("enemy/beast_scp_2006") as Figure;
    animate(20, 0, 0);
    becomes?.("enemy/beast_scp_2006+prized");
    const seen = [0.5, 0.75, 0.93, null].map((at, i) => {
      hero.animate(20 + i, 0, 0, at === null ? null : { name: GIVES, began: 1, at, to: null, blows: { landed: 0, of: 0, next: 0 } });
      animate(20 + i, 0, 0);
      return root.getObjectByName("prize")?.visible;
    });
    expect(seen).toEqual([false, false, true, true]);
  });

  it("has as many cards on SCP-079's screen as its memory holds, and none once the fourth is played", () => {
    const f = foeFight(["scp_079"], ["duck", "duck", "duck", "duck"]);
    const on = (g: FoeFight) => unstanced(drawn(g)[0]!.art)[1].filter((so) => so.startsWith("mem_")).length;
    const after = [0, 1, 2, 3].reduce<FoeFight[]>((all, i) => [...all, playIn(all.at(-1)!, i)], [f]);
    expect(after.map(on)).toEqual([0, 1, 2, 3, 0]);
  });

  it("has SCP-106's arm in the wall while he is behind a card, and out of it once he is caught", () => {
    const f = foeFight(["scp_106"], ["surprise", "duck"]);
    const on = (g: FoeFight) => unstanced(drawn(g)[0]!.art)[1].includes("in_wall");
    expect([f, playIn(f, 1), playIn(f, 0, 0)].map(on)).toEqual([true, true, false]);
  });

  it("has O5's lever a tooth further down for each move of hers that got past his Block", () => {
    const teeth = (g: FoeFight): number => unstanced(drawn(g)[0]!.art)[1].filter((so) => so.startsWith("tooth_")).length;
    const f = foeFight([{ key: "director", move: "Hold Him" }], ["duck", "duck", "duck"], { hp: 60 }), hurt = press(f).after;
    expect([teeth(f), teeth(hurt), teeth(press(hurt).after)]).toEqual([0, 1, 2]);
    // All of it blocked, it stays where it is.
    expect(teeth(press(playIn(playIn(f, 0), 1)).after)).toBe(0);
  });

  it("has SCP-049 bowed over his slip once it is full", () => {
    let f = foeFight(["scp_049"], ["duck", "duck", "duck", "surprise", "surprise", "surprise"]);
    expect(stance(f)).not.toEqual(["writes"]);
    for (const sign of lineOf(f, 0).foe!.slip!.signs) {
      const left = f.s.screen.screen === "encounter" ? f.s.screen.enc.piles.hand.map((h) => f.hand.indexOf(h.uid)) : [];
      f = playIn(f, left.find((i) => (sign === "loud") === i > 2)!, sign === "loud" ? 0 : null);
    }
    expect(stance(f)).toEqual(["writes"]);
  });

  // Regression (2026-12-22): off 1:1 its dial went to and fro between 1:1 and Fine, so on Rough it still pointed at the
  // one setting its rule is about.
  it("has SCP-914's dial at the setting of its next move", () => {
    const moves = game.content.enemies["beast_a2_scp_914" as keyof typeof game.content.enemies]!.pattern;
    const order = moves.then.kind === "cycle" ? moves.then.order.map((id) => moves.actions.find((a) => a.id === id)!.name) : [];
    expect(order.map((move) => [move, ...stance(foeFight([{ key: "scp_914", move }], ["duck"]))])).toEqual([["1:1", "ajar"], ["Fine", "fine"], ["Very Fine", "veryFine"], ["Rough", "rough"], ["Coarse", "coarse"]]);
  });

  // 2026-12-22: only the signs over the Doorman's head said what he does next; he stood the same before a small hit and his hardest.
  it("says the Doorman's next move, in each of his forms, and nothing once he is in the cage", () => {
    for (const k of ["gate_one", "gate_two", "gate_chains", "gate_fire"] as const) {
      const { opener, moves } = ACT_THREE_THINGS[k] as (typeof ACT_THREE_THINGS)["gate_two"];
      for (const m of [...(opener ?? []), ...moves]) {
        expect(DOORMAN_READY[m.name], m.name).toBeDefined();
        expect(stance(foeFight([{ key: k, move: m.name }], ["duck"])), m.name).toEqual([DOORMAN_READY[m.name]]);
      }
    }
    expect(stance(foeFight([{ key: "gate_two", in: true, move: "Every Door at Once" }], ["duck"], { bars: 60 }))).toEqual(["penned"]);
  });

  // 2026-12-22: only the sign over a common thing's head said whether it would hit him; its body was the same either way.
  it("is ready for its blow while its next move will hit him, and for no longer", () => {
    const f = foeFight(["moth", "guard", { key: "guard", in: true }], ["duck"], { bars: 40 });
    expect(ready(f)).toEqual(["braced", "braced", null]);
    expect(ready(foeFight(["moth", "guard"], ["duck"], { before: (es) => void (es.enc.enemies[0]!.intent = { ...es.enc.enemies[0]!.intent!, hesitate: true }) }))).toEqual([null, "braced"]);
    // The turn it winds up and hits nobody, and the turn of the blow after it.
    expect(["Look for the Exit", "Rush You"].map((move) => ready(foeFight([{ key: "moth", move }], ["duck"])))).toEqual([[null], ["braced"]]);
    // Its blow lands: it has struck, and the ones still to come have not.
    const m = modelOf(f), who = thingFigure(f.things[0]!);
    const hit = { t: "event", event: { e: "hit", target: { unit: "player" }, amount: 4, attack: true, absorbed: 0 }, within: [] } as const;
    const coming = toldAfter(null, { cue: { t: "block", block: { block: "enemyAct", label: "", children: [] }, edge: "start", within: [] }, beats: [{ beat: "attack", who, at: [HERO], hits: 1, swing: "blow", weight: "medium" }] });
    expect(ready(f, { ...m, told: coming })).toEqual(["braced", "braced", null]);
    expect(ready(f, { ...m, told: toldAfter(coming, { cue: hit, beats: [] }) })).toEqual([null, "braced", null]);
  });

  it("has a way to stand ready for every blow of every common thing", () => {
    const missing = Object.entries(game.content.enemies).flatMap(([id, x]) => {
      const key = keyOf(id);
      if (!(key in FOES) || key.startsWith("scp_")) return [];
      return x.pattern.actions.filter((a) => a.effect.some((e) => e.op === "attack") && readyFor(key, a.name) === null && DOORMAN_READY[a.name] === undefined).map((a) => `${key} ${a.name}`);
    });
    expect(missing).toEqual([]);
  });

  it("draws a blow out of the way it stood ready, and never out of a third way", () => {
    for (const so of BEFORE_A_BLOW) {
      expect(standing([{ so, on: true, into: 1, ms: 1000 }], 1), so).toEqual({ attack: 1, across: 0, up: 0, spin: 0, tip: 0, tall: 1, wide: 1, eyes: 1, down: 0 });
    }
  });

  // Asked for 2026-12-22: what slept in a room one hand long glared at him.
  describe("asleep in a room one hand long", () => {
    /** The room as he walks in, its things front to back, and which of them are asleep: whoever stands in the cage already is not. */
    const roomOf = (id: (typeof ONE_HAND)[number][number]): Pick<FoeFight, "s" | "things"> & { readonly keys: readonly string[]; readonly asleep: readonly boolean[] } => {
      const s = cloneState(newRun(game, { seed: seed(1), difficulty: "hard" }));
      const first = s.run.map!.stops.find((x) => x.row === 0)!;
      s.run.map!.at = first.id;
      s.run.map!.taken.push(first.id);
      s.run.act = game.content.cases[id]!.act;
      startEncounter({ game, state: s, log: createLog(false) }, { caseId: id, soured: false, street: { act: s.run.act, day: 1 } });
      if (s.screen.screen !== "encounter") throw new Error("no room");
      const { enemies, mech } = s.screen.enc;
      const things = enemies.map((e) => e.uid as unknown as number), { inCage } = mech![CAGE] as unknown as CageState;
      return { s, things, keys: enemies.map((e) => keyOf(e.enemy)), asleep: things.map((uid) => !inCage.includes(uid)) };
    };
    const rooms = ONE_HAND.flat().map((id) => [id as string, roomOf(id)] as const);

    it.each(rooms)("%s: each sleeps, none stands ready, and the one a card frightens is up on the beat its Fright lands", (_, f) => {
      const m = modelOf(f), all = f.asleep.map((yes) => (yes ? "sleeps" : null));
      expect([stance(f, m), ready(f, m)]).toEqual([all, all.map(() => null)]);
      // The last in the row, too much for one card: it is awake, and the noise wakes none of the rest.
      const last = f.things.at(-1)!;
      const plays = observe(game, f.s).legal.flatMap((l) => {
        const r = l.action.t === "play" && (l.key as string).endsWith(`:e${last}`) ? step(game, f.s, l.action) : null;
        return r === null || !r.ok ? [] : [modelOf({ s: r.state })];
      });
      const after = plays.find((x) => stance(f, x).at(-1) !== "sleeps");
      if (after === undefined) throw new Error("no card of this hand frightens the last thing");
      expect(stance(f, after).map((so) => so === "sleeps")).toEqual(f.asleep.map((yes, i) => yes && i < all.length - 1));
      // Whoever stands in the cage already may get ready to burst it at the noise.
      const slept = (so: ReturnType<typeof ready>) => so.filter((_, i) => f.asleep[i]);
      expect(slept(ready(f, after)).slice(0, -1).every((so) => so === null)).toBe(true);
      // The step played on the page: until its Fright lands the thing sleeps, though the step's own end is known.
      const replaying = { ...after, shown: m.obs, view: m.view };
      expect(stance(f, replaying)).toEqual(all);
      const enc = m.view!.encounter!, left = after.view!.encounter!.enemies.at(-1)!.hp;
      const lands = { ...replaying, view: { ...m.view!, encounter: { ...enc, enemies: enc.enemies.map((e, i) => (i === all.length - 1 ? { ...e, hp: left } : e)) } } };
      const asleep = (x: typeof m): readonly boolean[] => stance(f, x).map((so) => so === "sleeps");
      expect([asleep(lands), slept(ready(f, lands))]).toEqual([asleep(after), slept(ready(f, after))]);
    });

    it("has every eye shut, and open again on the frame it wakes", () => {
      const shut = (f: ReturnType<typeof makeCast>, time: number): readonly boolean[] => {
        f.animate(time, 0, 0);
        const out: boolean[] = [];
        f.root.traverse((x) => void (x.name === "shut" && out.push(x.visible)));
        return out;
      };
      const EYELESS = ["tapper", "copy", "white", "fence_walker", "security"];
      for (const [id, room] of rooms) {
        const arts = drawn(room).map((x) => unstanced(x.art)[0]);
        for (const [i, key] of room.keys.entries()) {
          if (!room.asleep[i]) continue;
          const f = makeCast(stanced(arts[i]!, "sleeps"));
          const asleep = shut(f, 1);
          expect([asleep.length > 0, asleep.every(Boolean)], `${id} ${key}`).toEqual([!EYELESS.includes(key), true]);
          f.becomes!(arts[i]!);
          expect(shut(f, 1.016).some(Boolean), `${id} ${key} awake`).toBe(false);
        }
      }
    });
  });

  it("is a step nearer to him for each move SCP-173 has made", () => {
    const f = foeFight(["scp_173"], ["surprise", "duck"]);
    const [there, moved, held] = [f, press(f).after, press(playIn(f, 0, 0)).after].map((g) => drawn(g)[0]!.feet.x);
    expect([moved! < there!, held]).toEqual([true, there]);
  });

  it.each([true, undefined])("is as big as the push his cards have given it, in the cage or out of it", (inside) => {
    const f = foeFight([inside ? { key: "rats", in: true } : "rats", "clerk"], ["duck", "duck"], { bars: 14, hard: true });
    const [one, two] = [playIn(f, 0), playIn(playIn(f, 0), 1)];
    const [h0, h1, h2] = [f, one, two].map((g) => drawn(g)[0]!.height);
    expect([h1! > h0!, h2! > h1!]).toEqual([true, true]);
  });

  // Asked for 2026-12-22: a clear step for each card copied, seen from the front and behind the bars; three at most.
  it.each([true, undefined])("the Wrong Copy is a tenth taller for each card it has copied, up to three (in the cage: %s)", (inside) => {
    const f = foeFight([inside ? { key: "copy", in: true } : "copy", "scp_914"], ["surprise", "surprise", "surprise", "surprise"], { bars: 14 });
    const after = [0, 1, 2, 3].reduce<FoeFight[]>((fs, i) => [...fs, playIn(fs.at(-1)!, i, 1)], [f]);
    const tall = after.map((g) => drawn(g)[0]!.height);
    for (const i of [1, 2, 3]) expect(tall[i]! / tall[i - 1]!, `${i}`).toBeGreaterThan(1.05);
    expect(tall[4]).toBe(tall[3]);
  });

  it("starts where the figure stood, and is the figure's own in every other way", () => {
    // SCP-1471 never moves: its two hands alone do (skin/big/scp_1471.ts). SCP-3199's egg, its hands on the cage's rim and its hat are what its own figure makes of them (skin/scp_3199.ts), SCP-939 hears and lies in its own limbs (skin/scp_939.ts),
    // and SCP-2006's arms, lids and knees are its own (skin/big/scp_2006.ts), and those out of paintings do it all with their own bones (skin/big/). The men and the dogs stand on their own bones (skin/drill.ts).
    const OWN_PARTS: readonly Stance[] = ["lays", "lays_by", "egg", "peers", "tiny", "hears", "curls", "boos", "gathers", "seen_it", "huddles", "braced", "braced_2", "braced_3", "sheds", "orders", "switches", "sobs", "penned", "popped", "holds", "snaps", "order", "listens", "lowers", "rears_up", "knits", "coiled", "ajar", "gapes", "fine", "veryFine", "rough", "coarse"];
    // One built behind a shut door is down from the first (foe-bodies.test.tsx).
    for (const name of (Object.keys(STANCES) as Stance[]).filter((so) => !isShut(so) && !isKey(so) && !OWN_PARTS.includes(so))) {
      const [plain, held] = ["enemy/beast_a2_copy", stanced("enemy/beast_a2_copy", name)].map((key) => makeCast(key));
      expect(held!.root.position.toArray(), name).toEqual(plain!.root.position.toArray());
      held!.animate(8, 0, 0);
      expect(held!.root.rotation.z, name).toBeCloseTo(0, 5);
      held!.animate(0, 0, 0);
      const { rotation, scale, position } = held!.root;
      expect(Math.abs(rotation.z) + Math.abs(scale.y - 1) + Math.abs(position.x), name).toBeGreaterThan(0.03);
      expect(castKind(stanced("enemy/beast_a2_copy", name))).toBe("a2_copy");
    }
  });

  // Regression (seen in a fight, 2026-12-24): with too few bars it stood up in the cage to shove, and the prize's tag hung over both its eyes.
  it("keeps SCP-2006 down in the cage, its head under the prize's tag, whether it sits there or shoves at the bars", () => {
    const top = (so: Stance | null): number => {
      const it = makeCast(so === null ? "enemy/beast_scp_2006" : stanced("enemy/beast_scp_2006", so)), box = new THREE.Box3();
      for (let t = 0; t < 2; t += 0.05) { it.root.position.set(0, 0, 0); it.root.rotation.set(0, 0, 0); it.root.scale.set(1, 1, 1); it.animate(t, 0, 0); }
      it.root.updateMatrixWorld(true);
      it.root.traverseVisible((x) => { if (x instanceof THREE.Mesh) { x.geometry.computeBoundingBox(); box.union(x.geometry.boundingBox.clone().applyMatrix4(x.matrixWorld)); } });
      return box.max.y - box.min.y;
    };
    const stands = top(null);
    expect([top("huddles") < 0.8 * stands, top("shoves") < 0.8 * stands]).toEqual([true, true]);
  });

  // 2026-12-22: the Doorman stands another way every turn, and the shell built his whole figure anew for each: a frame or
  // more lost as his turn ended, and his limbs jumped from one stance to the next.
  it("goes from one stance to the next as the same figure, with no jump, and ends as one built so", () => {
    const at = (f: ReturnType<typeof makeCast>, time: number): number[] => {
      f.root.position.set(0, 0, 0);
      f.root.rotation.set(0, 0, 0);
      f.root.scale.set(1, 1, 1);
      f.animate(time, 0, 0);
      f.root.updateMatrixWorld(true);
      const out: number[] = [];
      f.root.traverse((x) => out.push(x.matrixWorld.elements[12]!, x.matrixWorld.elements[13]!, x.matrixWorld.elements[14]!));
      return out;
    };
    const far = (a: readonly number[], b: readonly number[]): number => Math.max(...a.map((x, i) => Math.abs(x - b[i]!)));
    const key = "enemy/beast_a3_gate_two";
    // Each lives from picture to picture, for what hangs on him follows what he did a moment ago.
    const lives = (f: ReturnType<typeof makeCast>, from: number, to: number): number[] => { for (let t = from; t < to - 1e-6; t += 1 / 60) at(f, t); return at(f, to); };
    const [goes, built] = [makeCast(stanced(key, "opens")), makeCast(stanced(key, "winds"))];
    const last = lives(goes, 1, 3);
    lives(built, 1, 3);
    expect(goes.becomes!(stanced(key, "winds"))).toBe(true);
    expect(far(at(goes, 3 + 1 / 60), last)).toBeLessThan(0.04);
    const wound = lives(goes, 3 + 2 / 60, 5);
    expect(far(wound, last)).toBeGreaterThan(0.1);
    // But for how each trembles.
    expect(far(wound, lives(built, 3 + 1 / 60, 5))).toBeLessThan(0.03);
    expect(goes.becomes!("enemy/beast_a3_gate_one")).toBe(false);
  });

  it("opens the door of SCP-3125's room over the time it has, from the moment it is let", () => {
    const wide = (f: ReturnType<typeof makeCast>, time: number): number => {
      f.animate(time, 0, 0);
      let most = 0;
      f.root.traverse((x) => void (most = Math.max(most, Math.abs(x.rotation.y) % 3.1)));
      return most;
    };
    for (const [key, so, of, ms] of [["enemy/beast_a3_door", "closed", wide, ROOM_OPENS]] as const) {
      const f = makeCast(stanced(key, so));
      const shut = [0.016, 1, 5].map((t) => of(f, t));
      expect(f.becomes!(key)).toBe(true);
      const s = ms / 1000;
      const [first, begins, half, out, later] = [5.016, 5.032 + 0.1 * s, 5.032 + 0.5 * s, 5.1 + s, 5.1 + 2 * s].map((t) => of(f, t));
      const far = (x: number | undefined): number => (x! - shut[2]!) / (later! - shut[2]!);
      // Shut from the first frame it is drawn on, but for its breath.
      for (const x of [shut[0], shut[1], first]) expect(Math.abs(far(x)), key).toBeLessThan(0.05);
      expect(far(begins), key).toBeLessThan(0.2);
      expect(far(half), key).toBeGreaterThan(0.3);
      expect(far(half), key).toBeLessThan(0.7);
      expect(far(out), key).toBeGreaterThan(0.9);
    }
  });

  // 2026-12-23, asked for so: the room is seen empty, then it comes out of its core there, one finger after another.
  it("shows nothing of SCP-3125 while it is folded, then its core and its five fingers in turn, and keeps it out", () => {
    const key = "enemy/scp_3125";
    const f = makeCast(stanced(key, "folded"));
    const seen = (time: number, out: number | null): number => {
      f.animate(time, 0, 0, out === null ? null : { name: "unfolds", at: out, ms: UNFOLDS, to: null } as never);
      // How many points of it stand out beyond its ring, and one for the ring itself.
      let n = 0;
      f.root.updateMatrixWorld(true);
      const at = new THREE.Vector3();
      f.root.traverseVisible((x) => {
        if (!(x instanceof THREE.SkinnedMesh)) return;
        n += 1;
        const p = x.geometry.getAttribute("position");
        for (let i = 0; i < p.count; i += 7) n += Number(x.localToWorld(x.getVertexPosition(i, at)).length() > 0.16);
      });
      return n;
    };
    for (const t of [0.016, 1, 5]) expect(seen(t, null), `at ${t}`).toBe(0);
    const steps = [0.1, 0.34, 0.46, 0.58, 0.7, 0.86].map((out) => seen(5 + out, out));
    for (let k = 1; k < steps.length; k++) expect(steps[k]!, `after ${k} more`).toBeGreaterThan(steps[k - 1]!);
    const all = seen(6, 1), out = (n: number): number => Math.abs(n - all) / all;
    expect(out(seen(6.02, null)), "till its stance is over").toBeLessThan(0.1);
    expect(f.becomes!(key)).toBe(true);
    expect(out(seen(6.04, null))).toBeLessThan(0.1);
    expect(out(seen(9, null))).toBeLessThan(0.1);
  });

  it("turns SCP-914's dial from the setting it was on to the one it is on, and to and fro in no fight", () => {
    const key = "enemy/beast_a2_scp_914";
    const knob = (f: ReturnType<typeof makeCast>, time: number): number => {
      f.animate(time, 0, 0);
      const dial: THREE.Object3D[] = [];
      f.root.traverse((x) => void (x.name === "dial" && dial.push(x)));
      return dial[0]!.rotation.z;
    };
    const f = makeCast(stanced(key, "rough"));
    knob(f, 1);
    const rough = knob(f, 3);
    expect(f.becomes!(stanced(key, "coarse"))).toBe(true);
    const [first, half, coarse] = [knob(f, 3), knob(f, 3.175), knob(f, 5)];
    expect(first).toBeCloseTo(rough, 5);
    expect(half).toBeCloseTo(rough * 0.75, 5);
    expect(coarse).toBeCloseTo(rough / 2, 5);
    const free = makeCast(key);
    expect(new Set([1, 2, 3, 4].map((t) => knob(free, t).toFixed(3))).size).toBeGreaterThan(1);
  });
});

// ---- as the replay plays them ------------------------------------------------------------------------------------------

const STATUSES = statusTableOf(game);
const obsOf = (s: FoeFight["s"]): BeastObs => ({ ...observe(game, s), turn: null, block: [], inCells: 0, bosses: [], wonLast: null, owed: [], fallen: [] });
/** The cues of one press, as the replay lays them out at Normal speed. */
function cuesOf(f: FoeFight, key: string, level: MotionLevel = "light", sees: (s: FoeFight["s"]) => BeastObs = obsOf): readonly Laid<Shape>[] {
  const l = legalAction(game, f.s, key);
  if (l === null || l === undefined) throw new Error(`${key} is no legal action`);
  const r = step(game, f.s, l.action);
  if (!r.ok) throw new Error(`${key} was refused`);
  const shown = playerEvents(r.events, observe(game, f.s), observe(game, r.state)) as readonly EventBlock[] as Log<BeastEvent>;
  const fold = (v: ReturnType<typeof playerView>, e: BeastEvent) => foldEvents(v, [{ block: "play", label: "", children: [e as GameEvent] }], STATUSES);
  return layoutReplay<Shape>(playerView(f.s), { shown, panels: [] }, { engine: { fold }, cues, obs: sees(r.state), before: sees(f.s), timing: { level, reach: () => 0 } }, "normal").cues;
}
const playKey = (f: FoeFight, i: number, at: number | null = null): string => observe(game, f.s).legal.find((l) => l.action.t === "play" && l.action.card === f.hand[i] && (at === null || l.action.target === f.things[at]))!.key;
/** Each act of a rule in a replay: who does it, at whom, who answers, and that the page waits for it no longer than it may. */
const acts = (laid: readonly Laid<Shape>[], kind: SignKind) =>
  laid.flatMap((c) => {
    const own = c.beats.find((b) => b.beat === "pose" && b.pose === kind);
    if (own?.beat !== "pose") return [];
    return [{ who: own.who, at: own.at, answers: c.beats.flatMap((b) => (b.beat === "pose" && b.pose === ANSWERS ? [b.who] : [])), waits: cueTiming(c.beats.filter((b) => b.beat !== "hit"), { level: "light", reach: () => 0 }).gap <= 400 }];
  });

describe("the rules as they are played", () => {
  it("send the Fox Breacher at him as a door shuts without it, and then he is hit", () => {
    const f = foeFight(["third_chair", { key: "moth", in: true }], ["duck"], { bars: 14, hard: true });
    const laid = cuesOf(f, "endTurn:press");
    expect(acts(laid, "rams")).toEqual([{ who: thingFigure(f.things[0]!), at: [HERO], answers: [], waits: true }]);
    const ram = laid.findIndex((c) => c.beats.some((b) => b.beat === "pose" && b.pose === "rams"));
    expect(laid.slice(ram + 1).find((c) => c.beats.some((b) => b.beat === "hit"))?.beats.find((b) => b.beat === "hit")).toMatchObject({ who: HERO, amount: 8 });
    expect(acts(cuesOf(f, "endTurn:press", "off"), "rams")).toEqual([]);
  });

  it("have Law's Left Hand stamp once for all the cards left in his hand, and then he is hit; in the cage he stamps nothing", () => {
    const hand = ["surprise", "duck", "surprise"] as const;
    const f = foeFight(["clerk", "monitor"], hand, { bars: 14, hard: true });
    const laid = cuesOf(f, "endTurn:press");
    expect(acts(laid, "cuts")).toEqual([{ who: thingFigure(f.things[0]!), at: [], answers: [], waits: true }]);
    const cut = laid.findIndex((c) => c.beats.some((b) => b.beat === "pose" && b.pose === "cuts"));
    expect(laid.slice(cut + 1).find((c) => c.beats.some((b) => b.beat === "hit"))?.beats.find((b) => b.beat === "hit")).toMatchObject({ who: HERO, amount: 6 });
    expect(acts(cuesOf(foeFight([{ key: "clerk", in: true }, "monitor"], hand, { bars: 14, hard: true }), "endTurn:press"), "cuts")).toEqual([]);
    expect(acts(cuesOf(foeFight(["clerk", "monitor"], []), "endTurn:press"), "cuts")).toEqual([]);
  });

  it("have SCP-939 come for him once for every Loud card of his turn, and look for him in vain after a quiet one", () => {
    const f = foeFight(["scp_939"], ["hello", "hello", "duck"]), it = thingFigure(f.things[0]!);
    const goes = (g: FoeFight, level: MotionLevel = "light") => cuesOf(g, "endTurn:press", level).flatMap((c) => c.beats.flatMap((b): readonly (number | string)[] => (b.beat === "attack" && b.who === it ? [b.hits] : b.beat === "pose" && b.who === it && (b.pose === LEAPS || b.pose === SEARCHES) ? [b.pose] : [])));
    expect(goes(playIn(playIn(f, 0), 1))).toEqual([LEAPS, 2]);
    expect(goes(playIn(playIn(f, 0), 1), "off")).toEqual([2]);
    expect(goes(playIn(f, 2))).toEqual([SEARCHES]);
    expect(goes(f, "off")).toEqual([]);
    // Once it hears him breathe, it finds him after a quiet turn too.
    let late = f;
    for (let turn = 1; turn < BREATH_FROM; turn++) late = press(late).after;
    expect(goes(late)).toEqual([LEAPS, 1]);
  });

  // Regression (filmed, 2026-12-24): she touched him with an open hand, the same for the shutters as for any blow of hers.
  it("have O5 bring a shutter down on him for each blow, and all three for Shutters Down", () => {
    const sends = (move: string, level: MotionLevel = "light") => {
      const g = foeFight([{ key: "director", move }], ["duck"], { hp: 60 });
      return cuesOf(g, "endTurn:press", level).flatMap((c) => c.beats.flatMap((b): readonly (string | number)[] => (b.beat === "attack" && b.who === thingFigure(g.things[0]!) ? [b.hits] : b.beat === "pose" && [COMMANDS, COMMANDS_ALL].includes(b.pose) ? [b.pose] : [])));
    };
    expect(["Hold Him", "Stand Aside", "Shutters Down"].map((move) => sends(move))).toEqual([[COMMANDS, 1], [COMMANDS, 2], [COMMANDS_ALL, 1]]);
    expect(sends("Shutters Down", "off")).toEqual([1]);
  });

  // 2026-12-24, as asked: O5's and the Doorman's were every thing's notches.
  it("have a boss wind up with what it strikes with, and any other thing by the notch", () => {
    const heard = (key: string, move: string) => cuesOf(foeFight([{ key, move }], ["duck"], { hp: 60 }), "endTurn:press").flatMap((c) => (c.beats as readonly { readonly beat: string; readonly sound?: string; readonly instead?: boolean }[]).flatMap((b) => (b.beat === "sound" && b.instead === true && /winds|stoked/.test(b.sound!) ? [b.sound] : [])));
    expect(heard("director", "Reach for the Switch")).toEqual(["switch.winds"]);
    expect(heard("gate_two", "All Doors Open")).toEqual(["gate.winds"]);
    expect(heard("gate_fire", "Stoke the Fire")).toEqual(["fire.stoked"]);
    expect(heard("guard", "Shake Out the Net")).toEqual([]);
  });

  // Regression (filmed, 2026-12-24): the box was gone as it touched the floor, and the turn it cost went by with nothing seen or heard.
  it("have what holds a prize look into the box in the turn it loses, that turn a frame longer and no more, and what is in the cage not", () => {
    const turn = (g: FoeFight, level: MotionLevel = "light") => {
      const laid = cuesOf(g, "endTurn:press", level, (s) => engine.observe(s as Shape["state"])), at = laid.findIndex((c) => c.beats.some((b) => b.beat === "turn" && b.who === thingFigure(g.things[0]!)));
      return at < 0 ? null : { does: laid[at]!.beats.flatMap((b) => (b.beat === "pose" ? [b.pose] : b.beat === "sound" ? [b.sound] : [])), ms: laid[at + 1]!.at - laid[at]!.at };
    };
    const f = foeFight(["patient"], ["prize", "duck"], { hp: 60 }), quiet = foeFight(["scp_939"], ["duck"]);
    expect(turn(playIn(f, 0, 0))).toEqual({ does: [PEEKS, "prize.opens"], ms: 140 });
    expect(turn(playIn(f, 0, 0), "off")?.does).toEqual([]);
    expect([turn(playIn(f, 1))?.does, turn(quiet)?.does].map((x) => x?.includes(PEEKS))).toEqual([false, false]);
  });

  // Regression (filmed, 2026-12-24): its sheet came off within the stage's own wind-up, so its grin was gone in under a tenth of a second.
  it("have SCP-2006 grin at him without its sheet for a third of a second before it leaps, and only in the blow it means", () => {
    const [boo, sheet] = ["Say Boo", "Drop the Sheet"].map((move) => foeFight([{ key: "scp_2006", move }], ["duck"])) as [FoeFight, FoeFight], it = thingFigure(sheet.things[0]!);
    const blow = (g: FoeFight, level: MotionLevel = "light") => cuesOf(g, "endTurn:press", level).flatMap((c) => c.beats.flatMap((b): readonly (number | string | null)[] => (b.beat === "attack" && b.who === it ? [b.raises ?? null] : b.beat === "pose" && b.who === it ? [b.pose] : [])));
    expect([blow(boo), blow(sheet), blow(sheet, "off")]).toEqual([[null], [BARES, BARES_FOR], [null]]);
    // And is heard to let it go: that was half a second of nothing.
    const flaps = (g: FoeFight, level: MotionLevel = "light") => cuesOf(g, "endTurn:press", level).some((c) => c.beats.some((b) => b.beat === "sound" && b.sound === "sheet.off"));
    expect([flaps(boo), flaps(sheet), flaps(sheet, "off")]).toEqual([false, true, false]);
    // Its blow is halfway through its act, and no sooner than this; between its body's two shares of it (skin/scp_2006.ts) there is the grin and nothing of the leap.
    const act = foeActOf(BARES)!, grins = Array.from({ length: 500 }, (_, t) => act.at(t, { across: -2.6, up: 0, tall: 1 }).attack!).filter((a) => a > 0.3 && a < 0.4).length;
    expect((grins / 500) * (BARES_FOR + ACT_LEAD.boss)).toBeGreaterThan(333);
  });

  // Asked for so (2026-12-24): "A creature that lives by hearing must be heard itself."
  it("have SCP-939 heard as it leaps and as it is back on its feet, once each however often it bites, and as it listens for him after a quiet turn", () => {
    const f = foeFight(["scp_939"], ["hello", "hello", "duck"], { hp: 60 }), last = foeFight(["scp_939"], ["hello"], { hp: 5 });
    const heard = (g: FoeFight, level: MotionLevel = "light") => cuesOf(g, "endTurn:press", level).flatMap((c) => c.beats.flatMap((b) => (b.beat === "sound" && /^hunts|lunge|^hit/.test(b.sound) ? [b.sound] : [])));
    expect(heard(playIn(playIn(f, 0), 1))).toEqual(["hunts.leaps", "hit.beast", "hit.beast", "hunts.lands"]);
    expect(heard(playIn(playIn(f, 0), 1), "off")).toEqual(["thing.lunge", "hit.beast", "hit.beast"]);
    expect(heard(playIn(f, 2))).toEqual(["hunts.listens"]);
    expect(heard(playIn(last, 0)), "the blow that ends the run").toEqual(["hunts.leaps", "hit.beast"]);
  });

  // 2026-12-24, as asked: "a bit easy because they all politely waited their turn / they should all attack at once".
  it("have every loose spider leap at him in the same moment, and land on him one close behind the other", () => {
    const f = foeFight([{ key: "spider", in: true }, "spider", "spider", "spider"], ["duck"], { bars: 60, hp: 200 }), [, ...loose] = f.things.map(thingFigure);
    const laid = cuesOf(f, "endTurn:press"), leaps = laid.filter((c) => c.beats.some((b) => b.beat === "pose" && b.pose === POUNCES));
    expect(leaps, "one moment for all of them").toHaveLength(1);
    const [leap] = leaps, does = leap!.beats;
    expect(does.flatMap((b) => (b.beat === "pose" && b.pose === POUNCES ? [b.who] : [])).toSorted()).toEqual([...loose].toSorted());
    // The one in the cage has no part in it, and nobody attacks in a moment of its own.
    expect(laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "attack" ? [b.who] : []))).toSorted()).toEqual([...loose].toSorted());
    expect(does.filter((b) => b.beat === "sound"), "each heard").toHaveLength(3);
    const lands = laid.filter((c) => c.beats.some((b) => b.beat === "hit" && b.who === HERO && !b.blocked));
    expect(lands.map((c) => c.beats.flatMap((b) => (b.beat === "hit" ? [b.amount] : [])))).toEqual([[25], [25], [25]]);
    const at = lands.map((c) => c.at);
    expect(at[0]! - leap!.at, "the crouch and the leap").toBeGreaterThanOrEqual(POUNCE.flies);
    expect([at[1]! - at[0]!, at[2]! - at[1]!]).toEqual([POUNCE.next, POUNCE.next]);
    // Who strikes first is the first of them, as their numbers stand from the left: the stage gives a blow to the newest attack that still owes one.
    expect(does.flatMap((b) => (b.beat === "attack" ? [b.who] : []))).toEqual(loose.toReversed());
  });

  it("have five of them heard as three, and with motion off each hits in its own turn and nothing leaps", () => {
    const five = foeFight(["spider", "spider", "spider", "spider", "spider"], ["duck"], { hp: 400 });
    const leap = cuesOf(five, "endTurn:press").find((c) => c.beats.some((b) => b.beat === "pose" && b.pose === POUNCES))!;
    expect(leap.beats.filter((b) => b.beat === "attack")).toHaveLength(5);
    expect(leap.beats.filter((b) => b.beat === "sound")).toHaveLength(3);
    const still = cuesOf(five, "endTurn:press", "off");
    expect(still.flatMap((c) => c.beats.filter((b) => b.beat === "pose" && b.pose === POUNCES))).toEqual([]);
    expect(still.filter((c) => c.beats.some((b) => b.beat === "attack"))).toHaveLength(5);
  });

  it("have a spider that is alone leap at him by itself", () => {
    const f = foeFight(["spider"], ["duck"], { hp: 60 }), it = thingFigure(f.things[0]!);
    const does = cuesOf(f, "endTurn:press").flatMap((c) => c.beats.flatMap((b): readonly string[] => (b.beat === "pose" && b.who === it ? [b.pose] : b.beat === "attack" ? ["attack"] : b.beat === "hit" ? [`hit ${b.amount}`] : [])));
    expect(does).toEqual([POUNCES, "attack", "hit 25"]);
  });

  it("have the Sound Man type before its noise lands", () => {
    const f = playIn(foeFight(["typewriter", "monitor"], ["encore"], { bars: 14 }), 0);
    const laid = cuesOf(f, "endTurn:press");
    expect(acts(laid, "types")).toEqual([{ who: thingFigure(f.things[0]!), at: [], answers: [], waits: true }]);
    const typed = laid.findIndex((c) => c.beats.some((b) => b.beat === "pose" && b.pose === "types"));
    expect(laid.slice(typed).some((c) => c.beats.some((b) => b.beat === "hit" && b.who === thingFigure(f.things[1]!)))).toBe(true);
  });

  it("roll the Researcher on to the one that takes its spare Fright as it is hit, once, before it runs in", () => {
    for (const [card, at] of [["jump_scare", 0], ["hello", null], ["surprise", 0]] as const) {
      const f = foeFight([{ key: "chair", fright: 6 }, "monitor", "clerk"], [card], { bars: 14 });
      const laid = cuesOf(f, playKey(f, 0, at));
      const [chair, next] = [thingFigure(f.things[0]!), thingFigure(f.things[1]!)];
      expect(acts(laid, "rolls"), card).toEqual([{ who: chair, at: [next], answers: [next], waits: true }]);
      const cue = (test: (b: (typeof laid)[number]["beats"][number]) => boolean) => laid.findIndex((c) => c.beats.some(test));
      expect(cue((b) => b.beat === "pose" && b.pose === "rolls"), card).toBe(cue((b) => b.beat === "hit" && b.who === chair));
      // Regression (2026-12-23): a scare that rolled on was his own blow no more, and he went to the chair and scared it without a sound.
      if (at !== null) expect(cue((b) => b.beat === "sound" && b.sound === "beast.honk"), card).toBe(cue((b) => b.beat === "hit" && b.who === chair));
    }
  });

  it("send the Fire Eater to the cell, whose own people answer, and only then let them out", () => {
    const f = foeFight(["masked", { key: "specimen", in: true }], [], { bars: 20 });
    const laid = cuesOf(f, "endTurn:press");
    const cell = thingFigure(f.things[1]!);
    expect(acts(laid, "burns")).toEqual([{ who: thingFigure(f.things[0]!), at: [cell], answers: [cell], waits: true }]);
    const at = (test: (b: (typeof laid)[number]["beats"][number]) => boolean) => laid.findIndex((c) => c.beats.some(test));
    expect(at((b) => b.beat === "arrive")).toBeGreaterThan(at((b) => b.beat === "pose" && b.pose === "burns"));
  });

  it("have SCP-610 in the cage swell as a card of his runs something in with it", () => {
    const f = foeFight([{ key: "clerk", fright: 9 }, "monitor", { key: "rats", in: true }], ["jump_scare"], { bars: 24 });
    expect(acts(cuesOf(f, playKey(f, 0, 0)), "swells")).toEqual([{ who: thingFigure(f.things[2]!), at: [], answers: [], waits: true }]);
  });

  it("have the Site Security throw the cage's door to on whoever has just run in, and be thrown back by it with too few bars up", () => {
    for (const [bars, kind] of [[24, "shutsDoor"], [0, "walksOut"]] as const) {
      const f = foeFight([{ key: "clerk", fright: 9 }, "guard", "monitor"], ["surprise"], { bars });
      const [ran, guard] = f.things.map(thingFigure);
      expect(acts(cuesOf(f, playKey(f, 0, 0)), kind), kind).toEqual([{ who: guard, at: [ran], answers: [ran], waits: true }]);
    }
  });

  // Regression (filmed in the game, 2026-12-24): the pins started back one after another as the ball ran in, stood there, and slid out of the
  // picture upright; then the ball rolled through all of them standing, and they lay down by themselves, in silence, once it was in the cage.
  it("have every loose pin struck as the ball comes to it, with the crash then, and none of them wear a mark for it", () => {
    const f = foeFight(["pin", { key: "pin", in: true }, "pin", { key: "king", fright: 13 }], ["surprise"], { bars: 20 }), laid = cuesOf(f, playKey(f, 0, 3)), ball = thingFigure(f.things[3]!);
    const goes = laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "defeat" ? [{ who: b.who, by: b.by?.pose, at: b.by?.at, waits: b.by?.waits }] : [])));
    expect(goes).toEqual([{ who: thingFigure(f.things[0]!), by: GOES_OVER, at: [ball], waits: 0 }, { who: thingFigure(f.things[2]!), by: GOES_OVER, at: [ball], waits: SWEPT + 70 }]);
    expect(laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "pose" && b.pose === ANSWERS ? [b.who] : [])))).toEqual([]);
    const when = (is: (b: (typeof laid)[number]["beats"][number]) => boolean): number => laid.find((c) => c.beats.some(is))!.at;
    const sets = when((b) => b.beat === "pose" && b.who === ball && b.pose === "flees");
    const crash = laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "sound" && b.sound === "fry.pins" ? [c.at + (b.after ?? 0) - sets] : [])));
    // The stage takes it 900 ms there, slow, quick and slow again: it is on the first pin after a quarter of that, and past the last before it is in the cage.
    expect(crash.length).toBe(2);
    expect(crash[0]).toBeGreaterThan(180);
    expect(crash[0]).toBeLessThan(330);
    expect(crash[1]).toBeLessThan(620);
    expect(laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "status" && goes.some((g) => g.who === b.who) ? [b.glyph] : [])))).toEqual([]);
  });

  it("have a pin stand till the ball is on it, fly, and lie there though the stage's own clock stands still", () => {
    const { root, animate } = makeCast("enemy/beast_pin"), rest = [root.position.clone(), root.rotation.clone(), root.scale.clone()] as const;
    const box = (ms: number, ball: number | null): THREE.Box3 => {
      root.position.copy(rest[0]); root.rotation.copy(rest[1]); root.scale.copy(rest[2]);
      animate(0.4, 0, 0, { name: GOES_OVER, began: 0, at: ms / foeActOf(GOES_OVER)!.ms, to: ball === null ? null : { across: ball, up: 0, tall: 0.86 }, blows: { landed: 0, of: 0, next: 0 } });
      root.updateMatrixWorld(true);
      const b = new THREE.Box3();
      root.traverse((x) => { if (x instanceof THREE.Mesh && (x.material as THREE.Material).colorWrite) b.expandByObject(x, true); });
      return b;
    };
    const tall = (b: THREE.Box3): number => b.max.y - b.min.y, floor = box(50, 3).min.y;
    expect(tall(box(200, 1.4))).toBeGreaterThan(0.95);
    box(300, 0.5);
    expect(box(420, -1).min.y - floor).toBeGreaterThan(0.2);
    expect([tall(box(1000, -4)) < 0.5, Math.abs(box(1000, -4).min.y - floor) < 0.08]).toEqual([true, true]);
  });

  // Regression (filmed, 2026-12-24): a second bang was heard half a second after SCP-7598's flash with nothing to see, and those behind it were thrown back later still.
  it("have SCP-7598 go off once: one bang, and everybody it reaches hit in that moment", () => {
    const f = foeFight(["penguin", "monitor", "monitor"]), laid = cuesOf(f, "endTurn:press");
    const heard = laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "sound" && b.sound === "fry.whoomp" ? [c.at + (b.after ?? 0)] : [])));
    expect(heard.length).toBe(1);
    const hits = laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "hit" ? [{ who: b.who, at: c.at + (b.after ?? 0) }] : [])));
    const his = hits.find((h) => h.who === HERO)!.at;
    expect(hits.filter((h) => h.who !== HERO).map((h) => h.at - his).every((ms) => ms >= 0 && ms < 120)).toBe(true);
    expect(hits.length).toBeGreaterThan(2);
  });

  // Regression (filmed, 2026-12-24): the scream was heard 0.9 s after the scare, over a whole animal already on its way to the cage.
  it("have SCP-4743 pop and scream as it breaks, before it is on its way, and only where it breaks", () => {
    const f = foeFight([{ key: "balloons", fright: 6 }, "monitor"], ["surprise", "pay_you_to_get_in"], { bars: 20 }), who = thingFigure(f.things[0]!);
    const poses = (key: string) => cuesOf(f, key).flatMap((c) => c.beats.flatMap((b) => (b.beat === "pose" && b.who === who ? [{ pose: b.pose, screams: c.beats.some((x) => x.beat === "sound" && x.sound === "fry.scream") }] : [])));
    expect(poses(playKey(f, 0, 0))).toEqual([{ pose: "pops", screams: true }]);
    expect(poses(playKey(f, 1, 0))).toEqual([{ pose: "flees", screams: false }]);
  });

  it("have SCP-2662 step before the one he aims at, the Hammer Down keep his bars down, and everything that hears the Foxhound start at its bark", () => {
    const g = foeFight(["runner", "monitor"], ["surprise"], { bars: 14 });
    const [big, aimed] = g.things.map(thingFigure);
    const stepped = cuesOf(g, playKey(g, 0, 1));
    expect(acts(stepped, "stepsIn")).toEqual([{ who: big, at: [aimed], answers: [aimed], waits: true }]);
    // Regression (2026-12-22): he went to the own place of the thing that steps in, which it had just left, and scared nobody there.
    expect(stepped.flatMap((c) => c.beats.flatMap((b) => (b.beat === "hit" ? [b.who] : [])))[0]).toBe(big);
    expect([...new Set(stepped.flatMap((c) => (c.blows?.[HERO] ?? []).map((b) => b.who)))]).toEqual([aimed]);
    const b = foeFight(["gate_guard", { key: "monitor", in: true }], ["put_up_bars"], { bars: 14 });
    expect(acts(cuesOf(b, playKey(b, 0)), "noBars")).toMatchObject([{ who: thingFigure(b.things[0]!), waits: true }]);
    const d = foeFight(["kennel_dog", "monitor", "clerk"], ["encore"], { bars: 14 });
    const [dog, ...others] = d.things.map(thingFigure);
    expect(acts(cuesOf(d, playKey(d, 0)), "barks")).toEqual([{ who: dog, at: [], answers: others, waits: true }]);
  });
});

// Regression (filmed, 2026-12-24): what SCP-3199 lays came out from under it as a finished chick, and was an egg 300 ms later.
it("SCP-3199's egg is an egg from the first picture it is in", () => {
  const drawn = (key: string, ms: readonly number[]) => {
    const it = makeCast(key), seen = (t: number) => {
      it.animate(t, 0, 0);
      it.root.updateMatrixWorld(true);
      const parts: string[] = [];
      it.root.traverse((x) => {
        for (let up: THREE.Object3D | null = x; up !== null; up = up.parent) if (!up.visible) return;
        if (x instanceof THREE.Mesh) parts.push(String(x.id - it.root.id));
      });
      return parts.join(" ");
    };
    return ms.map(seen);
  };
  for (const key of ["beast_a2_scp_3199+egg", "beast_a2_scp_3199+egg+tiny"]) {
    const [first, then, later] = drawn(`enemy/${key}`, [5, 5.1, 9]);
    expect(first, key).toBe(later);
    expect(then, key).toBe(later);
    expect(first).not.toBe(drawn("enemy/beast_a2_scp_3199", [5])[0]);
  }
});
