// Wheels alive, for the Shop on a desk (wheels-stands.tsx): out of her files, in the light of her picture there, in whose
// place she comes once she is here. She breathes, rolls a hand's breadth forward and back, blinks, looks at what the pointer
// is on, and answers with her arm. One that costs the page its smoothness is let go, and her picture stands as before; a
// machine without a graphics chip never asks for her files.

import * as T from 'three';
import { keyed, type Lit } from '../../../../packages/shell/src/cinema/keyed.ts';
import { WHEELS_FRAME, openFile, standWheels, type WheelsPose } from './wheels.ts';

const WHOLE = import.meta.glob<string>('./people/*.glb', { query: '?url', import: 'default', eager: true });
/** The same with pictures half as wide: all that a screen of one pixel to a point shows of her. */
const SMALL = import.meta.glob<string>('./people/*.glb', { query: '?url&small', import: 'default', eager: true });

/** The light of her picture there (render/wheels.ts `LIGHTS.shop`), as the stage's own lamps give it. */
const LIGHT: Lit = {
  key: { color: 0xffebd0, power: 4.6, from: [-4.4, 4.2, 4] },
  edges: [{ color: 0xb9d2ff, power: 7, from: [4, 3.2, -2] }, { color: 0x9cc0ff, power: 3, from: [-4, 2.4, -2.4] }],
  sky: { above: 0xa9bfe8, below: 0x554a50, power: 1.5 },
  room: { walls: 0x2a3242, power: .65, windows: [{ color: 0xffe2bd, power: 5, from: [-8, 4, 6], wide: 6, high: 6 }, { color: 0xaecaff, power: 5, from: [9, 3, -3], wide: 3, high: 8 }] },
  exposure: 1.12, glow: 0, widest: 0,
};

export type Alive = {
  readonly canvas: HTMLCanvasElement;
  /** What she answers from now on. */
  answers(mood: 'glad' | 'worried' | null): void;
  /** Whether the page is as smooth with her as it was before; null until it is known. */
  smooth(): boolean | null;
  end(): void;
};

/** A breath, and once forward and back, s; how far she rolls, m. */
const BREATH = 3.9, GLIDE = 5.3, ROLLS = .035;
/** How long her arm takes to an answer and back, s. */
const ARM = .42;
/** So many frames of the page before her and with her are counted; she stays if the middle one with her takes no longer than this many times the one before. */
const COUNTED = 40, SLOWER = 1.3;
/** She is let go at once after so many frames of so many ms while they are counted: a machine that cannot draw her, whatever it says of itself. */
const STUCK = { frames: 4, ms: 100 } as const;
/** She is drawn at most so often, ms: a frame of the page is left between two of hers on a quick screen. */
const EVERY = 30;

/** What draws without a graphics chip, by the names browsers give it: not every one keeps to `failIfMajorPerformanceCaveat`. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|basic render|software/i;
const drawsBy = (gl: WebGL2RenderingContext): string => String(gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER));

const ease = (v: number): number => { const s = Math.min(1, Math.max(0, v)); return s * s * (3 - 2 * s); };
const middle = (of: readonly number[]): number => [...of].sort((a, b) => a - b)[of.length >> 1]!;
const nextFrame = (): Promise<number> => new Promise((r) => requestAnimationFrame(r));

/** How long the page's frames take now, ms. */
async function pace(): Promise<number> {
  const took: number[] = [];
  for (let last = await nextFrame(); took.length < COUNTED;) { const now = await nextFrame(); took.push(now - last); last = now; }
  return middle(took);
}

