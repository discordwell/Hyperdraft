// What the views and the stage read off the model: the fight's figures by id ("player", "e<uid>": one id for each place,
// the same all fight, as a stage of the game's own reads them; game.ts `Theatre`), where each stands in the design box,
// its plate (health, Block, statuses) and its intent as chips, and a card's face. One layout for the stage and the
// table, so a plate always stands under its figure.

import type { CardFaceView, EnemyView, EncounterView, IntentView, Observation, PartView, Statuses, View } from "../../../packages/core/src/index.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import type { CardFace, DesignBox, FigureId, Intent, IntentChip, PlateModel, Point, Rect, StatusChip, Weight } from "../../../packages/shell/src/game.ts";
import type { HandLay } from "../../../packages/shell/src/ui/hand/lay.ts";
import type { MarkRule } from "../../../packages/shell/src/ui/hand/marks.ts";
import { marksOf } from "../../../packages/shell/src/ui/hand/marks.ts";
import { NOTHING } from "../content/foe.ts";
import { game } from "../content/index.ts";
import { art } from "./art.tsx";
import type { Count } from "./engine.tsx";
import { glyphs, markOf, wordGlyph } from "./glyphs.tsx";
import type { Body, Placed } from "./stand.ts";
import { hangs, sleeperAt, standing } from "./stand.ts";
import { glyphOf, spokenText, terms } from "./pack.tsx";

export const HERO: FigureId = "player";
export const enemyId = (uid: number): FigureId => `e${uid}`;

export type Layout = {
  readonly bar: Rect;
  /** Where the page's parts stand: the frame's window, or the whole page under the bar. */
  readonly window: Rect;
  readonly stage: Rect;
  /** Where the hand's band starts. */
  readonly bandTop: number;
  readonly hand: Rect;
  /** A card's size in the hand, and the least width its rules are read at; narrower, it is its name and its marks. */
  readonly cards: HandLay;
  /** Everywhere a card may be let go over the table: from the bar down to the hand's band, the plates among it. */
  readonly ground: Rect;
  readonly figures: readonly Placed[];
  /** The row of the limit: its middle, its top and how high it is. At the top of the room: over the hand the card one looks at stood on the very lights it would put out. On a phone it is in the bar. */
  readonly limit: { readonly x: number; readonly y: number; readonly h: number };
  /** The open sack: its left side, its foot and its width. */
  readonly sack: { readonly x: number; readonly foot: number; readonly w: number };
  /** Where a present that is taken up is held, and how wide it is there. */
  readonly held: Point & { readonly w: number };
  /** How wide the column of UNDO and END TURN is, and how high a pile's button. */
  readonly end: number;
  readonly pile: number;
  /** How large the signs over a foe's head are, and its name. */
  readonly signs: number;
  readonly name: number;
};

/** What a card gives, as its words say it, for a hand too large for the words. Each status is found by the game's name for it. */
const MARKS: readonly MarkRule[] = [
  { find: /deal (\d+) damage(?: (\d+) times)?/i, glyph: "hit", text: (m) => (m[2] === undefined ? m[1]! : `${m[1]}×${m[2]}`) },
  { find: /gain (\d+) Block/i, glyph: "guard" },
  { find: /draw (\d+) card/i, glyph: "draw" },
  { find: /gain (\d+) energy/i, glyph: "energy" },
  ...(game.statuses ?? []).map((s) => ({ find: new RegExp(`(\\d+) ${s.name}\\b`), glyph: s.id })),
];

/** The run bar's height on a page with no dress. */
export const BAR_H = 36;

/** The sizes of the fight on a desk and on a phone on its side, where the limit is in the bar and all is closer. */
const DESK = { bar: BAR_H, cards: { h: 194, w: 158, whole: 140 }, foot: 12, left: 118, right: 226, plate: 70, plateW: 216, name: 20, top: 120, limit: 54, him: 340, hero: 0.235, least: 330, sack: 184, signs: 1.6, pile: 50, reach: 124 } as const;
const PHONE = { bar: 48, cards: { h: 122, w: 104, whole: 140, raised: 0 }, foot: 6, left: 92, right: 148, plate: 32, plateW: 150, name: 16, top: 36, limit: 40, him: 150, hero: 0.23, least: 170, sack: 112, signs: 1, pile: 46, reach: 74 } as const;

