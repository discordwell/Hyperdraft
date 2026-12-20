// What the fight's page and its stage read off the model (the T7 fight unit, round 1, 2026-12-20): where each part of
// the fight stands in the design box, for the desk form and the phone form (`layoutOf`, shape.tsx `FightLayout`); the
// figures the stage stands (`sceneOf`, by shape.tsx `FIG` ids); each figure's plate, statuses and intent as the shell's
// parts draw them; and the hand as the replay has folded it. One layout for the stage and the page, so a plate always
// stands under its figure.
//
// The layout is the packet's (docs/yard/pelagic/style/packet-lime-mat.md, section 3): the gang on the left of a lit
// pool, Maren nearest and her floor of two rows behind her, the hunt on the right, the fall between the sides; the
// hand flat along the bottom; the sources, the mana, the ink, the Bite and END TURN at the lower right. On a phone held
// on its side the right column becomes a rail beside the stage and the hand, so every control keeps a finger's size.

import type { CardFaceView, EncounterView, EnemyView, IntentView, Observation, PartView, Statuses } from "../../../packages/core/src/index.ts";
import type { DesignBox, Intent, IntentChip, PlateModel, Point, Rect, StageFigure, StageScene, StatusChip, Weight } from "../../../packages/shell/src/game.ts";
import type { HandSlot } from "../../../packages/shell/src/ui/hand.ts";
import { handRow } from "../../../packages/shell/src/ui/hand.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { game } from "../content/index.ts";
import { foeOf } from "../mechanics/fall/data.ts";
import { figureOf } from "./art.tsx";
import { BAR_H, barHeight } from "./bar.tsx";
import type { Depth, FallView, FightLayout, FollowerView, Model, StrikeRef } from "./shape.tsx";
import { ART, DEPTH_OF_ACT, FIG, mechOf, pageObs } from "./shape.tsx";

// ---- the layout ---------------------------------------------------------------------------------------------------------

/** The parts' sizes by form, in design px. */
const SIZES = {
  desk: { band: 200, left: 150, right: 352, card: { w: 120, h: 170 }, gap: 10, least: 5, plate: { hero: 156, hunter: 164, kin: 116, follower: 92 }, plateH: 54, toggle: 56, end: { w: 150, h: 64 }, strip: 34 },
  phone: { band: 100, left: 0, right: 128, card: { w: 80, h: 92 }, gap: 4, least: 3, plate: { hero: 104, hunter: 104, kin: 76, follower: 60 }, plateH: 44, toggle: 46, end: { w: 116, h: 48 }, strip: 30 },
} as const;

/** The figures' heights as shares of the box's height (the tallest stands past half the figure band at every size, L57-figure-size). */
const TALL = { hero: 0.3, follower: 0.17, kin: 0.16, hunter: 0.27, boss: 0.31 } as const;

/** Where each follower's place stands across the stage, row 0 (near) and row 1 (far), as shares of the stage's width. */
const FLOOR_X = [
  [0.3, 0.39, 0.48],
  [0.26, 0.35, 0.44],
] as const;
/** Where the hunter and the kin stand: the hunter nearest on the right, the kin in two rows of three. */
const HUNTER_X = 0.86;
const KIN_X = [
  [0.6, 0.71, 0.82],
  [0.58, 0.69, 0.78],
] as const;

/** The form a box is laid out for. */
export const formOf = (box: DesignBox): "desk" | "phone" => (box.form === "phone" ? "phone" : "desk");

/** The sizes the layout of a box uses: the cards', the plates', the controls'. */
export const sizesOf = (box: DesignBox) => SIZES[formOf(box)];

/**
 * The fight's layout for a box, the fall as it stands and the foes standing, the hunter first then each kin in order
 * (`foesInOrder`). `opts.window` is the part of the box the page stands in (a dressed frame's window); absent, the whole
 * box under the bar, `opts.top` high (the run bar's height, bar.tsx `barHeight`; the plain bar's by default).
 * `opts.boss`: the hunter is a boss, drawn taller. Six places a side in two rows (`FallView.floor`): a follower stands
 * at its `row` and `place`.
 */
