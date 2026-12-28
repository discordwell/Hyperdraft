// What the views and the stage read off the model: the fight's figures by id ("player", "e<uid>": one id for each place,
// the same all fight, as a stage of the game's own reads them; game.ts `Theatre`), where each stands in the design box,
// its plate (health, Block, statuses) and its intent as chips, and a card's face. One layout for the stage and the
// table, so a plate always stands under its figure.

import type { CardFaceView, EnemyView, EncounterView, IntentView, Observation, PartView, Statuses, View } from "../../../packages/core/src/index.ts";
import { cardLabel, opsIn } from "../../../packages/core/src/index.ts";
import type { CardFace, DesignBox, FigureId, Intent, IntentChip, PlateModel, Point, Rect, StatusChip, Weight } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { hitsYou, meantOf } from "../../../packages/wiki/src/meant.ts";
import type { Meant } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import type { Count } from "./engine.tsx";
import { glyphs, wordGlyph } from "./glyphs.tsx";
import { CUT_OUT } from "./signs/signs.ts";
import type { EndCost } from "../mechanics/ends.ts";
import type { Dragging } from "../mechanics/beasts.ts";
import { FALL, OVER, PAST, beastsIn } from "../mechanics/beasts.ts";
import type { LaterBlow, NextBlow, Resting } from "../mechanics/beasts/own.ts";
import { counted, pastSays } from "../mechanics/beasts/own.ts";
import { OPEN } from "../mechanics/beasts/loy.ts";
import { viewOf } from "../mechanics/moult.ts";
import { cutOnHer, elsewhere } from "../mechanics/waits.ts";
import type { ThingView } from "../mechanics/things.ts";
import { figuresOf } from "./hand/figures.ts";
import { comersOf } from "./stage/comers.ts";
import type { Measure } from "./hand/lay.ts";
import { artOf, glyphOf, spokenText, termsNow } from "./pack.tsx";
import { tallOf } from "./stage/outline.ts";
import { HpNumbers } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { Ahead } from "./stage/NextShell.tsx";
import { Kept, NextShell } from "./stage/NextShell.tsx";
import { grown, inPit, pitOf } from "./stage/told.ts";
import type { Hers } from "./stage/reach.ts";
import { backBy, castsAt, fromAbove, loomsBy, reachOf, risesOf, signOf } from "./stage/reach.ts";
import { sidesOf } from "./book/on.ts";
import { frameOf } from "./pages/frame.ts";
import type { Letters, Sign } from "./plates.ts";
import { DESK, GAP, PHONE, PLATE_LEAST, linesAt, signsIn } from "./plates.ts";
import { phoneLayout, rowOf } from "./stage/phone.tsx";
import { SUIT, inSuit, lordAt, lordOf, onKnees } from "./stage/suit.ts";
import { waitingOn, waitingOnFoe } from "./stage/waits.ts";

export const HERO: FigureId = "player";
export const enemyId = (uid: number): FigureId => `e${uid}`;

/** The figures' feet, height and the plates' places, in the design box. */
export type Placed = { readonly id: FigureId; readonly feet: Point; readonly height: number; readonly plate: Rect; readonly intent: Point; /** How far it reaches before its feet and behind them. */ readonly before: number; readonly behind: number; /** Of one inside another (stage/suit.ts): his face, that his sign and health stand off from. */ readonly face?: Point };

export type Layout = {
  readonly bar: Rect;
  /** Where the page's parts stand: the frame's window, or the whole page under the bar. */
  readonly window: Rect;
  readonly stage: Rect;
  /** Where the hand's band starts. */
  readonly bandTop: number;
  readonly hand: Rect;
  /** Everywhere a card may be let go over the table: from the bar down to the hand's band, the plates among it. */
  readonly ground: Rect;
  readonly figures: readonly Placed[];
  /** The floor of the picture, from the top of the page: under her feet, wherever she stands over it. */
  readonly floor: number;
  /** Her Shell, her limbs and the moult's control: behind her, away from the foes. */
  readonly shell: Rect;
  /** The three places for jars, one over the other: at the hand's left. */
  readonly rack: Rect;
  /** Her energy and her piles, in the corner under it. */
  readonly counters: Rect;
  /** The ground that is hers: up to where the first foe begins, whatever of hers is about (stage/reach.ts). */
  readonly hers: Hers;
  /** Over the collar of the shell she shed, where it lies and where it stands before her. */
  readonly cast: { readonly lies: Rect; readonly stands: Rect };
  /** The plain ground of the picture under the figures, where what is on each is written: from and to, and from how far down. */
  readonly feet: { readonly from: number; readonly to: number; readonly y: number };
  /** How what is on each stands there, once it is known (`withSigns`). */
  readonly written?: ReadonlyMap<FigureId, Written>;
};

/** How what is on one stands at its feet: how large its signs are and how far apart, and whether its name is there (`under`: before its signs). `rows`: on a place of its own, how many rows they take there. */
export type Written = { readonly sign: number; readonly apart: number; readonly named: boolean; readonly under?: boolean; readonly rows?: number };

/** Where the band's piles end and the jars begin, how wide a jar is, and where the hand begins after them. */
const RACK_X = 110;
const RACK_W = 132;
export const HAND_X = RACK_X + RACK_W + 10;
/** The band's right column (UNDO and END TURN, fight.tsx), from the right edge. */
export const END_COLUMN = 246;

/** How high the hand is: its eleven lines, and a little under them. */
export const HAND_H = 254;
/** The hand's band, and what stands at its foot beside the cards (the counters, the jars, END TURN). */
const BAND_H = HAND_H + 14;

/** How long a health's line lies where there is room, and that of one that stands there alone, with its name. */
const PLATE_W = 230, PLATE_ALONE = 440;
/** One that has two things on it. */
const PLATE_TWO = 200;
/** The painted border at the leaf's right edge, and a hair of ground before it. */
const EDGE = 48;
/** What of the leaf is left beside the frame; and with the frame and a hair of ground, before what is written in it. */
const RIM = 20, INSIDE = RIM + 36;
/** How far figures in a row may stand before one another before all of them are made smaller, shares of their width. */
const LAPS = [0.95, 0.82] as const;
/** How far a row may step nearer to her for its bars. */
const STEPS_OVER = 64;
/** In a row too long for the page, the least one that stands upright is drawn at. */
const MAN_KEEPS = 0.84;
/** Her height, a share of the page's: the measure every beast is sized against (stage/pictures.ts `TALL`). */
const HERO_TALL = 0.455;
/**
 * How the leaf under the figures is shared out: what is on each stands at its feet, on the plain ground at the miniature's foot
 * (book/on.ts `LEAF.under`), and under the frame lie her Shell, the hand and the jars.
 */
const UNDER = { ground: 86, plate: 3, page: 90, top: 80, intent: 74 };

/** The run bar's height on a page with no dress. */
export const BAR_H = 36;

/** Who stands in the fight as the page shows it: until the replay has folded the fight's start in, nobody; and whoever has come in to strike since the turn ended. */
export function standing(enc: EncounterView, v: View["encounter"] | null): readonly EnemyView[] {
  return [...enc.enemies, ...comersOf(enc)].filter((e) => v !== null && v.enemies.some((x) => x.uid === e.uid));
}

