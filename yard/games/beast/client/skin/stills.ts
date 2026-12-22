import * as THREE from "three";
import { askFor } from "../../../../packages/shell/src/art/coming.ts";
import { unavailable } from "../../../../packages/shell/src/cinema/available.ts";
import { light } from "../../../../packages/shell/src/cinema/scene.tsx";
import type { Still, Stills } from "../../../../packages/shell/src/cinema/use-still.ts";
import type { Act } from "../../../../packages/shell/src/stage/director.ts";
import { actNamed, keyOf } from "./acts.ts";
import { makeCast } from "./cast.ts";
import { ROOM, type Room } from "./hero.ts";
import { Piece, gloss, ink, navy, steel, white } from "./kit.ts";
import { MOTIONS } from "./motions.ts";
import { GROUNDS, HIGH, TAU, WIDE, darken, drawMarks, type Pen } from "./paint.ts";
import { shotOf, type Put, type Shot } from "./shots.ts";

// Each card's picture: a still of his act for it (shots.ts), drawn by the game itself the first time the card is shown.
// One is drawn at a time, a piece of the work in each idle moment, on a canvas of its own, and kept for the page's life.
// Where the page draws no 3D nothing is drawn and the card keeps its sign.

/** How long the canvas is kept after the last picture that was waited for (ms): a reward's cards come soon after a hand's. */
const KEPT_MS = 20_000;
const { sin, cos } = Math;

// ---- what is in it ---------------------------------------------------------------------------------------------------------

/** The cage as a figure one unit tall: its front bars apart from its back ones, so that what is in it stands between. */
function makeCage(material: THREE.Material): THREE.Group {
  const cage = new Piece();
  const wide = 92, high = 100, deep = 26;
  for (const z of [-deep, deep]) {
    for (let k = 0; k < 5; k++) cage.shape(steel, new THREE.CylinderGeometry(3.4, 3.4, high, 14), (k / 4 - .5) * (wide - 6), 0, z);
    for (const side of [-1, 1]) cage.box(navy, 0, side * (high / 2 - 4), z, wide + 6, 9, 9);
  }
  for (const side of [-1, 1]) for (const up of [-1, 1]) cage.box(navy, side * (wide / 2), up * (high / 2 - 4), 0, 9, 9, deep * 2);
  cage.finish(material);
  cage.scale.setScalar(.01);
  const root = new THREE.Group();
  root.add(cage);
  return root;
}

type Studio = {
  readonly renderer: THREE.WebGLRenderer;
  /** Where he is drawn, read back without a wait (`taken`). */
  readonly plate: THREE.WebGLRenderTarget;
  readonly scene: THREE.Scene;
  readonly camera: THREE.OrthographicCamera;
  readonly him: ReturnType<typeof makeCast>;
  /** The thing he does it to, stood once in `crowd` for each that is in the picture; its eyelids, and its mouth as it cries out. */
  readonly thing: ReturnType<typeof makeCast>;
  readonly lids: THREE.Object3D;
  readonly gasp: THREE.Object3D;
  readonly crowd: THREE.Group;
  readonly cage: THREE.Group;
  /** The picture as it is put together, the line round them, and they. */
  readonly pen: Pen;
  readonly edge: Pen;
  readonly them: Pen;
};

/** A sheet kept in memory and not on the graphics card, so that nothing drawn on it has to be waited for. */
const sheet = (): Pen => { const canvas = document.createElement("canvas"); canvas.width = WIDE; canvas.height = HIGH; return canvas.getContext("2d", { willReadFrequently: true })!; };

/** Where the thing stands for his act, in his heights from his place, and a room with nothing else in his way. */
const AIM = { across: .8, up: 0, tall: .6 };
const CLEAR: Room = { ...ROOM, cage: [-3, -2] };

