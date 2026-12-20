import { receiver } from './receiver.ts';
import { heroGodsOf, KINDS } from '../shape.tsx';
import { sign } from './signs.ts';
import { changes } from './changes.ts';
import type { TrickMark } from './ui.ts';
import { batches } from './batches.ts';
import * as T from 'three';
import { harness, gauntlet, sabaton } from './armour.ts';
import { grasp, skeletalLimb, talus } from './bones.ts';
import { buildAt, weather, finish, crack, group, box, egg, loft, rod, ring, both, v, type Pt } from './materials.ts';
import { payWagon } from './world.ts';
import { P, random, step as defaultStep, type Step } from './palette.ts';
import { beast, human, bell, skull } from './heads.ts';
import { board, cart, wheel, glaive, hammer, rifle, cleaver, hook, blackSword, pistolAndWhistle } from './props.ts';
import { dress } from './costume.ts';
import { ride, swing, blend, type Move } from './poses.ts';

/**
 * Silhouettes at play size, from the feet up.
 * Scuff crouches between her wheels, with the satchel and ponytail trailing.
 * Velvet is one long upright stroke, hem just above a hovering deck.
 * Wheels wears a short shawl, with an upright cart at her side.
 * The forward slash of a bayonet crosses each Levy's flared, muddy coat.
 * On the Unbending a low bell rises out of a wall of close-set iron slabs.
 * The Attendant's long, sharp leaf of light towers over a thin coat and skull.
 * Alabaster breaks that rank with white tails and an empty, raised glove.
 * Greedyguts pitch their weight into an underslung jaw and a cleaver.
 * The Bailiff repeats the curve of the horns in the hooks and barbed tail.
 */
export const aliases: Record<string, string> = {
  holder: 'receiver', villain: 'velvet', mentor: 'wheels', hero: 'scuff', player: 'scuff', trooper: 'levy', sergeant: 'levy', front_trooper: 'levy', deep_trooper: 'levy',
  knight: 'unbending', knight_captain: 'unbending', oathless: 'unbending', crater_attendant: 'attendant',
  deep_attendant: 'attendant', lord: 'alabaster', brute: 'greedygut', cook: 'greedygut',
  // T4 r4 (2026-12-20): the pack's foe ids since its Bailiff became one a god (LN617) and the Last Park's rails' Bailiffs
  // (LN633) stand as the built Bailiff; his god's sign on him is the look's to draw.
  bailiff_spin: 'bailiff', bailiff_grind: 'bailiff', bailiff_hands: 'bailiff', bailiff_flip: 'bailiff', rails_bailiff: 'bailiff',
};
const dyes: Record<string, number> = { scuff: P.teal, velvet: P.velvet, wheels: P.sulphur, levy: P.drab, unbending: P.iron,
  attendant: P.blue, alabaster: P.alabaster, greedygut: P.green, bailiff: P.purple };

function limb(parent: T.Object3D, c: number, r: number, arm: boolean, lower: boolean, heavy: boolean) {
  const g = group(parent);
  loft(g, c, [[0, r*.88, r*.89], [2, r*1.04, r], [5, r, r], [9, r*.91, r*.92], [13, r*.82, r*.85],
    [15, r*.93, r*.96], [17, r*.81, r*.88], [20, r*.79, r*.81]], heavy ? .61 : .91, heavy ? .006 : .039);
  if (heavy) box(g, c, 0, .5, 0, r*1.9, r*1.53, r*1.8, 1.74);
  else egg(g, c, 0, 1, 0, r*.92, r*.89, r*.93);
  if (heavy) {
    for (const y of [3, 16]) loft(g, P.nickel, [[y-1, r*1.08, r*1.08], [y+.63, r*1.1, r*1.1], [y+1, r*.99, r]], .62);
    box(g, P.iron, 0, 10, r*.89, 1.55*r, 15, 2, .65);
    for (const s of both) for (const d of both) egg(g, P.brass, s*r*.55, 10+d*5, r+.17, .57);
  } else if (lower) {
    const cuff = arm ? c === P.teal ? P.moss : c === P.alabaster ? P.aged : P.boot : P.hide;
    loft(g, cuff, [[15, r*.95, r*.97], [18, r*.89, r*.91], [20, r*.89, r*.91]]);
    if (arm) ring(g, P.brass, 0, 16, 0, r*.94, .28, true);
  }
  return g;
}
const up = new T.Vector3(0, 1, 0);
function join(g: T.Group, a: Pt, b: Pt) {
  const dir = v(b).sub(v(a)); g.position.set(...a);
  g.scale.y = dir.length()/20;
  g.quaternion.setFromUnitVectors(up, dir.normalize());
}

