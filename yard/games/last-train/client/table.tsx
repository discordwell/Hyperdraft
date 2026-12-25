// What the fight's page and its stage read off the model: the encounter, the hand as the replay folds it, where each
// foe stands now (ahead, alongside, or aboard a flatcar), the train's layout for the page's box, each figure's plate
// with its statuses, each foe's intent as chips (the train's words by their own glyphs), each car's chip, and the drop
// boxes a hand card is dragged onto. One layout for the stage and the table (layout.tsx), so a plate stands under its
// figure and a card's chip over its car.

import type { ActionId, CardDef, CardFaceView, EnemyDef, EnemyView, EncounterView, IntentView, MovesToCome, Observation, PartView, Statuses, View } from "../../../packages/core/src/index.ts";
import { cardLabel, cardTextAt, tierMark } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, FigureId, Intent, IntentChip, Legal, PlateModel, Rect, StatusChip, Weight } from "../../../packages/shell/src/game.ts";
import { PRESS } from "../content/foes.ts";
import { game } from "../content/index.ts";
import { HIRED } from "../content/keys.ts";
import { aimedAt } from "../mechanics/train/aim.ts";
import { flungAt } from "../mechanics/train/fling.ts";
import { dataOf } from "../mechanics/train/data.ts";
import { keptLine } from "../mechanics/train/foe-words/moon.ts";
import { foeTraitsSay, foeWordOf, traitsOf } from "../mechanics/train/foe-words/table.ts";
import { parsePayload } from "../mechanics/train/payload.ts";
import type { Bet } from "../mechanics/train/foe-words/bets.ts";
import { halfOf } from "../mechanics/train/foe-words/beside.ts";
import { changesAt } from "../mechanics/train/foe-words/bets.ts";
import type { FlatcarView } from "../mechanics/train/view.ts";
import { COMING_DOWN } from "../mechanics/train/view.ts";
import type { Arrives, FoeWork } from "../mechanics/train/forecast.ts";
import type { FoeCar, FoeData, FoeRole, Lever, StandingName } from "../mechanics/types.ts";
import { THROUGH, TRAIN } from "../mechanics/types.ts";
import { carWords } from "../mechanics/train/words.ts";
import { FOE_CAR, isFoeCar } from "../mechanics/train/foe-words/cars.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { foeOrder } from "../../../packages/wiki/src/behaviour.ts";
import type { Meant } from "../../../packages/wiki/src/registry.ts";
import { hasOwnCar } from "./art.tsx";
import type { MoonGlyph } from "./foe-signs.ts";
import { BET_SIGNS, TRAIT_SIGNS, foeSign, signNumber, traitNumber, traitSign } from "./foe-signs.ts";
import { RIDER_TALL, trainInFight } from "./road.tsx";
import { trainLayout } from "./layout.tsx";
import { carDrop, foeDrop, stageDrop } from "./held.ts";
import type { Place, Way } from "../../../packages/shell/src/ui/hand/plays.ts";
import { isPhoneLayout, phoneTrainLayout } from "./phone/fight.tsx";
import { daisyAfter, daisyAfterLine, foeAfter, foeAfterLine } from "./ahead.tsx";
import type { Aspect, CarSpot, FoePlace, FoeSpot, LayoutInput, LtObs, LtView, Made, Model, Paint, Shape, TrainLayout, TurnAhead } from "./shape.tsx";
import { ART, DROP, FIG, isHouse, isTakes, liftKey, moveOf, pageObs, troubleOf } from "./shape.tsx";

export const HERO: FigureId = FIG.hero;
export const enemyId = FIG.foe;

/** The encounter a page draws: its observation's, or null off a fight. */
export function encounterOf(o: Pick<LtObs, "inner"> | Observation | null): EncounterView | null {
  const inner = o === null ? null : "inner" in o ? o.inner : o;
  return inner !== null && inner.screen.view === "encounter" ? inner.screen : null;
}

/** A card in the hand as the page draws it: its face, whether it can be played now, and the health it takes for the energy she is short of. */
export type HandCard = CardFaceView & { readonly uid: number; readonly playable: boolean; readonly health?: number };

type Faced = CardFaceView & { readonly uid: number; readonly health?: number };

/**
 * The hand and its piles as the replay has folded them (the presented view): a card leaves the hand as its discard or its
 * lay folds, and a drawn card comes in when its draw folds. A card is faced from the newest observation, else the page's,
 * else the deck, else (one made in a fight that ends as it is drawn) the pack; it can be played only as the newest
 * observation says.
 */
export function presentedHand(m: Pick<Model, "obs" | "shown" | "view"> & Partial<Pick<Model, "made">>): { readonly hand: readonly HandCard[]; readonly draw: number | null; readonly discard: number | null } | null {
  const page = encounterOf(pageObs(m));
  if (page === null) return null;
  const newest = encounterOf(m.obs);
  const v = m.view?.inner.encounter ?? null;
  const faces = new Map<number, Faced>();
  for (const c of (m.obs ?? pageObs(m))!.inner.run.deck) faces.set(c.uid as unknown as number, c as unknown as Faced);
  for (const h of page.hand) faces.set(h.uid as unknown as number, h as unknown as Faced);
  for (const h of newest?.hand ?? []) faces.set(h.uid as unknown as number, h as unknown as Faced);
  const playable = new Map((newest?.hand ?? []).map((h) => [h.uid as unknown as number, h.playable]));
  // Until the replay has folded the fight's start in, nothing is dealt.
  const uids = v === null ? [] : v.hand.map((h) => h.uid as unknown as number);
  const hand = uids.flatMap((uid) => {
    const f = faces.get(uid) ?? madeFace(m.made?.[String(uid)]);
    return f === undefined ? [] : [{ ...f, uid, playable: playable.get(uid) ?? false }];
  });
  // Before the fight's first turn has folded in, the piles are not dealt yet: their counts are not known, not 0.
  if (v === null || v.turn === 0) return { hand, draw: null, discard: null };
  return { hand, draw: v.unseen.length, discard: v.discard.length };
}

const CARDS = game.content.cards as Readonly<Record<string, CardDef | undefined>>;

/** A card of the pack at a tier as no fight prints it: what an offer, the deck and the wiki show. */
export function viewAt(def: CardDef, tier: number): CardFaceView {
  const at = def.type === "junk" ? null : tier > 0 ? def.upgraded : def.base;
  const text = cardTextAt({ game, combat: null }, def, tier);
  return { card: def.id, name: def.name, type: def.type, rarity: def.rarity, cost: at?.cost ?? null, symbols: [], upgraded: tier > 0, tier, tierMark: tierMark(game, def, tier), text, upgrade: null };
}
/** The face of a card made in this fight. */
export function madeFace(made: Made[string] | undefined): CardFaceView | undefined {
  const def = made === undefined ? undefined : CARDS[made.card];
  return def === undefined ? undefined : viewAt(def, made!.tier);
}

/** How heavy a foe moves, by its role. */
export function weightOf(def: string): Weight {
  const role = game.content.enemies[def as keyof typeof game.content.enemies]?.role;
  return role === "boss" ? "boss" : role === "elite" ? "heavy" : "medium";
}

/** The encounter's foes with those the last step brought in whom it does not hold (`Model.brief`), in the order they came. */
export const foesOf = (enc: EncounterView, brief: readonly EnemyView[] = []): readonly EnemyView[] => {
  const more = brief.filter((b) => !enc.enemies.some((e) => e.uid === b.uid));
  return more.length === 0 ? enc.enemies : [...enc.enemies, ...more].sort((a, b) => (a.uid as number) - (b.uid as number));
};

