// What her relics and potions do that no card does. It stands round the moult's own module (moult.ts) and hands it
// everything it does not change itself: a relic's rule is a name in `ThingRule`, what it or a potion does is a name in
// `ThingDoes`, and content/relics.ts and content/potions.ts are written in both. What is carried from fight to fight
// (the shell she walked out in, trophies, the shop's jars) is kept in the run's state beside the events she has met.

import type { CardFace, CardUid, Effect, EffectCtx, EncSim, EnemyUid, FavorId, Game, HubActs, HubOffer, Json, MapStop, MapView, Mechanic, Op, RelicId, RunState, Seed, Sim, StaticMod, StopId, UnitRef } from "../../../packages/core/src/index.ts";
import {
  LAST_STOP, RACK, addBlock, applyStatus, cardDef, changeStacks, caseDef, dealHit, deckCards, defOf, drawFrom, economyValue, emitMech, faceOf, favorOf, favorsOf, gainFavor, gainGold, isFavor, loseBlock, loseHp, lowerMostHealth, modulesOf, playCost, pushEffect, triggersOn, raiseTier, relicDef, relicId, relicPool, relicsOn, rngKeys, rollFenceStock, rollRelics, seed, stopAt, toHandOrDiscard, touchable, useFavor,
} from "../../../packages/core/src/index.ts";
import type { CardData, CountOf, Does, Rule } from "./kinds.ts";
import { MOULT, ONCE, pearls } from "./kinds.ts";
import type { Fight, MoultView } from "./moult.ts";
import { BACK, eaten, keptOf, tornBy } from "./beasts.ts";
import type { S } from "./beasts/own.ts";
import { holdsIn, kindOf, swellsBy } from "./shells.ts";
import { TUNING, answered, fightOf, gets, getsOf, holdsRule, hurlsOf, limbsOf, mightOf, moultCost, numbersOf, ownMoults, pressesAgain, twiceOver, worth } from "./moult.ts";
import { eventAt } from "./road.ts";
import type { Way } from "../content/cards/index.ts";

export type ThingRule =
  /** The card in her hand that costs the most stays there as her turn ends, the leftmost of those that cost the same (Belt Hook). */
  | "hook"
  /** A moult of n Shell or less costs no energy (Shell Puller). */
  | "jack"
  /** She may moult with no Shell on, as if it were n (Shoehorn). */
  | "shoehorn" | "shoehornAgain"
  /** Her Might counts n times more in the first attack of each turn (Sharpening Steel). */
  | "steel"
  /** While she wears 12 Shell or more, her hits do n more (Lead Sinkers); so do those of an attack that cost her nothing, and the first of a fight does (Quick Hook). */
  | "sinkers" | "gaff"
  /** Damage of a card past what a foe had left lands on another; a foe with no other beside it is Cracked n, once (Chained Collars). */
  | "couple"
  /** The next n hits of a fight miss her (Drover's Blanket). The first that would take health takes a limb instead (Wooden Arm). */
  | "lure" | "peg"
  /** She has n limbs more (Extra Limb). */
  | "bud"
  /** She walks in wearing what she had left after the last fight as well (Oilcloth Cover); a full shell (Borrowed Cuirass); nothing, for she has moulted at the door, and nobody smells it (The Key to Your Room). */
  | "cover" | "full" | "left"
  /** n lost limbs grow back as each of her turns starts (Moss Bandage). */
  | "moss"
  /** Each hard fight won while she has it: n more Might from the first moult of every fight (Trophy Cord). */
  | "trophy"
  /** She is paid a pearl for every n Shell in the biggest shell she shed in the fight (Shell Buyer's Token). */
  | "token"
  /** An attack that costs 2 or more costs 1 more and lands twice (Sledgehammer). */
  | "sledge"
  /** The blows of her attacks land twice, and once for the rest of a turn in which she moulted (Gin Trap). */
  | "trap"
  /** She walks into each fight in n less Shell (Extra Limb). */
  | "lighter"
  /** She gains no Shell for the rest of a turn in which she moulted (Camp Bed). */
  | "bed"
  /** Where no road leads her to a stop, going there costs n health (Climbing Irons). */
  | "climb"
  /** She draws n cards fewer each turn (Long Belt). */
  | "fewer"
  /** Shell she would gain is the next hit on her missing (Axle Grease). */
  | "grease"
  /** A card she has not the energy for costs a limb in its place (Crabber's Nippers). */
  | "nippers"
  /** Every card she has or gets is upgraded (Brittle Varnish). */
  | "awake"
  /** The most health she can have is n less from the day after she takes it (Brittle Varnish). */
  | "frail"
  /** A turn in which she plays no card, nothing can hit her (Number Nine's Lid). */
  | "hinge"
  /** 1 Shell for every n damage her attacks do to a foe's health; her cards give none (The Wallfish's Tongue). */
  | "rasp"
  /** She walks in n limbs short (The Hornet's Jaws). */
  | "jaws"
  /** The last card she played is back in her hand next turn, and costs nothing (The Robber's Thumb). */
  | "thumb"
  /** Fights leave no cards, and a hard one n relics, each a choice of three (Dealer's Contract). */
  | "contract"
  /** A jar works twice (Tin Funnel). Every fight has one in it (Jar Basket). */
  | "funnel" | "creel"
  /** Cards left lying after a fight are n pearls (Money-Back Ticket). */
  | "ticket"
  /** A card that kills a foe comes back to her hand (Wrist Loop). */
  | "loop"
  /** The Shell she wins a fight in is on her as the next begins, past what her shell holds too (Knotted Laces). */
  | "laces";

export type ThingDoes =
  /** Health lost, kept for her next moult; that moult's Might for it. */
  | "apron" | "apronPays"
  /** The Might her trophies are worth, in the first moult of a fight. */
  | "trophies"
  /** The cast stands up, where a moult shed n or more, and she cannot attack past it this turn. */
  | "broom"
  /** A cast left lying is 1 energy and 1 card next turn for every n Shell in it. */
  | "kettle"
  /** What lives in the cast hurts every foe by the Shell in it, and eats half of it. */
  | "lodger"
  /** n pearls go to whoever lent it, or what she has. */
  | "owner"
  /** A moult that nobody smells. */
  | "hush"
  /** The cast stands up with n more Shell in it; with none lying there, n stand. */
  | "glue"
  /** n Shell, past what her shell holds: it holds as much more as it must. */
  | "chalk"
  /** Her Might is n times as much. */
  | "blister"
  /** The foe loses all its Shell. */
  | "bare"
  /** The health the first hit to hurt her took, kept to be healed (Moss Bandage). Her second moult of a fight grows n limbs more (Arm Splint). */
  | "dress" | "splint"
  /** The next n hits on her miss, until the foes' turn is over (Oiled Silk). */
  | "duck"
  /** Before a blow that goes on, how many hits it has; after it, n damage to whoever stands for each that found its foe fallen (Chained Collars, And the One Behind Him). */
  | "aims" | "goesOn"
  /** n damage to Loy as he falls out of the shell this card has just broken (Chained Collars). */
  | "goesAfter";

/** Nothing hits her until her next turn; the health the first hit to hurt her took. */
export type ThingCount = "shut" | "wound";

/** Type-checks only while no name here is also one of the moult's own (kinds.ts): the two are looked up in one place. */
const APART: [ThingRule & Rule, ThingDoes & Does] extends [never, never] ? true : false = true;
void APART;

/** What the view of a fight says of the things beside what it says of her shell: the Hinge would hold if her turn ended now (or holds), waits for the energy, or has held in this fight; how many of the hits that will miss her are gone as the foes' turn ends. */
export type ThingView = { readonly door: "shuts" | "ready" | "used" | null; readonly brief: number; /** She has moulted with the Camp Bed, and gains no more Shell this turn. */ readonly bed: boolean; /** The first hit on her would miss if she ended her turn now (Oiled Silk). */ readonly silk: boolean };