type Foe = { readonly uid: number; readonly enemy: string };
/** Who was there as the fight began, in their order. */
export const began = (caseId: string): readonly Foe[] => ((game.content.cases as Readonly<Record<string, { readonly enemies: readonly { readonly enemy: string }[] } | undefined>>)[caseId]?.enemies ?? []).map((e, i) => ({ uid: i + 1, enemy: e.enemy }));
/**
 * The fight's layout for a box and the foes standing now, left to right. `framed`: the window the page stands in and
 * the bar's height over it, for a game with a frame (dress.tsx); without one, the leaf in its binding (pages/frame.ts). The stage
 * is all of the window: the hand lies on its ground.
 */
export function layoutOf(box: DesignBox, enc: EncounterView, foes: readonly EnemyView[], framed: { readonly window: Rect; readonly bar: number } | null = null): Layout {
  if (box.form === "phone") return phoneLayout(box, foes, began(enc.case.id as string));
  const { w: W } = box.size;
  const page = frameOf(box), bar: Rect = { x: 0, y: 0, w: W, h: framed?.bar ?? page.head };
  const win: Rect = framed?.window ?? page.leaf;
  const { w } = win;
  const bandTop = win.y + win.h - BAND_H;
  const ground = bandTop - UNDER.ground;
  const she = Math.round(win.h * HERO_TALL);
  const place = (id: FigureId, x: number, height: number, plateW: number, deep = 0, wide: readonly [number, number] = [plateW / 2, plateW / 2], slot: readonly [from: number, to: number] = [0, W], rises = 1, sign = 0): Placed => ({
    before: wide[0],
    behind: wide[1],
    id,
    feet: { x: Math.round(x), y: ground + deep },
    height: Math.round(height),
    // Under the feet, and never out of its own slot: one that reaches far to the front has its feet at the slot's far end.
    plate: { x: Math.round(Math.max(slot[0], Math.min(slot[1] - plateW, x - plateW / 2))), y: ground + UNDER.plate, w: Math.round(plateW), h: 55 },
    intent: { x: Math.round(x - sign * height), y: Math.max(win.y + UNDER.intent, ground + deep - height * rises - 12) },
  });
  const steps = pitOf(foes), slope = steps === null ? null : inPit(steps, false);
  // What is in the shell she shed stands over its empty collar, where one sees whose number it is.
  const collar = ground - (slope?.up ?? 0) * she - she * 0.921 * grown((viewOf(enc)?.moults ?? 1) - 1), above = (x: number): Rect => ({ x: Math.round(x - 58), y: Math.max(win.y + 34, Math.round(collar - 46)), w: 116, h: 34 });
  const from = win.x + w * 0.41, room = win.x + w - EDGE - from;
  // Everyone the fight began with has a place, and keeps it; more come in between, and the fallen give theirs up only for want of room.
  const alive = foes.map((e): Foe => ({ uid: e.uid as unknown as number, enemy: e.enemy as string }));
  // One that has become another since is as large as what it is now.
  const all = rowOf(began(enc.case.id as string), alive);
  const least = (row: readonly Foe[]) => row.length * (PLATE_LEAST + GAP);
  const outside = all.filter((e) => !inSuit(e.enemy, all)), row = least(outside) <= room ? outside : alive.filter((e) => !inSuit(e.enemy, all));
  const top = ground - win.y - UNDER.top;
  // Every second one stands a step back, and so a little higher on the page.
  const deep = (i: number): number => (row.length > 1 && i % 2 === 1 ? 14 : 0);
  const sized = row.map((e, i) => {
    const height = fromAbove(e.enemy) ? (ground - win.y) * 1.02 : Math.min(ground - win.y - 8, loomsBy(e.enemy) * Math.min((top - deep(i)) / risesOf(e.enemy), she * tallOf(e.enemy))), [before, behind] = reachOf(e.enemy).map((n) => n * height) as [number, number];
    return { ...e, height, before, wide: before + behind };
  });
  // All of each is in the page, side by side: where there are more of them a little before one another, and then smaller.
  const between = GAP * (row.length - 1), across = sized.reduce((n, e) => n + e.wide, 0), ends = row.length > 1 ? sized[0]!.wide + sized.at(-1)!.wide : 0;
  const lap = row.length > 1 ? Math.max(LAPS[1], Math.min(LAPS[0], (room - between - ends * 0.1) / Math.max(1, across))) : 1;
  const k0 = Math.min(1, (room - between) / Math.max(1, across * lap + (ends * (1 - lap)) / 2));
  // A man among vermin gives up less of his height than they do of their length.
  const whole = sized.reduce((n, e) => n + (fromAbove(e.enemy) ? e.wide : 0), 0), widths = across - whole, k = widths > 0 ? Math.min(1, Math.max(0.3, (k0 * across - whole) / widths)) : 1;
  const men = sized.map((e) => !fromAbove(e.enemy) && e.wide < e.height * 1.3), theirs = sized.reduce((n, e, i) => n + (men[i] === true ? e.wide : 0), 0), kept = Math.max(k, Math.min(1, MAN_KEEPS));
  const low = Math.max(k * 0.72, widths > theirs ? (k * widths - kept * theirs) / (widths - theirs) : k), high = theirs > 0 ? Math.min(1, (k * widths - low * (widths - theirs)) / theirs) : k;
  const ks = men.map((man, i) => (fromAbove(sized[i]!.enemy) ? 1 : widths > theirs && theirs > 0 ? (man ? high : low) : k));
  // A thin one has a plate's width all the same, and room for two words where there is any.
  const leastOf = sized.map((e, i) => Math.max(PLATE_LEAST, e.wide * lap * ks[i]!)), short = leastOf.reduce((n, s) => n + Math.max(0, PLATE_TWO + GAP - s), 0);
  // The first and the last stand out of their slots at the row's ends.
  const over = (i: number, slot: number): number => (row.length > 1 ? Math.max(0, (sized.at(i)!.wide * ks.at(i)! - slot) / 2) : 0), head = over(0, leastOf[0] ?? 0), tail = over(-1, leastOf.at(-1) ?? 0), free = room - between - head - tail;
  const share = short === 0 ? 0 : Math.min(1, Math.max(0, free - leastOf.reduce((n, s) => n + s, 0)) / short);
  const slots = leastOf.map((s) => s + share * Math.max(0, PLATE_TWO + GAP - s));
  let x = from + head + Math.max(0, free - slots.reduce((n, s) => n + s, 0)) * (row.length === 1 ? 0.55 : 0.6);
  const placed = new Map<number, Placed>();
  sized.forEach((e, i) => {
    const slot = slots[i]!, k = ks[i]!, feet = x + (slot - e.wide * k) / 2 + e.before * k;
    placed.set(e.uid, place(enemyId(e.uid), feet, e.height * k, Math.min(row.length === 1 ? PLATE_ALONE : PLATE_W, Math.max(PLATE_LEAST, slot - GAP)), -deep(i), [e.before * k, (e.wide - e.before) * k], [x, x + slot], risesOf(e.enemy), signOf(e.enemy)));
    x += slot + GAP;
  });
  // Nothing of them goes past the frame's outer edge: the row stands so much further to the left.
  const back = backBy(sized.map((e) => ({ enemy: e.enemy, x: placed.get(e.uid)!.feet.x, height: placed.get(e.uid)!.height })), win.x + w - RIM);
  if (back > 0) for (const [uid, p] of placed) placed.set(uid, { ...p, feet: { ...p.feet, x: p.feet.x - back }, plate: { ...p.plate, x: Math.max(from - GAP, p.plate.x - back) }, intent: { ...p.intent, x: p.intent.x - back } });
  const feet = { from: win.x + INSIDE, to: win.x + w - INSIDE, y: ground + UNDER.plate };
  const rack: Rect = { x: win.x + w - END_COLUMN + 14, y: ground + UNDER.page - 3, w: 212, h: 171 };
  // Its line ends before the jars' column, though it lies over them: so the last one's signs have room over his head too. It gets thinner under its own beast first, and only then gives way to the left.
  sized.reduceRight((to, e) => {
    const p = placed.get(e.uid)!, mid = p.plate.x + p.plate.w / 2, pw = Math.round(Math.min(p.plate.w, Math.max(PLATE_LEAST, (to - mid) * 2))), px = Math.round(Math.min(mid - pw / 2, to - pw));
    placed.set(e.uid, { ...p, plate: { ...p.plate, x: px, w: pw } });
    return px - GAP;
  }, rack.x + rack.w / 2 - 34);
  // Where that has left a bar beside its beast, all of the row steps over to its bars, as far as there is ground before her.
  const beside = Math.min(STEPS_OVER, Math.max(0, ...sized.map((e) => ((p) => p.feet.x - p.before - (p.plate.x + p.plate.w / 2))(placed.get(e.uid)!))));
  if (beside > 0) for (const [uid, p] of placed) placed.set(uid, { ...p, feet: { ...p.feet, x: Math.round(p.feet.x - beside) }, intent: { ...p.intent, x: Math.round(p.intent.x - beside) } });
  const suit = row.find((e) => e.enemy === SUIT);
  if (suit !== undefined) for (const e of alive) if (inSuit(e.enemy, all)) placed.set(e.uid, lordAt(enemyId(e.uid), e.enemy, placed.get(suit.uid)!, onKnees(foes)));
  // Hers stands under her, before where the foes' begin, on however narrow a leaf.
  const shell: Rect = { x: win.x + 22, y: ground + UNDER.page, w: 218, h: 160 }, plates = [feet.from, from - 2 * GAP] as const;
  // Where the first of them begins as it stands there, dead or alive: she and her casts keep clear of that.
  const hers: Hers = { from: win.x + sidesOf(w)[0], to: Math.max(from - 0.15 * she, Math.min(win.x + w - EDGE, ...sized.map((e) => ((p) => p.feet.x - p.before)(placed.get(e.uid)!)))) };
  const at = { x: win.x + w * 0.255 + (slope?.on ?? 0) * she, tall: she }, casts = castsAt(at, hers);
  const her = place(HERO, win.x + w * 0.255, she, Math.min(PLATE_W, plates[1] - plates[0]), 0, [PLATE_W / 2, PLATE_W / 2], plates);
  return {
    bar,
    window: win,
    stage: { x: win.x, y: win.y, w, h: win.h },
    bandTop,
    hand: { x: win.x + HAND_X, y: bandTop + 6, w: w - HAND_X - END_COLUMN, h: HAND_H },
    counters: { x: win.x + 22, y: win.y + win.h - 96, w: 218, h: 86 },
    rack,
    feet,
    ground: { x: win.x, y: win.y, w, h: bandTop - win.y },
    floor: ground,
    hers,
    cast: { lies: above(casts.lies), stands: above(casts.stands) },
    shell,
    figures: [slope === null ? her : { ...place(HERO, at.x, she, PLATE_W, -slope.up * she), plate: her.plate }, ...foes.map((e) => ((p: Placed): Placed => ((e.traits ?? []).some((t) => t.id === "shutIn") ? { ...p, intent: { ...p.intent, y: Math.min(p.intent.y, ground - she - 12) } } : p))(placed.get(e.uid as unknown as number)!))],
  };
}