export function layoutOf(box: DesignBox, fall: FallView, foes: readonly number[], opts: { readonly window?: Rect; readonly top?: number; readonly boss?: boolean } = {}): FightLayout {
  const form = formOf(box);
  const z = SIZES[form];
  const { w: W, h: H } = box.size;
  const top = opts.top ?? (form === "phone" ? PHONE.bar : BAR_H);
  const win: Rect = opts.window ?? { x: 0, y: top, w: W, h: H - top };
  const bandTop = win.y + win.h - z.band;
  // On a phone the controls stand in a rail at the right, beside the stage and the hand; on a desk, in the band.
  const stageW = form === "phone" ? win.w - z.right : win.w;
  const stage: Rect = { x: win.x, y: win.y, w: stageW, h: bandTop - win.y };
  const near = stage.y + stage.h - z.plateH - 6;
  const far = stage.y + Math.round(stage.h * 0.56);
  const sx = (share: number) => Math.round(stage.x + stage.w * share);
  const tall = (share: number) => Math.round(H * share);
  const perRow = Math.max(1, Math.ceil(fall.floor / 2));
  const placeW = Math.round(stage.w * 0.085);
  const floor = [0, 1].map((row) =>
    Array.from({ length: perRow }, (_, place) => {
      const xs = FLOOR_X[row as 0 | 1];
      const cx = sx(xs[Math.min(place, xs.length - 1)]! + (place >= xs.length ? 0.04 * (place - xs.length + 1) : 0));
      const ground = row === 0 ? near : far;
      const h = tall(TALL.follower);
      return { x: cx - placeW / 2, y: ground - h, w: placeW, h };
    }),
  );
  const kin = foes.slice(1).map((_, i) => {
    const row = i < 3 ? 1 : 0;
    const xs = KIN_X[row === 1 ? 0 : 1];
    return { feet: { x: sx(xs[i % 3]!), y: row === 1 ? far : near }, height: tall(TALL.kin) };
  });
  const right = form === "phone" ? { x: win.x + win.w - z.right, y: win.y, w: z.right, h: win.h } : { x: win.x + win.w - z.right, y: bandTop, w: z.right, h: win.y + win.h - bandTop };
  const pad = form === "phone" ? 6 : 12;
  // The right column, top to bottom: the outcome strip, the sources and the mana, then the ink, the Bite and END TURN.
  const endTurn: Rect = { x: right.x + right.w - pad - z.end.w, y: right.y + right.h - pad - z.end.h, w: z.end.w, h: z.end.h };
  const toggleY = form === "phone" ? endTurn.y - pad - z.toggle : endTurn.y + (z.end.h - z.toggle) / 2;
  const bite: Rect = form === "phone" ? { x: right.x + right.w - pad - z.toggle, y: toggleY, w: z.toggle, h: z.toggle } : { x: endTurn.x - pad - z.toggle, y: toggleY, w: z.toggle, h: z.toggle };
  const ink: Rect = { x: bite.x - pad - z.toggle, y: toggleY, w: z.toggle, h: z.toggle };
  const outcome: Rect = { x: right.x + pad, y: right.y + pad, w: right.w - 2 * pad, h: z.strip };
  const sources: Rect = { x: right.x + pad, y: outcome.y + outcome.h + pad, w: right.w - 2 * pad, h: Math.max(z.toggle - 6, ink.y - pad - (outcome.y + outcome.h + pad)) };
  const handX = win.x + z.left;
  const handW = (form === "phone" ? stage.w : win.w - z.right) - z.left - (form === "phone" ? 8 : 0);
  return {
    stage,
    hero: { feet: { x: sx(0.12), y: near }, height: tall(TALL.hero) },
    floor,
    hunter: { feet: { x: sx(HUNTER_X), y: near }, height: tall(opts.boss === true ? TALL.boss : TALL.hunter) },
    kin,
    fall: { x: sx(0.535) - 46, y: Math.round((far + near) / 2) - 40, w: 92, h: 64 },
    sources,
    hand: { x: handX + (form === "phone" ? 6 : 0), y: bandTop + (form === "phone" ? 4 : 16), w: handW, h: z.card.h },
    endTurn,
    ink,
    bite,
    outcome,
    bandTop,
  };
}

