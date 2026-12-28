// What the artifacts do that the engine has no word for, by their ids in relics.ts. limit.ts asks here at the places its rule has anyway.

import type { CardDef, CardFace, CardUid, Effect, EffectSource, EncSim, Game, HitAnswer, IncomingHit, RunState } from "../../../packages/core/src/index.ts";
import { changeEnergy, hesitate, kindSaid, relicDef, relicId, toDrawTop, zoneOf } from "../../../packages/core/src/index.ts";
import { LIMIT, WINDOW, nightOf, now, set, turnNow } from "./night.ts";
import { inParts } from "./words.ts";

/** A reindeer on a guest pass (relics.ts), which does all that the one of that name does. */
export const GUESTS = "guest_";
/** Whether this artifact is that one of the four, for good or on a pass. */
export const isDeer = (relic: string, id: string): boolean => relic === id || relic === `${GUESTS}${id}`;
export const has = (run: Pick<RunState, "relics">, id: string): boolean => run.relics.includes(relicId(id)) || run.relics.includes(relicId(`${GUESTS}${id}`));
/** Cards of this turn, without the parts put into one (`inParts`). */
export const paidThisTurn = (es: EncSim): number => now(es).deeds.kinds.filter((k) => { const def = es.game.content.cards[k as never] as CardDef | undefined; return def === undefined || !("base" in def) || !inParts(def.base); }).length;
/** Once a turn, once a reset or once a fight: whether it still can, and that it has. */
const can = (es: EncSim, what: string): boolean => has(es.run, what.split(":")[1]!) && !now(es).done.includes(what);
const did = (es: EncSim, what: string): void => set(es, { done: [...now(es).done, what] });
export const forget = (es: EncSim, what: "turn" | "reset" | "clock" | "hurt"): void => set(es, { done: now(es).done.filter((d) => !d.startsWith(`${what}:`)) });

const JORGE = relicId("jorge");
/** Fights the suitcase is still good for, this one counted. */
const suitcase = (es: EncSim): number => (has(es.run, JORGE) ? (relicDef(es.game.content, JORGE).fights ?? 0) - (es.run.worn?.[JORGE] ?? 0) : 0);
/** What a reset by the clock gives in place of the whole limit: the fight after the three that cost nothing begins with half. */
export const givesAtFirst = (es: EncSim, whole: number): number => (es.enc.turn === 1 && suitcase(es) === 1 ? Math.min(whole, 5) : whole);

/** What a reset gives beside the ten, and the cards it deals beside the hand's own. */
const more = (run: Pick<RunState, "relics">): number => (has(run, "battery") ? 1 : 0) + (has(run, "bell") ? 3 : 0) + (has(run, "wifi") ? 2 : 0);
/** The whole bar. */
export const fullOf = (run: Pick<RunState, "relics">): number => LIMIT + more(run);
/** The whole bar in this fight: twice the ten while the one that offers it is there (foes.ts `terms`). */
export const fullIn = (es: EncSim): number => fullOf(es.run) + (es.enc.enemies.some((e) => e.enemy === "terms") ? LIMIT : 0);
export const cardsMore = (es: EncSim, reset: boolean): number => (reset && has(es.run, "cardindex") ? 2 : 0);
/** Turns from this reset by the clock to the next. */
export const windowOf = (es: EncSim): number => (es.enc.turn === 1 && has(es.run, "timer") ? WINDOW - 1 : WINDOW);
/** Turns gone since the clock's last reset, on the fight's `turn`th. */
export const sinceReset = (es: EncSim, turn: number): number => (has(es.run, "timer") && turn > 2 ? turn % WINDOW : (turn - 1) % WINDOW);
/** As a fight's first turn begins, before the hand is dealt. */
export function opens(es: EncSim): void {
  const first = nightOf(es.run)?.first;
  if (has(es.run, "minjun") && first !== undefined && first !== "choose" && es.run.deck[first] !== undefined && zoneOf(es.enc, first) !== "hand") toDrawTop(es, first);
  if (has(es.run, "mug")) set(es, { more: now(es).more + 2 });
  // One more, for this fight alone (limit.ts `close`).
  if (has(es.run, "tonight")) set(es, { sack: now(es).sack + 1 });
  if (has(es.run, "dark")) for (const e of es.enc.enemies) hesitate(es, e.uid);
  if (has(es.run, "zeynep") && es.enc.tier === "elite") {
    for (const e of es.enc.enemies) {
      const left = Math.ceil(e.hp / 3);
      es.log.emit({ e: "hp", unit: { unit: "enemy", uid: e.uid }, delta: left - e.hp, after: left, cause: "damage" });
      e.hp = left;
    }
  }
}

