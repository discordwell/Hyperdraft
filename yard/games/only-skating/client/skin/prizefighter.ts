/// <reference path="../../../../packages/shell/node_modules/vite/client.d.ts" />
import * as T from 'three';
import { asked } from '../spot-play.ts';
import { HIS, upAt } from '../stands.ts';
import { group } from './materials.ts';
import { fetchPainted } from './painted.ts';
import { mix, treads, type Move, type Steps } from './poses.ts';
import { puppet, type At, type Frame, type Joints, type Limb, type Painting } from './puppet.ts';

/**
 * The Prizefighter, whom she fights in Act 2 in his runs: a bare-knuckle pugilist of the old kind, half as high again as
 * anybody, in long tights and a sash with one round plate. He is his own paintings (puppet.ts). While his blow is small he
 * stands bent over with his taped fists hanging at his knees; from a third of the most it can be he has them up before him,
 * and from two thirds he stands upright with both over his head, larger, in all the light of the lamp. What she has done to
 * him shows on his skin and in his breath, however he stands. He faces the skater, to the left.
 */
const FRAME: Frame = { wide: 1120, high: 920, sole: 903, middle: 582 };
/** How high he is standing up, sole to crown, and how much larger with both his fists up: as high as a figure is drawn, then (stands.ts `uprightOf`). */
const TALL = 791, LARGER = .06;

type Side = 'Near' | 'Far';
type Joint = 'pelvis' | 'thorax' | 'neck' | 'crown' | 'sash' | `${'shoulder' | 'elbow' | 'wrist' | 'fist' | 'hip' | 'knee' | 'ankle' | 'toe'}${Side}`;
const LIMBS: readonly Limb<Joint>[] = [
  { name: 'hips', from: 'hipFar', to: 'hipNear', thick: 78 }, { name: 'chest', from: 'pelvis', to: 'thorax', thick: 104 },
  { name: 'crown', from: 'neck', to: 'crown', thick: 60, over: 1.35 }, { name: 'sash', from: 'pelvis', to: 'sash', thick: 46 },
  ...([['Near', 0], ['Far', 1]] as const).flatMap(([s, arm]): Limb<Joint>[] => [
    { name: `sleeve${s}`, from: `shoulder${s}`, to: `elbow${s}`, thick: 58, over: 1.25, arm }, { name: `fore${s}`, from: `elbow${s}`, to: `wrist${s}`, thick: 50, over: 1.6, arm, apart: true },
    { name: `hand${s}`, from: `wrist${s}`, to: `fist${s}`, thick: 58, over: 1.6, arm, apart: true },
    { name: `thigh${s}`, from: `hip${s}`, to: `knee${s}`, thick: 60 }, { name: `shin${s}`, from: `knee${s}`, to: `ankle${s}`, thick: 46 }, { name: `shoe${s}`, from: `ankle${s}`, to: `toe${s}`, thick: 60 },
  ]),
];

type Four = readonly [At, At, At, At];
/** The joints of one painting: of each arm from the shoulder, of each leg from the hip. */
const joints = (pelvis: At, thorax: At, neck: At, crown: At, sash: At, near: Four, far: Four, nearLeg: Four, farLeg: Four): Joints<Joint> => ({
  pelvis, thorax, neck, crown, sash,
  shoulderNear: near[0], elbowNear: near[1], wristNear: near[2], fistNear: near[3], shoulderFar: far[0], elbowFar: far[1], wristFar: far[2], fistFar: far[3],
  hipNear: nearLeg[0], kneeNear: nearLeg[1], ankleNear: nearLeg[2], toeNear: nearLeg[3], hipFar: farLeg[0], kneeFar: farLeg[1], ankleFar: farLeg[2], toeFar: farLeg[3],
});
const URLS = import.meta.glob<string>('../../../../../art-runs/yard-only-skating/final/vigil/char.prizefighter.*.webp', { query: '?url', import: 'default', eager: true });
const url = (pose: string): string => URLS[`../../../../../art-runs/yard-only-skating/final/vigil/char.prizefighter.${pose}.webp`]!;

