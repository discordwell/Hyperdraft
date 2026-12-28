import type { CardFaceView, EnemyView, EncounterView, GameEvent, IntentView, Observation, PartView, Statuses, View } from "../../../packages/core/src/index.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import type { CardFace, DesignBox, FigureId, Intent, IntentChip, PlateModel, Point, Rect, StatusChip, Weight } from "../../../packages/shell/src/game.ts";
import type { HandLay } from "../../../packages/shell/src/ui/hand/lay.ts";
import { meantOf } from "../../../packages/wiki/src/meant.ts";
import type { Meant } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import type { Stood } from "./engine.tsx";
import { hatched, seated } from "./hatch.ts";
import type { FoesView, Mark } from "../mechanics/foes.ts";
import type { CardData } from "../mechanics/kinds.ts";
import { WICK } from "../mechanics/kinds.ts";
import type { WickView } from "../mechanics/wick.ts";
import { wickOf } from "../mechanics/wick.ts";
import { marksOf as givesOf } from "./phone/marks.ts";

export const HERO: FigureId = "hero";
export const enemyId = (uid: number): FigureId => `e${uid}`;

export type Placed = { readonly id: FigureId; readonly feet: Point; readonly height: number; readonly plate: Rect; readonly intent: Point };

export type Layout = {
  readonly window: Rect;
  readonly stage: Rect;

  readonly bandTop: number;
  readonly hand: Rect;
  /** Everywhere over the sea a card may be let go: from the line of lights down to the hand's band, the plates among it. */
  readonly ground: Rect;
  /** Where the Powers in play stand (the shell's ui/InPlay.tsx): over the hero, left of every foe and its intent. */
  readonly inPlay: { readonly x: number; readonly y: number; readonly w: number };
  readonly figures: readonly Placed[];
};

/** What stands at the two ends of the hand: Pip's boat (berth.ts) with the energy over it, and the end of the turn. */
export const HAND_X = 198;
export const END_COLUMN = 262;
export const END_W = 232;

/** The words on a card of the hand: 16 px is the least at 1728 by 934, where a px here is 1.04 of the screen's, and the picture gives way to them. */
export const HAND_WORDS = { least: 16, wordsFirst: true } as const;
/** How large a card of the desk's hand is raised: as large as holds the longest rule at the hand's own size. */
export const LOOK = { w: 244, h: 330 } as const;
/** `n` cards of the hand in a window this high. Ten of the longest still have all their words side by side, at 92 px wide in the narrowest window; the picture gives way to them. */
export const handLay = (h: number, n = 1): HandLay => ({ h: Math.round(Math.min(262, h * 0.303)), w: Math.round(Math.min(200, h * 0.232)), whole: 88, gap: n > 8 ? 6 : n > 6 ? 8 : 14, raised: LOOK.w });
/** What of the hand's foot lies in the water, over the window's own foot. */
const HAND_FOOT = 10;
/** The hand lies on the swell: how much lower than the highest each card's place is, by its place in the row. */
const SWELL = [5, 0, 7, 2, 9, 3, 8, 1, 6, 4] as const;
export const onSwell = <T extends { readonly y: number }>(spots: readonly T[]): readonly T[] => spots.map((s, i) => ({ ...s, y: s.y + SWELL[i % SWELL.length]! }));

const PLATE_W = 230;

const GAP = 12;
const EDGE = 16;

/**
 * How far down the string of lights hangs over every page of a run (string.tsx): 70 px of a desk's 934, 40 of a phone's
 * 390. A page's picture runs up under it to the top of the window; nothing that is read or pressed stands over this.
 */
export const topOf = (box: Pick<DesignBox, "form">): number => (box.form === "phone" ? 40 : 66);
/** The least side of anything pressed: on a phone 44 px of the glass, more of a box drawn smaller than it is laid out. */
export const pressOf = (box: Pick<DesignBox, "form" | "scale">): number => (box.form === "phone" ? Math.ceil(44 / Math.min(1, box.scale)) : 36);