/** The foes the page draws: the encounter's, those the replay still shows standing, in board order. */
export function standingFoes(m: Pick<Model, "obs" | "shown" | "view"> & Partial<Pick<Model, "brief">>): readonly EnemyView[] {
  const enc = encounterOf(pageObs(m));
  const v = m.view?.inner.encounter ?? null;
  if (enc === null || v === null) return [];
  return foesOf(enc, m.brief).filter((e) => v.enemies.some((x) => x.uid === e.uid));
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
 * A card on the train, from the newest deck, else the page's. Regression (a film, 2026-12-24): a card made for the fight
 * (a boxcar) is in no deck once the fight is over, and its small card stood empty through the fall of the boss.
 */
function deckCard(m: Pick<Model, "obs" | "shown">, uid: number): Observation["run"]["deck"][number] | undefined {
  const of = (o: LtObs | null) => o?.inner.run.deck.find((x) => (x.uid as unknown as number) === uid);
  return of(m.obs) ?? of(pageObs(m));
}
/** Its kind (shape.tsx `cardKind`), or null for one in neither. */
const kindOn = (m: Pick<Model, "obs" | "shown">, uid: number | undefined): string | null => {
  const c = uid === undefined ? undefined : deckCard(m, uid);
  return c === undefined ? null : String(c.card);
};

/**
 * What the layout is made from on this page, or null off a fight. Until the replay has folded the fight in, the train
 * stands bare and no foe stands (the page draws its parts in their places; the stage stands nothing yet).
 */
export function layoutInputOf(m: Pick<Model, "obs" | "shown" | "view"> & Partial<Pick<Model, "fallen" | "brief">>): LayoutInput | null {
  const o = pageObs(m);
  if (o === null || o.fight === null || encounterOf(o) === null) return null;
  const n = flatcarsOf(o);
  const cars: Record<string, string> = {};
  for (let f = 1; f <= n; f++) {
    const uid = m.view?.cars[String(f)];
    const kind = kindOn(m, uid);
    cars[String(f)] = kind === null ? ART.empty : kind === HIRED ? ART.flat : ART.car(kind);
  }
  const all = standingFoes(m).map((e) => ({ uid: e.uid as unknown as number, kind: String(e.enemy), place: placeOf(e, m.view) }));
  // A house on its way has no place until the model that makes room for it has gone.
  const crowded = all.filter((f) => f.place.at === "ahead").length > trainTuning(game).townModels;
  const standing = all.filter((f) => !(crowded && isUp(m.view, f.uid)));
  // Felled foes keep their places, in the order they stood (T7 r2 looker-screen 8, first-timer 3: a foe's fall moved the
  // rest, and a foe ahead's moved the whole train, in one step).
  // One that came on after a fall stands in the place it left.
  const fallen = m.fallen ?? [];
  const seat = (uid: number): number => { const f = fallen.find((x) => x.by === uid); return f === undefined ? uid : seat(f.uid); };
  // A place is empty once, whoever has stood there: where one after another falls in a step, those that have not come yet leave none.
  const taken = new Set(standing.map((f) => seat(f.uid)));
  const gone = fallen.filter((f) => !taken.has(seat(f.uid)) && !fallen.some((x) => x.uid === f.by)).map((f) => ({ uid: f.uid, kind: f.kind, place: placeOf({ uid: f.uid as never, enemy: f.kind as never }, null), gone: true as const }));
  // Before the first of them is folded in, the fight's own foes keep their places: the track, the train and Daisy's plate
  // stand from the start where they will with them.
  const coming = standing.length + fallen.length > 0 ? [] : (encounterOf(o)?.enemies ?? []).map((e) => ({ uid: e.uid as unknown as number, kind: String(e.enemy), place: placeOf(e, m.view), gone: true as const }));
  const foes = fallen.length === 0 ? [...standing, ...coming] : [...standing, ...gone].sort((a, b) => seat(a.uid) - seat(b.uid));
  const laden = Object.entries(m.view?.cars ?? {}).flatMap(([f, uid]) => {
    const kind = kindOn(m, uid);
    return kind !== null && kind !== HIRED && !hasOwnCar(kind) && Number(f) <= n ? [Number(f)] : [];
  });
  // A carriage that burns up leaves its place as it was until the step has played: a train that drew in at each of eight
  // would have the rest, and the cards over them, on the move the whole time.
  const held = (m.shown?.fight?.train.flatcars ?? []).flatMap((f) => (f.alight !== null && cars[String(f.flatcar)] === ART.empty ? [f.flatcar] : []));
  const runs = foes.flatMap((f) => (foeTable[f.kind]?.mech?.[TRAIN] as FoeData | undefined)?.beside ?? [])[0];
  const roof = Math.max(0, ...trainInFight(o, []).seated.flatMap(({ key, seat: at }) => (at === "back" ? [RIDER_TALL[key]] : [])));
  return { flatcars: n, cars, foes, ...(roof === 0 ? {} : { roof }), ...(laden.length === 0 ? {} : { laden }), ...(held.length === 0 ? {} : { held }), ...(runs === undefined ? {} : { beside: Math.max(1, Math.min(n, m.view?.beside ?? runs.n)) }) };
}

/** The train's layout for the page's box, or null off a fight. */
export function layoutOfModel(m: Pick<Model, "obs" | "shown" | "view"> & Partial<Pick<Model, "fallen" | "brief">>, box: DesignBox, aspect: Aspect): TrainLayout | null {
  const input = layoutInputOf(m);
  return input === null ? null : (box.form === "phone" ? phoneTrainLayout : trainLayout)(box, input, aspect);
}

// ---- drops --------------------------------------------------------------------------------------------------------

/** The stage's aim (`data-aim="stage"`): a box of the stage at its left over the band, its middle on no flatcar's drop. */
export const STAGE_AIM = { w: 96, h: 48 } as const;

/**
 * Where a drag aims to play a card with no target (the gesture table's `to`): the stage at its left, over the band. The
 * whole stage takes such a card, a foe's place included, but its middle often holds a flatcar, where a drop lays it.
 */
export function stageAim(l: Parameters<typeof stageDrop>[0]): Rect {
  const ground = stageDrop(l);
  return { x: ground.x, y: ground.y + ground.h - STAGE_AIM.h, w: STAGE_AIM.w, h: STAGE_AIM.h };
}

/**
 * How far past a carriage a card let go still lies on it, in design px: on the desk, and under a finger. Regression (a
 * player's run by finger, 2026-12-23): let go 8 px beside a carriage, a card meant for it was played at the one foe. No
 * nearer miss than that counts here (the shell's half a card, drag.ts `reachOf`): the carriages stand side by side and the
 * sky over them is free ground, and what is let go there goes home or is played (the owner, 2026-12-24).
 */
const SLIP = { desk: 10, phone: 16 } as const;
/**
 * And how far under one on the desk, where the open ground would take the card: over the track the wheels stand on. Regression
 * (a player's look, 2026-12-24): an empty carriage is drawn in the lowest 40 px of its place, so a hand that aims at it is soon
 * under it, and a Brace let go 13 or 20 px under it was played on the ground, 6 times in 8. On a phone the place ends with the
 * carriage: the card hangs over the finger there (phone/band.tsx `tabGhost`), which is by then well down the field.
 */
const UNDER = 24;

/** Every drop of the page in the order it is drawn (the last drawn takes a point two share): the stage, the flatcars, the foes. */
export function dropsOf(l: TrainLayout): readonly { readonly name: string; readonly rect: Rect }[] {
  return [{ name: DROP.stage, rect: stageDrop(l) }, ...l.cars.map((c) => ({ name: DROP.flatcar(c.flatcar), rect: c.drop })), ...l.foes.map((f) => ({ name: DROP.foe(f.uid), rect: foeDrop(l, f) }))];
}

/**
 * The places of the table a hand card can go besides the open ground: each carriage, where only a card let go right on it
 * or pressed onto it is laid, and each foe. `held`: the card held, by its name and the lays it has; `loaded`: the card on
 * each carriage that has one, by name. A foe takes a card where the mark round him is, and on no ground beside him: a card is
 * aimed at him, and let go anywhere else it "lies as before" (the owner, 2026-12-24). A foe on a carriage the card can't be laid on takes it on the carriage too.
 * Regression (a player's run, 2026-12-22): three Headbutts dropped on the carriage under the Brand Inspector went back to
 * the hand with no word why.
 */
export function placesOf(l: TrainLayout, held: { readonly name: string; readonly lays: ReturnType<typeof laysOf>; /** It is played on the open ground too. */ readonly ground?: boolean }, loaded: ReadonlyMap<number, string>, foeName: (uid: number) => string, /** The carriages that have taken a card this turn (shape.tsx `FightObs.took`). */ took: readonly number[] = []): readonly Place[] {
  const phone = isPhoneLayout(l);
  const near = phone ? SLIP.phone : SLIP.desk;
  return dropsOf(l).flatMap((d): readonly Place[] => {
    const car = l.cars.find((c) => DROP.flatcar(c.flatcar) === d.name);
    if (car !== undefined) {
      const on = loaded.get(car.flatcar);
      const over = held.lays.some((x) => x.flatcar === car.flatcar && x.over === true);
      // Slid up on a phone, a card hangs before the train while the finger is on the foes: over a carriage that is full it is as
      // good as over the ground. Were it refused there as on the desk, a full train would refuse it over most of the field. With
      // the finger itself on that carriage it goes home, as from a mouse, and as a tap there leaves it in the hand. Regression (a
      // player's look by finger, 2026-12-25): a Brace let go with the finger on a full carriage was played.
      const aloft = phone && held.ground === true && !over;
      const line = over ? `Couple ${held.name} here, and ${on ?? "its card"} comes back to your hand.` : `Couple ${held.name} here.`;
      const takes = held.lays.some((x) => x.flatcar === car.flatcar), own = carDrop(l, car.flatcar, takes || aloft);
      const rect = !phone && takes && held.ground === true ? { ...own, h: own.h + UNDER - near } : own;
      return [{ name: d.name, rect, says: `carriage ${car.flatcar}`, exact: true, near, ...(phone && held.ground === true ? { under: 0 } : {}), line, ...(on === undefined ? {} : { shut: took.includes(car.flatcar) ? "1 CARD A TURN" : "FULL", ...(aloft ? { shutUnder: "pointer" as const } : {}) }) }];
    }
    const foe = l.foes.find((f) => DROP.foe(f.uid) === d.name);
    if (foe === undefined) return [];
    const under = foe.place.at === "aboard" ? foe.place.flatcar : null;
    const deck = held.lays.some((x) => x.flatcar === under) ? undefined : l.cars.find((c) => c.flatcar === under)?.drop;
    return [{ name: d.name, says: foeName(foe.uid), ...(deck === undefined ? { rect: d.rect } : { rect: around(d.rect, deck), near }) }];
  });
}

/** The box round two. */
function around(a: Rect, b: Rect): Rect {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
}

// ---- plates, statuses and intents ---------------------------------------------------------------------------------

/** A status's words for its tooltip, by its behaviour in the game's table. */
const STATUS_LINE: Readonly<Record<string, string>> = {
  hitBonus: "Each of its hits deals that much more.",
  takesMore: "Every hit on it deals half again as much, for that many turns.",
  dealsLess: "Each of its hits deals a quarter less, for that many turns.",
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

const foeTable = game.content.enemies as Readonly<Record<string, { readonly name: string; readonly mech?: Readonly<Record<string, unknown>> } | undefined>>;

/** A foe kind's role on the train (content foes.ts `data.role`: the Hangman's engine, his hook car, the Town), or null. */
export function foeRole(kind: string): FoeRole | null {
  return (foeTable[kind]?.mech?.[TRAIN] as FoeData | undefined)?.role ?? null;
}

/** The name of the foe that plays a role, as a sentence says it in its middle ("the Hangman Express", "the Hook Car"). */
function roleName(role: FoeRole, otherwise: string): string {
  const name = Object.values(foeTable).find((e) => (e?.mech?.[TRAIN] as FoeData | undefined)?.role === role)?.name ?? otherwise;
  return /^the /i.test(name) ? name.replace(/^The /, "the ") : `the ${name}`;
}

/** What a foe has of its own, as the badge on its plate says it: a sign for each, and their rules. */
export type BadgeSign = (typeof TRAIT_SIGNS)[keyof typeof TRAIT_SIGNS] & { readonly n: number | string | null; /** What that comes to as the lever stands, where it changes. */ readonly then?: number; /** It is what happens as the lever stands. */ readonly lit?: true };
export type Badge = { readonly signs: readonly BadgeSign[]; readonly rules: readonly string[] };
const one = (name: string): string => (/^The /.test(name) ? name.replace(/^The /, "the ") : `${/^[AEIOU]/.test(name) ? "an" : "a"} ${name}`);
/**
 * A foe's badge from what it has of its own in this fight (`FightObs.foes`), or null for one with nothing. Regression (a
 * player's run on Hard, 2026-12-23): it was read off the foe's row, whose numbers are Regular's, so the Devil was said to
 * come back with 179 health and came with 210.
 */
export function badgeOf(data: FoeData | null | undefined, up = false, turn: Pick<TurnAhead, "beside" | "acts" | "light" | "arrives"> | null = null, uid: number | null = null): Badge | null {
  if (data == null) return null;
  // What it throws at half its health is said on its bar (`barMarkOf`).
  const { throws: _onItsBar, ...has } = data;
  // Regression (a stranger's look, 2026-12-24): beside a plate that said he would be at half his health, and so in the dark, his
  // sign promised the full moon that comes next in his order.
  const own = has.moon?.then === undefined || turn?.light == null ? has : { ...has, moon: { ...has.moon, then: turn.light } };
  const traits = traitsOf(own);
  const goes = turn?.acts.find((a) => a.comesBack !== undefined)?.comesBack ?? turn?.beside;
  // Those that leap in as the turn goes wait no more.
  const leap = own.behind === undefined ? [] : (turn?.arrives.filter((x) => x.inPlaceOf !== undefined) ?? []);
  const then = own.beside !== undefined && goes != null && goes !== own.beside.n ? { then: goes } : leap.length > 0 && leap.every((x) => x.sure) ? { then: own.behind! - leap.length } : {};
  // It moves before the Highball the lever stands at, or before the turn as it is laid out fells it; or its song gives back
  // some of what that takes of it.
  const first = turn?.acts.some((a) => a.foe === uid && a.during !== undefined) === true;
  const sung = turn?.acts.some((a) => a.foe === uid && a.sung !== undefined) === true;
  const says = up ? [COMING_DOWN] : foeTraitsSay(own, (k) => one(foeTable[k]?.name ?? k));
  return traits.length === 0 ? null : { signs: traits.map((t) => ({ ...traitSign(t, own), n: traitNumber(t, own), ...(t === "beside" || t === "behind" ? then : {}), ...(((t === "quick" || t === "parting") && first) || (t === "sings" && sung) ? { lit: true as const } : {}) })), rules: then.then === undefined ? says : [...says, `As the lever stands: ${then.then}.`] };
}

/**
 * A foe's own things where the replay has got to: the places beside it, how many wait behind it and the light of the moon
 * there change as the turn plays (shape.tsx `LtView`). `owes`: it is one that moves before it falls this turn (view.ts `TrainView.parting`); one
 * that began the turn with half its health or less has nothing of that. `sings`: it has a song still to sing (`TrainView.songs`).
 */
export function foeNow(data: FoeData | null | undefined, view: Pick<LtView, "beside" | "behind" | "moon"> | null, owes = false, sings = false): FoeData | null {
  if (data == null) return null;
  if (data.behind !== undefined && view?.behind != null) {
    const { behind: _all, ...rest } = data;
    return view.behind === 0 ? rest : { ...rest, behind: view.behind };
  }
  if (data.sings !== undefined && !sings) {
    const { sings: _sung, ...rest } = data;
    return rest;
  }
  if (data.parting !== undefined && !owes) {
    const { parting: _done, ...rest } = data;
    return rest;
  }
  if (data.beside !== undefined && view?.beside != null) return { ...data, beside: { ...data.beside, n: view.beside } };
  return data.moon !== undefined && view?.moon?.light != null ? { ...data, moon: { ...data.moon, now: view.moon.light } } : data;
}

/** Whether a foe was thrown and is not down on the line yet: nobody stands there, and nothing can hit it. */
export const isUp = (view: Pick<LtView, "thrown"> | null, uid: number): boolean => view?.thrown?.up === true && view.thrown.foe === uid;

/** Where the Queen changes her game, as a sentence says it (foe-words/bets.ts `changesAt`), and what the mark there on her bar is called while a bet of hers on damage stands. */
const TWO_THIRDS = "two thirds of her health";
export const HER_CHANGE = `At ${TWO_THIRDS}`;
/**
 * Where she changes her game and what she bets on from there, on every bet of hers on damage and on her plate.
 *
 * Regression (a stranger's look, 2026-12-24): what the train dealt after her move met her new bet and took her past the
 * place at once. That bet stands until she has paid it, and her box went on to say what she would do "once she is down to" it.
 */
const herPlace = ({ turns, missed }: Bet): string =>
  turns === null ? `Once she is down to ${TWO_THIRDS}, she bets on your Block instead.` : turns === 0 ? `At ${TWO_THIRDS} she bets on your Block, so this is her last bet on your damage.` : `${turns} more damage brings her to ${TWO_THIRDS}, and she bets ${missed} on your Block instead.`;
/**
 * What a foe that bets does turn by turn, on its plate. Regression (a stranger's look, 2026-12-24): she has one move in her
 * order, so her plate said that she does the same every turn, under the mark that says where she changes.
 */
const herGame = (bet: Bet): string => (bet.on === "block" ? "Each turn she bets on your Block." : `Each turn she bets on your damage. ${herPlace(bet)}`);
/** And the one on the Devil's, at his table, until his train has come back along hers. */
export const HIS_HALF = "At half his health";
/** And on his in the moon, until he has put it out. */
export const LAMP_OUT = "At half his health the moon goes out";
/** What a foe does once it is down to a part of its health: where on its bar that is, its sign, its number where it has one (the health of what is thrown), and its words. */
export type BarMark = { readonly hp: number; readonly glyph: string; readonly n: number | null; readonly title: string; readonly line: string };
/** The same of this foe, `bet` the bet of hers that stands; null for one that does nothing then, or has. */
export function barMarkOf(data: FoeData | null | undefined, maxHp: number, view: Pick<LtView, "thrown"> | null, bet: Bet | undefined): BarMark | null {
  if (bet?.on === "damage") return { hp: changesAt(maxHp), glyph: BET_SIGNS.block, n: null, title: HER_CHANGE, line: "A bet you haven't met by then is off. From then on she bets on your Block instead of your damage." };
  if (data?.beside !== undefined && data.beside.back === undefined) return { hp: halfOf(maxHp), ...TRAIT_SIGNS.beside, n: null, title: HIS_HALF, line: "He doesn't attack that turn. He drops back along your whole train, and all your carriages are beside him.\nHis next dinner is three turns later." };
  if (data?.moon?.cord === "held") return { hp: halfOf(maxHp), glyph: "moon-dark" satisfies MoonGlyph, n: null, title: LAMP_OUT, line: "A hit that takes him there takes no more than that. Nothing more can hurt him, and your next turn is a dark one." };
  if (data?.throws === undefined || (view?.thrown != null && view.thrown.foe !== null)) return null;
  // Each sentence on a line of its own.
  return { hp: Math.floor(maxHp / 2), ...TRAIT_SIGNS.throws, n: data.throws.hp, line: foeTraitsSay({ at: data.at, throws: data.throws }, String).join(" ").replaceAll(". ", ".\n") };
}

/** A sentence's first word with its capital. */
const cap = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);

/** The Strength the Hangman's engine gains for each card his hook holds (the train's tuning, foes.ts `hook`). */
const HOOK_STEP = trainTuning(game).hangmanStep;

/** A foe that holds the carriages it takes, and the foe who hits harder for each of them, by kind, as a sentence says them. */
export type Holds = { readonly by: string; readonly gains: string; readonly kind: string };
const HANGMANS: Holds = { by: roleName("hook", "the Hook Car"), gains: roleName("hangman", "the Hangman Express"), kind: Object.keys(foeTable).find((k) => foeRole(k) === "hangman") ?? "" };
/** What a kind of foe holds for whom: the Hangman's hook, one whose row `keeps` for another; null for one that holds none. */
export function holdsFor(kind: string): Holds | null {
  if (foeRole(kind) === "hook") return HANGMANS;
  const { keeps } = (foeTable[kind]?.mech?.[TRAIN] as FoeData | undefined) ?? {};
  const said = (k: string): string => (foeTable[k]?.name ?? k).replace(/^The /, "the ");
  // Birds of one kind each hold for all of them.
  if (keeps === kind) return { by: `this ${said(kind)}`, gains: `every ${said(kind)}`, kind };
  return keeps === undefined ? null : { by: said(kind), gains: said(keeps), kind: keeps };
}
/**
 * What a hook does to the train, and who hits harder for it while he stands. Regression (T7 r2 looker-rules 2, first-timer 4): the
 * intent said only that the hook takes the rear car, while the engine gained `hangmanStep` Strength for each card it
 * holds and lost it when the hook car fell, so killing the hook car first could not be seen to weaken the engine.
 */
// T7 r2's cold read: "hooks your rear car off the train, and ... hits 3 harder for each car on the hook" did not read
// cold (3 of 3 readers): "the car on the hook" was not known. Said by what the player saw: the car taken off.
const hookLine = (car: FoeCar, h: Holds | null): string => `takes ${FOE_CAR[car]} off the train${h === null ? "" : `. ${cap(h.gains)} hits ${HOOK_STEP} harder for it, until ${h.by} falls`}`;

/**
 * The cards this foe's own hook holds, by name. Regression (a player's run on Hard, 2026-12-23): the Widow has two hooks,
 * and both wore the Brace that one of them had taken.
 */
export function hookedBy(train: { readonly hook: readonly string[]; readonly holders: readonly (number | null)[] }, uid: number, kind: string): readonly string[] {
  return train.hook.filter((_, i) => (train.holders[i] ?? null) === (foeRole(kind) === "hook" ? null : uid));
}

/** What the cards on the hook do, said where the hook car shows them (fight.tsx `HookLoad`). */
export function hookedLine(names: readonly string[], h: Holds = HANGMANS): { readonly title: string; readonly line: string } {
  return { title: `Hooked: ${names.join(", ")}`, line: `${cap(h.gains)} hits ${HOOK_STEP} harder for each. Beat ${h.by}, and ${names.length === 1 ? "the card drops" : "the cards drop"} into your discard pile.` };
}

/**
 * What a foe's word to the train does, as a person would say it in an intent's tooltip: the train module's own clause
 * (mechanics/train/foes.ts `enemyOpText`) said plainly where the cold read found it did not read (T7 r1,
 * words.cold-read-list: "lays 2 Drag", "boards your rear car", "hooks your rear car"); the claim is the same.
 */
export function trainLine(ev: string, n: number, text: string, holds: Holds | null = HANGMANS): string {
  if (ev === "drag") return `adds ${n} Drag to your train`;
  // Regression (a player's run, 2026-12-22): with the Hangman Express felled, his hook still said how much harder he hits.
  const said = foeWordOf(ev);
  if (said?.word === "hook") return hookLine(said.car!, holds);
  // From the front carriage, and with none under it, it does something else, and shows it (`chipOf`; the core's hit).
  if (ev === "kick") return "destroys the carriage it stands on and climbs aboard the one ahead";
  // Once it has cast your train it casts only what has been coupled since.
  if (ev === "cast" && n > 0) return text.replace("each of your carriages", n === 1 ? "1 carriage" : `${n} carriages`);
  if (ev === "drinks") return `drinks the bottles you leave, for ${n} Strength. Drink one yourself, and he does this turn's act once more`;
  if (ev === "rob") return `takes ${n} money if any of its damage reaches you`;
  return text;
}

/** The car a hit is aimed at, by its flag (the train's `car:` flags, mechanics/types.ts `CarFlag`), as a sentence says it; null for a hit on Daisy. Where it goes on from there is `carHitLine`'s. */
export function carAimed(flags: readonly string[] | undefined): string | null {
  const f = (flags ?? []).find((x) => x.startsWith("car:"));
  if (f === undefined) return null;
  const car = f.slice("car:".length);
  return isFoeCar(car) ? FOE_CAR[car] : "one of your carriages";
}

/** What a Drag does, where the turn does not say which carriages it will hold. */
const DRAG_RULE = "That many of your back carriages sit out until you Highball.";

/**
 * What a hit on a carriage does, in the order it is met: Block, the carriage, she; the rule whole is the wiki's
 * (mechanics/train/rulebook.ts `train.car-hit`). `through`: it goes on into the carriages behind (`THROUGH`). Regression (a
 * player's look, 2026-12-24): one sentence said it out of that order and had to be read twice, and of a hit that goes
 * through, that what a carriage can't take goes on to the next one, and also that she takes it.
 */
const carHitLine = (through: boolean, most = trainTuning(game).hold): string => `What your Block doesn't stop destroys ${through ? "one carriage after the other. Each" : "the carriage. The carriage"} takes up to ${most} of it, and you take the rest.`;

/** The same in the turn as it is laid out (`act`): how much a carriage takes of it with what is bolted on, and of one that stands after it, what it took. */
function carHitNow(through: boolean, act: FoeWork | null): string {
  const hit = act?.hits.find((h) => h.struck !== null);
  const took = hit?.cars.find((c) => c.card === hit.struck);
  if (hit === undefined || took === undefined || took.n === 0 || act!.loses.includes(took.card)) return carHitLine(through, act?.carHolds);
  return `What your Block doesn't stop comes to carriage ${took.flatcar}. It takes ${took.n} of it and isn't destroyed yet${hit.reached > 0 ? ", and you take the rest" : ""}.`;
}
/** Said of a sign that comes to nothing as the turn stands, on a line of its own. */
const IDLE_SIGN = "Nothing comes of it this turn.";

/**
 * How much comes of a foe's word to the train as the turn will go (`act`, what the forecast has it do): its number, 0 for
 * nothing, null for a word that has none and does what it says. Regression (every fight played at random and each sign
 * held to what came, 2026-12-23): "Drag 1" stood over a foe whose Drag the Butter Dish stops, "8 money" over one who found
 * none, and a foe on no carriage was about to destroy the one under it.
 */
function comesOfWord(ev: string, act: FoeWork): number | null {
  const does = (is: boolean): number | null => (is ? null : 0);
  switch (ev.split(":")[0]) {
    case "drag": return act.drag;
    case "rob": return act.robs;
    case "halve": return does(act.lets > 0);
    case "board": return does(act.boards !== null);
    case "light": return does(act.lights !== null);
    case "freeze": return does(act.rests !== null);
    case "turn": return does(act.turns);
    case "cast": return act.casts.length;
    case "hook":
    case "pull":
    case "tip":
    case "cut": return does(act.takes !== null || act.wears !== null);
    case "kick": return does(act.takes !== null || act.wears !== null);
    default: return null;
  }
}

/** The Strength each move that gives its foe any gives it with none there yet, by the move: past that it is for what the foe has (content/foes.ts `PRESS`). */
const GROWS: ReadonlyMap<string, number> = new Map(
  Object.values(game.content.enemies).flatMap((e) => e.pattern.actions.flatMap((a) => (a.effect ?? []).flatMap((op) => (op.op === "applyStatus" && op.target.sel === "self" && typeof op.stacks === "object" && "base" in op.stacks ? [[String(a.id), op.stacks.base] as const] : [])))),
);

/** One part of an intent as a chip, with its own words: the move's name and what this part does, never the others'. */
function chipOf(p: PartView, i: IntentView, drags: string | null = null, holds: Holds | null = HANGMANS, takes: Taking = AS_SAID, act: FoeWork | null = null): IntentChip {
  const said = (line: string) => `${i.name}: ${line}.`;
  switch (p.part) {
    case "hit": {
      // A hit aimed at a car wears its own glyph and says the train's rule. Regression (T7 r2 first-timer 1): a hit that
      // took a car looked the same as a hit on Daisy, and a turn that cost no health read as a lucky one.
      const car = carAimed(p.flags);
      const dealt = p.hits > 1 ? `${p.hits} hits of ${p.perHit}` : `${p.perHit} damage`;
      // With no carriage there to take it, it is a hit on Daisy, and shows as one.
      const stray = act !== null && act.hits.length > 0 && act.hits.every((h) => h.struck === null);
      if (car !== null && stray) return { glyph: "hit", n: p.perHit, times: p.hits, tip: said(`${dealt}, to you, for there is no carriage it can hit`) };
      if (car !== null) return { glyph: "car-hit", n: p.perHit, times: p.hits, tip: `${said(`${dealt} to ${car}`)}\n${carHitNow(p.flags!.includes(THROUGH), act)}` };
      return { glyph: "hit", n: p.perHit, times: p.hits, tip: said(p.text ?? dealt) };
    }
    case "block":
      // T7 r2's cold read: "Stoke Up: gains 6 Block." wanted its subject (2 of 3).
      return { glyph: "guard", n: p.amount, times: 1, tip: said(p.to === "self" ? `it gains ${p.amount} Block` : `it gives ${p.amount} Block to the foe beside it`) };
    // T7 r1's cold read (words.cold-read-list): "Snap: 1 Strength on itself." read wrong to three readers of three.
    case "status": {
      if (p.on !== "self") return { glyph: p.status, n: p.stacks, times: 1, tip: said(p.on === "you" ? `it puts ${p.stacks} ${statusName(p.status)} on you` : `it gives every foe ${p.stacks} ${statusName(p.status)}`) };
      // By what it has as its move ends, which the turn can change. Regression (a player's look, 2026-12-24): Old Bessemer's
      // sign said 1 with the lever at Highball, and he gained 2 for the Cinders it dropped; nothing said why.
      const n = act?.grows?.status === p.status ? act.grows.n : p.stacks;
      const own = GROWS.get(String(i.action));
      return { glyph: p.status, n, times: 1, tip: `${said(`it gains ${n} ${statusName(p.status)}`)}${own !== undefined && n > own ? ` It gains 1 more for each ${PRESS} it has.` : ""}` };
    }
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
    case "mech": {
      // Told to kick a carriage loose with none under it, it climbs aboard one instead, and shows that.
      const climbs = p.ev === "kick" && act !== null && act.takes === null && act.wears === null && act.boards !== null;
      if (climbs) return { glyph: "board", n: null, times: 1, tip: said("climbs aboard your back carriage") };
      const glyph = foeSign(p.ev)?.glyph ?? "act";
      // Every bottle of his has been drunk: there is nothing for him to drink.
      if (p.ev === "drinks" && p.n === 0) return { glyph, n: 0, times: 1, idle: true, tip: said("you drank every bottle, so he drinks nothing") };
      const comes = act !== null ? comesOfWord(p.ev, act) : takes.none === true ? 0 : null;
      if (comes === 0) return { glyph, n: signNumber(p.ev, p.n) === null ? null : 0, times: 1, idle: true, tip: `${said(trainLine(p.ev, p.n, p.text, null))}${takes.says === "" ? `\n${IDLE_SIGN}` : takes.says}` };
      const n = comes ?? p.n;
      const tip = p.ev === "drag" ? `${said(trainLine(p.ev, n, p.text))} ${drags ?? DRAG_RULE}` : `${said(trainLine(p.ev, n, p.text, holds))}${isTakes(glyph) ? takes.says : ""}`;
      return { glyph, n: (isTakes(glyph) ? takes.n : null) ?? signNumber(p.ev, n), times: 1, tip };
    }
    default:
      return { glyph: "act", n: null, times: 1, tip: i.text };
  }
}

/**
 * What the Company Town's one word comes to this turn beside its two shells: the health of the model it builds, or null
 * where it builds none. Undefined for another foe, or where the turn does not say. Regression (a player's run, 2026-12-23): it said a model with 11 health, what the
 * next pass would leave of one that came with 35.
 */
export function townWork(turn: TurnAhead | null, uid: number): number | null | undefined {
  const w = turn?.acts.find((x) => x.foe === uid);
  if (w === undefined || !w.builds) return w === undefined ? undefined : null;
  return turn!.arrives.find((x) => foeRole(x.key) === "model")?.came;
}

/** What becomes of a carriage a foe means to take, where the turn does not go by the move's own words: a sentence more, and the damage a carriage that stands takes of it; `none`: it would find none. */
type Taking = { readonly says: string; readonly n: number | null; readonly none?: true };
const AS_SAID: Taking = { says: "", n: null };

/**
 * A foe that takes a carriage takes none where another has taken it first, or where the carriage stands. Regressions (a
 * player's run on Hard, 2026-12-23): two Sawyers each said they destroy the back carriage, and one carriage went; (a look
 * at the Devil, the same day): he said he destroys the carriage he stands on, a Cowlossus, for eleven turns; (a stranger's
 * look, 2026-12-24): a Sawyer's sign was lit with the lever at rest on the turn the Foreman would fell her before he saws.
 */
function takingOf(turn: TurnAhead | null, uid: number): Taking {
  const i = turn?.acts.findIndex((a) => a.foe === uid) ?? -1;
  if (i < 0) return turn?.misses.includes(uid) === true ? { ...AS_SAID, none: true } : AS_SAID;
  if (turn!.acts[i]!.takes !== null) return AS_SAID;
  const { wears } = turn!.acts[i]!;
  if (wears !== null) return wears.n === 0 ? { says: ` Carriage ${wears.flatcar} can't be destroyed now.`, n: null } : { says: ` Carriage ${wears.flatcar} takes ${wears.n} damage of it and isn't destroyed yet.`, n: wears.n };
  const first = turn!.acts.slice(0, i).find((a) => a.takes !== null);
  return first === undefined ? AS_SAID : { says: ` Another foe takes carriage ${first.takes} first, so it takes none.`, n: null };
}

/** Who still comes though a foe falls this turn (`FoeData.then`, `throws`), or stands in its place as the turn ends (`behind`); null for one that falls for good, and for one that stands. */
export function becomes(turn: TurnAhead | null, uid: number, kind: string): Arrives | null {
  const last = turn?.arrives.findLast((x) => x.inPlaceOf === uid);
  if (last !== undefined) return last.falls === null ? last : null;
  const { then, throws } = (foeTable[kind]?.mech?.[TRAIN] as FoeData | undefined) ?? {};
  const next = (then ?? throws)?.foe;
  return next === undefined || turn?.foes[String(uid)]?.falls == null ? null : (turn.arrives.find((x) => x.key === next) ?? null);
}

/** How a foe falls by a turn's end (`fellsOf`). */
export type Fell = "before" | "after" | "then" | "next";

/**
 * Who falls by a turn's end, in the order they stand: before it can act, once it has acted (the house she runs into too), to
 * fight on, or with the next of its kind in its place (`next`), which falls in its turn or stands.
 */
export const fellsOf = (turn: TurnAhead | null, foes: readonly { readonly uid: number; readonly kind: string }[]): readonly Fell[] =>
  foes.flatMap(({ uid, kind }) => {
    const falls = turn?.foes[String(uid)]?.falls ?? null;
    if (falls === null) return [];
    const came = turn!.arrives.filter((x) => x.inPlaceOf === uid);
    const last = came.at(-1)?.falls ?? null;
    if (came.length > 0) return [...came.map((): Fell => "next"), ...(last === null ? [] : [last === "before" ? ("before" as const) : ("after" as const)])];
    return [becomes(turn, uid, kind) !== null ? "then" : falls === "before" ? "before" : "after"];
  });

/** Who moves before the train goes round, as the lever stands (foe-words/round.ts `quick`), by name in their order. */
export const firstOf = (turn: TurnAhead | null, foes: readonly { readonly uid: number; readonly kind: string }[]): readonly string[] =>
  (turn?.acts ?? []).flatMap((a) => (a.during === "first" ? (foes.find((f) => f.uid === a.foe)?.kind ?? []) : [])).map((kind) => foeTable[kind]?.name ?? kind);

/**
 * The Town's word as its chips: the crane with the health its model costs it, where it builds one, and the two shells as
 * the hits they are. Regression (played, 2026-12-22): the crane showed the shells' number.
 */
function townChips(p: Extract<PartView, { part: "mech" }>, i: IntentView, model: number | null, act: FoeWork | null): readonly IntentChip[] {
  const hit = { part: "hit", how: "club", hits: 1, perHit: p.n, byThen: [] } as unknown as Extract<PartView, { part: "hit" }>;
  return [...(model === null ? [] : [{ glyph: "build", n: model, times: 1, tip: `${i.name}: builds a model with ${model} health, taken out of its own.` }]), chipOf(hit, i), chipOf({ ...hit, flags: ["car:rear"] }, i, null, null, AS_SAID, act)];
}

/** The bet of hers that stands, and the one that will as the next turn starts, where the turn as it is laid out says that. */
type HerBet = { readonly stands: Bet; readonly next: Bet | undefined };
/**
 * A foe that bets: her bet, with the damage dealt towards it in the turn shown or the Block that stands, and beside it the hit that lands while it is
 * not met. In the turn as it is laid out (`act`) both are what the turn's end comes to; else as they stand. One she makes as
 * that turn ends stands alone: it is counted a turn later, and she hits nobody. `next`: the bet that lies there as the turn
 * after that one starts, which the pass it opens with can have changed.
 *
 * Regression (three readers who knew nothing of her, 2026-12-24): why she goes over to Block was said only where that could
 * come before her bet was met. One whose bet was met first read "bets 40 next", and a bet of 12 on Block lay there. So a bet
 * on damage always says where she changes, and what she bets next is what she will.
 */
function betChips(p: PartView, i: IntentView, { stands, next }: HerBet, act: FoeWork | null): readonly IntentChip[] {
  const bet = act?.bet ?? stands;
  const { n, count } = bet;
  const lands = act?.hits[0]?.amount ?? (p.part === "hit" ? p.perHit : n);
  if (bet.waits) return [{ glyph: BET_SIGNS[bet.on], n, times: 1, tip: `This turn brings her to ${TWO_THIRDS}, so her bet of ${stands.n} is off and she doesn't hit you.\nNext turn she bets ${n} on your Block instead.` }];
  /** What she bets next where this one is met and where it isn't: on the way the turn goes, the bet that will lie there. */
  const then = (met: boolean): string => {
    const it = next !== undefined && met === count >= n ? next : met ? bet.met : { on: bet.on, n: bet.missed };
    return `bets ${it.n}${it.on === bet.on ? "" : " on your Block"} next`;
  };
  const pays = (what: string): string => (bet.last ? "she can't pay, and she falls" : `she loses ${n} ${what}, doesn't hit you, and ${then(true)}`);
  const says =
    bet.on === "damage"
      ? { ask: `deal her ${n} damage this turn, and ${pays("more")}`, less: "Deal less", unless: `deal her less than ${n} this turn` }
      : { ask: `have ${n} Block as your turn ends, and ${pays("health")}`, less: "Have less", unless: `have less than ${n} Block as your turn ends` };
  // The card held would change her game, and she counts that bet as this turn ends.
  const off = bet.on !== stands.on ? `This turn brings her to ${TWO_THIRDS}, so her bet of ${stands.n} is off.\n` : "";
  const turns = bet.on === "block" ? "" : `\n${herPlace(bet)}`;
  return [
    { glyph: BET_SIGNS[bet.on], n: count, of: n, times: 1, tip: `${off}${i.name}: ${says.ask}.\n${says.less}, and she hits you for ${lands}, and ${then(false)}.${turns}` },
    ...(count >= n ? [] : [{ glyph: "hit", n: lands, times: 1, tip: `${i.name}: ${lands} damage, if you ${says.unless}.` }]),
  ];
}

/** Whether a part of a foe's move is its bet: the core gives it as a hit while it is one. */
export const isBet = (p: PartView): boolean => (p.part === "mech" ? p.ev === "bet" : p.part === "hit" && p.text !== undefined);

/**
 * A move's parts with each hit at the number it lands for in the turn shown, which the lever can change: every Cinder a
 * Highball drops is 1 Strength more for Old Bessemer. What copies of your carriages add to a hit stands on each of them
 * (copied.tsx), and is no part of the foe's own number. A move that lands fewer hits than it has, or more, keeps its own.
 * One on a carriage comes without what a fitting takes off it, as it stands on that carriage (struck.tsx). Regression (a
 * player's look, 2026-12-24): with the Big Stack the sign there said 42 and its explanation 43.
 */
export function asItLands(parts: readonly PartView[], act: FoeWork | null): readonly PartView[] {
  const hits = parts.reduce((n, p) => n + (p.part === "hit" ? p.hits : 0), 0);
  if (act === null || act.hits.length !== hits) return parts;
  const copies = Object.values(act.gives).reduce((n, x) => n + x, 0);
  let i = 0;
  return parts.map((p) => {
    if (p.part !== "hit") return p;
    i += p.hits;
    const hit = act.hits[i - 1];
    const perHit = hit === undefined ? p.perHit : hit.amount - copies - (hit.struck === null ? 0 : hit.none);
    return { ...p, perHit, ...(p.text === undefined ? {} : { text: p.text.replace(NOW, ` (${perHit} now)`) }) };
  });
}

/** What stands over a foe that bursts this turn: the health it loses, in place of its move. */
const burstChip = (n: number): IntentChip => ({ glyph: "bursts", n, times: 1, tip: `It bursts instead of attacking, and loses ${n} health.` });

/** What stands over a foe whose train comes back along hers this turn, in place of its move: all her places, which are beside it then. */
const backChip = (n: number): IntentChip => ({ glyph: "beside", n, times: 1, tip: "I'll Have the Lot: he doesn't attack this turn. He drops back along your whole train, and all your carriages are beside him." });

/**
 * A foe's intent as chips, each with its own part's words as its tooltip; the unread stamp when intents are hidden. A
 * foe that falls before it acts does none of it, and the core gives its parts as 0: its chips show what the move was
 * and no number. Regression (a player's look, 2026-12-22): the struck-out move read "0" and "0".
 */
export function intentOf(i: IntentView | null, hidden: boolean, drags: string | null = null, holds: Holds | null = HANGMANS, town?: number | null, takes: Taking = AS_SAID, act: FoeWork | null = null, bet: HerBet | null = null): Intent | null {
  if (hidden) return { chips: [], unread: true };
  if (i === null) return null;
  if (act?.bursts !== undefined) return { chips: [burstChip(act.bursts)], unread: false };
  if (act?.comesBack !== undefined) return { chips: [backChip(act.comesBack)], unread: false };
  const chips = asItLands(i.parts, act).flatMap((p) => (bet !== null && isBet(p) ? betChips(p, i, bet, act) : p.part === "mech" && p.ev === "town" && town !== undefined ? townChips(p, i, town, act) : [chipOf(p, i, drags, holds, takes, act)]));
  return { chips: i.nothing === "falls" ? chips.map((c) => ({ ...c, n: null, times: 1, tip: `${i.text}. It falls before it can act.` })) : chips, unread: false };
}

/** What a word that counts something comes to now, as its own clause ends: "(9 now)". */
export const NOW = / \((\d+) now\)/;

/**
 * The signs over a foe with what each says of itself alone, the rule of a hit on a carriage and what a Drag will hold left
 * to their own pages: a row of the wiki's table of turns (shell `WikiParts.meant`), which is read in a fight with no
 * carriage on the train. So a bill has its number for each carriage, and a kick is the sign it is while a carriage stands.
 * Regression (a player's look, 2026-12-24): the Devil's dinner and the Copy Works' copies had the number of their word, which
 * is Regular's and leaves out Strength, so on Hard the table said 11 of a hit for 16, 26 and 41, and no turn's total.
 * A foe that moves twice a turn (foes.ts `movesAgain`) has the signs of both its moves.
 */
export function meantBy(o: LtObs, foe: number): readonly Meant[] | null {
  const e = encounterOf(o.inner)?.enemies.find((x) => (x.uid as unknown as number) === foe);
  if (e === undefined || e.intent === null) return null;
  const again = o.fight?.end?.acts.filter((a) => a.foe === foe && a.during !== "pass")[1]?.move ?? null;
  const bet = o.fight?.train.bets.find((b) => b.foe === foe) ?? null;
  return [e.intent, ...(again === null ? [] : [again])].flatMap((i) => meantIn(i, String(e.enemy), townWork(o.fight?.end ?? null, foe), bet));
}

/** The signs of one move of such a foe. */
function meantIn(i: IntentView, enemy: string, town: number | null | undefined, bet: Bet | null): readonly Meant[] {
  const words = (game.content.enemies[enemy as keyof typeof game.content.enemies]?.pattern.actions.find((a) => a.id === i.action)?.effect ?? []).flatMap((op) => (op.op === "mech" ? [op] : []));
  const only = (tip: string): string => cap([carHitLine(true), carHitLine(false), DRAG_RULE].reduce((x, rule) => x.replace(rule, ""), tip).replace(`${i.name}: `, "").trim());
  return i.parts.flatMap((p): Meant[] => {
    const word = p.part === "mech" || (p.part === "hit" && p.text !== undefined) ? words.shift() : undefined;
    // Her bet as it stands, however much of it there is.
    if (bet !== null && isBet(p)) return [{ glyph: BET_SIGNS[bet.on], n: bet.n, times: 1, say: only(betChips(p, i, { stands: bet, next: undefined }, null)[0]!.tip) }];
    const chips = p.part === "mech" && p.ev === "town" && town !== undefined ? townChips(p, i, town, null) : [chipOf(p, i, null, holdsFor(enemy))];
    const car = p.part === "mech" ? p.ev.split(":")[1] : p.part === "hit" ? p.flags?.find((f) => f.startsWith("car:"))?.slice("car:".length) : undefined;
    return chips.map(({ glyph, n, times, tip }): Meant => {
      if (word?.ev === "kick") return { glyph: foeSign(word.ev)!.glyph, n: null, times: 1, say: only(tip) };
      if (word?.ev === "bill") return { glyph, n: typeof word.n === "number" ? word.n : null, times: 1, at: "each loaded carriage", say: only(tip).replace(NOW, ""), tone: "hurts" };
      const at = car !== undefined && isFoeCar(car) ? FOE_CAR[car] : glyph === "car-hit" ? FOE_CAR.rear : p.part === "status" && p.on === "enemies" ? "every foe" : undefined;
      const tone = glyph === "hit" || glyph === "car-hit" ? "hurts" : p.part === "status" || p.part === "block" ? "quiet" : undefined;
      return { glyph, n, times, say: only(tip).replace(NOW, word?.ev === "serve" ? ": $1 with one place" : ": $1 while all of them stand"), ...(at === undefined ? {} : { at }), ...(glyph === "hit" ? { hurts: "you" } : glyph === "car-hit" ? { hurts: "other" } : {}), ...(tone === undefined ? {} : { tone }) };
    });
  });
}

/**
 * Which carriages a foe's Drag will hold, as the turn is laid out now: the ones that sit out from next turn's pass.
 * Regression (a player's look, 2026-12-21): the intent and its hover both said "adds 1 Drag to your train", and the
 * player learned that the last carriage sits out when a new one went dark.
 */
function dragLine(turn: TurnAhead | null, uid: number): string | null {
  if (turn === null || !turn.acts.some((x) => x.foe === uid && x.drag > 0)) return null;
  const cs = turn.sitsOut;
  if (cs.length === 0) return "You have no carriage it can hold now.";
  return `${cs.length === 1 ? `Your back carriage, no. ${cs[0]}, sits` : `Your back ${cs.length} carriages, no. ${cs.slice(0, -1).join(", ")} and ${cs.at(-1)}, sit`} out until you Highball.`;
}

type Presented = NonNullable<View["encounter"]>;

export function heroPlate(o: Observation, enc: EncounterView, v: Presented | null, hp: number, turn: TurnAhead | null = null): PlateModel {
  const after = daisyAfter(turn);
  return { figure: HERO, hp, maxHp: o.run.maxHp, block: v?.block ?? enc.block, owner: "hero", statuses: statusChips(v?.statuses ?? enc.statuses), intent: null, tip: `Health ${hp} of ${o.run.maxHp}${daisyAfterLine(turn, (key) => o.run.relics.find((r) => r.relic === key)?.name)}`, ...(after === undefined ? {} : { after }) };
}

/** What the house the Company Town threw does, on its plate and where it is still to come. `next`: it isn't down on the line yet. */
export const houseCalls = (next: boolean): string => `When ${next ? "your next" : "this"} turn ends you run into it, and it hits you for the health it has left.`;

/** Whether a status adds to each of its holder's hits (Strength), by the game's table. */
const addsToHits = (id: string): boolean => (game.statuses ?? []).find((d) => d.id === id)?.behaviour === "hitBonus";
/** What a foe adds to each of its hits now. */
export const strengthOf = (e: Pick<EnemyView, "statuses">): number => Object.entries(e.statuses).reduce((n, [id, stacks]) => n + (addsToHits(id) ? Number(stacks) : 0), 0);

/** Whether a foe has one move only, and makes it every turn: that one stands over its head already. */
export const sameEachTurn = (c: MovesToCome): boolean => c.once.length === 0 && c.round.length === 1;

/**
 * The order a foe's moves come in, in words, where its card has no row of their signs (`coming`, coming.tsx): one that does
 * the same every turn, and one whose order only a sentence can say, as its page does (`foeOrder`).
 */
const orderSaid = (def: EnemyDef, now: ActionId | undefined, coming: MovesToCome | undefined): string => (coming === undefined ? `\n${foeOrder(game, def, undefined, false, now)}` : sameEachTurn(coming) ? "\nIt does the same every turn." : "");

/**
 * A foe's plate: its numbers, and what they say: its health, now and after the turn, and where no signs show it, the order its
 * moves come in (`orderSaid`; `coming`: its moves to come), or what a foe that bets does (`herGame`). What its next move does is each of its signs' own to say. The Hangman's engine's Strength says how much of it the cards on his hook give (`hook`: their names, the
 * train's view). `own`: what it has of its own in this fight; a hit that grows by the cards she keeps says so under its number.
 */
export function enemyPlate(e: EnemyView, v: Presented | null, hidden: boolean, hook: readonly string[] = [], turn: TurnAhead | null = null, holds: Holds | null = HANGMANS, bets: readonly Bet[] = [], coming?: MovesToCome, own?: FoeData | null): PlateModel {
  const p = v?.enemies.find((x) => x.uid === e.uid);
  const hp = p?.hp ?? e.hp;
  const hooked = String(e.enemy) === holds?.kind && hook.length > 0 ? ` ${HOOK_STEP * hook.length} of it is for the ${hook.length === 1 ? "carriage" : `${hook.length} carriages`} hooked off your train.` : "";
  const statuses = statusChips(p?.statuses ?? e.statuses).map((c) => (hooked !== "" && addsToHits(c.glyph) ? { ...c, tip: `${c.tip}${hooked}` } : c));
  const uid = e.uid as unknown as number;
  // The house on the line says what it hits her for: the health it will have left as her train runs into it.
  const house = isHouse(String(e.enemy));
  const left = (house && turn?.acts.find((a) => a.foe === uid)?.hits[0]?.amount) || null;
  // One that falls and fights on isn't left with nothing: "▸ 0" on the Devil's plate read as the end of the fight.
  const next = becomes(turn, uid, String(e.enemy));
  const after = left !== null ? (left === e.hp ? undefined : { hp: left }) : next === null ? foeAfter(turn, uid, e.hp) : { hp: 0, glyph: next.inPlaceOf === undefined ? "then" : "behind" };
  const def = game.content.enemies[e.enemy]!;
  // The engine's view of its hit is a plain end's; Highball and Wide open leave less of it.
  const means = left === null || e.intent === null ? e.intent : { ...e.intent, parts: e.intent.parts.map((x) => (x.part === "hit" ? { ...x, perHit: left, text: `hits you for the ${left} health it has left, and is gone` } : x)) };
  const stands = bets.find((b) => b.foe === uid);
  const shown = intentOf(means, hidden, dragLine(turn, uid), holds, townWork(turn, uid), takingOf(turn, uid), turn?.acts.find((a) => a.foe === uid) ?? null, stands === undefined ? null : { stands, next: turn?.bets.find((b) => b.foe === uid) });
  const kept = own?.moon === undefined ? "" : `\n${keptLine(own.moon.kept)}`;
  const intent = shown === null ? null : { ...shown, chips: shown.chips.map((c) => ({ ...c, tip: `${e.justIn ? "Next turn. " : ""}${c.tip}${c.n !== null && (c.glyph === "hit" || c.glyph === "car-hit") ? kept : ""}` })) };
  return { figure: enemyId(uid), hp, maxHp: e.maxHp, block: p?.block ?? e.block, owner: "enemy", statuses, intent, tip: `Health ${hp} of ${e.maxHp}${left === null ? foeAfterLine(turn, uid) : left === e.hp ? "." : `, and ${left} as this turn ends.`}${house ? `\n${houseCalls(e.justIn)}` : stands !== undefined ? `\n${herGame(stands)}` : orderSaid(def, hidden ? undefined : e.intent?.action, coming)}`, ...(after === undefined ? {} : { after }) };
}

/** The carriage a foe's hook takes as the turn goes, and whether it gained Block in the last pass; undefined for a foe that takes none. */
export function takenBy(turn: TurnAhead | null, uid: number): { readonly flatcar: number; readonly gained: boolean } | undefined {
  const act = turn?.acts.find((a) => a.foe === uid);
  return act === undefined || act.takes === null ? undefined : { flatcar: act.takes, gained: act.gained !== undefined };
}

/**
 * A foe's plate with the carriage it means told by its number, where its words alone would mislead. While a decoy is on the
 * train, every carriage they name is the decoy, but the one it stands on. Regression (found as the page was joined,
 * 2026-12-22): a foe said "to your back carriage" while the mark stood on the decoy two carriages ahead, which is the
 * one it hit. And the third carriage is the third with a card, whatever its number. Regression (a player's run on Hard,
 * 2026-12-23): "climbs aboard your third carriage" stood on carriage 6. `blocker`: the one its hook takes this turn (`takenBy`);
 * where none gained any Block that is the back one, and its sign says so.
 */
export function carsNumbered(p: PlateModel, { decoy, third, blocker }: { readonly decoy?: number | undefined; readonly third?: number | undefined; readonly blocker?: ReturnType<typeof takenBy> }): PlateModel {
  if ((decoy === undefined && third === undefined && blocker === undefined) || p.tip === undefined) return p;
  const names = Object.entries(FOE_CAR).flatMap(([car, said]) => (car === "mine" ? [] : [said])).sort((a, b) => b.length - a.length);
  const said = (t: string): string => {
    if (decoy !== undefined) return names.reduce((x, name) => x.replaceAll(name, `your decoy (no. ${decoy})`), t);
    return third === undefined ? t : t.replaceAll(FOE_CAR.third, `${FOE_CAR.third} (no. ${third})`);
  };
  const taken = blocker === undefined ? "" : blocker.gained ? `carriage ${blocker.flatcar}, which just gained the most Block,` : `${FOE_CAR.rear} (none just gained Block)`;
  const signed = (t: string): string => (blocker === undefined || decoy !== undefined ? said(t) : said(t).replaceAll(FOE_CAR.blocker, taken));
  return { ...p, tip: said(p.tip), intent: p.intent === null ? null : { ...p.intent, chips: p.intent.chips.map((c) => ({ ...c, tip: signed(c.tip) })) } };
}

// ---- the train's cards --------------------------------------------------------------------------------------------

const cardData = dataOf(game);

/** Whether a card's car is a dead car: it has no train data (a junk card: a Cinder, the Ear Tag), so it fires nothing. */
export const deadCar = (kind: string): boolean => cardData(kind) === null;

/** What holds only while she plays: on the cards she plays and couples, and on what she does with her train. */
const IN_HER_TURN: ReadonlySet<StandingName> = new Set<StandingName>(["moves", "bothLines", "freeLays", "freeBack", "cheaper", "comesBack", "oweHealth", "playCinders", "swingLay"]);
/**
 * Whether all that a card does coupled is for her own turn, so that one laid does nothing before her next. Regression (a
 * stranger's look, 2026-12-24): a Moove Over just laid said she can move her carriages, and no carriage could be moved.
 */
export function waitsForHerTurn(kind: string, tier: number): boolean {
  const acts = cardData(kind)?.coupled[tier > 0 ? 1 : 0] ?? [];
  return acts.length > 0 && acts.every((a) => a.do === "while" && IN_HER_TURN.has(a.what));
}

/** A card's paint, by its kind (the card's `mech.train.paint`), or null. */
export function paintOf(kind: string | null): Paint | null {
  return kind === null ? null : (cardData(kind)?.paint ?? null);
}

/** One card drawn on the train: coupled on its car, or marked to lay there at the whistle. */
export type TrainCard = {
  readonly uid: number;
  readonly kind: string | null;
  /** As the screen shows it, its "+" with it. */
  readonly name: string;
  readonly upgraded: boolean;
  /** What its car does (the train's own line for it), or why it sits out; "" where the page has none yet. */
  readonly line: string;
  readonly paint: Paint | null;
  /** The foe it is, by its kind, where one joined the train; null for a card. */
  readonly hired: string | null;
  readonly sits: FlatcarView["sits"];
  readonly unstopped?: FlatcarView["unstopped"];
  /** The cows aboard its carriage, and how many of the player's turns' ends it has left where it is alight (null: it is not). */
  readonly cows: number;
  /** What the cows give each of its damage and Block numbers, and what else of it they add to (mechanics/train/view.ts `gives`). */
  readonly herd: number;
  readonly gives?: FlatcarView["gives"];
  /** For a dead carriage that works: the kind of the card whose Couple side it does. */
  readonly does?: FlatcarView["does"];
  readonly alight: number | null;
  /** Whether its fire goes out then, and leaves it. */
  readonly goesOut: boolean;
};

/** Whether a carriage is drawn in the dark: it sits out, and that stops something of what it does. */
export const isDark = (c: Pick<TrainCard, "sits" | "unstopped">): boolean => c.sits !== null && c.unstopped !== true;

/** What holds a card laid this turn where it is: a card played since has counted it, or a foe has climbed onto it. */
export type StaysFor = "counted" | "foe";
/** What a flatcar holds as the page draws it: the card coupled there, and the card laid there (its lift while legal, what it `stays` for where it has none, and the energy it `paid`, which a lift gives back). */
export type FlatcarCards = { readonly flatcar: number; readonly coupled: TrainCard | null; readonly marked: (TrainCard & { readonly lift: ActionKey | null; readonly stays: StaysFor | null; readonly paid: number }) | null };

/**
 * Every flatcar's cards as the page draws them: the card the presented view couples there (its line and whether it
 * sits out from the observation that holds it), and the card laid there (with its lift's key while legal).
 */
export function flatcarCards(m: Pick<Model, "obs" | "shown" | "view" | "legal">): readonly FlatcarCards[] {
  const o = pageObs(m);
  const n = flatcarsOf(o);
  const views = [m.obs?.fight?.train.flatcars ?? [], o?.fight?.train.flatcars ?? []];
  const tierOf = (uid: number): number => deckCard(m, uid)?.tier ?? 0;
  const hired = (m.obs?.fight ?? o?.fight)?.train.hired ?? {};
  const works = (at: FlatcarView | null | undefined): Pick<TrainCard, "gives" | "does"> => ({ ...(at?.gives === undefined ? {} : { gives: at.gives }), ...(at?.does === undefined ? {} : { does: at.does }) });
  const card = (uid: number): Omit<TrainCard, "line" | "sits" | "cows" | "herd" | "alight" | "goesOut"> => {
    const c = deckCard(m, uid);
    const kind = c === undefined ? null : String(c.card);
    return { uid, kind, name: c === undefined ? "a card" : cardLabel(c), upgraded: tierOf(uid) > 0, paint: paintOf(kind), hired: hired[String(uid)]?.key ?? null };
  };
  // The flatcars coupled once the whistle couples the laid cards: where a laid card's car is read (its line).
  const atWhistle = [...Object.entries(m.view?.cars ?? {}).flatMap(([f, uid]) => (uid === undefined ? [] : [Number(f)])), ...(m.view?.lays ?? []).map((l) => l.flatcar)];
  return Array.from({ length: n }, (_, i) => {
    const f = i + 1;
    const uid = m.view?.cars[String(f)];
    const held = views.map((vs) => vs.find((x) => x.flatcar === f && x.card?.uid === uid)).find((x) => x !== undefined) ?? null;
    const coupled: TrainCard | null = uid === undefined ? null : { ...card(uid), line: held?.chip ?? "", sits: held?.sits ?? null, ...(held?.unstopped === true ? { unstopped: true as const } : {}), cows: held?.cows ?? 0, herd: held?.herd ?? 0, alight: held?.alight ?? null, goesOut: held?.goesOut === true, ...works(held) };
    const lay = m.view?.lays.find((l) => l.flatcar === f) ?? null;
    const lift = lay === null ? null : (m.legal.find((l) => l.key === liftKey(lay.card))?.key ?? null);
    const laid = lay === null ? null : card(lay.card);
    // As the fight says it will work there, with what holds on the train; until an observation has it laid, as it is printed.
    const said = laid === null ? undefined : views.map((vs) => vs.find((x) => x.flatcar === f && x.laid?.uid === laid.uid)).find((x) => x !== undefined);
    const line = laid === null || laid.kind === null ? "" : (said?.chip ?? carWords(game, laid.kind, tierOf(laid.uid), { flatcar: f, coupled: atWhistle }) ?? "");
    const there = views[0]!.find((x) => x.flatcar === f);
    const stays: StaysFor | null = there?.laid?.stays !== true ? null : there.boarded ? "foe" : "counted";
    const marked = laid === null ? null : { ...laid, line, sits: said?.sits ?? null, cows: 0, herd: 0, alight: null, goesOut: false, ...works(said), lift, stays, paid: there?.laid?.paid ?? 0 };
    return { flatcar: f, coupled, marked };
  });
}

/** A card of the hand as its small card would be on a carriage. */
export const laidAs = (h: HandCard): TrainCard => {
  const kind = String(h.card);
  return { uid: h.uid, kind, name: cardLabel(h), upgraded: h.upgraded, line: "", paint: paintOf(kind), hired: null, sits: null, cows: 0, herd: 0, alight: null, goesOut: false };
};

/** The flatcars a hand card can be laid on now. */
export function laysOf(legal: readonly Legal<Shape>[], card: number): readonly { readonly key: ActionKey; readonly flatcar: number; readonly over?: true }[] {
  return legal.flatMap((l) => (l.action.t === "lay" && l.action.card === card ? [{ key: l.key, flatcar: l.action.flatcar, ...(l.action.over === true ? { over: true as const } : {}) }] : []));
}

/** The coupled carriages that can be moved now, each by its card, with every place that takes it and the act that moves it there. */
export function movesOf(legal: readonly Legal<Shape>[]): ReadonlyMap<number, ReadonlyMap<number, ActionKey>> {
  const out = new Map<number, Map<number, ActionKey>>();
  for (const l of legal) {
    const move = moveOf(l.action);
    if (move !== null) out.set(move.card, (out.get(move.card) ?? new Map<number, ActionKey>()).set(move.flatcar, l.key));
  }
  return out;
}

/** The Cinder on top of the ash pan, where a card of the hand is named by its uid: picked up, held and thrown as one of those is (fling.tsx). */
export const PAN_LUMP = -2;

/** The plays of a hand card, or of the pan's Cinder: each key with its target (null: none). */
export function playsOf(legal: readonly Legal<Shape>[], uid: number): readonly { readonly key: ActionKey; readonly target: number | null }[] {
  return legal.flatMap((l) => {
    const a = l.action.t === "inner" ? l.action.action : null;
    if (a?.t === "play" && a.card === uid) return [{ key: l.key, target: a.target as number | null }];
    const foe = uid === PAN_LUMP && a?.t === "mech" ? flungAt(a.payload) : null;
    return foe === null ? [] : [{ key: l.key, target: foe }];
  });
}

/** The ends of the turn the page offers: the lever at End turn, at Highball and at Wide open, by their keys. */
export function endsOf(legal: readonly Legal<Shape>[]): { readonly endTurn: ActionKey | null; readonly highball: ActionKey | null; readonly wide: ActionKey | null } {
  const at = (lever: Lever): ActionKey | null => legal.find((l) => l.action.t === "inner" && l.action.action.t === "endTurn" && parsePayload(l.action.action.payload)?.lever === lever)?.key ?? null;
  return { endTurn: at("end"), highball: at("highball"), wide: at("wide") };
}

/** The foes the sight can be moved to now, each with the act that moves it there. */
export function aimsOf(legal: readonly Legal<Shape>[]): ReadonlyMap<number, ActionKey> {
  return new Map(legal.flatMap((l) => {
    const foe = l.action.t === "inner" && l.action.action.t === "mech" ? aimedAt(l.action.action.payload) : null;
    return foe === null ? [] : [[foe, l.key] as const];
  }));
}

/** Every way a hand card can go now: played at its foe or on the open ground, or laid on a flatcar. */
export function waysOf(legal: readonly Legal<Shape>[], uid: number): readonly Way[] {
  const plays = playsOf(legal, uid).map((p): Way => ({ key: p.key, at: p.target === null ? DROP.stage : DROP.foe(p.target) }));
  // The press takes the card out of the hand onto its flatcar.
  const lays = laysOf(legal, uid).map((x): Way => ({ key: x.key, at: DROP.flatcar(x.flatcar), claims: { what: "leaves", of: `card:${uid}`, n: null, on: [x.key] } }));
  return [...plays, ...lays];
}

/** A car's spot by flatcar. */
export const carSpot = (l: TrainLayout, flatcar: number): CarSpot | undefined => l.cars[flatcar - 1];