const RAISED: Painting<Joint> = {
  url: url('won'), arms: [
    [[700, 0], [1119, 0], [1119, 420], [830, 420], [830, 300], [760, 306], [725, 300], [700, 268]],
    [[495, 0], [340, 0], [340, 420], [460, 305], [480, 298], [495, 270]],
  ],
  bleeds: [612, 160, 64], marks: [[640, 285, 34], [556, 335, 30], [625, 162, 15], [690, 335, 30], [520, 262, 26], [765, 235, 24]],
  loose: [{ from: [862, 120], to: [872, 250], thick: 34, on: 'foreNear' }, { from: [872, 250], to: [855, 410], thick: 34, on: 'foreNear' }],
  joints: joints([590, 440], [590, 255], [608, 222], [612, 116], [600, 640], [[690, 245], [830, 205], [845, 112], [782, 56]], [[510, 250], [410, 205], [408, 112], [460, 56]],
    [[665, 480], [710, 640], [742, 785], [705, 890]], [[535, 480], [505, 635], [515, 780], [410, 872]]),
};
const GUARD: Painting<Joint> = {
  url: url('hit'), behind: { ...RAISED, near: .89, joints: { ...RAISED.joints, pelvis: [606, 440], thorax: [612, 255] } }, arms: [
    [[512, 305], [524, 284], [546, 267], [572, 261], [598, 276], [622, 299], [648, 320], [668, 331], [660, 300], [800, 300], [800, 432], [740, 436], [690, 432], [655, 418], [625, 405], [590, 388], [560, 376], [535, 360], [518, 340]],
    [[340, 250], [420, 262], [445, 280], [458, 305], [495, 330], [504, 352], [498, 385], [484, 425], [462, 450], [440, 455], [340, 455]],
  ],
  bleeds: [505, 175, 74], marks: [[690, 210, 36], [560, 232, 28], [500, 196, 15], [585, 388, 24], [470, 290, 24], [610, 165, 30]],
  joints: joints([600, 460], [625, 215], [545, 215], [500, 115], [605, 675], [[680, 235], [745, 395], [625, 352], [530, 305]], [[460, 270], [448, 428], [415, 355], [404, 285]],
    [[670, 510], [715, 640], [765, 790], [715, 890]], [[520, 510], [460, 640], [465, 775], [375, 870]]),
};
const LOOSE: Painting<Joint> = {
  url: url('idle'), behind: GUARD, arms: [
    [[634, 330], [640, 380], [655, 410], [668, 440], [682, 468], [679, 500], [676, 520], [673, 560], [662, 586], [637, 604], [621, 634], [616, 680], [627, 716], [657, 738], [700, 741], [735, 730], [752, 717], [768, 696], [800, 690], [800, 330]],
    [[340, 350], [478, 350], [490, 372], [499, 400], [499, 440], [493, 480], [488, 512], [478, 545], [476, 580], [482, 610], [484, 650], [480, 692], [466, 725], [440, 738], [340, 735]],
  ],
  marks: [[690, 318, 36], [572, 352, 30], [500, 252, 15], [600, 412, 26], [456, 384, 26], [640, 226, 30]],
  joints: joints([590, 490], [600, 265], [535, 292], [462, 215], [605, 655], [[665, 290], [725, 430], [712, 590], [700, 712]], [[470, 330], [460, 460], [430, 595], [416, 715]],
    [[650, 530], [712, 690], [750, 805], [700, 885]], [[548, 530], [506, 680], [482, 800], [405, 880]]),
};
const LANDED: Painting<Joint> = {
  url: url('attack'), marks: [[560, 268, 36], [640, 330, 32], [412, 322, 14], [610, 420, 28], [430, 385, 26], [300, 350, 22]],
  loose: [{ from: [700, 405], to: [800, 390], thick: 30, on: 'chest' }, { from: [800, 390], to: [860, 335], thick: 30, on: 'chest' }, { from: [860, 335], to: [940, 370], thick: 30, on: 'chest' },
    { from: [640, 560], to: [740, 740], thick: 60, on: 'sash' }],
  joints: joints([650, 480], [570, 290], [470, 320], [382, 240], [715, 740], [[545, 310], [440, 420], [275, 482], [175, 520]], [[400, 320], [300, 375], [170, 440], [95, 505]],
    [[700, 520], [840, 650], [935, 730], [975, 850]], [[560, 560], [390, 620], [325, 760], [210, 882]]),
};
const DOWN: Painting<Joint> = {
  url: url('defeat'), marks: [[512, 545, 36], [610, 440, 38], [410, 742, 14], [690, 500, 30], [610, 660, 26], [440, 480, 30]],
  loose: [{ from: [640, 790], to: [860, 790], thick: 60, on: 'shinNear' }, { from: [840, 830], to: [860, 800], thick: 34, on: 'shoeNear' }],
  joints: joints([770, 560], [500, 470], [450, 600], [360, 690], [790, 780], [[530, 540], [580, 730], [430, 810], [280, 860]], [[340, 540], [290, 700], [200, 770], [70, 790]],
    [[800, 600], [650, 780], [860, 720], [910, 790]], [[790, 560], [660, 740], [850, 690], [900, 740]]),
};
const PAINTED = [LOOSE, GUARD, RAISED, LANDED, DOWN] as const, LANDED_IS = 3, DOWN_IS = 4;
export const fetchPrizefighter = async (): Promise<void> => { await Promise.all(PAINTED.map((p) => fetchPainted(p.url))); };

