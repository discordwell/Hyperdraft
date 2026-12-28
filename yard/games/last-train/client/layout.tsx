// The fight's layout (shape.tsx `TrainLayoutFn`): where the train, Daisy and every foe stand in the design box, and
// where the table's parts go round them, from the style packet (docs/yard/last-train/style/packet-night-line.md,
// section 3 and "The train's fit") and the architect's contract (section 6). One layout for the stage (scene.tsx) and
// the table (fight.tsx), so a plate always stands under its figure and a card's chip over its car. Pure: the same box,
// input and aspects give the same layout.
//
// Rows, top to bottom: the run bar; the cars' chips, over the train; the train on its rail at 0.39 of the height (higher
// with foes ahead, `NEAR`), the engine and tender at the left, the flatcars behind in firing order, the caboose last;
// under the rail one row of plates (Daisy's under the engine, a foe aboard's under its car); the open ground, where the
// foes ahead stand at the left and those alongside at the right, each with its plate under its feet; the hand's band,
// the bottom 214 px.

import type { DesignBox, Point, Rect } from "../../../packages/shell/src/game.ts";
import type { HandLay, HandSpot } from "../../../packages/shell/src/ui/hand/lay.ts";
import { layHand } from "../../../packages/shell/src/ui/hand/lay.ts";
import { game } from "../content/index.ts";
import { drawnAs, standsOf } from "../content/keys.ts";
import type { FoeData } from "../mechanics/types.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { TRAIN } from "../mechanics/types.ts";
import { FACE_LEAST } from "./faces.ts";
import type { Reach } from "./reach.ts";
import { loadUnder, reachOf } from "./reach.ts";
import type { Aspect, CarSpot, FoePlace, FoeSpot, LayoutInput, Spot, TrainLayout, TrainLayoutFn } from "./shape.tsx";
import { ART, FIG } from "./shape.tsx";

/** The run bar's height. */
export const BAR_H = 36;
/** The hand's band: the bottom 214 design px (packet section 3, the client template's). */
export const BAND = 214;
/** The rail's row, as a share of the height (packet section 3: row 0.39 of every plate). */
export const RAIL = 0.39;
/** The engine and tender's height at the train's largest size, as a share of the height. */
export const ENGINE_MOST = 0.2;
/** A car's length, coupler to coupler, as a share of the engine and tender's (packet, "The train's fit"). */
export const CAR = 0.42;
/** The tallest carriage's height, as a share of the engine's (the Powder Car's). */
export const CAR_MOST = 0.735;
/**
 * A flatcar with nothing on it, as a share of a loaded car's length: short and low, so it reads as room for a card and
 * the rest of the train is drawn as large as the window lets it (the designer's play, 2026-12-21: at nine flatcars the
 * engine was drawn half its size, most of the row bare).
 */
const BARE = 0.62;
/** A coupling's gap, as a share of the engine and tender's length (style/night-line/compose/screens.py `GAP`). */
export const COUPLING = 0.012;
/** The margin the train and every part keep inside each edge of the box. */
export const EDGE = 16;
/**
 * Every foe's height at rest, as a share of the height, wherever it stands and whatever the train's length: one height
 * for every foe (packet section 3; T6 referee finding 3), bosses too. A struck foe stands shorter than at rest: the
 * shell's hit squashes it (stage/director.ts `react`), and a hit picture may stand shorter than its idle (the brand
 * hand's and the Brand Inspector's stand 91% of theirs). At this height the shortest struck foe still stands half the
 * figure band (layout.test.tsx reads the line from the check and the reaction from the shell's director). Regression
 * (T7 r1, screen.figure-size): at 0.212, 1.8% over the line, the struck foe of the first blow of a1_gate, a1_inspector
 * and a2_gang stood 18.2% to 20.5% of the screen, the tallest figure of its frame.
 */
export const FOE = 0.245;
/** The least of it, where the box is low: the track lies higher then, so that every foe has what it means to do over its head. */
const FOE_LEAST = 0.21;
/** What stands over a foe's head under the track: what it means to do, and its gaps. */
const meantRoom = (): number => INTENT.rail + INTENT.h + INTENT.gap;
/** The highest the track lies: the engine at its largest under a strip of sky. */
const railLeast = (H: number): number => BAR_H + (NEAR.sky + ENGINE_MOST) * H;
/**
 * The track's row on this box, and how tall a foe stands: as tall as leaves its feet clear of its own plate and of the
 * chips under that, whether it wears any or not, so none that comes moves it. Regression (a look at three frames,
 * 2026-12-23): the ponies' legs and the dogs' paws stood behind their plates.
 */
function groundOf(H: number): { readonly rail: number; readonly foe: number } {
  const most = H - BAND - FEET_OVER_BAND - meantRoom();
  const rail = Math.round(Math.max(railLeast(H), Math.min(RAIL * H, most - FOE_LEAST * H)));
  return { rail, foe: Math.min(FOE * H, most - rail) };
}
/**
 * The Devil riding (the train data's `devil`, Act 3's boss) breaks the one height, so his size reads at a glance: he
 * stands this many times it (story 13: a man's size on foot, as tall as the engine when he rides). Regression (T6
 * referee finding 3): at 1.12 times a standing imp's height the man on the horse stood under a man's scale.
 */
export const RIDER = 1.4;
/**
 * A hound stands this many times the one height. Regression (filmed, 2026-12-23): three of one height with a man stood in one
 * another's legs, the forelegs of each in the hind legs of the one before it, and all of them running.
 */
const HOUND = 0.87;
/** How much of the rider's picture, a share of its width, stands empty before his horse's nose while it runs. */
const RIDER_CLEAR = 0.14;
/** Foes alongside share the open ground from this share of the width to the right edge. */
const ALONG_FROM = 0.42;
/**
 * The least of its own width a foe alongside shows clear of the one before it: where the ground from ALONG_FROM is too
 * short for that, the foes take the ground further left, as far as Daisy's plate. Regression (early slice, verifier r3
 * finding 6): two Heelers stood one plate's width apart, each 416 px wide, and showed little more than one dog.
 */
const ALONG_SEEN = 0.8;
/**
 * Where foes alongside want more ground than the engine's end leaves them, Daisy's plate stands as far left as keeps
 * this much of it past her feet, so the ground reaches further left (early slice, verifier r4 finding 4: at 1024 by 768
 * two Heelers overlapped by half, the ground stopping at the engine's end with open ground under the engine).
 */
const HERO_HOLD = 24;
/**
 * The foes ahead stand on a line of their own on this side of the track, at its left, facing the train that comes at them;
 * the train has the whole width. (On the track itself, past the cowcatcher, they took a third of it: the train was drawn at
 * half its size and the ground under it lay empty. Played, 2026-12-22.) In such a fight the track lies higher, so they can
 * stand taller: `tall` times a foe's height at most, tried down to 1 where the width is short; the track never so high that
 * the engine at the train's largest leaves less than `sky` of the height over it; their feet clear of their plates. `lead`:
 * how far the train stands back from the window's left, a share of the width, so they are ahead of it. `gap`: between two
 * of them; `step`: the least between two middles, however crowded the ground. `in`: how far inside the window's left edge
 * the first of them is drawn whole.
 */
export const NEAR = { tall: [1.35, 1.25, 1.18, 1.11, 1.05, 1], sky: 0.05, lead: 0.05, gap: 20, step: 40, in: 24 } as const;
/** The most carriages a train runs: eight bought, the Old Flatcar's one and Long Siding+'s two. */
export const FLATCARS_MOST = 11;

/**
 * Daisy on the engine's open footplate (style/night-line/compose/train.json, read off the engine's final): her middle and
 * the row of the floor, as shares of the engine's box; her height as a share of the engine's. Regression (filmed,
 * 2026-12-23): in the middle of the deck the cab's foremost post stood over her muzzle; here all of her head is in its window.
 */
