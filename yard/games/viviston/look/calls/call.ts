// What a signal in the new look is made of: who or what has come, over her or beside her; the one or two hands of hers that do something about it, while the others lie folded; and what each answer is, done with a hand (asked for so, 2026-12-23).
// Each is told by one number, the ms since the page stood, at the moments the sounds have (`client/signals/moments.ts`): so it can be cut at any time, and drawn as it is afterwards at once.
import type { DesignBox } from '../../../../packages/shell/src/game.ts';
import type { Reach, Spot } from '../../client/fight/arms-types.ts';
import type { Stand } from '../../client/her-layer.tsx';
import type { Cue } from '../../client/signals/heard.ts';
import { mix } from '../../client/signals/scene.ts';
import type { sound } from '../../client/sound/mouth.ts';
import { turnedBy } from '../hull.ts';
import type { Round } from '../people.ts';
import type { Rest } from '../rests.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';

export type G = CanvasRenderingContext2D;
/** A picture by its name: empty as long as it is not here (`calling.ts`), so nothing may be read off its size before that. */
export type Art = (name: string) => HTMLImageElement | HTMLCanvasElement;
/** The room for it, in the window's pixels. */
export type Room = {
  /** The middle of what has come, and how many pixels one of the page is there: in the widest window 1. */
  readonly mid: Spot; readonly unit: number;
  /** The middle of another thing that is there, where there is one. */ readonly side: Spot;
  /** Seconds, for what sways or glows on afterwards; nought where nothing is to move. */
  readonly now: number;
  /** A place of hers, as she moves: `rib:0` by her bow. */
  readonly of: (part: string) => (Spot & { readonly r: number }) | null;
  /** The container it is about, where it is about one: its place behind her ribs, and its picture. */
  readonly box: { readonly id: string; readonly picture: string };
  /** The picture of the piece of a ship that she would give back, where there is one: the last she took. */ readonly piece: string;
  /** The place of the cubicle that she would lose. */ readonly rack: string;
  /** Whoever came aboard first, where they are painted: the picture, and the round window over their face, in widths of it. */ readonly first: { readonly picture: string; readonly head: Round } | null;
  /** The day of the run. */ readonly day: number;
  /** The lights of the city: how many are lit of how many, and which those are in this run (`staysOf`). */ readonly lights: { readonly lit: number; readonly of: number; readonly drawn: number };
};
/** What of hers, and of the city, a scene is about. */
export type About = Pick<Room, 'box' | 'piece' | 'rack' | 'first' | 'lights' | 'day'>;
/** Where a thing hangs from a hand, the middle of its upper edge. */
export type Web = Spot & { readonly turn: number };
/** A hand that does something: the one whose arm grows out of her nearest to `near`. `lies` is how it would lie folded. */
export type Doing = { readonly near: number; readonly does: (lies: Reach, rest: Rest) => Reach };
/** What an answer is, done with her hand on the thing itself. `ms`: how long it takes her alone; `rests`: how long it is seen done before the answer is given. */
export type Deed = { readonly to: Spot; readonly ms?: number; readonly rests?: number } & (
  /** One of her containers, or `n` of them one under the other, is set down: the middle of its lower edge at `to`, turned so far and so wide there. */
  | { readonly takes: 'box'; readonly turn: number; readonly wide: number; readonly n?: number; /** What lights up there is the page's, not an empty outline. */ readonly bare?: true }
  /** A thing is taken at `from`, where it is half as thick as `r`, or hung up from above, and pulled to `to`. `by`: a hand that is at work already does it itself, and what it does is told where it is told. `heavy`: how closely it goes after the pointer, ms. `faces`: which way a hand that closes round it reaches for it, straight up if not said. `line`: it goes only along the line to `to`, so far back and so far on. */
  | { readonly takes: 'thing'; readonly from: Spot; readonly r: number; readonly hangs?: true; readonly by?: number; readonly heavy?: number; readonly faces?: number; readonly line?: readonly [least: number, most: number]; /** What is heard as it gives. */ readonly heard?: Parameters<typeof sound.pulls>[0]; readonly drawn?: true }
  /** An empty hand goes there, and does this there. */
  | { readonly takes: 'hand'; readonly on?: Reach['on']; /** A hand that is at work already goes itself. */ readonly by?: number; /** The page draws that hand, and it is a large one that comes up behind her. */ readonly drawn?: true });