/** The duck is there for the first turns of a fight. */
export const watches = (es: EncSim): boolean => has(es.run, "duck") && es.enc.turn <= 3;

/** So many cards the suitcase pays for: with no end to them a stand-up and whoever it calls home went round for ever (the harness, 25 December 2026). */
const PACKED = 8;
/** Which of the two cards Haiku carries each turn is still to come. (Not one that draws a card as well: a draw is a chance to the test players, and they stood still sooner than take it.) */
const HAIKU = ["turn:haiku:1", "turn:haiku:2"];
const carried = (es: EncSim): string | undefined => HAIKU.find((what) => can(es, what));
/** What pays for a card of the hand here: the suitcase, on its first turns, or Haiku, for the first two 1s of a turn. `asks`: whether the card still costs something. */
export type Carrier = "suitcase" | "haiku";
const packed = (es: EncSim): number => (es.enc.turn === 1 && suitcase(es) > 1 ? Math.max(0, PACKED - paidThisTurn(es)) : 0);
export const carriedBy = (es: EncSim, face: CardFace, asks = true): Carrier | null => (packed(es) > 0 ? "suitcase" : asks && face.cost === 1 && carried(es) !== undefined ? "haiku" : null);
/** How many each of them still pays for. */
export const carriers = (es: EncSim): readonly { readonly by: Carrier; readonly n: number; readonly of: number }[] => [
  ...(packed(es) > 0 ? [{ by: "suitcase" as const, n: packed(es), of: PACKED }] : []),
  ...(has(es.run, "haiku") ? [{ by: "haiku" as const, n: HAIKU.filter((what) => can(es, what)).length, of: HAIKU.length }] : []),
];
/** The card Fable kept costs 1 less. */
export const keptLess = (es: EncSim, card: CardUid, cost: number): number => (now(es).stayed === card ? Math.min(1, cost) : 0);
/** What the meter takes off a card on the full turn: half of it, and of an odd number the smaller half. */
export const halved = (es: EncSim, face: CardFace, cost: number): number => (has(es.run, "meter") && turnNow(now(es)) === "full" && !inParts(face) ? Math.floor(cost / 2) : 0);
/** Both of them, for a card that costs `cost`. */
export const ownLess = (es: EncSim, card: CardUid, face: CardFace, cost: number): number => Math.min(cost, keptLess(es, card, cost) + halved(es, face, cost));
/** How much less of the limit a card uses than `cost`. */
export const less = (es: EncSim, card: CardUid, face: CardFace, cost: number): number => (carriedBy(es, face) !== null ? cost : ownLess(es, card, face, cost));

const ONCE: readonly string[] = ["shift", "present", "refund"];
/** A card is paid for, `cost` of it, or in parts, all of them together: what it does then. */
export function plays(es: EncSim, card: CardUid, cost: number, effect: Effect, free: boolean): Effect {
  // This card is counted among those of the turn by now.
  const inTheCase = es.enc.turn === 1 && suitcase(es) > 1 && paidThisTurn(es) <= PACKED;
  const by = !free && !inTheCase && now(es).stayed !== card && cost === 0 && printed(es, card) === 1 ? carried(es) : undefined;
  if (by !== undefined) did(es, by);
  // What can only happen once is passed over: another turn, a present opened or put back.
  if (cost < 3 || effect.length === 0 || effect.some((o) => o.op === "mech" && ONCE.includes(o.ev)) || !can(es, "clock:opus")) return effect;
  did(es, "clock:opus");
  return [...effect, ...effect];
}
/** What the next reset by the clock does in place of a refill, once a card has taken that: the tokens stay as they are (Get a Refund), or are gone (Deploy on Friday). */
export function refill(es: EncSim): "kept" | "gone" | null {
  const { refill: is, owed, deeds } = now(es);
  // A fight saved before 25 December 2026, 23:30, has it as a whole bar that is owed.
  return is !== undefined ? is : owed < fullIn(es) ? null : (deeds.times["friday"] ?? 0) > 0 ? "gone" : (deeds.times["refund"] ?? 0) > 0 ? "kept" : null;
}
/** What becomes of the tokens a reset by the clock finds: lost, or kept beside the new ones with Sonnet in front, or kept in place of new ones. */
export const leftOver = (es: EncSim): LeftOver => (refill(es) === "kept" ? "kept" : has(es.run, "sonnet") ? "saved" : "lost");
export type LeftOver = "lost" | "saved" | "kept";
/** Sonnet wastes nothing: what a reset finds left, and 3. A fight's first finds nothing, it is the start. */
export const savedFrom = (es: EncSim, by: "clock" | "present"): number => (has(es.run, "sonnet") && (by === "present" || (es.enc.turn > 1 && refill(es) !== "kept")) && es.enc.player.energy > 0 ? es.enc.player.energy + 3 : 0);

