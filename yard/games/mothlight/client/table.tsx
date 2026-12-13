import type { CardFaceView, EnemyView, EncounterView, IntentView, Observation, PartView, Statuses, View } from "../../../packages/core/src/index.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import type { CardFace, DesignBox, FigureId, Intent, IntentChip, PlateModel, Point, Rect, StatusChip, Weight } from "../../../packages/shell/src/game.ts";
import type { HandSlot } from "../../../packages/shell/src/ui/hand.ts";
import { handRow } from "../../../packages/shell/src/ui/hand.ts";
import { game } from "../content/index.ts";

export const HERO: FigureId = "hero";
export const enemyId = (uid: number): FigureId => `e${uid}`;

export type Placed = { readonly id: FigureId; readonly feet: Point; readonly height: number; readonly plate: Rect; readonly intent: Point };

export type Layout = {
  readonly bar: Rect;

  readonly window: Rect;
  readonly stage: Rect;

  readonly bandTop: number;
  readonly hand: Rect;

  slots(n: number): readonly HandSlot[];
  readonly figures: readonly Placed[];
};

export const HAND_X = 96;
export const END_COLUMN = 255;

export const SLOTS = 5;
export const SLOT = { w: 120, h: 170, gap: 10 } as const;

const PLATE_W = 230;

const GAP = 12;
const EDGE = 16;

export const BAR_H = 36;

export function layoutOf(box: DesignBox, enemies: readonly number[], framed: { readonly window: Rect; readonly bar: number } | null = null): Layout {
  const { w: W, h: H } = box.size;
  const bar: Rect = { x: 0, y: 0, w: W, h: framed?.bar ?? BAR_H };
  const win: Rect = framed?.window ?? { x: 0, y: bar.h, w: W, h: H - bar.h };
  const { w } = win;
  const bandTop = win.y + win.h - 214;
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
  const foeHeight = Math.min(280, stage.h * 0.72, spacing * 0.67);
  return {
    bar,
    window: win,
    stage,
    bandTop,
    hand: { x: win.x + HAND_X, y: bandTop + 18, w: w - HAND_X - END_COLUMN, h: 186 },
    slots: (count) => {
      const room = w - HAND_X - END_COLUMN;
      const width = Math.min(SLOT.w, Math.floor(room / Math.max(SLOTS, count)) - 2);
      return handRow(count, room, { ...SLOT, w: width }, SLOT.gap, SLOTS);
    },
    figures: [place(HERO, win.x + w * 0.2, Math.min(300, stage.h * 0.8), PLATE_W), ...enemies.map((uid, i) => place(enemyId(uid), from + (i + 0.5) * spacing, foeHeight, plateW))],
  };
}

export function encounterOf(o: Observation | null): EncounterView | null {
  return o !== null && o.screen.view === "encounter" ? o.screen : null;
}

export type HandCard = CardFaceView & { readonly uid: number; readonly playable: boolean };

export function presentedHand(m: { readonly obs: Observation | null; readonly shown: Observation | null; readonly view: View | null }): { readonly hand: readonly HandCard[]; readonly draw: number | null; readonly discard: number | null } | null {
  const page = encounterOf(m.shown ?? m.obs);
  if (page === null) return null;
  const newest = encounterOf(m.obs);
  const v = m.view?.encounter ?? null;
  const faces = new Map<number, CardFaceView & { readonly uid: number }>();
  for (const c of (m.obs ?? m.shown)!.run.deck) faces.set(c.uid as unknown as number, c as CardFaceView & { readonly uid: number });
  for (const h of page.hand) faces.set(h.uid as unknown as number, h as unknown as CardFaceView & { readonly uid: number });
  for (const h of newest?.hand ?? []) faces.set(h.uid as unknown as number, h as unknown as CardFaceView & { readonly uid: number });
  const playable = new Map((newest?.hand ?? []).map((h) => [h.uid as unknown as number, h.playable]));
  const uids = v === null ? [] : v.hand.map((h) => h.uid as unknown as number);
  const hand = uids.flatMap((uid) => {
    const f = faces.get(uid);
    return f === undefined ? [] : [{ ...f, uid, playable: playable.get(uid) ?? false }];
  });
  if (v === null || v.turn === 0) return { hand, draw: null, discard: null };
  return { hand, draw: v.unseen.length, discard: v.discard.length };
}

export function weightOf(def: string): Weight {
  const role = game.content.enemies[def as keyof typeof game.content.enemies]?.role;
  return role === "boss" ? "boss" : role === "elite" ? "heavy" : "medium";
}

