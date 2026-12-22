import { makeTitle, type Cinema } from '../../../../packages/shell/src/cinema/scene.tsx';
import { makeStage } from '../../../../packages/shell/src/cinema/stage.tsx';
import { makeCast } from './cast.ts';
import { makeWorld } from './world.ts';
import { P } from './palette.ts';

export const vigil: Cinema = { makeCast, makeWorld, rim: P.vigil, key: P.fill, accent: P.blush,
  float: 0, turn: -.23, titleX: .42, titleHeight: 2.59, titleY: -.21 };
export const Theatre = makeStage(vigil);
export const Broadcast = makeTitle(vigil);
