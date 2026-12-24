import * as T from 'three';
import { canvas, group, mesh, paint, rod } from '../materials.ts';
import { symbols, type TrickMark } from '../flat.ts';
import { P } from '../palette.ts';
import { ease, once, type Figure } from './kit.ts';

/**
 * One of Old No's signs, a thing and nobody: a round of old enamel with a kind of trick struck out on it, on a pole he has
 * rammed up through his floor. It is a body like the others because it stands in the row and is landed on. As a trick of
 * its kind is played it whips down at her on its pole; struck, it rings; felled, it goes over flat, and it comes up out of
 * the heap the same way backwards.
 */
const TALL = 138, FACE = 104, R = 34;
/** It stands this far before the row, for he reaches out over the ground his signs are on. */
const NEARER = 74;

/** The enamel, painted with the light on it: cream where it still shines, rust where it has chipped, the kind of trick in black and the red ring struck across it. */
const enamel = (kind: TrickMark) => once(() => {
  const c = canvas(512, 512), { sin, cos, PI } = Math;
  c.translate(256, 256);
  const lit = c.createRadialGradient(-90, -110, 20, 0, 0, 300);
  lit.addColorStop(0, '#efe7cd'); lit.addColorStop(.55, '#cfc5a4'); lit.addColorStop(1, '#7f775f');
  c.fillStyle = lit; c.beginPath(); c.arc(0, 0, 250, 0, 2*PI); c.fill();
  // The scene-graph reader has a blank canvas with no browser path API.
  if (typeof Path2D !== 'undefined') { c.save(); c.scale(9.6, 9.6); c.fillStyle = '#16141a'; c.fill(new Path2D(symbols[kind])); c.restore(); }
  c.lineCap = 'butt'; c.strokeStyle = '#c0211f'; c.lineWidth = 46;
  c.beginPath(); c.arc(0, 0, 208, 0, 2*PI); c.stroke();
  c.beginPath(); c.moveTo(-150, -150); c.lineTo(150, 150); c.stroke();
  // Chipped to the iron round the rim, and run with rust under each chip.
  for (let i = 0; i<15; i++) {
    const a = i*2.399+symbols[kind].length, x = cos(a)*(226+i%3*8), y = sin(a)*(226+i%4*6), w = 9+i*7%17;
    c.fillStyle = '#6b3a1c'; c.beginPath(); c.ellipse(x, y, w*1.3, w, a, 0, 2*PI); c.fill();
    c.fillStyle = '#1d1613'; c.beginPath(); c.ellipse(x, y, w*.8, w*.6, a, 0, 2*PI); c.fill();
    if (y<150) { c.fillStyle = 'rgba(107,58,28,.4)'; c.fillRect(x-w*.35, y, w*.7, 34+i*13%50); }
  }
  return new T.MeshBasicMaterial({ map: new T.CanvasTexture(c.canvas), color: 0xd6d6d6, transparent: true });
});
const FACES: Readonly<Record<TrickMark, () => T.MeshBasicMaterial>> = { spin: enamel('spin'), grind: enamel('grind'), hands: enamel('hands'), flip: enamel('flip') };
const plateGeo = once(() => new T.CylinderGeometry(R, R, 3, 40).rotateX(Math.PI/2));
const faceGeo = once(() => new T.CircleGeometry(R-.6, 40));
/** What of the floor came up with it. */
const LUMPS = [[-13, 4, 6, 9], [11, 3, 9, 8], [2, 3, 14, 7], [-5, 5, -7, 10], [16, 3, -4, 6]] as const;

const signOf = (kind: TrickMark) => ({ tall: TALL, make(rank: number): Figure {
  const root = new T.Group(), at = group(root, 0, 0, NEARER), up = group(at), face = group(up, 0, FACE, 4);
  // No two of them stand alike.
  const leans = [-.05, .07, -.09, .04][rank%4]!, turned = [-.34, -.2, -.42, -.26][rank%4]!;
  rod(up, P.nickel, [0, -6, 0], [0, FACE+R-6, 0], 3, 2.5, 9);
  for (const y of [-15, 15]) mesh(face, P.scar, new T.BoxGeometry(10, 5, 3), 0, y, -3.2);
  mesh(face, P.iron, plateGeo());
  const front = new T.Mesh(faceGeo(), FACES[kind]()); front.position.z = 1.8; face.add(front);
  for (const y of [-15, 15]) mesh(face, P.pewter, new T.SphereGeometry(1.7, 8, 6), 0, y, 2.2);
  for (const [x, y, z, s] of LUMPS) { const lump = mesh(at, x>0 ? P.stone : P.tomb, new T.DodecahedronGeometry(s), x, y-2, z); lump.rotation.set(x, s, z); }
  return { root, pose({ time, attack, hit, dying }) {
    // Over in one swing, up again a little as the plate meets the floor, and flat.
    const over = ease(.04, .5, dying)-.09*Math.sin(Math.PI*Math.min(1, Math.max(0, (dying-.5)/.24))), stands = 1-over;
    const rings = hit*Math.sin(time*46), whips = attack*(1.15-.15*attack);
    up.rotation.z = (leans+.012*Math.sin(time*1.3+rank))*stands+.62*whips-.2*hit+.03*rings-1.5*over;
    up.position.y = 6*over;
    face.rotation.y = (turned+.03*Math.sin(time*.9+rank*2))*stands+.24*rings+1.35*over;
    face.rotation.z = -.1*whips;
  } };
} });
export const noSpin = signOf('spin'), noGrind = signOf('grind'), noHands = signOf('hands'), noFlip = signOf('flip');