/** What is kept through a fight for the things. */
type Kept = {
  /** Health lost since the last moult; the Shell the foe being hit had on. */
  lost: number; wall: number;
  /** Damage not yet rasped into Shell; the last card she played this turn, or in the one before until it is back. */
  rasp: number; last: CardUid | null;
  /** Nothing hits her until her next turn (the Hinge); a jar was looked for as the fight ended. */
  shut: boolean; looked: boolean;
  /** The relics a hard fight lays before her with the Dealer's Contract, three at a time. */
  dealt: readonly RelicId[];
  /** The Hinge has kept a hit off her, which it does in one turn of a fight. Of the hits that will miss her (`slip`), how many are gone as the foes' turn ends. */
  held: boolean; brief: number;
  /** Of a blow that goes on when its foe has fallen: how many hits it has, how many have landed, and whether that foe has fallen. */
  due: number; struck: number; fell?: boolean;
  /** Cards in her hand that cost nothing whatever is printed on them: a play cannot see it any more (Crabber's Nippers). */
  free: readonly CardUid[];
  /** The turn the chalk was put on, in which she cannot moult; the Might that goes as her turn ends (Ground Beetle). */
  wet: number; lent: number;
  /** The turn in which a cast stood up that she cannot attack past (Scarecrow Pole). */
  behind: number;
  /** The peg has gone in; she has played an attack; the health the first hit to hurt her took; the foe she has met alone. */
  pegged: boolean; led: boolean; wound: number; alone: EnemyUid | null;
  /** The card being played has killed, and goes back to her hand (Wrist Loop). */
  home?: CardUid | null;
};
type Fought = Fight & { things: Kept };
/** What is kept through a run: hard fights won with the cord on, jars sold at the shop she stands in. */
type Carried = { /** The health the last foe to fall had started with (moult.ts `fell`). */ readonly slain?: number; readonly trophies?: number; readonly sold?: readonly string[]; readonly left?: Left; readonly dawn?: Dawn; readonly frail?: number; /** The Shell she won the last fight in, with the laces on. */ readonly laced?: number; /** How much more the Wallfish's shell holds for the fights she has won (shells.ts `holdsIn`). */ readonly grew?: number };
/** The relics she has had in sight in this act and gone on without. */
type Left = { readonly act: number; readonly relics: readonly RelicId[] };
/** As this day began: the stop she had come from, and how many relics she had. What a chest or a shop showed her in it is dealt again from this. */
type Dawn = { readonly act: number; readonly at: StopId | null; readonly had: number };

/** When a relic is handed out, read by every place that does: never while she owns one that would make it do nothing (`emptiedBy`); `ways`, the ways it turns up, one of which a boss's three always has for her deck. */
export type Asks = { readonly emptiedBy?: readonly string[]; readonly ways?: readonly Way[] };

export const thing = (of: ThingRule, n = 1): StaticMod => ({ mod: "mech", id: MOULT, of, n });
export const thingDoes = (ev: ThingDoes, n: Extract<Op, { op: "mech" }>["n"] = 1, aimed = false): Op => ({ op: "mech", id: MOULT, ev, n, ...(aimed ? { target: { sel: "chosen" as const } } : {}) });

export { ONCE };

const PLAYER: UnitRef = { unit: "player" };
const SELF: EffectCtx = { source: { src: "module", id: MOULT }, target: null, subject: null, paired: false };
const SMELLED = { src: "case" } as const;

/** What the jars cost, how often a fight has one in it, and how many a shop has out. */
export const JARS = { odds: { normal: 3000, elite: 6000, boss: 10000 }, weight: { common: 3, uncommon: 2, rare: 1 }, shelf: 2, price: { common: 7, uncommon: 10, rare: 14 } };
/** The Shell that weighs enough for the Lead Sinkers and the Thickness Gauge. */
export const HEAVY = 12;
export type JarRarity = keyof typeof JARS.price;
export type Jar = { readonly id: FavorId; readonly name: string; readonly rarity: JarRarity };

/** A jar on the shop's shelf as a page draws it: the key of the action that buys it, or null where she cannot, and why where it is not the price. */
export type JarOnShelf = { readonly id: FavorId; readonly price: number; readonly key: string | null; readonly not: string | null };
type ThingHub = HubActs & { readonly shelf: (game: Game, run: RunState) => readonly JarOnShelf[] };
/** The jars out at the shop she stands in, the ones she cannot buy too. */
export const jarShelf = (game: Game, run: RunState): readonly JarOnShelf[] => (modulesOf(game).find((m) => m.id === MOULT)?.hub as Partial<ThingHub> | undefined)?.shelf?.(game, run) ?? [];

/** A press that takes a relic back from whoever wears it, and no moult. */
const isBack = (payload: string): boolean => payload.startsWith(BACK);
const sum = (es: EncSim, of: ThingRule | Rule): number => numbersOf(es, of).reduce((n, x) => n + x, 0);
const has = (es: EncSim, of: ThingRule | Rule): boolean => numbersOf(es, of).length > 0;
/** The same between fights, where only relics count. */
const held = (game: Game, run: Pick<RunState, "relics">, of: ThingRule): number => run.relics.reduce((n, r) => n + (game.content.relics[r]?.passives.statics ?? []).reduce((m, s) => m + (s.mod === "mech" && s.id === MOULT && s.of === of ? s.n : 0), 0), 0);
const holds = (game: Game, r: RelicId, of: ThingRule): boolean => game.content.relics[r]?.passives.statics.some((s) => s.mod === "mech" && s.id === MOULT && s.of === of) === true;

/** The Might that health lost since the last moult will be worth in the next one, on top of its Shell. */
const apronMight = (es: EncSim, s: Fought, shed: number, beside?: number, per: number = TUNING.per): number => mightOf(es, s, shed + s.things.lost, per, beside) - mightOf(es, s, shed, per, beside);

/** The Might of the hard fights won with the cord on. */
const trophyMight = (es: EncSim): number => (has(es, "broken") ? 0 : (((es.run.mech?.[MOULT] ?? {}) as Carried).trophies ?? 0) * sum(es, "trophy"));

/** The relics that the chest or the shop she comes from showed her, dealt again as they were. */
function shown(game: Game, now: RunState, { had }: Dawn): readonly RelicId[] {
  const stop = now.map === undefined ? null : stopAt(now.map);
  const does = stop === null ? undefined : game.content.map?.kinds[stop.kind]?.does;
  const run = { ...now, relics: now.relics.slice(0, had) };
  if (does?.does === "fence") return rollFenceStock(game, run).relics.map((r) => r.relic);
  return does?.does === "prize" ? rollRelics(game, run, rngKeys.prize(run.act, stop!.id, "relics"), relicPool(game, run, ["common", "uncommon", "rare"]), does.relics ?? 0, 0) : [];
}
/** Whether she stands at an oyster or an event of the first act, where a rare relic is half as likely as another. None could be met there until the owner said that a great find may come early and a whole run be built on it (2026-12-27). */
const seldomRare = (run: RunState): boolean => run.act === 1 && run.map !== undefined && !["hard", "shop"].includes(stopAt(run.map)?.kind ?? "");
/** What is kept of the act so far, with what was in sight and is not hers. */
const passedBy = (run: RunState, { left }: Carried, sight: readonly RelicId[]): Left => ({ act: run.act, relics: [...new Set([...(left?.act === run.act ? left.relics : []), ...sight.filter((r) => !run.relics.includes(r))])] });

/** What a relic of hers makes of what a stop ahead promises (`says`, the core's own words), as the map's sentence; null where those are true. A later relic that changes what a fight, a rest, a shop or a chest gives says it here and in `gives`. */
export function promised(game: Game, run: Pick<RunState, "relics">, kind: string, says: string): string | null {
  if (kind === "rest") return held(game, run, "awake") > 0 ? `H${says.split(", or")[0]!.slice(1)}. Every card you have is upgraded.` : null;
  if (held(game, run, "contract") === 0 || (kind !== "fight" && kind !== "hard")) return null;
  const pays = [...(/^[\d to]+ pearls/.exec(says) ?? []), ...(kind === "hard" ? ["two relics, each a choice of three"] : [])];
  return pays.length === 0 ? "Pays nothing." : `Pays ${pays.join(" and ")}, but no card.`;
}