/** How far the deed is that is under way: whose it is, where the thing is now, how far that is from where it was, 0 to 1, for how long it has been done, ms; 0: it is not; and how far the hand has come to it. */
export type Moved = { readonly id: string; readonly at: Spot; readonly go: number; readonly done: number; readonly came: number };
export type Moment = {
  /** Null: none of the arms along her back is seen; the page draws those that do something, large, behind her. */ readonly hands: readonly Doing[] | null;
  /** Draws what is behind her. */ readonly behind?: (g: G, art: Art, near: (id: string) => number) => void; /** That goes on as far down as it goes: it stands beside her. */ readonly beside?: true;
  /** How wide her wound (`Call.wound`) is open by now, if not as wide as it was. */ readonly wound?: number;
  /** How many lights the city has by now, where a deed lights them: the bar counts along, and the map does not light them again. */ readonly lit?: number;
  /** By the answer they are. An answer without one is only pressed. */ readonly deeds: Readonly<Record<string, Deed>>;
  /** Draws what is there, after her hands; `web`: where a thing hangs from each of `hands`, `wrist`: where one is tied round its arm; `near`: how plainly each answer is pointed at, 0 to 1. */ readonly draw?: (g: G, art: Art, web: (hand: number) => Web | null, near: (id: string) => number, wrist: (hand: number) => Web | null) => void;
};
/** Where an answer stands: left, top, width. `thing`: the place of what it is about, that is pressed and pulled too: left, top, width, height, and how far it is turned, in degrees. In the pixels of the page the scene is laid for (`LAID`). */
type Stands = { readonly at: readonly [number, number, number]; readonly thing?: readonly [number, number, number, number, number]; /** Its lines end at the right. */ readonly right?: true };
/** Somebody who has come to talk to her: large, by themselves on her dark page, and no hand holds them. In a painting of their own (`people.ts`), that fills the page's left side from the bar down and ends at `to`, or, wider than it is high, stands `over` her from the bar down; or stands in its lower right corner and begins at `from`; or cut free, their left, top and height, seen the other way round where they are `turned`, and out into the dark at the foot, or down to their own feet where they are `whole`: so many dots wide, 1000 high (asked for so, 2026-12-23). */
export type Somebody = { readonly id: string; readonly to: number; readonly over?: true; /** All of it is seen in every window, and it ends above the foot of a high one. */ readonly whole?: true } | { /** Whoever came aboard first, whole, on the ground at that side. */ readonly aboard: true; readonly to: number } | { readonly id: string; readonly from: number } | { readonly cut: string; readonly at: readonly [number, number, number]; readonly turned?: number; readonly whole?: number };
/** Where a dot of somebody cut free is on the page, their picture 1000 dots high and, where it is turned round, `turned` wide. */
export const onThem = (who: Extract<Somebody, { cut: string }>, [x, y]: P): readonly [number, number] => { const [left, top, high] = who.at, k = high / 1000; return [left + (who.turned === undefined ? x : who.turned - x) * k, top + y * k]; };
/** `mid`: the middle of what has come; `side`: of another thing; `unit`: pixels of the page for one of it; `her`: where she lies, if not as at a dock; `words`: how wide the words at the upper left are. */
export type Lay = { readonly mid: readonly [number, number]; readonly side?: readonly [number, number]; readonly unit: number; readonly who?: Somebody; /** Who has come with them, cut free too. */ readonly too?: Extract<Somebody, { cut: string }>; readonly her?: (box: DesignBox) => Stand; readonly words?: number; readonly answers: Readonly<Record<string, Stands>> };
export type Call = {
  readonly pictures: (about: About) => readonly string[];
  /** What is heard besides what is told of it. */ readonly hears?: readonly Cue[];
  /** A wound of hers: which rib, and how wide it is open. */ readonly wound?: readonly [rib: number, open: number];
  /** A container of hers is out of its rack for it. */ readonly box?: true;
  /** On a desk and on a phone, each laid for one page (`LAID`). */ readonly desk: Lay; readonly phone: Lay;
  readonly at: (room: Room, t: number, moved: Moved | null) => Moment;
};

