// What the fight's page and its stage read off the model: the encounter, the hand as the replay folds it, where each
// foe stands now (ahead, alongside, or aboard a flatcar), the train's layout for the page's box, each figure's plate
// with its statuses, each foe's intent as chips (the train's words by their own glyphs), each car's chip, and the drop
// boxes a hand card is dragged onto. One layout for the stage and the table (layout.tsx), so a plate stands under its
// figure and a card's chip over its car.

import type { CardFaceView, EnemyView, EncounterView, IntentView, Observation, PartView, Statuses, View } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, FigureId, Intent, IntentChip, Legal, PlateModel, Rect, StatusChip, Weight } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { dataOf } from "../mechanics/train/data.ts";
import type { FlatcarView } from "../mechanics/train/words.ts";
import { faceWords } from "../mechanics/train/words.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { DROP_UNDER, INTENT, trainLayout } from "./layout.tsx";
import type { Aspect, CarSpot, FoePlace, FoeSpot, LayoutInput, LtObs, LtView, Model, Paint, Shape, TrainLayout } from "./shape.tsx";
import { ART, DROP, FIG, cardKind, layKey, liftKey, pageObs, troubleOf } from "./shape.tsx";

/**
 * A marked card's car words: its Coupled face at its tier. The early slice read them where the car will stand
 * (train/words.ts `carWords` with a `Place`, commit 8134389e3), which the trunk's module does not have yet: ask
 * T7-car-words to gameplay. Until it lands the line is the face's words wherever the car stands; `place` is kept so the
 * swap back is the import alone.
 */
function carWords(_game: typeof game, kind: string, tier: number, _place: { readonly flatcar: number; readonly coupled: readonly number[] }): string | null {
  const d = dataOf(game)(kind);
  return d === null ? null : faceWords(d.coupled[tier > 0 ? 1 : 0], "coupled", trainTuning(game));
}

export const HERO: FigureId = FIG.hero;
export const enemyId = FIG.foe;

/** The encounter a page draws: its observation's, or null off a fight. */
export function encounterOf(o: Pick<LtObs, "inner"> | Observation | null): EncounterView | null {
  const inner = o === null ? null : "inner" in o ? o.inner : o;
  return inner !== null && inner.screen.view === "encounter" ? inner.screen : null;
}

/** A card in the hand as the page draws it: its face, and whether it can be played now. */
export type HandCard = CardFaceView & { readonly uid: number; readonly playable: boolean };

type Faced = CardFaceView & { readonly uid: number };

/**
 * The hand and its piles as the replay has folded them (the presented view), without the cards marked to lay: a marked
 * card stands on its flatcar, out of the hand, until the whistle or a lift. A card leaves the hand when its discard
 * folds and a drawn card comes in when its draw folds. A card is faced from the newest observation, else the page's,
 * else the deck; it can be played only as the newest observation says.
 */
export function presentedHand(m: Pick<Model, "obs" | "shown" | "view">): { readonly hand: readonly HandCard[]; readonly draw: number | null; readonly discard: number | null } | null {
  const page = encounterOf(pageObs(m));
  if (page === null) return null;
  const newest = encounterOf(m.obs);
  const v = m.view?.inner.encounter ?? null;
  const faces = new Map<number, Faced>();
  for (const c of (m.obs ?? pageObs(m))!.inner.run.deck) faces.set(c.uid as unknown as number, c as unknown as Faced);
  for (const h of page.hand) faces.set(h.uid as unknown as number, h as unknown as Faced);
  for (const h of newest?.hand ?? []) faces.set(h.uid as unknown as number, h as unknown as Faced);
  const playable = new Map((newest?.hand ?? []).map((h) => [h.uid as unknown as number, h.playable]));
  const marked = new Set((m.view?.lays ?? []).map((l) => l.card));
  // Until the replay has folded the fight's start in, nothing is dealt.
  const uids = v === null ? [] : v.hand.map((h) => h.uid as unknown as number).filter((uid) => !marked.has(uid));
  const hand = uids.flatMap((uid) => {
    const f = faces.get(uid);
    return f === undefined ? [] : [{ ...f, uid, playable: playable.get(uid) ?? false }];
  });
  // Before the fight's first turn has folded in, the piles are not dealt yet: their counts are not known, not 0.
  if (v === null || v.turn === 0) return { hand, draw: null, discard: null };
  return { hand, draw: v.unseen.length, discard: v.discard.length };
}