/** Stands him and what is with him as the picture wants them; which way he faces in it. */
function pose(set: Studio, card: string, shot: Shot): 1 | -1 {
  const { him, thing, cage, camera, crowd } = set;
  const name = `beast_${card}`, row = actNamed(name)!, stand = row.stand ?? MOTIONS[row.motion].stand;
  const face = stand === "behind" || stand === "end" || stand === "door" || (row.motion === "selfie" && stand !== "cage") ? -1 : 1;
  const room = stand === "cage" || stand === "door" ? ROOM : CLEAR;
  // From the start in small steps: what he throws leaves his hand on its way.
  const act = (at: number): Act => ({ name, began: 0, at, to: AIM, blows: { landed: 0, of: 0, next: 0 } });
  him.root.rotation.y = 0;
  him.animate(0, 0, 0, null, room);
  for (let at = 0; at < shot.at; at += .02) him.animate(at, 0, 0, act(at), room);
  him.animate(1, 0, 0, act(shot.at), room);
  // What flies is drawn on the picture by hand (paint.ts), where it hides nobody's face.
  for (const one of him.root.children) if (one instanceof THREE.Mesh) one.visible = false;
  him.root.rotation.y = -face * shot.turn;
  him.root.updateMatrixWorld(true);
  const head = him.root.getObjectByName("head")!.getWorldPosition(new THREE.Vector3());
  const high = shot.view, wide = (high * WIDE) / HIGH, side = (across: number): number => (face > 0 ? across : 1 - across);
  const left = head.x - side(shot.face[0]) * wide, top = head.y + shot.face[1] * high;
  Object.assign(camera, { left: 0, right: wide, top: 0, bottom: -high });
  camera.position.set(left, top, 12);
  camera.updateProjectionMatrix();
  const put = (it: THREE.Object3D, [across, down, tall]: Put, z: number): void => {
    it.position.set(left + side(across) * wide, top - down * high, z);
    it.scale.setScalar(tall * high);
  };
  cage.visible = shot.cage !== null;
  if (shot.cage !== null) put(cage, shot.cage, head.z - .1);
  const scared = shot.kind === "scare", asleep = shot.kind === "calm";
  thing.animate(scared ? .12 : 1.2, scared ? 1 : 0, 0);
  set.lids.visible = asleep;
  set.gasp.visible = !asleep && shot.kind !== "block";
  crowd.clear();
  shot.things.forEach((at, k) => {
    const one = thing.root.clone();
    put(one, at, shot.cage !== null ? head.z - .1 - .02 * k : head.z + (shot.before ? .9 : -.9 - .1 * k));
    one.rotation.z = face * (scared ? .3 - .22 * k : asleep ? -.35 : k * .1);
    crowd.add(one);
  });
  return face;
}

/**
 * Puts what was drawn on the plate on a sheet. It is asked for and comes some frames later: a canvas copied at once waits
 * for all the graphics card has to do, the fight's own frames too (seconds, where the card is a program). The plate's
 * rows run upward, and its colours have their share of the edge's clear in them.
 */
async function taken(set: Studio): Promise<void> {
  const { renderer, plate, them } = set, from = new Uint8Array(WIDE * HIGH * 4);
  await renderer.readRenderTargetPixelsAsync(plate, 0, 0, WIDE, HIGH, from);
  const image = them.createImageData(WIDE, HIGH), to = image.data, row = WIDE * 4;
  for (let y = 0; y < HIGH; y++) to.set(from.subarray((HIGH - 1 - y) * row, (HIGH - y) * row), y * row);
  for (let at = 3; at < to.length; at += 4) {
    const share = to[at]!;
    if (share === 0 || share === 255) continue;
    const whole = (255 / share) ** (1 / 2.2);
    for (let k = at - 3; k < at; k++) to[k] = to[k]! * whole;
  }
  them.putImageData(image, 0, 0);
}

/** Puts the picture together: the ground, a line round everything on it, everything on it, and what is before it. */
function compose(set: Studio, shot: Shot, face: 1 | -1): void {
  const { pen, edge } = set, from = set.them.canvas, ground = GROUNDS[shot.kind];
  const x = (across: number): number => (face > 0 ? across : 1 - across) * WIDE;
  edge.globalCompositeOperation = "source-over";
  edge.clearRect(0, 0, WIDE, HIGH);
  for (let k = 0; k < 16; k++) edge.drawImage(from, cos((k / 16) * TAU) * 5, sin((k / 16) * TAU) * 5, WIDE, HIGH);
  edge.globalCompositeOperation = "source-in";
  edge.fillStyle = ground.edge;
  edge.fillRect(0, 0, WIDE, HIGH);
  const first = shot.things[0] ?? [.8, .5];
  ground.behind(pen, shot, x(shot.face[0]), [x(first[0]), first[1] * HIGH]);
  drawMarks(pen, shot.marks, true, face);
  pen.drawImage(edge.canvas, 0, 0);
  pen.drawImage(from, 0, 0, WIDE, HIGH);
  if (shot.dark) darken(pen, x(shot.face[0]), shot.face[1] * HIGH);
  ground.before?.(pen);
  drawMarks(pen, shot.marks, false, face);
}

/** An idle moment, or after a while any. */
const idle = (): Promise<void> => new Promise((then) => {
  if (typeof requestIdleCallback === "function") requestIdleCallback(() => then(), { timeout: 1500 });
  else setTimeout(then, 40);
});

/** What each piece of the work took (ms), for a page that measures it. */
export const spent: { readonly what: string; readonly at: number; readonly ms: number }[] = [];
function timed<T>(what: string, work: () => T): T {
  const began = performance.now(), made = work();
  spent.push({ what, at: began, ms: performance.now() - began });
  return made;
}

