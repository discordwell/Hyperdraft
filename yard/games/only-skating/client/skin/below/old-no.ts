import * as T from 'three';
import { sculpt } from '../sculpt.ts';
import { flesh, once, skinned, type Figure } from './kit.ts';

const body = once(() => sculpt({ k: 6, of: [{ at: [0, 190*.45, 0], r: [190*.18, 190*.45, 190*.16] }, { at: [0, 190*.8, 0], r: [190*.13, 190*.16, 190*.13] }] }, { cell: 190/50 }));
export const oldNo = { tall: 190, make(_rank: number): Figure {
  const root = new T.Group();
  skinned(root, body(), flesh({ dye: 0x8a8f7a, deep: 0x3a1822, wet: .6 }));
  return { root, pose(m) { root.scale.y = 1-.9*m.dying; } };
} };
