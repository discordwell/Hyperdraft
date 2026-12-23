import type { CardFaceView, EnemyView, EncounterView, IntentView, Observation, PartView, Statuses, View } from "../../../packages/core/src/index.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import type { CardFace, DesignBox, FigureId, Intent, IntentChip, PlateModel, Point, Rect, StatusChip, Weight } from "../../../packages/shell/src/game.ts";
import type { HandLay, HandSpot } from "../../../packages/shell/src/ui/hand/lay.ts";
import { layHand } from "../../../packages/shell/src/ui/hand/lay.ts";
import type { MarkRule } from "../../../packages/shell/src/ui/hand/marks.ts";
import { marksOf as givesOf } from "../../../packages/shell/src/ui/hand/marks.ts";
import { game } from "../content/index.ts";
import type { FoesView, Mark } from "../mechanics/foes.ts";
import type { CardData } from "../mechanics/kinds.ts";
import { WICK } from "../mechanics/kinds.ts";

export const HERO: FigureId = "hero";
export const enemyId = (uid: number): FigureId => `e${uid}`;

export type Placed = { readonly id: FigureId; readonly feet: Point; readonly height: number; readonly plate: Rect; readonly intent: Point };

export type Layout = {
  readonly bar: Rect;

  readonly window: Rect;
  readonly stage: Rect;

  readonly bandTop: number;
  /** The water the hand stands in, and the dish its energy burns in. */
  readonly line: number;
  readonly dish: Rect;
  readonly hand: Rect;
  /** Everywhere over the sea a card may be let go: from the bar down to the hand's band, the plates among it. */
  readonly ground: Rect;
  /** Where the Powers in play stand (the shell's ui/InPlay.tsx): over the hero, left of every foe and its intent. */
  readonly inPlay: { readonly x: number; readonly y: number; readonly w: number };
  readonly figures: readonly Placed[];
};

export const END_COLUMN = 280;
export const END_W = END_COLUMN - 38;

/** A whole card of the hand says its rules at 16 px from 150 px wide; narrower, it is its name and its marks (`MARKS`). */
export const HAND_LAY: HandLay = { h: 224, w: 200, whole: 150 };
/** Where a hand stands in its row. Up to seven cards say their rules on a smaller page too, at 14 px and close together. */
export function handSpots(cards: number, places: number, room: number): { readonly spots: readonly HandSpot[]; readonly least: number } {
  const close = cards > 7 ? [] : layHand(places, room, { ...HAND_LAY, whole: 136, gap: 3 });
  const spots = layHand(places, room, HAND_LAY), small = spots[0]?.narrow === true && close[0]?.narrow === false;
  return small ? { spots: close, least: 14 } : { spots, least: 16 };
}

const times = (m: RegExpMatchArray): string => `${m[1]}${m[2] !== undefined ? "+" : ""}${m[3] !== undefined ? `×${m[3]}` : m[4] !== undefined ? "×2" : ""}`;
/** What a card gives, as its words say it, for a hand too large for the words. */
const MARKS: readonly MarkRule[] = [
  { find: /deal (\d+) damage(?: to all enemies)?(, plus[^.]*?)?(?: (\d+) times| (twice))?(?=[.,])/i, glyph: "hit", text: times },
  { find: /gain (\d+) Block(, plus)?/i, glyph: "guard", text: times },
  { find: /draw (\d+) card/i, glyph: "draw" },
  { find: /gain (\d+) energy/i, glyph: "energy" },
  { find: /(\d+) Flame/, glyph: "grit" },
  { find: /(\d+) Exposed/, glyph: "exposed" },
  { find: /(\d+) Shaken/, glyph: "shaken" },
  { find: /(\d+) Bleeding/, glyph: "bleeding" },
  { find: /Hesitate/, glyph: "hesitate" },
];

const PLATE_W = 230;

const GAP = 12;
const EDGE = 16;

