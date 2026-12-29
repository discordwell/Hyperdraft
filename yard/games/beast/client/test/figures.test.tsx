// All that stands on the 3D stage: the figures of the cast, the bodies they wear, and where a fight stands them (KEPT.md B14 to B16,
// B28, R5). What can break with nobody seeing it; how they look is looked at in pictures. Every figure is made once for all of it.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/figures.test.tsx
//
// The tables measured off the figures are written anew by the same command with TABLES=write before it (tables.ts).

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import * as THREE from "three";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, onTestFinished } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import { open } from "../../../../packages/shell/node/figures.ts";
import { figureOf as readFigure, type Figure } from "../../../../packages/shell/src/cinema/figure/read.ts";
import type { DesignBox, FigureId, Rect } from "../../../../packages/shell/src/game.ts";
import type { Act, Told } from "../../../../packages/shell/src/stage/director.ts";
import { act } from "../../../../packages/shell/test/acted.ts";
import { Knot } from "../../../../packages/shell/test/mounted.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { RISEN } from "../../content/act3/index.ts";
import { game } from "../../content/index.ts";
import { firstOf } from "../../content/units.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { roomOf as foesOf } from "../../mechanics/cage/data.ts";
import { FOES as THINGS, keyOf } from "../../mechanics/cage/foes/index.ts";
import { foeFight, type ThingPut } from "../../test/helpers/foe-fight.ts";
import { bodies, landsAt, roomOf } from "../aim.ts";
import { cagedLines } from "../shares.ts";
import { figureDrawn, figureScale, look } from "../art.tsx";
import { ROOMS } from "../rooms.ts";
import { DRESS } from "../dress.tsx";
import { ringAround } from "../fight.tsx";
import client from "../index.tsx";
import type { PhoneFightLayout } from "../phone/fight.tsx";
import { DROP, HERO, fallenFigure, thingFigure, type Fallen, type FallenRole, type Model } from "../shape.tsx";
import { ACTS, DOZES, FALLS, REARS, SITS_THERE, THUMB, WON, actNamed, goesTo, keyOf as cardKey } from "../skin/acts.ts";
import { BONES as HIS_BONES } from "../skin/body/bones.ts";
import { shotsOf } from "../skin/body/film-files.ts";
import { FOES, foeIs, foeOf, type FoeId } from "../skin/body/foes.ts";
import { MOUTHS } from "../skin/body/faces.ts";
import { bodyComing, bodyIs } from "../skin/body/man.ts";
import { makeOne, type One } from "../skin/body/one.ts";
import { BONES, worn } from "../skin/body/worn.ts";
import { roomNamed } from "../skin/brush.ts";
import { figureOf, makeCast } from "../skin/cast.ts";
import { Corridor } from "../skin/corridor.tsx";
import { CONTAINMENT } from "../skin/drawn-room.ts";
import { BURSTS, COMMANDS, COMMANDS_ALL, DRIVES, FLEES, GRASPS, LEAPS, LUNGES, POUNCES, POURS, READY, SEAMS, SLAMS, STRUTS, foeActOf, stanced, type Stance } from "../skin/foe-acts.ts";
import { isDark } from "../skin/flies.ts";
import { MOTIONS, type MotionName } from "../skin/motions.ts";
import { PORTER, SIDE_DOOR } from "../skin/names.ts";
import { pictureOr } from "../skin/outline.ts";
import { OUTLINES } from "../skin/outlines.ts";
import { Painted } from "../skin/painted.tsx";
import { placeIn, roomPhoto } from "../skin/photo-files.ts";
import { OFF_PAGE } from "../skin/photo.ts";
import { TALL, placeFor, type Body, type Room } from "../skin/places.ts";
import { dressedAs } from "../skin/prisoners.ts";
import { pose } from "../skin/set.ts";
import { IN_A_FIGHT, inFight, roomOf as floorOf } from "../skin/theatre.tsx";
import { makeWorld } from "../skin/world.ts";
import { cellBox, comingOf, encounterOf, fightLayout, sceneWith, sizeOf, standing, type FightLayout } from "../table.tsx";
import { wearBodies } from "./body-files.ts";
import { MIDDLE, UNIT, drawnOf, pointsOf } from "./drawn.ts";
import { caughtPart, press } from "./rooms.ts";
import { FINE, alike, covered, maskOf } from "./outline-of.ts";
import { boxAt, plainly, storeAt } from "./page.tsx";
import { BY_RULE, COMMAND, KEYS, writeTables } from "./tables.ts";

const WRITES = process.env["TABLES"] === "write";
it.runIf(WRITES)("the tables are written anew", writeTables, 1_800_000);

/** A canvas that writes down what is done with its pen, and what the browser does to it. */
type Made = { readonly canvas: HTMLCanvasElement; readonly done: string[]; readonly lose: () => void };
let made: Made[] = [];

class Path {
  readonly d: string;
  constructor(d = "") {
    this.d = d;
  }
}
const said = (x: unknown): string => (x instanceof Path ? x.d : typeof x === "object" && x !== null ? "[thing]" : String(x));

/** The canvases another was painted with. */
const laid = new Set<HTMLCanvasElement>();

function keepsCanvas(el: HTMLCanvasElement & Pick<Knot, "attrs">): HTMLCanvasElement {
  const done: string[] = [], events = new EventTarget();
  const state = new Map<string | symbol, unknown>();
  const gradient = (...of: unknown[]) => {
    done.push(`gradient ${of.join()}`);
    return { addColorStop: (at: number, color: string) => void done.push(`stop ${at} ${color}`) };
  };
  const drawImage = (of: HTMLCanvasElement, ...at: number[]): void => {
    laid.add(of);
    done.push(`drawImage ${at.join()}`);
  };
  const answers: Readonly<Record<string, unknown>> = { canvas: el, drawImage, createLinearGradient: gradient, createRadialGradient: gradient, measureText: () => ({ width: 10 }) };
  const pen = new Proxy({}, {
    get: (_, name) => answers[String(name)] ?? state.get(name) ?? ((...of: unknown[]) => void done.push(`${String(name)} ${of.map(said).join()}`)),
    set: (_, name, to) => {
      state.set(name, to);
      done.push(`${String(name)} = ${said(to)}`);
      return true;
    },
  });
  const side = (name: string, first: number) => ({ get: () => Number(el.attrs.get(name) ?? first), set: (to: number) => el.setAttribute(name, String(to)) });
  Object.defineProperties(el, { width: side("width", 300), height: side("height", 150) });
  Object.assign(el, {
    getContext: (kind: string) => (kind === "2d" ? pen : null),
    addEventListener: events.addEventListener.bind(events),
    removeEventListener: events.removeEventListener.bind(events),
  });
  const lose = (): void => {
    events.dispatchEvent(new Event("contextlost", { cancelable: true }));
    // The picture is gone, and all the pen was set to.
    done.splice(0);
    state.clear();
    events.dispatchEvent(new Event("contextrestored"));
  };
  made.push({ canvas: el, done, lose });
  return el;
}

/** The page all of this file's canvases are made on; React, loaded after it, draws in it too. */
const doc: Knot = Object.assign(new Knot(null, 9, "#document"), {
  createElement: (tag: string) => { const el = new Knot(doc, 1, tag); return tag === "canvas" ? keepsCanvas(el as never) : el; },
  createElementNS: (_: string, tag: string) => new Knot(doc, 1, tag), createTextNode: (text: string) => Object.assign(new Knot(doc, 3, "#text"), { nodeValue: text }),
  getElementById: () => null, activeElement: null, defaultView: globalThis,
});
const page = new Knot(doc, 1, "div");
beforeAll(() => void Object.assign(globalThis, { document: Object.assign(doc, { head: new Knot(doc, 1, "head") }), window: globalThis, HTMLIFrameElement: class {}, IS_REACT_ACT_ENVIRONMENT: true, Path2D: Path }));
beforeEach(() => {
  made = [];
});