type Pose = Record<Joint, At>;
const NAMES = Object.keys(LOOSE.joints) as Joint[];
const ARMS = (['Near', 'Far'] as const).map((s) => [`shoulder${s}`, `elbow${s}`, `wrist${s}`, `fist${s}`] as const);
const ABOVE = NAMES.filter((j) => !/^(knee|ankle|toe)/.test(j)), BACK = ABOVE.filter((j) => !/^(hip|sash|pelvis)/.test(j));

/** From one pose to another: his arms swing about their joints, as long as they are in the painting they are for (`own`) and `arms` of the way, and all else goes straight there. */
function between(a: Joints<Joint>, b: Joints<Joint>, t: number, own: Joints<Joint>, arms = t): Pose {
  const all = Object.fromEntries(NAMES.map((j) => [j, [mix(a[j][0], b[j][0], t), mix(a[j][1], b[j][1], t)]])) as unknown as Pose;
  for (const arm of ARMS) for (let i = 1; i < arm.length; i++) {
    const [p, q] = [arm[i-1]!, arm[i]!], way = (x: Joints<Joint>): number => Math.atan2(x[q][1]-x[p][1], x[q][0]-x[p][0]), by = way(b)-way(a);
    const turned = way(a)+Math.atan2(Math.sin(by), Math.cos(by))*arms, long = Math.hypot(own[q][0]-own[p][0], own[q][1]-own[p][1]);
    all[q] = [all[p][0]+Math.cos(turned)*long, all[p][1]+Math.sin(turned)*long];
  }
  return all;
}
/** Turns some of his joints about one of them, with the clock. */
function turn(p: Pose, about: Joint, some: readonly Joint[], by: number): void {
  const [x, y] = p[about], [c, s] = [Math.cos(by), Math.sin(by)];
  for (const j of some) { const [a, b] = [p[j][0]-x, p[j][1]-y]; p[j] = [x+a*c-b*s, y+a*s+b*c]; }
}
const move = (p: Pose, some: readonly Joint[], across: number, down: number): void => { for (const j of some) p[j] = [p[j][0]+across, p[j][1]+down]; };
/** The one of three at `s`, from 0 to 2. */
const of = (three: readonly [number, number, number], s: number): number => (s < 1 ? mix(three[0], three[1], s) : mix(three[1], three[2], s-1));
/**
 * How far one painting's limbs are on the way to the next's (`next`: that one's own), `t` of the way there. Each stays near its own pose,
 * slowly out of it and slowly into it, and the one takes the other's place half way within a frame or two (`gives`): any
 * further towards each other and the arms of both are torn.
 */
const OFF = .16;
const nears = (t: number, next: boolean, off = OFF): number => (next ? 1-off*Math.min(1, (1-t)*2) : off*Math.min(1, t*2));
/** The same of his way back from a blow. Nothing hurries him then: he gets up out of his lunge over some pictures, and is not all the way up as the other painting takes over. It is his trunk and his legs that do it: his arms would tear. */
const HOME = .45;
const gives = (t: number): number => T.MathUtils.smoothstep(t, .45, .55);
/** How far each arm goes back about its shoulder as he draws back for his blow, by how he stands, the near one first: with his fists hanging, till his elbows are behind him. Much further and the near one is torn at the armpit. */
const DRAWN = [[-.65, -.36, .24], [-1, -.22, .24]] as const;
/** And how far he bends it at the elbow with that, by how he stands: both fists that hung are at his hips then. */
const BENT = [1.5, .3, 0] as const;
/** How far he leans back with it, by how he stands. */
const LEANS = [2, 1, 1] as const;

