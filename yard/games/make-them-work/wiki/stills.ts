// The wiki's pictures: small still files the build makes of what the game draws and has painted, `pics/<name>.png` beside the
// entries. Nobody draws one by hand, and none is kept in the repository. The page finds them by their names (client/stills.tsx).

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";
import { CARD, onCard } from "../client/figure/cards.ts";
import { HERO as DOUG, person } from "../client/figure/drawn/index.js";
import { regrey } from "../client/figure/greys.ts";
import { Pen } from "../client/figure/pen.ts";
import { wornOn } from "../client/figure/worn.js";
import { GROUNDS, INK } from "../client/skin-ink.ts";
import { CITIES } from "../content/cities.ts";
import { GEAR } from "../content/gear.ts";
import { words } from "../content/words.ts";
import { type Build, CARDS } from "../fight/cards.ts";
import { ME, PEOPLE } from "../fight/people.ts";
import { TIRED } from "../fight/rules.ts";
import { onCard as numberOn } from "./numbers.ts";

type Dots = { readonly w: number; readonly h: number; readonly data: Uint8ClampedArray };
const PAINTED = join(import.meta.dirname, "../client/figure/painted");

// ---- a png, whole ----------------------------------------------------------------------------------------------------

const CRC = Uint32Array.from({ length: 256 }, (_, n) => Array.from({ length: 8 }).reduce<number>((c) => (c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1), n) >>> 0);
const crc = (of: Uint8Array): number => (of.reduce((c, b) => CRC[(c ^ b) & 255]! ^ (c >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0;
function chunk(type: string, data: Uint8Array): Buffer {
  const body = Buffer.concat([Buffer.from(type, "latin1"), data]), out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc(body), body.length + 4);
  return out;
}
function png({ w, h, data }: Dots): Buffer {
  const head = Buffer.alloc(13), rows = Buffer.alloc(h * (w * 4 + 1));
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, 6, 0, 0, 0], 8);
  for (let y = 0; y < h; y++) rows.set(data.subarray(y * w * 4, (y + 1) * w * 4), y * (w * 4 + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(rows, { level: 9 })), chunk("IEND", new Uint8Array())]);
}

/** A painting in the greys of its city. A painting keeps its colours in a table, and only that is changed. */
function regreyed(file: Buffer, city: string): Buffer {
  const out = Buffer.from(file);
  for (let at = 8; at < out.length; ) {
    const long = out.readUInt32BE(at), type = out.toString("latin1", at + 4, at + 8), body = out.subarray(at + 8, at + 8 + long);
    if (type === "PLTE") {
      const inks = new Uint8ClampedArray((long / 3) * 4);
      for (let i = 0; i < long / 3; i++) inks.set([body[i * 3]!, body[i * 3 + 1]!, body[i * 3 + 2]!, 255], i * 4);
      regrey(inks, city);
      for (let i = 0; i < long / 3; i++) body.set(inks.subarray(i * 4, i * 4 + 3), i * 3);
      out.writeUInt32BE(crc(out.subarray(at + 4, at + 8 + long)), at + 8 + long);
      return out;
    }
    at += long + 12;
  }
  throw new Error("a painting with no table of colours: wiki/stills.ts reads only those that have one");
}

// ---- what there is ---------------------------------------------------------------------------------------------------