export const DECK = { at: 0.657, floor: 0.6 } as const;
/** Clinker, to his knees in the coal behind the cab, clear of its posts and its roof: his middle, how high his feet are and how tall he is, as shares of the engine's box. */
export const AT_THE_COAL = { at: 0.818, up: 0.43, tall: 0.5 } as const;
const COW = 0.31;
/**
 * The least Daisy stands, as a share of the height, however long the train: past it she stands taller than the train's
 * scale on her footplate, so the cow is seen. Regression (T7 r1 verifier finding 3, LN290): at ten flatcars the engine
 * stood about 45 px tall at 1440 by 900 and she 15 px, and Daisy could not be made out in the cab.
 */
export const HERO_LEAST = 0.045;

/**
 * A plate: one row, `row` high (Block, health, its trough, what health will be), and its statuses hanging under it, chips
 * of their own; `h` is the room of both, which a plate keeps whether a chip hangs there or not. Its gap under the feet and
 * under the rail, and the narrowest it is drawn; `whole`: all that three figures of health may ever have beside them stands
 * in it (ui/plate/PlateParts.tsx `rowFit`). The owner's keeper asked for one thin row and every hoof seen, 2026-12-23.
 */
export const PLATE = { w: 230, row: 35, h: 35 + 4 + 28, gap: 6, rail: 10, least: 120, whole: 196 } as const;
/** The row of a plate's room, where its health stands; the rest is its chips'. */
export const plateRow = (plate: Rect, row: number = PLATE.row): Rect => ({ ...plate, h: row });
/** The hand's rack: how far the tickets she can pay for stand `up` over the band's edge (the rest sink, cardwords.ts), and its `lip`, which their feet stand behind. */
export const RACK = { up: 13, lip: 13.5 } as const;
/**
 * A foe alongside: its feet this far above the band, its plate in the room under them, its chips' foot where the
 * hand's tickets begin. Regression (T7 r1 p1, looker-screen 1, first-timer 2): at 96, ten px more, two Heelers at 1024 by 768 stood
 * 30 px over the rail, their heads over the flatcars' wheels; a box 768 high holds the rail at 0.39, the band, a foe at
 * one height and its plate only with the plate at the band's edge, and 20 px of the foe still over the rail.
 */
const FEET_OVER_BAND = PLATE.gap + PLATE.h + RACK.up;
/** The least a foe alongside's feet stand over the band: they never stand in it. */
export const FEET_LEAST = 2;

/**
 * Where a foe alongside's feet stand: on the ground's row, or lower where that row would stand the foe over the train
 * (its head over the flatcars' drop, DROP_UNDER under the rail), and lower again, where the box lets it, so its intent
 * fits over its head clear of the rail by INTENT.rail; never in the band. Lower than the row, its plate stands over its
 * feet. Regression (T7 r2 looker-screen 1, first-timer 2): at 1024 by 768 and 1280 by 720 a Heeler stood 20 and 37 px
 * over the rail, its drop over the flatcars' deck, and a press or a drop on a drawn flatcar played the card at the dog.
 */
function feetAlongside(rail: number, bandTop: number, h: number): number {
  const row = bandTop - FEET_OVER_BAND;
  const floor = bandTop - FEET_LEAST;
  const clear = rail + DROP_UNDER + 1 + h;
  const intentClear = rail + INTENT.rail + INTENT.h + INTENT.gap + h;
  return Math.max(row, Math.min(floor, intentClear > floor ? clear : intentClear));
}
/** Between two plates of one row. */
const PLATE_GAP = 8;
/** The furthest a foe alongside stands off its plate's middle, past what its own width allows, where the lever's rim holds the plate left. */
const PLATE_LEAN = 24;
/**
 * The room an intent's chips take over a head (three chips and their labels), its gap over the head, and how far under
 * the rail an intent stands where it stands under it. Regression (the early slice's players): a boss's intent stood 6 px
 * under the rail, on the flatcars' wheels, where it read as the train's.
 */
export const INTENT = { w: 132, h: 34, gap: 12, rail: 10 } as const;
/** How far an intent beside its foe reaches into the foe's box: its chips stand in the middle of its room, clear of the figure. */
const INTENT_IN = 22;
/** A car's chip: a small face of its card over its car, its width a share of the car's length, held between these. */
export const CHIP = { share: 0.72, least: 26, most: 64, ratio: 0.8, gap: 6 } as const;
/**
 * A chip's flatcar number (fight.tsx `ChipFace`): a disc over the chip's bottom left corner, `over` px past its left
 * and bottom edges, its size a share of the chip's height held between `least` and `most`.
 */
export const NUMBER = { over: 6, share: 0.42, least: 14, most: 20 } as const;

/**
 * A chip's whole box, its number's disc included: what the layout keeps clear of intents (T6 referee finding 6, on the
 * style's drafts: a foe's intent covered a car's number). A chip lifted clear of an intent lifts its number clear too.
 */
function chipBox(chip: Rect): Rect {
  return { x: chip.x - NUMBER.over, y: chip.y, w: chip.w + NUMBER.over, h: chip.h + NUMBER.over };
}
/** How high a car hops as it goes to work, px (packages/shell/src/stage/director.ts `showPose`). */
const HOPS = 8;
/**
 * How far a chip goes up while its car is seen at work, clear of a picture that stands `rises` of the car's height taller
 * than the one at rest, at the top of its hop; no higher than the bar. None for one that is out of its way, as under the rail.
 * Regression (a look at films, 2026-12-24): the bowl of Handful of Coal tipped, and its fire was behind its own card.
 */
export function chipClears(chip: Rect, car: Rect, rises: number, barH: number): number {
  if (rises === 0 || chip.y >= car.y) return 0;
  return Math.max(0, chip.y - Math.max(barH + 2, car.y - rises * car.h - HOPS - CHIP.gap - chip.h));
}

/**
 * A card's crate on a bare flatcar's deck (fight.tsx `CarLoad`), while its car has no picture: its width a share of the
 * car's length, its height a share of its width, its foot this share of the car's height down from the car's top.
 */
export const CRATE = { w: 0.56, ratio: 0.62, deck: 0.35 } as const;

/** Where a crate stands on a car's box. */
export function crateRect(car: Rect): Rect {
  const w = Math.round(car.w * CRATE.w);
  const h = Math.round(w * CRATE.ratio);
  return { x: car.x + (car.w - w) / 2, y: car.y + car.h * CRATE.deck - h, w, h };
}

/** The engine's Heat and the caboose's Drag: a glyph and a number on the vehicle. */
export const COUNT = { w: 56, h: 26 } as const;
/** How far under the rail a flatcar's drop box reaches. */
export const DROP_UNDER = 8;

/** The band's columns: the counters at the left, the hand's row, the lever at the right (`endColumn`). */
const HAND_X = 150;
/**
 * A hand card's size (faces.ts): the tallest the band's 214 px holds. Regression (early slice, verifier r1 finding 1): at
 * the template's 120 by 170, seventeen of Last Train's thirty-two cards, whose faces say a Play and a Couple, cut their
 * picture to a strip or to nothing. At 134 by 196 one face keeps half its picture and every other three quarters or more.
 */
export const SLOT = { w: 134, h: 196, gap: 10 } as const;
/**
 * The hand's row, as the shell lays it (ui/hand/lay.ts): tickets (ticket.tsx) as wide as the row lets them, side by side
 * while each is `whole` wide or more, with room for a name on one line and both its signs: eight on a window 1728 wide, six
 * at 1440 and at 1280, five at 1024.
 */
export const HAND_LAY: HandLay = { h: 216, w: 228, whole: 148, covered: 148, gap: 12 };
/** The five a turn deals stand side by side on the narrowest window too, closer and at the least face. */
const DEALT = { n: 5, lay: { ...HAND_LAY, whole: FACE_LEAST.w, gap: 6 } } as const;
/** The places of `n` tickets in a row `room` wide. Those that lie over one another are as narrow as the narrowest that stand side by side, so that more of each is in sight. */
export function handSpots(n: number, room: number): readonly HandSpot[] {
  const wide = layHand(n, room, HAND_LAY);
  return n <= DEALT.n && wide.some((s) => s.narrow) ? layHand(n, room, DEALT.lay) : wide;
}

