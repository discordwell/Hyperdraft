import * as T from 'three';
import { sculpt } from '../sculpt.ts';
import { flesh, once, skinned, type Figure } from './kit.ts';

const body = once(() => sculpt({ k: 6, of: [{ at: [0, 84*.45, 0], r: [84*.18, 84*.45, 84*.16] }, { at: [0, 84*.8, 0], r: [84*.13, 84*.16, 84*.13] }] }, { cell: 84/50 }));
export const lost = { tall: 84, make(_rank: number): Figure {
  const root = new T.Group();
  skinned(root, body(), flesh({ dye: 0x8a8f7a, deep: 0x3a1822, wet: .6 }));
  return { root, pose(m) { root.scale.y = 1-.9*m.dying; } };
} };