/**
 * The hand's rule past its cards' size: never side by side smaller (the shell's rule 2), straight to the fan. Rule 2 lays
 * the cards at 80 px down to where they no longer fit, then the fan draws them at full size again, so widening the
 * window past that point shrank seven cards from 118 to 81 px in one step and the resize sweep failed the fight (the
 * slice's integrator, 2026-12-20, B5.13-resize). Fanned at its step, a desk hand keeps each name in sight down to the
 * narrowest box (`NAME_IN_SIGHT`), and a phone's cards are at the least that reads already.
 */
const ROW_RULE = { wholeMost: 0 } as const;

/** The hand's slots for `n` cards inside the layout's hand (the shell's `handRow`: side by side while they fit, else fanned). */
export function slotsOf(box: DesignBox, l: FightLayout, n: number): readonly HandSlot[] {
  const z = sizesOf(box);
  return handRow(n, l.hand.w, z.card, z.gap, z.least, ROW_RULE);
}

/** A plate under a figure's feet: `w` wide and centred on them, held inside the stage's width. */
export function plateUnder(l: FightLayout, feet: Point, w: number, h: number): Rect {
  const x = Math.max(l.stage.x + 2, Math.min(l.stage.x + l.stage.w - w - 2, Math.round(feet.x - w / 2)));
  return { x, y: feet.y + 6, w, h };
}

/** Where a figure's intent stands: centred over its head. */
export const intentAt = (feet: Point, height: number): Point => ({ x: feet.x, y: feet.y - height - 6 });

/** A figure's box on the stage, its feet to its head, `w` wide: where a card dropped on it lands, down to its plate. */
export function figureRect(feet: Point, height: number, w: number, plate: Rect): Rect {
  const top = feet.y - height;
  return { x: Math.min(plate.x, feet.x - w / 2), y: top, w: Math.max(plate.w, w), h: plate.y + plate.h - top };
}

// ---- the foes ---------------------------------------------------------------------------------------------------------

/** Whether a foe is a boss (core EnemyDef.role). */
export const isBoss = (e: Pick<EnemyView, "enemy">): boolean => game.content.enemies[e.enemy]?.role === "boss";

/** Whether a foe is the hunt's hunter (its fall data's role), not a kin. */
export const isHunter = (e: Pick<EnemyView, "enemy">): boolean => foeOf(game, e.enemy)?.role === "hunter";

/** The shown strike a guard stands against, by the foe that makes it: the hunter's `h`, else the kin's uid. */
export const strikeOf = (e: Pick<EnemyView, "enemy" | "uid">): StrikeRef => (isHunter(e) ? "h" : (e.uid as number));

/** The foes standing, the hunter first, then each kin in the order the engine lists them. */
export function foesInOrder(enemies: readonly EnemyView[]): readonly EnemyView[] {
  return [...enemies.filter(isHunter), ...enemies.filter((e) => !isHunter(e))];
}

/** The encounter of an observation, or null off a fight. */
export function encounterOf(o: Observation | null): EncounterView | null {
  return o !== null && o.screen.view === "encounter" ? o.screen : null;
}

/** The foes the page draws: the presented observation's, each one the replay still shows standing, the hunter first. */
export function standingFoes(m: Pick<Model, "obs" | "shown" | "view">): readonly EnemyView[] {
  const enc = encounterOf(pageObs(m));
  const v = m.view?.encounter ?? null;
  if (enc === null || v === null) return [];
  return foesInOrder(enc.enemies.filter((e) => v.enemies.some((x) => x.uid === e.uid)));
}