const enemies = game.content.enemies as Readonly<Record<string, { readonly mech?: Readonly<Record<string, unknown>> } | undefined>>;
const foeData = (kind: string): FoeData | undefined => enemies[kind]?.mech?.[TRAIN] as FoeData | undefined;
/** Whether a foe kind is the Devil riding: its train data's role is the Devil's (content foes.ts). */
export const isRider = (kind: string): boolean => foeData(kind)?.role === "devil";
/**
 * The house the Company Town throws: more than half as large again as it stood on it (its picture's height against the
 * Town's), and as tall as the least a figure of a fight may stand (layout.test.tsx `STRUCK_LEAST`).
 */
const HOUSE = 0.74;
/** One drawn with another's pictures (content/foes/rows.ts `drawnAs`) stands a little nearer, so two alike are not one man twice (2026-12-25, as asked). */
const TWIN = 1.06;
/** How many times the one height a foe on the ground stands. */
export const stature = (kind: string): number => standsOf(kind)?.tall ?? (isRider(kind) ? RIDER : foeData(kind)?.role === "house" ? HOUSE : kind === "hound" ? HOUND : drawnAs(kind) === kind ? 1 : TWIN);
/** Whether a foe stands under her engine, with a train of its own under hers (content/foes/rows.ts `stands`). */
export const goesUnder = (kind: string): boolean => standsOf(kind)?.under === true;
/** Whether a foe's own train runs beside hers, and it on the last carriage of that (types.ts `FoeData.beside`). */
export const runsBeside = (kind: string): boolean => foeData(kind)?.beside !== undefined;
/** How far behind the middle of his carriage he sits who runs beside her, as a share of its length: what he means to do stands over his head. */
export const SITS_BACK = 0.26;
/** Whether a foe alone on the ground has a place there by her train, wherever along it that is. */
export const hasTrain = (kind: string): boolean => goesUnder(kind) || runsBeside(kind);
/**
 * Where the middle of one with a train of its own stands, its picture `w` wide: one who goes under hers under the engine, and
 * before the first carriage, whose copy stands under that; one who runs beside her with its right end where her last place
 * beside it ends (`beside`), so that all of hers from there on are past its train.
 */
export function byTrain(kind: string, w: number, lo: number, engine: Rect, places: readonly Rect[], beside: number): number {
  const last = places[Math.min(beside, places.length) - 1];
  const right = runsBeside(kind) && last !== undefined ? last.x + last.w : Math.min(engine.x + (engine.w + w) / 2, engine.x + engine.w);
  return Math.max(lo + w / 2, right - w / 2);
}
/** Whether a foe kind stands in the moon over the train, and not beside it (foe-words/moon.ts). */
export const inMoon = (kind: string): boolean => foeData(kind)?.moon !== undefined;
/**
 * The moon behind the train with the Devil in it, over the carriages, as on the title: `x`: its middle, a share of the
 * width; `r`: at most, a share of the height. In shares of `r`: how far under its middle his feet are, and how tall he
 * stands. `top`: how far it hangs under the run bar. The track lies as low there as the row of plates under it lets it, and
 * every carriage's chip stands in that row: over their roofs is the moon, and his plate at its foot.
 */
export const MOON = { x: 0.605, r: 0.2533, feet: 0.71, tall: 1.447, top: 2 } as const;
/** The moon under `top` with his feet on `feet`, its radius at `most`. */
export function moonOver(x: number, top: number, feet: number, most: number): Point & { readonly r: number } {
  const r = Math.min(most, (feet - top) / (1 + MOON.feet));
  return { x, y: feet - MOON.feet * r, r };
}
/** The most models the Company Town has standing (the train's tuning). */
const MODELS = trainTuning(game).townModels;

/**
 * The fight's foes with the places kept for those still to come on the line ahead, each `gone` until it comes: the Company
 * Town builds its models there, and nothing moves when one comes on. They come on from the left, so the first
 * has the place furthest in and the next none to go through. The house it throws comes down as far left as there is room,
 * under her cowcatcher: the place kept free is behind it then.
 */
export function withComing(foes: LayoutInput["foes"]): LayoutInput["foes"] {
  const model = foes.map((f) => foeData(f.kind)?.town?.model as string | undefined).find((m) => m !== undefined);
  if (model === undefined) return foes;
  const built = foes.filter((f) => f.place.at === "ahead").reverse();
  const missing = Math.max(0, MODELS - built.length);
  const kept = Array.from({ length: missing }, (_, i) => ({ uid: -1 - i, kind: model, place: { at: "ahead" } as const, gone: true as const }));
  const first = foeData(built[0]?.kind ?? "")?.role === "house" ? 1 : 0;
  return [...built.slice(0, first), ...kept, ...built.slice(first), ...foes.filter((f) => f.place.at !== "ahead")];
}

const bottomOf = (r: Rect): number => r.y + r.h;
const rightOf = (r: Rect): number => r.x + r.w;

/** A box of `w` by `h` standing on `feet`, centred on it. */
function standing(feet: Point, w: number, h: number): Rect {
  return { x: feet.x - w / 2, y: feet.y - h, w, h };
}

/**
 * One row of plates: each as near its wish as the row lets it, none over another, all inside [lo, hi]. Plates wider
 * together than the row narrow by one share. The order of the row is the order of the wishes.
 */
export function spread(wishes: readonly { readonly centre: number; readonly w: number }[], lo: number, hi: number, gap: number): readonly { readonly x: number; readonly w: number }[] {
  if (wishes.length === 0) return [];
  const order = wishes.map((w, i) => ({ ...w, i })).sort((a, b) => a.centre - b.centre || a.i - b.i);
  const total = order.reduce((n, w) => n + w.w, 0) + gap * (order.length - 1);
  const k = total > hi - lo ? (hi - lo - gap * (order.length - 1)) / (total - gap * (order.length - 1)) : 1;
  const ws = order.map((w) => w.w * k);
  const xs = order.map((w, j) => w.centre - ws[j]! / 2);
  for (let j = 0; j < xs.length; j++) xs[j] = Math.max(xs[j]!, j === 0 ? lo : xs[j - 1]! + ws[j - 1]! + gap);
  for (let j = xs.length - 1; j >= 0; j--) xs[j] = Math.min(xs[j]!, j === xs.length - 1 ? hi - ws[j]! : xs[j + 1]! - gap - ws[j]!);
  const out: { x: number; w: number }[] = new Array(wishes.length);
  order.forEach((w, j) => (out[w.i] = { x: xs[j]!, w: ws[j]! }));
  return out;
}

/** A flatcar's picture on the desk's train: a bare one short, any other its card's car. */
const deskArt = (art: string): string => (art === ART.empty ? ART.flat : art);

/** A train by its flatcars' art: each one's length (`car_empty` alone is short), and the whole row's with its couplings, as shares of the engine and tender's. */
export function trainUnits(arts: readonly string[]): { readonly lens: readonly number[]; readonly units: number } {
  const lens = arts.map((art) => CAR * (art === ART.empty ? BARE : 1));
  return { lens, units: 1 + CAR + COUPLING + lens.reduce((sum, len) => sum + len + COUPLING, 0) };
}

/** A vehicle `len` long standing at `x` on the rail, as its picture's shape makes it tall. */
function vehicleAt(id: string, art: string, x: number, len: number, rail: number, aspect: Aspect): Spot {
  const a = aspect(art);
  const h = len / (Number.isFinite(a) && a > 0 ? a : 1);
  return { id, art, feet: { x: x + len / 2, y: rail }, height: h, box: { x, y: rail - h, w: len, h } };
}

/**
 * Where the feet of one `h` tall are who stands on a carriage: on the middle of its load; where that is too high for his
 * head to clear the run bar, down in the car as far as that takes. Regression (a player's look, 2026-12-23): he stood on
 * its highest point, with sky under his boots where that was a lever or a horn.
 */
export const standsOn = (car: Pick<Spot, "art" | "box">, h: number, bar: number, rail: number): number => Math.min(rail, Math.max(car.box.y + loadUnder(car.art) * car.box.h, bar + 4 + h));

/** The coal in the tender, in shares of the engine's box: where a man's two steps on it are, and its top. */
const TENDER = { steps: [0.86, 0.95], top: 0.42 } as const;

