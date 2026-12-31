// The door to every picture of a person. A page asks with how far he is (`far`, from 0 to 1 with all its decimals,
// content/far.ts), what he wears (`gear`, by the names of content/gear.ts) and how large, and never asks what is drawn.
// Behind it stands drawn/, a folder from the owner's own machine (letters 695 to 699, 2026-12-27): it comes whole, is replaced
// whole and is never edited here. What is drawn here beside it (pen.ts, home.ts, worn.js) is on the same grid.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useForm } from "../../../../packages/shell/src/app/box.ts";
import type { Worn } from "../../content/gear.ts";
import { HERO as NAME, PARTNER } from "../../content/who.ts";
import { seatsTaken, whoOf } from "../../fight/joins.ts";
import { PEOPLE, paintedAs } from "../../fight/people.ts";
import { Painted, dotOf, useSharp } from "./canvas.tsx";
import type { Mood, SceneAsk, SceneName } from "./drawn/index.js";
import type { GroundFacts } from "./plan.ts";
import { CELL, paintPlan } from "./plan.ts";
import type { PlaceName, Scenery, Today } from "./places.ts";
import { PLACE, paintBed, paintBoard, paintElevator, paintGivesIn, paintInBed, paintInGivesIn, paintInElevator, paintOver, paintPlace } from "./places.ts";
import { drawBroom, paintHome, paintStop } from "./ends.ts";
import type { Aboard } from "./ride.ts";
import { paintRide } from "./ride.ts";
import { KITCHEN, WINDOW, paintInKitchen, paintInWindow, paintKitchen, paintWindow } from "./home.ts";
import { drawMower } from "./mow.ts";
import { repainted, tone, useTone } from "./tone.ts";
export { groundOf } from "./tone.ts";
import { INK } from "../skin.tsx";
import { CARD, lowest, onCard } from "./cards.ts";
import { type Lies, onFloor } from "./floor.ts";
import { gloves, wornOn } from "./worn.js";
import { OPENS_SIZE, paintOpens } from "./opens.ts";
import { HERO, MOW_PACE, MOW_SHEET, POSES_DRAWN, SCENE_SIZE, TESS_POSES, drawPerson, drawScene, paint, person, piece, portrait, thing } from "./drawn/index.js";

export type Looks = {
  /** From 0 to 1, with all its decimals. */
  readonly far: number;
  readonly gear: Worn;
  /** Who has signed, in their order: over his shoulder he has the old staff card of each, on a band of their own colour. */
  readonly signed?: readonly string[];
  /** He left the house in slippers, and has them on until the second city. */
  readonly slippers?: boolean;
};
/** The first day: nothing found yet, not one stop made. */
export const FIRST_DAY: Looks = { far: 0, gear: {} };

// ---------------------------------------------------------------------------
// Somebody from head to foot.

/** What somebody 1 dot to the point is high in drawn/, and the sheet they are drawn on: how wide, how high, and where their feet are. */
const MAN = 98, SHEET = { w: 132, h: 158, feet: 148 } as const;
const SECONDS: Readonly<Record<string, number>> = Object.fromEntries([...POSES_DRAWN, ...TESS_POSES].map((x) => [x.id, x.seconds]));

type Stands = {
  /** From head to foot, in the page's points: the feet stand on the foot of the box. */
  readonly h: number;
  /** About how wide one dot is. */
  readonly dot?: number;
  readonly style?: CSSProperties | undefined;
};
type Asks = Omit<NonNullable<Parameters<typeof drawPerson>[2]>, "zoom" | "k" | "t">;
/** `act`: a new one for each time a pose is taken up, for a pose that ends: after it they stand about as before. */
function Person(props: Stands & { readonly who: string; readonly name: string; readonly asks: Asks; readonly act?: string | undefined }) {
  const { who, h, asks } = props, phone = useForm() === "phone", dot = dotOf(useSharp(), props.dot ?? (phone ? 2 : 3)), zoom = h / (dot * MAN);
  const size = (n: number): number => Math.round(n * zoom) * dot, ends = SECONDS[asks.pose ?? "idle"] ?? Infinity;
  return (
    <div role="img" aria-label={props.name} style={{ position: "relative", flex: "none", width: h / 2, height: h, ...props.style }}>
      <Painted
        act={props.act ?? asks.pose} style={{ position: "absolute", left: h / 4 - size(SHEET.w) / 2, top: h - size(SHEET.feet), width: size(SHEET.w), height: size(SHEET.h) }}
        paint={(canvas, t) => drawPerson(canvas, who, { ...asks, zoom, ...(t < ends ? { t } : { t: t - ends, pose: "idle" }) })}
      />
    </div>
  );
}

/** Him. The town has no colour, and he has more of his own with every stop. */
export const Him = ({ far, gear, signed, slippers, pose, act, sign, ...at }: Looks & Stands & { readonly pose?: string; readonly act?: string | undefined; /** False: he has put his sign down. */ readonly sign?: false }) => (
  <Person {...at} who={HERO} name={NAME} act={act} asks={{ day: far, gear, grey: 1, ...(signed === undefined ? {} : { lanyards: signed }), ...(slippers === undefined ? {} : { slippers }), ...(pose === undefined ? {} : { pose }), ...(sign === false ? { sign } : {}) }} />
);
/** How far his sign stands over his head, for one point of his height. */
export const SIGN_OVER = 0.24;
/** Tess. `horn`: she leans on it, in the open door of her bus, which is as wide as she is high and a third higher. */
export const Driver = ({ horn, ...at }: Stands & { readonly horn: boolean }) => <Person {...at} who="tess" name={PARTNER} asks={{ pose: horn ? "horn" : "idle" }} />;