function hand(g: T.Group, c: number, open: boolean, size: number) {
  g.scale.setScalar(size);
  box(g, c, 0, 0, 0, 5.41, 6.67, 4.6, 1.45);
  for (let i = 0; i<4; i++) {
    if (open) {
      const x = i*1.42-2.16;
      rod(g, c, [x, -1.71, 0], [x*1.47, -6.83+Math.abs(i-1), 1.13], .94, .74);
      rod(g, c, [x*1.47, -6.83+Math.abs(i-1), 1.13], [x*1.6, -7.96+Math.abs(i-1), 2.43], .74, .53);
      egg(g, c, x*1.47, -6.83+Math.abs(i-1), 1.13, .75);
    } else {
      box(g, c, -.83, 2.29-i*1.51, 1.81, 4.86, 1.56, 3.03, .61);
      egg(g, c, -2.67, 2.21-i*1.48, .65, 1.19, .8, 1.69);
      if (c === P.nickel || c === P.bronze) box(g, P.iron, -.85, 2.22-i*1.51, 3.29, .31, 1.31, .23, .08);
    }
  }
  egg(g, c, 2, 1.67, 1, 1.32);
  rod(g, c, [2, 1.67, 1], [open ? 4.6 : 1.72, open ? -2.62 : -1.78, 3.44], 1.25, 1.03);
}

function boot(p: T.Group, sport: boolean, heavy: boolean, hoof: boolean, canvas=false) {
  if (hoof) {
    for (const s of both) box(p, P.horn, s*2.37, -.07, 2, 4.28, 8.84, 14, 1.25, .11*s);
    return;
  }
  if (!sport) {
    loft(p, heavy ? P.nickel : P.boot, [[1, 4.86, 6, 0, 1], [4, 4.74, 4.98], [7, 4.6, 4.89], [10, 5.3, 5.51]], .78);
    ring(p, heavy ? P.iron : P.hide, 0, 8, 0, 5.23, .75, true);
    for (let i = 0; i<3; i++) rod(p, heavy ? P.steel : P.bronze, [-3.8, 3+i*.91, 7-i], [3.8, 3+i*.91, 7-i], .37);
  }
  box(p, sport ? P.gum : P.tyre, 0, -3, 2, 10, 2.2, 17.24, .89);
  box(p, sport ? P.wax : P.nickel, 0, -2, 2, 10.14, 1.09, 17.34, .51);
  box(p, heavy ? P.iron : P.boot, 0, .06, 2, 9.87, 5, 16.92, 2.4);
  box(p, heavy ? P.nickel : P.hide, 0, 2.62, -1, 9.36, 6, 10, 1.1);
  if (heavy) box(p, P.iron, 0, 1, 6, 11, 5, 11, 1);
  if (sport) {
    box(p, canvas ? P.ash : P.moss, 0, 2, 3, 9.75, 3, 8, 1.25);
    for (let i = 0; i<4; i++) rod(p, P.wax, [-3.45, 4-i*.26, 3+i], [3.45, 4.46-i*.28, 3+i], .33);
  }
}

function wagonRig(step: Step) {
  const root = new T.Group(), hull = payWagon(root);
  root.name = 'enemy/pay_wagon';
  hull.position.y = -.5;
  hull.scale.setScalar(1/198);
  const cannon = hull.getObjectByName('cannon')!;
  const pose = (move: Move, t: number, a = +(move==='attack'), h = +(move==='hit')) => {
    const down = move === 'defeat';
    const kick = move === 'recover' ? .16 : a;
    hull.rotation.set(0, .38-kick*.24, down ? -.24 : h*-.29+.044*kick);
    hull.position.y = -.5 + 85*Math.abs(Math.sin(hull.rotation.z))/198;
    hull.position.x = .08*h;
    cannon.position.x = kick*31;
    cannon.rotation.z = down ? .29 : -.125+.22*kick-.23*h+.02*Math.sin(t*1.31);
  };
  const animate = (t: number, a: number, h: number) => pose('idle', t, a, h);
  animate(0, 0, 0);
  if(step==='beyond') finish(root,0,step);
  batches(hull,[cannon],true);
  return { root, pose, animate };
}