/** How much bigger than the rest a foe stands: keepers tower, the old anchor is a giant for an ordinary foe, and a Bellows is no Sprat. Nothing is as large as the Whale, but what is inside it. */
const GROWN: Readonly<Record<string, number>> = { moth_3_weight: 1.2, moth_1_puff: 1.25, moth_3_whale: 1.5, moth_3_rib: 2.3, moth_3_heart: 2.1 };
const stature = (def: string): number => GROWN[def] ?? { boss: 1.4, heavy: 1.15, medium: 1, small: 1 }[weightOf(def)];
/** An ordinary foe that has grown through the act (content/coasts.ts `LATE`) is seen to have: up to a fifth larger at two and a half times its health. */
const older = ({ enemy, maxHp }: Stood[number]): number => {
  const def = game.content.enemies[enemy];
  return maxHp === undefined || def?.role !== "regular" ? 1 : 1 + 0.2 * Math.min(1, Math.max(0, maxHp / def.hardBaseHp! - 1) / 1.5);
};

export function layoutOf(box: DesignBox, enemies: Stood, framed: Rect | null = null): Layout {
  const { w: W, h: H } = box.size;
  const win: Rect = framed ?? { x: 0, y: 0, w: W, h: H };
  const { w } = win;
  const card = handLay(win.h), row = win.y + win.h - HAND_FOOT - card.h - 9, bandTop = row - 6;
  const top = win.y + topOf(box);
  const stage: Rect = { x: win.x, y: top, w, h: bandTop - top - 84 };
  const ground = stage.y + stage.h - 8;
  /** From the water up to what a foe means to do, which stands over its head and under the line of lights. */
  const tall = ground - top - 52;
  const place = (id: FigureId, x: number, height: number, plateW: number): Placed => ({
    id,
    feet: { x, y: ground },
    height,
    plate: { x: Math.round(x - plateW / 2), y: ground + 10, w: Math.round(plateW), h: 76 },
    intent: { x, y: ground - height - 12 },
  });
  const n = Math.max(1, enemies.length);
  const from = win.x + w * 0.42;
  const to = win.x + w - EDGE;
  const plateW = Math.min(PLATE_W, (to - from - GAP * (n - 1)) / n);
  const spacing = (to - from) / n;
  const foeHeight = (e: Stood[number]) => { const k = stature(e.enemy) * older(e); return Math.min(280 * k, tall * Math.min(0.955, 0.86 * k), spacing * 0.67 * k); };
  return {
    window: win,
    stage,
    bandTop,
    hand: { x: win.x + HAND_X, y: row, w: w - HAND_X - END_COLUMN, h: card.h + 9 },
    ground: { x: win.x, y: win.y, w, h: bandTop - win.y },
    inPlay: { x: win.x + EDGE, y: top + EDGE / 2, w: from - win.x - 2 * EDGE },
    figures: [place(HERO, win.x + w * 0.2, Math.min(300, tall * 0.8), PLATE_W), ...enemies.map((e, i) => place(enemyId(e.uid), from + (i + 0.5) * spacing, foeHeight(e), plateW))],
  };
}

export function encounterOf(o: Observation | null): EncounterView | null {
  return o !== null && o.screen.view === "encounter" ? o.screen : null;
}

type Told = { readonly obs: Observation | null; readonly shown: Observation | null; readonly view: View | null };
/** What tells of a foe while a step is replayed: the page as it was before it, or, of one who came since, the newest. */
export const tellerOf = (m: Told, uid: number): Observation | null => (encounterOf(m.shown)?.enemies.some((e) => e.uid === uid) === true ? m.shown : m.obs);
/** Who came and fell within the one play that led to a page, so that no page tells of them: under a great blow the Organ's Eels were an empty sea for three seconds (filmed 2026-12-28). */
const passers = new WeakMap<Observation, readonly EnemyView[]>();
export const passed = (o: Observation | null): readonly EnemyView[] => (o === null ? [] : passers.get(o) ?? []);
/** One who comes in on the way to page `to`, said as the way there is laid out (beats.tsx). */
export function passes(to: Observation | null, e: Extract<GameEvent, { e: "arrived" }>): void {
  const stays = to === null || encounterOf(to)?.enemies.some((x) => x.uid === e.enemy) !== false;
  if (stays || passed(to).some((x) => x.uid === e.enemy)) return;
  passers.set(to, [...passed(to), { uid: e.enemy, enemy: e.def, name: e.name ?? game.content.enemies[e.def]!.name, cast: e.cast, hp: e.hp, maxHp: e.hp, block: 0, statuses: { grit: 0, exposed: 0, shaken: 0, bleeding: 0 }, intent: null, justIn: false, exposedFresh: false }]);
}
/** The foes who stand there now, as far as the replay has come. */
export function foesOn(m: Told): readonly EnemyView[] {
  const there = m.view?.encounter?.enemies ?? [], page = encounterOf(m.shown)?.enemies ?? [];
  const came = [...passed(m.obs), ...(encounterOf(m.obs)?.enemies ?? [])].filter((e) => !page.some((x) => x.uid === e.uid));
  // Whoever is out of an egg stands in its place, and the egg goes from there by itself (beats.tsx).
  const outs = hatched(page, encounterOf(m.obs)?.enemies ?? []).filter(({ out }) => there.some((x) => x.uid === out.uid));
  const row = [...page.map((e) => outs.find(({ egg }) => egg.uid === e.uid)?.out ?? e), ...came.filter((e) => !outs.some(({ out }) => out.uid === e.uid))];
  return seated(row.filter((e) => there.some((x) => x.uid === e.uid)));
}