async function open(): Promise<Studio> {
  await idle();
  const renderer = timed("canvas", () => {
    const made = new THREE.WebGLRenderer({ alpha: true });
    made.setClearColor(0x000000, 0);
    made.setSize(1, 1, false);
    return made;
  });
  await idle();
  const him = timed("him", () => makeCast("hero", true));
  await idle();
  const thing = timed("thing", () => makeCast("enemy/hall_moth"));
  await idle();
  const set = timed("set", () => {
    const scene = new THREE.Scene(), crowd = new THREE.Group(), { material } = gloss(), cage = makeCage(material);
    light(scene, { rim: 0xbdfff6, key: 0xfff0e4 });
    // On the moth's own face (cast.ts `hall_moth`): its eyes stand at 10, 13, 19 and are never shut in a fight.
    const body = thing.root.children[0]!.children[0]!, lids = new Piece(), gasp = new Piece();
    for (const side of [-1, 1]) { lids.ball(white, side * 10, 13, 20, 9.4, 10.4, 10.5); lids.cord(ink, 1.5, [side * 10 - 7, 12, 27], [side * 10, 7.5, 30], [side * 10 + 7, 12, 27]); }
    gasp.ball(ink, 0, -1.5, 21, 6.4, 8, 3.4);
    gasp.ball(0xb64c80, 0, -5, 23.4, 3.8, 3, 1.4);
    for (const one of [lids, gasp]) { one.finish(material); body.add(one); }
    scene.add(him.root, crowd, cage);
    const plate = new THREE.WebGLRenderTarget(WIDE, HIGH, { samples: 4, colorSpace: THREE.SRGBColorSpace });
    // Set before the shaders are made: they are made for where they draw.
    renderer.setRenderTarget(plate);
    return { renderer, plate, scene, him, thing, lids, gasp, crowd, cage, camera: new THREE.OrthographicCamera(0, 1, 0, -1, .01, 60), pen: sheet(), edge: sheet(), them: sheet() };
  });
  await renderer.compileAsync(set.scene, set.camera);
  return set;
}

async function draw(set: Studio, card: string, shot: Shot): Promise<string> {
  await idle();
  const face = timed("pose", () => pose(set, card, shot));
  await idle();
  // Set again for each: reading it back leaves the renderer on the plate's finished side, where nothing drawn is kept.
  timed("render", () => { set.renderer.setRenderTarget(set.plate); set.renderer.render(set.scene, set.camera); });
  await taken(set);
  if (set.renderer.getContext().isContextLost()) throw new Error("the browser took the canvas back");
  await idle();
  timed("compose", () => compose(set, shot, face));
  const blob = await new Promise<Blob | null>((then) => set.pen.canvas.toBlob(then, "image/webp", .92));
  if (blob === null) throw new Error("the canvas gave no picture");
  return URL.createObjectURL(blob);
}

/** What a card's picture is called in the game's art table (art.tsx `picture`). */
const NAMED = "act/";
export const pictureOf = (card: string): string => NAMED + keyOf(card);
/** The address of a drawn picture by that name; null where the name is no card's or it is not drawn. */
export function drawnPicture(name: string): string | null {
  const still = name.startsWith(NAMED) ? shots.of(name.slice(NAMED.length)) : "none";
  return typeof still === "string" ? null : still.url;
}

/** Draws each card's picture as it is asked for, by its key in the pool, as `shotOf` says it is taken. */
export function makePictures(shotOf: (card: string) => Shot): Stills {
  const drawn = new Map<string, Still>();
  const waiting = new Map<string, { readonly tells: Set<() => void>; readonly over: () => void }>();
  let set: Studio | null = null, busy = false, closing: ReturnType<typeof setTimeout> | undefined;

  async function work(): Promise<void> {
    busy = true;
    clearTimeout(closing);
    for (let card = waiting.keys().next().value; card !== undefined; card = waiting.keys().next().value) {
      let still: Still = "none";
      try {
        // A canvas the browser took back draws nothing: a new one.
        if (set?.renderer.getContext().isContextLost() === true) set = null;
        set ??= await open();
        still = { url: await draw(set, card, shotOf(card)) };
      } catch (error) {
        console.warn("A card's picture was not drawn", card, error);
      }
      drawn.set(card, still);
      const { tells, over } = waiting.get(card)!;
      waiting.delete(card);
      over();
      for (const tell of tells) tell();
    }
    busy = false;
    closing = setTimeout(() => { set?.renderer.dispose(); set?.renderer.forceContextLoss(); set = null; }, KEPT_MS);
  }

  return {
    of: (card) => (unavailable() ? "none" : (drawn.get(card) ?? "waiting")),
    ask(card, told) {
      if (unavailable() || drawn.has(card)) return () => {};
      let row = waiting.get(card);
      if (row === undefined) waiting.set(card, (row = { tells: new Set(), over: askFor(`act/${card}`) }));
      const { tells } = row;
      tells.add(told);
      if (!busy) void work();
      return () => void tells.delete(told);
    },
  };
}
/** The cards' pictures on this page. */
export const shots = makePictures(shotOf);