/** Without the empty rows and columns round it. */
function trimmed({ w, h, data }: Dots): Dots {
  const seen = (x: number, y: number): boolean => data[(y * w + x) * 4 + 3]! > 0, rows = Array.from({ length: h }, (_, y) => y), columns = Array.from({ length: w }, (_, x) => x);
  const ys = rows.filter((y) => columns.some((x) => seen(x, y))), xs = columns.filter((x) => rows.some((y) => seen(x, y)));
  const [left, top] = [xs[0]!, ys[0]!], [wide, high] = [xs.at(-1)! - left + 1, ys.at(-1)! - top + 1], out = new Uint8ClampedArray(wide * high * 4);
  for (let y = 0; y < high; y++) out.set(data.subarray(((top + y) * w + left) * 4, ((top + y) * w + left + wide) * 4), y * wide * 4);
  return { w: wide, h: high, data: out };
}
const inks = (hex: string): readonly [number, number, number] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as unknown as readonly [number, number, number];
/** What a pen writes on here: pixels. */
class Sheet implements Dots {
  readonly data: Uint8ClampedArray;
  fillStyle = "";
  readonly w: number;
  readonly h: number;
  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.data = new Uint8ClampedArray(w * h * 4);
  }
  fillRect(x: number, y: number, w: number, h: number): void {
    const ink = [...inks(this.fillStyle), 255];
    for (let b = Math.max(0, y); b < Math.min(this.h, y + h); b++) for (let a = Math.max(0, x); a < Math.min(this.w, x + w); a++) this.data.set(ink, (b * this.w + a) * 4);
  }
}
/** The picture of a card on the ground its kind has. What is half clear on it lies over that ground. */
function thingOn(card: string): Dots {
  const under = inks(GROUNDS[CARDS[card]!.build as Build]), out = new Sheet(CARD.w, CARD.h);
  onCard(card)!.forEach((ink, i) => {
    const [r, g, b] = ink === null ? under : ink.startsWith("#") ? inks(ink) : (ink.match(/\d+/g) ?? []).map(Number), a = ink !== null && ink.length > 7 && ink.startsWith("#") ? parseInt(ink.slice(7), 16) / 255 : 1;
    out.data.set([r!, g!, b!].map((x, c) => x * a + under[c]! * (1 - a)), i * 4);
    out.data[i * 4 + 3] = 255;
  });
  return out;
}
/** Whoever stands there for a moment in the middle of what they do. */
const standing = (who: string): Dots => trimmed(who === ME ? person(DOUG, { day: 0, gear: {}, t: 1 }) : person(who, { pose: "idle", t: 1 }));

// ---- the first steps, as they look in a fight ------------------------------------------------------------------------