/** What a stop of this kind gives her, in the few words the list beside the map has room for; none where its name says it. */
export function gives(game: Game, run: Pick<RunState, "relics">, kind: string): string {
  const contract = held(game, run, "contract") > 0;
  const all: Readonly<Record<string, string>> = { fight: contract ? "a jar" : "a card", hard: contract ? "two relics" : "a relic", event: "a choice", rest: held(game, run, "awake") > 0 ? "heal" : "heal or upgrade", chest: "choose a relic" };
  return all[kind] ?? "";
}

/**
 * What going to this stop next costs her in health: the climb, where no road leads there from the stop she stands on. The map shows it
 * on the stop. The core lists the roads of the page first and puts the ways the irons open after them, so a road of the page stands
 * no later than the last one into the boss.
 */
export function climbTo(game: Game, run: Pick<RunState, "relics">, map: Pick<MapView, "at" | "paths" | "stops">, to: string): number {
  const boss = map.stops.find((s) => s.kind === LAST_STOP)?.id, made = map.paths.slice(0, map.paths.findLastIndex(([, b]) => b === boss) + 1);
  return map.at === null || made.some(([a, b]) => a === map.at && b === to) ? 0 : held(game, run, "climb");
}
const climbed = (n: number, from: MapStop | null | undefined, to: Pick<MapStop, "id">): number => (from == null || from.to.includes(to.id) ? 0 : n);

/** How many cards a rest upgrades for her with these relics on. */
export const upgradesAtRest = (game: Game, run: Pick<RunState, "relics">): number => (held(game, run, "awake") > 0 ? 0 : economyValue(game, run as RunState, "studyUpgrades"));

