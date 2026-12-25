import * as THREE from "three";
import { unavailable } from "../../../../packages/shell/src/cinema/available.ts";
import { light } from "../../../../packages/shell/src/cinema/scene.tsx";
import { cagedStance } from "../caged-how.ts";
import { type Figure, makeCast } from "./cast.ts";
import { ease, trip } from "./foe-pose.ts";
import { gloss, shut } from "./kit.ts";
import { idleMoment } from "./queue.ts";
import { buildTrophy } from "./trophies.ts";

// An SCP in a locker as the bars shut round it (../storeroom.tsx), out of its own body: the half second is drawn ahead,
// picture by picture in the page's idle moments, so nothing is built or linked in the moment itself. What it does is
// ../caged-how.ts's; one that is of the cast too does it as it does in a fight.

/** So many pictures, so many ms apart, from the moment its lock goes red. */
const MANY = 16, EVERY = 33, ACROSS = 4;
/** How much more room than the thing itself a picture has, for what it does. */
export const CAGED_ROOM = 1.34;
/** The most pixels a picture's side has. */
const SIDE_MOST = 640;

/** Those that are met in a fight as well, by their trophy: what of the cast it is, and how that takes it, `t` ms after the lock went red. */
const OF_THE_CAST: Readonly<Record<string, { readonly key: string; readonly turn: number; readonly takes: (it: Figure, t: number) => void }>> = {
  // SCP-4384 does not move, but the clank goes out through its feathers in rings, as every noise does; and it turns its head to whoever did that.
  feedback_loop: {
    key: "enemy/beast_a2_hawk", turn: -0.45,
    takes: (it, t) => {
      if (t === 0) it.becomes?.("enemy/beast_a2_hawk");
      it.lens?.(ease(t, 250, 350));
      it.animate(2 + t / 1000, 0, 0.8 * trip(t, 185, 215, 230, 420), null, null);
    },
  },
};

/** Its pictures, in rows on one canvas; `drawn`: how many are there so far. */
export type Strip = { readonly on: HTMLCanvasElement; readonly side: number; drawn: number };

const nameOf = (relic: string): string => relic.replace(/^beast_/, "");

/** Its body with its foot where it stands, and what sets it as it is `t` ms on. */
function stands(relic: string, material: THREE.Material): { readonly root: THREE.Group; readonly at: (t: number) => void } | null {
  const own = OF_THE_CAST[nameOf(relic)], root = new THREE.Group();
  if (own !== undefined) {
    const it = makeCast(own.key);
    root.rotation.y = own.turn;
    root.add(it.root);
    // It has stood there for a while: what grows into its place has grown.
    for (let t = -1600; t < 0; t += 100) own.takes(it, t);
    return { root, at: (t) => own.takes(it, t) };
  }
  const it = buildTrophy(relic, material);
  if (it === null) return null;
  const box = new THREE.Box3().setFromObject(it, true), tall = box.max.y - box.min.y, foot = new THREE.Vector3((box.min.x + box.max.x) / 2, box.min.y, (box.min.z + box.max.z) / 2);
  const inner = new THREE.Group();
  inner.add(it);
  inner.position.copy(foot).negate();
  const turns = new THREE.Group();
  turns.add(inner);
  root.add(turns);
  turns.position.copy(foot);
  return {
    root,
    at: (t) => {
      const s = cagedStance(relic, t);
      turns.position.y = foot.y + s.up * tall;
      turns.rotation.set(-s.nod, s.yaw, s.roll, "ZYX");
      turns.scale.set(s.near * s.wide, s.near * s.high, s.near * s.wide);
    },
  };
}