/** How heavy a foe moves, by its role. */
export function weightOf(def: string): Weight {
  const role = game.content.enemies[def as keyof typeof game.content.enemies]?.role;
  return role === "boss" ? "boss" : role === "elite" ? "heavy" : "medium";
}

/** The foes the page draws: the encounter's, those the replay still shows standing, in board order. */
export function standingFoes(m: Pick<Model, "obs" | "shown" | "view">): readonly EnemyView[] {
  const enc = encounterOf(pageObs(m));
  const v = m.view?.inner.encounter ?? null;
  if (enc === null || v === null) return [];
  return enc.enemies.filter((e) => v.enemies.some((x) => x.uid === e.uid));
}

/** Where a foe stands now: on the flatcar the presented view boards it on, else where its kind's trouble comes from (one that boards stands alongside until it does). */
export function placeOf(e: Pick<EnemyView, "uid" | "enemy">, view: Pick<LtView, "boarders"> | null): FoePlace {
  for (const [n, uid] of Object.entries(view?.boarders ?? {})) if (uid === (e.uid as unknown as number)) return { at: "aboard", flatcar: Number(n) };
  const t = troubleOf(String(e.enemy));
  return { at: t === "ahead" ? "ahead" : "alongside" };
}

/** The flatcars the page counts: the observation's train (a fight's page); 0 off a fight. */
export const flatcarsOf = (o: LtObs | null): number => o?.fight?.train.flatcars.length ?? 0;

/**
 * What the layout is made from on this page, or null off a fight. Until the replay has folded the fight in, the train
 * stands bare and no foe stands (the page draws its parts in their places; the stage stands nothing yet).
 */
export function layoutInputOf(m: Pick<Model, "obs" | "shown" | "view">): LayoutInput | null {
  const o = pageObs(m);
  if (o === null || o.fight === null || encounterOf(o) === null) return null;
  const n = flatcarsOf(o);
  const deckOf = m.obs ?? o;
  const cars: Record<string, string> = {};
  for (let f = 1; f <= n; f++) {
    const uid = m.view?.cars[String(f)];
    const kind = uid === undefined ? null : cardKind(deckOf.inner, uid);
    cars[String(f)] = kind === null ? ART.empty : ART.car(kind);
  }
  const foes = standingFoes(m).map((e) => ({ uid: e.uid as unknown as number, kind: String(e.enemy), place: placeOf(e, m.view) }));
  return { flatcars: n, cars, foes };
}

/** The train's layout for the page's box, or null off a fight. */
export function layoutOfModel(m: Pick<Model, "obs" | "shown" | "view">, box: DesignBox, aspect: Aspect): TrainLayout | null {
  const input = layoutInputOf(m);
  return input === null ? null : trainLayout(box, input, aspect);
}

// ---- drops --------------------------------------------------------------------------------------------------------

/** Where a card with no target is dropped: the stage over the band and under the bar. */
export function stageDrop(l: Pick<TrainLayout, "bar" | "bandTop" | "stage">): Rect {
  return { x: l.stage.x, y: l.bar.h, w: l.stage.w, h: l.bandTop - l.bar.h };
}

/** The stage's aim (`data-aim="stage"`): a box of the stage at its left over the band, its middle on no flatcar's drop. */
export const STAGE_AIM = { w: 96, h: 48 } as const;