export function withThings(inner: Mechanic, wears: { readonly start: RelicId; readonly jars: readonly Jar[]; readonly asks: Readonly<Record<RelicId, Asks>>; readonly leans: Readonly<Record<string, readonly Way[]>> }): Mechanic {
  const does = (es: EncSim, s: Fought, ev: Does, n: number, ctx: EffectCtx = SELF): void => void inner.ownOp!.apply(es, s as unknown as Json, ev, n, ctx);
  const of = (s: Json): Fought => s as unknown as Fought;

  const priced = (es: EncSim, s: Json, card: CardUid, face: CardFace): number => {
    const dear = dearer(es, card, face);
    return inner.costs!(es, s, card, dear) - inner.costLess!(es, s, card, dear);
  };
  /** Whether a card would cost her a limb now: she lacks the energy, and has a limb to spare beside any the card takes itself. */
  function byLimb(es: EncSim, s: Json, card: CardUid, face: CardFace): boolean {
    if (!has(es, "nippers") || isFavor(es.run, card) || once(es, card) || leads(es, s, card)) return false;
    const def = defOf(es.game, es.run, card);
    const takes = def.type !== "junk" && (def.mech?.[MOULT] as unknown as CardData | undefined)?.sides[es.run.deck[card]!.tier > 0 ? 1 : 0].limb === true;
    return limbsOf(of(s)) > (takes ? 2 : 1) && priced(es, s, card, face) > es.enc.player.energy;
  }
  /** While what she walks in wearing goes on her. */
  let walksIn = false;
  /** The next n hits miss her, those a foe still throws at her in this turn: a miss that kept let nothing land on her in 90 turns (the Dowager, 2026-12-23). */
  const duck = (_es: EncSim, s: Fought, n: number): void => { s.slip += n; s.things.brief += n; };
  /** The misses she had for this turn only are gone. */
  const upright = (s: Fought): void => { s.slip -= s.things.brief; s.things.brief = 0; };
  /** The hits that the peg still turns into a limb. */
  const pegged = (es: EncSim, s: Fought): number => (s.things.pegged ? 0 : sum(es, "peg"));
  /** Chained Collars: a foe that stands alone, for the first time, is Cracked. */
  function lone(es: EncSim, s: Fought): void {
    const left = es.enc.enemies.filter((e) => e.hp > 0), n = sum(es, "couple");
    if (n === 0 || left.length !== 1 || s.things.alone === left[0]!.uid) return;
    s.things.alone = left[0]!.uid;
    applyStatus(es, { unit: "enemy", uid: left[0]!.uid }, "exposed", n, SELF);
  }
  /** Whether it is an attack that would cost nothing as the first of the fight (Quick Hook). */
  const leads = (es: EncSim, s: Json, card: CardUid): boolean => has(es, "gaff") && !of(s).things.led && !isFavor(es.run, card) && defOf(es.game, es.run, card).type === "attack";
  /** Read whenever her hand may have changed and before she can play from it. */
  const lookOver = (es: EncSim, s: Fought): void => void (s.things.free = es.enc.piles.hand.some((h) => h.free === true) ? es.enc.piles.hand.filter((h) => h.free === true).map((h) => h.uid) : []);

  const DOES: { readonly [K in ThingDoes]: (es: EncSim, s: Fought, n: number, ctx: EffectCtx) => void } = {
    aims: (_es, s, n) => void Object.assign(s.things, { due: n, struck: 0, fell: false }),
    goesOn(es, s, n, ctx) {
      // A hit cut to nothing on one that still stands is not left over (a player, 2026-12-25).
      if (s.things.fell !== true) return;
      for (let left = s.things.due - s.things.struck; left > 0; left--) {
        const next = touchable(es).find((e) => e.hp > 0);
        if (next !== undefined) dealHit(es, ctx.source, PLAYER, { unit: "enemy", uid: next.uid }, n, ctx.source.src === "card" && ctx.source.attack);
      }
    },
    goesAfter: (es, s, n) => void (s.broke !== undefined && dealHit(es, SELF.source, PLAYER, { unit: "enemy", uid: s.broke.foe }, n, false)),
    apron: (_es, s, n) => void (s.things.lost += n),
    apronPays(es, s, _n, ctx) {
      const might = apronMight(es, s, s.shedLast, s.oldShed, s.tightShed ?? TUNING.per), wind = s.windShed ?? null, shed = s.shedLast + s.oldShed, { lost } = s.things;
      s.things.lost = 0;
      const per = s.tightShed ?? TUNING.per, hurls = hurlsOf(es, s, s.shedLast + lost, per, s.oldShed) - hurlsOf(es, s, s.shedLast, per, s.oldShed);
      if (hurls > 0) inner.ownOp!.apply(es, s as unknown as Json, "hurl", hurls, SELF);
      // Get My Wind Back: her moult gave energy and cards, and so does this.
      if (wind !== null) return gets(es, s, worth(shed + lost, wind) - worth(shed, wind));
      if (might > 0) applyStatus(es, PLAYER, "grit", might, { ...ctx, source: SMELLED });
    },
    trophies(es, s, _n, ctx) {
      const might = s.moults === 1 && s.oldShed > 0 && s.windShed == null ? trophyMight(es) : 0;
      if (might > 0) applyStatus(es, PLAYER, "grit", might, { ...ctx, source: SMELLED });
    },
    broom(es, s, n, ctx) {
      if (s.shedLast < n || s.cast <= 0) return;
      does(es, s, "stand", 1, ctx);
      s.things.behind = es.enc.turn;
    },
    kettle(es, s, n) {
      const pots = Math.floor(s.cast / n);
      if (pots <= 0) return;
      s.cast = 0;
      pushEffect(es, [{ op: "delay", effect: [{ op: "gainEnergy", n: pots }, { op: "draw", n: pots }], fixed: "now" }], SELF, null);
    },
    lodger(es, s, _n, ctx) {
      const amount = inner.counter!(es, s as unknown as Json, "cast" satisfies CountOf, ctx);
      if (amount > 0) pushEffect(es, [{ op: "damage", amount, times: 1, target: { sel: "allEnemies" } }], SELF, null);
      if (s.cast > 0) s.cast = Math.floor(s.cast / 2);
      else if (s.stand !== null) s.stand = { ...s.stand, hp: Math.ceil(s.stand.hp / 2) };
    },
    owner(es, _s, n) {
      const pays = Math.min(n, es.run.gold);
      if (pays <= 0) return;
      emitMech(es, MOULT, "paysOwner", pays, () => `${es.game.content.relics["cuirass" as never]!.name}: you pay the owner ${pearls(pays)}.`);
      gainGold(es, -pays);
    },
    hush(es, s, _n, ctx) {
      const foes = es.enc.enemies.map((e) => ({ e, intent: e.intent }));
      for (const { e } of foes) e.intent = null;
      does(es, s, "moult", 1, ctx);
      for (const { e, intent } of foes) e.intent = intent;
    },
    glue(es, s, n, ctx) {
      s.cast += n;
      does(es, s, "stand", 1, ctx);
    },
    chalk(es, s, n) {
      s.things.wet = es.enc.turn;
      s.holds = Math.max(s.holds, es.enc.player.block + n);
      addBlock(es, PLAYER, n, SELF.source);
    },
    bare(es, _s, _n, ctx) {
      const foe = es.enc.enemies.find((e) => e.uid === ctx.target);
      if (foe !== undefined) loseBlock(es, { unit: "enemy", uid: foe.uid }, foe.block);
    },
    dress: (_es, s, n) => void (s.things.wound ||= n),
    splint: (_es, s, n) => void (s.moults === 2 && (s.grown += n)),
    duck,
    blister(es, s, n, ctx) {
      const more = es.enc.player.statuses.grit * (n - 1);
      if (more <= 0) return;
      applyStatus(es, PLAYER, "grit", more, ctx);
      s.things.lent += more;
    },
  };
  const COUNTS: { readonly [K in ThingCount]: (es: EncSim, s: Fought) => number } = { shut: (_es, s) => (s.things.shut ? 1 : 0), wound: (_es, s) => s.things.wound };

  /** Why no moult can be made now, while the plaster is wet. */
  const dries = (es: EncSim, s: Json): string | null => (of(s).things.wet === es.enc.turn ? "The plaster is still wet." : null);
  /** Why an attack cannot be played now, with a cast standing in its way. */
  const barred = (es: EncSim, s: Json, card: CardUid): string | null => (of(s).things.behind === es.enc.turn && of(s).stand !== null && defOf(es.game, es.run, card).type === "attack" ? "Your old shell stands in the way." : null);
  /** Whether the Camp Bed keeps Shell off her for the rest of this turn. */
  const abed = (es: EncSim, s: Json): boolean => has(es, "bed") && of(s).moultsNow > 0;
  /** Why a card that only gives Shell cannot be played with the Wallfish's Tongue, or with the Camp Bed after a moult, where nothing answers a card like it. */
  function bared(es: EncSim, s: Json, card: CardUid, { effect }: CardFace): string | null {
    const rasps = has(es, "rasp") && !isFavor(es.run, card), left = rasps ? noShell(effect) : has(es, "bed") ? noShell(effect, abed(es, s) ? "moulted" : "bed") : effect;
    if (effect.length === 0 || left.length > 0 || answered(es, "skill") || eaten(es, s as unknown as S)) return null;
    // By its name: a player read "Gain 0 Shell" all evening and found the relic it came from after fifteen others (player 11, 2026-12-24).
    return `${relicDef(es.game.content, relicId(rasps ? "rasp" : "bed")).name}: no Shell.`;
  }
  /** Whether a card or a jar is a moult too. */
  function climbs(es: EncSim, card: CardUid): boolean {
    const def = defOf(es.game, es.run, card);
    if (def.type === "junk") return false;
    return (def.mech?.[MOULT] as unknown as CardData | undefined)?.sides[es.run.deck[card]!.tier > 0 ? 1 : 0].moults !== undefined;
  }

  // ---- the moult she makes herself, where a relic changes its price or lets her do it Soft ---------------------------

  const free = (es: EncSim): boolean => has(es, "jack") && es.enc.player.block <= sum(es, "jack");
  /** Asks the rule as if she had the energy a free moult does not need, and the Shell that the Shoehorn stands in for. */
  function eased<T>(es: EncSim, ask: () => T): T {
    const p = es.enc.player;
    const energy = free(es) ? moultCost(es) : 0;
    const block = bareMoult(es) ? sum(es, "shoehorn") : 0, s = fightOf(es)!, { old, idle } = s;
    p.energy += energy;
    p.block += block;
    if (block > 0) Object.assign(s, NEW);
    try {
      return ask();
    } finally {
      p.energy -= energy;
      p.block -= block;
      Object.assign(s, { old, idle });
    }
  }
  /** What is lent was not on last turn, and has not paid yet, whatever she wore before it. */
  const NEW = { old: 0, idle: 0 } as const;
  /** Moults with nothing on, as if in the Shell the Shoehorn stands in for. */
  function unshod(es: EncSim, health: number, go: () => void): void {
    const at = fightOf(es)! as Fought;
    if (health > 0) loseHp(es, PLAYER, health, { src: "relic", relic: relicId("shoehorn") });
    if (es.enc.outcome !== null) return;
    es.enc.player.block = sum(es, "shoehorn");
    Object.assign(at, NEW);
    go();
  }
  const bareMoult = (es: EncSim): boolean => es.enc.player.block === 0 && has(es, "shoehorn");
  /** What a moult with nothing on takes by a card: the first of a turn nothing. For nothing each time, Split the Back and Shan't
   *  Miss It went round for ever with it, on one card (2026-12-24, test/endless.test.ts). */
  const shoeHealth = (es: EncSim): number => (bareMoult(es) && fightOf(es)!.moultsNow > 0 ? sum(es, "shoehornAgain") : 0);
  /** The same by the button: nothing for the turn's own, whatever has moulted before it, as with Shell on (a player, 2026-12-25); and every one past that asks it by itself. */
  const pressHealth = (es: EncSim, s: Json): number => (ownMoults(es, of(s)) > 0 || pressesAgain(es, of(s)) ? 0 : shoeHealth(es));
  const shoeKills = (es: EncSim, health = shoeHealth(es)): string | null => (health > 0 && es.run.hp <= health ? "Another moult would kill you." : null);
  /** Whether a card or a jar is a moult she can make with nothing on. */
  const slipsOut = (es: EncSim, { effect }: CardFace): boolean => bareMoult(es) && /"ev":"(?:moult|moultAt|hush)"/.test(JSON.stringify(effect));

  // ---- jars -----------------------------------------------------------------------------------------------------------

  const jarName = (game: Game, id: FavorId): string => game.content.favors?.[id]?.name ?? id;
  const carried = (r: Json | null): Carried => (r ?? {}) as Carried;
  const full = (run: RunState): boolean => favorsOf(run).length >= RACK;
  /** The shop's jars by the stop it stands at, the ones already bought taken out. */
  function shelf(game: Game, run: RunState, r: Json | null): readonly { readonly jar: Jar; readonly payload: string; readonly price: number }[] {
    const stop = run.map === undefined ? null : stopAt(run.map);
    if (stop === null) return [];
    const at = `${run.act}/${stop.id}`;
    const left = [...wears.jars];
    const out: { jar: Jar; payload: string; price: number }[] = [];
    for (let k = 0; k < JARS.shelf && left.length > 0; k++) {
      const { jar } = drawFrom(mapSeed(run), rngKeys.event(run.act, stop.id, "jars"), k, lots(left), (x) => x.lot)!;
      left.splice(left.indexOf(jar), 1);
      const payload = `jar:${at}:${jar.id}`;
      if (carried(r).sold?.includes(payload) !== true) out.push({ jar, payload, price: JARS.price[jar.rarity] });
    }
    return game.content.favors === undefined ? [] : out;
  }

  const hub = inner.hub!;
  const shop: ThingHub = {
    ...hub,
    atFence: true,
    shelf: (game, run) => shelf(game, run, run.mech?.[MOULT] ?? null).map(({ jar, payload, price }) => ({ id: jar.id, price, key: full(run) || run.gold < price ? null : `mech:${MOULT}:${payload}`, not: full(run) ? `You already carry ${RACK} jars.` : null })),
    menu: (game, run, r, at) => {
      if (at?.screen !== "fence") return hub.menu(game, run, r, at);
      if (full(run)) return [];
      return shelf(game, run, r).flatMap(({ jar, payload, price }): HubOffer[] => (run.gold < price ? [] : [{ payload, name: `Buy ${jar.name}`, price: pearls(price), gives: jarName(game, jar.id) }]));
    },
    apply: (sim: Sim, r, payload) => {
      const { run } = sim.state;
      if (!payload.startsWith("jar:")) {
        const sight = eventAt(sim.game, sim.state)?.choices.flatMap((c) => c.gets.flatMap((g) => g.relic ?? [])) ?? [];
        const next = { ...(r as object), ...(hub.apply(sim, r, payload) as object) };
        return { ...next, left: passedBy(run, next, sight) };
      }
      const want = shelf(sim.game, run, r).find((j) => j.payload === payload);
      if (want === undefined || run.gold < want.price || full(run)) throw new Error(`no jar here is sold as ${payload} now`);
      gainGold(sim, -want.price);
      gainFavor(sim, want.jar.id);
      return { ...(r as object), sold: [...(carried(r).sold ?? []), payload] };
    },
  };
  /** The Might that comes as her limbs grow back in a moult (You Should See the New One): its number, or 1 for each limb she then has. */
  const backMight = (es: EncSim, at: Fought): number => {
    if (at.moultsNow > 0 || at.lost === 0) return 0;
    const limbs = limbsOf(at) + at.lost + sum(es, "grows");
    const does = triggersOn(es, "mech").flatMap(({ trigger: t }) => (t.on === "mech" && t.id === MOULT && t.ev === "regrown" ? t.effect : []));
    return at.lost * does.reduce((n, e) => n + (e.op !== "gainGrit" ? 0 : typeof e.n === "number" ? e.n : limbs), 0);
  };
  const observe = (es: EncSim, s: Json): Json => {
    const at = of(s);
    const view = eased(es, () => inner.observe!(es, s)) as unknown as MoultView;
    const shell = es.enc.player.block;
    const lent = bareMoult(es) ? sum(es, "shoehorn") : 0, gives = mightOf(es, at, lent + shell), kept = keptOf(es, gives), hurt = apronOn(es) ? at.things.lost : 0, cord = at.moults === 0 && view.old > 0 && at.wind == null ? trophyMight(es) : 0, wind = getsOf(es, at, lent + shell + hurt), back = backMight(es, at);
    const might = kept + (hurt > 0 ? apronMight(es, at, lent + shell) : 0) + cord + back;
    // Said while she can still change it: with a Plate on, the hurdle is no use to her and the blow is whole.
    const halved = view.halved || (shell === 0 && at.wedge === 0 && has(es, "wedge"));
    const mine: ThingView = { door: !has(es, "hinge") ? null : at.things.shut || shuts(es, at) ? "shuts" : at.things.held ? "used" : "ready", brief: at.things.brief, bed: abed(es, s), silk: es.run.relics.includes(relicId("silk")) && es.enc.phase === "player" && es.enc.player.energy > 0 && at.things.brief === 0 && es.enc.player.block === 0 };
    const why = dries(es, s) ?? shoeKills(es, pressHealth(es, s)) ?? view.moult.why, torn = tornBy(es, gives);
    return { ...view, halved, better: view.better + pegged(es, at), shell, soft: shell === 0, moult: { ...view.moult, why, torn, health: view.moult.health + (why === null ? torn + pressHealth(es, s) : 0), cost: free(es) ? 0 : view.moult.cost, might, taken: gives - kept, lent, hurt, cord, back, ...(wind === null ? {} : { gets: wind }), ...(view.moult.hurls === undefined ? {} : { hurls: { ...view.moult.hurls, n: hurlsOf(es, at, lent + shell + hurt) } }) }, ...mine } as unknown as Json;
  };
  const { hooks } = inner;
  return {
    ...inner,
    init: (es, run) => {
      const s = of(inner.init!(es, run));
      s.things = { lost: 0, wall: 0, rasp: 0, last: null, shut: false, looked: false, dealt: [], held: false, brief: 0, due: 0, struck: 0, free: [], wet: 0, lent: 0, behind: 0, pegged: false, led: false, wound: 0, alone: null };
      s.slip += sum(es, "lure");
      s.lost = Math.min(limbsOf(s) - 1, sum(es, "jaws"));
      s.grown += sum(es, "bud");
      return s as unknown as Json;
    },
    copy: (s) => {
      const c = of(inner.copy!(s));
      c.things = { ...c.things };
      return c as unknown as Json;
    },
    run: {
      ...inner.run!,
      init: (game, run) => {
        // She walks in with it, whoever starts the run; a run set up with relics of its own may hold it already.
        if (!run.relics.includes(wears.start)) run.relics = [wears.start, ...run.relics];
        return inner.run?.init(game, run) ?? { met: [] };
      },
      setsOut: (sim, r, to) => {
        const { run } = sim.state, { stops, taken } = run.map!;
        const n = climbed(held(sim.game, run, "climb"), stops.find((s) => s.id === taken.at(-2)), to);
        if (n > 0) {
          run.hp -= n;
          sim.log.emit({ e: "hp", unit: PLAYER, delta: -n, after: run.hp, cause: "damage" });
        }
        return inner.run?.setsOut?.(sim, r, to) ?? r;
      },
      settle: (sim, r, after) => {
        const paid = after === "pass" ? held(sim.game, sim.state.run, "ticket") : 0;
        if (paid > 0) gainGold(sim, paid);
        if (held(sim.game, sim.state.run, "awake") > 0) for (const c of deckCards(sim.state.run)) if (c.tier === 0 && cardDef(sim.game.content, c.card).type !== "junk") raiseTier(sim, c.uid);
        const now = (inner.run?.settle?.(sim, r, after) ?? r) as Json;
        const { run } = sim.state, at = run.map?.at ?? null, kept = carried(now), { dawn } = kept;
        if (after !== "day" || (dawn?.act === run.act && dawn.at === at)) return now;
        const left = passedBy(run, kept, dawn?.act === run.act ? shown(sim.game, run, dawn) : []);
        const frail = held(sim.game, run, "frail");
        if (frail > (kept.frail ?? 0)) lowerMostHealth(sim, frail - (kept.frail ?? 0));
        return { ...(now as object), frail, left, dawn: { act: run.act, at, had: run.relics.length } satisfies Dawn };
      },
      close: (es, s, r) => {
        const c = carried(r);
        const won = es.enc.tier === "elite" && has(es, "trophy") ? 1 : 0;
        const dealt = s === null ? [] : of(s).things.dealt, slain = fightOf(es)?.fell ?? 0, swells = swellsBy(kindOf(es.game), es.enc.tier);
        return { ...((inner.run?.close(es, s, r) ?? r) as object), ...(slain > 0 ? { slain } : {}), ...(swells > 0 ? { grew: (c.grew ?? 0) + swells } : {}), ...(dealt.length > 0 ? { left: passedBy(es.run, c, dealt) } : {}), ...(won + (c.trophies ?? 0) > 0 ? { trophies: (c.trophies ?? 0) + won } : {}), ...(has(es, "laces") ? { laced: es.enc.player.block } : {}) };
      },
      carried: (game, r, fight, run) => {
        const c = carried(r);
        const cord = run === undefined ? 0 : (c.trophies ?? 0) * held(game, run, "trophy"), laced = run === undefined || fight !== undefined || held(game, run, "laces") === 0 ? 0 : (c.laced ?? 0);
        return [inner.run?.carried?.(game, r, fight, run) ?? "", run === undefined || kindOf(game).swells === null ? "" : `Your shell holds ${holdsIn(kindOf(game), run)}`, cord > 0 ? `${cord} more Might from the first moult of a fight; it needs Shell from last turn in it` : "", laced > kindOf(game).wears ? `${laced} Shell still on from the last fight` : ""].filter((x) => x !== "").join("; ") || null;
      },
    },
    hub: shop,
    acts: {
      ...inner.acts!,
      // A relic taken back from the Porter is no moult: with the Shoehorn it put 10 Shell on her, and cost what a moult costs (a player, 2026-12-28).
      menu: (es, s) => (dries(es, s) === null && shoeKills(es, pressHealth(es, s)) === null ? eased(es, () => inner.acts!.menu(es, s)) : inner.acts!.menu(es, s).filter(isBack)),
      // What a relic lends or adds counts: it said "0 Shell for 0 Might" in the Shoehorn, and Might came (2026-12-25).
      // Of the moult alone: each relic The Porter gives back was called one too (the page beside its text, 2026-12-26).
      name: (es, s, payload) => (isBack(payload) ? inner.acts!.name(es, s, payload) : ((v) => `moult: ${v.shell + (v.moult.lent ?? 0)} Shell for ${v.moult.hurls === undefined ? `${v.moult.might} Might` : `${v.moult.hurls.n} damage to the nearest foe`}`)(observe(es, s) as unknown as MoultView)),
      problem: (es, s, payload) => isBack(payload) ? inner.acts!.problem(es, s, payload) : dries(es, s) ?? shoeKills(es, pressHealth(es, s)) ?? eased(es, () => inner.acts!.problem(es, s, payload)),
      apply(es, s, payload) {
        if (isBack(payload)) { inner.acts!.apply(es, s, payload); return lone(es, of(s)); }
        const at = of(s);
        if (free(es)) es.enc.player.energy += moultCost(es);
        if (bareMoult(es)) unshod(es, pressHealth(es, s), () => inner.acts!.apply(es, s, payload));
        else inner.acts!.apply(es, s, payload);
      },
    },
    ownOp: {
      apply(es, s, ev, n, ctx) {
        const at = of(s);
        const mine = DOES[ev as ThingDoes];
        if (mine !== undefined) mine(es, at, n, ctx);
        else if ((ev === "moult" || ev === "moultAt") && bareMoult(es)) unshod(es, shoeHealth(es), () => does(es, at, ev, n, ctx));
        else if (ev === "pierce" && has(es, "couple") && !touchable(es).some((e) => e.uid === ctx.target)) inner.ownOp!.apply(es, s, ev, n, { ...ctx, target: touchable(es)[0]?.uid ?? null });
        else inner.ownOp!.apply(es, s, ev, n, ctx);
        if (ev === "react") lookOver(es, at);
        return true;
      },
      text: inner.ownOp!.text,
    },
    counter: (es, s, name, ctx) => (COUNTS[name as ThingCount] !== undefined ? COUNTS[name as ThingCount](es, of(s)) : name === ("mightBack" satisfies CountOf) && (has(es, "grease") || has(es, "rasp") || abed(es, s)) ? 0 : name === ("mightAtThree" satisfies CountOf) ? eased(es, () => inner.counter!(es, s, name, ctx)) : inner.counter!(es, s, name, ctx)),
    offersRelic: (_game, run, relic) => {
      const { emptiedBy = [] } = wears.asks[relic] ?? {};
      const { left } = carried(run.mech?.[MOULT] ?? null);
      return !emptiedBy.some((r) => run.relics.includes(relicId(r))) && !(left?.act === run.act && left.relics.includes(relic));
    },
    likelier: (game, run, thing) => { const { rarity } = game.content.relics[thing as RelicId] ?? {}; return rarity === undefined || rarity === "rare" || !seldomRare(run) ? 1 : 2; },
    relicSuits: (_game, run) => {
      const counts = new Map<Way, number>();
      for (const c of deckCards(run)) for (const way of wears.leans[c.card] ?? []) counts.set(way, (counts.get(way) ?? 0) + 1);
      const most = Math.max(...counts.values());
      return (relic) => (wears.asks[relic]?.ways ?? []).some((way) => counts.get(way) === most);
    },
    // "Your cards cost nothing": whatever makes one dearer, a card that costs nothing stays so (the Sledgehammer and Hold of a Leg asked 1 and 3, two players, 2026-12-23).
    costs: (es, s, card, face) => (once(es, card) ? 0 : inner.costs!(es, s, card, dearer(es, card, face))),
    costLess: (es, s, card, face) => (once(es, card) ? 0 : of(s).things.free.includes(card) || leads(es, s, card) || byLimb(es, s, card, face) ? inner.costs!(es, s, card, dearer(es, card, face)) : inner.costLess!(es, s, card, dearer(es, card, face))),
    canPlay: (es, s, card, face) => (climbs(es, card) ? dries(es, s) : null) ?? barred(es, s, card) ?? bared(es, s, card, face) ?? (slipsOut(es, face) ? shoeKills(es) ?? eased(es, () => inner.canPlay!(es, s, card, face)) : inner.canPlay!(es, s, card, face)),
    draw: (es, s, chassis) => Math.max(1, inner.draw!(es, s, chassis) - sum(es, "fewer")),
    cardText: (game, card, tier, relics, now) => {
      const whole = inner.cardText!(game, card, tier, relics, now);
      if (whole === null || card.type === "junk") return whole;
      // A card that comes back does not with Everything Must Go: it is gone.
      const said = ((relics ?? now?.run.relics ?? []) as readonly string[]).includes(ONCE) ? whole.replace(/ ?[^.]*(?:comes back to your hand|take this back)[^.]*\.(?: This turn it [^.]*\.)?/g, "") : whole;
      const fight = now?.fight ?? null, uid = now?.inHand ?? null;
      const on = (of: ThingRule): boolean => (fight !== null ? relicsOn(fight) : relics ?? now?.run.relics ?? []).some((r) => holds(game, r as RelicId, of));
      const played = card.type !== "habit" && !("favor" in card && card.favor === true);
      const set = fight !== null && holdsRule(fight, "noShell");
      const none = (on("rasp") && played) || (on("bed") && card.type !== "habit" && fight !== null && abed(fight, fight.enc.mech![MOULT]!) && !said.includes("next two turns")) ||
        // Don't Let It Set: Borrowed Door+ and Layer on Layer+ still promised Shell beside it (2026-12-25).
        (card.type !== "habit" && set);
      const dry = none ? reword(said, RASPED) : said, words = on("grease") ? reword(said, GREASY) : on("bed") || set ? reword(dry, UNSET) : dry;
      if (fight === null || uid === null || ("favor" in card && card.favor === true) || fight.enc.piles.hand.find((h) => h.uid === uid)?.free === true) return words;
      const face = faceOf(fight.game, fight.run, uid);
      const health = face !== null && slipsOut(fight, face) ? shoeHealth(fight) : 0;
      return `${words}${health > 0 ? ` Costs ${health} health.` : ""}${face !== null && byLimb(fight, fight.enc.mech![MOULT]!, uid, face) ? " Costs a limb." : ""}`;
    },
    face: (run, card, face, uid) => {
      const as = inner.face?.(run, card, face, uid) ?? face;
      return !run.relics.includes(ONCE) || String(card).startsWith("jar_") || as.keywords.includes("unplayable") ? as : { ...as, cost: 0 };
    },
    // Said once, by the relic, and not on every card: those that say it themselves would be lost among them.
    playedTo: (es, s, card) => (of(s).things.home === card && defOf(es.game, es.run, card).type !== "habit" ? "hand" : once(es, card) && defOf(es.game, es.run, card).type !== "habit" ? "exhausted" : (inner.playedTo?.(es, s, card) ?? null)),
    keepsHand: (es, s) => {
      const kept = inner.keepsHand?.(es, s) ?? [];
      if (!has(es, "hook")) return kept;
      const cost = (card: CardUid): number => playCost(es, card, faceOf(es.game, es.run, card)!);
      const open = es.enc.piles.hand.map((h) => h.uid).filter((uid) => !kept.includes(uid) && defOf(es.game, es.run, uid).type !== "junk");
      return open.length === 0 ? kept : [...kept, open.reduce((a, b) => (cost(b) > cost(a) ? b : a))];
    },
    offerTier: (game, run, r, tier) => (held(game, run, "awake") > 0 ? 1 : (inner.offerTier?.(game, run, r, tier) ?? tier)),
    offer: {
      now: (es) => (has(es, "contract") ? 0 : es.game.content.economy.offerSize),
      span: (game) => ({ least: 0, most: game.content.economy.offerSize }),
      says: "Three cards to choose one from.",
    },
    playing(es, s, card, cost, effect, given) {
      // A jar is no card: it does not use up what the next card has coming.
      if (isFavor(es.run, card)) return has(es, "funnel") ? [...effect, ...effect] : effect;
      const at = of(s), limb = cost === 0 && !at.things.free.includes(card) && byLimb(es, s, card, faceOf(es.game, es.run, card)!);
      // Paid before what made it free is used up: Pay in Shell took 8 Shell for a card that showed 0 (2026-12-24, test/cards.test.ts).
      let played = inner.playing!(es, s, card, cost, has(es, "rasp") ? noShell(effect) : effect, given);
      if (limb) does(es, at, "limb", 1);
      if (defOf(es.game, es.run, card).type === "attack") at.things.led = true;
      if (heavy(es, card) !== null) played = twiceOver(es, played);
      if (has(es, "trap") && at.moultsNow === 0 && defOf(es.game, es.run, card).type === "attack") played = twiceOver(es, played, true);
      return has(es, "couple") || effect.some((op) => op.op === "mech" && op.ev === ("spill" satisfies Does)) ? onward(played) : played;
    },
    hitBonus(es, s, foe, source) {
      let n = inner.hitBonus?.(es, s, foe, source) ?? 0;
      if (source.src !== "card" || !source.attack) return n;
      if ((es.enc.turnState.attacksPlayed ?? 0) === 0) n += es.enc.player.statuses.grit * sum(es, "steel");
      if (es.enc.player.block >= HEAVY) n += sum(es, "sinkers");
      if (of(s).price === 0) n += sum(es, "gaff");
      return n;
    },
    foeFell(es, s, foe) {
      inner.foeFell?.(es, s, foe);
      of(s).things.fell = true;
      const { resolving } = es.enc.piles;
      if (has(es, "loop") && resolving !== null && !isFavor(es.run, resolving)) of(s).things.home = resolving;
      // A shell broken round Loy is a kill: what is left of the blow finds him as he falls out of it.
      const { broke } = of(s);
      if (broke !== undefined && has(es, "couple")) broke.on = true;
    },
    foeHit(es, s, hit) {
      of(s).things.wall = es.enc.enemies.find((e) => e.uid === hit.foe)?.block ?? 0;
      return inner.foeHit?.(es, s, hit) ?? hit.amount;
    },
    afterFoeHit(es, s, hit) {
      inner.afterFoeHit?.(es, s, hit);
      // One that has fallen and got up again out of reach is not whom the card was aimed at.
      if (hit.source.src === "card" && touchable(es).some((e) => e.uid === hit.foe)) of(s).things.struck += 1;
      const over = hit.amount - of(s).things.wall - hit.lost;
      if (over > 0 && hit.source.src === "card" && has(es, "couple") && es.enc.enemies.find((e) => e.uid === hit.foe)?.hp === 0) {
        // Not to one out of reach: it went into the suit round the three lords, and that was gone for the turn (a player, 2026-12-28).
        const other = touchable(es).find((e) => e.uid !== hit.foe && e.hp > 0);
        if (other !== undefined) pushEffect(es, [{ op: "damage", amount: over, times: 1, target: { sel: "subject" } }], { ...SELF, subject: { subj: "enemy", uid: other.uid } }, null);
        else pushEffect(es, [thingDoes("goesAfter", over)], SELF, null);
      }
      const per = sum(es, "rasp");
      if (per === 0 || hit.lost <= 0 || hit.source.src !== "card" || defOf(es.game, es.run, hit.source.card).type !== "attack") return;
      const { things } = of(s);
      things.rasp += hit.lost;
      const shell = Math.floor(things.rasp / per);
      things.rasp -= shell * per;
      if (shell > 0) addBlock(es, PLAYER, shell, SELF.source);
    },
    beforeBlock(es, s, hit) {
      const by = hit.source.src === "enemy" ? hit.source.enemy : null;
      if (hit.attack && of(s).things.shut && !elsewhere(es, of(s), by)) {
        of(s).things.held = true;
        of(s).thrown = (of(s).thrown ?? 0) + hit.amount;
        emitMech(es, MOULT, "missed", hit.amount, () => "The door is shut.", by === null ? undefined : { foe: by });
        return { pass: 0, block: true, amount: 0 };
      }
      const at = of(s), pegs = pegged(es, at), { slip } = at;
      at.better += pegs;
      const had = at.better;
      const answer = inner.beforeBlock!(es, s, hit);
      // Those that would be gone soonest go first.
      if (at.slip < slip) at.things.brief = Math.max(0, at.things.brief - (slip - at.slip));
      if (at.better < had) at.things.pegged = true;
      else at.better -= pegs;
      return answer;
    },
    // Nobody climbs with the last of her health.
    economy: (game, run, field) => (inner.economy?.(game, run, field) ?? 0) - (field === "anyStop" && held(game, run, "climb") >= run.hp ? 1 : 0),
    foes: {
      ...inner.foes,
      acted(es, s, foe) {
        inner.foes?.acted?.(es, s, foe);
        const { phase, enemies } = es.enc;
        // The last of them that has a move has made it.
        if (phase === "enemy" && !(of(s).both ?? []).some((b) => b.foe === foe && b.made === 1) && !enemies.slice(enemies.findIndex((e) => e.uid === foe) + 1).some((e) => !e.justIn && e.intent !== null && !e.intent.hesitate)) upright(of(s));
      },
    },
    cleared: {
      most: 1,
      say(es, s) {
        const at = of(s), { resolving } = es.enc.piles;
        // A jar that ends the fight is never put down, which is where the engine takes it off the belt.
        if (resolving !== null && favorOf(es, resolving) !== null) useFavor(es, resolving);
        if (at.things.looked) return;
        at.things.looked = true;
        const per = sum(es, "token"), paid = per > 0 ? Math.floor((at.shedFirst ?? 0) / per) : 0;
        if (paid > 0) gainGold(es, paid);
        if (es.enc.tier === "elite" && has(es, "contract")) {
          const picks = sum(es, "contract");
          at.things.dealt = rollRelics(es.game, es.run, rngKeys.bonus(es.enc.key, 1), relicPool(es.game, es.run, ["common", "uncommon", "rare"]), 3 * picks, 0);
          es.enc.noRelic = true;
          for (let k = 0; k < picks; k++) es.enc.bonusRewards.push({ grant: "relicOf", relics: at.things.dealt.slice(3 * k, 3 * k + 3) });
        }
        if (favorsOf(es.run).length >= RACK || wears.jars.length === 0) return;
        const found = jarIn(es, wears.jars);
        // At once, and not as a reward to come: the page of what the fight paid shows it beside the pearls.
        if (found !== null) gainFavor(es, found.id);
      },
    },
    hooks: {
      ...hooks,
      turnStart(es, s) {
        const at = of(s);
        at.things.shut = false;
        // Where the last of the foes made no move, nothing ended their turn before this.
        upright(at);
        walksIn = es.enc.turn === 1;
        hooks.turnStart?.(es, s);
        walksIn = false;
        if (es.enc.turn > 1 && at.lost > 0) does(es, at, "regrow", sum(es, "moss"));
        const { last } = at.things;
        at.things.last = null;
        if (last !== null && has(es, "thumb") && es.enc.piles.discard.includes(last)) {
          toHandOrDiscard(es, last);
          const back = es.enc.piles.hand.find((h) => h.uid === last);
          if (back !== undefined) back.free = true;
        }
        lookOver(es, at);
        lone(es, at);
        if (es.enc.turn !== 1) return;
        // What she walks in with else is no more than this already.
        const laced = has(es, "laces") ? (carried(es.run.mech?.[MOULT] ?? null).laced ?? 0) - es.enc.player.block : 0;
        if (laced > 0) does(es, at, "overfill", laced);
        const { block } = es.enc.player;
        const dry = sum(es, "cover"), more = Math.max(has(es, "full") ? at.holds - block : 0, dry);
        if (more > 0) addBlock(es, PLAYER, more, SELF.source);
        if (has(es, "full")) at.idle = Math.max(0, es.enc.player.block - block - dry);
        if (dry > 0) at.old = es.enc.player.block;
        if (!has(es, "left")) return;
        DOES.hush(es, at, 1, SELF);
        does(es, at, "react", 1);
      },
      blockComing(es, s, n) {
        if (abed(es, s as unknown as Json)) return 0;
        if (walksIn) n = Math.max(0, n - sum(es, "lighter"));
        if (n <= 0 || !has(es, "grease")) return hooks.blockComing!(es, s, n);
        duck(es, of(s), 1);
        return 0;
      },
      cardDone(es, s, card, target) {
        of(s).things.last = card;
        of(s).things.home = null;
        lone(es, of(s));
        lookOver(es, of(s));
        hooks.cardDone?.(es, s, card, target);
      },
      turnEnd(es, s, end) {
        const at = of(s);
        at.things.shut = shuts(es, at);
        hooks.turnEnd?.(es, s, end);
        changeStacks(es, PLAYER, "grit", -at.things.lent);
        at.things.lent = 0;
      },
    },
    observe,
  };
}