/** She lies as at a dock: a little lower than in a fight. */
export const standing = (box: DesignBox): Stand => { const at = lies(box); return box.form === 'phone' ? { x: box.size.w * 0.469, y: box.size.h * 0.708, w: box.size.w * 0.56 } : { ...at, y: at.y + 42 }; };

/** The page a scene is laid for. */
export const LAID: Readonly<Record<'desk' | 'phone', DesignBox['size']>> = { desk: { w: 1664, h: 899 }, phone: { w: 844, h: 390 } };
/** Where the scene lies on the page there is, all of it as one picture and whole, whatever the shape of the window: `k` times as large as it is laid, its upper left corner at `x`, `y`; `box`: the page it is laid for, as it lies in the window; `stand`: where she lies on the page. (Laid in a page's own pixels, answers stood beyond the edge of every window but one shape, 2026-12-23.) */
export type Fitted = { readonly k: number; readonly x: number; readonly y: number; readonly box: DesignBox; readonly inside: Stand; readonly stand: Stand };
export function fitted(box: DesignBox, { her = standing, who }: Pick<Lay, 'her' | 'who'>): Fitted {
  const size = LAID[box.form ?? 'desk'], k = Math.min(box.size.w / size.w, box.size.h / size.h), inside = her({ ...box, size }), /* beside a painting that stands at a side of the page nothing is left free there */ free = box.size.w - k * size.w, x = who === undefined || 'cut' in who ? free / 2 : 'to' in who ? 0 : free;
  // She lies as high as anywhere else on such a page, if there is room for that.
  const y = Math.min(box.size.h - k * size.h, Math.max(0, her(box).y - k * inside.y));
  return { k, x, y, inside, stand: { ...inside, x: x + k * inside.x, y: y + k * inside.y, w: k * inside.w }, box: { ...box, size, scale: box.scale * k, offset: { x: box.offset.x + x * box.scale, y: box.offset.y + y * box.scale } } };
}

/** From one place to another in a bow that rises over the straight line. */
export const bowed = (a: Spot, b: Spot, t: number, high: number): Spot => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) - Math.sin(Math.PI * t) * high });
/** A place on a picture that is hung up at `mid`, one of its dots `k` pixels large. */
export const placed = (at: Spot, turn: number, k: number, [mx, my]: P) => (x: number, y: number): Spot => { const [dx, dy] = turnedBy([(x - mx) * k, (y - my) * k], turn); return { x: at.x + dx, y: at.y + dy }; };
export const hung = (g: G, at: Spot, turn: number, k: number, [mx, my]: P, what: () => void): void => { g.save(); g.translate(at.x, at.y); g.rotate(turn); g.scale(k, k); g.translate(-mx, -my); what(); g.restore(); };
/** A hair-thin line of light, in the dots of what is hung up. */
export function hairline(g: G, line: readonly P[], colour: string, lit: number): void {
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [wide, much] of [[8, 0.14], [2, 0.9]] as const) { g.strokeStyle = `rgba(${colour},${(much * lit).toFixed(3)})`; g.lineWidth = wide; g.beginPath(); line.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.stroke(); }
}
let sheet: HTMLCanvasElement | null = null;
/** An empty sheet to lay a picture down on first. */
export function scrap(w: number, h: number): readonly [HTMLCanvasElement, G] { sheet ??= document.createElement('canvas'); if (sheet.width < w || sheet.height < h) { sheet.width = Math.max(w, sheet.width); sheet.height = Math.max(h, sheet.height); } const g = sheet.getContext('2d') as G; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, sheet.width, sheet.height); return [sheet, g]; }
const dyes = new WeakMap<object, Map<string, HTMLCanvasElement>>();
/** A picture in another light, made once and kept, so that nothing large is filtered in every frame. One that is still coming in is as it is. */
export function dyed(im: ReturnType<Art>, filter: string): ReturnType<Art> {
  if (!('naturalWidth' in im)) return im; let all = dyes.get(im); if (all === undefined) dyes.set(im, (all = new Map())); const had = all.get(filter); if (had !== undefined) return had;
  const c = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }), g = c.getContext('2d') as G; g.filter = filter; g.drawImage(im, 0, 0); all.set(filter, c); return c;
}
/** So bright is what is drawn next: only as long as that is another than its own. */
export const shines = (g: G, much: number): void => { g.filter = Math.abs(much - 1) < 0.015 ? 'none' : `brightness(${much.toFixed(2)})`; };
