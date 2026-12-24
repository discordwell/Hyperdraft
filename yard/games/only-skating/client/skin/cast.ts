import { limb, join, hand, boot } from './limbs.ts';
import { belowRig } from './below/index.ts';
import { DIE, isBelow } from './below/names.ts';
import { partyRig, isParty } from './parties.ts';
import { receiver } from './receiver.ts';
import { prizefighter } from './prizefighter.ts';
import { heroGodsOf } from '../shape.tsx';
import { changes } from './changes.ts';
import type { TrickMark } from './ui.ts';
import { batches } from './batches.ts';
import { clockRig } from './clock.ts';
import * as T from 'three';
import { asked } from '../spot-play.ts';
import { GUNS_SHOWN } from '../../mechanics/line/spots-bosses.ts';
import { harness, gauntlet, sabaton } from './armour.ts';
import { skeletalLimb, talus } from './bones.ts';
import { buildAt, weather, finish, crack, group, box, egg, loft, rod, ring, both, v, type Pt, type XY } from './materials.ts';
import { payWagon } from './world.ts';
import { P, random, step as defaultStep, type Step } from './palette.ts';
import { beast, human, bell, skull } from './heads.ts';
import { board, cart, wheel, hammer, rifle, cleaver, pistolAndWhistle } from './props.ts';
import { dress } from './costume.ts';
import { bent, blend, ride, swing, treads, type Move, type Steps } from './poses.ts';
import { TALL, TREADS, type Stance } from './tricks.ts';

/**
 * Silhouettes at play size, from the feet up, of whoever has no body out of a file (bodies.ts): with his file here his
 * lines go out of this one. Scuff alone stays, unseen: her body goes where the joints of this one are (figures.ts).
 * She crouches between her wheels. Velvet is one long upright stroke, hem just above a hovering deck.
 * Wheels wears a short shawl, with an upright cart at her side.
 * On the Unbending a low bell rises out of a wall of close-set iron slabs.
 * Alabaster breaks that rank with white tails and an empty, raised glove.
 * The Cook pitches his weight into an underslung jaw and a cleaver.
 */
export const aliases: Record<string, string> = {
  holder: 'receiver', villain: 'velvet', mentor: 'wheels', hero: 'scuff', player: 'scuff', grimshaw: 'levy',
  knight: 'unbending', knight_captain: 'unbending', lord: 'alabaster', cook: 'greedygut',
};
const dyes: Record<string, number> = { scuff: P.teal, velvet: P.velvet, wheels: P.sulphur, levy: P.drab, unbending: P.iron,
  alabaster: P.alabaster, greedygut: P.green };