/** Whether a foe's blow goes to its cast, to itself or to another foe, and never comes to her door. */
const elsewhere = (es: EncSim, s: Fight, by: EnemyUid | null): boolean =>
  [...s.shut, ...s.turned].some((x) => x.foe === by) || (s.front !== null && (s.front.foe !== by || (s.front.both && es.enc.enemies.some((e) => e.uid !== by && e.hp > 0))));

/** Whether the Hinge would keep every hit off her if she ended her turn now. A turn in which nothing hit her does not use it up. */
const shuts = (es: EncSim, s: Fought): boolean => has(es, "hinge") && !s.things.held && es.enc.player.energy >= sum(es, "hinge");

const apronOn = (es: EncSim): boolean => relicsOn(es).some((r) => es.game.content.relics[r]?.passives.triggers.some((t) => t.effect.some((o) => o.op === "mech" && o.ev === ("apronPays" satisfies ThingDoes))) === true);

/** A card's words with no Shell in them, wherever it stands: what is left of it does what it does. */
const noShell = (effect: Effect, by: keyof typeof NONE = "rasp"): Effect =>
  effect.flatMap((op): readonly Op[] => {
    if ((op.op === "block" && by !== "bed") || (op.op === "mech" && op.id === MOULT && NONE[by].has(op.ev))) return [];
    if (op.op === "if") { const so = { ...op, then: noShell(op.then, by), else: noShell(op.else, by) }; return so.then.length + so.else.length > 0 ? [so] : []; }
    // What comes on a later turn comes with the Camp Bed too.
    if (op.op === "repeat" || (op.op === "delay" && by === "rasp")) { const so = { ...op, effect: noShell(op.effect, by) }; return so.effect.length > 0 ? [so] : []; }
    return [op];
  });