/**
 * Where a drag aims to play a card with no target (the gesture table's `to`): the stage at its left, over the band. The
 * whole stage takes such a card, a foe's place included, but its middle often holds a flatcar, where a drop lays it.
 */
export function stageAim(l: Pick<TrainLayout, "bandTop" | "stage">): Rect {
  return { x: l.stage.x, y: l.bandTop - STAGE_AIM.h, w: STAGE_AIM.w, h: STAGE_AIM.h };
}

/**
 * Where a card is dropped on a foe, never over a flatcar's drop or another foe's, so every drop's middle lies in its
 * own box alone and a drag to it lands there: a foe aboard takes its car's column, from its intent down to the car's
 * roof it stands on (its car's own lay starts there, layout.tsx); a foe ahead its own share of the line past the cowcatcher, from its intent to under the rail
 * (foes ahead standing close split the room between them); a foe alongside its figure and its plate, from under the
 * rail down to its plate, foes alongside standing close splitting the room between them at the middle of their feet.
 * Regression (early slice, verifier r2 finding 3): a foe alongside took only its plate's width, so a press on the
 * Heeler's body, wider than its plate, after picking a card up did nothing.
 */
export function foeDrop(l: Pick<TrainLayout, "cars" | "rail" | "foes" | "engine">, f: FoeSpot): Rect {
  const top = f.intent.y - INTENT.h;
  if (f.place.at === "aboard") {
    const car = l.cars[f.place.flatcar - 1];
    const trainTop = car?.drop.y ?? f.feet.y;
    const y = Math.min(top, trainTop - 24);
    return { x: car?.drop.x ?? f.plate.x, y, w: car?.drop.w ?? f.plate.w, h: trainTop - 1 - y };
  }
  if (f.place.at === "ahead") {
    const ahead = l.foes.filter((x) => x.place.at === "ahead").sort((a, b) => a.feet.x - b.feet.x);
    const i = ahead.indexOf(f);
    const left = i <= 0 ? f.box.x : (ahead[i - 1]!.feet.x + f.feet.x) / 2;
    const right = i === ahead.length - 1 ? Math.min(f.box.x + f.box.w, l.engine.box.x - 1) : (f.feet.x + ahead[i + 1]!.feet.x) / 2;
    const bottom = l.rail + DROP_UNDER;
    return { x: left, y: top, w: Math.max(8, right - left), h: bottom - top };
  }
  // From under the rail, whatever its intent (an intent under the row of plates, layout.tsx, stands over the figure);
  // where its figure stands up over the rail, from its head, as far up as leaves each flatcar's middle to the flatcar.
  // Regression (T7 r1 p1, first-timer 2): at 1024 by 768 a Heeler's head stood over flatcar 1's wheels, and a card
  // dropped on the dog's head was laid on the flatcar.
  const carMiddle = Math.max(0, ...l.cars.map((c) => c.drop.y + c.drop.h / 2));
  const y = Math.min(l.rail + DROP_UNDER + 1, Math.max(f.box.y, carMiddle + 2));
  const along = l.foes.filter((x) => x.place.at === "alongside").sort((a, b) => a.feet.x - b.feet.x);
  const i = along.indexOf(f);
  const left = i <= 0 ? Math.min(f.box.x, f.plate.x) : (along[i - 1]!.feet.x + f.feet.x) / 2;
  const right = i === along.length - 1 ? Math.max(f.box.x + f.box.w, f.plate.x + f.plate.w) : (f.feet.x + along[i + 1]!.feet.x) / 2;
  return { x: left, y, w: Math.max(8, right - left), h: f.plate.y + f.plate.h - y };
}

/** Every drop of the page in the order it is drawn (the last drawn takes a point two share): the stage, the flatcars, the foes. */
export function dropsOf(l: TrainLayout): readonly { readonly name: string; readonly rect: Rect }[] {
  return [{ name: DROP.stage, rect: stageDrop(l) }, ...l.cars.map((c) => ({ name: DROP.flatcar(c.flatcar), rect: c.drop })), ...l.foes.map((f) => ({ name: DROP.foe(f.uid), rect: foeDrop(l, f) }))];
}