/** How wide what a card's words mean is written, where there is room. */
const MEANS_W = 300;
/** Where that stands on a desk, at the foot of the picture: on her side of it, as near to the card (`mid`) as goes, and never on a foe or on its sign. It hid the first of three beasts whole (2026-12-23). */
export function meansAt(l: Layout, mid: number, signs: readonly Rect[]): { readonly x: number; readonly w: number } {
  const from = l.feet.from, to = Math.min(l.feet.to, ...l.figures.filter((f) => f.id !== HERO).map((f) => f.feet.x - f.before), ...signs.map((s) => s.x)) - GAP, w = Math.min(MEANS_W, to - from);
  return { x: Math.max(from, Math.min(to - w, mid - w / 2)), w };
}

/** What is on somebody by its name, and with its number. The rule of a shell of Loy's has his name, and its number is what comes down on her as it breaks. */
export const titleOf = (c: StatusChip): string => (c.glyph === "wears" ? "Comes down on you" : (c.title ?? statusName(c.glyph)));
export const wordOf = (c: StatusChip): string => `${titleOf(c)}${c.shown === "none" ? "" : ` ${c.shown === "adds" ? "+" : ""}${c.n}`}`;
/** The sign of Shell, hers and a foe's. */
export const SHELL = "guard";

/** Who it is, and what is on it: what is to be told at its feet. `foe`: it is one, and its name may stand there. */
export type Told = { readonly plate: PlateModel; readonly name: string; readonly foe?: boolean };

/** What Shell is, in one sentence: hers and a foe's. */
export const SHELL_SAYS = "Stops damage. What is left stays on from turn to turn.";
/** What is on somebody, in the order it stands there: its Shell, what has a number and so runs out or grows, and then what holds as it is. */
export const signsOn = (p: PlateModel): readonly StatusChip[] => [
  ...(p.block > 0 ? [{ glyph: SHELL, n: p.block, title: game.words?.block ?? "Shell", tip: SHELL_SAYS }] : []),
  ...stands(p).filter((c) => c.shown !== "none"), ...stands(p).filter((c) => c.shown === "none"),
];
const rests = (c: Mark): boolean => c.rests === true;
const stands = (p: PlateModel): readonly StatusChip[] => p.statuses.filter((c) => !rests(c));
/** A number beside its sign, as it is written. */
export const numberOf = (c: StatusChip): string => (c.shown === "none" ? "" : `${c.shown === "adds" ? "+" : ""}${c.n}`);

/** The same for the note on whoever it is: as it stands at its feet, and what each means; and after that the rules that do not matter in this turn. */
const tellsOf = (c: StatusChip) => ({ glyph: c.glyph, number: numberOf(c), title: titleOf(c), tip: c.tip });
export const toldOf = (p: PlateModel) => [...signsOn(p), ...p.statuses.filter(rests)].map(tellsOf);

/** How wide it says how much of somebody is left: the health and what it is out of, or a suit's sign and its Shell, which ran into the next one's name on a phone while its health was measured; one that nothing hurts says nothing. */
const lifeOf = ({ hp, maxHp, instead }: PlateModel, by: Letters, measure: Measure): number =>
  instead?.drawn === null ? 0 : instead !== undefined && instead.bar !== true ? SUIT_SIGN + 4 + measure(instead.said.replace(/\D/g, ""), by.health, "pen") : measure(`${hp}`, by.health, "pen") + measure(`/${maxHp}`, by.most, "pen");
