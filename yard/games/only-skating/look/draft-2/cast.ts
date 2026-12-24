import * as T from 'three';
import { harness, gauntlet, sabaton } from './armour.ts';
import { grasp, skeletalLimb, talus } from './bones.ts';
import { weather, group, box, egg, loft, rod, ring, both, v, type Pt } from './materials.ts';
import { payWagon } from './world.ts';
import { P } from './palette.ts';
import { beast, human, bell, skull } from './heads.ts';
import { board, cart, wheel, glaive, hammer, rifle, cleaver, hook } from './props.ts';
import { dress } from './costume.ts';
import { ride, swing, blend, type Move } from './poses.ts';

/**
 * Silhouettes at play size, from the feet up.
 * Scuff crouches between her wheels, with the satchel and ponytail trailing.
 * Velvet is one long upright stroke, hem just above a hovering deck.
 * Wheels' two thin struts carry a broad shawl, with a cart fanning out behind.
 * The forward slash of a bayonet crosses each Levy's flared, muddy coat.
 * On the Unbending a low bell rises out of a wall of close-set iron slabs.
 * The Attendant's long, sharp leaf of light towers over a thin coat and skull.
 * Alabaster breaks that rank with white tails and an empty, raised glove.
 * Greedyguts pitch their weight into an underslung jaw and a cleaver.
 * The Bailiff repeats the curve of the horns in the hooks and barbed tail.
 */
export const aliases: Record<string, string> = {
  hero: 'scuff', player: 'scuff', trooper: 'levy', sergeant: 'levy', front_trooper: 'levy', deep_trooper: 'levy',
  knight: 'unbending', knight_captain: 'unbending', oathless: 'unbending', crater_attendant: 'attendant',
  deep_attendant: 'attendant', lord: 'alabaster', brute: 'greedygut', cook: 'greedygut',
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

function boot(p: T.Group, sport: boolean, heavy: boolean, hoof: boolean) {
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
    box(p, P.moss, 0, 2, 3, 9.75, 3, 8, 1.25);
    for (let i = 0; i<4; i++) rod(p, P.wax, [-3.45, 4-i*.26, 3+i], [3.45, 4.46-i*.28, 3+i], .33);
  }
}

function wagonRig() {
  const root = new T.Group(), hull = payWagon(root);
  root.name = 'enemy/pay_wagon';
  hull.position.y = -.5;
  hull.scale.setScalar(1/198);
  const cannon = hull.getObjectByName('cannon')!;
  const pose = (move: Move, t: number, a = 0, h = 0) => {
    const down = move === 'defeat';
    const kick = move === 'recover' ? .16 : a;
    hull.rotation.set(0, .38-kick*.24, down ? -.24 : h*-.09);
    hull.position.y = -.5 + 85*Math.abs(Math.sin(hull.rotation.z))/198;
    hull.position.x = .08*h;
    cannon.position.x = kick*13;
    cannon.rotation.z = down ? .29 : -.125+.09*kick+.02*Math.sin(t*1.31);
  };
  const animate = (t: number, a: number, h: number) => pose('idle', t, a, h);
  animate(0, 0, 0);
  return { root, pose, animate };
}