// ---- plates, statuses and intents ---------------------------------------------------------------------------------

/** A status's words for its tooltip, by its behaviour in the game's table. */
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
    const shown = game.words?.statusCounts?.[k];
    return [{ glyph: k, n, tip: def === undefined ? k : (STATUS_LINE[def.behaviour] ?? def.name), ...(shown === undefined ? {} : { shown }) }];
  });
}

const statusName = (id: string): string => (game.statuses ?? []).find((d) => d.id === id)?.name ?? id;

/** The train's words in an intent (an enemy's word to the train), each by its own glyph: what it does to the train. */
export function trainGlyph(ev: string): string {
  if (ev === "drag") return "drag";
  if (ev.startsWith("board:")) return "board";
  if (ev === "hook" || ev === "pull") return ev;
  if (ev === "town") return "build";
  return "act";
}

/**
 * What a foe's word to the train does, as a person would say it in an intent's tooltip: the train module's own clause
 * (mechanics/train/foes.ts `enemyOpText`) said plainly where the cold read found it did not read (T7 r1,
 * words.cold-read-list: "lays 2 Drag", "boards your rear car", "hooks your rear car"); the claim is the same.
 */
export function trainLine(ev: string, n: number, text: string): string {
  if (ev === "drag") return `adds ${n} Drag to your train`;
  if (ev === "hook") return "hooks your rear car off the train";
  const board = /^boards your (.+) car$/.exec(text);
  if (ev.startsWith("board:") && board !== null) return `climbs onto your ${board[1]} car`;
  return text;
}

/** One part of an intent as a chip, with its own words: the move's name and what this part does, never the others'. */
function chipOf(p: PartView, i: IntentView): IntentChip {
  const said = (line: string) => `${i.name}: ${line}.`;
  switch (p.part) {
    case "hit":
      return { glyph: "hit", n: p.perHit, times: p.hits, tip: said(p.hits > 1 ? `${p.hits} hits of ${p.perHit}` : `${p.perHit} damage`) };
    case "block":
      return { glyph: "guard", n: p.amount, times: 1, tip: said(p.to === "self" ? `gains ${p.amount} Block` : `gives ${p.amount} Block to the foe beside it`) };
    // T7 r1's cold read (words.cold-read-list): "Snap: 1 Strength on itself." read wrong to three readers of three.
    case "status":
      return { glyph: p.status, n: p.stacks, times: 1, tip: said(p.on === "you" ? `puts ${p.stacks} ${statusName(p.status)} on you` : p.on === "self" ? `gains ${p.stacks} ${statusName(p.status)}` : `gives every foe ${p.stacks} ${statusName(p.status)}`) };
    case "arrives":
    case "call":
      return { glyph: "arrive", n: p.arrivals.length, times: 1, tip: said(`${p.arrivals.length} more come in`) };
    case "flees":
      return { glyph: "flee", n: null, times: 1, tip: said("runs off") };
    case "heal":
      return { glyph: "act", n: p.amount, times: 1, tip: said(`heals ${p.amount}`) };
    case "mend":
      return { glyph: "health", n: p.amount, times: 1, tip: said(p.who === "self" ? `mends ${p.amount}` : `mends ${p.name} ${p.amount}`) };
    case "junk":
      return { glyph: "act", n: null, times: 1, tip: said(`puts ${p.name} into your ${p.to === "discard" ? "discard pile" : "draw pile"}`) };
    case "card":
      return { glyph: "act", n: null, times: 1, tip: said(`puts ${p.name} into your hand`) };
    case "mech":
      return { glyph: trainGlyph(p.ev), n: p.n > 0 ? p.n : null, times: 1, tip: said(trainLine(p.ev, p.n, p.text)) };
    default:
      return { glyph: "act", n: null, times: 1, tip: i.text };
  }
}