/**
 * Where a man `h` tall who has struck Daisy sets his feet on his way back along the train to carriage `n`: twice on the
 * tender, or once there and once on a load half way.
 */
export function stepsTo(l: Pick<TrainLayout, "engine" | "cars" | "bar" | "rail">, n: number, h: number): readonly Point[] {
  const { box } = l.engine;
  const coal = TENDER.steps.map((x) => ({ x: box.x + x * box.w, y: Math.min(l.rail, Math.max(box.y + TENDER.top * box.h, l.bar.h + 4 + h)) }));
  const between = l.cars[Math.round(n / 2) - 1];
  return n === 1 || between === undefined ? coal : [coal[0]!, { x: between.feet.x, y: standsOn(between, h, l.bar.h, l.rail) }];
}

/**
 * A train with no fight round it (the title's, the map's): the engine `engine` px long from `x`, its cars by their art,
 * the caboose, and Daisy on her footplate, on one rail.
 */
export function bareTrain(t: { readonly cars: readonly string[]; readonly rail: number; readonly engine: number; readonly x: number }, aspect: Aspect): { readonly engine: Spot; readonly cars: readonly Spot[]; readonly caboose: Spot; readonly hero: Spot } {
  const El = t.engine;
  const gap = COUPLING * El;
  const Cl = CAR * El;
  const { lens } = trainUnits(t.cars);
  const starts = lens.map((_, i) => t.x + El + gap + lens.slice(0, i).reduce((sum, len) => sum + len * El + gap, 0));
  const engine = vehicleAt(FIG.engine, ART.engine, t.x, El, t.rail, aspect);
  const Eh = engine.height;
  const heroH = COW * Eh;
  const feet = { x: t.x + DECK.at * El, y: t.rail - Eh + DECK.floor * Eh };
  return {
    engine,
    cars: t.cars.map((art, i) => vehicleAt(FIG.car(i + 1), deskArt(art), starts[i]!, lens[i]! * El, t.rail, aspect)),
    caboose: vehicleAt(FIG.caboose, ART.caboose, t.x + El + gap + lens.reduce((sum, len) => sum + len * El + gap, 0), Cl, t.rail, aspect),
    hero: { id: FIG.hero, art: ART.hero, feet, height: heroH, box: standing(feet, heroH * aspect(ART.hero), heroH) },
  };
}

/** The foes ahead on their line: how tall each stands, the track's row over them, each place's middle, where Daisy's plate may start and where the line ends. */
type NearLine = { readonly tall: number; readonly rail: number; readonly centres: readonly number[]; readonly heroFrom: number; readonly to: number; readonly fits: boolean };

/**
 * The line ahead with its foes `tall` times a foe's height: the first at the window's left, Daisy's plate under her engine
 * between what the first means to do and what the second does, over their heads; the rest behind it, then the foes
 * alongside. `fits`: they stand clear of each other, no lower than their plates let them. Where they don't, the
 * line is drawn closer, the last of it at the ground's end. `throws`: what a foe beside the train may throw into the first's
 * place, which has room for either from the start, so that nobody moves as it comes.
 */
function nearLine(o: { readonly H: number; readonly line: readonly string[]; readonly throws: string | undefined; readonly beside: readonly string[]; readonly aboard: boolean; readonly bandTop: number; readonly LO: number; readonly HI: number; readonly engine: { readonly x: number; readonly w: number; readonly h: number }; readonly tall: number; readonly wide: (art: string) => number }): NearLine {
  const { H } = o;
  const usual = groundOf(H);
  const tall = o.tall * usual.foe;
  const row = o.bandTop - FEET_OVER_BAND;
  // Two of them stand either side of Daisy's plate, and reach under it. Regression (a player's look, 2026-12-22): it lay over
  // the models' arms and a ladle's handle.
  const under = o.line.length < 2 ? 0 : PLATE.rail + PLATE.h;
  const over = Math.max(meantRoom(), under);
  // With one aboard the track stays: he needs all of the sky over it.
  const least = o.aboard ? usual.rail : BAR_H + NEAR.sky * H + o.engine.h;
  const rail = Math.round(Math.min(usual.rail, Math.max(least, row - over - tall)));
  const width = (kind: string): number => tall * stature(kind) * o.wide(ART.foe(kind));
  // Each stands by its feet, its picture to either side of them. Regression (2026-12-23): reckoned about its middle, the
  // Yard Bull and the Gandy Dancer at the line's left lost an arm and a boot to the window's edge.
  const sidesOf = (kind: string, i: number): { readonly left: number; readonly right: number } => {
    const w = width(kind);
    const reach = lineReach(ART.foe(kind), i);
    return { left: reach.left * w, right: reach.right * w };
  };
  const thrown = o.throws === undefined ? { left: 0, right: 0 } : sidesOf(o.throws, 0);
  const sides = o.line.map(sidesOf).map((s, i) => (i > 0 ? s : { left: Math.max(s.left, thrown.left), right: Math.max(s.right, thrown.right) }));
  const first = o.LO - EDGE + NEAR.in + sides[0]!.left;
  const heroW = Math.max(PLATE.least, Math.min(PLATE.w, o.engine.w * 0.8));
  // Past one who stands alone there, as far as the plate stays under the engine. Regression (a player's run, 2026-12-23): it
  // lay over the head of the Rail Gang's third.
  const pastOne = o.line.length === 1 ? Math.min(first + sides[0]!.right + PLATE_GAP, o.engine.x + o.engine.w - heroW) : 0;
  const heroFrom = Math.max(first + INTENT.w / 2 + PLATE_GAP, pastOne);
  const heroTo = Math.max(heroFrom, o.engine.x + (o.engine.w - heroW) / 2) + heroW;
  const centres = [first];
  for (let i = 1; i < sides.length; i++) centres.push(Math.max(centres[i - 1]! + sides[i - 1]!.right + sides[i]!.left + NEAR.gap, i === 1 ? heroTo + PLATE_GAP + INTENT.w / 2 : 0));
  const to = centres.at(-1)! + sides.at(-1)!.right;
  const alongs = o.beside.map(width).reduce((n, w, i) => n + w * (i === 0 ? 1 : ALONG_SEEN), 0);
  const end = o.HI - (alongs === 0 ? 0 : alongs + NEAR.gap);
  const fits = to <= end && (o.tall <= 1 || rail + over + tall <= row);
  if (to <= end || sides.length === 1) return { tall, rail, centres, heroFrom, to: Math.min(to, end), fits };
  const last = Math.max(first + NEAR.step * (sides.length - 1), end - sides.at(-1)!.right);
  const k = (last - first) / (centres.at(-1)! - first);
  // Closer, and each of them still whole at the window's left: one behind may be much wider than the first.
  return { tall, rail, centres: centres.map((c, i) => Math.max(o.LO - EDGE + NEAR.in + sides[i]!.left, first + (c - first) * k)), heroFrom, to: Math.max(first, end), fits };
}

/** How far a foe reaches to each side of its feet in place `i` on the line ahead: the first faces Daisy from her left, the others from her right. */
const lineReach = (art: string, i: number): Reach => reachOf(art, i === 0 ? "right" : "left");