export const BAR_H = 36;
/** The run bar's height: on a phone, a thumb's. */
export const barOf = (box: DesignBox): number => (box.form === "phone" ? Math.ceil(44 / Math.min(1, box.scale)) : BAR_H);

/** How much bigger than the rest a foe stands: keepers tower, the old anchor is a giant for an ordinary foe, and a Bellows is no Sprat. Nothing is as large as the Whale, but what is inside it. */
const GROWN: Readonly<Record<string, number>> = { moth_3_weight: 1.2, moth_1_puff: 1.25, moth_3_whale: 1.5, moth_3_rib: 2.3, moth_3_heart: 2.1 };
const stature = (def: string): number => GROWN[def] ?? { boss: 1.4, heavy: 1.15, medium: 1, small: 1 }[weightOf(def)];

export function layoutOf(box: DesignBox, enemies: readonly Pick<EnemyView, "uid" | "enemy">[], framed: { readonly window: Rect; readonly bar: number } | null = null): Layout {
  const { w: W, h: H } = box.size;
  const bar: Rect = { x: 0, y: 0, w: W, h: framed?.bar ?? BAR_H };
  const win: Rect = framed?.window ?? { x: 0, y: bar.h, w: W, h: H - bar.h };
  const { w } = win;
  const handX = Math.round(Math.min(216, Math.max(188, w * 0.13)));
  const bandTop = win.y + win.h - 242;
  const line = win.y + win.h - 42;
  const stage: Rect = { x: win.x, y: win.y, w, h: bandTop - win.y - 96 };
  const ground = stage.y + stage.h - 8;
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
  const foeHeight = (def: string) => { const k = stature(def); return Math.min(280 * k, stage.h * Math.min(0.8, 0.72 * k), spacing * 0.67 * k); };
  return {
    bar,
    window: win,
    stage,
    bandTop,
    hand: { x: win.x + handX, y: line + 8 - HAND_LAY.h, w: w - handX - END_COLUMN, h: HAND_LAY.h },
    line,
    dish: { x: win.x + handX - 128, y: line - 116, w: 116, h: 126 },
    ground: { x: win.x, y: win.y, w, h: bandTop - win.y },
    inPlay: { x: win.x + EDGE, y: win.y + EDGE, w: from - win.x - 2 * EDGE },
    figures: [place(HERO, win.x + w * 0.2, Math.min(300, stage.h * 0.8), PLATE_W), ...enemies.map((e, i) => place(enemyId(e.uid), from + (i + 0.5) * spacing, foeHeight(e.enemy), plateW))],
  };
}

export function encounterOf(o: Observation | null): EncounterView | null {
  return o !== null && o.screen.view === "encounter" ? o.screen : null;
}