export function prizefighter(key: string) {
  const root = new T.Group(), base = group(root, 0, -.5, 0), him = puppet(LIMBS, PAINTED, FRAME);
  root.name = key; base.add(him.root);

  /** How far up he stands now, and when that was. He gets up over a moment, and is there at once on a stage that stands still. */
  let stood = Number.NaN, at = 0;
  const share = (thing: string): number => { const f = asked.get(thing); return f !== undefined && 'at' in f ? f.at : 0; };
  const stands = (t: number): number => {
    const to = upAt(share(HIS.blow)), by = t-at;
    stood = Number.isNaN(stood) || t === 0 || by < 0 || by > 1 ? to : stood+(to-stood)*(1-Math.exp(-by*5));
    at = t;
    return stood;
  };
  /** How far back he has drawn for the blow he is in: his fists stay there until the painting of him striking takes over, or they hung again for a picture on their way out. */
  let deep = 0;
  /** `a`: into his blow, -1 drawn back for it to 1 as it lands; `h`: into being hit. */
  function pose(name: Move, t: number, a = +(name === 'attack'), h = +(name === 'hit'), _trick: unknown = null, steps: Steps | null = null): void {
    if (t < at || t-at > 1) deep = 0;
    const s = stands(t), hurt = share(HIS.hurt);
    him.lamp.value = s/2; him.hurt.value = hurt;
    base.scale.setScalar((1+LARGER*s/2)/(1+LARGER)/TALL);
    if (name === 'defeat') { PAINTED.forEach((_, n) => him.lay(n, +(n === DOWN_IS), DOWN.joints)); return; }
    const on = name === 'recover' ? .3 : Math.min(1.1, Math.abs(a)), into = a > 0 ? on : 0, far = gives(into);
    deep = a < 0 ? Math.max(deep, on) : into > 0 && far < 1 ? deep : 0;
    const first = s < 1 ? 0 : 1, next = gives(s-first);
    const back = deep*(1-far);
    PAINTED.forEach(({ joints: own }, n) => {
      const struck = n === LANDED_IS, off = deep === 0 ? HOME : OFF, there = Math.min(1, into);
      const share = struck ? far : n === first ? (1-next)*(1-far) : n === first+1 ? next*(1-far) : 0;
      const stance = between(PAINTED[first].joints, PAINTED[first+1]!.joints, nears(s-first, n > first), own);
      him.lay(n, share, moved(into > 0 ? between(stance, LANDED.joints, nears(there, struck, off), own, struck && deep === 0 ? 1 : nears(there, struck)) : stance, struck ? 0 : back));
    });
    /** `back`: how far this painting of him is drawn back; the one of him striking never is. */
    function moved(p: Pose, back: number): Pose {
      // He breathes, harder the more he has taken. His fists swing a little where they hang, and circle once they are up; the end of his sash goes with him.
      const still = 1-Math.min(1, Math.abs(a)), breath = Math.sin(t*(1.9+1.3*hurt))*(2.4+4*hurt);
      move(p, BACK, 0, -breath); move(p, ['shoulderNear', 'elbowNear', 'shoulderFar', 'elbowFar'], 0, -breath*.5);
      turn(p, 'neck', ['crown'], .012*Math.sin(t*.9));
      ARMS.forEach(([shoulder, elbow, wrist, fist], i) => {
        turn(p, shoulder, [elbow, wrist, fist], .022*Math.sin(t*1.3+i*2)*still);
        turn(p, elbow, [wrist, fist], .05*Math.sin(t*2.4+i*2.2)*still*Math.min(1, s));
        turn(p, shoulder, [elbow, wrist, fist], of(DRAWN[i]!, s)*back);
        turn(p, elbow, [wrist, fist], of(BENT, s)*back);
      });
      turn(p, 'pelvis', ['sash'], .03*Math.sin(t*1.6)+.12*back+.1*h);
      // Drawn back he sits down on his back leg.
      move(p, ABOVE, 24*of(LEANS, s)*back, 12*back); turn(p, 'pelvis', BACK, .13*of(LEANS, s)*back);
      // He takes a blow on his chest, and his heels stay where they are.
      move(p, ABOVE, 16*h, 5*h); turn(p, 'pelvis', BACK, .15*h); turn(p, 'neck', ['crown'], .24*h);
      if (steps !== null) for (const [side, name_] of [[-1, 'Far'], [1, 'Near']] as const) {
        // In the units his steps are in, a hundred to a tall person.
        const unit = TALL/149, ankle = p[`ankle${name_}`], foot: [number, number, number] = [(ankle[0]-FRAME.middle)/unit, (FRAME.sole-ankle[1])/unit, 0], was = [...foot] as const, knee = treads(steps, side, foot);
        move(p, [`ankle${name_}`, `toe${name_}`], (foot[0]-was[0])*unit, (was[1]-foot[1])*unit);
        move(p, [`knee${name_}`], (foot[0]-was[0])*unit*.5+knee[0]*unit, -knee[1]*unit);
      }
      return p;
    }
  }
  const animate = (t: number, a: number, h: number): void => pose('idle', t, a, h);
  animate(0, 0, 0);
  // His place is the height he stands at once he is up, however he stands now.
  const rest = new T.Box3(new T.Vector3(-.5, -.5, -.3), new T.Vector3(.5, .5, .3));
  return { root, animate, pose, rest };
}