/** A card of the hand as the page presents it. */
export type HandCard = CardFaceView & { readonly uid: number; readonly playable: boolean; /** The page still shows a turn the game has left: the card goes nowhere now, and it isn't for want of energy. */ readonly waits: boolean };

export function presentedHand(m: { readonly obs: Observation | null; readonly shown: Observation | null; readonly view: View | null }) {
  const page = encounterOf(m.shown ?? m.obs);
  if (page === null) return null;
  const newest = encounterOf(m.obs);
  const v = m.view?.encounter ?? null;
  const faces = new Map<number, CardFaceView & { readonly uid: number }>();
  for (const c of (m.obs ?? m.shown)!.run.deck) faces.set(c.uid as unknown as number, c as CardFaceView & { readonly uid: number });
  for (const h of [...page.hand, ...page.habits, ...(newest?.hand ?? []), ...(newest?.habits ?? [])]) faces.set(h.uid as unknown as number, h as unknown as CardFaceView & { readonly uid: number });
  // What can be played is the newest turn's to say, once the page has come to it. Until then (the blow that won the fight,
  // the turn just ended) a card stands as it stood: every card left was struck out with the winning blow (filmed 2026-12-23).
  // Nor does a card go under for the moment between a play and the choice it asks for: it can be chosen (filmed 2026-12-23).
  const asks = newest?.pending != null && newest.pending.choice !== "scryPlace" && page.pending === null;
  const waits = newest === null || v?.turn !== newest.turn || asks;
  const playable = new Map((waits ? page : newest).hand.map((h) => [h.uid as unknown as number, h.playable]));
  const uids = v === null ? [] : v.hand.map((h) => h.uid as unknown as number);
  const hand = uids.flatMap((uid) => {
    const f = faces.get(uid);
    return f === undefined ? [] : [{ ...f, uid, playable: playable.get(uid) ?? waits, waits }];
  });
  /** The Powers in play, oldest first, each saying what it goes on doing. */
  const inPlay = (v?.habits ?? []).flatMap((uid) => {
    const f = faces.get(uid as unknown as number);
    return f === undefined ? [] : [{ ...faceOf(f), text: habitLine(f) }];
  });
  if (v === null || v.turn === 0) return { hand, inPlay, draw: null, discard: null, exhausted: null, top: [], takes: null };
  // A card put back on top is still in the draw pile. Only this prefix is public.
  const top = v.window.flatMap(uid => {
    const card = faces.get(uid);
    return card === undefined ? [] : [cardLabel(card)];
  });
  return { hand, inPlay, draw: v.unseen.length + v.window.length, discard: v.discard.length, exhausted: v.exhausted.length, top, takes: wickOf(page)?.takes ?? null };
}

/**
 * What a Power in play goes on doing: its card's own words, without the sentences that happened as it was played (those
 * filled from what its card does then, mechanics/words.ts). Regression (2026-12-22): this list said the engine's names for
 * what a Power answers, "When dusk, if spark is exactly 1", and nothing at all for a Power with a rule of its own.
 */