const STATUS_LINE: Readonly<Record<string, string>> = {
  hitBonus: "Each of its hits deals that much more.",
  takesMore: "Each hit on it deals that much more.",
  dealsLess: "Each of its hits deals that much less.",
  overTime: "Loses that much health each turn.",
};

export function statusChips(s: Statuses): StatusChip[] {
  const table = game.statuses ?? [];
  return (Object.keys(s) as (keyof Statuses)[]).flatMap((k) => {
    const n = s[k];
    if (n <= 0) return [];
    const def = table.find((d) => d.id === k);
    return [{ glyph: k, n, tip: def === undefined ? k : (STATUS_LINE[def.behaviour] ?? def.name) }];
  });
}

const statusName = (id: string): string => (game.statuses ?? []).find((d) => d.id === id)?.name ?? id;

function chipOf(p: PartView, i: IntentView): IntentChip {
  const said = (line: string) => `${i.name}: ${line}.`;
  switch (p.part) {
    case "hit":
      return { glyph: "hit", n: p.perHit, times: p.hits, tip: said(p.hits > 1 ? `${p.hits} hits of ${p.perHit}` : `${p.perHit} damage`) };
    case "block":
      return { glyph: "guard", n: p.amount, times: 1, tip: said(p.to === "self" ? `gains ${p.amount} Block` : `gives ${p.amount} Block to the enemy on its left`) };
    case "status":
      return { glyph: p.status, n: p.stacks, times: 1, tip: said(`${p.stacks} ${statusName(p.status)} ${p.on === "you" ? "on you" : p.on === "self" ? "on itself" : "on every enemy"}`) };
    case "arrives":
    case "call":
      return { glyph: "arrive", n: p.arrivals.length, times: 1, tip: said(`${p.arrivals.length} more come in`) };
    case "flees":
      return { glyph: "flee", n: null, times: 1, tip: said("walks out") };
    case "heal":
      return { glyph: "act", n: p.amount, times: 1, tip: said(`heals ${p.amount}`) };
    case "mend":
      return { glyph: "health", n: p.amount, times: 1, tip: said(p.who === "self" ? `mends ${p.amount}` : `mends ${p.name} ${p.amount}`) };
    case "junk":
      return { glyph: "act", n: null, times: 1, tip: said(`puts ${p.name} into your ${p.to === "discard" ? "discard pile" : "draw pile"}`) };
    case "card":
      return { glyph: "act", n: null, times: 1, tip: said(`puts ${p.name} into your hand`) };
    default:
      return { glyph: "act", n: null, times: 1, tip: i.text };
  }
}

/** A foe whose move a card took (Ship's Bell): its intent has no parts, so the chip says it. */
export const SKIPS = "It skips its next move.";

export function intentOf(i: IntentView | null, hidden: boolean): Intent | null {
  if (hidden) return { chips: [], unread: true };
  if (i === null) return null;
  if (i.hesitate) return { chips: [{ glyph: "lost", n: null, times: 1, tip: SKIPS }], unread: false };
  return { chips: i.parts.map((p) => chipOf(p, i)), unread: false };
}

type Presented = NonNullable<View["encounter"]>;

export function heroPlate(o: Observation, enc: EncounterView, v: Presented | null, hp: number): PlateModel {
  return { figure: HERO, hp, maxHp: o.run.maxHp, block: v?.block ?? enc.block, owner: "hero", statuses: statusChips(v?.statuses ?? enc.statuses), intent: null };
}

export function enemyPlate(e: EnemyView, v: Presented | null, hidden: boolean): PlateModel {
  const p = v?.enemies.find((x) => x.uid === e.uid);
  return { figure: enemyId(e.uid), hp: p?.hp ?? e.hp, maxHp: e.maxHp, block: p?.block ?? e.block, owner: "enemy", statuses: statusChips(p?.statuses ?? e.statuses), intent: intentOf(e.intent, hidden) };
}

export function faceOf(c: CardFaceView & { readonly uid?: number }, uid: number = c.uid ?? 0): CardFace {
  const { word, plus } = c.tierMark;
  return {
    uid,
    title: word !== null ? cardLabel(c) : `${c.name}${"+".repeat(Math.max(0, plus - 1))}`,
    text: c.text,
    kind: c.type,
    rarity: c.rarity,
    art: `card/${c.card}`,
    glyph: c.type === "attack" ? "hit" : c.type === "junk" ? "junk" : "guard",
    cost: c.cost,
    upgraded: plus > 0,
  };
}
