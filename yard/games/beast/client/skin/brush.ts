// The hand that paints the places: the strokes the walls (world.ts) and the things that stand before them
// (low-security.tsx, machine.tsx) are made of, and the places' inks. Plain 2D canvas, no three.

import type { CSSProperties } from "react";
import { LOUD } from "../letters.ts";
import { CONTAINMENT, LAMPS, shades } from "./drawn-room.ts";
import { filmInk } from "./stock.ts";

export type Pen = CanvasRenderingContext2D;
export type Inks = { readonly deep: string; readonly steel: string; readonly light: string; readonly signal: string };
export type Paint = string | CanvasGradient;
type At = readonly [x: number, y: number];

/** The Deep Cells: their dark, their steel, their lamps and their warning paint. */
export const DEEP_CELLS: Inks = { deep: "#071626", steel: "#245069", light: "#4af3ff", signal: "#ff973e" };

/** The same as a page is lit by them, on film (stock.ts). */
export const DEEP_CELLS_SEEN: Inks = { deep: filmInk(DEEP_CELLS.deep), steel: filmInk(DEEP_CELLS.steel), light: filmInk(DEEP_CELLS.light), signal: DEEP_CELLS.signal };

/** The three floors' inks, by act, and the name over each one's door. */
export const PLACES = [
  { ...DEEP_CELLS, label: "DEEP CELLS" },
  { deep: "#15162e", steel: "#424275", light: "#a599ff", signal: "#ffca64", label: "OFFICES" },
  { deep: "#111a32", steel: "#345771", light: "#61ffda", signal: "#ff7546", label: "THE WAY OUT" },
] as const;