/** How large the sign of a suit's Shell is, that stands in its health's place. */
const SUIT_SIGN = 24;
/** The layout with what stands at everybody's feet. */
export function withSigns(l: Layout, told: ReadonlyMap<FigureId, Told>, measure: Measure, phone: boolean): Layout {
  const by = phone ? PHONE : DESK, signsOf = ({ plate }: Told): readonly Sign[] => signsOn(plate).map((c) => ((n) => ({ key: c.glyph, number: n === "" ? 0 : measure(n, by.number, "pen") }))(numberOf(c)));
  const row = l.figures.filter((f) => told.has(f.id) && f.face === undefined && f.plate.y === l.feet.y).sort((a, b) => a.plate.x - b.plate.x);
  const owners = row.map((f) => ((t) => ({ mid: f.feet.x + (f.behind - f.before) / 2, long: f.plate.w, signs: signsOf(t), name: t.foe === true ? measure(t.name, by.name, "pen") : 0, health: lifeOf(t.plate, by, measure) }))(told.get(f.id)!));
  const lines = new Map(linesAt(owners, l.feet.from, l.feet.to, by).map((line, i) => [row[i]!.id, line]));
  const written = new Map<FigureId, Written>();
  const figures = l.figures.map((f) => {
    const t = told.get(f.id), line = lines.get(f.id);
    if (t === undefined) return f;
    written.set(f.id, line ?? { ...signsIn(signsOf(t), f.plate.w, by), named: false });
    return line === undefined ? f : { ...f, plate: { ...f.plate, x: line.x, w: line.w } };
  });
  return { ...l, figures, written };
}

/** The encounter the page draws: the presented observation's. */
export function encounterOf(o: Observation | null): EncounterView | null {
  return o !== null && o.screen.view === "encounter" ? o.screen : null;
}

/** A card in the hand as the page draws it: its face, and whether it can be played now. */
type HandFace = CardFaceView & { readonly uid: number; readonly playable: boolean };

/**
 * The hand and its piles as the replay has folded them (the presented view): a card leaves the hand when its discard
 * folds and a drawn card comes in when its draw folds, as the first game's client draws them. A card is faced from the
 * newest observation, else the page's, else the deck; it can be played only as the newest observation says.
 */
export function presentedHand(m: { readonly obs: Observation | null; readonly shown: Observation | null; readonly view: View | null }): { readonly hand: readonly HandFace[]; readonly draw: number | null; readonly discard: number | null } | null {
  const page = encounterOf(m.shown ?? m.obs);
  if (page === null) return null;
  const newest = encounterOf(m.obs);
  const v = m.view?.encounter ?? null;
  const faces = new Map<number, CardFaceView & { readonly uid: number }>();
  for (const c of (m.obs ?? m.shown)!.run.deck) faces.set(c.uid as unknown as number, c as CardFaceView & { readonly uid: number });
  for (const h of page.hand) faces.set(h.uid as unknown as number, h as unknown as CardFaceView & { readonly uid: number });
  for (const h of newest?.hand ?? []) faces.set(h.uid as unknown as number, h as unknown as CardFaceView & { readonly uid: number });
  const playable = new Map((newest?.hand ?? []).map((h) => [h.uid as unknown as number, h.playable]));
  // Until the replay has folded the fight's start in, nothing is dealt (fight.tsx).
  const uids = v === null ? [] : v.hand.map((h) => h.uid as unknown as number);
  const hand = uids.flatMap((uid) => {
    const f = faces.get(uid);
    return f === undefined ? [] : [{ ...f, uid, playable: playable.get(uid) ?? false }];
  });
  // Before the fight's first turn has folded in, the piles are not dealt yet: their counts are not known, not 0.
  if (v === null || v.turn === 0) return { hand, draw: null, discard: null };
  // The draw pile holds the cards put back on top (core's window: a look's kept cards) and the unseen ones. Regression
  // (Beast's look, 2026-12-20): a count of the unseen alone read 0 with five cards kept on the pile.
  return { hand, draw: v.window.length + v.unseen.length, discard: v.discard.length };
}

/** How heavy an enemy moves, by its role. */
export function weightOf(def: string): Weight {
  const role = game.content.enemies[def as keyof typeof game.content.enemies]?.role;
  return role === "boss" ? "boss" : role === "elite" ? "heavy" : "medium";
}

/** What a status or a count does, as RULES says it (pack.tsx `terms`). */
const saysOf = (id: string): string => termsNow().terms.terms.find((t) => t.id === id)?.short ?? id;

/** What a status that hurts every turn and goes down by 1 still takes in all: its number is only the next of its hurts. */
function stillToCome(id: string, n: number): string {
  const d = (game.statuses ?? []).find((x) => x.id === id);
  return d?.behaviour === "overTime" && d.ticks === "afterHurt" && n > 1 ? ` Left as it is, ${(n * (n + 1)) / 2} health in all over ${n} turns.` : "";
}

export function statusChips(s: Statuses): StatusChip[] {
  return (Object.keys(s) as (keyof Statuses)[]).flatMap((k) => {
    const n = s[k];
    if (n <= 0) return [];
    // How its count is drawn, as the game's words say it (Words.statusCounts): a state on or off by its glyph alone.
    const shown = game.words?.statusCounts?.[k];
    return [{ glyph: k, n, tip: saysOf(k) + stillToCome(k, n), ...(shown === undefined ? {} : { shown }) }];
  });
}

/** Might, as the pack names it (content/index.ts). */
const MIGHT = "grit";
/** The field a count's number is known by on the page and in the facts (counts.tsx, facts.tsx `truth`). */
export const countField = (id: string): string => `count:${id}`;

/** A foe's share of the counts the game's rule keeps on each foe, as marks for its plate. */
export const countChips = (counts: readonly Count[], foe: number): StatusChip[] =>
  counts.flatMap((c) => {
    const n = typeof c.n === "number" ? undefined : c.n[foe];
    return n === undefined || n === 0 ? [] : [{ glyph: c.id in glyphs ? c.id : "act", n, title: c.name, tip: c.says }];
  });

/** A beast's live count, and the rule of its own that it is the count of (mechanics/beasts.ts `marks`): they are one mark. */
const COUNTS_OF: Readonly<Record<string, string>> = { bodiesLeft: "bodies", ballTo: "ball", pairsLeft: "pairs", named: "measures", toNext: "carries", on: "stays", steps: "pit", cast: "dresses", grave: "buries", ways: "either", edge: "waits", eggs: "broods", headless: "walks", nips: "springs", leg: "scratches", count: "knocks", counted: "door", took: "robs", red: "cooks", loaded: "loads", half: "mended", keeps: "strikesFirst", down: "wears", sewn: "sews", sewnOn: "barbers", deep: "begs", next: "courses", handed: "offers" };

/** The sign a beast's rule has at its feet, by the rule's name or by its count's: over what rises or falls by it stands the same one (beats.tsx `titled`, stage/deeds.ts). */
export const signOfRule = (id: string): string => ((of) => (of in glyphs ? of : "act"))(COUNTS_OF[id] ?? id);

/** What she counts at the foot of the page. */
export const COUNTERS = {
  energy: { title: "Energy", line: "Pays for the cards you play this turn." },
  draw: { title: "Draw pile", line: `Cards still to draw. Your hand holds ${game.content.economy.handCap} at most.` },
  discard: { title: "Discard pile", line: "Played and spent cards." },
} as const;

/** The Might that a long fight gives every foe. */
export const dragsSays = ({ from, n, brings }: Dragging): string => `From turn ${from} every foe gains ${n} Might as each turn starts.${brings === true ? " Loy brings it into the next shell." : ""}`;

/** A rule or a state that is not told by another's sign, or by a blow's. */
export const hasOwnSign = (id: string): boolean => COUNTS_OF[id] === undefined && id !== "next" && id !== "then" && id !== "inTurns";

