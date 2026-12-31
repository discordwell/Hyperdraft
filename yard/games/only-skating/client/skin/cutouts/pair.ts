import * as T from 'three';
import type { Cast } from '../../../../../packages/shell/src/cinema/scene.tsx';
import { DRAWN_SHARE, FEET_DROP } from '../../shape.tsx';
import { asked } from '../../spot-play.ts';
import { blowAt } from '../goes.ts';
import { BOSS_GOES } from '../plays.ts';
import { pane } from './pane.ts';
import type { Cut, Sheet } from './sheets.ts';

/**
 * Two who are one picture: the Two Brothers and the girder they pull at. The stage has each by himself, with his own health
 * and his own fall; what is seen of both is drawn where the right one stands, and the girder is as long as they are apart.
 * Once one of them is down each is by himself, with his half of the girder: the other hugs it.
 * Whoever has more health left has it over his head (../../plank.ts: the end that lies on the ground is his), and strikes with it.
 */
const GROUND = FEET_DROP-.53/DRAWN_SHARE;
/** Where in every pose the feet of each of them are, in shares of its width, and between which of those the girder may be drawn out. */
const FEET = [.13, .87] as const, GIRDER = [.3, .7] as const;
/** So far apart they are all but level, and neither has it. */
const LEVEL = .02;

type Man = { readonly root: T.Group; swings: number; fell: number; hit: number; /** At which call he was drawn last: one who is gone is drawn no more, and each has a clock of his own. */ last: number };

/** Where the picture of the two is parted, in shares of its width, and as whom each of them is known by himself. */
const HALF = .48;

export function pairOf(url: string, both: Sheet): (key: string) => Cast {
  const [x, y, w, h, , fy, ...more] = both.cuts['stands' as keyof typeof both.cuts] as unknown as Cut;
  const alone = { one: [x, y, w*HALF, h, w*FEET[0], fy, ...more], other: [x+w*(1-HALF), y, w*HALF, h, w*(FEET[1]-1+HALF), fy, ...more] };
  const sheet = { ...both, cuts: { ...both.cuts, ...alone } } as unknown as Sheet;
  const cuts = sheet.cuts as Readonly<Record<string, Cut>>, seen = pane(url, sheet), men: (Man | undefined)[] = [];
  const has = (pose: string, or: string): string => (seen.has(pose) ? pose : or);
  let calls = 0;
  const at = new T.Vector3(), other = new T.Vector3(), size = new T.Vector3();
  /** The pose they are in together. */
  function pose(): string {
    const [left, right] = men, a = asked.get('plank'), lies = a !== undefined && 'at' in a ? a.at : .5;
    if ((left?.swings ?? 0) > .2) return has('leftlands', 'left');
    if ((right?.swings ?? 0) > .2) return has('rightlands', has('right', 'left'));
    if (Math.max(left?.hit ?? 0, right?.hit ?? 0) > .12) return has('hit', 'stands');
    return Math.abs(lies-.5) < LEVEL ? 'stands' : lies < .5 ? 'left' : has('right', 'stands');
  }
  function draws(time: number): void {
    const [left, right] = men; if (right === undefined) return;
    const now = pose(), [, , w, , fx] = cuts[now]!, wide = w/sheet.unit;
    seen.uniforms.time.value = time;
    seen.show(now, { at: [(fx-FEET[1]*w)/sheet.unit, 0], gives: .004*Math.sin(time*1.3), over: .008*Math.sin(time*.9) });
    if (left === undefined) return;
    right.root.getWorldPosition(at); left.root.getWorldPosition(other); right.root.getWorldScale(size);
    // How much further than they are painted the left one stands, in their heights.
    const more = (at.x-other.x)*DRAWN_SHARE/size.x-(FEET[1]-FEET[0])*wide, foot = fx/sheet.unit;
    const least = -(GIRDER[1]-GIRDER[0])*wide*.96;
    if (at.x > other.x) seen.stretch([foot-GIRDER[1]*wide, foot-GIRDER[0]*wide, 9], [-Math.max(least, more), 0]);
  }
  return (key) => {
    const root = new T.Group(), base = new T.Group(), me: Man = { root, swings: 0, fell: 0, hit: 0, last: 0 }, second = key.endsWith('_right');
    root.name = key; base.scale.setScalar(1/DRAWN_SHARE); base.position.y = GROUND; root.add(base); men[+second] = me;
    if (second) base.add(seen.mesh);
    const mine = pane(url, sheet); mine.mesh.visible = false; base.add(mine.mesh);
    const half = .3/DRAWN_SHARE;
    return {
      root, trails: false, planted: true, strikes: true, manned: true, answers: true, reach: () => 9,
      footing: { low: GROUND, feet: [[-half, half]] }, plays: (name: string) => name === 'defeat',
      falls: { knocks: [{ at: BOSS_GOES.knocks[0], hard: .4 }, { at: BOSS_GOES.knocks[1], hard: 1 }] }, lies: () => 0,
      animate(time, _attack, hit, act, told) {
        if (act?.name === 'defeat') me.fell = Math.max(.01, Math.min(1, act.at*BOSS_GOES.ms/BOSS_GOES.knocks[1]));
        else if (told?.felled) me.fell = Math.max(.01, Math.min(1, told.felled.ms/BOSS_GOES.knocks[0]));
        me.swings = told?.swing ? blowAt(told.swing) : 0; me.hit = hit;
        me.last = ++calls;
        const parted = men.some((m) => m === undefined || m.fell > 0 || calls-m.last > 6);
        seen.mesh.visible = !parted; mine.mesh.visible = parted;
        if (!parted) { if (second) draws(time); return; }
        // Down he goes over his end of it, and lies there half in the dark; whoever is left leans into each blow of his.
        const down = me.fell**2, way = second ? -1 : 1;
        mine.uniforms.time.value = time; mine.uniforms.dark.value = .4*down;
        mine.show(second ? 'other' : 'one', { turn: -way*.3*down, about: [way*.3, 0], over: -.12*me.swings+.06*hit+.01*Math.sin(time*.9), high: 1-.3*down, gives: .12*down });
      },
    };
  };
}