/** Draws the strips of the SCPs a page stands in its lockers, one after another, and lets go of them with the page. */
function makeCaged() {
  const strips = new Map<string, Strip>(), wanted = new Map<string, Set<() => void>>();
  let busy = false;

  async function draw(relic: string, side: number): Promise<void> {
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    try {
      renderer.debug.checkShaderErrors = false;
      renderer.setClearColor(0x000000, 0);
      renderer.setSize(side, side, false);
      const scene = new THREE.Scene(), it = stands(relic, gloss().material);
      if (it === null) return;
      light(scene, { rim: 0x84ffff, key: 0xffdcc8 });
      scene.add(it.root);
      it.at(0);
      it.root.updateMatrixWorld(true);
      // As the picture of it that stands in the locker is taken (trophies.ts `shoot`), with room round it.
      const box = new THREE.Box3().setFromObject(it.root, true), middle = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
      const half = Math.max(size.x, size.y) * 0.51 * CAGED_ROOM;
      const camera = new THREE.OrthographicCamera(-half, half, half, -half, 0.01, 1000);
      camera.position.set(middle.x, middle.y, box.max.z + size.z + 50);
      const on = document.createElement("canvas");
      on.width = side * ACROSS;
      on.height = side * Math.ceil(MANY / ACROSS);
      const pen = on.getContext("2d");
      if (pen === null) return;
      const strip: Strip = { on, side, drawn: 0 };
      for (let k = 0; k < MANY; k++) {
        await idleMoment(120);
        if (!wanted.has(relic)) return;
        it.at(k * EVERY);
        renderer.render(scene, camera);
        // In the same task it was drawn in: after it the browser clears what is on the canvas.
        pen.drawImage(renderer.domElement, (k % ACROSS) * side, Math.floor(k / ACROSS) * side);
        strip.drawn = k + 1;
        if (k > 0) continue;
        strips.set(relic, strip);
        for (const tell of wanted.get(relic)!) tell();
      }
      it.root.traverse((node) => { if (node instanceof THREE.Mesh) (node.geometry as THREE.BufferGeometry).dispose(); });
    } finally {
      shut(renderer);
    }
  }
  const sides = new Map<string, number>();
  async function work(): Promise<void> {
    if (busy) return;
    busy = true;
    for (;;) {
      const relic = [...wanted.keys()].find((r) => !strips.has(r) && sides.has(r));
      if (relic === undefined) break;
      const side = sides.get(relic)!;
      sides.delete(relic);
      await draw(relic, side).catch((error: unknown) => console.warn("What an SCP does as it is caged was not drawn", relic, error));
    }
    busy = false;
  }
  return {
    /** Has its half second drawn, for a picture `px` pixels across. `told`: its first picture is there. Gives back how to let go of it. */
    ask(relic: string, px: number, told: () => void): () => void {
      if (unavailable()) return () => {};
      const tells = wanted.get(relic) ?? new Set();
      wanted.set(relic, tells.add(told));
      if (!strips.has(relic)) sides.set(relic, Math.min(SIDE_MOST, Math.ceil(px * CAGED_ROOM)));
      void work();
      return () => {
        tells.delete(told);
        if (tells.size > 0) return;
        wanted.delete(relic);
        const strip = strips.get(relic);
        if (strip !== undefined) strip.on.width = 0;
        strips.delete(relic);
      };
    },
    /** Lays its picture `t` ms after its lock went red on a canvas; false where that is not drawn yet. */
    lay(relic: string, t: number, onto: HTMLCanvasElement): boolean {
      const strip = strips.get(relic), k = Math.max(0, Math.min(MANY - 1, Math.round(t / EVERY)));
      if (strip === undefined || strip.drawn <= k) return false;
      const { side } = strip;
      if (onto.width !== side) onto.width = onto.height = side;
      const pen = onto.getContext("2d");
      if (pen === null) return false;
      pen.clearRect(0, 0, side, side);
      pen.drawImage(strip.on, (k % ACROSS) * side, Math.floor(k / ACROSS) * side, side, side, 0, 0, side, side);
      return true;
    },
    /** Whether its picture in a locker is its body of the cast and no other. */
    isOfTheCast: (relic: string): boolean => nameOf(relic) in OF_THE_CAST,
  };
}
export const caged = makeCaged();
export type Caged = typeof caged;
