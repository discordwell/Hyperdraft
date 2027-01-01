// The house at the last fight: everybody who ever chased Scuff, along the rim of the park, and all of them are there for Her
// Highness. They watch Velvet, then her; with each trick of the kind Scuff called one more of them turns round and looks at
// Scuff for as long as that trick is in her line. After Her Highness's great leap they are on their feet, wreaths come down
// round her, and a black hand comes up out of each god's sign and holds a 10. All of it lies over whatever the fight does
// next and holds nothing up. Who drives it is ../../her-house.tsx; what each picture has is art/painted/house.py.

import * as T from 'three';
import { asked } from '../../spot-play.ts';
import { file, fileOf } from './files.ts';
import { HER_THINGS, HOUSE } from './house-cuts.ts';
import { isPrinted } from '../painted.ts';
import { pane } from './pane.ts';

/** What the page says of it (../../spot-play.ts `play`): how many of them look at Scuff, whether she is out (and where she stands), how often she has leapt, and whether she is down. */
export const HOUSE_SAYS = { turned: 'house turned', out: 'house out', leaps: 'house leaps', over: 'house over' } as const;

/** Somebody on the rim: who, where his feet are in the far painting (px of 1200 by 800), and what he has with him, where from his feet it is, in Scuffs, and how large. */
type Fan = { readonly who: string; readonly at: readonly [number, number]; /** How much smaller he is for standing further off. */ readonly far?: number; readonly has?: { readonly cut: string; readonly at: readonly [number, number]; readonly size: number; /** To his eyes and away again. */ readonly weeps?: true } };
/** From left to right; the first of them stand between Scuff and Her Highness, and they are who turns. */
const ALL: readonly Fan[] = [
  // The gods' own four, on the rise behind.
  { who: 'weeper', at: [574, 314], far: .88, has: { cut: 'weeps', at: [-.1, .9], size: .2, weeps: true } },
  { who: 'heel', at: [598, 305], far: .88 },
  { who: 'two_for_one', at: [624, 294], far: .88, has: { cut: 'rose', at: [-.5, 1.1], size: .5 } },
  { who: 'skinner', at: [650, 279], far: .88 },
  { who: 'provost', at: [306, 345], has: { cut: 'weeps', at: [-.2, 1.12], size: .2, weeps: true } },
  { who: 'many', at: [338, 322] },
  { who: 'trooper', at: [374, 311], has: { cut: 'waves', at: [-.45, 1.3], size: .42 } },
  { who: 'sergeant', at: [412, 313], has: { cut: 'weeps', at: [-.16, 1.16], size: .22, weeps: true } },
  { who: 'plates', at: [462, 327] },
  { who: 'sister', at: [510, 341], has: { cut: 'weeps', at: [-.22, 1.1], size: .2, weeps: true } },
  { who: 'brute', at: [556, 345], has: { cut: 'bouquet', at: [-.62, 1.16], size: .85 } },
  { who: 'huntsman', at: [604, 330] },
  { who: 'knight', at: [922, 300], has: { cut: 'weeps', at: [-.24, 1.72], size: .26, weeps: true } },
  { who: 'unpaid', at: [968, 300], has: { cut: 'waves', at: [-.4, 1.3], size: .42 } },
  { who: 'wright', at: [1012, 300] },
  { who: 'cook', at: [1122, 228], has: { cut: 'rose', at: [-.7, 1.3], size: .7 } },
  { who: 'guard', at: [1168, 302] },
];
/** Whoever of them is painted. */
const FANS = ALL.filter((f) => `${f.who}_looks` in HOUSE.cuts);
/** Who claps two plates, and who has more hands for it than anybody. */
const CLAPS_HARD: ReadonlySet<string> = new Set(['plates', 'two_for_one']);
/** One of them after the other, as a whisper goes along a row. */
const TURNS: readonly number[] = ['sergeant', 'sister', 'trooper', 'brute', 'many', 'huntsman', 'plates', 'two_for_one', 'provost', 'heel'].map((who) => FANS.findIndex((f) => f.who === who)).filter((i) => i >= 0);
const PICTURE = { wide: 1200, high: 800 } as const, SCUFF = 32;
/** Out of each god's sign, in the same px: spins, grinds, hands, flips; and how far over to the left. Grinds' hangs behind her, so its hand comes out slanting at her side. */
const TENS: readonly { readonly cut: string; readonly at: readonly [number, number]; readonly turn: number; /** Once she is down and Velvet stands there. */ readonly after?: number }[] = [
  { cut: 'ten_spin', at: [396, 366], turn: -.06, after: -.95 }, { cut: 'ten_grind', at: [742, 304], turn: .86, after: -.95 }, { cut: 'ten_hands', at: [952, 362], turn: -.09 }, { cut: 'ten_flip', at: [1126, 268], turn: .07 },
];
/** How long they applaud, s, and when a hand is up and gone again after her leap. */
const CLAPS = 2.3, HOLDS = { after: .16, apart: .09, up: .26, until: 1.75, down: .3, high: 158 } as const;
/** What is thrown, and how far from her feet it comes to lie, in shares of the stage's height; the first wreath nearest. */
const THROWN: readonly { readonly cut: string; readonly lies?: string; readonly at: number; readonly size: number }[] = [
  { cut: 'wreath', lies: 'wreath_lies', at: -.34, size: .15 }, { cut: 'rose', at: .3, size: .1 }, { cut: 'wreath', lies: 'wreath_lies', at: .47, size: .14 }, { cut: 'bouquet', at: -.5, size: .13 },
  { cut: 'helmet', at: -.19, size: .085 }, { cut: 'wreath', lies: 'wreath_lies', at: .2, size: .13 }, { cut: 'rose', at: -.42, size: .1 }, { cut: 'bouquet', at: .6, size: .13 }, { cut: 'wreath', lies: 'wreath_lies', at: -.62, size: .15 },
];
const PER_LEAP = 2, FALLS = { s: .72, apart: .17 } as const;