type Cast = ReturnType<typeof makeCast>;
const made_ = new Map<string, Cast>();
/** One of the cast as it stands at rest, made once for all of this file: most of its time is the making. */
const madeOnce = (key: string): Cast => {
  const f = made_.get(key) ?? makeCast(key);
  if (!made_.has(key)) { made_.set(key, f); lives(f); }
  return f;
};
type Home = readonly [THREE.Vector3, THREE.Quaternion, THREE.Vector3];
const homes = new WeakMap<object, Home>();
/** One of the cast, put back in its place before each picture, as the stage has it: `at` a time, with a blow, an act and what it is told. */
function lives(f: Cast): (time: number, blow?: number, hit?: number, act?: Act | null, told?: Told | null) => void {
  const { position, quaternion, scale } = f.root, home = homes.get(f) ?? homes.set(f, [position.clone(), quaternion.clone(), scale.clone()]).get(f)!;
  return (time, blow = 0, hit = 0, act = null, told = null) => {
    position.copy(home[0]);
    quaternion.copy(home[1]);
    scale.copy(home[2]);
    f.animate(time, blow, hit, act, told);
    f.root.updateMatrixWorld(true);
  };
}
const acts = (name: string, began: number, at: number, across: number | null = null): Act => ({ name, began, at, to: across === null ? null : { across, up: 0, tall: 1, who: "e2" }, blows: { landed: at >= 0.5 ? 1 : 0, of: 1, next: 0 } });
const walks = (ms: number): Told => ({ struck: null, walked: { ms, of: 700 } }) as unknown as Told;
const isStruck = (ms: number): Told => ({ struck: { ms, hard: 1, toward: 1, flash: false }, walked: null }) as unknown as Told;

/** Who stands on the stage: him, and everybody of the pack; one who is met in two acts has the figure of the first, and the Doorman who comes back is one figure. */
const WHO: readonly (readonly [who: string, key: string])[] = [["him", HERO], ...Object.keys(game.content.enemies).filter((id) => id !== RISEN.chains && id !== RISEN.fire && firstOf(id) === id).map((id) => [id, look.figureArt(id)] as const)];

// The first of all: some of what is painted is painted once, as its figure is first made.
/** The textures a model is drawn with that are made from this canvas. */
function texturesOf(root: THREE.Object3D, canvas: HTMLCanvasElement): readonly THREE.Texture[] {
  const found = new Set<THREE.Texture>();
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    for (const material of [o.material].flat() as THREE.Material[]) {
      const inShader = material instanceof THREE.ShaderMaterial ? Object.values(material.uniforms).map((u) => u.value as unknown) : [];
      for (const x of [...Object.values(material), ...inShader]) if (x instanceof THREE.Texture && x.image === canvas) found.add(x);
    }
  });
  return [...found];
}