/**
 * The fight's layout for a box and the enemies standing now, left to right. The limit hangs at the top; from the floor line down: the plates and the
 * hand. `framed`: the window and the bar's height of a game with a frame (dress.tsx).
 */
export function layoutOf(box: DesignBox, enemies: readonly Body[], framed: { readonly window: Rect; readonly bar: number } | null = null): Layout {
  const { w: W, h: H } = box.size, phone = box.form === "phone", D = phone ? PHONE : DESK;
  const bar: Rect = { x: 0, y: 0, w: W, h: framed?.bar ?? D.bar };
  const win: Rect = framed?.window ?? { x: 0, y: bar.h, w: W, h: H - bar.h };
  const { w } = win;
  const hand: Rect = { x: win.x + D.left, y: win.y + win.h - D.cards.h - D.foot, w: w - D.left - D.right, h: D.cards.h };
  const bandTop = hand.y - 8;
  const plateY = bandTop - D.plate - 4;
  const floor = plateY - D.name - 4;
  const room = floor - win.y - D.top;
  const heroX = win.x + Math.max(D.least, w * D.hero), heroH = Math.min(D.him, room), krampus = enemies.some((e) => e.enemy.startsWith("krampus_")), wide = w * 0.86;
  const hero: Placed = { id: HERO, art: "hero", feet: { x: heroX, y: floor }, height: heroH, width: heroH * 0.64, left: heroX - heroH * 0.32, plate: { x: Math.round(heroX - D.plateW / 2), y: plateY, w: D.plateW, h: D.plate }, intent: { x: heroX, y: floor - heroH - 12 } };
  return {
    bar,
    window: win,
    stage: win,
    bandTop,
    hand,
    cards: D.cards,
    ground: { x: win.x, y: win.y, w, h: bandTop - win.y },
    // They end where the place of whoever sleeps there begins, behind them at the right (stand.ts `sleeperAt`): one sees who one has come for. What hangs over somebody hides nobody, and Krampus has the last roof to himself.
    figures: [hero, ...standing(enemies, { from: krampus ? win.x + w * 0.56 : heroX + D.reach, to: win.x + (krampus || hangs(enemies.at(-1)?.enemy) ? wide : Math.min(wide, sleeperAt(w, floor, heroH / DESK.him).x)), edge: win.x + w - 16, floor, room, ceiling: win.y + D.top, plateY, plateH: D.plate, u: D.him / DESK.him })],
    limit: phone ? { x: w * 0.36, y: 4, h: D.limit } : { x: win.x + w / 2, y: win.y + 8, h: D.limit },
    sack: { x: win.x + (phone ? 6 : 14), foot: floor + (phone ? 10 : 24), w: D.sack },
    held: phone ? { x: heroX + 34, y: win.y + 6, w: 140 } : { x: heroX + 50, y: win.y + 80, w: 210 },
    end: D.right - (phone ? 18 : 40),
    pile: D.pile,
    signs: D.signs,
    name: D.name,
  };
}

/** The encounter the page draws: the presented observation's. */
export function encounterOf(o: Observation | null): EncounterView | null {
  return o !== null && o.screen.view === "encounter" ? o.screen : null;
}

/** A card in the hand as the page draws it: its face, and whether it can be played now. */
type HandFace = CardFaceView & { readonly uid: number; readonly playable: boolean; /** Why it cannot be played now, by the module. */ readonly why?: string | null };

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
const saysOf = (id: string): string => terms.terms.find((t) => t.id === id)?.short ?? id;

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

/** The field a count's number is known by on the page and in the facts (counts.tsx, facts.tsx `truth`). */
export const countField = (id: string): string => `count:${id}`;

/** A foe's share of the counts the game's rule keeps on each foe, as marks for its plate. */
export const countChips = (counts: readonly Count[], foe: number): StatusChip[] =>
  counts.flatMap((c) => {
    const n = typeof c.n === "number" ? undefined : c.n[foe];
    return n === undefined || n === 0 ? [] : [{ glyph: c.id in glyphs ? c.id : "act", n, title: c.name, tip: c.says }];
  });