/** A foe's intent as chips, each with its own part's words as its tooltip; the unread stamp when intents are hidden. */
export function intentOf(i: IntentView | null, hidden: boolean): Intent | null {
  if (hidden) return { chips: [], unread: true };
  if (i === null) return null;
  return { chips: i.parts.map((p) => chipOf(p, i)), unread: false };
}

type Presented = NonNullable<View["encounter"]>;

export function heroPlate(o: Observation, enc: EncounterView, v: Presented | null, hp: number): PlateModel {
  return { figure: HERO, hp, maxHp: o.run.maxHp, block: v?.block ?? enc.block, owner: "hero", statuses: statusChips(v?.statuses ?? enc.statuses), intent: null, tip: `Daisy. Health ${hp} of ${o.run.maxHp}.` };
}

/** A foe's plate: its numbers, and its tooltip's line, its health and its next move. */
export function enemyPlate(e: EnemyView, v: Presented | null, hidden: boolean): PlateModel {
  const p = v?.enemies.find((x) => x.uid === e.uid);
  const hp = p?.hp ?? e.hp;
  const next = e.intent === null ? "" : hidden ? " Its next move is hidden." : ` Next: ${e.intent.text}.`;
  return { figure: enemyId(e.uid as unknown as number), hp, maxHp: e.maxHp, block: p?.block ?? e.block, owner: "enemy", statuses: statusChips(p?.statuses ?? e.statuses), intent: intentOf(e.intent, hidden), tip: `Health ${hp} of ${e.maxHp}.${next}` };
}

// ---- the train's cards --------------------------------------------------------------------------------------------

const cardData = dataOf(game);

/** A card's paint, by its kind (the card's `mech.train.paint`), or null. */
export function paintOf(kind: string | null): Paint | null {
  return kind === null ? null : (cardData(kind)?.paint ?? null);
}

/** One card drawn on the train: coupled on its car, or marked to lay there at the whistle. */
export type TrainCard = {
  readonly uid: number;
  readonly kind: string | null;
  readonly name: string;
  /** What its car does (the train's own line for it), or why it sits out; "" where the page has none yet. */
  readonly line: string;
  readonly paint: Paint | null;
  readonly sits: FlatcarView["sits"];
};

/** What a flatcar holds as the page draws it: the card coupled there, the card marked to lay there, and whether it fires next. */
export type FlatcarCards = { readonly flatcar: number; readonly coupled: TrainCard | null; readonly marked: (TrainCard & { readonly lift: ActionKey | null }) | null; readonly next: boolean };

/** A card's name as the screen shows it, from the newest deck, else the page's. */
function nameOf(m: Pick<Model, "obs" | "shown">, uid: number): string {
  for (const o of [m.obs, pageObs(m)]) {
    const c = o?.inner.run.deck.find((x) => (x.uid as unknown as number) === uid);
    if (c !== undefined) return c.name;
  }
  return "a card";
}

/** The flatcar the next fire of the marked whistle comes from (the forecast's first), or null. */
export function nextToFire(o: LtObs | null): number | null {
  const f = o?.fight?.forecast?.[0];
  return f === undefined ? null : f.at + 1;
}

/**
 * Every flatcar's cards as the page draws them: the card the presented view couples there (its line and whether it
 * sits out from the observation that holds it), the card marked to lay there (with its lift's key while legal), and the
 * ring of the next to fire.
 */
