import * as THREE from 'three';
import { keepPainted } from '../../../../packages/shell/src/stage/graphics.ts';
import type { Build, Piece } from './kit.ts';
import { coat, cream, ink, navy, slate, steel, white } from './kit.ts';
import { room } from './fodder/coats.ts';
import { lidNow, type Lid } from './lid.ts';
import { CHAIR_AT, DESK_ROOM, RUTH, RUTH_TALL, SEEN, STOOL } from './room-acts.ts';
import { DESK } from './ruth.ts';
import { MACHINE, SCREEN } from './machine.ts';
import { photograph } from './body/film-files.ts';
import { isFilm } from './film.ts';
import { shotsOf } from './photo-files.ts';
import { corners, lastFight } from './whole-now.ts';

// The computer in the room of SCP-3125 (2026-12-25, as asked, BRIEF 5.168: “The computer should be there the whole time; it's showing
// the bouncing windows icon screensaver during the first part of the fight.”): an old monitor on a trolley, asleep, with a little
// window of four panes, as a house has it, that goes from edge to edge of its screen and has another colour after each. It wakes as Ruth sits
// down at it, and Claude Code opens on it.
const PI = Math.PI;

/** What Claude Code has on it: its logo, and under it what the last line left there (lid.ts). 512 by 320, in the middle of the tube. */
function paintLid(c: CanvasRenderingContext2D, lid: Lid, filled: number) {
  c.fillStyle = '#ff9068';
  c.save();
  c.translate(48, 56);
  for (let i = 0; i < 10; i++) {
    c.rotate(PI/5);
    c.beginPath();
    c.moveTo(-7, 0);
    c.lineTo(0, i%2 ? 30 : 41);
    c.lineTo(7, 0);
    c.fill();
  }
  c.restore();
  c.fillStyle = '#fff3d2';
  c.font = 'bold 64px sans-serif';
  c.fillText('Claude Code', 96, 78, 403);
  const round = (x: number, y: number, w: number, h: number, r: number, ink: string) => {
    c.fillStyle = ink;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  };
  if (lid.asks) {
    // The dialog, too small here to read: its paper, its lines and its one lit key.
    round(66, 112, 380, 186, 18, '#fff3d2');
    for (const [y, w] of [[142, 316], [172, 316], [202, 210]] as const) round(98, y, w, 14, 7, '#8d84a8');
    round(330, 236, 90, 42, 10, '#ff7f52');
    return;
  }
  c.font = 'bold 41px monospace';
  if (lid.share !== null) {
    round(22, 132, 468, 62, 14, '#3a3357');
    if (filled > .03) round(30, 140, 452 * filled, 46, 9, '#ff9068');
    c.fillStyle = '#fff3d2';
    c.fillText(lid.said, 24, 262, 464);
    return;
  }
  c.fillStyle = lid.hers ? '#fa9568' : '#fff3d2';
  c.fillText(lid.hers ? `> ${lid.said}` : lid.said, 24, 196, 464);
}


/** The tube's picture, in its own px; the little window's size on it, and how fast it goes, across and down, in px a second. */
const TUBE = { w: 512, h: 384 } as const, SAVER = { w: 96, h: 102, across: 71, down: 43 } as const;
/** It goes exactly into a corner once in each fight, this long after it begins, in seconds: the second is over sooner, for she comes. */
const CORNER_AT = [44, 17] as const;
/** Its colours, one after another: another at each edge. */
const PANES = ['#ff6b5e', '#ffd45e', '#6fe08a', '#5ecbff', '#c78bff', '#ff8fd0'] as const;
/** There and back again between 0 and 1, and how many times it has turned round. */
const goes = (x: number): readonly [at: number, turns: number] => { const n = Math.floor(x), f = x - n; return [n % 2 === 0 ? f : 1 - f, n]; };
/** Where the little window is `t` seconds after the fight began, 0 to 1 across and down, how often it has turned by then, and how long ago it was in the corner, or null. */
function saverAt(t: number, fight: 0 | 1): { readonly x: number; readonly y: number; readonly turns: number; readonly corner: number | null } {
  // Reckoned from the moment in the corner, where both ways turn at once: before it and after it they never do again for an hour.
  const s = t - CORNER_AT[fight], far = 1000;
  const [x, a] = goes(far + (s * SAVER.across) / (TUBE.w - SAVER.w)), [y, b] = goes(far + (s * SAVER.down) / (TUBE.h - SAVER.h));
  return { x, y, turns: a + b - 2 * far + 40, corner: s >= 0 && s < 1.4 ? s : null };
}