export const trainLayout: TrainLayoutFn = (box: DesignBox, input: LayoutInput, aspect: Aspect): TrainLayout => {
  const { w: W, h: H } = box.size;
  // The line's two ends: the window's sides where it is wider than the box, so a long train takes the whole window
  // before any car is drawn smaller. The bar, the band and the hand keep to the box.
  const LO = EDGE - (box.bleed?.left ?? 0);
  const HI = W - EDGE + (box.bleed?.right ?? 0);
  const bar: Rect = { x: 0, y: 0, w: W, h: BAR_H };
  const bandTop = H - BAND;
  const flatcars = Math.max(0, Math.min(FLATCARS_MOST, Math.floor(input.flatcars)));
  const wide = (art: string): number => {
    const a = aspect(art);
    return Number.isFinite(a) && a > 0 ? a : 1;
  };
  const arts = Array.from({ length: flatcars }, (_, i) => input.cars[String(i + 1)] ?? ART.empty);
  const held = new Set(input.held ?? []);
  const { lens, units } = trainUnits(arts.map((art, i) => (held.has(i + 1) ? ART.flat : art)));

  // Where each foe stands: a foe aboard a flatcar the train no longer has stands alongside.
  const placeOf = (p: FoePlace): FoePlace => (p.at === "aboard" && (p.flatcar < 1 || p.flatcar > flatcars) ? { at: "alongside" } : p);
  const placed = withComing(input.foes).map((f) => ({ ...f, place: placeOf(f.place), art: ART.foe(f.kind) }));
  const near = placed.some((f) => f.place.at === "ahead");

  // ---- the train's room, and its largest size in it: every car bare, as it stands furthest right (`bareX`)
  const engineAspect = wide(ART.engine);
  const most = ENGINE_MOST * H * engineAspect;
  const trainFrom = near ? LO + NEAR.lead * W : LO;
  const room = HI - trainFrom;
  const bare = trainUnits(arts.map(() => ART.empty)).units;
  const bareEl = Math.max(1, Math.min(most, room / bare));
  const bareX = trainFrom + (room - bareEl * bare) / 2;
  const plateWish = (centre: number, w: number) => ({ centre, w: Math.max(PLATE.least, Math.min(PLATE.w, w)) });

  // ---- the foes ahead: how tall they stand, how high that lays the track, and each one's place on their line
  const kindsAt = (at: FoePlace["at"]): readonly string[] => placed.filter((f) => f.place.at === at).map((f) => f.kind);
  const beside = kindsAt("alongside");
  const ways = near ? NEAR.tall.filter((k) => k === 1 || !beside.some(isRider)).map((tall) => nearLine({ H, line: kindsAt("ahead"), throws: beside.map((k) => foeData(k)?.throws?.foe).find((k) => k !== undefined), beside, aboard: kindsAt("aboard").length > 0, bandTop, LO, HI, engine: { x: bareX, w: bareEl, h: bareEl / engineAspect }, tall, wide })) : [];
  const ahead = ways.find((x) => x.fits) ?? ways.at(-1) ?? null;
  const usual = groundOf(H);
  const night = placed.some((f) => inMoon(f.kind));
  const rail = night ? bandTop - RACK.up - PLATE.h - PLATE.rail : (ahead?.rail ?? usual.rail);
  // His plate's row is clear of the highest load.
  const moon = night ? moonOver(MOON.x * W, bar.h + MOON.top, rail - CAR_MOST * (bareEl / engineAspect) - PLATE.row - 2 * PLATE.gap, MOON.r * H) : null;
  const foes = placed.map((f) => ({ ...f, h: moon !== null && inMoon(f.kind) ? MOON.tall * moon.r : (f.place.at === "aboard" ? usual.foe : (ahead?.tall ?? usual.foe)) * stature(f.kind) }));
  const inLine = foes.filter((f) => f.place.at === "ahead");
  const alongside = foes.filter((f) => f.place.at === "alongside" && !inMoon(f.kind));
  /** Every foe on the ground this side of the track, left to right. */
  const ground = [...inLine, ...alongside];
  const groundW = ground.map((f) => f.h * wide(f.art));

  // ---- the train: its largest size, then every vehicle shrunk by one share until the row fits
  const El = Math.max(1, Math.min(most, room / units));
  const scale = El / most;
  const Eh = El / engineAspect;
  const Cl = CAR * El;
  const gap = COUPLING * El;
  const x0 = trainFrom + (room - El * units) / 2;
  const vehicle = (id: string, art: string, x: number, len: number): Spot => vehicleAt(id, art, x, len, rail, aspect);
  const engine = vehicle(FIG.engine, ART.engine, x0, El);
  let at = x0 + El + gap;
  const carSpots = lens.map((share, i) => {
    const n = i + 1;
    const spot = vehicle(FIG.car(n), held.has(n) ? ART.empty : deskArt(arts[i]!), at, share * El);
    at += share * El + gap;
    return { n, spot };
  });
  const caboose = vehicle(FIG.caboose, ART.caboose, at, Cl);
  const trainTop = Math.min(engine.box.y, caboose.box.y, ...carSpots.map((c) => c.spot.box.y));

  // ---- Daisy, whole on the footplate at the train's scale
  const heroH = Math.max(COW * Eh, HERO_LEAST * H);
  const heroFeet = { x: x0 + DECK.at * El, y: rail - Eh + DECK.floor * Eh };
  const heroBox = standing(heroFeet, heroH * wide(ART.hero), heroH);

  // ---- a car's chip: a small face of its card, as wide as a share of the car's length
  const chipW = Math.max(CHIP.least, Math.min(CHIP.most, Cl * CHIP.share));
  const chipH = Math.round(chipW * CHIP.ratio);
  /** The flatcars a foe stands on: their chips stand under the rail, beside the boarder's plate, not over its legs; and every carriage's does under the moon. */
  const boardedCars = night ? carSpots.map((c) => c.n) : [...new Set(foes.flatMap((f) => (f.place.at === "aboard" ? [f.place.flatcar] : [])))].sort((a, b) => a - b);

  // ---- the row under the rail: Daisy's plate, each foe aboard's, and each boarded car's chip
  const rowY = rail + PLATE.rail;
  const carCentre = (n: number): number => carSpots[n - 1]!.spot.feet.x;
  const rowFoes = foes.filter((f) => f.place.at === "aboard");
  // Foes alongside share the ground right of Daisy's plate. Where two or more want more of it than the engine's end
  // leaves them, her plate stands left, still under her, as far as HERO_HOLD past her feet.
  const to = HI;
  const alongW = alongside.map((f) => f.h * wide(f.art));
  const alongWant = alongW.reduce((n, w, i) => n + (i === 0 ? w : w * ALONG_SEEN), 0);
  // The room her plate and the engine take is read at the train's shortest and largest, every car bare, where they stand
  // furthest right: so nobody beside it shifts, nor loses his plate while he does, as cards couple on. Regression (played,
  // 2026-12-21): a Heeler's number went out just as the train began to run, the ground having moved 30 px under it.
  const crowded = !near && alongside.length >= 2 && to - (bareX + bareEl + PLATE_GAP) < alongWant;
  /** Daisy's plate for an engine `len` long from `x`. */
  const heroWishAt = (x: number, len: number): { readonly centre: number; readonly w: number } => {
    const hero = plateWish(x + len / 2, len * 0.8);
    const feet = x + DECK.at * len;
    if (ahead !== null) return { ...hero, centre: Math.max(hero.centre, ahead.heroFrom + hero.w / 2) };
    return crowded ? { ...hero, centre: Math.min(hero.centre, Math.max(LO + hero.w / 2, feet + HERO_HOLD - hero.w / 2)) } : hero;
  };
  const heroWish = heroWishAt(x0, El);
  const heroMost = heroWishAt(bareX, bareEl);
  // A boarder's plate and its car's chip share the car's length where they can, so the chip stands under its own car.
  // Regression (early slice, verifier r1 finding 7): the plate took the car's whole length, which pushed the chip of car
  // 1 out under the tender, beside Daisy's plate, where it read as hers.
  const boarderW = plateWish(0, Cl - chipW - PLATE_GAP).w;
  const row = spread(
    [
      heroWish,
      ...rowFoes.map((f) => {
        const p = f.place;
        // A boarder's plate beside its car's chip, the two together under the car.
        return { centre: carCentre(p.at === "aboard" ? p.flatcar : 1) + (chipW + PLATE_GAP) / 2, w: boarderW };
      }),
      ...boardedCars.map((n) => ({ centre: carCentre(n) - (night ? 0 : (boarderW + PLATE_GAP) / 2), w: chipW })),
    ],
    LO,
    HI,
    PLATE_GAP,
  );
  const heroPlate: Rect = { x: row[0]!.x, y: rowY, w: row[0]!.w, h: PLATE.h };
  const rowPlate = new Map(rowFoes.map((f, i) => [f.uid, { x: row[i + 1]!.x, y: rowY, w: row[i + 1]!.w, h: PLATE.h } satisfies Rect]));
  // Under the moon the last ones stand over their roofs, in open sky, where the lever's rim comes up into this row.
  // Regression (lever.test, 2026-12-24): at 1024 by 768 it lay over the cards of carriages 9 and 10.
  const rowChip = new Map(boardedCars.flatMap((n, i) => {
    const r = row[1 + rowFoes.length + i]!, w = Math.min(r.w, chipW);
    const chip = { x: r.x + (r.w - w) / 2, y: rowY, w, h: Math.round(w * CHIP.ratio) } satisfies Rect;
    return meets(chipBox(chip), leverRim(leverPlace(box.size))) ? [] : [[n, chip] as const];
  }));

  // ---- foes alongside: side by side over the open ground's right part, each plate under its feet. The figures spread
  // over the ground so each shows ALONG_SEEN of itself clear of the one before, the ground reaching left of ALONG_FROM
  // where it must, never past Daisy's plate; one foe stands over the middle of its plate's place.
  const heroRight = Math.max(heroPlate.x + heroPlate.w, heroMost.centre + heroMost.w / 2);
  const under = ahead === null && alongside.length === 1 && hasTrain(alongside[0]!.kind);
  const from = under ? LO : ahead !== null ? Math.min(ahead.to + NEAR.gap, to - alongWant) : alongside.length < 2 ? ALONG_FROM * W : Math.min(ALONG_FROM * W, Math.max(heroRight + PLATE_GAP, to - alongWant));
  const nAlong = Math.max(1, alongside.length);
  // The lever's rim stands up over the band at the ground's right end: a plate ends left of it, and a figure stands no
  // further right than keeps it over its plate.
  const plateTo = Math.min(to, leverRim(leverPlace(box.size)).x - PLATE_GAP);
  const alongPlateW = Math.min(PLATE.w, (plateTo - from - PLATE_GAP * (nAlong - 1)) / nAlong);
  /**
   * Each foe alongside's middle: its figure's, from the ground's left to its right, the steps between them equal; where
   * the figures are too wide for that to keep a plate's step between them, one plate's step apart in the ground's middle.
   * Past foes ahead, always right of the last of them.
   */
  const alongCentres: number[] = (() => {
    if (under) {
      const { kind, art } = alongside[0]!;
      const middle = byTrain(kind, alongW[0]!, LO, engine.box, carSpots.map((c) => c.spot.box), input.beside ?? 1);
      return [runsBeside(kind) ? middle + (reachOf(art, "left").left - 0.5) * alongW[0]! : middle];
    }
    const clear = ahead === null ? LO : ahead.centres.at(-1)! + NEAR.step;
    if (alongside.length < 2) return [Math.max(clear, from + (to - from) / 2)];
    // Over its plate's middle, where it is the narrower.
    const first = Math.max(clear, from + Math.max(alongW[0]!, alongPlateW) / 2);
    const lastW = alongW.at(-1)!;
    const last = Math.min(to - lastW / 2, plateTo - alongPlateW / 2 + Math.max(0, (lastW - alongPlateW) / 2) + PLATE_LEAN);
    const step = (last - first) / (alongside.length - 1);
    const plateStep = alongPlateW + PLATE_GAP;
    if (step >= plateStep) return alongW.map((_, i) => first + step * i);
    if (ahead !== null) return alongW.map((_, i) => first + Math.max(NEAR.step, step) * i);
    const left = from + (plateTo - from - (nAlong * alongPlateW + (nAlong - 1) * PLATE_GAP)) / 2 + alongPlateW / 2;
    return alongW.map((_, i) => left + plateStep * i);
  })();
  const centres = [...(ahead?.centres ?? []), ...alongCentres.slice(0, alongside.length)];
  // Each plate under its foe's middle, held inside the ground and clear of the next: one on the line ahead no wider than
  // its foe or than its row needs, nor than the step to the next leaves, nor than its share of the ground before those alongside.
  const step = Math.min(...inLine.map((_, i) => (i === 0 ? Infinity : centres[i]! - centres[i - 1]! - PLATE_GAP)), alongside.length === 0 ? Infinity : Math.max(PLATE.least, (from - LO) / inLine.length - PLATE_GAP));
  const groundPlates = spread(centres.map((c, i) => ({ centre: c, w: i < inLine.length ? Math.min(PLATE.w, step, Math.max(PLATE.whole, groundW[i]!)) : alongPlateW })), ahead === null ? from : LO, plateTo, PLATE_GAP);

  // ---- every foe's spot, its plate and the point its intent stands on (the intent's bottom middle)
  const intentAt = (x: number, bottom: number): Rect => ({ x: x - INTENT.w / 2, y: bottom - INTENT.h, w: INTENT.w, h: INTENT.h });
  /** A middle `x` for a thing `w` wide, moved in as little as keeps it inside the box's edges. */
  const inside = (x: number, w: number): number => Math.max(LO + w / 2, Math.min(HI - w / 2, x));
  /** Where the `i`th foe on the ground stands, and the room its picture takes there. */
  const groundAt = (i: number): { readonly feet: Point; readonly box: Rect } => {
    const f = ground[i]!;
    const w = groundW[i]!;
    const y = feetAlongside(rail, bandTop, f.h);
    // By its feet, which are seldom under its picture's middle. Regression (2026-12-23): held inside the window by half its
    // width, the second Coyote lost the end of its tail to the window's side.
    const reach = i < inLine.length ? lineReach(f.art, i) : reachOf(f.art, "left");
    const x = Math.max(i < inLine.length ? -Infinity : LO + reach.left * w, Math.min(HI - reach.right * w, centres[i]!));
    return { feet: { x, y }, box: { x: x - reach.left * w, y: y - f.h, w, h: f.h } };
  };
  const rowPlates = [heroPlate, ...rowPlate.values(), ...[...rowChip.values()].map(chipBox)];
  const foeSpots: FoeSpot[] = foes.map((f) => {
    const p = f.place;
    if (moon !== null && inMoon(f.kind)) {
      const w = f.h * wide(f.art);
      const feet = { x: moon.x, y: moon.y + MOON.feet * moon.r };
      const reach = reachOf(f.art, "left");
      return { id: FIG.foe(f.uid), art: f.art, feet, height: f.h, box: { x: feet.x - reach.left * w, y: feet.y - f.h, w, h: f.h }, uid: f.uid, place: p, plate: { x: feet.x - PLATE.w / 2, y: feet.y + PLATE.gap, w: PLATE.w, h: PLATE.h }, intent: { x: feet.x, y: Math.max(bar.h + 4 + INTENT.h, feet.y - f.h - INTENT.gap) } };
    }
    if (p.at === "aboard") {
      // On its car's load, over the car's middle, held whole inside the box.
      const car = carSpots[p.flatcar - 1]!.spot;
      const w = f.h * wide(f.art);
      const feet = { x: inside(car.feet.x, w), y: standsOn(car, f.h, bar.h, rail) };
      // Its intent over its head; where the bar leaves no room there, beside it in the open sky, behind him, or before him
      // at the box's end. Regression (a player's run, 2026-12-22): it was held under the bar, over his hat and face.
      const over = feet.y - f.h - INTENT.gap;
      const fits = over - INTENT.h >= bar.h + 4;
      const behind = feet.x + w / 2 + INTENT.w / 2 - INTENT_IN;
      const x = fits ? feet.x : behind + INTENT.w / 2 <= HI ? behind : feet.x - w / 2 - INTENT.w / 2 + INTENT_IN;
      return { id: FIG.foe(f.uid), art: f.art, feet, height: f.h, box: standing(feet, w, f.h), uid: f.uid, place: p, plate: rowPlate.get(f.uid)!, intent: { x: inside(x, INTENT.w), y: fits ? over : bar.h + 10 + INTENT.h } };
    }
    const i = ground.indexOf(f);
    const plate = groundPlates[i]!;
    const w = groundW[i]!;
    // Over its plate, held whole inside the box (a wide one stands a little in from its plate's middle).
    const { feet, box: drawn } = groundAt(i);
    const plateY = Math.min(feet.y + PLATE.gap, bandTop - RACK.up - PLATE.h);
    // The Devil, alone and too tall for a plate under him, has it on the ground before his horse, so its legs are seen to
    // gallop (played, 2026-12-21: his plate and his intent stood over three of its four hooves).
    const before = ground.length === 1 && isRider(f.kind) && plateY < feet.y ? feet.x - (0.5 - RIDER_CLEAR) * w - PLATE_GAP - plate.w : null;
    const plateRect: Rect = { x: before === null || before < LO ? plate.x : before, y: plateY, w: plate.w, h: PLATE.h };
    let x = inside(runsBeside(f.kind) ? feet.x + SITS_BACK * w : feet.x, INTENT.w);
    // Its intent over its head, and never over the train: clear of the rail by INTENT.rail; under the row of plates
    // where one there would stand over it. Regression (early slice, verifier r4 finding 4): at 1024 by 768 a Heeler's
    // intent stood over flatcar 2's car.
    let bottom = Math.max(feet.y - f.h - INTENT.gap, rail + INTENT.rail + INTENT.h);
    // A plate of the row stands there (a foe's aboard, over this one's head): beside that plate while it is still over
    // this foe, else beside its head, clear of the next foe's. Regression (a player's look, 2026-12-22): with one Rustler
    // aboard, the other wore his intent across his legs.
    if (rowPlates.some((r) => meets(r, intentAt(x, bottom)))) {
      const under = rowY + PLATE.h + INTENT.gap / 2 + INTENT.h;
      const others = ground.flatMap((o, k) => (o === f ? [] : [groundAt(k).box]));
      const free = (at: Rect): boolean => at.x >= LO && at.x + at.w <= HI && ![...rowPlates, ...others].some((r) => meets(r, at));
      const over = rowPlates.flatMap((r) => [r.x + r.w + INTENT.gap + INTENT.w / 2, r.x - INTENT.gap - INTENT.w / 2]).filter((to) => Math.abs(to - feet.x) <= w / 2 && free(intentAt(to, bottom)));
      const byHead = [feet.x - w / 2 - INTENT.w / 2 + INTENT_IN, feet.x + w / 2 + INTENT.w / 2 - INTENT_IN].filter((to) => free(intentAt(to, under)));
      const to = over.length > 0 ? over.reduce((a, b) => (Math.abs(b - feet.x) < Math.abs(a - feet.x) ? b : a)) : byHead[0];
      if (to !== undefined) return { id: FIG.foe(f.uid), art: f.art, feet, height: f.h, box: drawn, uid: f.uid, place: p, plate: plateRect, intent: { x: to, y: over.length > 0 ? bottom : under } };
      bottom = under;
    }
    // Where the window leaves no room over its head (a box under 900 high, the foe at one height), on its plate's right
    // end, over its feet, never on its face. Regression (T7 r2 looker-screen 3): every foe alongside wore its intent
    // across its face or chest.
    if (bottom > feet.y - f.h - INTENT.gap + 0.5) {
      bottom = plateRect.y - INTENT.gap / 3;
      x = inside(plateRect.x + plateRect.w - INTENT.w / 2, INTENT.w);
    }
    return { id: FIG.foe(f.uid), art: f.art, feet, height: f.h, box: drawn, uid: f.uid, place: p, plate: plateRect, intent: { x, y: bottom } };
  });

  // ---- the cars' chips: each over its own car, lifted clear of any intent it would stand on, under the bar; a car a
  // foe stands on has its chip under the rail
  const intents = foeSpots.map((f) => intentAt(f.intent.x, f.intent.y));
  const laden = new Set(input.laden ?? []);
  const cars: CarSpot[] = carSpots.map(({ n, spot }) => {
    const under = rowChip.get(n);
    // Over its car, or over the crate a card with no car of its own stands on its deck. Regression (T7 r2 looker-screen
    // 2): a Cinder's crate rose into its chip's place, two copies of its picture a few pixels apart.
    const loadTop = laden.has(n) ? Math.min(spot.box.y, crateRect(spot.box).y) : spot.box.y;
    // On a bare flatcar, short, no wider than leaves its number and the next one's clear.
    const w = Math.min(chipW, spot.box.w + gap - NUMBER.over - 2);
    const h = w === chipW ? chipH : Math.round(w * CHIP.ratio);
    let chip: Rect = under ?? { x: spot.feet.x - w / 2, y: loadTop - CHIP.gap - h, w, h };
    if (under === undefined) {
      const over = intents.filter((r) => meets(r, chipBox(chip)));
      // Over what the foe on the next car means to do, or under it where the sky ends there.
      const up = Math.min(...over.map((r) => r.y)) - CHIP.gap - NUMBER.over - h;
      if (over.length > 0) chip = { ...chip, y: up >= bar.h + 2 ? up : Math.max(...over.map((r) => r.y + r.h)) + CHIP.gap };
      chip = { ...chip, y: Math.max(chip.y, bar.h + 2) };
    }
    // A car a foe stands on takes a lay on its own body, so the foe over it takes a play on its whole figure (early
    // slice, verifier r2 finding 3: the column from the train's top laid a card pressed on a boarder's legs).
    const top = under === undefined ? trainTop : spot.box.y;
    return { ...spot, flatcar: n, drop: { x: spot.box.x - gap / 2, y: top, w: spot.box.w + gap, h: rail + DROP_UNDER - top }, chip };
  });
  const hand: Rect = { x: HAND_X, y: bandTop - RACK.up, w: W - HAND_X - endColumn(box.size), h: HAND_LAY.h };
  const heatAt: Point = { x: x0 + 0.3 * El, y: rail - 0.55 * Eh };
  // The Drag over the caboose's roof, as a car's chip stands over its car. Regression (T7 r1 p1, looker-screen 5): on
  // its side, at ten flatcars, the count covered most of the caboose.
  const dragAt: Point = { x: caboose.feet.x, y: Math.max(bar.h + 2 + COUNT.h / 2, caboose.box.y - (input.roof ?? 0) * Eh - CHIP.gap - COUNT.h / 2) };
  // A foe felled this fight keeps its place, and nothing of it is drawn (shape.tsx `Fallen`).
  const gone = new Set(foes.flatMap((f) => (f.gone === true ? [f.uid] : [])));
  return {
    bar,
    stage: { x: 0, y: 0, w: W, h: H },
    bandTop,
    rail,
    scale,
    engine,
    cars,
    caboose,
    hero: { id: FIG.hero, art: ART.hero, feet: heroFeet, height: heroH, box: heroBox, plate: heroPlate },
    foes: gone.size === 0 ? foeSpots : foeSpots.filter((f) => !gone.has(f.uid)),
    ...(moon === null ? {} : { moon }),
    heat: { x: heatAt.x - COUNT.w / 2, y: heatAt.y - COUNT.h / 2, w: COUNT.w, h: COUNT.h },
    drag: { x: Math.min(HI - COUNT.w, dragAt.x - COUNT.w / 2), y: dragAt.y - COUNT.h / 2, w: COUNT.w, h: COUNT.h },
    hand,
    counters: { x: 0, y: bandTop, w: HAND_X, h: BAND },
    endColumn: { x: W - endColumn(box.size), y: bandTop, w: endColumn(box.size), h: BAND },
  };
};