/** The layout of a fight page: the page's fall and its foes as the replay shows them. */
export function layoutFor(m: Pick<Model, "obs" | "shown" | "view">, box: DesignBox, window?: Rect): { readonly l: FightLayout; readonly fall: FallView; readonly foes: readonly EnemyView[] } | null {
  const o = pageObs(m);
  const mech = mechOf(o);
  if (o === null || mech === null) return null;
  const foes = standingFoes(m);
  const boss = foes.some((e) => isHunter(e) && isBoss(e));
  return { l: layoutOf(box, mech.fall, foes.map((e) => e.uid as number), { ...(window === undefined ? {} : { window }), top: barHeight(box, o), boss }), fall: mech.fall, foes };
}

/** Where a foe stands in a layout, by its place among the foes in order. */
export function foePlace(l: FightLayout, foes: readonly EnemyView[], uid: number): { readonly feet: Point; readonly height: number } {
  const i = foes.findIndex((e) => (e.uid as number) === uid);
  return i <= 0 ? l.hunter : (l.kin[i - 1] ?? l.hunter);
}

/** Where a follower stands: its row and place on the floor. */
export function followerPlace(l: FightLayout, f: Pick<FollowerView, "row" | "place">): { readonly feet: Point; readonly height: number } {
  const r = l.floor[f.row]?.[f.place] ?? l.floor[0]![0]!;
  return { feet: { x: r.x + r.w / 2, y: r.y + r.h }, height: r.h };
}

/** How heavy a foe moves, by its role. */
export function weightOf(enemy: string): Weight {
  const role = game.content.enemies[enemy as keyof typeof game.content.enemies]?.role;
  return role === "boss" ? "boss" : role === "elite" ? "heavy" : "medium";
}

/** A status's line for its tooltip: the game's own note (content statuses), else its name. */
const statusLine = (id: string): string => (game.statuses ?? []).find((d) => d.id === id)?.note ?? (game.statuses ?? []).find((d) => d.id === id)?.name ?? id;

/** The statuses a figure holds, each with its count (`screen.glyphs`): Grown, Dazzled, Grabbed, Bold, Inked, Away. */
export function statusChips(s: Statuses): StatusChip[] {
  return (Object.keys(s) as (keyof Statuses)[]).flatMap((k) => {
    const n = s[k];
    if (n === undefined || n <= 0) return [];
    const shown = game.words?.statusCounts?.[k as string];
    return [{ glyph: k as string, n, tip: statusLine(k as string), ...(shown === undefined ? {} : { shown }) }];
  });
}

/** A hit's words on the strike (core AttackOp flags) as the glyphs that mark it. */
const FLAG_GLYPH: Readonly<Record<string, { readonly glyph: string; readonly line: string }>> = {
  through: { glyph: "through", line: "Through: it passes every guard" },
  beckon: { glyph: "beckon", line: "Beckon: it pulls your biggest follower in front of it" },
  gape: { glyph: "gape", line: "Gape: it swallows a follower it kills" },
  atGlow: { glyph: "at-glow", line: "It strikes only while your floor glows" },
};

/** One part of a foe's intent as chips, each with its own words (a glyph and the engine's number). */
function chipsOf(p: PartView, i: IntentView): IntentChip[] {
  const said = (line: string) => `${i.name}: ${line}.`;
  switch (p.part) {
    case "hit": {
      const strike: IntentChip = { glyph: "strike", n: p.perHit, times: p.hits, tip: said(p.hits > 1 ? `${p.hits} strikes of ${p.perHit}` : `a strike of ${p.perHit}`) };
      const marks = (p.flags ?? []).flatMap((f) => {
        const g = FLAG_GLYPH[f.split(":")[0]!];
        return g === undefined ? [] : [{ glyph: g.glyph, n: null, times: 1, tip: `${g.line}.` }];
      });
      return [strike, ...(p.hits > 1 ? [{ glyph: "twice", n: null, times: 1, tip: `It strikes ${p.hits === 2 ? "twice" : `${p.hits} times`}.` }] : []), ...marks];
    }
    case "mech":
      if (p.ev === "eat") return [{ glyph: "eat", n: p.n, times: 1, tip: said(p.text) }];
      if (p.ev === "grow") return [{ glyph: "grow", n: p.n, times: 1, tip: said(p.text) }];
      if (p.ev === "guard") return [{ glyph: "guard", n: null, times: 1, tip: said(p.text) }];
      return [{ glyph: "hidden", n: null, times: 1, tip: said(p.text) }];
    case "arrives":
    case "call":
      return [{ glyph: "call", n: p.arrivals.reduce((s, a) => s + a.count, 0), times: 1, tip: said(`${p.arrivals.map((a) => `${a.count} ${a.name}`).join(", ")} ${p.arrivals.reduce((s, a) => s + a.count, 0) === 1 ? "comes" : "come"} in`) }];
    case "status":
      return [{ glyph: p.status as string, n: p.stacks, times: 1, tip: said(`${p.stacks} ${p.status as string}${p.on === "you" ? " on you" : p.on === "self" ? " on itself" : " on its side"}`) }];
    default:
      return [{ glyph: "hidden", n: null, times: 1, tip: i.text }];
  }
}

