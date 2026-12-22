import * as T from 'three';
import { sculpt } from '../sculpt.ts';
import { flesh, once, skinned, type Figure } from './kit.ts';

const body = once(() => sculpt({ k: 6, of: [{ at: [0, 122*.45, 0], r: [122*.18, 122*.45, 122*.16] }, { at: [0, 122*.8, 0], r: [122*.13, 122*.16, 122*.13] }] }, { cell: 122/50 }));
export const quiet = { tall: 122, make(_rank: number): Figure {
  const root = new T.Group();
  skinned(root, body(), flesh({ dye: 0x8a8f7a, deep: 0x3a1822, wet: .6 }));
  return { root, pose(m) { root.scale.y = 1-.9*m.dying; } };
} };
