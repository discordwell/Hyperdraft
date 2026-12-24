// A picture somebody painted, stood in a spot's set as a pane. It is fetched with the set (sets.ts), so that it is there
// when the world is built; one that has not come in time is put on its pane when it does.

import * as T from 'three';
import { sheet, type Clock } from './front-parts.ts';
import type { Pt } from './materials.ts';

const held = new Map<string, { value: T.Texture | null }>();
const holds = (url: string) => held.get(url) ?? held.set(url, { value: null }).get(url)!;

/** Fetches a painting. A stage waits this long for it at most, ms. */
const WAITS = 5000;
export async function fetchPainted(url: string): Promise<void> {
  // Where nothing is drawn (the tests) no picture comes.
  if (holds(url).value !== null || typeof createImageBitmap !== 'function') return;
  const comes = new T.TextureLoader().loadAsync(url).then((t) => { t.anisotropy = 4; holds(url).value = t; }, () => undefined);
  await Promise.race([comes, new Promise((done) => setTimeout(done, WAITS))]);
}

/** Stands a painting in a set, `w` by `h` about `at`: lit as it was painted. `where` moves what is seen at a place of it: GLSL on `p`, from 0 to 1 across and up. */
export function pane(on: T.Object3D, url: string, w: number, h: number, at: Pt, clock: Clock, where = ''): void {
  const m = sheet(on, w, h, at, clock, false, `vec2 p=st; ${where} vec4 l=texture2D(picture,p); c=l.rgb; a=l.a;`).material;
  m.fragmentShader = `uniform sampler2D picture; ${m.fragmentShader}`;
  m.uniforms['picture'] = holds(url);
}