/** What a foe carries that changes from turn to turn (a tap, a door, a cord), as marks for its plate; what never changes stands in its words. */
const markChips = (e: EnemyView): StatusChip[] => (e.traits ?? []).flatMap((t) => { const m = markOf(t); return m === null ? [] : [{ glyph: m.glyph, n: m.n ?? 1, title: t.name, tip: t.says, ...(m.n === null ? { shown: "none" as const } : {}) }]; });
const alwaysOf = (e: EnemyView): string => (e.traits ?? []).filter((t) => markOf(t) === null).map((t) => ` ${t.name}: ${t.says}`).join("");

/** What a part says of which nothing comes now, with what joins it to the rest. */
const BARE = new RegExp(`(,? and |, )${NOTHING}`);
/** A foe's move in words. The engine writes a bare hit as the sign shows it ("Fails 13", "Snaps 4x5"). */
export const moveSaid = (i: IntentView): string => (i.parts.length === 0 ? "nothing" : i.parts.length === 1 && (i.parts[0]!.part === "call" || i.parts[0]!.part === "arrives") ? comersOf(i.parts[0]!.arrivals) : i.text.replace(BARE, "").replace(/ (\d+)(?:x(\d+))?$/, (_, n: string, times?: string) => (times === undefined ? `: ${n} damage` : `: ${times} hits of ${n}`)));

/** Of one that does not get to its move, if the turn ends as it is: a Meeting that gets up and leaves, an icicle somebody else breaks off. The engine gives such a move with every number at 0. */
const NEVER = { falls: "It goes before its turn comes", closes: "The fight is over before its turn comes" } as const;
export const neverSaid = (i: IntentView): string | null => (i.nothing === "falls" || i.nothing === "closes" ? NEVER[i.nothing] : null);

/** A status's name for a tooltip. */
const statusName = (id: string): string => (game.statuses ?? []).find((d) => d.id === id)?.name ?? id;

/** Why no blow gets at a foe now, for a press on it. */
export const outOfReach = (e: EnemyView, all: readonly EnemyView[], hidden: readonly number[]): string | undefined =>
  e.enemy === "basket" ? "Shut till next turn"
    : hidden.includes(e.uid) ? "Gone till next turn"
      : e.enemy !== "cookie" && all.some((o) => o.enemy === "cookie") ? "Behind the banner" : undefined;

/** Who comes in: "One more Shoot". */
const comersOf = (all: readonly { readonly name: string; readonly count: number }[]): string => all.map((a, i) => `${a.count === 1 ? (i === 0 ? "One" : "one") : a.count} more ${a.name}`).join(", ");
/** The parts of a move something comes of now: one for whoever stands beside it is left out while nobody does. */
export const partsShown = (i: IntentView): readonly PartView[] => i.parts.filter((p) => !(p.part === "mech" && p.text === NOTHING));

/** One part of an intent as a chip, with its own words: the action's name and what this part does, never the others'. */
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
      return { glyph: "arrive", n: p.arrivals.length, times: 1, tip: `${comersOf(p.arrivals)}.` };
    case "flees":
      return { glyph: "flee", n: null, times: 1, tip: said("walks out") };
    case "heal":
      return { glyph: "act", n: p.amount, times: 1, tip: said(`heals ${p.amount}`) };
    case "mend":
      return { glyph: "health", n: p.amount, times: 1, tip: said(p.who === "self" ? `mends ${p.amount}` : `mends ${p.name} ${p.amount}`) };
    case "junk":
      return { glyph: "junk", n: null, times: 1, tip: said(`puts ${p.name} into your ${p.to === "discard" ? "discard pile" : "draw pile"}`) };
    case "card":
      return { glyph: "act", n: null, times: 1, tip: said(`puts ${p.name} into your hand`) };
    case "mech":
      // A word of the game's own rule: its number stands on the chip, since a player weighs it as they weigh a hit.
      return { glyph: wordGlyph(p.ev, p.by), n: p.n === 0 ? null : p.n, times: 1, tip: said(p.text) };
    default:
      // A part of the chassis's first game (a rival's meter, a story flag): the engine's sentence for the whole intent.
      return { glyph: "act", n: null, times: 1, tip: i.text };
  }
}

/**
 * An enemy's intent as chips, each with its own part's words as its tooltip (the X5 check, 2026-12-08: every chip said
 * the whole intent, "HIT / Brace: 3 damage and gains 4 Block" over the Block chip too); the unread stamp when intents
 * are hidden. No sign has a 0 for its number: one that does not get to its move has the sign of that, and a blow that counts up to
 * none yet is faint and says what it counts. Regression (test players, 25 December 2026): a Meeting about to leave hit for 0.
 */