function paintSaver(c: CanvasRenderingContext2D, t: number, fight: 0 | 1): void {
  const { x, y, turns, corner } = saverAt(t, fight);
  c.fillStyle = '#05070c';
  c.fillRect(0, 0, TUBE.w, TUBE.h);
  c.save();
  c.translate(x * (TUBE.w - SAVER.w), y * (TUBE.h - SAVER.h));
  // A window as in any house, nobody's sign: its frame and its sill in the colour, and light in its four panes. In the corner every pane has a colour of its own for a moment.
  const { w, h } = SAVER, ink = PANES[turns % PANES.length]!, bar = 8, sill = 11;
  c.fillStyle = ink;
  c.fillRect(6, 0, w - 12, h - sill + 1);
  c.fillRect(0, h - sill, w, sill);
  const pw = (w - 12 - 3 * bar) / 2, ph = (h - sill - 3 * bar) / 2;
  for (let i = 0; i < 4; i++) {
    c.fillStyle = corner === null ? '#fff3cf' : PANES[(i + Math.floor(corner * 9)) % PANES.length]!;
    c.fillRect(6 + bar + (i % 2) * (pw + bar), bar + (i < 2 ? 0 : ph + bar), pw, ph);
  }
  c.restore();
}

/** What lies over every picture of an old tube: its lines, and dark at its edges. */
function glass(c: CanvasRenderingContext2D): void {
  c.fillStyle = '#00000038';
  for (let y = 0; y < TUBE.h; y += 4) c.fillRect(0, y, TUBE.w, 1.6);
  const g = c.createRadialGradient(TUBE.w / 2, TUBE.h / 2, 150, TUBE.w / 2, TUBE.h / 2, 340);
  g.addColorStop(0, '#0000'); g.addColorStop(1, '#000a');
  c.fillStyle = g;
  c.fillRect(0, 0, TUBE.w, TUBE.h);
}

/** Her chair at the machine with nobody on it, or null where there is no photograph of it. */
function emptyChair(): THREE.Mesh | null {
  const shot = shotsOf('', 'ruth-chair', 0)?.stands;
  if (shot === undefined || typeof document === 'undefined') return null;
  const tall = RUTH_TALL / shot.tall, [w, h] = shot.size, face = new THREE.PlaneGeometry(w * tall, h * tall).translate((w / 2 - shot.foot[0]) * tall + CHAIR_AT, DESK_ROOM.low[1] + (shot.foot[1] - h / 2) * tall, -1);
  const material = new THREE.MeshBasicMaterial({ map: photograph(shot.file, true).texture, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color().setScalar(1.12) });
  isFilm(material);
  return new THREE.Mesh(face, material);
}

/** The screen as the room's photograph has it, laid into its four corners, in the units the computer is drawn in: its room is as high as `MACHINE` says (packages/shell/src/cinema/stage.tsx `UNIT`, `MIDDLE`). */
function inPicture(): THREE.PlaneGeometry {
  const face = new THREE.PlaneGeometry(1, 1, 8, 6), at = face.getAttribute('position'), uv = face.getAttribute('uv'), high = DESK_ROOM.high[1] - DESK_ROOM.low[1], unit = high / (.92 * MACHINE.tall), middle = (DESK_ROOM.high[1] + DESK_ROOM.low[1]) / 2, [tl, tr, br, bl] = SCREEN as unknown as readonly [Point, Point, Point, Point];
  for (let i = 0; i < at.count; i++) {
    const u = uv.getX(i), v = 1 - uv.getY(i), mid = (k: 0 | 1): number => (1 - v) * ((1 - u) * tl[k] + u * tr[k]) + v * ((1 - u) * bl[k] + u * br[k]);
    at.setXYZ(i, (mid(0) - MACHINE.x) * unit, middle + (MACHINE.y - .53 * MACHINE.tall - mid(1)) * unit, 0);
  }
  return face;
}
type Point = readonly [x: number, y: number];