function wagonRig(step: Step) {
  const root = new T.Group(), hull = payWagon(root, false);
  root.name = 'enemy/pay_wagon';
  hull.position.y = -.5;
  hull.scale.setScalar(1/198);
  const cannon = hull.getObjectByName('cannon')!, chest = strongbox(hull), side = gunDeck(hull);
  const rests = restsOn(hull);
  let dead = false;
  const put = (t: number, kick: number, h: number, over: number) => {
    // A blow rocks it on its track and no more: it is as heavy as what is in it.
    const lean = h*-.085+.044*kick;
    const down = tips(over), z = lean*(1-Math.min(1,over*4))-down;
    hull.rotation.set(0, .38-kick*.24, z);
    // It goes over on whatever of it is lowest, and its track slides out from under it: it comes down where it stood, inside the gate.
    hull.position.y = -.5 + rests(-z)/198;
    hull.position.x = .03*h*(1-over) - 104*Math.sin(down)/198;
    cannon.position.x = kick*31;
    cannon.rotation.z = -.125+.22*kick-.23*h+.02*Math.sin(t*1.31)+.55*Math.max(0,over*3-2);
    chest.show(t, over);
    side.show(t, kick);
  };
  const pose = (move: Move, t: number, a = +(move==='attack'), h = +(move==='hit')) => put(t, move === 'recover' ? .16 : a, h, +(move === 'defeat'));
  const animate = (t: number, a: number, h: number, act?: { readonly name: string; readonly at: number } | null) => {
    if (act?.name === DIE) { dead = true; put(t, 0, 1-act.at, act.at); return; }
    put(t, dead ? 0 : a, dead ? 0 : h, +dead);
  };
  animate(0, 0, 0);
  if(step==='beyond') finish(root,0,step);
  batches(hull,[cannon,...chest.joints,...side.joints],true);
  group(cannon,-182,0,0).name='muzzle';
  return { root, pose, animate, plays: (name: string) => name === DIE };
}
/** When it goes, and when it is down, of its end: the two knocks of `boss.falls` (audio/patches.ts; beats.tsx `END`). */
const GOES = .4, LIES = .686;
/** How far a thing leaned over to its right has to be lifted for the lowest of it to lie on the ground it stood on, by the angle in radians. */
function restsOn(hull: T.Group): (angle: number) => number {
  const STEPS = 48, most = Math.PI/2, low = new Array<number>(STEPS+1).fill(0), at = new T.Vector3(), into = new T.Matrix4();
  hull.updateMatrixWorld(true); const back = hull.matrixWorld.clone().invert();
  hull.traverse((o) => {
    const p = (o as T.Mesh).geometry?.getAttribute('position');
    if (p === undefined) return;
    into.multiplyMatrices(back, o.matrixWorld);
    for (let i = 0; i<p.count; i++) { at.fromBufferAttribute(p as T.BufferAttribute, i).applyMatrix4(into); for (let k = 0; k<=STEPS; k++) { const a = most*k/STEPS; low[k] = Math.max(low[k]!, at.x*Math.sin(a)-at.y*Math.cos(a)); } }
  });
  // It stands in the ground by this much already.
  const stood = low[0]!;
  return (angle) => { const k = Math.min(STEPS, Math.abs(angle)/most*STEPS), i = Math.floor(k); return low[i]!+(low[Math.min(STEPS, i+1)]!-low[i]!)*(k-i)-stood; };
}
/** How far over it is, in radians, at `u` of its end: it hangs where the blow left it, goes, knocks, and gives a little once. */
const tips = (u: number): number => {
  const all = 1.46;
  if (u < GOES) return .29*Math.min(1,u*8);
  if (u < LIES) { const f = (u-GOES)/(LIES-GOES); return .29+(all-.29)*f*f*f; }
  return all-.05*Math.sin(Math.min(1,(u-LIES)*6)*Math.PI);
};

/** How many plates it hangs over its doors, and how long each takes over the wall and down. */
const PLATES = 7, OFF = .62, DOWN = .13, NEXT = .045, SLAM = .3;
/** How long one of its guns takes to run out, how far behind the last the next one is, and how far it goes. */
const RUNS = .22, AFTER = .07, OUT = 58;
/**
 * The guns behind its plates, in two rows on the side it turns to her: each lies inside until its plate is off, and then
 * runs out and stays, and kicks with every shot (spot-play.ts `guns`; mechanics/line/spots-bosses.ts `GUNS_SHOWN`).
 */