/**
 * A foe's intent as chips over its head (L74: a symbol and a number; its words in a tooltip): a strike's number and
 * its marks (Through, Beckon, Gape, Twice, At glow), an Eat, a Grow, a guard, a Call. A dark foe's strike while the
 * floor does not glow is the unread stamp (the module's `intentHidden`, promise 24). The facts read the same function.
 */
export function foeIntent(e: EnemyView): Intent | null {
  if (e.intentHidden === true) return { chips: [], unread: true };
  const i = e.intent;
  if (i === null || i.hesitate) return null;
  return { chips: i.parts.flatMap((p) => chipsOf(p, i)), unread: false };
}

/** A foe's plate: its health and statuses, and its tooltip's line, its kind and its next move in words. */
export function foePlate(e: EnemyView, v: Model["view"]): PlateModel {
  const p = v?.encounter?.enemies.find((x) => x.uid === e.uid);
  const hp = p?.hp ?? e.hp;
  const next = e.intentHidden === true ? " Its next move is hidden." : e.intent === null ? "" : ` Next: ${e.intent.text}.`;
  return { figure: FIG.foe(e.uid as number), hp, maxHp: e.maxHp, block: 0, owner: "enemy", statuses: statusChips(p?.statuses ?? e.statuses), intent: foeIntent(e), tip: `${isHunter(e) ? "The hunter" : "A kin"}. Health ${hp} of ${e.maxHp}.${next}` };
}

/** Maren's plate: her health and her statuses (Inked, Away); Pelagic gives her no Block. */
export function heroPlate(o: Observation, enc: EncounterView, v: Model["view"]): PlateModel {
  const hp = v?.hp ?? o.run.hp;
  return { figure: FIG.hero, hp, maxHp: o.run.maxHp, block: 0, owner: "hero", statuses: statusChips(v?.encounter?.statuses ?? enc.statuses), intent: null, tip: `Health ${hp} of ${o.run.maxHp}. The hunt's strikes that pass your guards reach you.` };
}

/** A follower's marks under it: new (it joined this turn) and rested (it acted), each a glyph alone. */
export function followerChips(f: FollowerView): StatusChip[] {
  const out: StatusChip[] = [];
  if (f.isNew) out.push({ glyph: "new", n: 1, tip: "New: it joined this turn, so it may only guard or wait.", shown: "none" });
  else if (f.rested) out.push({ glyph: "rested", n: 1, tip: "Rested: it ate last round, so it waits this one.", shown: "none" });
  return out;
}

// ---- the hand ---------------------------------------------------------------------------------------------------------

/** A card in the hand as the page draws it: its face, its uid, and whether it can be played now. */
export type HandCard = CardFaceView & { readonly uid: number; readonly playable: boolean; readonly why: string | null };

/**
 * The hand and its piles as the replay has folded them (the presented view): a card leaves the hand when its play folds
 * and a drawn card comes in when its draw folds. A card is faced from the newest observation, else the page's, else the
 * deck; it can be played only as the newest observation says. Before the fight's first turn has folded in, nothing is
 * dealt and the piles' counts are not known (null, never 0).
 */
