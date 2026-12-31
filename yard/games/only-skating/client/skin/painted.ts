// A picture somebody painted, stood in a spot's set as a pane. It is fetched with the set (sets.ts), so that it is there
// when the world is built; one that has not come in time is put on its pane when it does.

import * as T from 'three';
import { sheet, type Clock, type Sheet } from './front-parts.ts';
import type { Pt } from './materials.ts';

const held = new Map<string, { value: T.Texture | null }>();
/** A painting for a material of one's own: nothing until it is here, and it from then on. */
export const painted = (url: string): T.IUniform<T.Texture | null> => held.get(url) ?? held.set(url, { value: null }).get(url)!;

/** Fetches a painting, once however many ask for it. A stage waits this long for it at most, ms. */
const WAITS = 5000, coming = new Map<string, Promise<void>>();
export async function fetchPainted(url: string): Promise<void> {
  // Where nothing is drawn (the tests) no picture comes.
  if (painted(url).value !== null || typeof createImageBitmap !== 'function') return;
  const comes = coming.get(url) ?? new T.TextureLoader().loadAsync(url).then((t) => { t.anisotropy = 4; painted(url).value = t; }, () => undefined).finally(() => coming.delete(url));
  coming.set(url, comes);
  await Promise.race([comes, new Promise((done) => setTimeout(done, WAITS))]);
}

/** Some pictures are here in another hand as well, laid alike: each one's own, and the other. */
const prints = new Map<string, { readonly own: T.Texture; readonly print: T.Texture }>();
let printed = false;
/** Fetches those, by the picture each stands for: that has to be here before. */
export async function fetchPrints(all: readonly (readonly [url: string, print: string])[]): Promise<void> {
  if (typeof createImageBitmap !== 'function') return;
  await Promise.all(all.map(async ([url, print]) => {
    await fetchPainted(url); await fetchPainted(print);
    const own = painted(url).value, other = painted(print).value;
    if (own !== null && other !== null && !prints.has(url)) prints.set(url, { own, print: other });
  }));
}
/** Every picture that has one is seen in its other hand from now on, or in its own again. */
export function inPrint(on: boolean): void {
  if (on === printed) return;
  printed = on;
  for (const [url, both] of prints) painted(url).value = on ? both.print : both.own;
}

/** Next to nothing to see, that has each of them drawn once as the stage is built: the first frame in the other hand does not wait for them. */
export function printsReady(): T.Object3D {
  const all = new T.Group();
  for (const { print } of prints.values()) { const m = new T.Mesh(new T.PlaneGeometry(.001, .001), new T.MeshBasicMaterial({ map: print, transparent: true, opacity: .01, depthWrite: false })); m.frustumCulled = false; m.position.z = -8; all.add(m); }
  return all;
}

/** Stands a painting in a set, `w` by `h` about `at`: lit as it was painted, and dimmed with a figure it is a part of (`light`). `where` moves what is seen at a place of it: GLSL on `p`, from 0 to 1 across and up; `seen`: how much of it is seen at `st`, the same places unmoved. */
export function pane(on: T.Object3D, url: string, w: number, h: number, at: Pt, clock: Clock, where = '', seen = '1.'): Sheet {
  const s = sheet(on, w, h, at, clock, false, `vec2 p=st; ${where} vec4 l=texture2D(picture,p); c=l.rgb*light; a=l.a*(${seen});`), m = s.material;
  m.fragmentShader = `uniform sampler2D picture; uniform float light; ${m.fragmentShader}`;
  m.uniforms['picture'] = painted(url); m.uniforms['light'] = { value: 1 };
  return s;
}