export function makeCast(key: string, rank = 0) {
  const raw = key.split('/').pop()!, name = aliases[raw] ?? raw;
  if (raw === 'pay_wagon') return wagonRig();
  const id = dyes[name] !== undefined ? name : 'plain';
  const teen = id === 'scuff', dealer = id === 'velvet', old = id === 'wheels', guard = id === 'attendant', lord = id === 'alabaster',
    knight = id === 'unbending', brute = id === 'greedygut', devil = id === 'bailiff', levy = id === 'levy', heavy = knight || brute;
  const dye = dyes[id] ?? P.slate, variant = raw === 'sergeant' || raw === 'front_trooper';
  const root = new T.Group(), base = group(root, 0, -.5, 0), body = group(base), head = group(body);
  root.name = key;
  base.scale.setScalar(1/(knight ? 101 : brute ? 100 : devil ? 110 : dealer ? 104 : teen ? 94 : old ? 89 : 97));
  const bone = guard || lord;
  const coat = group(body);
  // A file of soldiers shares the drill but not the fit of their gear.
  const fit = Math.sin(rank*2.41), turn = Math.sin(rank*4.04);
  dress(coat, id, dye, raw === 'oathless', rank);
  coat.scale.x = teen ? .779 : levy ? .83 : dealer || devil ? .84 : brute ? 1.1 : 1;
  base.scale.x *= knight ? 1.095 : brute ? 1.04 : devil ? .89 : bone ? .92 : 1;
  if (knight) bell(head);
  else if (guard || lord) skull(head, lord);
  else if (brute || devil) beast(head, devil);
  else human(head, id, variant);
  head.scale.setScalar(brute ? 1.24 : teen ? .791 : knight ? .665 : bone ? .715 : devil ? .85 : old ? .84 : .785);
  if (levy || knight) {
    head.scale.y *= 1+fit*(knight ? .078 : .117);
    head.scale.x *= 1-fit*.052;
  }
  const deck = teen || dealer ? board(base, dealer) : null;
  if (dealer) deck!.scale.setScalar(.98);
  if (old) cart(base).position.set(-64, 0, 0);
  const weapon = group(base), second = group(base);
  if (guard) glaive(weapon);
  if (knight) hammer(weapon);
  if (levy) rifle(weapon);
  if (brute) cleaver(weapon);
  if (devil) { hook(weapon); hook(second); second.scale.set(.81, .81, .81); }
  const sides = both.map(s => {
    const ar = brute ? 10.32 : teen ? 4.48 : devil ? 4.77 : 4.58;
    const lr = brute ? 9.74 : teen ? 5.12 : 4.85;
    function part(arm: boolean, lower: boolean) {
      if (knight) return harness(base, arm, lower);
      if (bone) return skeletalLimb(base, arm, lower, lord);
      const c = arm ? (old ? P.ochre : brute && lower ? P.scrap : dye) : brute ? P.iron : lower ? P.boot : P.asphalt;
      return limb(base, c, (arm ? ar : lr)*(lower ? .91 : 1), arm, lower, brute && (!arm || lower));
    }
    const leg = part(false, false), shin = part(false, true);
    const sleeve = part(true, false), fore = part(true, true);
    const fist = group(base), shoe = group(base);
    if (knight) gauntlet(fist);
    else if (guard) {
      grasp(group(fist), true);
      if (s>0) grasp(group(fist), false);
    }
    else hand(fist, lord ? P.wax : brute ? P.green : devil ? P.bruise : old ? P.skin : P.boot,
      teen || dealer || lord || id === 'plain' || old, brute ? 2.07 : teen ? 1 : 1.17);
    if (teen) {
      egg(fore, P.teal, 0, 0, 0, 4.26, 4.07, 4.21);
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
    if (dealer) {
      egg(sleeve, P.silk, 0, 16, 1, 4.59, 5.34, 4.35);
      for (const y of [12, 14, 18]) ring(sleeve, P.velvet, 0, y, .71, 4.38, .28, true);
    }
    if (old) {
      shin.visible = false; wheel(shoe, 0, 0, 0, 4.13);
      rod(shoe, P.bronze, [0, 0, 0], [0, 21, 0], 1.52);
      rod(shoe, P.steel, [0, 3, 1], [0, 15, 1], .93);
      box(shoe, P.hide, 0, 19, 0, 8, 7, 8, 2);
    } else if (knight) sabaton(shoe);
    else if (bone) talus(shoe);
    else boot(shoe, teen, brute, devil);
    if (brute) shoe.scale.set(1.52, 1.68, 1.15);
    if (!heavy && !teen && !dealer && !old && !bone) shoe.scale.set(.91, 1, .82);
    return { s, leg, shin, sleeve, fore, fist, shoe };
  });

  function pose(move: Move, t: number, a = 0, h = 0) {
    base.rotation.y = move === 'spin' ? Math.PI*4*t : 0;
    const idle = Math.sin(t*2.38), fall = move === 'defeat', sit = move === 'sit';
    const drop = fall && !teen && !old && !dealer;
    const k = move === 'recover' ? .24 : a;
    const [pelvis, bank, yaw, center, pitch, roll, left, right] = ride(move, t, a, h);
    const weight = bone ? 14 : levy ? 12 : devil ? 12 : 10;
    const stride = move === 'march' ? Math.sin(t*Math.PI*2) : 0;
    const hipY = dealer ? sit ? 44 : 55 : old ? 40 : brute ? 43 : bone ? 52 : 49;
    const crouch = brute ? 30.1 : knight ? 31.6 : levy ? 31 : 36;
    const hips = drop ? crouch : hipY+idle*.56+Math.abs(stride)*1.35-6*k-3*h;
    const facing = old ? .52 : sit ? 1.06 : dealer ? .66 : brute ? -.51 : knight ? -.38 : bone ? -.38 : -.58;
    const lean = brute ? .31 : old ? -.22 : sit ? -.15 : dealer && move === 'roll' ? -.19 : lord ? .151 : dealer ? -.04 : knight ? .049 : .098;
    body.position.set(drop ? 5 : -k*11+h*6, hips, 0);
    body.rotation.set(.049, facing, drop ? 1.04 : lean+k*.33-h*.43, 'ZXY');
    if (teen) {
      body.position.set(...pelvis);
      body.rotation.set(.15, yaw, bank, 'ZXY');
    }
    head.position.set(0, brute ? 38 : knight ? 42 : old ? 41.5 : teen ? 40 : bone ? 40 : 38, brute ? 14 : old ? 5 : knight ? 6 : lord ? 7 : 3);
    const skating = move === 'roll' || move === 'idle';
    const chin = fall ? .58 : teen ? (skating ? -.045 : .13) : brute ? .21 : .07;
    const gaze = teen ? 1.05-yaw+(move === 'spin' ? .26 : skating ? -.21 : 0)
      : sit ? -.23 : dealer ? .31 : old ? .32 : lord || guard ? -.15 : -.28;
    head.rotation.set(chin+idle*.026-h*.24+fit*.06, gaze+.37*turn, -body.rotation.z*.59+h*.34);
    if (deck) {
      if (teen) { deck.position.set(...center); deck.rotation.set(roll, move === 'spin' ? yaw+.23 : -.15, pitch, 'ZYX'); }
      else { deck.position.set(sit ? 18 : 0, sit ? 17 : 11.8+idle*.62, sit ? 18 : 0); deck.rotation.set(0, sit ? .5 : -.16, sit ? .047 : 0); }
      deck.updateMatrix();
    }
    body.updateMatrix();
    const point = (x: number, y: number, z: number): Pt => v([x, y, z]).applyMatrix4(body.matrix).toArray();
    const [grip, stance] = swing(id, k, h);
    const tilt = stance+(1-k)*fit*(knight ? .19 : .231);
    // The knee comes down and the weapon turns flat in the foremost hand.
    if (drop) {
      grip[0] = -31;
      grip[1] = brute ? 25 : knight ? 24 : devil ? 26 : 10.3;
    } else grip[1] += idle*.48+Math.abs(stride)*1.47;
    weapon.position.set(...grip);
    weapon.rotation.z = drop ? Math.PI/2 : tilt+idle*.016;
    weapon.updateMatrix();
    second.position.set(20-9*k, 34+22*k, 11); second.rotation.z = -.58+1.22*k;
    for (const { s, leg, shin, sleeve, fore, fist, shoe } of sides) {
      const step = heavy ? 17.5 : devil ? 14 : old ? 10 : levy ? 9.5 : 10.5;
      const anchor: Pt = point(s*(heavy ? 11 : 6), 0, 0);
      const ankle: Pt = deck ? v([s*18, 5+(move === 'flip' ? 22+s*3 : 0), 0]).applyMatrix4(
        move === 'flip' ? new T.Matrix4().makeTranslation(...center) : deck.matrix).toArray() :
        [s*(step+6*k), heavy ? 6.89 : devil ? 4.57 : 4.12, -s*3];
      if (move === 'march') {
        ankle[0] = s*(6+12*stride);
        ankle[1] += Math.max(0, s*Math.cos(t*Math.PI*2))*6;
        ankle[2] = -s*6;
      }
      const knee: Pt = blend(anchor, ankle, .5);
      knee[0] += teen ? s*(5+Math.max(0, 46-pelvis[1])*.28)+4 : dealer ? 1 : -5-k*6;
      knee[1] += teen ? Math.max(0, 34-(pelvis[1]-center[1]))*.43 : 0;
      knee[2] += teen ? 8 : 4;
      if (drop) {
        knee[0] = s > 0 && heavy ? ankle[0]-5 : knee[0]-(s > 0 ? 14 : 6);
        knee[1] = s > 0 ? (heavy ? 15 : 6.5) : 22;
        if (s > 0 && heavy) knee[2] = ankle[2] + 3;
      }
      if (dealer && move === 'roll') { knee[0] += 5; knee[1] += 2; }
      if (sit) {
        // Thigh runs along the seat, the back heel tucked beneath the rail.
        knee[0] = 20+s*9; knee[1] = 43-s*1.5; knee[2] = 14-s*10;
      }
      if (old) { knee[0] = ankle[0]; knee[1] = 24; }
      join(leg, anchor, knee); join(shin, knee, ankle);
      shoe.position.set(...ankle);
      shoe.rotation.set(0, teen || dealer ? .64+s*.41 : old ? 0 : -.84+s*.28, teen ? pitch : 0, 'ZXY');
      const shoulder = point(s*(brute ? 28 : knight ? 23 : teen ? 11 : weight), 24, 0);
      let target: Pt;
      if (teen) target = s<0 ? left : right;
      else if (old) target = s<0 ? [-17, 39, 4] : [19, 41, 9];
      else if (dealer) target = sit ? (s<0 ? [-6, 46, 18] : [31, 46, 6]) : move === 'roll' ? [s*29+3, 49+idle+4*s, 10] : [s*17+7, 46+idle, 8];
      else if (levy || knight) target = s<0 ? v([0, levy ? 23 : 15, 0]).applyMatrix4(weapon.matrix).toArray() : grip;
      else if (s === -1) target = grip;
      else if (guard) target = blend([14, 44+idle, 14], v([0, -23, 0]).applyMatrix4(weapon.matrix).toArray(), k);
      else if (devil) target = second.position.toArray();
      else target = lord ? [4+9*h, 58+idle, 17] : brute ? [36-12*k, 26+19*k, 20] : [14-18*k, 44+idle+11*k, 14];
      if (drop && s > 0 && !levy && !knight && !devil) target = [-1, 12, 20];
      const elbow = blend(shoulder, target, .52);
      elbow[0] += s*(teen ? 4 : heavy ? 8 : levy ? 2 : 4)+(levy || knight ? 6 : 2);
      elbow[1] -= teen ? 2 : levy || knight || lord ? 8 : 3;
      elbow[2] += teen ? (s<0 ? 6 : -6) : s>0 ? 5 : -1;
      if (sit && s>0) { elbow[0] = 26; elbow[1] = 55; elbow[2] = 1; }
      join(sleeve, shoulder, elbow); join(fore, elbow, target);
      if (guard && s>0) {
        fist.children[0]!.visible = k>.66;
        fist.children[1]!.visible = k <= .66;
      }
      fist.position.set(...target); fist.position.z += teen ? 1 : 2;
      fist.rotation.z = teen ? Math.atan2(target[0]-elbow[0], elbow[1]-target[1])
        : sit ? s*.32 : lord && s === -1 ? -k*1.31 : lord ? -.89 : drop ? Math.PI/2 : tilt;
    }
  }
  const animate = (t: number, a: number, h: number) => pose(teen ? 'roll' : 'idle', t, a, h);
  animate(0, 0, 0);
  weather(base);
  return { root, animate, pose };
}
export type Cast = ReturnType<typeof makeCast>;
export function setPose(actor: Cast, move: Move, time = 0) {
  actor.pose(move, time, +(move === 'attack'), +(move === 'hit'));
}