/** She, drawn `w` by `h` px, ready to be laid over her picture; null where she cannot be drawn well, or `gone`. */
export async function wheelsAlive({ w, h }: { readonly w: number; readonly h: number }, gone: AbortSignal): Promise<Alive | null> {
  const canvas = document.createElement('canvas'), context = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, failIfMajorPerformanceCaveat: true });
  if (context === null || SOFTWARE.test(drawsBy(context))) return null;
  const ratio = Math.min(2, window.devicePixelRatio), files = ratio > 1.25 ? WHOLE : SMALL;
  const undo: (() => void)[] = [() => context.getExtension('WEBGL_lose_context')?.loseContext()], over = () => { for (const f of undo.reverse()) f(); undo.length = 0; };
  try {
    // One after the other, and after whatever else the page asks for.
    const bytes: ArrayBuffer[] = [];
    for (const name of ['wheels', 'wheels-cart']) bytes.push(await (await fetch(files[`./people/${name}.glb`]!, { signal: gone, priority: 'low' })).arrayBuffer());
    const wheels = standWheels(await openFile(bytes[0]!), await openFile(bytes[1]!)), scene = new T.Scene();
    scene.add(wheels.root);
    const renderer = new T.WebGLRenderer({ canvas, context });
    undo.push(() => renderer.dispose());
    renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); renderer.setClearColor(0, 0);
    const { wide, high, foot, middle: across, far, down } = WHEELS_FRAME, looks = T.MathUtils.degToRad(down), at = new T.Vector3(across, high / 2 - foot, 0);
    const lens = new T.PerspectiveCamera(2 * T.MathUtils.radToDeg(Math.atan(high / 2 / far)), wide / high, 1, 40);
    lens.position.copy(at).add(new T.Vector3(0, Math.sin(looks), Math.cos(looks)).multiplyScalar(far)); lens.lookAt(at);
    const lamps = keyed(LIGHT).stand({ renderer, actors: scene, camera: new T.OrthographicCamera(-1, 1, 1, -1) }), key = scene.children.find((o): o is T.DirectionalLight => o instanceof T.DirectionalLight && o.castShadow)!;
    undo.push(() => lamps.destroy());
    key.target.position.copy(at); key.position.normalize().multiplyScalar(6).add(at);
    Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: .5, far: 14 }); key.shadow.camera.updateProjectionMatrix();
    const ground = new T.Mesh(new T.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new T.ShadowMaterial({ color: 0x04050a, opacity: .7 }));
    ground.receiveShadow = true; scene.add(ground);
    const pictures = new Set<T.Texture>();
    scene.traverse((o) => { if (o instanceof T.Mesh) { undo.push(() => { (o.geometry as T.BufferGeometry).dispose(); (o.material as T.Material).dispose(); }); for (const v of Object.values(o.material as object)) if (v instanceof T.Texture) pictures.add(v); } });
    undo.push(() => { for (const t of pictures) t.dispose(); });
    lamps.figures(true);
    wheels.pose('stands');
    // What takes long is done a piece a frame, before she is seen.
    await renderer.compileAsync(scene, lens);
    for (const t of pictures) { await nextFrame(); if (gone.aborted) break; renderer.initTexture(t); }
    if (gone.aborted) { over(); return null; }
    const before = await pace();

    let raf = 0, last = 0, clock = 0, arm = 0, mood: 'glad' | 'worried' | null = null, does: 'glad' | 'worried' = 'glad', blinks = 2.5, kept: boolean | null = null, seen = 0;
    const look = { up: 0, here: 0 }, wants = { up: 0, here: 0 }, frames: number[] = [];
    const pointed = (e: PointerEvent): void => {
      const box = canvas.getBoundingClientRect(), x = (e.clientX - box.x) / box.width - .29, y = (e.clientY - box.y) / box.height - .17;
      // She looks up and to the left as she stands: to what is over her that way a little higher, to what is low down, and round to us for what is on her other side.
      wants.up = T.MathUtils.clamp(-.45 - y * .8, -1.3, .6); wants.here = T.MathUtils.clamp((x + .15) * 1.4, -.25, 1);
    };
    const left = (): void => { wants.up = wants.here = 0; };
    window.addEventListener('pointermove', pointed, { passive: true }); document.documentElement.addEventListener('pointerleave', left);
    undo.push(() => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', pointed); document.documentElement.removeEventListener('pointerleave', left); });
    canvas.addEventListener('webglcontextlost', () => { kept = false; });
    const draw = (dt: number): void => {
      clock += dt;
      const near = 1 - Math.exp(-dt * 6);
      look.up += (wants.up - look.up) * near; look.here += (wants.here - look.here) * near;
      if (mood !== null && mood !== does && arm === 0) does = mood;
      arm = Math.min(1, Math.max(0, arm + (mood === does ? dt : -dt) / ARM));
      if ((blinks -= dt) < -.16) blinks = 2.5 + 3.5 * Math.random();
      // Her fist goes up by way of her breast, and shakes there.
      const up = ease(arm) - (does === 'glad' && arm === 1 ? .16 * Math.sin(clock * 11) ** 2 : 0), half: WheelsPose = `${does}-half`;
      const over_: [WheelsPose, number][] = [['breath', .6 - .6 * Math.cos(clock / BREATH * 2 * Math.PI)], ['look-up', look.up * (1 - .7 * up)], ['look-here', look.here * (1 - .7 * up)], ['blinks', blinks < 0 ? Math.sin(-blinks / .16 * Math.PI) : 0]];
      if (up < .5) wheels.pose(half, 'stands', up * 2, over_); else wheels.pose(does, half, up * 2 - 1, over_);
      wheels.roll(ROLLS * Math.sin(clock / GLIDE * 2 * Math.PI));
      renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, lens);
    };
    const run = (now: number): void => {
      raf = requestAnimationFrame(run);
      if (kept === null && seen > 0) {
        if (frames.push(now - seen) >= COUNTED) kept = middle(frames) <= Math.max(before, 1000 / 62) * SLOWER;
        else if (before < STUCK.ms && frames.filter((ms) => ms > STUCK.ms).length >= STUCK.frames) kept = false;
      }
      seen = now;
      // Behind a thing that is looked at close she stands still, or the haze over her would be made anew each time. She answers as it is put down.
      if (now - last < EVERY || canvas.closest('[inert]') !== null) return;
      draw(Math.min(.1, (now - last) / 1000)); last = now;
    };
    draw(0); last = performance.now(); raf = requestAnimationFrame(run);
    return { canvas, answers: (it) => { mood = it; }, smooth: () => kept, end: over };
  } catch (error) {
    over();
    if (!gone.aborted) console.warn('Wheels did not come', error);
    return null;
  }
}