/** The room the line said as a fight opens takes: its least and most width, its gap to everything round it. */
export const CAPTION = { least: 300, most: 560, high: 64, gap: 12 } as const;

/** Everything a fight stands on its ground and in its sky, each with the room it takes: what a thing laid over them keeps clear of. */
export function groundTaken(l: TrainLayout): readonly Rect[] {
  return [
    l.hero.plate,
    l.hero.box,
    l.heat,
    l.drag,
    l.engine.box,
    l.caboose.box,
    leverRim(leverPlace(l.stage)),
    ...l.foes.flatMap((f) => [f.plate, f.box, intentRect(f.intent)]),
    ...l.cars.flatMap((c) => [chipBox(c.chip), c.box]),
  ];
}

/** Where a thing of this size stands clear of all of `taken` by `gap`, between the run bar and the hand's band: the place nearest `near` (its top left), or none. */
export function clearPlace(l: TrainLayout, taken: readonly Rect[], size: { readonly w: number; readonly h: number }, near: Point, gap: number): Rect | null {
  const { w, h } = size;
  const top = l.bar.y + l.bar.h + 2;
  const xs = [near.x, EDGE, l.stage.w - EDGE - w, ...taken.flatMap((t) => [t.x - gap - w, rightOf(t) + gap])].filter((x) => x >= EDGE && x + w <= l.stage.w - EDGE);
  const ys = [near.y, top, l.bandTop - gap - h, ...taken.flatMap((t) => [t.y - gap - h, bottomOf(t) + gap])].filter((y) => y >= top && y + h <= l.bandTop - gap);
  const far = (r: Rect): number => Math.abs(r.x - near.x) + Math.abs(r.y - near.y);
  const all = xs.flatMap((x) => ys.map((y): Rect => ({ x, y, w, h }))).sort((a, b) => far(a) - far(b));
  return all.find((r) => !taken.some((t) => t.x < r.x + w + gap && r.x < rightOf(t) + gap && t.y < r.y + h + gap && r.y < bottomOf(t) + gap)) ?? null;
}