/** A card's blows with what is left of their hits going on to whoever stands, once the foe it was aimed at has fallen: with the Chained Collars, and of And the One Behind Him. Of every other card they are lost. */
const onward = (effect: Effect): Effect =>
  effect.flatMap((op): readonly Op[] => {
    if (op.op === "damage" && op.target.sel === "chosen") return [thingDoes("aims", op.times), op, thingDoes("goesOn", op.amount)];
    if (op.op === "if") return [{ ...op, then: onward(op.then), else: onward(op.else) }];
    return op.op === "repeat" ? [{ ...op, effect: onward(op.effect) }] : [op];
  });
/** The moult's own ways to put Shell on her that come to nothing: with the Rasp, with the Camp Bed, and with that after a moult. */
const WEARS = ["buckram", "overfill", "mightBack", "wear", "wearKeep"] satisfies Does[], AFTER = ["eyes", "eyesHalf"] satisfies Does[];
const NONE: Readonly<Record<"rasp" | "bed" | "moulted", ReadonlySet<string>>> = { rasp: new Set(WEARS), bed: new Set(AFTER), moulted: new Set([...WEARS, ...AFTER, "chalk"]) };

/** What a card says of Shell where the Axle Grease makes a miss of it: one miss for each time it gives any, however much. */
const GREASY: readonly (readonly [RegExp, string])[] = [
  [/, even past what your shell holds|, or \d+ if you are Soft(?=, now)| Lose \d+ Shell as your next turn starts\./g, ""],
  [/gain \d+ Shell for each card you keep(?: \(\d+\))?/g, "the next hit on you this turn misses if you keep a card"],
  [/: \d+ more Shell for each, and/g, ": the hit after it misses too, and"],
  [/: \d+ more Shell and a new card for each, and/g, ": the hit after it misses too, you draw a card for each, and"],
  [/Gain (?:\d+ Shell|Shell equal to (?:twice )?the damage coming at you(?: \(\d+\))?)/g, "The next hit on you this turn misses"],
  [/(?:you )?gain (?:that much|\d+) Shell/g, "the next hit on you this turn misses"],
  [/(?<=the next hit on you this turn misses\.) Might (?:adds to it|counts twice)\./gi, ""],
  [/(?<=this turn misses), twice if you are Soft/g, ", and the one after it if you are Soft"],
  [/(?<=this turn misses),? now and at the start of your next two turns/g, ", and one on each of your next two turns"],
  [/(?<=this turn misses) straight after/g, ""],
];
/** The same with the Wallfish's Tongue, where a card played gives none. */
const RASPED: typeof GREASY = [
  [/, even past what your shell holds|, or \d+ if you are Soft(?=, now)|, twice if you are Soft/g, ""],
  [/gain \d+ Shell for each card you keep(?: \(\d+\))?/g, "gain 0 Shell"],
  [/Gain (?:\d+ Shell|Shell equal to (?:twice )?the damage coming at you(?: \(\d+\))?)/g, "Gain 0 Shell"],
  [/\d+ more Shell(?= (?:for|and))/g, "0 more Shell"],
  [/(?<=Gain 0 Shell\.) Might (?:adds to it|counts twice)\./g, ""],
];
/** What comes straight after a moult, where a moult is followed by none (the Tongue leaves it: it is not the card that gives it). */
const UNSET: typeof GREASY = [
  [/gain \d+ Shell straight after/g, "gain 0 Shell"],
  [/gain back half the Shell you shed, \d+ at least/g, "gain 0 Shell"],
];
const reword = (words: string, by: typeof GREASY): string => by.reduce((w, [from, to]) => w.replace(from, to), words);