export function intentOf(i: IntentView | null, hidden: boolean, also?: IntentView): Intent | null {
  if (hidden) return { chips: [], unread: true };
  if (i === null) return null;
  const never = neverSaid(i);
  if (never !== null) return { chips: [{ glyph: "gone", n: null, times: 1, tip: `${never}.` }], unread: false };
  const asItStands = (c: IntentChip, x: IntentView): IntentChip => (x.nothing === "noEffect" && c.n === 0 ? { ...c, n: null, times: 1, idle: true, tip: `${x.text}. As it stands, none.` } : c);
  return { chips: [i, ...(also === undefined ? [] : [also])].flatMap((x) => partsShown(x).map((p) => asItStands(chipOf(p, x), x))), unread: false };
}

/** The presented numbers of a figure, else the observation's. */
type Presented = NonNullable<View["encounter"]>;

/** The hero's plate. On his turn (`turn`) its bar is striped over the health that ending the turn now would cost him, and pointing at it says the number, or that it is only the least it can be. */
export function heroPlate(o: Observation, enc: EncounterView, v: Presented | null, hp: number, turn = false): PlateModel {
  const loses = Math.min(hp, Math.max(0, enc.incoming.lost));
  const least = enc.incoming.unknown.length > 0;
  const after = !turn ? "" : loses === hp ? " End the turn now and it is morning." : loses === 0 ? (least ? " Part of what ending the turn does is hidden from you." : " End the turn now and you lose none.") : ` End the turn now and ${hp - loses}${least ? " or less" : ""} are left.`;
  return { figure: HERO, page: "t:minutes", hp, maxHp: o.run.maxHp, block: v?.block ?? enc.block, owner: "hero", statuses: statusChips(v?.statuses ?? enc.statuses), intent: null, tip: `${hp} of ${o.run.maxHp} minutes are left of the night.${after}`, ...(turn && loses > 0 ? { soon: { hp, loses } } : {}) };
}

/**
 * A foe's plate: its numbers, and its tooltip's line in the game's words, its health and its next move (ask
 * T7-plate-tip: a plate's tooltip said its health alone, where the foe's own hover said its moves).
 */
export function enemyPlate(e: EnemyView, v: Presented | null, hidden: boolean, counts: readonly Count[] = [], also?: IntentView): PlateModel {
  const p = v?.enemies.find((x) => x.uid === e.uid);
  const hp = p?.hp ?? e.hp;
  const next = e.intent === null ? "" : hidden ? " Its next move is hidden." : neverSaid(e.intent) !== null ? ` ${neverSaid(e.intent)}.` : ` Next, ${moveSaid(e.intent)}${also === undefined ? "" : `, then ${moveSaid(also)}`}.`;
  return { figure: enemyId(e.uid), page: `e:${e.enemy}`, hp, maxHp: e.maxHp, block: p?.block ?? e.block, owner: "enemy", statuses: [...statusChips(p?.statuses ?? e.statuses), ...markChips(e), ...countChips(counts, e.uid)], intent: intentOf(e.intent, hidden, also), tip: `Health ${hp} of ${e.maxHp}.${next}${alwaysOf(e)}` };
}

/**
 * A card's face as the shell's frame draws it; an offered card (no uid) takes the one given. Its tier reads as core's
 * `tierMark` says (X4c): by the game's word in the title ("Pick (bluesilver)"), or by its "+" marks, the last of them
 * the frame's own mark, which stays outside the part of the title that shrinks.
 */
export function faceOf(c: CardFaceView & { readonly uid?: number }, uid: number = c.uid ?? 0): CardFace {
  const { word, plus } = c.tierMark;
  const text = spokenText(c.card, plus > 0 ? 1 : 0, c.text);
  // Its own picture once the art table has one (art.tsx `FINALS`), and until then what it does, as a sign.
  const picture = art.picture(`card/${c.card}`) === null ? null : `card/${c.card}`;
  return {
    uid,
    title: word !== null ? cardLabel(c) : `${c.name}${"+".repeat(Math.max(0, plus - 1))}`,
    text,
    marks: marksOf(text, MARKS),
    kind: c.type,
    rarity: c.rarity,
    art: picture,
    glyph: glyphOf(c.card, plus > 0 ? 1 : 0),
    cost: c.cost,
    upgraded: plus > 0,
  };
}