function gunDeck(hull: T.Object3D) {
  const deck = new T.Group(); hull.add(deck);
  const guns = Array.from({ length: GUNS_SHOWN }, (_, i) => {
    // The upper row first, from the front of it back: those are the ones no man stands before.
    const g = new T.Group(), x = -24, y = i%2 === 0 ? 128 : 88, z = 42-Math.floor(i/2)*21; g.name = 'gun'; deck.add(g); g.position.set(x, y, z);
    rod(g, P.iron, [0, 0, 0], [-56, 0, 0], 7.6, 6.2);
    for (const at of [-30, -44]) rod(g, P.nickel, [at, 0, 0], [at-3, 0, 0], 8.4);
    rod(g, P.bronze, [-52, 0, 0], [-59, 0, 0], 8.8);
    rod(g, P.fissure, [-59, 0, 0], [-59.8, 0, 0], 5);
    return { g, x, out: false, since: -9 };
  });
  weather(deck, 198);
  const show = (t: number, kick: number) => {
    const share = asked.get('guns'), count = share !== undefined && 'at' in share ? Math.round(share.at*GUNS_SHOWN) : 0;
    let next = 0;
    for (const [i, gun] of guns.entries()) {
      const out = i < count;
      if (out !== gun.out) { gun.out = out; gun.since = t === 0 ? -9 : t+AFTER*next++; }
      const u = t === 0 ? 1 : Math.min(1, Math.max(0, (t-gun.since)/RUNS)), f = 1-(1-u)*(1-u);
      gun.g.position.x = gun.x-OUT*(out ? f : 1-f)+(out ? kick*24 : 0);
      gun.g.visible = out || u < 1;
    }
  };
  return { joints: guns.map((x) => x.g), show };
}
/** What the Pay Wagon pays out of: a box with its doors open and the pay lit in it, or shut, with its plates down over them (spot-play.ts `doors`, `plates`). */
function strongbox(hull: T.Object3D) {
  const front = new T.Group(); hull.add(front); front.position.z = 56;
  const dark = 0x0b0a0c, W = 33, LOW = 70, HIGH = 146, MID = (LOW+HIGH)/2;
  box(front, dark, 0, MID, -4, W*2, HIGH-LOW, 7);
  for (const [w, h, x, y] of [[W*2+12, 7, 0, HIGH+2], [W*2+12, 7, 0, LOW-2], [7, HIGH-LOW+8, -W-3, MID], [7, HIGH-LOW+8, W+3, MID]] as const) box(front, P.bronze, x, y, 1, w, h, 9);
  // Two shelves of it in rolls and loose, and none left on them once it lies on its side.
  const pay = new T.Group(); pay.name = 'pay'; front.add(pay);
  const r = random(83);
  for (const y of [LOW+3, MID+1]) {
    box(pay, P.bark, 0, y, 1, W*2-4, 3, 8);
    for (let i = 0; i<9; i++) for (let j = 0; j<2+Math.floor(r()*4); j++) box(pay, j%2 ? P.wax : P.brass, -W+8+i*6.3, y+4+j*4.4, 2+r()*2, 5.4, 3.7, 5);
  }
  const doors = [-1, 1].map((s) => {
    const door = new T.Group(); door.name = 'door'; door.position.set(s*W, 0, 4); front.add(door);
    box(door, P.iron, -s*W/2, MID, 0, W-1, HIGH-LOW, 5); box(door, P.slate, -s*W/2, MID, 3, W-10, HIGH-LOW-14, 2);
    for (const y of [LOW+9, HIGH-9]) box(door, P.nickel, -s*7, y, 3.6, 15, 4, 3);
    if (s < 0) { egg(door, P.brass, W-6, MID, 5, 4, 4, 3); }
    return { s, door };
  });
  // Laid like a roof's tiles from the top down, each a little askew, over the whole of its front.
  const plates = Array.from({ length: PLATES }, (_, i) => {
    const at: XY = [[-46, 128], [0, 132], [46, 127], [-25, 92], [24, 94], [-62, 88], [63, 90]][i]! as XY, g = new T.Group(); g.name = 'armour'; front.add(g);
    const w = 47+r()*5, h = 43+r()*4;
    box(g, i%3 === 1 ? P.steel : P.iron, 0, 0, 0, w, h, 5); box(g, P.edge, 0, h/2-1.4, 1, w-3, 1.6, 4.6);
    for (const x of [-1, 1]) for (const y of [-1, 1]) egg(g, P.nickel, x*(w/2-6), y*(h/2-6), 3, 2.6, 2.6, 2);
    return { g, x: at[0], y: at[1], tilt: (r()-.5)*.14, z: 9+i*1.1, on: false, since: -9 };
  });
  weather(front, 198);
  let shut = -1, began = Number.NaN;
  const show = (t: number, over: number) => {
    const d = asked.get('doors'), share = asked.get('plates'), count = share !== undefined && 'at' in share ? Math.ceil(share.at*PLATES-1e-6) : 0;
    const to = d === undefined ? 1 : 'at' in d ? d.at : 1;
    // The doors go to on their own weight, slow and then all at once.
    if (shut < 0 || t === 0 || to < shut) { shut = to; began = Number.NaN; }
    else if (shut < to) { if (Number.isNaN(began)) began = t; const f = Math.min(1, (t-began)/SLAM); shut = f < 1 ? Math.min(to, f*f*f) : to; }
    // On its side they hang open, and there is nothing in it to fall out.
    const open = Math.max(1-shut, Math.min(1, Math.max(0, over*3.2-2.3)));
    pay.visible = over === 0;
    for (const { s, door } of doors) door.rotation.y = s*2.05*open;
    let put = 0;
    for (const [i, p] of plates.entries()) {
      const on = i < count && shut === 1;
      if (on !== p.on) { p.on = on; p.since = t === 0 ? -9 : t+(on ? NEXT*put++ : NEXT*(p.y > 100 ? 0 : 1)); }
      const u = t === 0 ? 1 : Math.max(0, t-p.since)/(on ? DOWN : OFF);
      p.g.visible = on ? u > 0 : u < 1;
      if (!p.g.visible) continue;
      if (on) { const f = Math.min(1, u); p.g.position.set(p.x, p.y+(1-f*f)*74, p.z); p.g.rotation.set(0, 0, p.tilt); }
      else { p.g.position.set(p.x+u*(150+i*16), p.y+230*u-90*u*u, p.z+40*u); p.g.rotation.set(5*u, 3*u, p.tilt-(4+i*.5)*u); }
    }
  };
  return { joints: [front, pay, ...doors.map((x) => x.door), ...plates.map((x) => x.g)], show };
}