/** A card of his by name, the better one told from the plain one. */
export const called = (es: EncSim, uid: CardUid): string => { const { card, tier } = es.run.deck[uid]!; return kindSaid(es.game, card, tier); };
/** Fable: the card in his place beside the hand (the owner, 2026-12-25), put there and taken back by one act (`hold:<card>`). It is a card of the hand like the others, and is not thrown away with it (`apart`). */
export const hold = {
  menu: (es: EncSim): string[] => (has(es.run, "fable") ? es.enc.piles.hand.map((c) => `hold:${c.uid}`) : []),
  problem: (es: EncSim, payload: string): string | null => (hold.menu(es).includes(payload) ? null : "Only a card in your hand can stay there."),
  name: (es: EncSim, payload: string): string => { const uid = Number(payload.slice(5)) as CardUid; return `${now(es).holds === uid ? "Let go of" : "Keep"} ${es.run.deck[uid] === undefined ? "it" : called(es, uid)}`; },
  apply: (es: EncSim, payload: string): void => { const uid = Number(payload.slice(5)) as CardUid; set(es, { holds: now(es).holds === uid ? null : uid }); },
};
/** Whether it is the one in Fable's place: neither a present nor a card of his throws it away with the hand, nor a reset, nor the turn's end. A foe can take it. */
export const apart = (es: EncSim, uid: CardUid): boolean => now(es).holds === uid;
export const stays = (es: EncSim): readonly CardUid[] => es.enc.piles.hand.map((c) => c.uid).filter((uid) => apart(es, uid));