const soft = (n: number): number => { const u = Math.min(1, Math.max(0, n)); return u*u*(3-2*u); };
/** Up a little over where it is going, and back into it. */
const springs = (n: number): number => { const u = Math.min(1, Math.max(0, n)); return u >= 1 ? 1 : 1-(1-u)**2*(1-2.4*u); };

/** The pictures there have to be for it, or none where they are not painted. */
export const housePictures = (): readonly string[] => { const all = ['house', 'her-things'].map(fileOf); return all.every((u) => u !== null) ? all as readonly string[] : []; };

/** `far`: the painting everybody stands in, as the place lays it: how far off, its middle and how wide, in shares and heights of the stage. */
export function house(far: { readonly z: number; readonly middle: number; readonly size: (wide: number) => number; readonly floor: number }) {
  const root = new T.Group(), people = file('house'), things = file('her-things');
  const own = (order: number, url: string, sheet: typeof HOUSE | typeof HER_THINGS, z: number, tone: number) => {
    const p = pane(url, sheet, [tone, tone*.985, tone*.97]), at = new T.Group();
    p.uniforms.grounded.value = 0; p.mesh.renderOrder = order; at.position.z = z; at.add(p.mesh); root.add(at);
    return { p, at };
  };
  const fans = FANS.map((fan, i) => ({ fan, ...own(.3+i*.01, people, HOUSE, far.z, .74), thing: fan.has === undefined ? null : own(.305+i*.01, things, HER_THINGS, far.z, .86), faces: 1, was: false, turned: -9, seen: 0 }));
  const tens = TENS.map((t, i) => ({ t, ...own(.6+i*.01, things, HER_THINGS, far.z, 1.08) }));
  const thrown = THROWN.map((t, i) => ({ t, ...own(8+i*.1, things, HER_THINGS, 2.2, .9), at0: Number.NaN }));
  let wide = 2.56, before = { leaps: 0, out: 0, over: 0 }, seen = false, claps = -9, tensAt = -9, lie = 0;
  const said = (name: string): number => { const a = asked.get(name); return a === undefined ? 0 : 'at' in a ? a.at : a.to; };
  /** Where a point of the painting is on the stage that is so far off, and how large one px of it is. */
  const on = ([x, y]: readonly [number, number]): readonly [number, number, number] => {
    const near = 5-far.z, w = far.size(wide)*near, h = w*PICTURE.high/PICTURE.wide;
    return [(x/PICTURE.wide-.5)*w, (.5-far.middle)*near-(y/PICTURE.high-.5)*h, w/PICTURE.wide];
  };
  return {
    root,
    fit(a: number): void { wide = a; },
    animate(time: number): void {
      const now = { leaps: said(HOUSE_SAYS.leaps), out: said(HOUSE_SAYS.out), over: said(HOUSE_SAYS.over) }, turned = Math.min(TURNS.length, said(HOUSE_SAYS.turned)), still = time <= 0;
      // What stood there as the page was opened is not done again before her.
      if (!seen || still) { lie = now.leaps*PER_LEAP+(now.over ? THROWN.length : 0); tensAt = claps = -9; } else {
        if (now.leaps > before.leaps || now.over > before.over) { claps = tensAt = time; const upTo = now.over ? THROWN.length : Math.min(THROWN.length, now.leaps*PER_LEAP); thrown.forEach((x, i) => { if (i >= lie && i < upTo) x.at0 = time+.1+(i-lie)*FALLS.apart; }); lie = Math.max(lie, upTo); }
        if (now.out > before.out) claps = time;
      }
      // Taken back, or another fight: what had been thrown by then is not there any more.
      if (now.leaps < before.leaps || now.over < before.over) { lie = now.leaps*PER_LEAP; tensAt = -9; }
      seen = true; before = now;
      const clapping = now.over > 0 && !still ? 1 : Math.max(0, Math.min(1, (time-claps)*5)*(1-soft((time-claps-CLAPS+.5)/.5)));
      const at = asked.get(HOUSE_SAYS.out)?.where, her = at?.x ?? .65;
      fans.forEach((f, i) => {
        const { fan, p } = f, [x, y, px1] = on(fan.at), px = px1*(fan.far ?? 1), looksAtScuff = TURNS.slice(0, turned).includes(i), share = x/(wide*(5-far.z))+.5;
        if (looksAtScuff !== f.was) { f.was = looksAtScuff; f.turned = time; }
        // The painted ones look to the left.
        const to = looksAtScuff || (now.out ? her : .38) < share ? 1 : -1;
        f.faces = still ? to : f.faces+(to-f.faces)*.24;
        // Whoever looks at Scuff comes out of the dusk for it, and into focus.
        f.seen = still ? +looksAtScuff : f.seen+(+looksAtScuff-f.seen)*.12;
        const light = isPrinted() ? 1 : .74+.34*f.seen; p.uniforms.soft.value = (fan.at[0] < 620 ? 1.1 : .7)*(1-f.seen); p.uniforms.tone.value.set(light, light*.985, light*.97);
        const own = i*1.7, glad = Math.max(clapping, looksAtScuff && time-f.turned < .7 ? 1 : 0), up = glad > .3 && (CLAPS_HARD.has(fan.who) ? Math.sin(time*19+own) > 0 : Math.sin(time*4.3+own) > -.35) || (fan.who === 'plates' && now.out > 0 && Math.sin(time*2.4) > .93);
        const hop = glad*Math.abs(Math.sin(time*(5.6+(i%3)*.7)+own))*.2, sways = .022*Math.sin(time*1.15+own);
        p.uniforms.time.value = time;
        f.at.position.set(x, y+hop*SCUFF*px, far.z); f.at.scale.setScalar(SCUFF*px*(1+.12*f.seen));
        p.show(`${fan.who}_${up ? 'up' : 'looks'}`, { over: sways, wide: Math.max(.12, Math.abs(f.faces)), flip: f.faces < 0 });
        if (f.thing && fan.has) {
          const { cut, at: [dx, dy], size, weeps } = fan.has, way = f.faces < 0 ? -1 : 1, dabs = weeps ? .05*Math.sin(time*2.1+own) : 0, waved = weeps ? 0 : (.16+.3*glad)*Math.sin(time*(2.2+4*glad)+own);
          const tall = HER_THINGS.cuts[cut as keyof typeof HER_THINGS.cuts][3]/HER_THINGS.unit;
          f.thing.p.uniforms.soft.value = .6*(1-f.seen); f.thing.at.position.set(x+dx*way*SCUFF*px, y+(hop+dy+dabs+(up && !weeps ? .5 : 0)-size*.5)*SCUFF*px, far.z); f.thing.at.scale.setScalar(size*SCUFF*px/tall);
          f.thing.p.show(cut, { turn: waved, about: [0, tall*.2], flip: way < 0 });
        }
      });
      tens.forEach(({ t, p, at: g }, i) => {
        const s = time-tensAt-HOLDS.after-i*HOLDS.apart, up = now.over > 0 && !still ? springs(s/HOLDS.up) : s <= 0 || still ? 0 : s < HOLDS.until ? springs(s/HOLDS.up) : 1-soft((s-HOLDS.until)/HOLDS.down), [x, y, px] = on(t.at);
        g.visible = up > .01;
        if (!g.visible) return;
        const [cx, cy, w, tall] = HER_THINGS.cuts[t.cut as keyof typeof HER_THINGS.cuts], part = Math.min(1, up), { box, uvs } = p.uniforms;
        g.position.set(x, y, far.z); g.scale.setScalar(HOLDS.high*px*HER_THINGS.unit/tall*Math.max(1, up));
        p.show(t.cut, { turn: (now.over > 0 ? t.after ?? t.turn : t.turn)+.03*Math.sin(time*9+i*2)*Math.max(0, 1-s) });
        // It comes up out of the cut in the concrete: what of it is out yet is seen, from its upper end.
        box.value.w = part*tall/HER_THINGS.unit; uvs.value.set(cx/HER_THINGS.wide, 1-cy/HER_THINGS.high, w/HER_THINGS.wide, -part*tall/HER_THINGS.high);
      });
      const near = 5-2.2, floor = (.5-far.floor)*near;
      thrown.forEach((x, i) => {
        const { t, p, at: g } = x, falls = Number.isNaN(x.at0) ? 1 : Math.min(1, Math.max(0, (time-x.at0)/FALLS.s)), here = i < lie && (Number.isNaN(x.at0) || time >= x.at0);
        g.visible = here;
        if (!g.visible) return;
        const end = (her-.5)*wide+t.at, from = end+(i%2 ? .5 : -.45), down = falls >= 1, cut = down && t.lies ? t.lies : t.cut, tall = HER_THINGS.cuts[cut as keyof typeof HER_THINGS.cuts][3]/HER_THINGS.unit, wideAs = HER_THINGS.cuts[t.cut as keyof typeof HER_THINGS.cuts][3]/HER_THINGS.unit;
        const since = Number.isNaN(x.at0) ? 9 : time-x.at0-FALLS.s, hops = down && since < .24 ? .018*Math.sin(since/.24*Math.PI) : 0, arc = (1-falls)*.5+.34*Math.sin(falls*Math.PI);
        g.position.set((from+(end-from)*falls)*near, floor+(hops+(down ? 0 : arc))*near, 2.2); g.scale.setScalar(t.size*near/wideAs);
        p.uniforms.soft.value = .3; p.show(cut, { turn: down ? (t.lies ? 0 : (i%2 ? 1 : -1)*1.35) : (i%2 ? 1 : -1)*falls*5.2, about: [0, down ? .06 : tall*.5] });
      });
    },
  };
}