/** What an attack the Sledgehammer takes hold of has printed on it, or null. */
const heavy = (es: EncSim, card: CardUid): number | null => {
  if (!has(es, "sledge") || isFavor(es.run, card)) return null;
  const def = defOf(es.game, es.run, card);
  if (def.type !== "attack") return null;
  const { cost } = es.run.deck[card]!.tier > 0 ? def.upgraded : def.base;
  return cost >= 2 ? cost : null;
};
/** Whether it is a card Everything Must Go makes free; a jar is none. */
const once = (es: EncSim, card: CardUid): boolean => es.run.relics.includes(ONCE) && !isFavor(es.run, card);
/** With the Sledgehammer the card itself is the dearer one, so that whatever makes it cost nothing takes the 1 more off too. The moult asks for a cost inside a cost: twice through here is still 1 more. */
const dearer = (es: EncSim, card: CardUid, face: CardFace): CardFace => {
  const cost = heavy(es, card);
  return cost === null ? face : { ...face, cost: cost + 1 };
};

/** A line of the log, with a jar in the words of this game: the chassis's say it of a person who owes a favour. */
export const jarSaid = (line: string): string => line.replace(/ That makes you even\.$/, "").replace(/^(.+) owes you one\.$/, "You get $1.");

/** A number of the act's own map: the test players look ahead on other seeds, and a shop they stand in must not change. */
function mapSeed(run: RunState): Seed {
  let h = 0x811c9dc5;
  for (const ch of (run.map?.stops ?? []).map((x) => `${x.id}:${x.kind};`).join("")) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  return seed(h);
}

/** What a jar is drawn from: a common one lies in it three times, a rare one once. */
const lots = (jars: readonly Jar[]): readonly { readonly jar: Jar; readonly lot: string }[] => jars.flatMap((jar) => Array.from({ length: JARS.weight[jar.rarity] }, (_, i) => ({ jar, lot: `${jar.id}${i}` })));

/** The jar lying in this fight's litter, or null: by the run's own seed, so looking ahead does not change it. Never one she still carries. */
function jarIn(es: EncSim, jars: readonly Jar[]): Jar | null {
  const { tier } = caseDef(es.game.content, es.enc.caseId);
  const key = rngKeys.bonus(es.enc.key, 90);
  const lot = Array.from({ length: 100 }, (_, i) => i);
  const roll = drawFrom(es.run.seed, key, 0, lot, String) ?? 0;
  if (roll * 100 >= JARS.odds[tier] && !has(es, "creel")) return null;
  const held = favorsOf(es.run);
  return drawFrom(es.run.seed, key, 1, lots(jars.filter((j) => !held.includes(j.id))), (x) => x.lot)?.jar ?? null;
}