/**
 * Where the line said as a fight opens stands (said.ts): in the open ground under the row of plates and over the hand's
 * band, or where that has no room, in the sky between the run bar and the train; in the leftmost stretch clear of every
 * plate, intent, car's chip, count and figure that reaches into it, no wider than CAPTION.most. None where neither has
 * a stretch CAPTION.least wide. The line stands clear of what the fight shows (screen.dress, L61-dress: a caption that
 * covers an intent, a status, a plate, a card or a control fails the gate).
 */
export function captionRoom(l: TrainLayout, more: readonly Rect[] = []): Rect | null {
  const taken = [...more, ...groundTaken(l)];
  const ground = Math.max(l.rail + PLATE.rail + PLATE.h, ...l.foes.filter((f) => f.place.at === "aboard").map((f) => bottomOf(f.plate))) + CAPTION.gap;
  const sky = l.bar.y + l.bar.h + CAPTION.gap;
  const skyEnd = Math.min(l.engine.box.y, l.caboose.box.y, ...l.cars.map((c) => Math.min(c.box.y, c.chip.y))) - CAPTION.gap;
  return freeStretch(taken, ground, l.bandTop - CAPTION.gap, l.stage.w) ?? freeStretch(taken, sky, skyEnd, l.stage.w);
}

/** The leftmost stretch of a row from `top` to `bottom` clear of every rect that reaches into it, or none. */
function freeStretch(taken: readonly Rect[], top: number, bottom: number, W: number): Rect | null {
  if (bottom - top < CAPTION.high) return null;
  const spans = taken
    .filter((r) => r.y < bottom + CAPTION.gap && bottomOf(r) > top - CAPTION.gap)
    .map((r) => [r.x - CAPTION.gap, rightOf(r) + CAPTION.gap] as const)
    .sort((a, b) => a[0] - b[0]);
  let x = EDGE;
  for (const [from, to] of spans) {
    if (from - x >= CAPTION.least) break;
    x = Math.max(x, to);
  }
  const end = Math.min(W - EDGE, ...spans.filter(([from]) => from >= x).map(([from]) => from));
  const w = Math.min(CAPTION.most, end - x);
  return w < CAPTION.least ? null : { x, y: top, w, h: bottom - top };
}