export function habitLine(card: CardFaceView): string {
  const def = game.content.cards[card.card];
  const data = def?.type === "habit" ? (def.mech?.[WICK] as unknown as CardData | undefined) : undefined;
  if (data === undefined) return card.text;
  const sentences = (text: string): string[] => text.split(/(?<=\.) /);
  const [says, said] = [sentences(data.says[card.upgraded ? 1 : 0]), sentences(card.text)];
  return says.length === said.length ? said.filter((_, i) => !/[$#@]\d| now\.$/.test(says[i]!)).join(" ") : card.text;
}

export function weightOf(def: string): Weight {
  const role = game.content.enemies[def as keyof typeof game.content.enemies]?.role;
  return role === "boss" ? "boss" : role === "elite" ? "heavy" : "medium";
}

export const statusHelp = {
  Flame: "Each one adds 1 damage to every attack hit this fight.",
  Exposed: "Takes 50% more damage from attacks. More stacks extend the effect.",
  Shaken: "Attacks deal a third less damage. More stacks extend the effect.",
  Bleeding: "Loses 1 health per stack at turn start, then sheds 1 stack. Ignores Block.",
  Hesitate: "It does nothing on its next turn.",
};
const stay = "It never fades, with your Drowned Bell.";
/** What the marks on a foe say where they stay: Bleeding's paper went on saying that it sheds 1 stack (a new player, 2026-12-28). */
const stays: Partial<Record<StatusChip["glyph"], string>> = {
  exposed: `Takes 50% more damage from attacks. ${stay}`,
  shaken: `Attacks deal a third less damage. ${stay}`,
  bleeding: `Loses 1 health per stack at turn start. ${stay} Ignores Block.`,
};

export function statusChips(s: Statuses): StatusChip[] {
  const tips = { grit: statusHelp.Flame, exposed: statusHelp.Exposed, shaken: statusHelp.Shaken, bleeding: statusHelp.Bleeding };
  return (Object.keys(s) as (keyof Statuses)[]).flatMap(k => s[k] > 0 ? [{ glyph: k, n: s[k], tip: tips[k] }] : []);
}

/** A foe's own rule on its plate, as the fight now stands (mechanics/foes.ts). */
export const marksOf = (o: Observation | null, uid: number): readonly Mark[] => {
  const enc = encounterOf(o);
  return (enc?.mech?.["foes"] as unknown as FoesView | undefined)?.foes[uid] ?? [];
};
const HALVES = new Set(["crust", "shut", "wave", "hushed", "drawn"]);
/** The sign of the rule by which a foe takes half of what a card now does to it, if one stands on its plate. */
export const halvesBy = (marks: readonly Mark[]): `foe-${string}` | null => {
  const by = marks.find((m) => HALVES.has(m.id) || (m.id === "caged" && m.n !== null && m.n > 0) || (m.id === "fog" && m.n === null));
  return by === undefined ? null : `foe-${by.id}`;
};
/** Signs on which a 0 says nothing: nothing has come of the rule yet. */
const QUIET = new Set(["buries", "echoes", "learns", "shoal", "dims", "drinks", "tolls"]);
/**
 * The signs of a foe's own rules as its plate has them. The arms a foe has up are how often its blow lands, and stand over it as that alone: "'8×5' over
 * him, 8 arms up ... I never made these agree" (a stranger, 2026-12-23).
 */
export const signsOf = (marks: readonly Mark[], i: IntentView | null): readonly Mark[] => marks.filter((m) => (m.id !== "arms" || i === null || i.hesitate) && (orOf(marks, i) === undefined || m.or === undefined)).map((m) => (m.adds !== undefined ? { ...m, n: m.adds } : m.n === 0 && QUIET.has(m.id) ? { ...m, n: null } : m));
const markChips = (marks: readonly Mark[], page: string): StatusChip[] => marks.map((m) => ({ glyph: `foe-${m.id}`, n: m.n ?? 0, tip: m.says, title: m.title, page, ...(m.n === null ? { shown: "none" as const } : m.adds !== undefined ? { shown: "adds" as const } : {}) }));

const statusName = (id: string): string => (game.statuses ?? []).find((d) => d.id === id)?.name ?? id;

function chipOf(p: PartView, i: IntentView, page: string | undefined): IntentChip {
  const said = (line: string) => {
    if (i.nothing === "closes") return `The fight ends before ${i.name}.`;
    if (i.nothing === "noEffect") return `${i.name} has no effect.`;
    return `${i.name}: ${line}.`;
  };
  switch (p.part) {
    case "hit":
      return { glyph: "hit", n: p.perHit, times: p.hits, page: "t:intent", tip: said(p.hits > 1 ? `${p.hits} hits of ${p.perHit}` : `${p.perHit} damage`) };
    case "block":
      return { glyph: "guard", n: p.amount, times: 1, tip: said(p.to === "self" ? `gains ${p.amount} Block` : `gives ${p.amount} Block to the enemy on its left`) };
    case "status":
      return { glyph: p.status, n: p.stacks, times: 1, tip: said(`${p.stacks} ${statusName(p.status)} ${p.on === "you" ? "on you" : p.on === "self" ? "on itself" : "on every enemy"}`) };
    case "arrives":
    case "call": {
      const n = p.arrivals.reduce((total, a) => total + a.count, 0);
      const names = p.arrivals.filter(a => a.count > 0).map(a => `${a.count} ${a.name}`);
      return { glyph: "arrive", n, times: 1, tip: said(n === 0 ? "no reinforcements" : `calls ${names.join(", ")}`) };
    }
    case "flees":
      return { glyph: "flee", n: null, times: 1, tip: said("walks out") };
    case "heal":
      return { glyph: "act", n: p.amount, times: 1, tip: said(`heals ${p.amount}`) };
    case "mend":
      return { glyph: "health", n: p.amount, times: 1, tip: said(p.who === "self" ? `mends ${p.amount}` : `mends ${p.name} ${p.amount}`) };
    case "junk":
      return { glyph: "junk", n: i.nothing === null ? 1 : 0, times: 1, tip: said(`puts 1 ${p.name} ${p.to === "discard" ? "in your discard pile" : "on top of your draw pile"}`) };
    case "card":
      return { glyph: "act", n: null, times: 1, tip: said(`puts ${p.name} into your hand`) };
    case "mech":
      return { glyph: p.ev === "steal" ? "foe-thief" : "foe-asleep", n: null, times: 1, tip: said(p.text), ...(page === undefined ? {} : { page }) };
    default:
      return { glyph: "act", n: null, times: 1, tip: i.text };
  }
}

/** The other move of a foe that answers your last card, where one stands over it beside the one it makes now. */
const orOf = (marks: readonly Mark[], i: IntentView | null): Mark["or"] => (i === null || i.hesitate || i.nothing === "falls" ? undefined : marks.find((m) => m.or !== undefined)?.or);

/**
 * Both blows stand over a foe that answers your last card: the one that lands if you end the turn here, and after the sign of
 * the last card that would change it, dashed, the one that would land then. Regression (a newcomer on Hard, 2026-12-24): the
 * Choir Gull showed 13 and hit for 22, "because the last thing I did was an attack". Its rule stood behind a small sign.
 */
export function orChips(marks: readonly Mark[], i: IntentView | null, page?: string): readonly IntentChip[] {
  const or = orOf(marks, i);
  if (or === undefined) return [];
  const when = or.last === "attack" ? "If your last card is an attack" : "If your last card is not an attack";
  return [{ glyph: `last-${or.last}`, n: null, times: 1, later: true, tip: `${when}, it does this instead.` }, ...or.move.parts.map((p) => chipOf(p, or.move, page)).map((c) => ({ ...c, later: true as const, tip: `${when}: ${c.tip}` }))];
}

/** The first `n` of these hits miss (Blow Out the Lamp): they stand by themselves, struck through. */
function missed(chips: readonly IntentChip[], n: number): readonly IntentChip[] {
  let left = n;
  return chips.flatMap((c) => {
    const gone = c.glyph === "hit" ? Math.min(left, c.times) : 0;
    left -= gone;
    return gone === 0 ? [c] : [{ ...c, times: gone, misses: true as const, tip: gone === 1 ? "This hit misses." : `These ${gone} hits miss.` }, ...(c.times > gone ? [{ ...c, times: c.times - gone }] : [])];
  });
}

export function intentOf(i: IntentView | null, hidden: boolean, page?: string, marks: readonly Mark[] = [], misses = 0): Intent | null {
  if (hidden) return { chips: [], unread: true };
  if (i === null) return null;
  if (i.hesitate) return { chips: [{ glyph: "hesitate", n: null, times: 1, tip: statusHelp.Hesitate }], unread: false };
  // Over one who goes under before it acts stands that, and no move with noughts: "0 and 0 over his head. I thought he rests" (a stranger, 2026-12-24).
  if (i.nothing === "falls") {
    const up = marks.find((m) => m.id === "rights")?.n ?? null;
    return { chips: [up === null ? { glyph: "goes-under", n: null, times: 1, tip: "It falls before it can act." } : { glyph: "foe-rights", n: up, times: 1, tip: `It falls before it can act, and gets up again with ${up} health.` }], unread: false };
  }
  const arms = marks.find((m) => m.id === "arms");
  return { chips: missed(i.parts.map((p) => chipOf(p, i, page)).map((c) => (arms !== undefined && c.glyph === "hit" ? { ...c, tip: `${c.tip} ${arms.says}` } : c)), misses).concat(orChips(marks, i, page)), unread: false };
}

/** What a foe's signs say of its next move, for the wiki's tables of turns. */
export function meantBy(o: Observation, foe: number): readonly Meant[] | null {
  const e = o.screen.view === "encounter" ? o.screen.enemies.find((x) => (x.uid as unknown as number) === foe) : undefined;
  const means = e === undefined ? null : intentOf(e.intent, false);
  if (e?.intent == null || means === null) return null;
  return meantOf(means.chips, e.intent.name, ({ glyph }) => (glyph === "guard" || glyph === "grit" ? { tone: "quiet" } : {}));
}

type Presented = NonNullable<View["encounter"]>;

export function heroPlate(o: Observation, enc: EncounterView, v: Presented | null, hp: number): PlateModel {
  return { figure: HERO, hp, maxHp: o.run.maxHp, block: v?.block ?? enc.block, owner: "hero", statuses: statusChips(v?.statuses ?? enc.statuses), intent: null };
}

/** `rule`: how many of its next hits miss, whether its Flame is yours when it falls, and whether its marks stay. */
export function enemyPlate(e: EnemyView, v: Presented | null, hidden: boolean, marks: readonly Mark[] = [], rule: Pick<WickView, "missing" | "snuffs" | "stays"> | null = null): PlateModel {
  const p = v?.enemies.find((x) => x.uid === e.uid);
  // Its own rules are said on its page of the wiki, with its moves.
  const page = `e:${e.enemy}`;
  return { page, figure: enemyId(e.uid), hp: p?.hp ?? e.hp, maxHp: e.maxHp, block: p?.block ?? e.block, owner: "enemy", statuses: [...markChips(signsOf(marks, hidden ? null : e.intent), page), ...statusChips(p?.statuses ?? e.statuses).map((c) => (c.glyph === "grit" && rule?.snuffs === true ? { ...c, tip: `${c.tip} When it falls, they are yours.` } : rule?.stays === true ? { ...c, tip: stays[c.glyph] ?? c.tip } : c))], intent: intentOf(e.intent, hidden, page, marks, rule?.missing[e.uid]), ...(marks.length === 0 ? {} : { tip: marks.map((m) => m.says).join(" ") }) };
}

/** Faces drawn with their upgrade beside them, or a press away: an explanation says nothing of it again (phone/face.tsx). */
export const upgradeShown = new WeakSet<CardFace>();

const upgrades = new WeakMap<CardFace, NonNullable<CardFaceView["upgrade"]>>();

/** `face`, a copy of `of`, becomes what that does. */
export function becomesAs(face: CardFace, of: CardFace): void {
  const up = upgrades.get(of);
  if (up !== undefined) upgrades.set(face, up);
}

/** What a card becomes, for the explanation a right click holds open: none for one upgraded already, nothing said of junk. */
export function upgradesOf(face: CardFace): readonly CardFace[] | null {
  if (face.kind === "junk" || upgradeShown.has(face)) return null;
  const up = upgrades.get(face);
  return up === undefined ? [] : [{ ...face, upgraded: true, tier: 1, text: up.to.text, cost: up.to.cost, was: up.from }];
}

export function faceOf(c: CardFaceView & { readonly uid?: number }, uid: number = c.uid ?? 0): CardFace {
  const { word, plus } = c.tierMark, gives = givesOf(c.text).slice(0, 3).map(({ glyph, n }) => ({ glyph, text: n }));
  const face: CardFace = {
    id: c.card,
    tier: c.tier,
    uid,
    title: word !== null ? cardLabel(c) : `${c.name}${"+".repeat(Math.max(0, plus - 1))}`,
    text: c.text,
    kind: c.type === "habit" ? "power" : c.type,
    rarity: c.rarity,
    art: `card/${c.card}`,
    glyph: c.type === "attack" ? "hit" : c.type === "junk" ? "junk" : c.type === "habit" ? "habit" : "guard",
    cost: c.cost,
    upgraded: plus > 0,
    marks: [...(c.type === "habit" ? [[{ glyph: "habit" }]] : []), ...(gives.length === 0 ? [] : [gives])],
  };
  if (c.upgrade !== null) upgrades.set(face, c.upgrade);
  return face;
}