export function presentedHand(m: Pick<Model, "obs" | "shown" | "view">): { readonly hand: readonly HandCard[]; readonly draw: number | null; readonly discard: number | null } | null {
  const page = encounterOf(pageObs(m));
  if (page === null) return null;
  const newest = encounterOf(m.obs);
  const v = m.view?.encounter ?? null;
  const faces = new Map<number, CardFaceView>();
  for (const c of (m.obs ?? m.shown)!.run.deck) faces.set(c.uid as number, c);
  for (const h of page.hand) faces.set(h.uid as number, h);
  for (const h of newest?.hand ?? []) faces.set(h.uid as number, h);
  const now = new Map((newest?.hand ?? []).map((h) => [h.uid as number, h] as const));
  const uids = v === null ? [] : v.hand.map((h) => h.uid as number);
  const hand = uids.flatMap((uid) => {
    const f = faces.get(uid);
    const n = now.get(uid);
    return f === undefined ? [] : [{ ...f, uid, playable: n?.playable ?? false, why: n?.why ?? null }];
  });
  if (v === null || v.turn === 0) return { hand, draw: null, discard: null };
  return { hand, draw: v.unseen.length + v.window.length, discard: v.discard.length };
}

// ---- the stage ----------------------------------------------------------------------------------------------------------

/** The bible's turn on the Bottom: from its map row on, a fight there stands among the whale's ribs (skin/places.ts `bottomPlate`). */
function pastTheTurn(o: Observation): boolean {
  const map = o.run.map;
  const at = map?.at ?? null;
  const row = map?.stops.find((s) => s.id === at)?.row ?? 0;
  const rows = map === undefined ? 0 : Math.max(0, ...map.stops.map((s) => s.row ?? 0));
  return rows > 0 && row >= Math.ceil(rows / 2);
}

/**
 * The fight's backdrop key (shape.tsx `ART.backdrop`): the act's depth, and its place: a boss's own (its figure's key,
 * which the stage and the skin read as a boss's place), the whale's ribs on the Bottom's lower half, else the depth's
 * fight.
 */
export function backdropOf(o: Observation, foes: readonly EnemyView[]): string {
  const depth: Depth = DEPTH_OF_ACT[o.run.act] ?? "blue";
  const hunter = foes.find(isHunter) ?? null;
  if (hunter !== null && isBoss(hunter)) return ART.backdrop(depth, figureOf("foe", hunter.enemy as string));
  return ART.backdrop(depth, depth === "bottom" && pastTheTurn(o) ? "ribs" : "fight");
}

/**
 * What the stage stands on a fight page (Views.stage): Maren, each follower at its place on the floor and each foe the
 * replay still shows, by their shape.tsx `FIG` ids, feet in the stage's own box, sized so the tallest reads at every
 * size (L57-figure-size). Null off a fight.
 */
export function sceneOf(m: Model, box: DesignBox, window?: Rect): StageScene | null {
  const at = layoutFor(m, box, window);
  const o = pageObs(m);
  if (at === null || o === null) return null;
  const { l, fall, foes } = at;
  const local = (p: Point): Point => ({ x: p.x - l.stage.x, y: p.y - l.stage.y });
  const figures: StageFigure[] = [
    { id: FIG.hero, art: ART.hero, faces: "right", feet: local(l.hero.feet), height: l.hero.height, weight: "medium", kind: "fighter", dark: false },
    ...fall.followers.map((f): StageFigure => {
      const p = followerPlace(l, f);
      return { id: FIG.follower(f.id), art: figureOf("follower", f.kind), faces: "right", feet: local(p.feet), height: p.height, weight: "small", kind: "fighter", dark: false };
    }),
    ...foes.map((e): StageFigure => {
      const p = foePlace(l, foes, e.uid as number);
      return { id: FIG.foe(e.uid as number), art: figureOf("foe", e.enemy as string), faces: "left", feet: local(p.feet), height: p.height, weight: weightOf(e.enemy as string), kind: "fighter", dark: e.intentHidden === true };
    }),
  ];
  return { rect: l.stage, backdrop: backdropOf(o, foes), figures, acting: null, bandTop: l.bandTop };
}