/** The rooms that are not an act's hall (skin/rooms/): the inks of each, by its name in its backdrop's key. */
export const ROOM_INKS = {
  laundry: { deep: "#16303a", steel: "#7fb0b4", light: "#d8fff2", signal: "#ffb35c" },
  boiler: { deep: "#1c0d0c", steel: "#6b3a2c", light: "#ff8a3c", signal: "#ffd05a" },
  padded: { deep: "#2c2017", steel: "#cbb389", light: "#fff0cf", signal: "#ff9f6e" },
  good_time: { deep: "#2c2017", steel: "#cbb389", light: "#fff0cf", signal: "#ff9f6e" },
  showers: { deep: "#161d38", steel: "#a9b9d8", light: "#eef6ff", signal: "#7cc4ff" },
  isolation: { deep: "#1a1630", steel: "#a59dc2", light: "#e6f58c", signal: "#fff48a" },
  fire_door: { deep: "#17181d", steel: "#a6a8ab", light: "#ff5a40", signal: "#ff3a22" },
  crates: { deep: "#11130f", steel: "#8f9a68", light: "#ffdf8c", signal: "#ffb93c" },
  cupboard: { deep: "#130f26", steel: "#8f7cc9", light: "#ffe9a8", signal: "#f2b338" },
  gym: { deep: "#0d1c17", steel: "#d9a254", light: "#fff3c0", signal: "#ff6b35" },
  lockers: { deep: "#161226", steel: "#d4a83e", light: "#ffe27a", signal: "#ffb52e" },
  nine: { deep: "#0b0b0d", steel: "#8d8982", light: "#ffecc4", signal: "#ffb84a" },
  // Act 1's own block, seen from more than one side (2026-12-23).
  stair: { deep: "#140e28", steel: "#6f62a4", light: "#c8c0f6", signal: "#9288e0" },
  drains: { deep: "#07191a", steel: "#4f8a84", light: "#ffd08a", signal: "#ff9a3c" },
  swing_doors: { deep: "#1f1126", steel: "#8a5f86", light: "#fff4ec", signal: "#ffc9bb" },
  light_well: { deep: "#0b1230", steel: "#6f86d2", light: "#ffe49a", signal: "#ffc24e" },
  own_cell: { deep: "#0f1a2a", steel: "#5c86a0", light: "#d8f0ff", signal: "#f45ab8" },
  neighbours: { deep: "#0f1a2a", steel: "#5c86a0", light: "#d8f0ff", signal: "#f45ab8" },
  next_door: { deep: "#1e0a14", steel: "#8a4456", light: "#d4ffe8", signal: "#7fe8bc" },
  corner: { deep: "#0f1420", steel: "#5f7490", light: "#ffd8a8", signal: "#ff5a42" },
  corner_balloons: { deep: "#0f1420", steel: "#5f7490", light: "#ffd8a8", signal: "#ff5a42" },
  lengthwise: { deep: "#241418", steel: "#b07a6c", light: "#fff2dc", signal: "#ffb08a" },
  cloakroom: { deep: "#1c1212", steel: "#9a6a5c", light: "#ffe6c0", signal: "#f0a070" },
  coat_rack: { deep: "#1c1212", steel: "#9a6a5c", light: "#ffe6c0", signal: "#f0a070" },
  cube: { deep: "#0c1016", steel: "#7f8b99", light: "#cfe4ff", signal: "#ff2f2a" },
  bench: { deep: "#1b1226", steel: "#7f86c0", light: "#ffe3a0", signal: "#ff9f4a" },
  ramp: { deep: "#14181c", steel: "#7a8a6a", light: "#fff0b8", signal: "#f2c230" },
  quiet: { deep: "#1e1226", steel: "#b08a8c", light: "#fff0c0", signal: "#ffc060" },
  control: { deep: "#1c0812", steel: "#a87a78", light: "#d4fff2", signal: "#7fe0d0" },
  ward: { deep: "#110b1a", steel: "#a690b4", light: "#fff4dc", signal: "#ffe0b8" },
  radio: { deep: "#170c0e", steel: "#a87a5c", light: "#fff0b0", signal: "#ffb04a" },
  levers: { deep: "#160a0c", steel: "#b08a78", light: "#fff2dc", signal: "#ffc890" },
  tank: { deep: "#0e091c", steel: "#7f72ac", light: "#f0ffb0", signal: "#b8f03a" },
  filing: { deep: "#07121e", steel: "#6f9cb8", light: "#fff0b8", signal: "#ffc868" },
  canteen: { deep: "#071a1c", steel: "#7fb0a4", light: "#eafff6", signal: "#c8ffe8" },
  goods_lift: { deep: "#120d0f", steel: "#a89e92", light: "#ffe0a0", signal: "#ff9a3c" },
  post_room: { deep: "#18080c", steel: "#b07860", light: "#ffeec0", signal: "#ffb070" },
  clockworks: { deep: "#06120d", steel: "#7ea48e", light: "#fff0b8", signal: "#ffc45a" },
  rot: { deep: "#110d0b", steel: "#b8a888", light: "#fff4d4", signal: "#ffeec8" },
  kitchen: { deep: "#1a0a12", steel: "#c89aa0", light: "#fff0d0", signal: "#e8ff9a" },
  party: { deep: "#1a0a12", steel: "#c89aa0", light: "#fff0d0", signal: "#ffc890" },
  service_lift: { deep: "#0d1119", steel: "#94a0ae", light: "#fff0c0", signal: "#ffc070" },
  paper_cell: { deep: "#1a0b10", steel: "#d08a58", light: "#f4fbff", signal: "#a8d4ff" },
  wish_cell: { deep: "#13141b", steel: "#9a9dab", light: "#ffe9b4", signal: "#4fd09a" },
  rammed_door: { deep: "#0f1719", steel: "#7a8f92", light: "#fff3c4", signal: "#ffc23a" },
  mirror: { deep: "#0b0d16", steel: "#7c889c", light: "#cfe8ff", signal: "#ff6ac0" },
  lamp_post: { deep: "#08120f", steel: "#5c7a70", light: "#fff2a8", signal: "#ffd050" },
  long_legs: { deep: "#1b0a22", steel: "#a86a80", light: "#ffd8a0", signal: "#ffa070" },
  last_van: { deep: "#110f0e", steel: "#a89c84", light: "#fff0c4", signal: "#ff4030" },
  flagpole: { deep: "#0d0e28", steel: "#7c7ac0", light: "#fff0d4", signal: "#ffb890" },
  watchtower: { deep: "#09181c", steel: "#6c9a90", light: "#e8f0a8", signal: "#ffb850" },
  gatehouse: { deep: "#18100e", steel: "#b8985c", light: "#d8ffe8", signal: "#8cf0cc" },
  garage: { deep: "#07110f", steel: "#7f9a90", light: "#e6fff0", signal: "#ffc27a" },
  brass_lift: { deep: "#0f0b12", steel: "#a8906c", light: "#fff0cc", signal: "#ffb070" },
  curtain: { deep: "#160916", steel: "#b05868", light: "#ffe8b8", signal: "#ffb878" },
  shadow_board: { deep: "#1e0b0a", steel: "#c87850", light: "#fff0c8", signal: "#ffc080" },
  name_plate: { deep: "#18140a", steel: "#b8b070", light: "#ffe8a8", signal: "#ffa848" },
  copier: { deep: "#0c122c", steel: "#6a84d0", light: "#e8fff0", signal: "#8cffc0" },
  night_shift: { deep: "#180e0e", steel: "#a87a54", light: "#fff0cc", signal: "#ffc880" },
  spare_room: { deep: "#0e1624", steel: "#8cacc4", light: "#fff0dc", signal: "#ffa898" },
  white_room: { deep: "#12141e", steel: "#a9b0bc", light: "#f4f8ff", signal: "#d8ecff" },
  no_department: { deep: "#14151e", steel: "#9a9eaa", light: "#fff2dc", signal: "#ffd0a8" },
  scanner: { deep: "#0b1214", steel: "#8aa898", light: "#e8fff4", signal: "#7af0d0" },
  last_wall: { deep: "#14191d", steel: "#8d9a9e", light: "#eef6f2", signal: "#f6fbf8" },
  old_wing: { deep: "#0d130d", steel: "#8f9359", light: "#f7e58c", signal: "#c9bd68" },
  // The Offices' (2026-12-23), each with the act's violet night in it.
  meeting: { deep: "#14122a", steel: "#5c5792", light: "#e6ecff", signal: "#ff4d5e" },
  lab: { deep: "#0d1c26", steel: "#5c8790", light: "#a4ffb4", signal: "#58e08a" },
  lab_last: { deep: "#0d1c26", steel: "#5c8790", light: "#a4ffb4", signal: "#58e08a" },
  typing: { deep: "#1a1228", steel: "#6f5c8c", light: "#ffe19a", signal: "#ffbe4a" },
  speakers: { deep: "#160c22", steel: "#7a6790", light: "#ffe9c4", signal: "#ffbf7a" },
  tailor: { deep: "#1c0e18", steel: "#a87a8a", light: "#ffe4c8", signal: "#ffb890" },
  burned: { deep: "#0a111f", steel: "#55728f", light: "#fff3cc", signal: "#ffe08a" },
  // The Yard's, under its own moon.
  floodlights: { deep: "#0c1628", steel: "#5b7f93", light: "#d8fbff", signal: "#8fe9ff" },
  kennels: { deep: "#0d1524", steel: "#5f8290", light: "#ffc49a", signal: "#ff4f36" },
  storm_drains: { deep: "#0a1622", steel: "#5d7f8d", light: "#ffc06a", signal: "#ff9a2e" },
  helipad: { deep: "#0a1620", steel: "#7a9890", light: "#fff4d0", signal: "#ffd890" },
  dock: { deep: "#0c1824", steel: "#6d92a2", light: "#ffeeb4", signal: "#ffc24a" },
  // SCP-173's own.
  chamber: { deep: "#13171b", steel: "#868d93", light: "#f0f6fa", signal: "#c2452e" },
  // Twelve there are only photographs of (rooms/photographed.ts).
  front_desk: { deep: "#101a16", steel: "#a8c6b4", light: "#f4fff8", signal: "#c8a24c" },
  visitors_book: { deep: "#1a120a", steel: "#a07848", light: "#fff4dc", signal: "#f4ecd0" },
  hot_desk: { deep: "#1e100a", steel: "#d89c70", light: "#fff0dc", signal: "#c8321e" },
  exit_interview: { deep: "#12120a", steel: "#76764a", light: "#f6f6dc", signal: "#b89060" },
  crafts: { deep: "#0c1620", steel: "#8cb4d4", light: "#fafcff", signal: "#d8583c" },
  visitor_parking: { deep: "#0e160a", steel: "#7ca058", light: "#f8fcff", signal: "#ecbe28" },
  way_out: { deep: "#14121e", steel: "#b4aac8", light: "#ffffff", signal: "#fff0c8" },
  queue_hall: { deep: "#141416", steel: "#b8b6ba", light: "#ffffff", signal: "#be2860" },
  dog_avenue: { deep: "#181006", steel: "#c8a050", light: "#fff2d0", signal: "#dea42c" },
  darkroom: { deep: "#160406", steel: "#8c2820", light: "#ffb49c", signal: "#e63c2c" },
  jumble_tent: { deep: "#10160a", steel: "#b8c88c", light: "#fffce8", signal: "#8cb054" },
  underpass: { deep: "#1c100c", steel: "#d08a74", light: "#fff4e8", signal: "#284060" },
} as const satisfies Readonly<Record<string, Inks>>;
export type RoomName = keyof typeof ROOM_INKS;