/** An intent's room over its point (the bottom middle of its chips): what the layout keeps clear of the chips. */
export function intentRect(at: Point): Rect {
  return { x: at.x - INTENT.w / 2, y: at.y - INTENT.h, w: INTENT.w, h: INTENT.h };
}

// ---- the lever ---------------------------------------------------------------------------------------------------------

/**
 * Where the lever stands: its hub, and the design px one unit of its drawing takes (lever.tsx draws it in units round the
 * hub, its arm lying to the left).
 */
export type LeverPlace = { readonly hub: Point; readonly k: number };

/** How far the lever's casting reaches from its hub, in its units, and where its rim steps up over the band (left of the hub); `press`: how far from the hub a press on a notch over End turn's reaches; `shoulder`: how high over the hub End turn's notch ends. */
export const LEVER = { left: 201, top: 215, press: 218, right: 26, foot: 24, step: 116, shoulder: 128 } as const;

/** The lever on a desk: in the box's bottom right corner, its rim over the band's edge at the right end alone. */
export function leverPlace(size: { readonly w: number; readonly h: number }): LeverPlace {
  const side = size.w < 1200 ? 0 : 12;
  return { k: 1, hub: { x: size.w - side - LEVER.right, y: size.h - 8 - LEVER.foot } };
}

/**
 * The band's right column, the lever's. Regression (T7 r1, the gate's screen.clipping): at 236 the hand's five faces stood
 * 124 px wide at 1024 by 768, and Cowcatcher's name ran 1.08 px past its box; at 227 they stand 126, a width the face table
 * measures (art/faces.ts `WIDTHS`).
 */
const endColumn = (size: { readonly w: number; readonly h: number }): number => Math.ceil(size.w - leverRect(leverPlace(size)).x);

/** UNDO's size on a desk: its word, 33 px wide, with 4 clear on either side of it inside the plate's edge. */
export const UNDO = { w: 46, h: 40, edge: 2.5 } as const;
/** Where UNDO's corner stands on a desk: over the lever's shoulder, in the corner its rim leaves. */
export const undoPlace = (p: LeverPlace): Point => ({ x: p.hub.x - LEVER.left * p.k, y: p.hub.y - 178 * p.k });

/** What the lever fills with every notch's press room, for what must keep clear of it on a phone. */
export const leverPress = (p: LeverPlace): Rect => ({ x: p.hub.x - LEVER.left * p.k, y: p.hub.y - LEVER.press * p.k, w: (LEVER.left + LEVER.right) * p.k, h: (LEVER.press + LEVER.foot) * p.k });

/**
 * The lever's press room as it curves: rows of it from its top down, each as wide as the lever is at that row's foot, so
 * a plate or an intent may stand in the corner over its shoulder. lever.tsx `hitOf` is the shape: End turn's notch reaches
 * `left` from the hub up to `shoulder` over it, the other two `press`.
 */
export function leverRows(p: LeverPlace): readonly Rect[] {
  const rows = 6;
  const from = (up: number): number => (up >= LEVER.shoulder ? Math.sqrt(LEVER.press ** 2 - up ** 2) : LEVER.left);
  const rect = (top: number, foot: number): Rect => ({ x: p.hub.x - from(foot) * p.k, y: p.hub.y - top * p.k, w: (from(foot) + LEVER.right) * p.k, h: (top - foot) * p.k });
  const high = (LEVER.press - LEVER.shoulder) / rows;
  return [...Array.from({ length: rows }, (_, i) => rect(LEVER.press - i * high, LEVER.press - (i + 1) * high)), rect(LEVER.shoulder, -LEVER.foot)];
}

/** The part of the lever that stands over the band's edge: its rim, from where it steps up to its right end. */
const leverRim = (p: LeverPlace): Rect => ({ x: p.hub.x - LEVER.step * p.k, y: p.hub.y - LEVER.top * p.k, w: (LEVER.step + LEVER.right) * p.k, h: LEVER.top * p.k });

/** The box the lever's casting fills. */
export const leverRect = (p: LeverPlace): Rect => ({ x: p.hub.x - LEVER.left * p.k, y: p.hub.y - LEVER.top * p.k, w: (LEVER.left + LEVER.right) * p.k, h: (LEVER.top + LEVER.foot) * p.k });

/** Whether two rects overlap. */
export const meets = (a: Rect, b: Rect): boolean => a.x < rightOf(b) && b.x < rightOf(a) && a.y < bottomOf(b) && b.y < bottomOf(a);

/** The first of some places whole inside a box and clear of every rect drawn there, or null. */
export function firstClear<T extends { readonly rect: Rect }>(places: readonly T[], taken: readonly Rect[], size: { readonly w: number; readonly h: number }): T | null {
  return places.find(({ rect: r }) => r.x >= EDGE && r.y >= BAR_H + 2 && rightOf(r) <= size.w - EDGE && bottomOf(r) <= size.h && !taken.some((t) => meets(r, t))) ?? null;
}