/** How large a step's picture is, twice as wide as it is high, and where its floor is. */
const STEP = { w: 216, h: 108, floor: 82 } as const;
/** The second of their sitting at which somebody sleeps (fight/crowd.tsx). */
const ASLEEP = 3;
const HURTS = "#ef918a", GIVES = "#cfe3ac", NIGHT = INK.dusk;
type Stage = {
  readonly p: Pen;
  /** Somebody at `x`, their feet on the floor, and over them what they cost him, what they hand over, or that they sleep. */
  stands(who: string, x: number, over?: { readonly costs?: number; readonly gives?: number; readonly asleep?: true; readonly sits?: true }): void;
  /** Their week under them: so many hours free, and so many of its seven days full. */
  week(x: number, free: number, full: number): void;
  can(x: number, y: number): void;
  /** One of the two buttons, with what it says under its name. */
  button(x: number, y: number, name: string, ground: string, gives: number, costs: number): void;
  card(x: number, y: number, id: string): void;
  arrow(x: number, y: number, long: number): void;
  /** A seat nobody sits on. */
  seat(x: number): void;
};
function scene(draw: (s: Stage) => void): Dots {
  const out = new Sheet(STEP.w, STEP.h), p = new Pen(out as never, 0, 0) as unknown as Pen;
  const put = (of: Dots, x: number, y: number): void => {
    for (let b = 0; b < of.h; b++) for (let a = 0; a < of.w; a++) {
      const i = (b * of.w + a) * 4, to = ((y + b) * STEP.w + x + a) * 4;
      if (of.data[i + 3]! >= 128 && x + a >= 0 && x + a < STEP.w && y + b >= 0 && y + b < STEP.h) out.data.set([...of.data.subarray(i, i + 3), 255], to);
    }
  };
  const middle = (says: string, x: number, y: number, ink: string, k = 1): void => p.text(says, Math.round(x - (says.length * 4 * k - k) / 2), y, ink, k);
  const heart = (x: number, y: number): void => ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"].forEach((row, b) => [...row].forEach((bit, a) => bit === "1" && p.rect(x + a, y + b, 1, 1, HURTS)));
  /** So many hours for him. The game's small letters have no plus. */
  const plus = (n: number, x: number, y: number, k: number): void => {
    const says = `${n} H`, left = Math.round(x - ((says.length + 1) * 4 * k - k) / 2);
    p.rect(left + k, y + k, k, 3 * k, GIVES);
    p.rect(left, y + 2 * k, 3 * k, k, GIVES);
    p.text(says, left + 4 * k, y, GIVES, k);
  };
  p.rect(0, 0, STEP.w, STEP.h, "#4a525c");
  p.rect(0, STEP.floor - 6, STEP.w, STEP.h, "#363b43");
  draw({
    p,
    stands(who, x, { costs, gives, asleep, sits } = {}) {
      const pose = sits === true || asleep === true ? "sit" : "idle", ask = { pose, t: asleep === true ? ASLEEP : 1, zoom: 0.62 }, of = trimmed(who === ME ? person(DOUG, { day: 0, gear: {}, sign: false, ...ask }) : person(who, ask)), top = STEP.floor - of.h + 2, y = top - 14;
      put(of, Math.round(x - of.w / 2), top);
      if (costs !== undefined) (heart(x - 12, y + 1), p.text(`-${costs}`, x - 3, y, HURTS, 2));
      if (gives !== undefined) plus(gives, x, y, 2);
      if (asleep === true) (p.text("Z", x + 8, y + 4, INK.paper, 2), p.text("Z", x + 18, y - 6, INK.paper, 2));
    },
    week(x, free, full) {
      const day = 8, w = 7 * day + 1, left = Math.round(x - w / 2), top = STEP.floor + 4;
      p.rect(left, top, w, 20, INK.dark);
      middle(`${free} H FREE`, x, top + 2, INK.paper);
      [..."MTWTFSS"].forEach((name, i) => (p.rect(left + i * day + 1, top + 9, day - 1, 10, i < full ? INK.lawn : INK.paper), p.text(name, left + i * day + 3, top + 11, INK.dark)));
    },
    can: (x, y) => (p.box(x, y, 6, 10, INK.paper, INK.dark), p.rect(x + 1, y + 2, 4, 2, INK.dark), p.rect(x + 1, y + 6, 4, 2, INK.dark)),
    button(x, y, name, ground, gives, costs) {
      const w = Math.max(name.length * 8 + 12, 60);
      p.box(Math.round(x - w / 2), y, w, 30, ground, INK.paper);
      middle(name, x, y + 4, INK.paper, 2);
      plus(gives, x - 13, y + 20, 1);
      heart(x + 5, y + 19);
      p.text(`-${costs}`, x + 14, y + 20, HURTS);
    },
    card(x, y, id) {
      const thing = thingOn(id), w = 44, h = 30, part: Dots = { w, h, data: new Uint8ClampedArray(w * h * 4) };
      for (let b = 0; b < h; b++) part.data.set(thing.data.subarray(((b + 24) * CARD.w + 18) * 4, ((b + 24) * CARD.w + 18 + w) * 4), b * w * 4);
      p.box(x, y, w + 6, 62, INK.paper, INK.dark);
      put(part, x + 3, y + 12);
      p.text(words.name(id), x + 4, y + 4, INK.dark);
      middle(`${numberOn(id)}${CARDS[id]!.does[0]!.v === "hand" ? " H" : ""}`, x + 25, y + 47, INK.dark, 2);
    },
    arrow: (x, y, long) => (p.rect(x, y - 1, long, 3, INK.amber), p.poly([[x + long, y - 6], [x + long + 8, y + 0.5], [x + long, y + 7]], INK.amber)),
    seat(x) {
      const top = STEP.floor - 23, left = x - 7, wood = "#7a4f39", steel = "#3a3f58";
      for (const [a, b, w, h, ink] of [[1, 5, 2, 8, steel], [8, 5, 2, 8, steel], [0, 0, 11, 6, wood], [0, 12, 14, 3, wood], [1, 15, 2, 9, steel], [5, 15, 2, 7, steel], [11, 15, 2, 9, steel]] as const) p.rect(left + a, top + b, w, h, ink);
    },
  });
  return out;
}
/** What each of the first steps shows (book.ts `how`), with the numbers of the rules: an Intern with 14 hours free, as the first room has them. */
function steps(): Readonly<Record<string, (s: Stage) => void>> {
  const does = PEOPLE["intern"]!.n, his = PEOPLE[ME]!.n, free = 14, line = numberOn("lawn");
  return {
    hand: (s) => (s.card(38, 12, "lawn"), s.arrow(97, 46, 26), s.stands("intern", 166, { costs: does }), s.week(166, free, 0)),
    full: (s) => (s.stands("intern", 58), s.week(58, 0, 7), s.arrow(92, 46, 22), s.stands(ME, 146), s.stands("intern", 184, { gives: does, sits: true })),
    costs: (s) => (s.stands("intern", 50, { costs: does }), s.week(50, free - line, 3), s.stands("lawyer", 112, { costs: PEOPLE["lawyer"]!.n }), s.week(112, 18, 0), s.card(154, 12, "duck")),
    end: (s) => (s.button(52, 34, "END TURN", INK.dark, his + does, does + TIRED), s.stands(ME, 128, { gives: his }), s.stands("intern", 176, { gives: does, sits: true })),
    // With two cans he works three times, and then he sleeps.
    night: (s) => (s.button(52, 34, "OVERTIME", NIGHT, 3 * does, does), s.stands("intern", 126, { gives: 3 * does, sits: true }), [0, 1].forEach((i) => s.can(117 + i * 10, STEP.floor + 6)), s.arrow(146, 56, 12), s.stands("intern", 184, { asleep: true })),
    boss: (s) => (s.p.box(44, 40, 27, 10, INK.amber, INK.dark), s.p.text("BOSS", 50, 43, INK.dark), s.stands("rival", 108), s.week(108, 0, 7), s.p.box(142, 38, 64, 16, INK.lawn, INK.dark), s.p.text("YOU WIN", 147, 41, INK.dark, 2)),
    seats: (s) => (s.stands(ME, 28), s.stands("intern", 64, { sits: true }), s.stands("vest", 112, { sits: true }), [156, 188].forEach((x) => s.seat(x))),
  };
}