export function makeCast(key: string, rank = 0, step: Step = defaultStep, close = false, gods: readonly TrickMark[] = [], eyesClosed = false) {
  return buildAt(close ? 'close' : 'stage', () => buildCast(key,rank,step,gods,eyesClosed));
}
function buildCast(key: string, rank: number, step: Step, gods: readonly TrickMark[], eyesClosed: boolean) {
  const blessings = heroGodsOf(key);
  const raw = blessings ? 'player' : key.split('/').pop()!, name = aliases[raw] ?? raw;
  // The prints pass their marks separately. In a fight they travel on the art key.
  if (blessings?.length) gods = blessings;
  if(name==='receiver') return receiver(key);
  if(name==='prizefighter') return prizefighter(key);
  if (raw === 'pay_wagon') return wagonRig(step);
  if (raw === 'town_clock') return clockRig(step, tips);
  if (isBelow(name)) return belowRig(key, name, rank);
  if (isParty(name)) return partyRig(key, name, rank, step);
  const id = dyes[name] !== undefined ? name : 'plain';
  const scuff = id === 'scuff', dealer = id === 'velvet', old = id === 'wheels', lord = id === 'alabaster',
    knight = id === 'unbending', brute = id === 'greedygut', levy = id === 'levy', heavy = knight || brute;
  const dye = dyes[id] ?? P.slate;
  const root = new T.Group(), base = group(root, 0, -.5, 0), body = group(base), head = group(body);
  root.name = key; head.name='crown';
  base.scale.setScalar(1/(knight ? 101 : brute ? 100 : dealer ? 100 : scuff ? 94 : old ? 98 : 97));
  const stature=(brute?1.5:raw==='knight_captain'?1.14:lord?1.09:1)*(knight && step==='beyond'?1.065:1);
  base.scale.multiplyScalar(stature);
  const coat = group(body);
  // A file of soldiers shares the drill but not the fit of their gear.
  const fit = Math.sin(rank*2.41), turn = Math.sin(rank*4.04);
  dress(coat, id, dye, raw, rank);
  const mantle = coat.getObjectByName('mantle');
  const bib = coat.getObjectByName('bib');
  if (levy) {
    pistolAndWhistle(coat);
    const r=random(600);
    for (let i=0;i<72;i++) {
      const y=-34+12*r()**1.76;
      const x=(1-2*r())*(y<-8?15:11), scale=.4+r()**2*1.36;
      egg(coat,i%3?P.clay:P.stain,x,y,(y<-8?12:10)+r(),scale,scale*(.85+r()),.65);
    }
  }
  coat.scale.x = scuff ? .748 : levy ? .83 : dealer ? .80 : brute ? 1.1 : 1;
  if (scuff) coat.scale.y = 1.045;
  base.scale.x *= knight ? 1.095 : brute ? 1.04 : lord ? .77 : 1;
  if (knight) bell(head);
  else if (lord) skull(head, true);
  else if (brute) beast(head);
  else human(head, id, levy, eyesClosed);
  head.scale.setScalar(brute ? 1.24 : scuff ? .76 : dealer ? .86 : knight ? .665 : lord ? .715 : old ? 1.035 : .785);
  if (levy || knight) {
    head.scale.y *= 1+fit*(knight ? .078 : .117);
    head.scale.x *= 1-fit*.052;
  }
  const deck = scuff || dealer ? board(base, dealer) : null;
  if (dealer) deck!.scale.setScalar(.98);
  if (old) cart(base).position.set(-64, 0, 0);
  const weapon = group(base);
  if (knight) hammer(weapon);
  if (brute) crack(weapon,[[-22,32,3],[-15,36,3],[-14,32,3],[-7,28,3],[-9,23,3],[2,18,3]],1.19);
  if (levy) rifle(weapon);
  if (brute) cleaver(weapon);
  const sides = both.map(s => {
    const ar = old ? 3.27 : brute ? 10.32 : scuff ? 3.83 : dealer ? 2.79 : 4.58;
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
      if (lord) return skeletalLimb(base, arm, lower, true);
      const c = arm ? (old ? P.slate : brute && lower ? P.scrap : dye) : brute ? P.iron : lower ? P.boot : P.asphalt;
      return limb(base, c, (arm ? ar : lr)*(lower ? .91 : 1), arm, lower, brute && (!arm || lower));
    }
    const leg = part(false, false), shin = part(false, true);
    const sleeve = part(true, false), fore = part(true, true);
    const fist = group(base), shoe = group(base);
    if (knight) gauntlet(fist);
    else hand(fist, lord ? P.wax : brute ? P.green : old || dealer ? P.skin : P.boot,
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
    else if (lord) talus(shoe);
    else boot(shoe, scuff || dealer, brute, dealer);
    if (dealer) {
      shoe.scale.set(.79,1,.92);
      box(shoe,P.aged,0,-1.38,2.2,10.34,1.14,17.28,1);
      for(let j=0;j<4;j++) rod(shoe,P.linen,[-2.6,3.8-.16*j,3+j],[2.6,3.7-.16*j,4+j],.21);
    }
    if (brute) shoe.scale.set(1.52, 1.68, 1.15);
    if (!heavy && !scuff && !dealer && !old && !lord) shoe.scale.set(.91, 1, .82);
    return { s, leg, shin, sleeve, fore, fist, shoe };
  });

  const marks=scuff ? changes(base,head,sides,gods) : undefined;
  function pose(move: Move, t: number, a = +(move==='attack'), h = +(move==='hit'), trick: Stance | null = null, steps: Steps | null = null) {
    // The planted heel takes the blow. Rotate the pelvis, weapons and feet
    // together before the spine recoils and the arms open out.
    const heel = knight ? 25 : brute ? 26.5 : levy ? 15.5 : lord ? 12 : 11;
    const rock = -h*(levy ? .97 : knight ? .46 : scuff || dealer ? 0 : .61);
    base.rotation.set(0,trick ? trick.turn : move === 'spin' ? Math.PI*4*t : 0,rock);
    base.position.x = heel*base.scale.x*(1-Math.cos(rock));
    base.position.y = -.5-heel*base.scale.x*Math.sin(rock);
    if (trick) {
      // Head over heels goes about her middle.
      const mid = TALL*.53, tip = -trick.tip;
      base.rotation.set(0,trick.turn,tip,'ZYX');
      base.position.x = base.scale.x*(trick.at[0]+mid*Math.sin(tip));
      base.position.y = -.5+base.scale.y*(trick.at[1]+mid*(1-Math.cos(tip)));
    }
    const idle = Math.sin(t*2.38), fall = move === 'defeat', sit = move === 'sit';
    const hang=dealer && move==='hang';
    const drop = fall && !scuff && !old && !dealer;
    const k = move === 'recover' ? .24 : bent(a);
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
    const [[...pelvis], bank, yaw, center, pitch, roll, left, right] = trick?.ride ?? ride(move, t, a, h);
    const weight = lord ? 14 : levy ? 12 : 10;
    const stride = move === 'march' ? Math.sin(t*Math.PI*2) : 0;
    const hipY = dealer ? sit ? 44 : 55 : old ? 41 : brute ? 43 : lord ? 52 : 49;
    const crouch = brute ? 30.1 : knight ? 31.6 : levy ? 31 : 36;
    const hips = drop ? crouch : hipY+idle*.56+Math.abs(stride)*1.35-6*k-3*h;
    const facing = old ? .27 : sit ? .78 : dealer ? .36 : brute ? -.51 : knight ? -.38 : lord ? -.38 : -.58;
    const lean = brute ? .31 : old ? -.116 : sit ? -.15 : dealer && move === 'roll' ? -.24 : lord ? .151 : dealer ? -.04 : knight ? .049 : .098;
    body.position.set(drop ? 5 : -k*11+h*6, hips, 0);
    body.rotation.set(.049, facing, drop ? 1.04 : lean+k*(brute?.265:.41)-h*.36, 'ZXY');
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
      if (!trick?.loose) pelvis[1] += Math.min(3, Math.max(0, (pelvis[1]-center[1]-20)*.24));
      body.position.set(...pelvis);
      body.rotation.set(.15, yaw, bank, 'ZXY');
    }
    head.position.set(0, brute ? 38 : knight ? 42 : old ? 38.3 : scuff ? 41.8 : lord ? 40 : 38, brute ? 14 : old ? 4 : knight ? 6 : lord ? 7 : 3);
    const skating = move === 'roll' || move === 'idle';
    const chin = fall ? .58 : scuff ? (skating ? -.045 : .13) : brute ? .21 : .07;
    const gaze = scuff ? 1.05-yaw+(move === 'spin' ? .26 : skating ? -.21 : 0)
      : sit ? -.32 : dealer ? .105 : old ? .21 : lord ? -.15 : -.28;
    head.rotation.set(chin+idle*.026-h*.24+fit*.06, gaze+.37*turn, -body.rotation.z*.59+h*.34);
    if(trick?.look) head.rotation.x -= .52*trick.look;
    if(hang) {
      head.position.set(-2,36.1,6.7);
      head.rotation.set(.58,.08,.17);
    }
    if (deck) {
      if (scuff) { deck.position.set(...center); deck.rotation.set(roll, trick ? trick.shove-.15 : move === 'spin' ? yaw+.23 : -.15, pitch, 'ZYX'); }
      else { deck.position.set(sit ? 18 : 0, sit ? 17 : 11.8+idle*.62, sit ? 18 : 0); deck.rotation.set(0, sit ? .5 : -.16, sit ? .047 : 0); }
      if(dealer && !sit && (k||h||hang)){
        deck.position.set(-10*k+9*h,11.8+20*k+14*h,0);
        deck.rotation.set(.18*k,-.2,-.42*k+.26*h,'ZXY');
      }
      deck.updateMatrix();
    }
    body.updateMatrix();
    const point = (x: number, y: number, z: number): Pt => v([x, y, z]).applyMatrix4(body.matrix).toArray();
    const [grip, stance] = swing(id, a < 0 ? a : k, h);
    const tilt = stance+(1-k)*fit*(knight ? .19 : .231);
    // The knee comes down and the weapon turns flat in the foremost hand.
    if (drop) {
      grip[0] = -31;
      grip[1] = brute ? 25 : knight ? 24 : 10.3;
    } else grip[1] += idle*.48+Math.abs(stride)*1.47;
    weapon.position.set(...grip);
    weapon.rotation.z = drop ? Math.PI/2 : tilt+idle*.016;
    weapon.updateMatrix();
    for (const { s, leg, shin, sleeve, fore, fist, shoe } of sides) {
      const strideWidth = heavy ? 17.5 : old ? 7.5 : levy ? 9.5 : 10.5;
      const anchor: Pt = point(s*(heavy ? 11 : 6), 0, 0);
      // A board that came half round under her is the same board from its other end: each foot stands on the end on its own side.
      const end = scuff && trick && Math.cos(trick.shove) < -.01 ? -s : s;
      const ankle: Pt = deck ? v([end*(dealer ? sit ? 7.8 : 9.2 : 18), 5+(move === 'flip' ? 22+s*3 : 0), dealer ? -s*1.32 : 0]).applyMatrix4(
        move === 'flip' ? new T.Matrix4().makeTranslation(...center) : deck.matrix).toArray() :
        [s*(strideWidth+6*k), heavy ? 6.89 : 4.12, -s*3];
      // Off the board one foot is over the other in the air, and both are level on the ground.
      if (trick?.loose) ankle.splice(0,3,...blend(ankle,[center[0]*(1-trick.loose)+s*17,trick.feet+s*Math.min(3,Math.max(0,trick.feet-TREADS)),0],trick.loose));
      if (trick?.kicks && s<0) ankle.splice(0,3,...blend(ankle,trick.kicks.on,trick.kicks.w));
      if(h && s<0 && !deck) { ankle[0]-=h*(levy?12:6); ankle[1]+=h*(levy?13:3); }
      if (move === 'march') {
        ankle[0] = s*(6+12*stride);
        ankle[1] += Math.max(0, s*Math.cos(t*Math.PI*2))*6;
        ankle[2] = -s*6;
      }
      const lifts = steps && !deck ? treads(steps, s, ankle) : null;
      const knee: Pt = blend(anchor, ankle, .5);
      if (lifts) { knee[0] += lifts[0]; knee[1] += lifts[1]; }
      knee[0] += scuff ? s*(5+Math.max(0, 46-pelvis[1])*.28)+4 : dealer ? 3 : lord || levy ? -1-k*7 : -5-k*6;
      knee[1] += scuff ? Math.max(0, 34-(pelvis[1]-center[1]))*.43 : 0;
      knee[2] += scuff ? 8 : levy || lord ? 1.2 : 4;
      if (drop) {
        knee[0] = s > 0 && heavy ? ankle[0]-5 : knee[0]-(s > 0 ? 14 : 6);
        knee[1] = s > 0 ? (heavy ? 15 : 6.5) : 22;
        if (s > 0 && heavy) knee[2] = ankle[2] + 3;
      }
      if (dealer) {
        knee[0] += (s>0 ? -3 : -2) + (move==='roll' ? 3 : 0);
        if (s>0) knee[2] += 4;
      }
      if (sit) {
        // Thigh runs along the seat, the back heel tucked beneath the rail.
        knee[0] = 18+s*5; knee[1] = 43-s; knee[2] = 16-s*4.5;
      }
      if (old) { knee[0] = ankle[0]; knee[1] = 24; }
      join(leg, anchor, knee); join(shin, knee, ankle);
      shoe.position.set(...ankle);
      shoe.rotation.set(0, scuff || dealer ? .64+s*.41 : old ? 0 : -.84+s*.28,
        scuff ? pitch*(1-(trick?.loose ?? 0)) : dealer && !sit ? deck!.rotation.z : 0, 'ZXY');
      const shoulder = point(s*(brute ? 28 : knight ? 23 : scuff ? 9 : dealer ? 7.82 : weight), scuff ? 25 : 24, 0);
      let target: Pt;
      if (scuff) {
        target = s<0 ? left : right;
        const hold = s<0 ? trick?.left : trick?.right;
        if (hold) target = blend(target,v(hold.on).applyMatrix4(deck!.matrix).toArray(),hold.w);
      }
      else if (old) target = s<0 ? [-17, 39, 3] : [13, 43, 8];
      else if (dealer) {
        if (sit) target = s<0 ? [9, 48, 19] : [21, 48, 10];
        else if(move==='roll') target=s<0 ? [-31,62,2] : [22,54,11];
        else if(hang) target=[s*14-10,41+s,12];
        else target=blend(blend(s<0 ? point(-9,5,3.8) : point(14,-7,7),
          s<0?[-34,49,15]:[12,89,8],k),s<0?[3,59,9]:[41,70,12],h);
      }
      else if (levy || knight) {
        const handAt=s<0 ? (levy?23:15) : 0;
        target=v([0,handAt,0]).applyMatrix4(weapon.matrix).toArray();
      }
      else if (s === -1) target = grip;
      else target = lord ? [4+9*h, 58+idle, 17] : brute ? [36-12*k, 26+19*k, 20] : [14-18*k, 44+idle+11*k, 14];
      if(h && s>0 && (lord || brute)) target=blend(target,[39,75,12],h);
      if (drop && s > 0 && !levy && !knight) target = [-1, 12, 20];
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
      fist.position.set(...target); fist.position.z += scuff ? 1 : 2;
      if (scuff && s>0) fist.scale.y = fist.scale.x*(1-.45*(trick?.clench ?? 0));
      fist.rotation.z = scuff ? Math.atan2(target[0]-elbow[0], elbow[1]-target[1])
        : dealer ? (sit ? .96 : hang ? s*.28 : k||h ? Math.atan2(target[0]-elbow[0],elbow[1]-target[1]) : s<0 ? .56 : -.15) : lord && s === -1 ? -k*1.31 : lord ? -.89 : drop ? Math.PI/2 : tilt;
    }
    marks?.update();
  }
  const animate = (t: number, a: number, h: number) => pose(scuff ? 'roll' : 'idle', t, a, h);
  animate(0, 0, 0);
  weather(base,100);
  if(step==='beyond') finish(root,0,step);
  const joints:T.Object3D[]=[body,head,weapon,...(marks?.joints??[])];
  if (mantle) joints.push(mantle);
  if (bib) joints.push(bib);
  if(deck) joints.push(deck);
  for(const {s,leg,shin,sleeve,fore,fist,shoe} of sides){
    joints.push(leg,shin,sleeve,fore,fist,shoe);
  }
  batches(base,joints,true);
  // Still panels can re-block a hand, or take a weapon out of it, without
  // changing the pose used by a fight or relying on the order of the meshes.
  base.name='stance';
  weapon.name ||= 'weapon';
  for(const {s,leg,shin,sleeve,fore,fist,shoe} of sides) {
    for(const [name,joint] of Object.entries({leg,shin,sleeve,fore,fist,shoe})) joint.name=name+s;
  }
  return { root, animate, pose, updateChanges:marks?.update };
}
export type Cast = ReturnType<typeof makeCast>;
export function setPose(actor: Cast, move: Move, time = 0) {
  actor.pose(move, time, +(move === 'attack'), +(move === 'hit'));
}