/** How long it takes to wake, in seconds, and how long the bar of a line fills. */
const WAKES = .9, FILLS = .9;
/** The tube's face on a piece: asleep, waking, or with Claude Code on it. */
function screenOf(p: Piece, w: number, h: number, picture: Piece) {
  const screen = new THREE.MeshBasicMaterial({ color: white });
  const canvas = typeof document === 'undefined' ? null : document.createElement('canvas');
  if (canvas) {
    canvas.width = TUBE.w;
    canvas.height = TUBE.h;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    screen.map = map;
  }
  // It bulges, as they did.
  const face = new THREE.PlaneGeometry(w, h, 12, 10), at = face.getAttribute('position');
  for (let i = 0; i < at.count; i++) at.setZ(i, 2.6 * (1 - (at.getX(i) / (w / 2)) ** 2 * .5 - (at.getY(i) / (h / 2)) ** 2 * .5));
  p.add(new THREE.Mesh(face, screen));
  picture.add(new THREE.Mesh(inPicture(), screen));
  let shown: Lid | null = null, was = 0, share = 0, since = 0, began: number | null = null, fight: 0 | 1 = 0, asleep = false, woke = -9, painted = -1, left: number | null = null;
  if (canvas) keepPainted(canvas, () => { share = painted = -1; });
  return (t: number, sleeps_: boolean): number => {
    const c = canvas?.getContext('2d') ?? null;
    // It wakes under her hands, and she has to get to it first.
    if (sleeps_ || t === 0) left = null; else if (asleep) left ??= t;
    const sleeps = sleeps_ || (asleep && left !== null && t - left < RUTH.wakes / 1000);
    if (sleeps) {
      if (began === null || fight !== lastFight() || !asleep) { began = t; fight = lastFight(); }
      asleep = true;
      const on = t === 0 ? 6 : t - began, { corner } = saverAt(on, fight);
      corners(corner !== null && corner < .3);
      if (c === null || Math.floor(on * 30) === painted) return .35;
      painted = Math.floor(on * 30);
      paintSaver(c, on, fight);
      glass(c);
      screen.map!.needsUpdate = true;
      return .35;
    }
    if (asleep) { woke = t === 0 ? -9 : t; asleep = false; share = -1; }
    const wakes = Math.min(1, (t - woke) / WAKES), lid = lidNow();
    if (lid !== shown) {
      was = shown?.share ?? 0;
      since = t;
      shown = lid;
      share = -1;
    }
    // The bar fills from where the last line left it; on a held clock it stands filled.
    const k = t === 0 ? 1 : Math.min(1, Math.max(0, (t - since) / FILLS));
    const filled = lid.share === null ? 0 : was + (lid.share - was) * (1 - (1 - k) ** 3);
    if (c === null || (filled === share && wakes === 1 && painted === -2)) return 1;
    share = filled;
    painted = wakes === 1 ? -2 : -1;
    c.fillStyle = '#171426';
    c.fillRect(0, 0, TUBE.w, TUBE.h);
    if (wakes < .45) {
      // A line of light that opens to the whole of it.
      const open = Math.max(0, (wakes - .15) / .3) ** 2;
      c.fillStyle = '#05070c'; c.fillRect(0, 0, TUBE.w, TUBE.h);
      c.fillStyle = '#f4f8ff'; c.fillRect(0, TUBE.h / 2 - 2 - open * TUBE.h / 2, TUBE.w, 4 + open * TUBE.h);
    } else {
      c.save();
      c.translate(0, 30);
      paintLid(c, lid, filled);
      c.restore();
      if (wakes < 1) { c.fillStyle = `rgb(244 248 255 / ${(1 - (wakes - .45) / .55).toFixed(2)})`; c.fillRect(0, 0, TUBE.w, TUBE.h); }
    }
    glass(c);
    screen.map!.needsUpdate = true;
    return 1;
  };
}