type Told = { readonly obs: Observation | null; readonly shown: Observation | null; readonly view: View | null };
/** What tells of a foe while a step is replayed: the page as it was before it, or, of one who came since, the newest. */
export const tellerOf = (m: Told, uid: number): Observation | null => (encounterOf(m.shown)?.enemies.some((e) => e.uid === uid) === true ? m.shown : m.obs);
/** The foes who stand there now, as far as the replay has come. */
export function foesOn(m: Told): readonly EnemyView[] {
  const there = m.view?.encounter?.enemies ?? [], page = encounterOf(m.shown)?.enemies ?? [];
  const came = (encounterOf(m.obs)?.enemies ?? []).filter((e) => !page.some((x) => x.uid === e.uid));
  return [...page, ...came].filter((e) => there.some((x) => x.uid === e.uid));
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
  const waits = newest === null || v?.turn !== newest.turn;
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
  if (v === null || v.turn === 0) return { hand, inPlay, draw: null, discard: null, exhausted: null, top: [] };
  // A card put back on top is still in the draw pile. Only this prefix is public.
  const top = v.window.flatMap(uid => {
    const card = faces.get(uid);
    return card === undefined ? [] : [cardLabel(card)];
  });
  return { hand, inPlay, draw: v.unseen.length + v.window.length, discard: v.discard.length, exhausted: v.exhausted.length, top };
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

export function statusChips(s: Statuses): StatusChip[] {
  const tips = { grit: statusHelp.Flame, exposed: statusHelp.Exposed, shaken: statusHelp.Shaken, bleeding: statusHelp.Bleeding };
  return (Object.keys(s) as (keyof Statuses)[]).flatMap(k => s[k] > 0 ? [{ glyph: k, n: s[k], tip: tips[k] }] : []);
}

/** A foe's own rule on its plate, as the fight now stands (mechanics/foes.ts). */
export const marksOf = (o: Observation | null, uid: number): readonly Mark[] => {
  const enc = encounterOf(o);
  return (enc?.mech?.["foes"] as unknown as FoesView | undefined)?.foes[uid] ?? [];
};
const markChips = (marks: readonly Mark[], page: string): StatusChip[] => marks.map((m) => ({ glyph: `foe-${m.id}`, n: m.n ?? 0, tip: m.says, title: m.title, page, ...(m.n === null ? { shown: "none" as const } : {}) }));

const statusName = (id: string): string => (game.statuses ?? []).find((d) => d.id === id)?.name ?? id;

function chipOf(p: PartView, i: IntentView, page: string | undefined): IntentChip {
  const said = (line: string) => {
    if (i.nothing === "falls") return `This enemy is gone before it can use ${i.name}.`;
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

export function intentOf(i: IntentView | null, hidden: boolean, page?: string): Intent | null {
  if (hidden) return { chips: [], unread: true };
  if (i === null) return null;
  if (i.hesitate) return { chips: [{ glyph: "hesitate", n: null, times: 1, tip: statusHelp.Hesitate }], unread: false };
  return { chips: i.parts.map((p) => chipOf(p, i, page)), unread: false };
}

type Presented = NonNullable<View["encounter"]>;

export function heroPlate(o: Observation, enc: EncounterView, v: Presented | null, hp: number): PlateModel {
  return { figure: HERO, hp, maxHp: o.run.maxHp, block: v?.block ?? enc.block, owner: "hero", statuses: statusChips(v?.statuses ?? enc.statuses), intent: null };
}

export function enemyPlate(e: EnemyView, v: Presented | null, hidden: boolean, marks: readonly Mark[] = []): PlateModel {
  const p = v?.enemies.find((x) => x.uid === e.uid);
  // Its own rules are said on its page of the wiki, with its moves.
  const page = `e:${e.enemy}`;
  return { page, figure: enemyId(e.uid), hp: p?.hp ?? e.hp, maxHp: e.maxHp, block: p?.block ?? e.block, owner: "enemy", statuses: [...markChips(marks, page), ...statusChips(p?.statuses ?? e.statuses)], intent: intentOf(e.intent, hidden, page), ...(marks.length === 0 ? {} : { tip: marks.map((m) => m.says).join(" ") }) };
}

/** Faces drawn with their upgrade beside them, or a press away: an explanation says nothing of it again (phone/face.tsx). */
export const upgradeShown = new WeakSet<CardFace>();

const upgrades = new WeakMap<CardFace, NonNullable<CardFaceView["upgrade"]>>();

/** What a card becomes, for the explanation a right click holds open: none for one upgraded already, nothing said of junk. */
export function upgradesOf(face: CardFace): readonly CardFace[] | null {
  if (face.kind === "junk" || upgradeShown.has(face)) return null;
  const up = upgrades.get(face);
  return up === undefined ? [] : [{ ...face, upgraded: true, tier: 1, text: up.to.text, cost: up.to.cost, was: up.from }];
}

export function faceOf(c: CardFaceView & { readonly uid?: number }, uid: number = c.uid ?? 0): CardFace {
  const { word, plus } = c.tierMark;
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
    marks: c.type === "habit" ? [[{ glyph: "habit" }], ...givesOf(c.text, MARKS, 2)] : givesOf(c.text, MARKS),
  };
  if (c.upgrade !== null) upgrades.set(face, c.upgrade);
  return face;
}