/** How much of his Block a turn's end leaves him. */
export const wedged = (es: EncSim): number => (has(es.run, "wedge") ? Math.min(5, es.enc.player.block) : 0);
/** A hit of a foe's as it is thrown, and what of one comes to him: his Block stops as much of it as ever. */
export const louder = (es: EncSim, amount: number): number => (has(es.run, "bell") ? amount + 2 : amount);
export function softer(es: EncSim, { amount }: IncomingHit): HitAnswer {
  const { block } = es.enc.player, through = amount - block;
  if (through > 0 && can(es, "fight:tape")) { did(es, "fight:tape"); return { pass: block, block: true }; }
  if (through <= 0 || !can(es, "reset:pads")) return { pass: amount, block: true };
  did(es, "reset:pads");
  return { pass: block + Math.floor(through / 2), block: true };
}
/** A hit has cost him health. */
export function hurt(es: EncSim, lost: number): void {
  if (lost > 0 && can(es, "hurt:madison")) did(es, "hurt:madison");
  if (lost <= 0 || !can(es, "fight:davit")) return;
  did(es, "fight:davit");
  set(es, { more: now(es).more + 3 });
}
/** A turn begins, and the clock has given what it gives: the plaster's, for a hit since the last one. */
export function plastered(es: EncSim): void {
  const hit = has(es.run, "madison") && now(es).done.includes("hurt:madison");
  forget(es, "hurt");
  if (hit) changeEnergy(es, 2);
}
/** A subagent is back: the first of a turn has a token with it. */
export function badged(es: EncSim): void { if (can(es, "turn:priya")) { did(es, "turn:priya"); changeEnergy(es, 1); } }
/** Of so many cards played, the counter pays for the last. */
const CLICKS = 5;
/** A card has been played, and is counted: how many more it takes. */
export function counted(es: EncSim): void {
  if (!has(es.run, "wei")) return;
  const more = (now(es).deeds.clicks ?? CLICKS) - 1;
  set(es, { deeds: { ...now(es).deeds, clicks: more === 0 ? CLICKS : more } });
  if (more === 0) changeEnergy(es, 1);
}
/** What a foe gets on top of the Faults it is given. */
export const oneMore = (es: EncSim): number => (has(es.run, "yuki") ? 1 : 0);
/** The shelf is up with the last of its fights. */
export const shelfDone = (es: EncSim): number => { const id = relicId("luca"); return has(es.run, "luca") && (relicDef(es.game.content, id).fights ?? 0) - (es.run.worn?.[id] ?? 0) === 1 ? 1 : 0; };
/** Every attack of his does so much more from now on, till the fight is over. */
export const grows = (es: EncSim, n: number): void => { if (n > 0) set(es, { deeds: { ...now(es).deeds, grown: now(es).deeds.grown + n } }); };
/** The last token has just gone. */
export function emptied(es: EncSim): void {
  if (has(es.run, "punchcard")) grows(es, 1);
  if (!can(es, "fight:bao")) return;
  did(es, "fight:bao");
  changeEnergy(es, 3);
}
/** The cord's, where the clock gives `n` and that is not all. */
export const lengthened = (es: EncSim, n: number): number => (has(es.run, "cord") && n < LIMIT ? n + 3 : n);
export const keepsHand = (es: EncSim): boolean => has(es.run, "haruka");

export function keepsUp(es: EncSim): boolean {
  if (!has(es.run, "yusuf")) return false;
  const delta = 20 - es.run.hp;
  es.run.relics = es.run.relics.filter((r) => r !== relicId("yusuf"));
  es.run.hp = 20;
  es.log.emit({ e: "relicWorn", relic: relicId("yusuf") });
  es.log.emit({ e: "hp", unit: { unit: "player" }, delta, after: 20, cause: "heal" });
  return true;
}

/** The red pen's, for a card of his that is being played: whoever it sends, and what lands as the turn ends, hit for what they say. */
export const harder = (es: EncSim, by: EffectSource): number => (by.src === "card" && by.attack && es.enc.piles.resolving !== null ? underlined(es, by.card) : 0);
/** What each hit of this attack does more: the red pen's, and what has grown in this fight. */
export const underlined = (es: EncSim, uid: CardUid): number => now(es).deeds.grown + learned(es, uid) + (has(es.run, "oksana") && printed(es, uid) <= 1 ? 2 : 0);
/** What this attack has learned from those who were back before it was sent; while Fan Out asks whom to send, what it would learn. */
export function learned(es: EncSim, uid: CardUid): number {
  const { taught, learned: of } = now(es).deeds, asked = es.enc.pending?.choice;
  const sends = asked?.choice === "exhaustFromHand" && asked.by?.ev === "fan" && asked.cards?.includes(uid) === true && es.run.deck[uid] !== undefined && es.game.content.cards[es.run.deck[uid]!.card]?.type === "attack";
  return sends ? taught : (of[uid] ?? 0);
}
/** What a card of his says it costs, whatever it costs now. */
export function printed(es: EncSim, uid: CardUid): number {
  const it = es.run.deck[uid], def = it === undefined ? undefined : es.game.content.cards[it.card];
  return def === undefined || def.type === "junk" ? 9 : (it!.tier > 0 ? def.upgraded : def.base).cost;
}

/** Whether the fight pays cookies at all: nobody pays who is not in. */
export const paysCookies = (es: EncSim): number => (has(es.run, "freya") ? 0 : 1);
/** The stamp's own fights are counted as each is won, before its cards are laid out, so the last of them pays them all too. */
export const allCards = (run: RunState): boolean => has(run, "mateo");
export const economy = (_: Game, run: RunState, field: string): number => (field === "anyOffered" && nightOf(run)?.all === true ? 1 : 0);