/** When a blow comes that does not wait for the turn's end: its sign stands over its head beside the blow's. */
const COMES: ReadonlySet<string> = new Set(["atFirst", "primed"]);

/** A foe's rule that does not matter in this turn (mechanics/beasts/own.ts `rests`): the note on the foe has it, and nothing stands at its feet. */
export type Mark = StatusChip & { readonly rests?: true };
/** A foe's own rules as marks under it: each with its number now, where it keeps one, and its words. */
export function traitChips(e: Pick<EnemyView, "traits">): Mark[] {
  const all = e.traits ?? [];
  // Its orders hang between it and her, and a blow that comes next turn stands over its head (`laterOf`), unless a rule of its own says it.
  const own = all.filter((t) => !all.some((r) => r.id === COUNTS_OF[t.id]) && !COMES.has(t.id) && t.id !== "order" && t.id !== "orderStill" && t.id !== "next" && t.id !== "then" && t.id !== "inTurns");
  return own.map((t) => {
    const live = all.find((x) => COUNTS_OF[x.id] === t.id);
    const n = (live?.id === "next" ? undefined : live?.n) ?? t.n;
    return { glyph: t.id in glyphs ? t.id : "act", n: n ?? 1, title: t.name, tip: live === undefined || t.says.includes(live.says) ? t.says : `${t.says} ${live.says}`, ...(n === undefined ? { shown: "none" as const } : {}), ...((t as Partial<Resting>).rests === true ? { rests: true as const } : {}) };
  });
}

/** The shell Perkin Loy gets into next, with each rule he has in it (mechanics/beasts.ts `rulesNext`). */
export function aheadOf(enc: EncounterView | null): Ahead | null {
  const loy = beastsIn(enc)?.loy, def = game.content.enemies[loy?.next as keyof typeof game.content.enemies];
  return loy === undefined || def === undefined ? null : { name: def.name, own: traitChips({ traits: loy.rules }).map(tellsOf) };
}

/** A status's name for a tooltip. */
const statusName = (id: string): string => (game.statuses ?? []).find((d) => d.id === id)?.name ?? id;

/** What only says how hard the blow of the next turn is, however the beast makes ready for it: one sign, jaws wide open and without their colour. Each had a picture of its own, and some of them the one of a blow that comes now. */
const LATER: ReadonlySet<string> = new Set(["winds", "steps", "coming", "out", "looks", "behind", "ropes", "feelers"]);
/** What still happens where its number is 0 ("your shell holds 0"); and what then does not happen at all, and has no sign. */
const AT_NONE: ReadonlySet<string> = new Set(["undoes", "pours"]), IDLE: ReadonlySet<string> = new Set(["lays", "dons"]);
/** What takes a limb and heals by its number: beside the sign it would be read as so many limbs. */
const NUMBERLESS: ReadonlySet<string> = new Set(["trims"]);
/** The number that stands beside the sign of a foe's own deed; none for a blow of the next turn (`nextChips`). */
export const numberIn = (ev: string, n: number): number | null => ((n === 0 && !AT_NONE.has(ev)) || NUMBERLESS.has(ev) || LATER.has(ev) ? null : n);
/** Loy pulls on a shell: her cast, by the sign it has at his feet, or if none is left the next of his own. */
const intoOf = (ev: string, n: number): string | null => (ev === "runs" || (ev === "takes_cast" && n === 0) ? "toNext" : ev === "takes_cast" ? "toCast" : null);
export const deedGlyph = (ev: string, by: string, n = 1): string => (LATER.has(ev) ? "winds" : intoOf(ev, n) ?? wordGlyph(ev, by));
/** A blow in words, its number first, as it stands on its sign. */
const blowOf = (n: number, times: number): string => `${n} damage${times > 1 ? `, ${times} times` : ""}`;
/** One part of an intent as a chip, with its own words: the action's name and what this part does, never the others'. */
function chipOf(p: PartView, i: IntentView): IntentChip {
  const said = (line: string) => `${i.name}: ${line}.`;
  switch (p.part) {
    case "hit":
      return { glyph: "hit", n: p.perHit, times: p.hits, tip: said(blowOf(p.perHit, p.hits)) };
    case "block":
      return { glyph: "guard", n: p.amount, times: 1, tip: said(p.to === "self" ? `gains ${p.amount} Shell` : `gives ${p.amount} Shell to the foe on its left`) };
    case "status":
      return { glyph: p.status, n: p.stacks, times: 1, tip: said(p.on === "self" ? `Gains ${p.stacks} ${statusName(p.status)}` : `${p.stacks} ${statusName(p.status)} on ${p.on === "you" ? "you" : "every foe"}`) };
    case "arrives":
    case "call":
      return { glyph: "arrive", n: p.arrivals.length, times: 1, tip: said(`${p.arrivals.length} more come in`) };
    case "flees":
      return { glyph: "flee", n: null, times: 1, tip: said("walks out") };
    case "heal":
      return { glyph: "health", n: p.amount, times: 1, tip: said(`heals ${p.amount}`) };
    case "mend":
      return { glyph: "health", n: p.amount, times: 1, tip: said(p.who === "self" ? `mends ${p.amount}` : `mends ${p.name} ${p.amount}`) };
    case "junk":
      return { glyph: "junk", n: null, times: 1, tip: said(`puts ${p.name} into your ${p.to === "discard" ? "discard pile" : "draw pile"}`) };
    case "card":
      return { glyph: "act", n: null, times: 1, tip: said(`puts ${p.name} into your hand`) };
    case "mech":
      // A word of the game's own rule: its number stands on the chip, since a player weighs it as they weigh a hit.
      return { glyph: deedGlyph(p.ev, p.by, p.n), n: numberIn(p.ev, p.n), times: 1, tip: said(p.text) };
    default:
      // A part of the chassis's first game (a rival's meter, a story flag): the engine's sentence for the whole intent.
      return { glyph: "act", n: null, times: 1, tip: i.text };
  }
}

/** The blows of the turn after, each with how often it comes, where the rules tell them (mechanics/beasts/own.ts `comesNext`). */
const nextOf = (traits: EnemyView["traits"]): Pick<NextBlow, "what" | "hits"> => { const { what = "", hits = [] } = ((traits ?? []).find((t) => t.id === "next") ?? {}) as Partial<NextBlow>; return { what, hits }; };
/**
 * That one is drawn back, on one sign and without a number: a pale 10 over the Watchman in the first turn of all was read as this turn's blow, and
 * two Plates were laid against it (the sixth newcomer, 2026-12-24). How hard is told where it is pointed at, each blow as this turn's are: 26 three times, and not 78.
 */
