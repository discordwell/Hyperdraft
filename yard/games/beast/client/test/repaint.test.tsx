// What is painted once is there again when the browser gives a canvas back empty, as a phone does after another app was in
// front: the walls, the signs, the cells' shadows, the lettering on the things, and a page's lockers and corridors. The
// events are the browser's own, `contextlost` and `contextrestored`, sent to every canvas that is made here, so one that
// is added later is asked too. Regression (filmed 2026-12-23): the lockers went white in the middle of a run, and stayed
// away until the page was drawn anew. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/repaint.test.tsx

import * as THREE from "three";
import { act, createElement } from "react";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import { O5 } from "../../content/her-name.ts";
import { game } from "../../content/index.ts";
import { ROOMS, look } from "../art.tsx";
import { makeCast } from "../skin/cast.ts";
import { Corridor } from "../skin/corridor.tsx";
import { roomNamed } from "../skin/brush.ts";
import { CONTAINMENT } from "../skin/drawn-room.ts";
import { Painted } from "../skin/painted.tsx";
import { makeWorld } from "../skin/world.ts";
import { openDocument } from "./small-dom.ts";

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

function keepsCanvas(el: HTMLCanvasElement & { readonly attributes: { get(name: string): string | undefined } }): HTMLCanvasElement {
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
  const side = (name: string, first: number) => ({ get: () => Number(el.attributes.get(name) ?? first), set: (to: number) => el.setAttribute(name, String(to)) });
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

let page!: ReturnType<typeof openDocument>;
beforeAll(() => {
  page = openDocument();
  const plain = document.createElement.bind(document);
  Object.assign(document, { createElement: (tag: string) => (tag === "canvas" ? keepsCanvas(plain("canvas") as never) : plain(tag)) });
  Object.assign(globalThis, { Path2D: Path });
});
beforeEach(() => {
  made = [];
});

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

describe("a canvas the browser took and gave back empty", () => {
  it("has the whole of a place's wall on it again, its sign and its cells, and the stage takes them over", () => {
    const places = new Set([CONTAINMENT, ...Object.keys(game.content.cases).map((c) => look.backdrop(c as CaseId))]);
    expect(places.size).toBeGreaterThan(2);
    for (const place of places) {
      for (const title of [false, true]) {
        made = [];
        const world = makeWorld(place, title);
        world.animate(1, {}, { sign: "LOW SECURITY" });
        expect(made.length, place).toBeGreaterThan(place === CONTAINMENT || roomNamed(place) !== null ? 0 : 4);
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

  it("hangs up the name a scene says, in an act's hall and in a room of its own, and takes it down with the scene's word", () => {
    for (const place of ["bg/cells/deep_cells", "bg/cells/brass_lift"]) {
      made = [];
      const world = makeWorld(place, false), up = (): boolean => {
        const sign = made.find((m) => m.done.some((x) => x.startsWith(`fillText ${O5}`)));
        let seen = false;
        if (sign !== undefined) world.root.traverse((o) => { if (o instanceof THREE.Mesh && o.visible && (o.material as THREE.MeshBasicMaterial).map?.image === sign.canvas) seen = true; });
        return seen;
      };
      world.animate(1, {}, {});
      const before = up();
      world.animate(2, {}, { sign: O5 });
      const named = up();
      world.animate(3, {}, {});
      expect([before, named, up()], place).toEqual([false, true, false]);
    }
  });

  it("has a thing's lettering and its screen on it again, at the latest as the stage is next drawn, however still", () => {
    let seen = 0;
    for (const key of ["hero", ...new Set(Object.keys(game.content.enemies).map((e) => look.figureArt(e)))]) {
      made = [];
      const figure = makeCast(key);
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

// Regression (reported by a first-time player, 2026-12-23: every fight of the act looked to stand in one place): the rooms
// had their names, and the 3D stage built the hall for every one of them, with DEEP CELLS over its door.
describe("a fight's own room", () => {
  const wallOf = (place: string): string => {
    made = [];
    makeWorld(place, false);
    return made.find(({ canvas }) => canvas.width > 2000)!.done.join("\n");
  };
  /** The wall and what moves before it: two rooms may be one corner of the block, with somebody else's shadow running there. */
  const paintedOf = (place: string): string => { wallOf(place); return made.map(({ done }) => done.join("\n")).join("\n"); };
  it("is a place of its own for every fight told in one, each painted like no other", () => {
    const hall = wallOf(look.backdrop("beast_monitor" as CaseId));
    expect(hall).toContain("DEEP CELLS");
    const cases = Object.keys(ROOMS) as CaseId[];
    expect(cases.filter((c) => roomNamed(look.backdrop(c)) === null)).toEqual([]);
    const walls = new Map(cases.map((c) => [ROOMS[c]!, paintedOf(look.backdrop(c))] as const));
    for (const [room, wall] of walls) expect(wall, room).not.toContain("DEEP CELLS");
    expect(new Set(walls.values()).size).toBe(walls.size);
  });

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