/** The room a backdrop is, or null for an act's hall. */
export function roomNamed(backdrop: string): RoomName | null {
  const name = backdrop.replace(/^bg\/cells\//, "");
  return name !== backdrop && name in ROOM_INKS ? (name as RoomName) : null;
}

/** A place's light and dark, a room's own where it is one. */
const inksAt = (backdrop: string): Inks => { const room = roomNamed(backdrop); return room === null ? placeInks(backdrop) : ROOM_INKS[room]; };

/** A place's inks, by its backdrop's name. */
export const placeInks = (backdrop: string): (typeof PLACES)[number] => (/yard|a3|act.?3/i.test(backdrop) ? PLACES[2] : /office|a2|act.?2/i.test(backdrop) ? PLACES[1] : PLACES[0]);

/**
 * A place's floor going on into the dark under what a page writes there: its colour where the picture of it ends, and at
 * the window's foot. The place's own dark with a little of its lamps in it; the room he steps into has its own floor's.
 */
export function floorOf(backdrop: string): { readonly near: string; readonly far: string } {
  const own = backdrop === CONTAINMENT ? { deep: shades["floor"]!.at(-1) as string, light: shades["tile"]![4] as string } : inksAt(backdrop), [deep, light] = [filmInk(own.deep), filmInk(own.light)];
  return { near: `color-mix(in srgb, ${deep} 94%, ${light})`, far: `color-mix(in srgb, ${deep} 60%, #000)` };
}

/** The colour of a place's lamps, as they are on film. */
export const lampsOf = (backdrop: string): string => filmInk(backdrop === CONTAINMENT ? LAMPS : inksAt(backdrop).light);
/** What steel drawn over a room takes that room's light from (cage.ts): set on the page the room is behind. */
export const litBy = (backdrop: string): CSSProperties => ({ ["--lamp" as string]: lampsOf(backdrop) });

export function brush(paint: Pen, inks: Inks) {
  const { deep, signal } = inks;
  function rect(left: number, top: number, width: number, height: number, color: Paint): void {
    paint.fillStyle = color;
    paint.fillRect(left, top, width, height);
  }
  /** A gradient down from `top` to `bottom`, its colours evenly apart. */
  function shade(top: number, bottom: number, ...colors: string[]): CanvasGradient {
    return blend(0, top, 0, bottom, colors);
  }
  /** A gradient across, as `shade` is down. */
  function across(left: number, right: number, ...colors: string[]): CanvasGradient {
    return blend(left, 0, right, 0, colors);
  }
  function blend(x0: number, y0: number, x1: number, y1: number, colors: readonly string[]): CanvasGradient {
    const gradient = paint.createLinearGradient(x0, y0, x1, y1);
    colors.forEach((color, index) => gradient.addColorStop(index / (colors.length - 1), color));
    return gradient;
  }
  /** Light about a point, added to what is under it; `color` with its strength, as #rrggbbaa. */
  function glow(left: number, top: number, width: number, height: number, color: string): void {
    paint.save();
    paint.translate(left, top);
    paint.scale(width, height);
    const gradient = paint.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, color.slice(0, 7) + "00");
    paint.globalCompositeOperation = "lighter";
    rect(-1, -1, 2, 2, gradient);
    paint.restore();
  }
  /** A painted sign's words, in the game's loud face: `size` is what they took in the broader one before it, about whose middle they stand larger. */
  function text(value: string, left: number, top: number, size: number, color: string): void {
    paint.fillStyle = color;
    paint.font = `400 ${1.2 * size}px ${LOUD}`;
    paint.textAlign = "center";
    paint.fillText(value, left, top + 0.11 * size);
  }
  function caution(left: number, top: number, width: number, height: number): void {
    paint.save();
    paint.beginPath();
    paint.rect(left, top, width, height);
    paint.clip();
    paint.translate(left, top);
    rect(0, 0, width, height, deep);
    paint.transform(1, 0, -0.65, 1, 0, 0);
    for (let offset = height * -0.4; offset < width + height; offset += height * 1.55) rect(offset, 0, height * 0.8, height, signal);
    paint.restore();
  }
  /** A flat shape through its points. */
  function shape(color: Paint, ...points: readonly At[]): void {
    paint.fillStyle = color;
    paint.beginPath();
    for (const [x, y] of points) paint.lineTo(x, y);
    paint.closePath();
    paint.fill();
  }
  function round(left: number, top: number, width: number, height: number, radius: number, color: Paint): void {
    paint.fillStyle = color;
    paint.beginPath();
    paint.roundRect(left, top, width, height, radius);
    paint.fill();
  }
  function oval(x: number, y: number, rx: number, ry: number, color: Paint): void {
    paint.fillStyle = color;
    paint.beginPath();
    paint.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    paint.fill();
  }
  function stroke(color: Paint, width: number, ...points: readonly At[]): void {
    paint.strokeStyle = color;
    paint.lineWidth = width;
    paint.lineCap = paint.lineJoin = "round";
    paint.beginPath();
    for (const [x, y] of points) paint.lineTo(x, y);
    paint.stroke();
  }
  /** A smooth shape from an SVG path, `size` times its own measure about `x`, `y`. */
  function form(color: Paint, d: string, x: number, y: number, size: number, edge?: readonly [ink: string, width: number]): void {
    const path = new Path2D(d);
    paint.save();
    paint.translate(x, y);
    paint.scale(size, size);
    paint.lineJoin = paint.lineCap = "round";
    if (edge !== undefined) { paint.strokeStyle = edge[0]; paint.lineWidth = edge[1]; paint.stroke(path); }
    paint.fillStyle = color;
    paint.fill(path);
    paint.restore();
  }
  /** What `draw` paints, inside `path` alone. */
  function within(path: Path2D, draw: () => void): void {
    paint.save();
    paint.clip(path);
    draw();
    paint.restore();
  }
  return { rect, shade, across, glow, text, caution, shape, round, oval, stroke, form, within };
}
export type Brush = ReturnType<typeof brush>;

/** The same numbers, 0 to 1, at every drawing: what is worn is worn in the same places. */
export function randomSource(seed: number): () => number {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
