// Turns blocks of the field into skin, off the page's own thread.
import type { Patch } from './mesh.ts';
import { Mesher } from './mesh.ts';

export type Ask =
  | { readonly t: 'forms'; readonly prims: Float32Array; readonly tables: Float32Array }
  | { readonly t: 'block'; readonly job: number; readonly key: number; readonly near: Uint16Array; readonly far: Uint16Array; readonly x: number; readonly y: number; readonly z: number; readonly h: number };
export type Answer = { readonly job: number; readonly key: number; readonly patch: Patch | null };

const mesher = new Mesher();
const port = self as unknown as { onmessage: ((e: MessageEvent<Ask>) => void) | null; postMessage(m: Answer, t: Transferable[]): void };
port.onmessage = (e) => {
  const a = e.data;
  if (a.t === 'forms') { mesher.forms(a.prims, a.tables); return; }
  const patch = mesher.block(a.near, a.far, a.x, a.y, a.z, a.h);
  port.postMessage({ job: a.job, key: a.key, patch }, patch === null ? [] : [patch.pos.buffer, patch.nor.buffer, patch.q.buffer, patch.mat.buffer, patch.bake.buffer, patch.anim.buffer, patch.idx.buffer] as Transferable[]);
};