export const computer: Build = ({ body, joint, move, turn, wears }) => {
  turn(0);
  room(joint(body), DESK_ROOM.low, DESK_ROOM.high);
  const all = joint(body), beige = coat(0xd8cfb4, -.35, .04), old = coat(0xb9ae90, -.35, .03), dark = coat(0x2a2f3a, -.2, .02), warm = coat(0xff996d, .16, .61), enamel = coat(0xff7755, .15, .34), led = coat(0x64ff8c, 0, 1);
  all.rotation.set(SEEN[0], SEEN[1], 0);
  // All of it stands on the floor, and is as high as she needs it (ruth.ts `DESK`): the top shelf under the keys, the stool under her.
  const floor = DESK_ROOM.low[1], of = RUTH_TALL / 100, top = floor + DESK.keys * of - 6.2, low = floor + 14;
  // The trolley: a shelf of sheet steel on four tubes, half a one under it, a rail to push it by, and four castors, one of them turned the wrong way.
  for (const [y, x, w] of [[top, -15, 80], [low, -30, 48]] as const) {
    all.box(steel, x, y - 1.5, 0, w, 3, 48);
    all.box(slate, x, y + .1, 0, w - 5, .6, 43);
    all.box(slate, x, y - 2.1, 24.2, w - 4, 2, .8);
  }
  for (const x of [-53, 23]) for (const z of [-21, 21]) {
    all.box(steel, x, (top + floor) / 2, z, 3, top - floor - 5, 3);
    all.ball(ink, x, floor + 2.9, z, 2.9, 2.9, x > 0 && z > 0 ? 2.9 : 1.6);
    all.box(steel, x, floor + 5.6, z, 3.6, 3, 3.6);
  }
  all.cord(steel, 1.3, [-55, top, -18], [-61, top + 8, -18], [-62, top + 9, 0], [-61, top + 8, 18], [-55, top, 18]);
  // On the lower one the machine itself, with its slots and its one green light.
  all.box(beige, -30, low + 5.8, 0, 42, 11, 38);
  all.box(old, -30, low + 5.8, 19.4, 39, 8.4, .8);
  all.box(dark, -39, low + 7.4, 20.1, 14, 1.5, .5);
  all.box(dark, -39, low + 4.2, 20.1, 14, 1.5, .5);
  all.box(old, -15, low + 7.4, 20.1, 4.2, 3, .9);
  all.box(led, -22.5, low + 3.6, 20.1, 1.3, .9, .6);
  all.cord(ink, 1.1, [-49, low + 9, -18], [-60, low + 4, -16], [-61, top - 6, -20], [-52, top + 14, -26]);
  // The monitor: a foot, and a box as deep as it is wide that narrows behind the tube. It is turned half to her and half to us.
  const set = joint(all, -23, top, -5);
  set.rotation.y = .22;
  set.scale.setScalar(.80);
  set.shape(old, new THREE.CylinderGeometry(13, 17, 4, 28), 0, 1.5, -2);
  const head = joint(set, 0, 32, 0);
  head.rotation.x = -.05;
  head.box(beige, 0, 0, 4, 63, 55, 13);
  const behind = new THREE.CylinderGeometry(21, 41, 30, 4, 1).rotateY(PI / 4).rotateX(-PI / 2);
  head.shape(old, behind.scale(1, .86, 1), 0, 0, -16);
  // Its bezel goes in to the glass, wider below, where the knobs are.
  head.box(old, 0, 2.4, 10.2, 55, 43.5, 1.4);
  head.box(dark, 0, 2.4, 10.7, 52, 40.5, 1.2);
  for (const [i, x] of [12, 17, 22].entries()) head.shape(i === 2 ? dark : old, new THREE.CylinderGeometry(1.5, 1.7, 1.8, 14).rotateX(PI / 2), x, -23.4, 11.2);
  head.box(old, -20, -23.6, 10.9, 12, 2.6, .5);
  // A yellow slip somebody has stuck to it, long unreadable.
  head.box(0xf2d95c, -28, 21, 11.6, 8, 8, .4, -.12);
  const tube = joint(head, 0, 2.4, 11.4), picture = joint(body), paints = screenOf(tube, 50.5, 38.6, picture);
  picture.visible = false;
  // The keyboard, where her hands are, turned to her: ENTER is the coral one. The tube's light lies on it.
  const keys = joint(all, STOOL[0] - DESK.ahead * of - 1, top, STOOL[2] - 3);
  keys.rotation.y = -.72;
  const board = joint(keys);
  board.rotation.x = .06;
  board.box(beige, 0, 1.4, 0, 48, 3, 18);
  board.box(old, 0, 2.9, 0, 45, .8, 15);
  for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) {
    if (j === 4 && i > 2 && i < 10) continue;
    board.shape(i === 13 && j === 2 ? warm : i === 0 || i === 13 ? old : cream, new THREE.BoxGeometry(2.6, 1.5, 2.3), -21.2 + i * 3.26, 4, -5.6 + j * 2.8);
  }
  board.box(cream, -1.6, 4, 5.6, 21.8, 1.5, 2.3);
  const lit = new THREE.PlaneGeometry(54, 28, 12, 6).rotateX(-PI / 2), glow: number[] = [], pos = lit.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const k = Math.max(0, 1 - (pos.getZ(i) + 14) / 28 - .4 * (pos.getX(i) / 27) ** 2);
    glow.push(k * .8, k * .55, k * .5);
  }
  lit.setAttribute('color', new THREE.Float32BufferAttribute(glow, 3));
  const light = new THREE.MeshBasicMaterial({ color: white, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), spill = new THREE.Mesh(lit, light);
  spill.position.y = 5.4;
  keys.add(spill);
  const mug = joint(all, 17, top, -15);
  mug.shape(enamel, new THREE.CylinderGeometry(4.6, 4.1, 9.6, 24), 0, 5, 0);
  mug.ring(cream, 0, 9.8, 0, 4.3, .5, PI / 2);
  mug.ring(enamel, 4.8, 5.6, 0, 3, 1.05);
  mug.ball(0x6d322a, 0, 9.8, 0, 4, .24, 4);
  // Her stool: a foot on the floor, a post, a round seat as high as she sits.
  const seat = joint(all, STOOL[0], floor, STOOL[2]), high = DESK.seat * of;
  const turned = (color: number, profile: readonly (readonly [number, number])[]): void => seat.shape(color, new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), 24), 0, 0, 0);
  turned(navy, [[0, 0], [13, 0], [13, 1.6], [6, 3.4], [2.6, 5], [2.6, high - 7], [6, high - 5], [0, high - 4.6]]);
  seat.ring(steel, 0, 1.6, 0, 12.6, .6, PI / 2);
  turned(0xbc6949, [[0, high - 5], [11, high - 5], [12.6, high - 3.6], [12.8, high - 1.4], [11.8, high], [0, high]]);
  seat.ring(0xf4ab73, 0, high - 1, 0, 12.6, .5, PI / 2);
  // Her chair, before she sits on it: then it is in her own picture (room-acts.ts `ruthFilmed`).
  const chair = emptyChair();
  if (chair !== null) {
    seat.visible = false;
    picture.add(chair);
  }
  // On the stage it is in the room's photograph, and only its screen is drawn; anywhere else it is drawn whole.
  let there: boolean | null = null;
  move((t) => {
    if (t !== 0 && there === null) {
      let up: THREE.Object3D | null = body;
      while (up !== null && up.userData['hangs'] !== true) up = up.parent;
      there = up !== null;
      all.visible = !there;
      picture.visible = there;
    }
    const empty = wears('empty', t) > .5, much = paints(t, empty);
    if (chair !== null) chair.visible = empty;
    light.opacity = .30 * much;
    body.rotation.set(0, 0, 0);
  });
};