export function flatcarCards(m: Pick<Model, "obs" | "shown" | "view" | "legal">): readonly FlatcarCards[] {
  const o = pageObs(m);
  const n = flatcarsOf(o);
  const next = nextToFire(m.obs);
  const views = [m.obs?.fight?.train.flatcars ?? [], o?.fight?.train.flatcars ?? []];
  const deck = (m.obs ?? o)?.inner ?? null;
  const card = (uid: number): Omit<TrainCard, "line" | "sits"> => {
    const kind = deck === null ? null : cardKind(deck, uid);
    return { uid, kind, name: nameOf(m, uid), paint: paintOf(kind) };
  };
  // The flatcars coupled once the whistle couples the marked lays: where a marked card's car is read (its line).
  const atWhistle = [...Object.entries(m.view?.cars ?? {}).flatMap(([f, uid]) => (uid === undefined ? [] : [Number(f)])), ...(m.view?.lays ?? []).map((l) => l.flatcar)];
  const tierOf = (uid: number): number => deck?.run.deck.find((x) => (x.uid as unknown as number) === uid)?.tier ?? 0;
  return Array.from({ length: n }, (_, i) => {
    const f = i + 1;
    const uid = m.view?.cars[String(f)];
    const held = views.map((vs) => vs.find((x) => x.flatcar === f && x.card?.uid === uid)).find((x) => x !== undefined) ?? null;
    const coupled: TrainCard | null = uid === undefined ? null : { ...card(uid), line: held?.chip ?? "", sits: held?.sits ?? null };
    const lay = m.view?.lays.find((l) => l.flatcar === f) ?? null;
    const lift = lay === null ? null : (m.legal.find((l) => l.key === liftKey(lay.card))?.key ?? null);
    const laid = lay === null ? null : card(lay.card);
    const line = laid === null || laid.kind === null ? "" : (carWords(game, laid.kind, tierOf(laid.uid), { flatcar: f, coupled: atWhistle }) ?? "");
    const marked = laid === null ? null : { ...laid, line, sits: null, lift };
    return { flatcar: f, coupled, marked, next: next === f };
  });
}

/** The lay of a card on a flatcar, where it is legal now. */
export function layOf(legal: readonly Legal<Shape>[], card: number, flatcar: number): ActionKey | null {
  const key = layKey({ card, flatcar });
  return legal.find((l) => l.key === key)?.key ?? null;
}

/** The flatcars a hand card can be laid on now. */
export function laysOf(legal: readonly Legal<Shape>[], card: number): readonly { readonly key: ActionKey; readonly flatcar: number }[] {
  return legal.flatMap((l) => (l.action.t === "lay" && l.action.card === card ? [{ key: l.key, flatcar: l.action.flatcar }] : []));
}

/** The plays of a hand card: each key with its target (null: none). */
export function playsOf(legal: readonly Legal<Shape>[], uid: number): readonly { readonly key: ActionKey; readonly target: number | null }[] {
  return legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "play" && l.action.action.card === uid ? [{ key: l.key, target: l.action.action.target as number | null }] : []));
}

/** The end of the turn the page offers: END TURN (the marked lays, no highball) and HIGHBALL (with it), each by its key. */
export function endsOf(legal: readonly Legal<Shape>[]): { readonly endTurn: ActionKey | null; readonly highball: ActionKey | null } {
  const ends = legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "endTurn" ? [{ key: l.key, hb: l.action.action.payload.endsWith(":hb") }] : []));
  return { endTurn: ends.find((e) => !e.hb)?.key ?? null, highball: ends.find((e) => e.hb)?.key ?? null };
}

/**
 * What a drop of a hand card means: the lay on that flatcar, the play at that foe, and a play with no target wherever
 * on the stage it is dropped, a foe's place included (as the client template's); null for none.
 */
export function dropKey(legal: readonly Legal<Shape>[], card: number, target: string | null): ActionKey | null {
  if (target === null) return null;
  const flat = /^flatcar:([1-9][0-9]*)$/.exec(target);
  if (flat !== null) return layOf(legal, card, Number(flat[1]));
  return playsOf(legal, card).find((p) => (p.target === null ? true : DROP.foe(p.target) === target))?.key ?? null;
}

/** A car's spot by flatcar. */
export const carSpot = (l: TrainLayout, flatcar: number): CarSpot | undefined => l.cars[flatcar - 1];