const nextChips = (traits: EnemyView["traits"]): readonly IntentChip[] => (({ what, hits }) => (hits.length === 0 ? [] : [{ glyph: "winds", n: null, times: 1, tip: `Next turn: ${what}: ${hits.map((hit) => `${blowOf(hit.n, hit.times)}${pastSays(hit)}`).join(" and ")}.` }]))(nextOf(traits));
/** Whether that part of a move is such a blow, and its number all of it. */
export const isNext = (p: PartView, traits: EnemyView["traits"]): boolean => p.part === "mech" && p.n > 0 && deedGlyph(p.ev, p.by, p.n) === "winds" && nextOf(traits).hits.length > 0;
/** What comes a turn later, where a rule of its own tells it and its move does not: the blow it only puts off, the door's behind which it stands; or that none comes, for he runs. One that only looks says so at its feet (`COUNTS_OF`). */
export const laterOf = (traits: EnemyView["traits"], parts: readonly PartView[]): Intent["chips"] => (traits ?? []).flatMap((t, _i, all): IntentChip[] => {
  // One blow, one sign: the move that draws it back shows it already.
  if (t.id === "next" && t.n !== undefined) return parts.some((p) => isNext(p, traits)) ? [] : [...nextChips(traits)];
  if (t.id === "then") return (({ what, hits, says }) => (hits.length === 0 ? [{ glyph: "act", n: null, times: 1, tip: says }] : hits.map((hit) => ({ glyph: "hit", n: hit.n, times: hit.times, tip: `Then ${what}: ${blowOf(hit.n, hit.times)}${pastSays(hit)}.` }))))(t as NextBlow);
  // One some turns off: how many, and the blow, with its number: the hourglass before it says that it is not this turn's.
  if (t.id === "inTurns") return (({ n, times, turns, says }) => [{ glyph: t.id, n: turns, times: 1, tip: `In ${counted(turns, "turn")} a great blow comes.` }, { glyph: "winds", n, times, tip: says }])(t as LaterBlow);
  const glyph = COMES.has(t.id) ? t.id : t.id !== "next" || all.some((r) => r.id === COUNTS_OF["next"]) ? null : "runs";
  return glyph === null ? [] : [{ glyph, n: null, times: 1, tip: `${t.name}: ${t.says}` }];
});
/** The signs of a move's parts, as they stand: a blow it draws back is written out. */
export const partsAs = <T,>(parts: readonly PartView[], traits: EnemyView["traits"], as: (p: PartView) => T): readonly (T | IntentChip)[] => parts.flatMap((p): readonly (T | IntentChip)[] => (isNext(p, traits) ? nextChips(traits) : [as(p)]));
/** A blow that her Shell does not stop, or that no cast standing before her takes, says so beside its number. */
export function passing(parts: readonly PartView[], stands: boolean): Intent["chips"] {
  const has = (...flags: readonly string[]): boolean => parts.some((p) => p.part === "hit" && p.flags?.some((f) => flags.includes(f)) === true);
  return [
    ...(has(PAST, FALL) ? [{ glyph: "past", n: null, times: 1, tip: "Your Shell stops nothing of this blow." }] : []),
    ...(stands && has(OVER) ? [{ glyph: "over", n: null, times: 1, tip: "The old shell in front of you takes nothing of this blow." }] : []),
  ];
}
/** A part's sign beside those before it; one of which nothing will come is said with them. */
function withPart(all: readonly IntentChip[], p: PartView, i: IntentView): readonly IntentChip[] {
  const chip = chipOf(p, i), last = all.at(-1), says = chip.tip.slice(i.name.length + 2);
  return p.part === "mech" && p.n === 0 && IDLE.has(p.ev) && last !== undefined ? [...all.slice(0, -1), { ...last, tip: `${last.tip} ${says.charAt(0).toUpperCase()}${says.slice(1)}` }] : [...all, chip];
}
const eats = (traits: EnemyView["traits"]): boolean => (traits ?? []).some((t) => t.id === "busy");
/**
 * An enemy's intent as chips, each with its own part's words as its tooltip (the X5 check, 2026-12-08: every chip said
 * the whole intent, "HIT / Brace: 3 damage and gains 4 Block" over the Block chip too); the unread stamp when intents
 * are hidden.
 */
export function intentOf(i: IntentView | null, hidden: boolean, traits: EnemyView["traits"] = [], stands = false): Intent | null {
  if (hidden) return { chips: [], unread: true };
  if (i === null) return null;
  // One that was made to stop makes no move, and that too stands over it.
  const later = laterOf(traits, i.parts);
  if (i.parts.length === 0) return { chips: [{ glyph: eats(traits) ? "busy" : "still", n: null, times: 1, tip: eats(traits) ? "It is eating and makes no move." : "It makes no move." }, ...later], unread: false };
  // The Headsman's cut is the same hatchet whomever it is for, and stands again on whoever that is (mechanics/waits.ts).
  const cuts = (p: PartView): boolean => traits?.some((t) => t.id === "worst") === true && p.part === "hit" && p.flags?.includes(PAST) === true;
  return { chips: [...i.parts.reduce<readonly IntentChip[]>((all, p) => (cuts(p) ? [...all, { ...chipOf(p, i), glyph: "cutsOther", tip: `${i.name}: ${blowOf(p.part === "hit" ? p.perHit : 0, 1)}, past Shell.` }] : isNext(p, traits) ? [...all, ...nextChips(traits)] : withPart(all, p, i)), []), ...passing(i.parts.filter((p) => !cuts(p)), stands), ...later], unread: false };
}

/**
 * What a foe's signs say of its next move, for the wiki's tables of turns: the page's own, with nothing of hers that would
 * change them. What goes by her Shell (the fall when she is thrown, vinegar on it) and what goes by what she has done to it
 * (legs that grow back) is said as its rule has it, for whoever is asked in the wiki has none and has done nothing.
 */
export function meantBy(o: Observation, foe: number): readonly Meant[] | null {
  const e = o.screen.view === "encounter" ? o.screen.enemies.find((x) => (x.uid as unknown as number) === foe) : undefined;
  const means = e === undefined ? null : intentOf(e.intent, false, e.traits);
  if (e?.intent == null || means === null) return null;
  const { name, parts } = e.intent;
  const falls = parts.some((p) => p.part === "hit" && p.flags?.includes(FALL) === true);
  const whole = (ev: string): number | null => {
    const of = game.content.enemies[e.enemy]?.pattern.actions.find((a) => a.name === name)?.effect ?? [];
    const does = opsIn(of).find((x) => x.op === "mech" && x.ev === ev);
    return does?.op === "mech" && typeof does.n === "number" ? does.n : null;
  };
  return meantOf(means.chips, name, ({ glyph, n, times, tip }) => {
    const throws = glyph === "winds" && tip.includes("Throws you");
    if (throws || (glyph === "hit" && falls)) return { n: null, say: `${throws ? "Throws you next turn. " : ""}The fall takes health equal to the Shell you wear.` };
    // What is put on beside a blow is nothing where nobody has played a card.
    if (glyph === "hit" && n !== null) return { say: hitsYou(n, times) };
    if (glyph === "winds" && n !== null && /damage/.test(tip)) return { say: hitsYou(n, times, true) };
    if (glyph === "pours") return { n: whole(glyph), say: `Takes ${whole(glyph)} of your Shell.` };
    if (glyph === "regrows") return { n: whole(glyph), say: `${whole(glyph)} pairs of legs grow back.` };
    if (glyph === MIGHT || glyph === "guard") return { tone: "quiet" };
    return glyph === "cutsOther" ? { at: "whoever is hurt worst", tone: "hurts", say: `Cuts whoever has lost the most health for ${n}, past Shell.` } : {};
  });
}