type Takes = { readonly left: number; readonly right: number; readonly up: number; readonly down: number };
const taken = new Map<string, Takes>();
/** What somebody and their things take up on every side of their feet, for one point of their height: read once, off the drawing. */
function takes(id: string): Takes {
  const had = taken.get(id);
  if (had !== undefined) return had;
  const most = { left: 0, right: 0, up: 0, down: 0 };
  for (const ask of [{ pose: "work", t: 0.5 }, { pose: "work", t: 1.6 }, { pose: "signed", t: 1 }]) {
    const { w, h, data, feet: [x, y] } = person(id, ask);
    for (let i = 3; i < w * h * 4; i += 4) if (data[i]! > 0) ((dx, up) => ((most.left = Math.max(most.left, -dx)), (most.right = Math.max(most.right, dx)), (most.up = Math.max(most.up, up)), (most.down = Math.max(most.down, -up))))(((i >> 2) % w) - x, y - Math.floor((i >> 2) / w));
  }
  const of = { left: (most.left + 2) / MAN, right: (most.right + 2) / MAN, up: (most.up + 1) / MAN, down: most.down / MAN };
  taken.set(id, of);
  return of;
}
/**
 * One of the others at their work, by their name in fight/people.ts, as large as the box takes them with all their
 * things. `free`: how much of their week they still have, from 1 to 0; the less of it, the more colour.
 */
export function Striver({ id, free, seed, w, h }: { readonly id: string; readonly free: number; readonly seed: number; readonly w: number; readonly h: number }) {
  const { left, right, up, down } = takes(id), tall = Math.min(h / (up + down), w / (left + right));
  return (
    <div style={{ position: "relative", flex: "none", width: w, height: h }}>
      <Person style={{ position: "absolute", bottom: down * tall, left: w / 2 + ((left - right) / 2) * tall - tall / 4 }} h={tall} who={id} name={PEOPLE[id]?.name ?? ""} asks={{ pose: free <= 0 ? "signed" : "work", grey: Math.max(0, free), seed }} />
    </div>
  );
}

