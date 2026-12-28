// Her hands with the parts they keep, in the fight: the picture one was handed at a dock (`parts.ts`), turned so that its arm comes from the left. A part that is painted anew is in the fight by itself.
import { type Painting, seen, sharpened } from './softly.ts';
import type { Painted } from '../client/hold-hand.ts';
import { has, picture, url } from './art.ts';
import { type Forearm, forearmIn, ownIn as itsOwn } from './jib.ts';
import { grownInk, INK_KNUCKLES, INKED, inkedIn } from './ink-hands.ts';
import { handOf, type Handed, inFight as inPlum, partIn, partOf } from './parts.ts';

type At = readonly [number, number];
/** In dots of the picture. `wrist` and `whole`: where its forearm comes in and where it is wholly there, with the middle and half the breadth of it; `heel`: the heel of the hand, on which its number stands; `tip`: the working end of the part.
 * `lean`: how far the part leans from the way of the hand, in radians; `long`: how long that is; `s`: how large a dot is, in halves of a palm: 2 for all that its hand is wide over its knuckles, so that every hand is of one size; `how` it works on a hull: its face lies flat against it, its point goes in, it goes round it, or it lies over it; `into`: how far in. */
export type Held = { readonly wrist: readonly [number, number, number]; readonly whole: readonly [number, number, number]; readonly heel: At; readonly tip: At; readonly lean: number; readonly long: number; readonly s: number; readonly how: 'flat' | 'point' | 'round' | 'over'; readonly into: number; /** How much steeper it hangs at rest, in radians: a broad part lay over the hand beside it. */ readonly hangs?: number; /** Its forearm is painted before something broad. */ readonly set?: boolean; /** It is drawn in ink, and stays as it is: neither its colours nor its breadth are made to go with an arm. */ readonly ink?: boolean };
/** These have a picture of their own for the fight (`grip-`): in the one from the dock there is a bar in the jaw, a second hand on the perch, and a wrist that turns back on itself; and what was far larger there than the hand that has it is here as large as that, as it is in its bay (asked for so, 2026-12-23). */
/** Its picture in the fight, by the dress she has. */
const inFight = (part: string): string | null => inkedIn(part) ?? inPlum(part);
const OWN: Readonly<Record<string, Held>> = {
  ...INKED,
  'hook': { wrist: [68.1, 117.6, 35.2], whole: [93.7, 113.3, 33], heel: [134.8, 113.3], tip: [397.4, 55.4], lean: 0.0, long: 260, s: 0.01260, how: 'round', into: 0 },
  'jaw': { wrist: [68.1, 122.7, 47.1], whole: [93.7, 118.7, 46.2], heel: [134.8, 118.7], tip: [437.9, 101.3], lean: 0.03, long: 225, s: 0.01366, how: 'point', into: 50 },
  'perch': { wrist: [68.1, 135.9, 55.2], whole: [93.7, 131.6, 53.8], heel: [134.8, 131.6], tip: [439.7, 158.8], lean: 0.0, long: 256, s: 0.01173, how: 'flat', into: 21 },
  'shears': { wrist: [68.1, 130.1, 42], whole: [93.7, 125.4, 44.6], heel: [134.8, 125.4], tip: [431.4, 151], lean: 0.16, long: 306, s: 0.01132, how: 'point', into: 85 },
  'ram-head': { wrist: [2.0, 156.0, 58.0], whole: [38.0, 156.0, 61.0], heel: [48.0, 157.0], tip: [393.1, 155.3], lean: -0.01, long: 345, s: 0.0082, how: 'flat', into: 6 },
  'shutter': { wrist: [2.2, 149.5, 48.5], whole: [45.4, 145.0, 56.0], heel: [94.0, 150.0], tip: [356.6, 180.2], lean: 0.04, long: 264, s: 0.0082, how: 'flat', into: 14 },
  'long-lance': { wrist: [0, 158, 20], whole: [40, 158, 20], heel: [70, 158], tip: [216, 0.4], lean: -0.79, long: 215, s: 0.0286, how: 'point', into: 40 },
  'stoop': { wrist: [0, 108, 44], whole: [50, 108, 44], heel: [80, 108], tip: [462.1, 242.2], lean: 0.34, long: 405, s: 0.0167, how: 'flat', into: 10 },
  'wound-plug': { wrist: [2.0, 144.5, 58.0], whole: [34.0, 143.0, 62.0], heel: [44.0, 144.0], tip: [372, 137], lean: 0, long: 328, s: 0.0101, how: 'point', into: 60 },
  'chain-flail': { wrist: [2.0, 98.0, 54.0], whole: [38.0, 99.0, 53.0], heel: [82.0, 101.0], tip: [578, 101], lean: 0, long: 496, s: 0.0115, how: 'flat', into: 6 },
  'reprisal': { wrist: [2.0, 218.0, 55.0], whole: [34.0, 218.0, 55.5], heel: [52.0, 219.0], tip: [446, 199], lean: 0, long: 394, s: 0.01, how: 'flat', into: 6 },
  'full-volley': { wrist: [6.0, 155.0, 52.0], whole: [34.0, 155.0, 52.5], heel: [46.0, 154.0], tip: [224, 147], lean: 0, long: 178, s: 0.01, how: 'flat', into: 6 },
  'pair-line': { wrist: [20.0, 198.0, 51.5], whole: [56.0, 197.0, 51.0], heel: [96.0, 196.0], tip: [413, 190], lean: 0, long: 317, s: 0.01, how: 'flat', into: 6 },
  'burning-glass': { wrist: [4, 168.0, 59.5], whole: [34, 164.0, 67.5], heel: [39.5, 164], tip: [394, 120], lean: 0, long: 359, s: 0.01, how: 'flat', into: 6 },
  'cargo-vise': { wrist: [4, 123.5, 52.0], whole: [34, 122.0, 51.5], heel: [99.3, 122], tip: [440, 110], lean: 0, long: 341, s: 0.01, how: 'over', into: 10 },
  'convoy-line': { wrist: [2, 42.0, 41.5], whole: [14, 47.0, 45.0], heel: [58, 65], tip: [460, 67], lean: 0, long: 402, s: 0.01, how: 'over', into: 0 },
  'in-tow': { wrist: [4, 155.5, 59.0], whole: [34, 155.5, 57.0], heel: [105.8, 155.5], tip: [470, 130], lean: 0, long: 365, s: 0.01, how: 'over', into: 60 },
  'keelhaul': { wrist: [4, 128.0, 55.5], whole: [34, 128.0, 54.5], heel: [98.8, 128], tip: [480, 117], lean: 0, long: 381, s: 0.01, how: 'over', into: 20 },
  'pile-up': { wrist: [4, 124.0, 58.5], whole: [34, 124.0, 58.5], heel: [68.6, 123], tip: [390, 122.5], lean: 0, long: 322, s: 0.01, how: 'flat', into: 6 },
  'interdict': { wrist: [2.5, 167.0, 34.0], whole: [23.0, 168.5, 32.5], heel: [46.0, 170.5], tip: [367.6, 59.2], lean: -0.85, long: 340, s: 0.0118, how: 'flat', into: 6 },
};
/** What each does to a hull, where that is more than to lie flat against it; and which way it works, where that is not the way it is shown at a dock: 0 straight on from her arm. */
const DOES: Readonly<Record<string, Partial<Pick<Held, 'how' | 'into' | 'hangs'>> & { readonly way?: number }>> = {
  'wreck-lance': { how: 'point', into: 60 }, 'magnet': { into: 60 }, 'ring': { into: 60 }, 'net': { how: 'over', into: 40, way: 0 },
  'flaying-edge': { how: 'point', into: 40, way: 0.84 }, 'second-lance': { how: 'point', into: 60 }, 'breakers-saw': { how: 'point', into: 120, way: 0.06 }, 'quick-spur': { how: 'point', into: 24 },
  'override': { way: 0.1, hangs: 0.5 }, 'garden-heart': { way: 0 }, 'hull-iron': { way: 0 }, 'keel-line': { way: 0 },
};
/** How far behind the heel of the hand its forearm is wholly there, and where it ends, for all of it that is painted. */
const WHOLE = 0.36, ENDS = 0.68, SOFT = 36;
/** Where the forearm of a painted hand is wholly there, and where it ends, close behind the hand: how far down in its picture. What was painted beyond that is her arm's (`jib.ts`). */
export function cutOf({ wrist, heel = wrist.y }: Pick<Painted, 'wrist' | 'heel'>): { readonly whole: number; readonly ends: number } { const room = wrist.y - heel, ends = room > 24 ? heel + ENDS * room : wrist.y; return { ends, whole: room > 24 ? Math.min(ends - 20, heel + WHOLE * room) : ends - SOFT }; }
/** Turned from the dock to the fight: there an arm comes from below, here from the left. */
const turned = ({ h }: Handed, x: number, y: number): At => [h - y, x];
function heldOf(name: string, hand: Handed): Held {
  const { w, h, wrist, half, heel, works } = hand, { how = 'flat', into = 6, way = works.way, hangs = 0 } = DOES[name] ?? {}, x = Math.sin(way), y = -Math.cos(way);
  /* its working end is where it ends that way: where the table says only its middle, as for a mirror, it goes on to the edge of its picture */ const far = Math.max(0, Math.min(x > 0.01 ? (w - 4 - works.x) / x : x < -0.01 ? (4 - works.x) / x : 1e4, y < -0.01 ? (4 - works.y) / y : 1e4)), tip = turned(hand, works.x + x * far, works.y + y * far);
  const { ends, whole } = cutOf(hand), at = turned(hand, wrist.x, Math.min(heel, whole - 10)), long = Math.hypot(tip[0] - at[0], tip[1] - at[1]);
  return { wrist: [h - ends, wrist.x, half], whole: [h - whole, wrist.x, half], heel: at, tip, lean: way, long, s: 2 / hand.knuckles, how, into, hangs, ...(hand.set === true ? { set: true } : {}) };
}
const all = new Map<string, Held | null>();
/** The hand that keeps this part, by the name of its picture; null: it has none, and what she grows herself is a bare hand. */
function held(part: string): Held | null { const name = inFight(part) ?? ''; let it = all.get(name); if (it === undefined) { const hand = name.startsWith('arm-') ? null : handOf(name); all.set(name, (it = OWN[name] ?? (hand === null ? null : heldOf(name, hand)))); } return it; }
/** A hand she has grown is itself the part. In a fight it is a bare one like the others; where her hands are shown for what they are it is seen as it is painted. Null: the part is no such hand, or has no picture yet. */
export function grownOf(part: string): Held | null { const ink = grownInk(part); if (ink !== null) return INKED[ink]!; const name = partOf(part) ?? '', hand = name.startsWith('arm-') ? partIn(part)?.hand : undefined; if (hand === undefined) return null; const it = heldOf(name, hand), /* all of it works: it goes from its heel to its fingertips */ tip = turned(hand, hand.wrist.x, 4); return { ...it, tip, long: Math.hypot(tip[0] - it.heel[0], tip[1] - it.heel[1]) }; }
/** The name of the picture of the hand that keeps this part; null: it has none, and the hand is empty. */
export const gripOf = (part: string | undefined): string | null => (part === undefined || held(part) === null ? null : inFight(part));
/** A painted hand turned so that its forearm comes from the left, and that cut close behind its wrist, where it fades: between the columns of `wrist` and `whole`, whose middles and halves are read from the picture. What is beside the forearm or behind it is whole. */
export function laidFlat<T extends Pick<Held, 'wrist' | 'whole' | 'heel' | 'set'>>(im: Painting, it: T): { readonly picture: HTMLCanvasElement; readonly held: T; readonly arm: Forearm } {
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true })!; c.width = im.height; c.height = im.width; g.translate(c.width, 0); g.rotate(Math.PI / 2); g.drawImage(im, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
  const arm = forearmIn(g.getImageData(0, 0, c.width, c.height), it.wrist), set = it.set === true, high = c.height;
  /** The middle of the forearm in this column, and half of it. */ const across = (x: number): readonly [number, number] => { const { data } = g.getImageData(Math.round(x), 0, 1, c.height); const [y0, y1] = arm[Math.round(x)] ?? [0, high]; let from = y0, best = [0, 0] as readonly [number, number]; for (let y = y0; y <= y1; y++) if (y === y1 || data[4 * y + 3]! < 128) { if (y - from > best[1] - best[0]) best = [from, y]; from = y + 1; } return [(best[0] + best[1]) / 2, (best[1] - best[0]) / 2]; };
  const [a, mid, half] = it.wrist, [b] = it.whole, wrist = [a, ...(set ? [mid, half] as const : across(a))] as const, whole = [b, ...(set ? [mid, half] as const : across(b))] as const, heel = [it.heel[0], across(it.heel[0])[0]] as const;
  const rest = document.createElement('canvas'), q = rest.getContext('2d', { willReadFrequently: true })!; /* it goes over into one whose dots are read: out of a graphics card each hand took as long as all the rest of it (measured 2026-12-24) */ rest.width = Math.ceil(Math.max(1, b)); rest.height = high; q.drawImage(c, 0, 0); arm.slice(0, rest.width).forEach((run, x) => { if (run === null) return; const [from, to] = itsOwn(run, mid, half, set); q.clearRect(x, from, 1, to - from); });
  g.globalCompositeOperation = 'destination-in'; const fades = g.createLinearGradient(a, 0, b, 0); fades.addColorStop(0, 'rgba(0,0,0,0)'); fades.addColorStop(1, '#000'); g.fillStyle = fades; g.fillRect(0, 0, c.width, high); g.globalCompositeOperation = 'source-over'; g.drawImage(rest, 0, 0);
  return { picture: c, held: { ...it, wrist, whole, heel }, arm };
}
type Gripped = { readonly picture: Painting; readonly held: Held };
/** Settles when the hand of this part is to be cut anew, for its picture stood there softly (`softly.ts`); null: never. */
export const sharper = (part: string): Promise<unknown> | null => sharpened([gripPicture(part), ...ownPictures(part)].flatMap((name) => (name === null ? [] : (seen(url(name)) ?? []))));
/** Each part is cut once, for all fights: what is made of a picture is kept by that picture (`made` in high-arms.ts), so one that is cut anew for a fight is never let go. One that did not come is asked for again. */
function cutOnce<T>(cut: (part: string) => Promise<T>): (part: string) => Promise<T> {
  const all = new Map<string, Promise<T>>();
  return (part) => { let it = all.get(part); if (it === undefined) { all.set(part, (it = cut(part))); it.then(() => { if (sharper(part) !== null) all.delete(part); }, () => all.delete(part)); } return it; };
}
/** The name of the picture that such a hand is cut from; null: she has none for this part, and it hangs in a plain one. */
export function gripPicture(part: string): string | null { const ink = grownInk(part); if (ink !== null) return `grip-${ink}`; const tool = held(part); if (tool === null && grownOf(part) === null) return null; const name = (tool === null ? partOf(part) : inFight(part))!; return OWN[name] !== undefined ? `grip-${name}` : name.startsWith('arm-') ? name : `part-${name}`; }
/** The picture of that hand, or of the hand she has grown, its forearm cut close behind its wrist, and where its forearm is in it. */
export const gripIn = cutOnce(async (part): Promise<Gripped> => {
  const ink = grownInk(part); if (ink !== null) return { picture: await picture(`grip-${ink}`), held: INKED[ink]! };
  const tool = held(part), name = (tool === null ? partOf(part) : inFight(part))!, it = (tool ?? grownOf(part))!, im = await picture(gripPicture(part)!); if (OWN[name] !== undefined) return { picture: im, held: it };
  const flat = laidFlat(im, it); return name === 'net' ? { ...flat, held: { ...flat.held, heel: it.heel } } : flat;
});
/** The hands she grows herself, each with an outline of its own, so that one tells them apart in a fight at a glance (asked for so, 2026-12-24). In a fight a hand is empty: `fight-` is that picture, on the very dots of the one it is shown by at a dock, `arm-`; these have nothing in them there either and are taken as they are. One that has neither is a plain hand. */
const BARE = new Set(['shared-tendon', 'relay-muscle', 'clot', 'callus', 'bleeding-bud', 'late-bud', 'shed-limb', 'bone-plate', 'feeder-artery', 'pain-reflex', 'storing-tendon', 'lash', 'mimic-bud', 'new-hand', 'scar-bud', 'startle-reflex', 'settling-copy']);
/** The name of the picture of the hand that is this part, empty; null: it is a plain one, or it keeps a part that was taken. */
export function ownOf(part: string | undefined): string | null { const ink = grownInk(part); if (ink !== null) return ink; const name = part === undefined ? null : inFight(part); if (name === null || !name.startsWith('arm-')) return null; const it = name.slice('arm-'.length); return has(`fight-${it}`) ? `fight-${it}` : BARE.has(it) && has(name) ? name : null; }
/** Such a hand, its forearm coming from the left as with the others. `knuckles`: how wide it is over them. */
export type Own = Pick<Held, 'wrist' | 'whole' | 'heel' | 'set' | 'ink'> & { readonly knuckles: number; readonly hung?: Hung; /** What of it is at the edge of a ship that it holds, where that is not the middle of its palm. */ readonly over?: At };
/** What such a hand keeps of its own goes out over the picture it is shown by at a dock, and this one is so much higher (2026-12-24: Suture and Sling were taken for each other in two fights). */
const HIGHER: Readonly<Record<string, number>> = { 'arm-suture': 24 };
/** What hangs from such a hand, a picture of its own (`hang-`): `from` this dot of the hand it hangs by this one of its own, `at`; left of the line `before`, from its top down, it is on this side of the hand. */
export type Hung = { readonly picture: Painting; readonly from: At; readonly at: At; readonly before: readonly [At, At] };
/** `from` is in dots of its picture as it stands at a dock. */
const HANGS: Readonly<Record<string, Omit<Hung, 'picture'>>> = { 'arm-sling': { from: [425, 95], at: [145.3, 23.1], before: [[203.3, 2], [121.6, 38.8]] } };
const hungOf = (name: string): string => `hang-${name.slice('arm-'.length)}`;
/** The pictures a fight needs of the hand that is this part. */
export const ownPictures = (part: string): readonly string[] => { const ink = grownInk(part); if (ink !== null) return [`grip-${ink}`]; const own = ownOf(part), name = inFight(part); return own === null || name === null ? [] : [own, ...(HANGS[name] === undefined ? [] : [hungOf(name)])]; };
/** That place, in dots of its picture as it stands at a dock: a flat hand has the ship lying on it, Handover has it between its two hands, and only the tip of Finger touches it. */
const OVER: Readonly<Record<string, At>> = {
  'arm-sling': [450, 95], 'arm-offering-hand': [320, 85], 'arm-growth-gland': [290, 165], 'arm-wound-lifter': [150, 255], 'arm-cradle': [215, 250], 'arm-great-arm': [190, 175], 'arm-mimic-bud': [268, 190], 'arm-finger': [316, 160], 'arm-lash': [130, 200], 'arm-relay-muscle': [260, 250], 'arm-handover': [120, 415], 'arm-linked-shoulder': [166, 330],
  'arm-false-rib': [254, 300], 'arm-gullet': [262, 215], 'arm-dead-ahead': [262, 172], 'arm-thin-skin': [222, 240], 'arm-bleeding-bud': [207, 180], 'arm-storing-tendon': [175, 215], 'arm-budding-palm': [235, 200], 'arm-nerve-block': [255, 190], 'arm-constrictor': [279, 115], 'arm-bone-plate': [250, 110], 'arm-shed-limb': [140, 120], 'arm-shared-tendon': [294, 290], 'arm-feeder-artery': [165, 150], 'arm-pain-reflex': [123, 160], 'arm-spasm': [150, 220], 'arm-slender-hand': [96, 110],
};
export const ownIn = cutOnce(async (part): Promise<{ readonly picture: Painting; readonly held: Own }> => {
  const ink = grownInk(part); if (ink !== null) { const { wrist, whole, heel } = INKED[ink]!; return { picture: await picture(`grip-${ink}`), held: { wrist, whole, heel, knuckles: INK_KNUCKLES, ink: true } }; }
  const name = inFight(part)!, hand = handOf(name)!, hangs = HANGS[name], hung = hangs === undefined ? null : { ...hangs, picture: await picture(hungOf(name)), from: turned(hand, ...hangs.from) }, at = OVER[name], up = HIGHER[name] ?? 0, h = hand.h + up, { heel: low, half, knuckles } = hand, wrist = { x: hand.wrist.x, y: hand.wrist.y + up }, heel = low + up, { ends, whole } = cutOf({ wrist, heel });
  return laidFlat<Own>(await picture(ownOf(part)!), { wrist: [h - ends, wrist.x, half], whole: [h - whole, wrist.x, half], heel: [h - Math.min(heel, whole - 10), wrist.x], knuckles, ...(at === undefined ? {} : { over: turned({ ...hand, h }, at[0], at[1] + up) }), ...(hand.set === true ? { set: true } : {}), ...(hung === null ? {} : { hung }) });
});
/** On a phone a hand that holds is so much larger than one at rest (`arms.ts`). */
export const HOLDS = 1.12;
/** How far the working end is from the heel of the hand when it works on a hull, in halves of a palm, and whether it goes round the hull or over it and ends beyond. */
export function toolOf(part: string): { readonly long: number; readonly past: boolean } | null { const g = held(part); return g === null ? null : { long: g.s * (Math.hypot(g.tip[0] - g.heel[0], g.tip[1] - g.heel[1]) + (g.how === 'over' || g.how === 'round' ? g.into : -g.into)), past: g.how === 'over' || g.how === 'round' }; }
