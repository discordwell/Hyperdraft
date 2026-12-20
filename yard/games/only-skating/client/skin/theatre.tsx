import { makeTitle, type Cinema } from '../../../../packages/shell/src/cinema/scene.tsx';
import { makeStage } from '../../../../packages/shell/src/cinema/stage.tsx';
import { makeCast } from './cast.ts';
import { makeWorld } from './world.ts';
import { P, step, type Step } from './palette.ts';

export { step, type Step };
function cinema(mode: Step): Cinema & { step: Step } {
  return {
    step: mode, makeCast: key => makeCast(key, 0, mode),
    makeWorld: (name, title) => makeWorld(name, title, mode),
    rim: P.vigil, key: P.fill, accent: P.blush,
    float: 0, turn: -.23, titleX: .42, titleHeight: 2.59, titleY: -.21
  };
}
export const vigil = cinema(step);
export const vigilBeyond = cinema('beyond');
export const Theatre = makeStage(vigil);
export const Broadcast = makeTitle(vigil);