export function makeCast(key: string, rank = 0, step: Step = defaultStep, close = false, gods: readonly TrickMark[] = []) {
  return buildAt(close ? 'close' : 'stage', () => buildCast(key,rank,step,gods));
}
function buildCast(key: string, rank: number, step: Step, gods: readonly TrickMark[]) {
  const blessings = heroGodsOf(key);
  const raw = blessings ? 'player' : key.split('/').pop()!, name = aliases[raw] ?? raw;
  // The prints pass their marks separately. In a fight they travel on the art key.
  if (blessings?.length) gods = blessings;
  if (name === 'bailiff' && raw !== 'bailiff') gods = KINDS.filter(kind => raw === 'bailiff_' + kind);
  if(name==='receiver') return receiver(key);
  if (raw === 'pay_wagon') return wagonRig(step);
  const id = dyes[name] !== undefined ? name : 'plain';
  const scuff = id === 'scuff', dealer = id === 'velvet', old = id === 'wheels', guard = id === 'attendant', lord = id === 'alabaster',
    knight = id === 'unbending', brute = id === 'greedygut', devil = id === 'bailiff', levy = id === 'levy', heavy = knight || brute;
  const dye = dyes[id] ?? P.slate, variant = raw === 'sergeant' || raw === 'front_trooper';
  const cap = raw === 'deep_attendant', sore = raw === 'deep_trooper';
  const root = new T.Group(), base = group(root, 0, -.5, 0), body = group(base), head = group(body);
  root.name = key; head.name='crown';
  base.scale.setScalar(1/(knight ? 101 : brute ? 100 : devil ? 110 : dealer ? 100 : scuff ? 94 : old ? 98 : 97));
  const stature=(raw==='cook'?1.5:raw==='knight_captain'?1.14:lord?1.09:1)*(knight && step==='beyond'?1.065:1);
  base.scale.multiplyScalar(stature);
  const bone = guard || lord;
  const coat = group(body);
  // A file of soldiers shares the drill but not the fit of their gear.
  const fit = Math.sin(rank*2.41), turn = Math.sin(rank*4.04);
  dress(coat, id, dye, raw, rank);
  const mantle = coat.getObjectByName('mantle');
  const bib = coat.getObjectByName('bib');
  if (raw==='sergeant') pistolAndWhistle(coat);
  if (levy || raw==='crater_attendant') {
    const r=random(600);
    const deep=raw==='front_trooper';
    for (let i=0;i<(deep ? 169 : 72);i++) {
      const y=-34+(deep?56:12)*r()**1.76;
      const x=(1-2*r())*(y<-8?15:11), scale=.4+r()**2*1.36;
      egg(coat,i%3?P.clay:P.stain,x,y,(y<-8?12:10)+r(),scale,scale*(.85+r()),.65);
    }
  }
  coat.scale.x = scuff ? .748 : levy ? .83 : dealer ? .80 : devil ? .84 : brute ? 1.1 : 1;
  if (scuff) coat.scale.y = 1.045;
  base.scale.x *= knight ? 1.095 : brute ? 1.04 : devil ? .89 : lord ? .77 : guard ? .92 : 1;
  if (knight) bell(head);
  else if (guard || lord) skull(head, lord);
  else if (brute || devil) beast(head, devil);
  else human(head, id, variant, raw==='front_trooper');
  if(cap){
    loft(head,P.dusk,[[3,7.2,7.4],[6,7.4,7.6],[9,10,10],[11,7,8]],.88,.03);
    loft(head,P.aged,[[4,7.6,7.7],[5.5,7.68,7.86]]);
    egg(head,P.boot,0,3.66,6,7.73,.74,6);
  }
  head.scale.setScalar(brute ? 1.24 : scuff ? .76 : dealer ? .86 : knight ? .665 : bone ? .715 : devil ? .85 : old ? 1.035 : .785);
  if (levy || knight) {
    head.scale.y *= 1+fit*(knight ? .078 : .117);
    head.scale.x *= 1-fit*.052;
  }
  const deck = scuff || dealer ? board(base, dealer) : null;
  if (dealer) deck!.scale.setScalar(.98);
  if (old) cart(base).position.set(-64, 0, 0);
  const weapon = group(base), second = group(base);
  if (guard) glaive(weapon);
  if (knight) (raw==='oathless' ? blackSword : hammer)(weapon);
  if(raw==='cook') crack(weapon,[[-22,32,3],[-15,36,3],[-14,32,3],[-7,28,3],[-9,23,3],[2,18,3]],1.19);
  if (levy) rifle(weapon);
  if (brute) cleaver(weapon);
  if (devil) {
    hook(weapon); hook(second); second.scale.set(.81, .81, .81);
    if(gods[0]) {
      const cut=sign(weapon,gods[0],10.4);
      cut.position.set(-1.18,38.55,4.3);
      cut.rotation.z=-.35;
    }
  }
  const sides = both.map(s => {
    const ar = old ? 3.27 : brute ? 10.32 : scuff ? 3.83 : dealer ? 2.79 : devil ? 4.77 : 4.58;
    const lr = old ? 3.87 : brute ? 9.74 : scuff ? 3.86 : dealer ? 3.14 : 4.85;
    function part(arm: boolean, lower: boolean) {
      if (dealer) {
        const fabric=group(base);
        const r=arm ? ar : lr;
        loft(fabric,arm ? P.velvet : P.shadow, [[-.9,r*.71,r*.72],[.3,r,r],[4,r*1.04,r],[14,r*.87,r*.91],
          [18,r*.92,r*.96],[20.7,r*.81,r*.87]],.95,.025);
        if(arm) {
          // A soft worn patch follows the sleeve, with no metal cuff.
          egg(fabric,P.silk,0,lower?1:2,.4,r*.98,r*1.13,r*.98);
          if(lower) loft(fabric,P.velvet,[[17,r,r],[20,r*.93,r*.93]],.93,.034);
        }
        return fabric;
      }
      if (knight) return harness(base, arm, lower);
      if (bone) return skeletalLimb(base, arm, lower, lord);
      const c = arm ? (old ? P.slate : brute && lower ? P.scrap : dye) : brute ? P.iron : lower ? P.boot : P.asphalt;
      return limb(base, c, (arm ? ar : lr)*(lower ? .91 : 1), arm, lower, brute && (!arm || lower));
    }
    const leg = part(false, false), shin = part(false, true);
    const sleeve = part(true, false), fore = part(true, true);
    const fist = group(base), shoe = group(base);
    if (knight) gauntlet(fist);
    else if (guard && !cap) {
      grasp(group(fist), true);
      if (s>0) grasp(group(fist), false);
    }
    else hand(fist, lord || cap ? P.wax : brute ? P.green : devil ? P.bruise : old || dealer ? P.skin : P.boot,
      scuff || dealer || lord || id === 'plain' || (old && s>0), old ? .787 : brute ? 2.07 : dealer ? .72 : scuff ? .86 : 1.17);
    if (scuff) {
      egg(fore, P.teal, 0, 0, 0, 3.86, 3.77, 3.81);
      loft(fore,P.clay,[[16,3.79,3.78],[19.2,3.67,3.69]],.88,.08,1.2);
      const patch = group(sleeve, 0, 10, ar*.97);
      box(patch, s === 1 ? P.moss : P.khaki, 0, 0, 0, 5.93, 6.67, 1.37, .48, .12);
      for (let i = -2; i <= 2; i++) rod(patch, P.wax, [i, -3, .42], [i, -2.4, .63], .12);
      // A frayed tear, turned outward over the point of the elbow.
      egg(sleeve, P.moss, 0, 17.87, 3.42, 3.37, 3.22, 1.95);
      egg(sleeve, P.scar, 0, 18.17, 4.83, 2.58, 1.62, .79, -.31);
      for (let i = -2; i<3; i++) {
        rod(sleeve, P.moss, [i, 16.14, 4.78], [i+.19, 17.41-i*.26, 5.61], .16, .053);
        egg(sleeve, P.lip, i*.61, 18+Math.sin(i*2)*.78, 5.5, .29, .26, .21);
      }
      box(shin, P.rubber, 0, 1, 4.54, 9.61, 9.96, 4.68, 1.98);
      box(shin, P.asphalt, 0, 1, 6.7, 6.31, 6.54, 1.54, .68);
      for (const y of [4, 16]) ring(shin, P.rubber, 0, y, 0, y === 4 ? 5.77 : 5.23, .74, true);
    }
    if (brute) for (let j = 0; j<3; j++) {
      rod(sleeve, P.darkGreen, [-5, 8+j*2, 8.33], [4, 5+j*2, 8.93], .71, .18);
      rod(sleeve, P.lightGreen, [-5, 8.48+j*2, 8.26], [4, 5.48+j*2, 8.97], .29, .1);
    }
    if (old) {
      shin.visible = false; wheel(shoe, 0, 0, 0, 4.13);
      rod(shoe, P.bronze, [0, 0, 0], [0, 21, 0], 1.52);
      rod(shoe, P.steel, [0, 3, 1], [0, 15, 1], .93);
      box(shoe, P.hide, 0, 19, 0, 7.3, 7, 7.3, 2);
      for(const y of [6,14,17]) rod(shoe,P.nickel,[0,y,0],[0,y+1,0],y===17?4.24:2.15);
      for(const d of both) rod(shoe,P.steel,[0,0,d*2.54],[0,7,0],.79);
      egg(shoe,P.brass,0,0,2.98,1.08);
    } else if (knight) sabaton(shoe);
    else if (bone) talus(shoe);
    else boot(shoe, scuff || dealer, brute, devil, dealer);
    if(sore) {
      for(let j=0;j<5;j++) {
        const strip=ring(shoe,P.linen,0,.5+1.93*j,j?0:2,5.51,1.44,true);
        strip.scale.y=j?.99:1.55; strip.rotation.z=.19*Math.cos(j*2);
      }
    }
    if (dealer) {
      shoe.scale.set(.79,1,.92);
      box(shoe,P.aged,0,-1.38,2.2,10.34,1.14,17.28,1);
      for(let j=0;j<4;j++) rod(shoe,P.linen,[-2.6,3.8-.16*j,3+j],[2.6,3.7-.16*j,4+j],.21);
    }
    if (brute) shoe.scale.set(1.52, 1.68, 1.15);
    if (!heavy && !scuff && !dealer && !old && !bone) shoe.scale.set(.91, 1, .82);
    return { s, leg, shin, sleeve, fore, fist, shoe };
  });

  const marks=scuff ? changes(base,head,sides,gods) : undefined;
  function pose(move: Move, t: number, a = +(move==='attack'), h = +(move==='hit')) {
    // The planted heel takes the blow. Rotate the pelvis, weapons and feet
    // together before the spine recoils and the arms open out.
    const heel = knight ? 25 : brute ? 26.5 : sore ? 22.5 : levy ? 15.5 : devil ? 18 : bone ? 12 : 11;
    const rock = -h*(levy ? .97 : knight ? .46 : scuff || dealer ? 0 : .61);
    base.rotation.set(0,move === 'spin' ? Math.PI*4*t : 0,rock);
    base.position.x = heel*base.scale.x*(1-Math.cos(rock));
    base.position.y = -.5-heel*base.scale.x*Math.sin(rock);
    const idle = Math.sin(t*2.38), fall = move === 'defeat', sit = move === 'sit';
    const perch=devil && sit, hang=dealer && move==='hang';
    const drop = fall && !scuff && !old && !dealer;
    const k = move === 'recover' ? .24 : a;
    // The folds gather as the body drops. The cloak trails the shoulder
    // when the captain rocks back, keeping the long hem above the heel.
    if (mantle) {
      mantle.scale.y = drop ? .66 : 1 - .075*k - .18*h;
      mantle.rotation.z = 1.36*h;
    }
    if (bib) {
      bib.scale.y = drop ? .57 : 1 - .177*k;
      bib.rotation.x = -.31*k;
    }
    const [pelvis, bank, yaw, center, pitch, roll, left, right] = ride(move, t, a, h);
    const weight = bone ? 14 : levy ? 12 : devil ? 12 : 10;
    const stride = move === 'march' ? Math.sin(t*Math.PI*2) : 0;
    const hipY = perch ? 34 : dealer ? sit ? 44 : 55 : old ? 41 : brute ? 43 : bone ? 52 : 49;
    const crouch = brute ? 30.1 : knight ? 31.6 : levy ? 31 : 36;
    const dip = sore ? 2.5 : raw === 'crater_attendant' ? 4.2 : 6;
    const hips = drop ? crouch : hipY-(sore ? 4+idle*1.4 : 0)+idle*.56+Math.abs(stride)*1.35-dip*k-3*h;
    const facing = perch ? -.36 : old ? .27 : sit ? .78 : dealer ? .36 : brute ? -.51 : knight ? -.38 : bone ? -.38 : -.58;
    const lean = perch ? .137 : brute ? .31 : old ? -.116 : sit ? -.15 : dealer && move === 'roll' ? -.24 : lord ? .151 : dealer ? -.04 : knight ? .049 : sore ? .324 : .098;
    body.position.set(drop ? 5 : -k*11+h*6, hips, 0);
    body.rotation.set(.049, facing, drop ? 1.04 : lean+k*(brute?.265:sore?.257:.41)-h*.36, 'ZXY');
    if (dealer && !sit) {
      // Settle onto the back foot, with the free knee turned in.
      body.position.x -= 3.35;
      body.rotation.z -= .057;
    }
    if(dealer && !sit && (hang||k||h)){
      body.position.set(-3-13*k+8*h,hang?51:55+9*k+6*h,0);
      body.rotation.set(hang?.42:.11,hang?-.62:-.44,hang?.19:.49*k-.58*h,'ZXY');
    }
    if (scuff) {
      // Lengthen the standing leg without shifting the board or hand targets.
      pelvis[1] += Math.min(3, Math.max(0, (pelvis[1]-center[1]-20)*.24));
      body.position.set(...pelvis);
      body.rotation.set(.15, yaw, bank, 'ZXY');
    }
    head.position.set(0, brute ? 38 : knight ? 42 : old ? 38.3 : scuff ? 41.8 : bone ? 40 : 38, brute ? 14 : old ? 4 : knight ? 6 : lord ? 7 : 3);
    const skating = move === 'roll' || move === 'idle';
    const chin = fall ? .58 : scuff ? (skating ? -.045 : .13) : brute ? .21 : .07;
    const gaze = scuff ? 1.05-yaw+(move === 'spin' ? .26 : skating ? -.21 : 0)
      : sit ? -.32 : dealer ? .105 : old ? .21 : lord || guard ? -.15 : -.28;
    head.rotation.set(chin+idle*.026-h*.24+fit*.06, gaze+.37*turn, -body.rotation.z*.59+h*.34);
    if(hang) {
      head.position.set(-2,36.1,6.7);
      head.rotation.set(.58,.08,.17);
    }
    if (deck) {
      if (scuff) { deck.position.set(...center); deck.rotation.set(roll, move === 'spin' ? yaw+.23 : -.15, pitch, 'ZYX'); }
      else { deck.position.set(sit ? 18 : 0, sit ? 17 : 11.8+idle*.62, sit ? 18 : 0); deck.rotation.set(0, sit ? .5 : -.16, sit ? .047 : 0); }
      if(dealer && !sit && (k||h||hang)){
        deck.position.set(-10*k+9*h,11.8+20*k+14*h,0);
        deck.rotation.set(.18*k,-.2,-.42*k+.26*h,'ZXY');
      }
      deck.updateMatrix();
    }
    body.updateMatrix();
    const point = (x: number, y: number, z: number): Pt => v([x, y, z]).applyMatrix4(body.matrix).toArray();
    const [grip, stance] = swing(id, k, h);
    const brace = sore ? (1-k)*(1-h) : 0;
    if(brace){
      grip[0]+=(-23-grip[0])*brace;
      grip[1]+=(21.6-grip[1])*brace;
    }
    const tilt = stance*(1-brace)+.1*brace+(1-k)*fit*(knight ? .19 : .231);
    // The knee comes down and the weapon turns flat in the foremost hand.
    if (drop) {
      grip[0] = -31;
      grip[1] = brute ? 25 : knight ? 24 : devil ? 26 : 10.3;
    } else grip[1] += idle*.48+Math.abs(stride)*1.47;
    if(perch) grip.splice(0,3,-26,34,24);
    weapon.position.set(...grip);
    weapon.rotation.z = drop ? Math.PI/2 : tilt+idle*.016;
    weapon.updateMatrix();
    second.position.set(20-9*k+13*h, 34+22*k+17*h, 11); second.rotation.z = -.58+1.22*k-.65*h;
    if(perch) second.position.set(20,31,23);
    for (const { s, leg, shin, sleeve, fore, fist, shoe } of sides) {
      const strideWidth = heavy ? 17.5 : devil ? 14 : old ? 7.5 : levy ? 9.5 : 10.5;
      const anchor: Pt = point(s*(heavy ? 11 : 6), 0, 0);
      const ankle: Pt = deck ? v([s*(dealer ? sit ? 7.8 : 9.2 : 18), 5+(move === 'flip' ? 22+s*3 : 0), dealer ? -s*1.32 : 0]).applyMatrix4(
        move === 'flip' ? new T.Matrix4().makeTranslation(...center) : deck.matrix).toArray() :
        [s*(strideWidth+6*k), heavy ? 6.89 : devil ? 4.57 : 4.12, -s*3];
      if(sore && s>0){ ankle[0]+=7; ankle[1]+=4.5*(1-Math.min(1,h*7)); }
      if(h && s<0 && !deck) { ankle[0]-=h*(levy?12:6); ankle[1]+=h*(levy?13:3); }
      if (move === 'march') {
        ankle[0] = s*(6+12*stride);
        ankle[1] += Math.max(0, s*Math.cos(t*Math.PI*2))*6;
        ankle[2] = -s*6;
      }
      if(perch) ankle.splice(0,3,s*13-6,s>0?11:5,17);
      const knee: Pt = blend(anchor, ankle, .5);
      knee[0] += scuff ? s*(5+Math.max(0, 46-pelvis[1])*.28)+4 : dealer ? 3 : bone || levy ? -1-k*7 : -5-k*6;
      knee[1] += scuff ? Math.max(0, 34-(pelvis[1]-center[1]))*.43 : 0;
      knee[2] += scuff ? 8 : levy || bone ? 1.2 : 4;
      if (drop) {
        knee[0] = s > 0 && heavy ? ankle[0]-5 : knee[0]-(s > 0 ? 14 : 6);
        knee[1] = s > 0 ? (heavy ? 15 : 6.5) : 22;
        if (s > 0 && heavy) knee[2] = ankle[2] + 3;
      }
      if (dealer) {
        knee[0] += (s>0 ? -3 : -2) + (move==='roll' ? 3 : 0);
        if (s>0) knee[2] += 4;
      }
      if(perch) {
        knee.splice(0,3,18*s-7,s>0?36:29,23);
      } else if (sit) {
        // Thigh runs along the seat, the back heel tucked beneath the rail.
        knee[0] = 18+s*5; knee[1] = 43-s; knee[2] = 16-s*4.5;
      }
      if (old) { knee[0] = ankle[0]; knee[1] = 24; }
      join(leg, anchor, knee); join(shin, knee, ankle);
      shoe.position.set(...ankle);
      shoe.rotation.set(0, scuff || dealer ? .64+s*.41 : old ? 0 : -.84+s*.28,
        scuff ? pitch : dealer && !sit ? deck!.rotation.z : sore && s>0 ? -.31*(1-Math.min(1,h*7)) : 0, 'ZXY');
      const shoulder = point(s*(brute ? 28 : knight ? 23 : scuff ? 9 : dealer ? 7.82 : weight), scuff ? 25 : 24, 0);
      let target: Pt;
      if (scuff) target = s<0 ? left : right;
      else if (old) target = s<0 ? [-17, 39, 3] : [13, 43, 8];
      else if (dealer) {
        if (sit) target = s<0 ? [9, 48, 19] : [21, 48, 10];
        else if(move==='roll') target=s<0 ? [-31,62,2] : [22,54,11];
        else if(hang) target=[s*14-10,41+s,12];
        else target=blend(blend(s<0 ? point(-9,5,3.8) : point(14,-7,7),
          s<0?[-34,49,15]:[12,89,8],k),s<0?[3,59,9]:[41,70,12],h);
      }
      else if (levy || knight) {
        const handAt=s<0 ? (levy?23:15)+brace*7 : brace*13;
        target=v([0,handAt,0]).applyMatrix4(weapon.matrix).toArray();
      }
      else if (s === -1) target = grip;
      else if (guard) target = blend([14, 44+idle, 14], v([0, -23, 0]).applyMatrix4(weapon.matrix).toArray(), k);
      else if (devil) target = second.position.toArray();
      else target = lord ? [4+9*h, 58+idle, 17] : brute ? [36-12*k, 26+19*k, 20] : [14-18*k, 44+idle+11*k, 14];
      if(h && s>0 && (bone || brute)) target=blend(target,[39,75,12],h);
      if (drop && s > 0 && !levy && !knight && !devil) target = [-1, 12, 20];
      let elbow = blend(shoulder, target, .52);
      elbow[0] += s*(scuff ? 4 : heavy ? 8 : levy ? 2 : 4)+(levy || knight ? 6 : 2);
      elbow[1] -= scuff ? 2 : levy || knight || lord ? 8 : 3;
      elbow[2] += scuff ? (s<0 ? 6 : -6) : s>0 ? 5 : -1;
      if (dealer) {
        if (sit) elbow = s<0 ? [-9, 52, 9] : [17, 53, 0];
        else if(move==='roll') elbow = s<0 ? [-19,69,-1] : [24,66,5];
        else if(hang) elbow=[s*12-10,55+s,10];
        else elbow=blend(blend(point(s<0?-22:12,s<0?10:8,-1),
          s<0?[-39,66,8]:[-4,79,1],k),s<0?[10,75,4]:[43,86,4],h);
      }
      join(sleeve, shoulder, elbow); join(fore, elbow, target);
      if (guard && !cap && s>0) {
        fist.children[0]!.visible = k>.66;
        fist.children[1]!.visible = k <= .66;
      }
      fist.position.set(...target); fist.position.z += scuff ? 1 : 2;
      fist.rotation.z = scuff ? Math.atan2(target[0]-elbow[0], elbow[1]-target[1])
        : dealer ? (sit ? .96 : hang ? s*.28 : k||h ? Math.atan2(target[0]-elbow[0],elbow[1]-target[1]) : s<0 ? .56 : -.15) : lord && s === -1 ? -k*1.31 : lord ? -.89 : drop ? Math.PI/2 : tilt;
    }
    marks?.update();
  }
  const animate = (t: number, a: number, h: number) => pose(scuff ? 'roll' : 'idle', t, a, h);
  animate(0, 0, 0);
  weather(base,100,raw==='front_trooper'?44:raw==='crater_attendant'?15:0);
  if(step==='beyond') finish(root,0,step);
  const joints:T.Object3D[]=[body,head,weapon,second,...(marks?.joints??[])];
  if (mantle) joints.push(mantle);
  if (bib) joints.push(bib);
  if(deck) joints.push(deck);
  for(const {s,leg,shin,sleeve,fore,fist,shoe} of sides){
    joints.push(leg,shin,sleeve,fore,fist,shoe);
    if(guard && !cap && s>0) joints.push(...fist.children);
  }
  batches(base,joints,true);
  return { root, animate, pose };
}
export type Cast = ReturnType<typeof makeCast>;
export function setPose(actor: Cast, move: Move, time = 0) {
  actor.pose(move, time, +(move === 'attack'), +(move === 'hit'));
}