// Regression (filmed 2026-12-23): after another app was in front the lockers went white in the middle of a run, and stayed away until the page was drawn anew. The
// events are the browser's own, sent to every canvas that is made here, so one that is added later is asked too.
describe.skipIf(WRITES)("a canvas the browser took and gave back empty", () => {
  it("has the whole of a place's wall on it again, its sign and its cells, and the stage takes them over", () => {
    const places = new Set([CONTAINMENT, ...Object.keys(game.content.cases).map((c) => look.backdrop(c as CaseId))]);
    expect(places.size).toBeGreaterThan(2);
    for (const place of places) {
      for (const title of [false, true]) {
        made = [];
        const world = makeWorld(place, title);
        world.animate(1, {}, {});
        // A filmed room has its wall from its film.
        const filmed = place === CONTAINMENT || roomNamed(place) !== null || (!title && roomPhoto(placeIn(place)) !== null);
        if (!filmed) expect(made.length, place).toBeGreaterThan(3);
        for (const { canvas, done, lose } of made) {
          if (laid.has(canvas)) {
            // Painted small, laid into the wall and let go: no picture of its own, and made afresh when the wall is.
            expect(done, place).not.toEqual([]);
            continue;
          }
          const first = [...done], textures = texturesOf(world.root, canvas), before = textures.map((x) => x.version);
          expect(first, place).not.toEqual([]);
          expect(textures, place).not.toEqual([]);
          lose();
          expect(done, place).toEqual(first);
          textures.forEach((x, i) => expect(x.version, place).toBeGreaterThan(before[i]!));
        }
      }
    }
  });

  it("has a thing's lettering and its screen on it again, at the latest as the stage is next drawn, however still", () => {
    let seen = 0;
    for (const key of ["hero", ...new Set(Object.keys(game.content.enemies).map((e) => look.figureArt(e)))]) {
      made = [];
      const figure = madeOnce(key);
      figure.animate(1, 0, 0);
      for (const { canvas, done, lose } of made) {
        const textures = texturesOf(figure.root, canvas), before = textures.map((x) => x.version);
        expect(textures, key).not.toEqual([]);
        lose();
        figure.animate(1, 0, 0);
        expect(done, key).not.toEqual([]);
        textures.forEach((x, i) => expect(x.version, key).toBeGreaterThan(before[i]!));
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it("has a page's painted thing on it again, as it is by now, and nothing once the page has let it go", async () => {
    const { createRoot } = await import("react-dom/client");
    const root = createRoot(page as never);
    const lockers = (open: number) => createElement(Painted, { w: 40, h: 20, of: `lockers ${open}`, draw: (_, pen) => pen.fillText(`${open} open`, 0, 0) });
    await act(async () => root.render(lockers(0)));
    await act(async () => root.render(lockers(1)));
    expect(made).toHaveLength(1);
    const { done, lose } = made[0]!;
    lose();
    expect(done.filter((x) => x.startsWith("fillText"))).toEqual(["fillText 1 open,0,0"]);
    expect(done[0]).toMatch(/^setTransform/);
    await act(async () => root.render(null));
    lose();
    expect(done).toEqual([]);

    made = [];
    await act(async () => root.render(createElement(Corridor, { place: CONTAINMENT, w: 400, h: 200 })));
    const corridor = made[0]!, first = [...corridor.done];
    expect(first).not.toEqual([]);
    corridor.lose();
    expect(corridor.done).toEqual(first);
    await act(async () => root.unmount());
  });
});

describe.skipIf(WRITES)("a fight's own room", () => {
  /** What its wall is painted with; nothing for one that is a photograph (skin/film-room.ts). */
  const wallOf = (place: string): string => {
    made = [];
    makeWorld(place, false);
    return made.find(({ canvas }) => canvas.width > 2000)?.done.join("\n") ?? "";
  };
  // Regression (2026-12-23): the Old Wing's bricks were filled one by one and its roots as thousands of rounds, which kept its
  // first picture back twice as long as the hall does: 3957 fills and 10643 rounds, where no other room had over 3200 and 500.
  it("is painted in so few strokes that its first picture is not kept back by them", () => {
    for (const place of new Set((Object.keys(ROOMS) as CaseId[]).map((c) => look.backdrop(c)))) {
      const done = wallOf(place).split("\n"), says = (what: RegExp): number => done.filter((x) => what.test(x)).length;
      expect(says(/^(fill|stroke|fillRect) /), `${place}: fills and strokes`).toBeLessThan(3500);
      expect(says(/^(arc|ellipse) /), `${place}: rounds`).toBeLessThan(1000);
    }
  });
});

// As they first stand, before anything is done to them.
describe.skipIf(WRITES)("the outlines", () => {
  /** Those the kept file has. */
  const HAVE = KEYS.filter((key) => OUTLINES[key] !== undefined);
  // Whoever stands in a body out of a file is measured by that, not by the man drawn in code under it, whom nobody sees.
  const WORN = new Map((Object.keys(FOES) as FoeId[]).map((id) => [id, id === "a3_gate_one" ? PORTER : `enemy/beast_${id}`]));
  beforeAll(wearBodies, 240_000);
  afterAll(() => WORN.forEach((_, id) => foeIs(id, null)));
  const atRest = (key: string): Cast => { const f = madeOnce(key); lives(f)(1); return f; };

  it("are the figures as they stand today, in the square a still fills", () => {
    const worn_ = new Set(WORN.values()), same = (key: string, f: Cast): number => alike(maskOf(f), covered(OUTLINES[key]!), 1 / FINE);
    // One that has moved once may not stand as it did: that one is made anew.
    // One who is photographed has no shape of his own to measure, and keeps the outline he had in his picture's place.
    const drawn = HAVE.filter((key) => shotsOf(foeOf(figureOf(key) ?? "") ?? figureOf(key) ?? "", 0) === null);
    const off = drawn.filter((key) => (worn_.has(key) || same(key, atRest(key)) < 0.84) && same(key, makeCast(key)) < 0.84);
    expect([HAVE.length > 80, off], `these figures have changed: in yard/, ${COMMAND}`).toEqual([true, []]);
  });

  // Regression (filmed on a slow line, 2026-12-24): the boss's paper on the plan stood empty for eight seconds, and a thing's
  // place in the Site's book and on the last page with it. "A figure that comes takes its place at once."
  it("stand in a figure's place on a page until its picture is there, in the square that fills", () => {
    for (const key of HAVE) {
      const [[x, y, side]] = OUTLINES[key]!, page = decodeURIComponent(pictureOr("waiting", key));
      expect(page, key).toContain(`viewBox="${x} ${y} ${side} ${side}"`);
      expect(page, key).toMatch(/<path d="M[^"]{40}/);
      expect(pictureOr("none", key), key).toBe(pictureOr("waiting", key));
      expect(pictureOr({ url: "blob:it" }, key)).toBe("blob:it");
    }
  });

  // As asked for (2026-12-24): "every outline is told apart from every other of the same room at the size of the stage".
  it("of two that meet in a room are never one shape at the size they stand there", () => {
    const masks = new Map(HAVE.map((key) => [key, covered(OUTLINES[key]!)]));
    const pairs = new Set<string>();
    for (const id of Object.keys(game.content.cases)) {
      const there = [...new Set(["hero", ...foesOf(game, game.content.cases[id as CaseId]!).map(look.figureArt)])].filter((key) => masks.has(key)).sort();
      there.forEach((a, i) => there.slice(i + 1).forEach((b) => pairs.add(`${a} ${b}`)));
    }
    const like = [...pairs].map((pair) => { const [a, b] = pair.split(" ") as [string, string]; return { pair, k: alike(masks.get(a)!, masks.get(b)!, figureScale(b) / figureScale(a)) }; });
    // Two people standing come nearest, Dr. Gears and a Forget-Me-Not, 0.81 of one shape: a bare head beside a pack at the shoulder.
    expect(like.filter((x) => x.k > 0.82)).toEqual([]);
  });
});

describe.skipIf(WRITES)("the figures", () => {
  // Regression (2026-12-20): nearly everything of Acts 2 and 3 stood as one shared stand-in, a grey egg.
  it("are one for everybody, and nobody's twice", () => {
    expect(WHO.slice(1).filter(([, key]) => figureOf(key) === null).map(([who]) => who)).toEqual([]);
    const all = WHO.slice(1).map(([, key]) => figureOf(key));
    expect(all.filter((x, k) => all.indexOf(x) !== k)).toEqual([]);
  });

  // BRIEF 5.99: each card's blow is a row of its own.
  it("of him have an act for every card, and no family's stand-in", () => {
    expect(Object.keys(game.content.cards).filter((id) => ACTS[cardKey(id)] === undefined)).toEqual([]);
  });

  // Regression (2026-12-24): the Grey Man stood without his head, for the browser makes no picture of a shader that says one name twice, and the
  // page does not ask after it.
  it("say no name twice in a shader", () => {
    const twice = new Set<string>(), read = new Set<string>();
    for (const [who, key] of WHO) madeOnce(key).root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      for (const m of [o.material].flat() as THREE.Material[]) {
        const from = m instanceof THREE.ShaderMaterial ? m : m instanceof THREE.MeshBasicMaterial ? THREE.ShaderLib.basic : THREE.ShaderLib.standard, shader = { uniforms: {}, vertexShader: from.vertexShader, fragmentShader: from.fragmentShader };
        m.onBeforeCompile(shader as unknown as Parameters<typeof m.onBeforeCompile>[0], null as never);
        for (const says of [shader.vertexShader, shader.fragmentShader]) {
          if (read.has(says)) continue;
          read.add(says);
          const names = [...says.matchAll(/(?<=^|[;\n])\s*(?:uniform|varying|attribute)\s+\w+\s+([^;]+);/g)].flatMap((x) => x[1]!.split(",").map((n) => n.trim()));
          for (const n of new Set(names)) if (names.indexOf(n) !== names.lastIndexOf(n)) twice.add(`${who}: ${n}`);
        }
      }
    });
    expect([...twice]).toEqual([]);
  });

  /** The four with hair and cloth on them, whose limbs were in the floor. */
  const FURRED = new Set(["enemy/beast_scp_2006", "enemy/beast_a2_scp_1471", "enemy/beast_scp_1048", "enemy/beast_bear"]);
  // Regressions: a limb in the floor (2026-12-24), a part with numbers that are none, and a balloon beast's balloons twenty times as large over the room as the
  // stage's clock began again in the middle of what it did (2026-12-25).
  it("have every part of them somewhere, no larger than it is and none in the floor, whatever they do and however they stand", () => {
    const wrong = new Set<string>();
    for (const [who, key] of WHO.slice(1)) {
      const ready = READY[keyOf(who)] ?? [], ways = [...new Set([...(typeof ready === "string" ? [ready] : Object.values(ready)).slice(0, 1), ...(BY_RULE[keyOf(who)] ?? []).slice(0, 3)])];
      for (const so of [null, ...ways]) {
        const f = so === null ? madeOnce(key) : makeCast(stanced(key, so)), step = lives(f), one = new THREE.Matrix4(), size = new THREE.Vector3(), at = `${key} ${so ?? ""}`;
        const largest = (): number => {
          let most = 0;
          const see = (m: THREE.Matrix4): void => {
            if (!m.elements.every(Number.isFinite)) wrong.add(`${at}: a part is nowhere`);
            size.setFromMatrixScale(m);
            most = Math.max(most, size.x, size.y, size.z);
          };
          f.root.traverseVisible((x) => { see(x.matrixWorld); if (x instanceof THREE.InstancedMesh) for (let k = 0; k < x.count; k += 7) { x.getMatrixAt(k, one); see(one.premultiply(x.matrixWorld)); } });
          return most;
        };
        let was = 0;
        for (let t = 7; t < 9; t += 0.15) { step(t); was = Math.max(was, largest()); }
        if (FURRED.has(key) && Math.min(...pointsOf(f.root, 2000).map((p) => p.y)) < -0.545) wrong.add(`${at}: in the floor`);
        const told = [...[0.02, 0.3, 0.6].map((t) => () => step(9 + t, 1 - t, 0)), ...[0.02, 0.3].map((t) => () => step(10 + t, 0, 1 - t, null, isStruck(t * 1000)))], goes = so === null ? [FLEES, BURSTS, "pops"] : [FLEES];
        for (const name of goes) for (const share of [0.02, 0.4, 0.9]) told.push(() => step(11 + share, 0, 0, acts(name, 11, share), name === "pops" ? null : walks(share * 1000)));
        for (const tell of told) { tell(); was = Math.max(was, largest()); }
        // The clock begins again.
        let after = 0;
        for (let t = 0.03; t < 1; t += 0.12) { step(t); after = Math.max(after, largest()); }
        if (after > 2 * was + 0.001) wrong.add(`${at}: ${(after / was).toFixed(1)} times as large as the clock begins again`);
      }
    }
    expect([...wrong]).toEqual([]);
  }, 120_000);

  // Regression (filmed, 2026-12-25): driven into a cage lower than they are, the three of iron and stone were a third of their size within one picture and hung
  // over the floor until they were in. The stage squeezes and shrinks whoever goes over it, and of the two they take the second alone.
  it("of iron and stone keep the size the stage has them at, and their feet on the floor", () => {
    const drawn = (key: string, grow: number, squeeze: number): readonly number[] => {
      const { root, animate } = makeCast(key), group = new THREE.Group(), bob = new THREE.Group(), wide = (1 + 0.6 * squeeze) * grow, tall = (1 - squeeze) * grow;
      group.add(bob.add(root));
      animate(1, 0, 0);
      group.position.y = MIDDLE * tall;
      group.scale.set(UNIT * wide, UNIT * tall, UNIT);
      group.updateMatrixWorld(true);
      // Its own up and its own right as they are seen, for each of them stands turned a little, and its foot.
      const e = root.children[0]!.children[0]!.matrixWorld.elements;
      return [e[5]!, e[0]!, e[13]!];
    };
    for (const key of ["enemy/beast_scp_173", "enemy/beast_a2_scp_914", "enemy/beast_a3_scp_079"]) for (const [grow, squeeze] of [[1.4, 0], [1.9, 0.12], [1, -0.08]] as const) {
      const rests = drawn(key, 1, 0);
      drawn(key, grow, squeeze).forEach((x, i) => expect(x / rests[i]!, `${key} ${grow} times, squeezed ${squeeze}: ${["tall", "wide", "its foot"][i]!}`).toBeCloseTo(grow, 3));
    }
  });

  // Regression (2026-12-24): what lets go of its bones as the script ends was told by the same word as fright, so one that ran for the cage fell apart on the way.
  it("of SCP-3125's limbs run into the cage whole, and lose all of their picture only as the script ends", () => {
    const f = makeCast(look.figureArt("beast_a3_spider")), step = lives(f);
    const gone = (): number => { let much = 0; f.root.traverse((x) => { const torn = x instanceof THREE.Mesh ? (x.material as THREE.Material).userData["torn"] as { gone: { value: number } } | undefined : undefined; if (torn !== undefined) much = torn.gone.value; }); return much; };
    for (let ms = 0; ms <= 700; ms += 50) { step(1 + ms / 1000, 0, 0, acts(FLEES, 1, ms / 1160), walks(ms)); expect(gone(), `${ms} ms on its way`).toBe(0); }
    const ends = [0.05, 0.95].map((share) => { step(3 + share, 0, 0, acts("goesOut", 1, share)); return gone(); });
    expect([foeActOf("goesOut") !== null, ends[0]! < 0.2, ends[1]! > 0.95]).toEqual([true, true, true]);
  });

  // Regression (filmed, 2026-12-25): the men stood for the first third of a second, and only then sat down.
  it("of who sleeps in a room sit from the first picture they are in", () => {
    for (const key of ["enemy/beast_guard", "enemy/beast_a2_security", "enemy/beast_grey"]) {
      const f = makeCast(stanced(key, "sleeps")), step = lives(f), high = (time: number): number => { step(time); return Math.max(...pointsOf(f.root, 2000).map((p) => p.y)); };
      const first = high(1);
      expect(Math.abs(high(4) - first), key).toBeLessThan(0.06);
    }
  });
});

describe.skipIf(WRITES)("where a fight stands them", () => {
  const BOXES = ([["desk", 1728, 934], ["desk", 1440, 900], ["phone", 844, 390], ["phone", 667, 331]] as const).map(([form, w, h]) => ({ size: `${w}x${h}`, box: boxAt(form, { w, h }) }));
  const TWO = [BOXES[0]!, BOXES[2]!];
  const modelOf = (state: unknown): Model => storeAt(state, plainly).getSnapshot().model as unknown as Model;
  const enemiesOf = (m: Model): ReadonlyMap<number, string> => new Map([...encounterOf(m.obs)!.enemies.map((e) => [e.uid as unknown as number, e.enemy as string] as const), ...comingOf(m).map((c) => [c.uid, c.enemy] as const)]);
  /** As many as any room holds, each of another role. */
  const LIE = (["dclass", "scientist", "soldier"] as const satisfies readonly FallenRole[]).map((role, n): Fallen => ({ id: fallenFigure(n + 1), role, who: `D-${4100 + n}`, liked: 3, subscribed: false }));
  const DECK = Array.from({ length: 5 }, () => ({ card: kindId("duck"), upgraded: false }));
  /** Every room's fight, on Hard too where another row stands there, each at one of the two desks and one of the two phones. */
  const FIGHTS = Object.keys(game.content.cases).flatMap((id, i) => (["regular", "hard"] as const).map((difficulty) => {
    const m = () => { const now = modelOf(encounterState(game, { caseId: id as CaseId, difficulty, soured: false, deck: DECK, relics: [], flags: [], hp: game.content.economy.maxHp }, 5)), obs = { ...now.obs!, fallen: LIE }; return { ...now, obs, shown: obs } as Model; };
    return { name: `${id} on ${difficulty}`, id, m, at: (difficulty === "regular") === (i % 2 === 0) ? [BOXES[0]!, BOXES[3]!] : [BOXES[1]!, BOXES[2]!] };
  }));

  /** A fight as it stands at one size: what is on the stage, and where everything is. */
  const stood = (m: Model, box: DesignBox) => ({ m, scene: sceneWith(DRESS)(m, box)!, l: fightLayout(DRESS, m, box)! });
  type Stood = ReturnType<typeof stood>;
  /** Who is drawn past an edge of the picture, by how many px, and whose plate or next move is not at its feet and inside it. */
  function cut({ scene, l }: Stood): readonly string[] {
    const { w } = scene.rect;
    // The side door as it swings open too, for whoever waits at it.
    const off = scene.figures.filter((f) => !l.fallen.some((x) => x.figure === f.id)).flatMap((f) => (f.art === SIDE_DOOR ? [f.art, stanced(f.art, "let_in")] : [f.art]).flatMap((art) => {
      const { left, right, up } = drawnOf(art), past = Math.max(left * f.height - f.feet.x, f.feet.x + right * f.height - w, up * f.height - f.feet.y);
      return past > 0.5 ? [`${art} by ${Math.round(past)}`] : [];
    }));
    const signs = l.things.filter((t) => t.stand === "loose").flatMap((t) => {
      const s = l.stands.get(t.figure)!, line = l.lines.get(t.uid)!;
      return line.x >= l.stage.x && line.x + line.w <= l.stage.x + w && s.intent.x > l.stage.x && s.intent.x < l.stage.x + w && s.intent.y > l.stage.y ? [] : [`the signs of ${t.figure}`];
    });
    return [...off, ...signs];
  }
  /** Whatever of a boss is drawn outside the ring round it, by more than a px. */
  function outOfRing({ m, scene, l }: Stood): readonly string[] {
    const enemies = enemiesOf(m), body_ = bodies(l, scene, (uid) => enemies.get(uid) ?? "", game), phone = (l as Partial<PhoneFightLayout>).phone;
    return scene.figures.flatMap((f) => {
      const t = l.things.find((x) => x.figure === f.id), own = body_.get(f.id);
      if (own === undefined || t?.stand !== "loose" || figureDrawn(f.art) === null) return [];
      const plate = phone?.columns.find((c) => c.id === f.id)?.r ?? l.lines.get(t.uid)!, ring = ringAround(own, plate, 0), { left, right, up } = drawnOf(f.art), x = l.stage.x + f.feet.x;
      const past = Math.max(ring.x - x + left * f.height, x + right * f.height - ring.x - ring.w, ring.y - l.stage.y - f.feet.y + up * f.height);
      return past > 1 ? [`${f.art} out of its ring by ${Math.round(past)}`] : [];
    });
  }
  const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  /** Whoever of those on the floor is off it or lies across somebody who stands: each thing as far right as it leans before a blow (nobody at the side door does) and in the cell it would be shut in too, and the cage. */
  function across({ m, l }: Stood): readonly string[] {
    const enemies = enemiesOf(m), enemy = (uid: number): string => enemies.get(uid) ?? "", out = l.things.filter((t) => t.stand !== "cage");
    const upright: readonly (readonly [string, Rect])[] = [
      ["he", l.hero.box], ["the cage", l.cage], ...l.things.map((t) => [t.figure, t.box] as const),
      ...out.filter((t) => !l.doors.some((d) => d.id === `door:${t.figure}`)).map((t) => { const { feet, height } = l.stands.get(t.figure)!; return [`${t.figure} as drawn`, { x: feet.x, y: feet.y - height, w: sizeOf(enemy(t.uid), game).right! * height, h: height }] as const; }),
      ...out.map((t) => [`${t.figure}'s cell`, cellBox({ stands: [l.stands.get(t.figure)!], enemies: [enemy(t.uid)], g: game })] as const),
      ...l.doors.map((d) => [d.id, { x: d.feet.x - 0.42 * d.height, y: d.feet.y - d.height, w: 0.84 * d.height, h: d.height }] as const),
    ];
    return l.fallen.flatMap(({ figure, box }) => [
      ...(box.x >= l.window.x && box.x + box.w <= l.window.x + l.window.w && box.y >= l.stage.y && box.y + box.h <= l.ground ? [] : [`${figure} lies off the floor`]),
      ...upright.filter(([, r]) => meets(box, r)).map(([who]) => `${figure} lies across ${who}`),
    ]);
  }

  // Regressions: the last one of every full row was cut by the edge as it leaned back before its blow (seen on 18 pictures, 2026-12-23); in the Laundry one on
  // the floor lay across the third moth's head, as if it wore him (2026-12-23). As asked, 2026-12-24: what is aimed at is met by any part of it that is drawn.
  it("everybody stands whole inside the picture in every fight as it begins, a boss inside its ring, and whoever lies on the floor lies across nobody", () => {
    const wrong: string[] = [], lain = new Map<string, boolean[]>(), rows = new Map<string, string>();
    expect(FIGHTS.length).toBeGreaterThan(100);
    for (const { name, id, m: of, at } of FIGHTS) {
      const m = of(), row = [...enemiesOf(m).values()].join();
      if (rows.get(id) === row) continue;
      rows.set(id, row);
      for (const { size, box } of at) {
        const at = stood(m, box);
        lain.set(size, [...(lain.get(size) ?? []), at.l.fallen.length > 0]);
        wrong.push(...[...cut(at), ...outOfRing(at), ...across(at)].map((x) => `${name}, ${size}: ${x}`));
      }
    }
    expect(wrong.slice(0, 20), String(wrong.length)).toEqual([]);
    // A phone has the floor over END TURN for them in every fight, a wide desk's row in two of five at the least.
    const share = (size: string): number => lain.get(size)!.filter(Boolean).length / lain.get(size)!.length;
    expect([share("844x390"), share("667x331"), share("1728x934") > 0.4]).toEqual([1, 1, true]);
  }, 120_000);

  it("a boss has all that is drawn of it in its ring in a row of three too, and one alone is met by a press on the farthest corner of it", () => {
    const wrong: string[] = [];
    for (const key of Object.keys(THINGS)) {
      const three = modelOf(foeFight([key, key, key], ["duck"]).s), m = modelOf(foeFight([key], ["duck"]).s), enemies = enemiesOf(m);
      for (const { size, box } of TWO) {
        wrong.push(...outOfRing(stood(three, box)).map((x) => `3 of ${key}, ${size}: ${x}`));
        const scene = sceneWith(DRESS)(m, box)!, l = fightLayout(DRESS, m, box)! as PhoneFightLayout, t = l.things.find((x) => x.stand === "loose"), f = scene.figures.find((x) => x.id === t?.figure);
        if (t === undefined || f === undefined || figureDrawn(f.art) === null) continue;
        const room = roomOf(l, box.form === "phone" ? l.hand.y : l.bandTop, bodies(l, scene, (uid) => enemies.get(uid) ?? "", game)), { right, up } = drawnOf(f.art);
        if (landsAt({ ...room, beside: 0 }, { x: l.stage.x + f.feet.x + right * f.height - 1, y: l.stage.y + f.feet.y - up * f.height + 1 }) !== DROP.thing(t.uid)) wrong.push(`${key}, ${size}: its corner is not met`);
      }
    }
    expect(wrong).toEqual([]);
  }, 120_000);

  // Regression (seen on stills, 2026-12-26): held to his plate's share of the row he was the smallest of three, at 1024 by 768 half as tall as the two he had called.
  it("the Doorman Unlocked stands as tall with two he has let in as alone", () => {
    const boxes = [boxAt("desk", { w: 1024, h: 768 }), ...TWO.map((x) => x.box)], his = Object.values(RISEN).map(keyOf);
    const tall = (key: string, row: readonly string[]): readonly number[] => {
      const m = modelOf(foeFight([key, ...row], ["duck"]).s), who = thingFigure(standing(m).find((e) => (e.enemy as string).endsWith(key))!.uid as unknown as number);
      return boxes.map((box) => Math.round(fightLayout(DRESS, m, box)!.stands.get(who)!.height));
    };
    expect(his.map((key) => tall(key, ["celebrant", "celebrant"]))).toEqual(his.map((key) => tall(key, [])));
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
    ["scp_3125", GRASPS, 5], ["gate_one", SLAMS, 2], ["gate_chains", POURS, 2], ["gate_two", POURS, 2], ["scp_914", DRIVES, 2], ["director", COMMANDS, 2], ["director", COMMANDS_ALL, 1], ["scp_1048", STRUTS, 1], ["scp_682", LUNGES, 1], ["scp_939", LEAPS, 1],
  ] as const;

  // Regression (filmed, 2026-12-24 and 25): arms that folded up short of him, a machine of several tons and O5 herself that slid over the floor to him, a hug that hugged
  // nobody, jaws that shut past him at the picture's edge.
  it("whoever strikes him has it on him as each blow lands, neither short of him nor past him, and off him between two; the machine and O5 do it from where they stand", () => {
    const wrong: string[] = [];
    // Each in the photograph he strikes in: the Doorman was measured by the coat he holds out as he stands (2026-12-28).
    OFF_PAGE.here = true;
    onTestFinished(() => void (OFF_PAGE.here = false));
    for (const [key, pose, of] of STRIKE) {
      const m = modelOf(key === "scp_3125" ? caughtPart() : foeFight([key], ["duck"]).s), who = thingFigure(standing(m).find((e) => (e.enemy as string).endsWith(key))!.uid as unknown as number);
      for (const { size, box } of TWO) {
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

  // Regression (a new player's picture, 2026-12-22): he stood in front of SCP-173 as its fright landed, so it was seen by
  // nobody. He goes to a thing, stands by it and comes home behind everything out in the room. Where one as tall as he is
  // stands there he may go before the others (2026-12-25: SCP-914 hid him at the blow): never before the one he frightens,
  // and on the blow before nobody shorter than he is. By 0.6 he runs home, past the open cage and who is in it.
  it("he covers nobody as he plays a card: never the one he frightens, on the blow nobody shorter than he is, and no one at all where none is as tall as he is", () => {
    const inside = (key: string): ThingPut => ({ key, in: true });
    const rooms: readonly (readonly ThingPut[])[] = [["scp_173"], ["bear"], [inside("moth"), "scp_173", "chair"], ["moth", "guard", "chair"], ["moth", "chair", "guard", "hands"]];
    // One card for each way he goes there.
    const ways = new Map(Object.keys(game.content.cards).filter((id) => goesTo(actNamed(id)!)).map((id) => { const row = actNamed(id)!, motion = MOTIONS[row.motion]; return [JSON.stringify([row.motion, row.stand ?? motion.stand, isDark(row.fly ?? motion.fly)]), id]; }));
    const him = inFight(HERO), at3 = new THREE.Vector3(), wrong: string[] = [];
    let began = 1000;
    for (const { size, box } of TWO) for (const row of rooms) {
      const room: Room = floorOf(sceneWith(DRESS)(modelOf(foeFight(row, [], { bars: 60 }).s), box)!);
      const out = room.others!.filter((b) => b.who !== undefined);
      expect(out.length, "things out in the room").toBe(row.filter((x) => typeof x === "string").length);
      for (const name of ways.values()) for (const it of out) {
        began += 10;
        const to = { across: (it.from + it.to) / 2, up: 0, tall: it.tall, who: it.who! };
        const says = `${name} at ${it.who!} of ${out.length}, ${size}`;
        for (let k = 0; k <= 20; k += 2) {
          const at = k / 20;
          him.animate(began + at * 0.7, 0, 0, { name, began, at, to, blows: { landed: at >= 0.5 ? 1 : 0, of: 1, next: 0 } }, null, room);
          him.root.updateMatrixWorld(true);
          const head = him.root.getObjectByName("head")!.getWorldPosition(at3);
          const covered = room.others!.filter((b) => head.x + 0.25 > b.from && head.x - 0.25 < b.to && head.z > -0.5), asTall = (b: Body): boolean => b.tall / IN_A_FIGHT.size >= TALL;
          const never = covered.filter((b) => b.who === it.who || !room.others!.some(asTall) || (at >= 0.45 && at <= 0.55 && !asTall(b)));
          if (never.length > 0) wrong.push(`${says}: before ${never.map((b) => `${b.who ?? "one in the cage"} ${b.from.toFixed(2)}..${b.to.toFixed(2)}`).join(" and ")} at ${at}, x ${head.x.toFixed(2)}`);
          // By the thing on the blow, unless the dark is his: then he may light it from his own place. A little further off beside
          // Site Security, whose pole reaches past him on both sides (2026-12-24; 1.25 until then), and further off again since the
          // researcher and the prisoners are photographs, who take more room as they strike (2026-12-27; 1.4 until then).
          const past = [...out].sort((a, b) => a.to - b.to).at(-1)!, row1 = actNamed(name)!, goal = (row1.stand ?? MOTIONS[row1.motion].stand) === "end" ? past : it;
          if (at === 0.5 && !isDark(row1.fly ?? MOTIONS[row1.motion].fly) && Math.max(goal.from - head.x, head.x - goal.to) > 1.5) wrong.push(`${says}: ${Math.max(goal.from - head.x, head.x - goal.to).toFixed(2)} from it`);
        }
      }
    }
    expect([...new Set(wrong)]).toEqual([]);
  }, 120_000);

  // Regression (filmed, 2026-12-25): he stood full size before SCP-1471 with seven steps to go, and it hung on his hoodie like a key fob.
  it("he roars at what stands far up the floor from where he is", () => {
    const at = (up: number, tall: number): number => placeFor("behind", { ...acts("beast_surprise", 1, 0.5), to: { across: 2.6, up, tall, who: "dog" } }, { cage: [0.5, 1.3], end: 3.9, wide: 5, others: [{ from: 2.5, to: 2.7, tall, who: "dog" }] }, false).x;
    expect(at(0.43, 0.3)).toBe(0);
    expect(at(0.14, 1.07)).toBeGreaterThan(1);
  });

  // As asked, 2026-12-24: "they should all attack at once". Each of the five jumps at him from its own place.
  it("each of SCP-3125's limbs is on him from its place in either rank as it leaps, and never out of the picture", () => {
    let state = caughtPart();
    for (let turn = 2; turn <= 7; turn++) state = press(state, "endTurn:press");
    const m = modelOf(state), limbs = standing(m).filter((e) => (e.enemy as string).endsWith("spider")).map((e) => thingFigure(e.uid as unknown as number)), wrong: string[] = [];
    expect(limbs).toHaveLength(5);
    for (const { size, box } of TWO) {
      const l = fightLayout(DRESS, m, box)!, scene = sceneWith(DRESS)(m, box)!, him = l.stands.get(HERO)!;
      limbs.forEach((who, place) => {
        const s = l.stands.get(who)!, unit = s.height * UNIT, floor = s.feet.y - MIDDLE * s.height, f = inFight(scene.figures.find((x) => x.id === who)!.art), step = lives(f as Cast);
        let [nearest, highest] = [Infinity, Infinity];
        for (let k = 0; k <= 60; k += 2) {
          step(3 + k / 60, 0, 0, { name: POUNCES, began: 3, at: k / 60, to: { across: (him.feet.x - s.feet.x) / unit, up: 0, tall: him.height / s.height }, blows: { landed: k < 30 ? 0 : 1, of: 1, next: 0 } });
          for (const p of pointsOf(f.root, 400)) { nearest = Math.min(nearest, s.feet.x + p.x * unit); highest = Math.min(highest, floor - p.y * unit - l.stage.y); }
        }
        if (nearest > him.feet.x + 0.1 * him.height) wrong.push(`${size}, place ${place + 1}: short of him by ${Math.round(nearest - him.feet.x)}`);
        if (highest < 0) wrong.push(`${size}, place ${place + 1}: out of the picture by ${Math.round(-highest)}`);
      });
    }
    expect(wrong).toEqual([]);
  });
});

// As asked, 2026-12-25: "Whoever is in the cage must be seen", as in a full lift, the small ones in front, the big ones behind and above them, every face free.
// Regression (filmed, the same day): five of five kinds stood in one line, a thumb high at the foot of an empty cage; and under A Cell for Two they still did.
describe.skipIf(WRITES)("a full cage", () => {
  /** Between the bars of a desk's cage, and as high as it grows; things of different sizes. */
  const ROOM = 190, HIGH = 330, TALL = [70, 210, 90, 150, 180, 120, 200, 100], tall = (uid: number): number => TALL[uid - 1]!;
  type Laid = ReturnType<typeof cagedLines>;
  const top = (x: Laid[number]): number => (1 + x.up) * tall(x.uid) * x.fit;

  it.each([5, 8])("has the small ones of %i in front, and each line's faces over the heads of the one before it", (n) => {
    const roster = Array.from({ length: n }, (_, k) => k + 1), laid = cagedLines({ roster, stands: new Map(roster.map((uid) => [uid, "cage" as const])) }, ROOM, tall, () => undefined, tall, HIGH), lines = Math.max(...laid.map((x) => x.line)) + 1;
    expect(lines).toBeGreaterThan(1);
    for (let k = 1; k < lines; k++) {
      const [before, here] = [laid.filter((x) => x.line === k - 1), laid.filter((x) => x.line === k)];
      expect(Math.max(...before.map((x) => tall(x.uid)))).toBeLessThanOrEqual(Math.min(...here.map((x) => tall(x.uid))));
      // The face of the tallest there is in the upper third of it.
      const biggest = here.reduce((a, b) => (top(a) > top(b) ? a : b));
      expect(top(biggest) - tall(biggest.uid) * biggest.fit * 0.34).toBeGreaterThan(Math.max(...before.map(top)) - 1);
    }
    // Those at the back are drawn first.
    expect(laid.map((x) => x.line)).toEqual(laid.map((x) => x.line).toSorted((a, b) => b - a));
  });

  // Regression (a reader of pictures, 2026-12-27): the last door at the chains shut on a cage in which nobody found the Doorman.
  it("has the Doorman of the chains in front of the two he let in, larger than either, both their faces at his sides", () => {
    // He is the widest and the tallest there; the cage has him at least, with nobody else in it, as large.
    const sizes: Readonly<Record<number, number>> = { 1: 330, 2: 240, 3: 240 }, of = (uid: number): number => sizes[uid]!, wide = (uid: number): number => (uid === 1 ? 1.2 : 0.6) * of(uid);
    const cage = (roster: readonly number[]) => cagedLines({ roster, stands: new Map(roster.map((uid) => [uid, "cage" as const])), leads: 1 }, ROOM, wide, () => undefined, of, HIGH), high = (x: Laid[number]): number => of(x.uid) * x.fit;
    const all = cage([2, 1, 3]), him = all.at(-1)!, two = all.slice(0, -1);
    expect([him.uid, him.line, him.up]).toEqual([1, 0, 0]);
    expect(high(him)).toBe(high(cage([1])[0]!));
    for (const x of two) {
      expect(x.line).toBeGreaterThan(0);
      expect(high(x)).toBeLessThan(0.75 * high(him));
      // The face, the upper sixth of it, is past his shoulders and under the frame.
      expect(Math.abs(x.x - him.x)).toBeGreaterThan(0.2 * high(him));
      expect((1 + x.up) * high(x)).toBeLessThan(high(him));
    }
    expect(Math.sign(two[0]!.x - him.x)).toBe(-Math.sign(two[1]!.x - him.x));
  });

  it.each([5, 8])("has %i stand two by two under A Cell for Two, a pair side by side, larger than in one line and nobody's face behind a head", (n) => {
    const roster = Array.from({ length: n }, (_, k) => k + 1), wide = (uid: number): number => 0.62 * tall(uid), pairs = Array.from({ length: Math.ceil(n / 2) }, (_, k) => (2 * k + 1 < n ? { of: [2 * k + 1, 2 * k + 2] } : { of: [n], over: true as const }));
    const two = cagedLines({ roster, stands: new Map(roster.map((uid) => [uid, "cage" as const])), pairs }, ROOM, wide, () => undefined, tall, HIGH), high = (x: (typeof two)[number]): number => tall(x.uid) * x.fit;
    const abreast = Math.min(1, ROOM / roster.reduce((sum, uid) => sum + 0.65 * wide(uid), 0));
    expect(two.map((x) => x.uid).toSorted((a, b) => a - b)).toEqual(roster);
    for (const x of two) {
      expect(x.fit, `${x.uid}`).toBeGreaterThan(1.2 * abreast);
      expect(Math.abs(x.x - ROOM / 2) + (wide(x.uid) * x.fit) / 2, `${x.uid} between the bars`).toBeLessThanOrEqual(ROOM / 2 + 0.5);
      expect((1 + x.up) * high(x), `${x.uid} under the frame`).toBeLessThanOrEqual(HIGH + 0.5);
      for (const f of two) if (f.line < x.line && Math.abs(f.x - x.x) < 0.25 * (wide(f.uid) * f.fit + wide(x.uid) * x.fit)) expect((x.up + 0.66) * high(x), `${x.uid}'s face over ${f.uid}`).toBeGreaterThan((1 + f.up) * high(f));
    }
    for (const { of } of pairs.filter((p) => p.of.length === 2)) {
      const [a, b] = of.map((uid) => two.find((x) => x.uid === uid)!) as [(typeof two)[number], (typeof two)[number]];
      expect([a.line, two.filter((x) => x.line === a.line && (x.x - a.x) * (x.x - b.x) < 0)]).toEqual([b.line, []]);
    }
  });

  // Regression (played, 2026-12-28): in LAST TO LEAVE THE CAGE whoever ran in stood before the one that stays, and behind a house it was gone from sight.
  it.each([2, 3, 5, 8])("has the one that stays in it in front of the others, of %i", (n) => {
    const roster = Array.from({ length: n }, (_, k) => k + 1), front = 1, wide = (uid: number): number => (uid === 2 ? 1.6 : 0.62) * tall(uid);
    const laid = cagedLines({ roster, stands: new Map(roster.map((uid) => [uid, "cage" as const])), front }, ROOM, wide, () => undefined, tall, HIGH), it = laid.at(-1)!;
    expect(laid.map((x) => x.uid).toSorted((a, b) => a - b)).toEqual(roster);
    expect([it.uid, laid.filter((x) => x.line <= it.line).length]).toEqual([front, 1]);
    for (const x of laid) expect(Math.abs(x.x - ROOM / 2) + (wide(x.uid) * x.fit) / 2, `${x.uid} between the bars`).toBeLessThanOrEqual(ROOM / 2 + 0.5);
  });
});

// The last of all: once he has had a body out of a file he is not drawn in code again.
describe.skipIf(WRITES)("the bodies out of files", () => {
  // Not those who stand in their photographs: nobody sees them in their file.
  const IDS = (Object.keys(FOES) as FoeId[]).filter((id) => shotsOf(id, 0) === null), DIR = join(import.meta.dirname, "../skin/figures/foes");
  afterEach(() => { IDS.forEach((id) => foeIs(id, null)); bodyIs(null); });

  /** A body's joints as its file has them and what it says of itself, with a shape on them that is not looked at: its own is packed, and its pictures nothing here can read. */
  function bonesOf(id: FoeId): Figure {
    const { gltf } = open(readFileSync(join(DIR, `${id}.glb`)));
    type Node = { name?: string; children?: number[]; translation?: [number, number, number]; rotation?: [number, number, number, number]; extras?: { joint?: string } };
    const nodes = (gltf.nodes ?? []) as Node[], says = gltf.scenes![0] as { nodes: number[]; extras: Record<string, unknown> }, all: THREE.Bone[] = [];
    const made = nodes.map((n) => {
      const joint = n.extras?.joint, o = joint === undefined ? new THREE.Group() : new THREE.Bone();
      o.name = joint ?? n.name ?? "";
      if (n.translation) o.position.fromArray(n.translation);
      if (n.rotation) o.quaternion.fromArray(n.rotation);
      Object.assign(o.userData, n.extras ?? {});
      if (o instanceof THREE.Bone) all.push(o);
      return o;
    });
    nodes.forEach((n, i) => n.children?.forEach((c) => made[i]!.add(made[c]!)));
    const scene = new THREE.Group();
    for (const i of says.nodes) scene.add(made[i]!);
    Object.assign(scene.userData, says.extras);
    scene.updateMatrixWorld(true);
    const shape = new THREE.BoxGeometry(0.4, 1.8, 0.3, 3, 3, 3).translate(0, 0.9, 0), n = shape.getAttribute("position").count;
    shape.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(new Array(n * 4).fill(0), 4));
    shape.setAttribute("skinWeight", new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [1, 0, 0, 0]).flat(), 4));
    const mesh = new THREE.SkinnedMesh(shape, new THREE.MeshStandardMaterial());
    mesh.name = "figure";
    scene.add(mesh);
    mesh.bind(new THREE.Skeleton(all), new THREE.Matrix4());
    return readFigure(scene, []);
  }
  /** What only one of them does: its rule's stances and acts, and what readies its blows. */
  const OWN: Readonly<Partial<Record<FoeId, { readonly so: readonly Stance[]; readonly goes: readonly string[] }>>> = {
    scp_096: { so: ["sobs", "seen", "huddles"], goes: [] },
    director: { so: ["orders", "braced_2", "switches", "tooth_6", "penned"], goes: [COMMANDS, COMMANDS_ALL, "winds", "harder"] },
    a2_scp_106: { so: ["in_wall", "braced_2", "braced_3", "penned"], goes: ["comesUp", "caught", "sinks", "winds"] },
    a3_gate_one: { so: ["bows", "flaps", "winds", "key_7", "penned"], goes: [SLAMS, SEAMS] },
    a3_scp_035: { so: ["braced_2", "braced_3", "sheds", "fell", "penned"], goes: [] },
  };

  // Regression (2026-12-24): the ring on the Breacher's ram said nothing of how it swings, so the first frame that swung it had numbers that are none
  // in one bone, and all of him was gone from the fight.
  it("have every bone in its place at every moment of all they do, and their feet on the floor", () => {
    const wrong = new Set<string>();
    for (const id of IDS) {
      foeIs(id, { figure: bonesOf(id), wears: worn });
      // The Doorman has the Porter's key.
      const key = dressedAs(id === "a3_gate_one" ? PORTER : `enemy/beast_${id}`, 1);
      const standsIn = (as: string) => { const f = makeCast(as), bones: THREE.Object3D[] = []; f.root.traverse((o) => { if (o instanceof THREE.Bone) bones.push(o); }); return { step: lives(f), bones, shoes: ["shoe-1", "shoe1"].map((n) => bones.find((b) => b.name === n)!) }; }, his = standsIn(key);
      const plays = (as: string, what: string, tell: (t: number) => readonly [attack?: number, hit?: number, act?: Act | null, told?: Told | null]): void => {
        const { step, bones, shoes } = as === key ? his : standsIn(as);
        if (bones.length <= BONES.length) return void wrong.add(`${id}, ${what}: he is not in his body`);
        for (const k of [0, 1, 2, 4, 8, 15, 22, 30, 38, 45, 52, 60]) {
          step(1 + k / 60, ...tell(k / 60));
          for (const bone of bones) if (!Number.isFinite([...bone.position.toArray(), ...bone.quaternion.toArray()].reduce((a, b) => a + b))) wrong.add(`${id}, ${what}: ${bone.name} is nowhere`);
          if (Math.min(...shoes.map((b) => b.position.y)) < 0.03) wrong.add(`${id}, ${what}: an ankle in the floor`);
        }
      };
      plays(key, "stands", () => []);
      plays(key, "strikes", (t) => [Math.sin(t * 7)]);
      plays(key, "is struck", (t) => [0, 1 - t, null, isStruck(t * 300)]);
      for (const so of ["braced", "shut", "shoves", "sleeps", "holds", ...(OWN[id]?.so ?? [])] as const) plays(stanced(key, so), so, () => []);
      for (const name of [FLEES, BURSTS]) plays(key, name, (t) => [0, 0, acts(name, 1, t), walks(t * 1000)]);
      for (const name of ["follows", "rolls", "rams", "shutsDoor", "walksOut", "answers", "runsOff", ...(OWN[id]?.goes ?? [])]) plays(key, name, (t) => [0, 0, acts(name, 1, t, foeActOf(name)!.aim === "none" ? null : -2)]);
    }
    expect([...wrong]).toEqual([]);
  });

  /** The act that has each of his motions. */
  const HIS: Partial<Record<MotionName, string>> = { falls: FALLS, sits: SITS_THERE, thumb: THUMB, rears: REARS, chase: "act:chase", dozes: DOZES, leans: WON.won_leans, over_there: WON.won_there, wipes: WON.won_wipes, so_tall: WON.won_tall, counts: WON.won_3 };
  const nameOf = (motion: MotionName): string => HIS[motion] ?? `beast_${cardKey(Object.keys(ACTS).find((key) => ACTS[key]!.motion === motion)!)}`;

  type P = readonly [number, number, number];
  /** A body as the workshop's files have one, of his build: its joints by name, and boxes on them for its head and its belly. */
  function body(): Figure {
    const stands: Record<string, readonly [at: P, tip: P]> = { body: [[0, 0.84, 0], [0, 0.8, 0]], crown: [[0, 1.66, 0.06], [0, 0.8, 0]] };
    for (const [side, s] of [["-1", -1], ["1", 1]] as const) Object.assign(stands, {
      [`sleeve${side}`]: [[s * 0.58, 1.58, 0], [s * 0.16, -0.46, 0.04]], [`fore${side}`]: [[s * 0.74, 1.12, 0.04], [s * 0.02, -0.46, 0.12]], [`fist${side}`]: [[s * 0.76, 0.66, 0.16], [0, -0.26, 0.04]],
      [`leg${side}`]: [[s * 0.33, 0.82, 0], [s * 0.03, -0.3, 0.05]], [`shin${side}`]: [[s * 0.36, 0.52, 0.05], [s * 0.01, -0.3, -0.05]], [`shoe${side}`]: [[s * 0.37, 0.22, 0], [0, -0.14, 0.4]],
      [`face-eye${side}`]: [[s * 0.12, 2.1, 0.33], [0, 0, 0.1]], [`face-lid${side}`]: [[s * 0.12, 2.1, 0.33], [0, 0, 0.1]],
    });
    const scene = new THREE.Group(), all: THREE.Bone[] = [];
    for (const [name, [at, tip]] of Object.entries(stands)) {
      const bone = Object.assign(new THREE.Bone(), { name });
      bone.position.set(...at);
      Object.assign(bone.userData, { joint: name, tip: [...tip] });
      scene.add(bone);
      all.push(bone);
    }
    scene.userData["figure"] = { tall: 2.5 };
    scene.updateMatrixWorld(true);
    // Its head, its belly, something down to the floor, and its paws.
    for (const [name, [w, h, d], [x, y, z], on] of [["head", [0.8, 0.84, 0.8], [0, 2.08, 0.1], "crown"], ["trunk", [1.4, 1.1, 1.1], [0, 1.2, 0], "body"], ["foot", [0.3, 0.2, 0.6], [0.37, 0.1, 0.1], "shoe1"], ["paw-1", [0.16, 0.3, 0.2], [-0.76, 0.51, 0.18], "fist-1"], ["paw1", [0.16, 0.3, 0.2], [0.76, 0.51, 0.18], "fist1"]] as const) {
      const shape = new THREE.BoxGeometry(w, h, d, 6, 6, 6).translate(x, y, z), n = shape.getAttribute("position").count, index = all.findIndex((b) => b.name === on);
      shape.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(Array.from({ length: n }, () => [Math.max(0, index), 0, 0, 0]).flat(), 4));
      shape.setAttribute("skinWeight", new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [1, 0, 0, 0]).flat(), 4));
      const mesh = new THREE.SkinnedMesh(shape, new THREE.MeshStandardMaterial());
      mesh.name = name;
      scene.add(mesh);
      mesh.bind(new THREE.Skeleton(all), new THREE.Matrix4());
    }
    return readFigure(scene, []);
  }

  // Regression (2026-12-29): on a slow line his still stood on the stage first, and the first card whose picture was taken after that had him going on from it: at rest on SURPRISE!, for the whole visit.
  it("has him go on from his still on the stage alone, and not where a picture is taken of him once", () => {
    const goesOn: boolean[] = [];
    bodyComing(null);
    makeCast("hero", true);
    bodyIs(body(), (file, after, once) => (goesOn.push(after), makeOne(file, after, once)));
    makeCast("hero", true, true);
    makeCast("hero", true);
    expect(goesOn).toEqual([false, true]);
  });

  it("carry him through every motion he has: no joint lost, no sole in the floor, no hand further off than his arm is long, one mouth", () => {
    let one: One | null = null;
    bodyIs(body(), (file, after) => (one = makeOne(file, after)));
    const hero = makeCast("hero", true), { body: it_, pose: stands, shows } = one! as One, long = it_.measure.arm.reduce((a, b) => a + b, 0), palm = new THREE.Vector3(), wrong = new Set<string>();
    for (const motion of Object.keys(MOTIONS) as MotionName[]) for (let k = 0; k <= 40; k += 2) {
      hero.animate(1 + k / 60, 0, 0, { ...acts(nameOf(motion), 1, k / 40, 1.6), blows: { landed: 0, of: 0, next: 0 } });
      for (const bone of HIS_BONES) {
        const at = it_.at(bone);
        if (!Number.isFinite(at.x + at.y + at.z)) wrong.add(`${motion}: ${bone} is nowhere`);
        if (bone.startsWith("shoe") && at.y <= it_.measure.ankle * 0.8) wrong.add(`${motion}: ${bone} in the floor`);
      }
      for (const i of [0, 1] as const) if (it_.palm(i, palm).distanceTo(it_.at(i === 0 ? "sleeve-1" : "sleeve1")) >= 1.35 * long) wrong.add(`${motion}: hand ${i} is off`);
      if (Math.abs(MOUTHS.reduce((sum, mouth) => sum + shows()[mouth], 0) - 1) > 1e-5) wrong.add(`${motion}: his mouth`);
      if (stands.spot.squash >= 0.2) wrong.add(`${motion}: squashed`);
    }
    expect([...wrong]).toEqual([]);
  });
});