/** What is in the number of a blow already, and who takes it first: said after it. A blow that a rule of the game deals has none of it. */
function makers(e: EnemyView, enc: EncounterView, times: number, all: Intent["chips"]): readonly string[] {
  const { grit = 0, shaken = 0 } = e.statuses as Readonly<Record<string, number>>, { exposed = 0 } = enc.statuses as Readonly<Record<string, number>>, stand = viewOf(enc)?.stand ?? null;
  const ruled = e.intent?.parts.some((p) => p.part === "hit" && p.text !== undefined) === true;
  return [
    ...(ruled ? [] : [...(grit > 0 ? [`Its ${grit} Might is in ${times > 1 ? "each of them" : "it"}.`] : []), ...(shaken > 0 ? ["It is Numb: that is a third less."] : []), ...(exposed > 0 ? ["You are Cracked: that is half as much again."] : [])]),
    ...(stand !== null && !all.some((c) => c.glyph === "over") ? [`The old shell in front of you takes the first ${stand.hp}.`] : []),
  ];
}
/**
 * The second of two moves where the first has changed it: the Antlion's sand puts its jaws in the next, and each of a Victualler's Man's blows makes
 * the one after it harder. What comes in all is known, so its sign says the rest of that.
 */
function settled(means: Intent | null, e: EnemyView, enc: EncounterView | null): Intent | null {
  const she = enc === null ? null : viewOf(enc), then = means?.chips.filter((c) => c.tip.startsWith("Then ")) ?? [];
  if (means === null || then.length === 0) return means;
  // What it draws back in the first comes in the second, and nothing next turn.
  const i: Intent = { ...means, chips: means.chips.map((c) => (c.glyph === "winds" ? { ...c, glyph: "act", n: null, times: 1, tip: `${c.tip.slice(0, c.tip.indexOf(": "))}.` } : c)) };
  if (enc === null || she === null || enc.incoming.unknown.length > 0 || elsewhere(she, e.uid) || she.halved || she.stand !== null || she.slip + she.decoys > 0) return i;
  const sum = (chips: Intent["chips"]): number => chips.reduce((n, c) => n + (c.glyph === "hit" || (c.glyph === "cutsOther" && beastsIn(enc)?.cuts?.on === "her") ? c.n! * c.times : 0), 0), first = i.chips.filter((c) => !then.includes(c));
  const rest = enc.incoming.bySource.filter((x) => x.actor === e.uid).reduce((n, x) => n + x.total, 0) - sum(first);
  if (rest === sum(then)) return i;
  return { ...i, chips: [...first, rest > 0 ? { glyph: "hit", n: rest, times: 1, tip: `Then its next move, ${rest} damage in all.` } : { glyph: "act", n: null, times: 1, tip: "Then its next move, no blow." }] };
}

/**
 * An intent's hit as it will land on her or on her cast, before Shell: the engine's own number has the statuses in it, and
 * what a relic or a rule of hers takes off a hit is only in what ending the turn now comes to (`incoming`). A foe whose
 * blow goes to somebody else keeps the number it swings with. Its words begin with the number on its sign, and then say what
 * made it: a sign said 4 and its note 9, four times (a stranger, 2026-12-23).
 */
export function landing(means: Intent | null, e: EnemyView, enc: EncounterView | null): Intent | null {
  const i = settled(means, e, enc);
  const hits = i?.chips.filter((c) => c.glyph === "hit") ?? [], hit = hits[0], she = enc === null ? null : viewOf(enc);
  if (i === null || hit === undefined || hit.n === null || enc === null) return i;
  // It goes to another than her, by a rule of hers or since the way is shut.
  const passes = she === null || elsewhere(she, e.uid), halved = "the Bit of Fence halves it this once, as long as you stay Soft", half = she?.halved === true && she.soft;
  // The Headsman's cut has its own number, beside the blow's, and the hurdle halves that too: 14 stood there for 7.
  const cut = beastsIn(enc)?.cuts?.on === "her" ? i.chips.find((c) => c.glyph === "cutsOther") : undefined, deep = cut?.n ?? 0, cutsHer = cut === undefined || she === null ? 0 : (cutOnHer(she) ?? 0);
  const { n, times } = hit, swings = blowOf(n, times), name = hit.tip.slice(0, hit.tip.indexOf(": ") + 2), rest = hit.tip.slice(name.length + swings.length + 1).trim();
  const as = (now: { readonly glyph?: string; readonly n: number | null; readonly times: number }, begins: string, ...why: readonly string[]): Intent => {
    const tip = `${name}${[begins, ...why, ...(now.n === null ? [] : makers(e, enc, now.times, i.chips)), ...(rest === "" ? [] : [rest])].join(" ")}`;
    return { ...i, chips: i.chips.map((c) => (c === hit ? { ...hit, ...now, tip } : c === cut && cutsHer !== deep ? { ...cut, n: cutsHer, tip: `${name}${cutsHer} damage, past Shell. It would be ${deep}: ${halved}.` } : c)) };
  };
  const whole = as({ n, times }, `${swings}.`), total = enc.incoming.bySource.filter((x) => x.actor === e.uid).reduce((n, x) => n + x.total, -cutsHer);
  // Two blows in one move, the King's Tongue's: what misses is of the first, and then of the next. Where that is not what comes to her they stand as they are.
  if (hits.length > 1) {
    if (enc.incoming.unknown.length > 0 || passes) return i;
    let away = she.slip + she.decoys;
    const told = new Map(hits.map((c) => {
      const m = Math.min(away, c.times), per = half ? Math.floor(c.n! / 2) : c.n!, lands = c.times - m, why = `It would be ${blowOf(c.n!, c.times)}${half ? `: ${halved}` : ""}.`;
      away -= m;
      const now = lands === 0 ? { glyph: "slip", n: null, times: 1 } : { n: per, times: lands };
      return [c, { sum: per * lands, chip: per === c.n && m === 0 ? c : { ...c, ...now, tip: `${c.tip.slice(0, c.tip.indexOf(": ") + 2)}${lands === 0 ? "It will miss." : `${blowOf(per, lands)}.`} ${why}` } }] as const;
    }));
    // An old shell in front of her takes the first of it, whichever hit that is: the signs say what comes down.
    const down = [...told.values()].reduce((n, x) => n + x.sum, 0);
    return down === total || Math.max(0, down - (she.stand?.hp ?? 0)) === total ? { ...i, chips: i.chips.map((c) => told.get(c)?.chip ?? c) } : i;
  }
  if (enc.incoming.unknown.length > 0) return whole;
  if (total === n * times || passes) return whole;
  // Behind the Hinge none of it reaches her as long as she keeps the energy: the blow stands as it is, for it is what she decides on.
  if ((she as Partial<ThingView>).door === "shuts") return as({ n, times }, `${swings}.`, "It does not reach you if you end your turn now.");
  // Hits that will find nobody: she slips them, or an empty shell takes them. The rest land whole. What a hit comes to is known and not read off
  // the sum: one of 6 was told as two of 3, halved by a fence that had been used up (a player, 2026-12-27).
  const { silk = false } = she as Partial<ThingView>, away = Math.min(times, she.slip + she.decoys + (silk ? 1 : 0)), per = half ? Math.floor(n / 2) : n;
  // Whose doing it is where it hangs on her last energy: the sign went from a miss to 9 as she spent that, and a player looked through all her things for it (2026-12-28).
  const whose = silk && she.slip + she.decoys === 0 ? ": Oiled Silk, as long as you stay Soft with energy left" : "";
  for (let m = 1; m <= away; m++) {
    const lands = times - m;
    if (per * lands !== total) continue;
    // One that finds nobody has the sign of a miss, as she has it for the hits that will.
    if (lands === 0) return as({ glyph: "slip", n: null, times: 1 }, `It will miss${whose}.`, `It would be ${swings}.`);
    return as({ n: per, times: lands }, `${blowOf(per, lands)}.`, `${m === 1 ? "One more" : `${m} more`} will miss${whose}.`, ...(per === n ? [] : [`It would be ${n}: ${halved}.`]));
  }
  // What her Might stops goes hit by hit, until it is gone: no two of them need be alike.
  const even = total === 0 || (she.barely === 0 && total % times === 0), lands = even ? { n: total / times, times } : { n: total, times: 1 };
  return as(lands, `${blowOf(lands.n, lands.times)}${even ? "" : " in all"}.`, she.barely > 0 ? `It would be ${swings}: each Might of yours stops ${she.barely} of it and is then gone.` : `It would be ${even ? n : swings}: ${half ? halved : "the rest does not reach you"}.`);
}