/** Every picture by its name, `who/intern`, made as it is asked for. */
export function stills(): ReadonlyMap<string, () => Buffer> {
  const all = new Map<string, () => Buffer>(), painted = (name: string) => (): Buffer => readFileSync(join(PAINTED, `${name}.png`));
  for (const who of Object.keys(PEOPLE)) all.set(`who/${who}`, () => png(standing(who)));
  all.set("who/tess", () => png(trimmed(person("tess", { pose: "idle", t: 1 }))));
  for (const id of Object.keys(GEAR)) all.set(`wear/${id}`, () => (({ side, data }) => png({ w: side, h: side, data }))(wornOn(id)));
  for (const id of Object.keys(CARDS)) all.set(`card/${id}`, () => png(thingOn(id)));
  for (const [city, { past }] of Object.entries(CITIES)) if (past !== true) all.set(`place/${city}`, () => regreyed(painted(`${city}/street`)(), city));
  // What comes after a choice (`-`) or stands before one city's windows (`@`) is the run's to show.
  for (const kind of ["elevator", "ride"]) for (const file of readdirSync(join(PAINTED, kind))) if (/^[a-z]+\.png$/.test(file)) all.set(`${kind}/${file.slice(0, -4)}`, painted(`${kind}/${file.slice(0, -4)}`));
  for (const n of ["1", "2", "3"]) all.set(`opens/${n}`, painted(`opens/${n}`));
  for (const name of ["bed", "shop"]) all.set(`place/${name}`, painted(name));
  for (const [name, draw] of Object.entries(steps())) all.set(`how/${name}`, () => png(scene(draw)));
  return all;
}
