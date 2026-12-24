import * as T from 'three';
import { machine } from '../../machine.ts';
import { machineAt } from '../machine.ts';
import { type PartShot, drawCutout, drawPart } from '../partkit.ts';
import { HIDE_SHOTS } from '../hideshots.ts';
import { KERB_SHOTS } from '../kerbshots.ts';
import { FRAME_SHOTS } from '../frameshots.ts';
import { PART_SHOTS } from '../partshots.ts';
import { GIFT_SHOTS, drawGift } from '../giftshots.ts';

const r = new T.WebGLRenderer({ alpha: false, antialias: false, preserveDrawingBuffer: true });
/** The gods' gifts by their picture's key (shape.tsx `giftArt`). */
const GIFTS = Object.fromEntries(Object.entries(GIFT_SHOTS).map(([id, shot]) => [`gift_${id}`, shot]));
/** Her machine as a page with no 3D stands it: whether it has had its card. Its picture is 1.4 times as wide as it is, for the heap under its neck. */
const MACHINES: Readonly<Record<string, boolean>> = { 'thing.chipper': false, 'thing.chipper_fed': true };
function drawMachine(to: T.WebGLRenderer, fed: boolean, wide: number): void {
  machine.fed = fed; const made = machineAt('asked'), scene = new T.Scene(), lens = new T.PerspectiveCamera(12, 140/125, 100, 2000); made.animate(0); scene.add(made.root);
  // Light with nothing behind it would be a dark pane on a clear canvas.
  made.root.traverse((o) => { if (o instanceof T.Mesh && (o.material as T.Material).blending === T.AdditiveBlending) o.visible = false; });
  lens.position.set(-120, 90, 590); lens.lookAt(0, 57, 0); to.setSize(wide, Math.round(wide*125/140), false); to.setClearColor(0, 0); to.clear(); to.render(scene, lens);
}
/** What stands in a Stash and what the frame round a page is made of, cut out: on a clear canvas of its own. */
const CUTOUTS: Readonly<Record<string, PartShot>> = { ...HIDE_SHOTS, ...KERB_SHOTS, ...FRAME_SHOTS };
let clear: T.WebGLRenderer | null = null;
/** Draws a part's, a gift's or a cut-out's picture at three times its size and prints it down, as a WebP no heavier than `most` bytes. */
function draw(id: string, size: number, most: number): string {
  const gift = GIFTS[id], cut = CUTOUTS[id], fed = MACHINES[id], from = cut === undefined && fed === undefined ? r : (clear ??= new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }));
  if (fed !== undefined) drawMachine(from, fed, size*3); else if (cut !== undefined) drawCutout(from, cut, size*3); else if (gift !== undefined) drawGift(r, gift, size*3); else drawPart(r, PART_SHOTS[id as keyof typeof PART_SHOTS], size*3);
  const small = document.createElement('canvas'); small.width = size; small.height = Math.round(size*from.domElement.height/from.domElement.width);
  const c = small.getContext('2d')!; c.imageSmoothingQuality = 'high'; if (id in HIDE_SHOTS) c.filter = 'brightness(1.22)'; c.drawImage(from.domElement, 0, 0, small.width, small.height);
  let quality = .9, url = small.toDataURL('image/webp', quality);
  while (url.length*.75 > most && quality > .5) { quality -= .04; url = small.toDataURL('image/webp', quality); }
  return url;
}
Object.assign(window, { __parts: { ids: () => [...Object.keys(PART_SHOTS), ...Object.keys(GIFTS), ...Object.keys(CUTOUTS)], draw } });