/** Somebody who has just signed, all in colour, behind a mower: they come from the left, `paces` of them, and stand there. What they say goes with them. `still`: nothing moves, and they are there. */
export function Mower({ id, h, paces, seed, still, broom = false, children }: { readonly id: string; readonly h: number; readonly paces: number; readonly seed: number; readonly still: boolean; /** With a broom, and no mower. */ readonly broom?: boolean; readonly children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), dot = dotOf(useSharp(), useForm() === "phone" ? 2 : 3), zoom = h / (dot * MAN), size = (n: number): number => Math.round(n * zoom) * dot, takes = still ? 0 : paces * MOW_PACE.seconds;
  useLayoutEffect(() => {
    if (still) return;
    const walk = box.current!.animate([{ transform: `translateX(${-paces * MOW_PACE.far * h}px)` }, { transform: "none" }], takes * 1000);
    return () => walk.cancel();
  }, []);
  return (
    <div ref={box} style={{ position: "relative", flex: "none", width: h / 2, height: h }}>
      <span role="img" aria-label={PEOPLE[id]?.name ?? ""} />
      <Painted style={{ position: "absolute", left: h / 4 - size(MOW_SHEET.w) / 2, top: h - size(MOW_SHEET.feet), width: size(MOW_SHEET.w), height: size(MOW_SHEET.h) }} paint={(canvas, t) => (broom ? drawBroom(canvas, id, { t, walks: takes, zoom, size: MOW_SHEET }) : drawMower(canvas, id, { seed, t: Math.min(t, takes), zoom }))} />
      {children}
    </div>
  );
}
/** A phone, a receiver or some letters, a dot of them `dot` wide: their foot is the foot of the box. */
export function OnFloor({ id, dot }: { readonly id: Lies; readonly dot: number }) {
  const { w, h, svg } = onFloor(id);
  return <svg viewBox={`0 0 ${w} ${h}`} width={w * dot} height={h * dot} shapeRendering="crispEdges" aria-hidden="true" style={{ display: "block", flex: "none" }} dangerouslySetInnerHTML={{ __html: svg }} />;
}
/** Surveygirl's garden gnome, with a clipboard of his own. Nobody ever says why. */
export function Gnome({ h }: { readonly h: number }) {
  const dot = dotOf(useSharp(), useForm() === "phone" ? 1 : 2), zoom = h / (54 * dot), size = (n: number): number => Math.round(n * zoom) * dot;
  return <span role="img" aria-label="A garden gnome" style={{ position: "relative", display: "block", width: size(40), height: h }}><Painted style={{ position: "absolute", left: 0, bottom: 0, width: size(40), height: size(60) }} paint={(canvas, t) => paint(canvas, thing("gnome", { zoom, t }))} /></span>;
}
/** A board of the town's with a word on it, `w` wide and `h` high, and what stands under the word. On two posts, or on two strings from above, `over` points of them. */
export function Board({ words, w, h, posts, over, children }: { readonly words: string; readonly w: number; readonly h: number; readonly posts: boolean; readonly over: number; readonly children?: ReactNode }) {
  const phone = useForm() === "phone", dot = dotOf(useSharp(), phone ? 2 : 3), n = (x: number): number => Math.round(x / dot), k = 2;
  return (
    <div data-region="board" style={{ position: "relative", flex: "none", width: n(w) * dot, height: n(h) * dot }}>
      <Painted act={words} paint={(canvas) => paintBoard(canvas, n(w), n(h), words, k, posts, n(over))} style={{ position: "absolute", left: 0, top: posts ? 0 : -n(over) * dot, width: n(w) * dot, height: (n(h) + n(over)) * dot }} />
      <h1 style={{ position: "absolute", width: 1, height: 1, margin: 0, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" }}>{words}</h1>
      <div style={{ position: "absolute", left: 12, right: 12, top: (4 + k * 7) * dot, bottom: 2 * dot, display: "grid", placeItems: "center", textAlign: "center", color: "var(--ink)" }}>{children}</div>
    </div>
  );
}

/** Head and shoulders, `h` high. */
export function Face(props: Partial<Looks> & { readonly who?: string; readonly h: number; readonly dot?: number; readonly mood?: Mood; /** In the shirt of the first day, as on the tag. */ readonly workShirt?: true; readonly style?: CSSProperties }) {
  const { who = HERO, h, far = 0, gear = {}, mood = "calm", workShirt = false } = props, dot = dotOf(useSharp(), props.dot ?? 2), w = Math.round((h * 0.94) / dot), high = Math.round(h / dot);
  return <Painted act={who} style={{ flex: "none", width: w * dot, height: high * dot, ...props.style }} paint={(canvas, t) => paint(canvas, portrait(who, { day: far, gear, mood, workShirt, w, h: high, zoom: high / 36, t: Math.floor(t * 4) / 4 }))} />;
}

// ---------------------------------------------------------------------------
// A piece by itself, as it hangs on its hook: he is not in it.

const cut = new Map<string, string>();
/** Something in dots, as a path for each of its colours, so that it can stand wherever the shell shows a picture. */
function paths(w: number, h: number, at: (x: number, y: number) => string | null): string {
  const by = new Map<string, string>();
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const ink = at(x, y), from = x;
      if (ink === null) continue;
      while (x + 1 < w && at(x + 1, y) === ink) x++;
      by.set(ink, `${by.get(ink) ?? ""}M${from} ${y}h${x + 1 - from}v1H${from}Z`);
    }
  return [...by].map(([ink, d]) => `<path fill="${ink}" d="${d}"/>`).join("");
}
const inkOf = (data: Uint8ClampedArray, i: number): string | null => (data[i + 3]! < 128 ? null : `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`);
const once = (key: string, made: () => string): string => {
  const had = cut.get(key) ?? made();
  cut.set(key, had);
  return had;
};
const crisp = `xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"`;
/**
 * The picture of a card. It has no size and no shape of its own, so that the shell, which crops what it shows to the box a
 * card leaves for it, crops nothing: the ground fills any box, and in it stands the thing, each dot of it the same whole
 * number of points. `w`: how wide the box is to be. A box higher than a hand's shows more above it than under it.
 * Where the box is narrower than was asked for, the thing is as much smaller. Regression (two players on a phone,
 * 2026-12-28): a hand of seven asks for 220 px and shows 66 of them, a few dots of a corner of the thing.
 */
export function cardPicture(id: string, w: number, ground: string): string | null {
  const ink = onCard(id);
  if (ink === null) return null;
  const who = whoOf(id);
  if (who !== null) return faceCard(id, seatsTaken(who), ground);
  const sharp = Math.max(1, Math.round(globalThis.devicePixelRatio ?? 1)), k = Math.max(1, Math.floor((w / 44) * sharp) / sharp);
  const at = (by: number): string => `.k{transform:translate(0px,-7px) scale(${by}) translate(${-CARD.x}px,${8 - lowest(id) - CARD.y}px)}`;
  const less = Array.from({ length: Math.ceil((k - 1) * 2) }, (_, i) => k - i / 2).map((by) => `@media (max-width:${44 * by - 1}px){${at(Math.max(1, by - 0.5))}}`).join("");
  return `<svg ${crisp}><style>${at(k)}${less}</style><rect width="100%" height="100%" fill="${ground}"/><svg x="50%" y="62%" overflow="visible"><g class="k">${once(`card ${id}`, () => paths(CARD.w, CARD.h, (x, y) => ink[y * CARD.w + x]!))}</g></svg></svg>`;
}
/** Somebody of his who is a card (fight/joins.ts): the whole head, however low the box is, for it is what one knows them by; and the seats they take, where that is more than one, as they are drawn under his row. */
const FACE = { x: 20, y: 20, w: 40, h: 28 } as const, SEAT = 8;
const faceCard = (id: string, seats: number, ground: string): string => `<svg ${crisp}><rect width="100%" height="100%" fill="${ground}"/><svg width="100%" height="100%" viewBox="${FACE.x} ${FACE.y} ${FACE.w} ${FACE.h}" preserveAspectRatio="xMidYMax meet">${once(`card ${id}`, () => ((ink) => paths(CARD.w, CARD.h, (x, y) => ink[y * CARD.w + x]!))(onCard(id)!))}</svg>${seats < 2 ? "" : `<svg y="100%" overflow="visible">${Array.from({ length: seats }, (_, i) => `<rect x="3" y="${-(i + 1) * (SEAT + 2) - 1}" width="${SEAT}" height="${SEAT}" fill="${INK.lawn}" stroke="${INK.paper}"/>`).join("")}</svg>`}</svg>`;
/**
 * The same as small as beside a line of a phone's list, all of the thing and with a size of its own. Regression (2026-12-28): with
 * none a browser makes a picture 150 px high, and every card of the draw pile had the empty top of its own beside it.
 */
export function cardStamp(id: string, side: number, ground: string): string | null {
  const ink = onCard(id);
  if (ink === null) return null;
  return `<svg ${crisp} width="${side}" height="${side}" viewBox="0 ${(CARD.h - CARD.w) / 2} ${CARD.w} ${CARD.w}"><rect y="${-CARD.w}" width="${CARD.w}" height="${CARD.w * 3}" fill="${ground}"/>${once(`card ${id}`, () => paths(CARD.w, CARD.h, (x, y) => ink[y * CARD.w + x]!))}</svg>`;
}
/** The Serial Founder's money, which is less every morning (act 2): so many days of it, 3 at the most. It keeps its green, for it is a count. */
export const Money = ({ days, w }: { readonly days: number; readonly w: number }) => (
  <span aria-hidden="true" style={{ display: "block", width: w, height: (w * 36) / 84 }} dangerouslySetInnerHTML={{ __html: once(`money ${days} ${w}`, () => ((p) => `<svg ${crisp} width="100%" height="100%" viewBox="0 10 84 36">${paths(p.w, p.h, (x, y) => inkOf(p.data, (y * p.w + x) * 4))}</svg>`)(thing("money", { left: Math.min(3, days) }))) }} />
);
/** A thing beside somebody of the fight, `h` high as they are: the plant next to whoever is watered, and what the Worried Builder builds. Its foot is the foot of the box. */
export function Beside({ id, much, h, dot }: { readonly id: "sprout" | "storeys"; readonly much: number; readonly h: number; readonly dot: number }) {
  const zoom = h / (dot * MAN), p = thing(id, { zoom, ...(id === "sprout" ? { grown: much } : { high: much }) });
  return <span aria-hidden="true" data-beside={`${id} ${much}`} style={{ display: "block", width: p.w * dot, height: p.h * dot }} dangerouslySetInnerHTML={{ __html: once(`${id} ${much} ${zoom.toFixed(3)}`, () => `<svg ${crisp} width="100%" height="100%" viewBox="0 0 ${p.w} ${p.h}">${paths(p.w, p.h, (x, y) => inkOf(p.data, (y * p.w + x) * 4))}</svg>`) }} />;
}
/** The tree of Careful, in a pot that stays as small as it is: 0 a seedling, 8 the last building's. No text says a word about it after the first morning. */
export const Tree = ({ grown, dot }: { readonly grown: number; /** How large one of its dots is: the same for each, so that the pot stays as small as it is. */ readonly dot: number }) => ((p) => <span aria-hidden="true" data-tree={grown} style={{ display: "block", height: p.h * dot, width: p.w * dot }} dangerouslySetInnerHTML={{ __html: once(`tree ${grown}`, () => ((x, y) => `<svg ${crisp} width="100%" height="100%" viewBox="0 0 ${p.w} ${p.h}">${paths(p.w, p.h, (x, y) => inkOf(p.data, (y * p.w + x) * 4))}<rect x="${x}" y="${y}" width="29" height="13" fill="#fdf6e3" stroke="#1b1b1b"/><text x="${x + 2}" y="${y + 9.4}" textLength="25" lengthAdjust="spacingAndGlyphs" font-family="Arial, sans-serif" font-weight="700" font-size="8" fill="#1b1b1b" shape-rendering="auto">CAREFUL</text></svg>`)(p.w / 2 - 5, p.h - 17)) }} />)(thing("tree", { grown }));
/** A piece by itself, on its hook. */
export function hung(id: string, high: number | string = "100%"): string {
  return `<svg ${crisp} width="${high}" height="${high}"${once(id, () => {
    const { w: all, h, data } = gloves(id) ?? piece(id, { zoom: 1 });
    // Two of a pair are drawn as far apart as his hands are; on the hook they hang side by side.
    const full = (x: number): boolean => Array.from({ length: h }, (_, y) => data[(y * all + x) * 4 + 3]!).some((a) => a >= 128);
    const columns = Array.from({ length: all }, (_, x) => x).filter((x) => [x, x - 1, x - 2].some((c) => c >= 0 && full(c))), w = columns.length, side = Math.max(w, h) + 4;
    return ` viewBox="${(w - side) / 2} ${(h - side) / 2} ${side} ${side}">${paths(w, h, (x, y) => inkOf(data, (y * all + columns[x]!) * 4))}</svg>`;
  })}`;
}
/** A piece as it sits on him, where there is room for that: a wall of the first morning goes on round it. */
export function shownOn(id: string, w: number, h: number): string {
  return `<svg ${crisp} width="${Math.round(w)}" height="${Math.round(h)}"${once(`on ${id}`, () => {
    const { side, data } = wornOn(id);
    return ` viewBox="0 0 ${side} ${side}"><rect x="${-side}" y="${-side}" width="${side * 3}" height="${side * 3}" fill="#8791a0"/>${paths(side, side, (x, y) => inkOf(data, (y * side + x) * 4))}</svg>`;
  })}`;
}
/** Head and shoulders of one of the others, in colour, standing still: for where the shell shows a picture of somebody. */
export const headOf = (id: string): string => once(`head ${id}`, () => {
  const { w, h, data } = portrait(id, { w: 34, h: 36, mood: "calm" });
  return `<svg ${crisp} width="${w * 4}" height="${h * 4}" viewBox="0 0 ${w} ${h}">${paths(w, h, (x, y) => inkOf(data, (y * w + x) * 4))}</svg>`;
});
/** The same as a small picture beside its words. */
export const Shown = (props: { readonly id: string; readonly h: number }) => <span aria-hidden="true" style={{ display: "block", flex: "none", width: props.h, height: props.h }} dangerouslySetInnerHTML={{ __html: shownOn(props.id, props.h, props.h) }} />;
export const Hanging = (props: { readonly id: string; readonly h: number }) => <span aria-hidden="true" style={{ display: "block", flex: "none", width: props.h, height: props.h }} dangerouslySetInnerHTML={{ __html: hung(props.id) }} />;

// ---------------------------------------------------------------------------
// The whole pictures.

/** The part of a picture that has to be in sight, in its own dots: wall, floor and road go on round it. */
type Part = { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number };
/** So much bare wall is at each side of a picture. */
const EDGE = 4;

/**
 * What is painted in place of drawn: every file of painted/, by its folder and name (`room/slides`, `opens/2`), and its size
 * in dots with the same middle as the drawing it stands for. Nothing goes on past its edge, so it is drawn larger where it
 * would not fill its box: 640 by 360 fills every box there is at the size of the drawing. A room of a fight goes by its
 * building; a place in the town by its name, or by its city's and its own, `dayton/street`. How they are made: pictures.md.
 */
type Paint = { readonly src: string; readonly w: number; readonly h: number };
const SIZES: Readonly<Record<string, readonly [w: number, h: number]>> = { bed: [720, 360], bus: [844, 360], bushome: [844, 360] };
const PAINTED: Readonly<Record<string, Paint | undefined>> = Object.fromEntries(
  Object.entries(import.meta.glob<string>("./painted/**/*.png", { eager: true, query: "?url", import: "default" })).map(([path, src]) => ((name) => [name, (([w, h]) => ({ src, w, h }))(name.startsWith("opens/") ? [OPENS_SIZE.w, OPENS_SIZE.h] : name.startsWith("window/") ? [264, 360] : (SIZES[name.split("/").at(-1)!] ?? [640, 360]))])(path.slice("./painted/".length, -".png".length))),
);

/** `low`: whoever is in it is cut off at its foot, so it stands on the foot of its box. */
function Scene(props: { readonly name: SceneName; readonly asks?: SceneAsk } & Framed) {
  const { name, asks, ...framed } = props;
  return <Frame {...framed} name={name} size={SCENE_SIZE} painted={PAINTED[name]} paint={(canvas, t, wide, high) => drawScene(canvas, name, { ...asks, t, w: wide, h: high })} />;
}
type Framed = { /** Whose greys it has (tone.ts); absent: its own. */ readonly city?: string | undefined; /** People fight in it. */ readonly room?: boolean; readonly says: string; readonly w: number; readonly h: number; readonly part?: Partial<Part> | undefined; readonly low?: true; /** A painting over the whole page: `part` moves it only as far as nothing is bare above or under it. */ readonly fills?: true };
function Frame(props: Framed & { readonly name: string; readonly size: { readonly w: number; readonly h: number }; readonly painted?: Paint | undefined; readonly paint: (canvas: HTMLCanvasElement, t: number, wide: number, high: number) => unknown; /** Whoever is in the painting: they are drawn, for they move and wear what they wear. */ readonly people?: (canvas: HTMLCanvasElement, t: number, wide: number, high: number) => unknown }) {
  const { name, w, h, size, painted } = props, src = useTone(painted?.src, props.city, props.room), { x0, x1, y0, y1 } = { x0: 0, x1: size.w, y0: 0, y1: size.h, ...props.part }, sharp = useSharp();
  const dot = Math.max(dotOf(sharp, Math.min(w / (x1 - x0), h / (y1 - y0)) + 0.001, Math.floor), painted === undefined ? 0 : dotOf(sharp, Math.max(w / painted.w, h / painted.h) - 0.001, Math.ceil));
  // Where the picture's middle stands in the box, and a sheet about it that is large enough on every side. A picture that is
  // cut off at its right is cut off just there, whatever room is left.
  const stood = props.low ? h - (size.h / 2) * dot : h / 2 - ((y0 + y1 - size.h) / 2) * dot, room = painted === undefined || props.fills !== true ? 0 : Math.max(0, (painted.h * dot - h) / 2);
  const at = { x: x1 < size.w - EDGE ? w - (x1 - size.w / 2) * dot : w / 2 - ((x0 + x1 - size.w) / 2) * dot, y: props.fills === true && painted !== undefined ? Math.max(h / 2 - room, Math.min(h / 2 + room, stood)) : stood };
  const odd = (n: number): number => 2 * Math.ceil(n / dot) + 1, wide = painted?.w ?? odd(Math.max(at.x, w - at.x)), high = painted?.h ?? odd(Math.max(at.y, h - at.y));
  const left = (mid: number, n: number): number => Math.round((mid - (n * dot) / 2) * sharp) / sharp;
  const stands = { position: "absolute", left: left(at.x, wide), top: left(at.y, high), width: wide * dot, height: high * dot } as const;
  // Whoever is drawn over a painting has a sheet as large as what is seen of it, on the painting's own dots: its size is even, as the painting's is.
  const even = (n: number): number => 2 * Math.ceil(n / dot), over = { w: even(Math.max(at.x, w - at.x)), h: even(Math.max(at.y, h - at.y)) };
  return (
    <div role="img" aria-label={props.says} data-region={`picture-${name}`} style={{ position: "relative", flex: "none", overflow: "hidden", width: w, height: h }}>
      {painted === undefined ? <Painted act={name} style={stands} paint={(canvas, t) => (props.paint(canvas, t, wide, high), repainted.delete(canvas) && tone(canvas, props.city, props.room))} /> : src !== undefined && <img alt="" src={src} style={{ ...stands, maxWidth: "none", imageRendering: "pixelated" }} />}
      {painted !== undefined && props.people !== undefined && <Painted act={name} style={{ position: "absolute", left: left(at.x, over.w), top: left(at.y, over.h), width: over.w * dot, height: over.h * dot }} paint={(canvas, t) => props.people!(canvas, t, over.w, over.h)} />}
    </div>
  );
}

const worn = ({ far, gear }: Looks): SceneAsk => ({ day: far, gear });
export type { GroundFacts, PlaceName, Scenery };
/** A place of the city he is in, all grey but for the lawns that are mown, as large as its box: what a page stands before. A room that several cities share can have a painting for each, `room/quiet@careful`. */
export const Place = ({ at, town, ...box }: { readonly at: PlaceName; readonly town: Scenery; readonly w: number; readonly h: number; readonly part?: Partial<Part> | undefined }) => (
  <Frame {...box} {...(town.tight === true && roomIsPainted(town.building) ? { part: ROOM_LOW } : {})} name={at} city={town.city} room={town.building !== undefined} size={PLACE} painted={PAINTED[`room/${paintedAs(town.building)}@${town.city}`] ?? PAINTED[`room/${paintedAs(town.building)}`] ?? PAINTED[`${town.city}/${at}`] ?? PAINTED[at]} says="" paint={(canvas, _, wide, high) => paintPlace(canvas, wide, high, at, town)} {...(town.building === undefined && (at === "street" || at === "shop") ? { people: (canvas: HTMLCanvasElement, _: number, wide: number, high: number) => paintOver(canvas, wide, high, at, town) } : {})} />
);
/** A fight's room that is painted has two floors, one for each row. */
export const roomIsPainted = (building: string | undefined): boolean => PAINTED[`room/${paintedAs(building)}`] !== undefined;
/** On a phone all of such a room is seen, and it stands a little higher, so that both rows have their feet on its floors. */
const ROOM_LOW = { y0: -11, y1: 246 } as const;
const today = ({ far, gear, slippers = false, signed = [] }: Looks): Today => ({ far, gear, slippers, lanyards: signed });
/** What each city has for him to lie on, and he on it: a hammock, a motel's bed, and better ones. She has gone to her bus, and her cap is on the pillow. */
export const Bedroom = ({ town, him, lies, ...box }: { readonly town: Scenery; /** Or he stands before it still. */ readonly lies: boolean; readonly w: number; readonly h: number; readonly him: Looks; readonly part?: Partial<Part> | undefined }) => (
  <Frame {...box} name="bed" city={town.city} size={PLACE} painted={PAINTED[`${town.city}/bed`] ?? PAINTED["bed"]} says={`${lies ? `${NAME} lies down` : `Something for ${NAME} to lie on`}. ${PARTNER} has left her cap and a note on the pillow`} paint={(canvas, t, wide, high) => paintBed(canvas, t, wide, high, town, today(him), lies)} people={(canvas, t, wide, high) => paintInBed(canvas, t, wide, high, town, today(him), lies)} />
);
/** The one night she is there as he gets up: she comes off her shift, and lies down where he lay. */
export const Shift = ({ him, hour, ...box }: { readonly w: number; readonly h: number; readonly him: Looks; /** What the clock on the wall says: "4:00". */ readonly hour: string; readonly part?: Partial<Part> | undefined }) => (
  <Frame {...box} name="pass" size={SCENE_SIZE} painted={PAINTED["pass"]} says={`${NAME} gets up, and ${PARTNER} comes in from the bus and lies down`} paint={(canvas, t, w, h) => {
    drawScene(canvas, "pass", { ...worn(him), lanyards: him.signed ?? [], t, w, h });
    const to = canvas.getContext("2d")!, x = Math.round((w - SCENE_SIZE.w) / 2) + WALL_CLOCK.x, y = Math.round((h - SCENE_SIZE.h) / 2) + WALL_CLOCK.y, [hours = 0, minutes = 0] = hour.split(":").map(Number);
    to.fillStyle = WALL_CLOCK.face;
    to.fillRect(x - 5, y - 6, 11, 13);
    to.fillStyle = WALL_CLOCK.ink;
    for (const [turns, long] of [[(hours + minutes / 60) / 12, 4], [minutes / 60, 6]] as const) for (let i = 0; i <= long; i++) to.fillRect(x + Math.round(i * Math.sin(turns * 2 * Math.PI)), y - Math.round(i * Math.cos(turns * 2 * Math.PI)), 1, 1);
  }} />
);
/** The clock in that room, where drawn/ has it: its hands stand still there, and here they say the hour of the stop. */
const WALL_CLOCK = { x: 262, y: 40, face: "#efe8d8", ink: "#2f1f22" } as const;
/** The painting of an encounter: after what he has chosen if that has one, and with this city's own street behind the windows if there is one, `ride/dayshift@careful`. */
const encounter = (kind: "elevator" | "ride", holds: string, chosen: string | null, city: string | undefined): Paint | undefined => [`${holds}-${chosen ?? ""}`, holds].flatMap((name) => [PAINTED[`${kind}/${name}@${city ?? ""}`], PAINTED[`${kind}/${name}`]]).find((x) => x !== undefined);
/** The elevator between two floors, he at the left in it and beside him whoever is there already. `holds`: the event, by its name; `chosen`: what he has just chosen in it. */
export const Elevator = ({ holds, chosen, him, who, ...box }: { readonly holds: string; readonly chosen: string | null; readonly city?: string; /** Whoever is drawn by lot. */ readonly who?: string | undefined; readonly w: number; readonly h: number; readonly him: Looks; readonly part?: Partial<Part> | undefined }) => (
  <Frame {...box} name="elevator" size={PLACE} painted={encounter("elevator", holds, chosen, box.city)} says={`${NAME} stands in the elevator, which has stopped between two floors`} paint={(canvas, t, wide, high) => paintElevator(canvas, t, wide, high, holds, chosen, today(him), who)} people={(canvas, t, wide, high) => paintInElevator(canvas, t, wide, high, holds, chosen, today(him), who)} />
);
/** A bus by day, he in it and whoever this encounter is about. */
export const Ride = ({ aboard, him, ...box }: { readonly aboard: Aboard; readonly city?: string; readonly w: number; readonly h: number; readonly him: Looks; readonly part?: Partial<Part> | undefined }) => (
  <Frame {...box} name="ride" size={PLACE} painted={encounter("ride", aboard.holds, aboard.chosen, box.city)} says={`${NAME} on a bus${aboard.with === undefined ? "" : `, and ${PEOPLE[aboard.with]?.name ?? ""}`}`} paint={(canvas, t, wide, high) => paintRide(canvas, t, wide, high, aboard, today(him), false)} people={(canvas, t, wide, high) => paintRide(canvas, t, wide, high, aboard, today(him), true)} />
);
/** The ground under the map, `w` by `h`: one cell of it is `cell` of the page's points wide. */
export function Ground({ ground, city, cell, w, h }: { readonly ground: GroundFacts; readonly city: string; readonly cell: number; readonly w: number; readonly h: number }) {
  const was = useRef<GroundFacts | null>(null), dots = { w: ground.wide * CELL, h: ground.high * CELL };
  const draw = (canvas: HTMLCanvasElement): void => {
    if (was.current === ground) return;
    was.current = ground;
    [canvas.width, canvas.height] = [dots.w, dots.h];
    paintPlan(canvas.getContext("2d")!, ground);
    tone(canvas, city);
  };
  return <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden" }}><Painted paint={draw} style={{ width: ground.wide * cell, height: ground.high * cell }} /></div>;
}
/** So much of the bus is in the picture that all three who come along are (a player by hand, 2026-12-27), and beside it whoever stands at the stop. */
const BUS = { x0: -150, x1: 424 } as const;
type OnBus = { readonly w: number; readonly h: number; readonly him: Looks; readonly part?: Partial<Part> | undefined };
/** The night bus at its stop: he is in it, she is at the wheel, and whoever comes along sleeps behind him. `speaks`: who sends him on, and stands outside or comes along. */
export const BusWindow = ({ him, along, speaks, ...box }: OnBus & { readonly along: readonly string[]; readonly speaks: string }) => (
  <Frame {...box} part={{ ...BUS, ...box.part }} name="bus" size={SCENE_SIZE} painted={PAINTED["bus"]} says={`The night bus, and ${PEOPLE[speaks]?.name ?? ""} ${along.includes(speaks) ? "in it" : "at the stop"}`} paint={(canvas, t, w, h) => paintStop(canvas, t, w, h, him, along, speaks)} />
);
/** The last night bus: `drives` is one of them, and he and she are asleep in it. */
export const BusHome = ({ him, drives, others, ...box }: OnBus & { readonly drives: string; readonly others: readonly string[] }) => (
  <Frame {...box} part={{ ...box.part, ...BUS }} name="bushome" size={SCENE_SIZE} says={`${PEOPLE[drives]?.name ?? ""} drives the night bus, and ${NAME} and ${PARTNER} are asleep in it`} paint={(canvas, t, w, h) => paintHome(canvas, t, w, h, him, drives, others)} />
);
/** He gave in, in a city: he is up at five where he slept, and whoever has beaten him is glad for him. In the first town it is his own room (`Room`). */
export const GivenIn = ({ town, him, beaten, ...box }: OnBus & { readonly town: Scenery; readonly beaten: string }) => (
  <Frame {...box} name="givenin" city={town.city} size={PLACE} painted={PAINTED[`${town.city}/bed`]} people={(canvas, t, w, h) => paintInGivesIn(canvas, t, w, h, town, today(him), beaten)} says={`It is five, ${NAME} is up and downloads the app, and ${PEOPLE[beaten]?.name ?? ""} is outside`} paint={(canvas, t, w, h) => paintGivesIn(canvas, t, w, h, town, today(him), beaten)} />
);
/** She holds up the tag from his shirt: his photograph of the first day, as large as the man beside it. */
export const Tag = (props: { readonly w: number; readonly h: number; readonly him: Looks }) => <Scene {...props} name="tag" says="The tag with the old photograph, and he beside it" low asks={worn(props.him)} />;

const ROOMS = {
  "7:00": ["first", `${NAME} lies awake, and outside somebody mows`], "11:40": ["last", `${NAME} lies in the same bed and beams, ${PARTNER} has a reel for him, and outside they mow his lawn`], "5:00": ["lost", `${NAME} is up, and films himself with a smoothie`],
} as const;
/**
 * His room. The owner, 2026-12-27: "The ending is a reference to the 4chan pic with the guy angry in bed while his boomer
 * neighbor mows the lawn. Instead he's happy, watching reels in bed with his girlfriend, and the strivers are mowing his
 * lawn." `at` is what the clock says: "7:00" on the first Saturday, he awake and furious; "11:40" on the last, the same
 * picture and he beams (the owner, 2026-12-29); "5:00" where he gave in. `mows`: who is out there, the last boss first.
 */
export const Room = ({ at, him, mows, ...box }: { readonly at: keyof typeof ROOMS; readonly w: number; readonly h: number; readonly him: Looks; readonly mows: readonly string[]; readonly part?: Partial<Part> | undefined }) => (
  <Scene {...box} name={ROOMS[at][0]} says={ROOMS[at][1]} asks={{ ...worn(him), strivers: mows }} />
);
/**
 * An act begins: he stands before what he has to take on, a street, a city of three floors, a larger one before dawn, and in
 * the last one he is very small. The city is painted, `opens/1` to `opens/3` and `opens/newyork` or `opens/sanfrancisco`; he
 * is drawn, in what he wears that day, and on the first morning so is Bryce with his mower.
 */
/** What of it has to be in sight where not all of it can be: a little more of the sky or of the street goes. New York was painted for act 4. */
const OPENS_PART: Readonly<Record<number, Partial<Part>>> = { 1: { y0: 4, y1: 226 }, 2: { y0: 48, y1: 280 }, 3: { y0: 28, y1: 258 }, 4: { y0: 56, y1: 288 } };
const opening = (act: number, city: string): Paint | undefined => PAINTED[`opens/${city}`] ?? PAINTED[`opens/${act}`];
export const hasOpening = (act: number, city: string): boolean => opening(act, city) !== undefined;
export const Opens = ({ act, city, him, ...box }: OnBus & { readonly act: number; readonly city: string }) => (
  <Frame {...box} fills part={OPENS_PART[city === "newyork" ? 4 : act] ?? {}} name="opens" city={city} size={OPENS_SIZE} painted={opening(act, city)} says={act === 1 ? `${NAME} stands in his front door, and Bryce mows next door` : `${NAME} gets out of the night bus and looks at the city`} paint={(canvas, t, w, h) => paintOpens(canvas, t, w, h, act, city, today(him), true)} people={(canvas, t, w, h) => paintOpens(canvas, t, w, h, act, city, today(him), false)} />
);
/** The kitchen on the first morning: on the fridge hangs his list, and he takes it along as he goes out (letter 699). */
export const Kitchen = (props: { readonly w: number; readonly h: number; readonly part?: Partial<Part> | undefined }) => <Frame {...props} name="kitchen" size={KITCHEN} painted={PAINTED["kitchen"]} says={`${NAME} takes an old list off the fridge and goes out`} paint={paintKitchen} people={paintInKitchen} />;
/** After a fight: somebody holds a list of their own out of the window, draws the curtain and turns over. `nth`: a new one is somebody else; `tall`: in a city, and not a small town. */
export function Neighbour({ nth, tall, taken, ...box }: { readonly city?: string; readonly w: number; readonly h: number; readonly nth: number; readonly tall: boolean; /** A line of it is taken. */ readonly taken: boolean }) {
  const since = useRef<number | null>(null), ago = (t: number): number | null => ((since.current = taken ? (since.current ?? t) : null) === null ? null : t - since.current!);
  // Painted, there are four in a town and four in a tower, each awake and asleep: `window/town-0`, `window/town-0-asleep`.
  const who = `window/${tall ? "tower" : "town"}-${nth % 4}`, awake = PAINTED[who], sleeps = PAINTED[`${who}-asleep`], src = useTone(sleeps?.src, box.city), asleep = useMemo(() => Object.assign(new Image(), { src: src ?? "" }), [src]);
  return <Frame part={{ x0: 10, x1: 122 }} {...box} name="neighbour" size={WINDOW} painted={sleeps && awake} says="Somebody in bed holds a list out of the window" paint={(canvas, t, wide, high) => paintWindow(canvas, t, wide, high, nth, tall, ago(t))} people={(canvas, t, wide, high) => paintInWindow(canvas, t, wide, high, nth, ago(t), asleep)} />;
}