/** What every part of a move does, with the move's name once, before the first. */
export function allOf(chips: Intent["chips"]): string {
  const name = /^.*?: /.exec(chips[0]?.tip ?? "")?.[0];
  return chips.map(({ tip }, k) => (k === 0 || name === undefined || !tip.startsWith(name) ? tip : tip.charAt(name.length).toUpperCase() + tip.slice(name.length + 1))).join(" ");
}

/** A cast stands in front of her. */
export const casts = (enc: EncounterView): boolean => (viewOf(enc)?.stand ?? null) !== null;

/** The presented numbers of a figure, else the observation's. */
type Presented = NonNullable<View["encounter"]>;

/** The hero's plate. On his turn its bar is striped over the health that ending the turn would cost him, now or after what he is about to do (`cost`), and pointing at it says the number. */
export function heroPlate(o: Observation, enc: EncounterView, v: Presented | null, hp: number, cost: EndCost | null = null): PlateModel {
  const least = Math.max(0, cost?.least ?? 0), loses = cost?.dies === "yes" ? hp : Math.max(0, Math.min(hp, cost?.most ?? 0));
  const after = loses === 0 ? "If you end the turn now you lose none." : loses === hp ? `If you end the turn now you ${cost?.dies === "yes" ? "" : "may "}die.` : `If you end the turn now you have ${hp - loses}${least === loses ? "" : ` to ${hp - least}`}.`;
  return { figure: HERO, hp, maxHp: o.run.maxHp, block: v?.block ?? enc.block, owner: "hero", statuses: [...statusChips(v?.statuses ?? enc.statuses), ...((w) => (w === null ? [] : waitingOn(w, enc)))(viewOf(enc))], intent: null, ...(cost !== null ? { tip: after } : {}), ...(loses > 0 ? { soon: { hp, loses } } : {}) };
}

/** A foe as the page shows it: while the moult is pointed at (`then`), all of it is as it will be after that, its next turn's blow as well as this one's. */
export const foeShown = (e: EnemyView, then: EncounterView | null): EnemyView => then?.enemies.find((x) => x.uid === e.uid) ?? e;
/**
 * A foe's plate: its numbers, and its tooltip's line in the game's words, what it does next. Its health stands at its feet
 * and is not said again (the lead, 2026-12-23).
 */
export function enemyPlate(e: EnemyView, v: Presented | null, hidden: boolean, counts: readonly Count[] = [], enc: EncounterView | null = null, phone = false): PlateModel {
  const p = v?.enemies.find((x) => x.uid === e.uid);
  const hp = p?.hp ?? e.hp;
  // A suit is all Shell: that is its health, and no other number or bar stands beside it.
  const suit = (e.traits ?? []).some((t) => t.id === "suit"), shell = p?.block ?? e.block;
  const means = intentOf(e.intent, hidden, e.traits, enc !== null && casts(enc)), lands = landing(means, e, enc);
  const next = e.intent === null ? "" : hidden ? "Its next move is hidden." : e.intent.parts.length === 0 ? "It makes no move." : allOf(lands?.chips ?? []);
  // Loy out of his shells: what is on his plate is the next one's.
  const runs = (e.enemy as string) === OPEN ? beastsIn(enc)?.loy.runsFor ?? null : null, keeps = runs === null ? beastsIn(enc)?.floors[e.uid] : undefined;
  // One that nothing hurts has no health to show: a card was aimed at a headless one's "1/46", and went to the other (a player, 2026-12-27).
  const unhurt = !suit && beastsIn(enc)?.unhurt.includes(e.uid) === true;
  const long = beastsIn(enc)?.drags[e.uid];
  return { figure: enemyId(e.uid), hp, maxHp: e.maxHp, block: suit ? 0 : shell, ...(runs === null ? {} : { instead: { drawn: <NextShell figure={enemyId(e.uid)} shell={runs.shell} ahead={aheadOf(enc)!} hp={hp} max={e.maxHp} keeps={runs.keeps} phone={phone} />, said: `the next shell, health ${hp} of ${e.maxHp}`, bar: true as const } }), ...(keeps === undefined ? {} : { instead: { drawn: <><Kept figure={enemyId(e.uid)} max={e.maxHp} keeps={keeps} /><HpNumbers figure={enemyId(e.uid)} hp={hp} max={e.maxHp} u={1} /></>, said: `health ${hp} of ${e.maxHp}, no less than ${keeps}`, bar: true as const } }), ...(suit ? { instead: { drawn: <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 22, lineHeight: 1 }}><Glyph name={SHELL} size={SUIT_SIGN} style={{ filter: CUT_OUT }} />{shell}</span>, said: `Shell ${shell}` } } : {}), ...(unhurt ? { instead: { drawn: null, said: "nothing hurts it" } } : {}), owner: "enemy", statuses: [...(lordOf(e.enemy as string) !== undefined ? [] : traitChips(e)), ...(suit && enc !== null ? enc.enemies.filter((x) => lordOf(x.enemy as string) !== undefined).slice(0, 1).flatMap(traitChips) : []), ...statusChips(p?.statuses ?? e.statuses).map((c) => (long === undefined || c.glyph !== MIGHT ? c : { ...c, tip: `${c.tip} ${dragsSays(long)}` })), ...countChips(counts, e.uid), ...((w) => (w === null ? [] : waitingOnFoe(w, e.uid)))(enc === null ? null : viewOf(enc))], intent: lands, tip: next };
}

/** The plate of a foe as the page shows it: as the replay has told it, and while the moult is pointed at as it will be after that. The Second in the Queue stood at 51 of 74, and is whole then (a player, 2026-12-24). */
export const plateShown = (e: EnemyView, then: EncounterView | null, v: Presented | null, enc: EncounterView, counts: readonly Count[], phone: boolean): PlateModel => enemyPlate(foeShown(e, then), then === null ? v : null, enc.intentsHidden, counts, then ?? enc, phone);

/**
 * A card's face as the shell's frame draws it; an offered card (no uid) takes the one given. Its tier reads as core's
 * `tierMark` says (X4c): by the game's word in the title ("Pick (bluesilver)"), or by its "+" marks, the last of them
 * the frame's own mark, which stays outside the part of the title that shrinks.
 */
export function faceOf(c: CardFaceView & { readonly uid?: number }, uid: number = c.uid ?? 0): CardFace {
  const { word, plus } = c.tierMark;
  const text = spokenText(c.card, plus > 0 ? 1 : 0, c.text);
  return {
    uid,
    title: word !== null ? cardLabel(c) : `${c.name}${"+".repeat(Math.max(0, plus - 1))}`,
    text,
    marks: [figuresOf(c.card, plus > 0 ? 1 : 0, text)],
    kind: c.type,
    rarity: c.rarity,
    art: artOf(c.card),
    glyph: glyphOf(c.card, plus > 0 ? 1 : 0),
    cost: c.cost,
    upgraded: plus > 0,
  };
}
