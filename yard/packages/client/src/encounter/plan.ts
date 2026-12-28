// The plan the screen shows: what ending the turn now does with the staged
// spend, read from core's one call (session.ts `plan`, core's endTurnPlan).
// The chips over the heads, the arrival's chip over his waiting figure, the
// heart tag, the hatch on Augie's bar, the ghost pips, END TURN's label and its
// forecast all read it, so they cannot disagree, and nothing here re-derives a
// rule: every number is the plan's. Regression (screen look 1, 2026-12-04,
// defects 1 to 3): the screen read the intents with nothing spent and cut its
// own forecast at the first arrival, so "Talk terms" staged showed −3 while Big
// Sal, called in by it, hit for 12 more; a closing spend kept chips that never
// land; and a "?" stood on numbers that were certain.

import type { CardSymbol, CardUid, EncounterView, EndTurnPlan, IntentView, Json, PartView, PlanActor, PlanUnknown, StatusId, StepKey, Sym, SymbolPool, TraitView } from "@yard/core";
import { HESITATE, STATUSES, coming } from "@yard/core";
import type { CaseView, RuleSign } from "@yard/mechanics";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { cardName } from "../shared/ui/card/words.ts";
import { turnedBy } from "./band.ts";
import { stepsOf } from "./beats.ts";
import { countFirst } from "./chips.ts";
import type { Wants } from "./Holds.tsx";
import type { Then } from "./places.ts";
import { twiceWords } from "./twice.ts";

/** The plan the screen draws, and whether a spend is staged: with one, only moves that land are drawn. */
export type ScreenPlan = { readonly plan: EndTurnPlan; readonly staged: boolean };

/**
 * The move an actor's chips draw. One that comes to nothing, the actor gone first or the case closed first, is drawn as
 * the pause (chips.ts `pause`), the same with a spend staged and without (2026-12-24; before, a staged spend cleared its
 * chips, the task of 2026-12-04); of one who is not here yet nothing is drawn then. One just in (rule 54)
 * lands nothing in the coming enemy turn: while he stands to act in the turn after, staged or not, his move is that
 * turn's, drawn behind the just-in mark (ChipRow), so an arrival a spend brings in walks in with it.
 */
export function plannedIntent(sp: ScreenPlan, a: PlanActor): IntentView | null {
  if (a.intent === null) return null;
  if (a.justIn && a.intent.nothing === null) return a.intent;
  if (!sp.staged || a.acts) return a.intent;
  return a.arrival !== null ? null : a.intent.nothing !== null || a.intent.hesitate ? a.intent : { ...a.intent, nothing: sp.plan.closes ? "closes" : "falls" };
}

/**
 * Everybody on the board whose move comes to nothing if the turn ends as it stands: it would do nothing, or your pitch makes
 * him Hesitate, or fills a step that turns it into that (the County Recorder's October books, Matron Pruce's charts).
 */
export const idleOf = (sp: ScreenPlan): ReadonlySet<number> => new Set(sp.plan.actors.flatMap((a) => (a.uid !== null && a.arrival === null && a.intent !== null && (a.intent.nothing !== null || a.intent.hesitate || a.intent.action === HESITATE.id) ? [a.uid as number] : [])));

/** Whoever moves before your cards land, one for each card laid past your limit, in their order. */
export const firstOf = (plan: EndTurnPlan): readonly number[] => plan.actors.flatMap((a) => (a.first === true && a.uid !== null ? [a.uid as number] : []));

/**
 * The fight with the crane's hook where your pitch leaves it (mechanics case/rooms/act2/crane.ts): a step it fills swings the
 * hook on before the crate comes down, so the rule's sign and the mark on a man are of him it will fall on. Regression (a
 * player, 2026-12-23): "The hook is over you" stood until the case was closed, and the crate fell on a Torpedo.
 */
export function hookAsEnds(enc: EncounterView, plan: EndTurnPlan): EncounterView {
  const crate = plan.mech?.find((e) => e.by === "case" && e.ev === "crate")?.about;
  const view = enc.mech?.["case"] as CaseView | undefined;
  if (crate?.own === undefined || view?.says === undefined) return enc;
  const { now, mark } = crate.own as unknown as { readonly now: { readonly sign: RuleSign; readonly short: string }; readonly mark: TraitView };
  if (view.says.sign.who === now.sign.who && view.says.sign.n === now.sign.n) return enc;
  const enemies = enc.enemies.map((e) => {
    const others = (e.traits ?? []).filter((t) => t.id !== mark.id);
    return { ...e, traits: e.uid === crate.foe ? [...others, mark] : others };
  });
  const says = { ...view.says, short: now.short, sign: { ...view.says.sign, ...now.sign } };
  return { ...enc, enemies, mech: { ...enc.mech, case: { ...view, says } as unknown as Json } };
}

/** What the fire does with your hand as the turn ends (mechanics case/rooms/act3/fire.ts): the card it burns, a book, or nothing where nobody is left to feed it or the case closes first. */
const onFire = (plan: EndTurnPlan): { readonly card: CardUid | null } | null => {
  const e = plan.mech?.find((x) => x.by === "case" && (x.ev === "burns" || x.ev === "book"));
  return e === undefined ? null : { card: e.about?.card ?? null };
};

/**
 * The marks of the fire where the end of the turn leaves it: on the card it burns, and with none left up to feed it on no
 * card. Regression (played on the page, 2026-12-24): the flame stood on On the Payroll, both Lamplighters fell as the
 * turn ended, and nothing burned.
 */
export function fireAsEnds(enc: EncounterView, plan: EndTurnPlan): EncounterView {
  const view = enc.mech?.["case"] as CaseView | undefined;
  const now = view?.now as { readonly wants?: Wants | null } | null | undefined;
  if (now?.wants?.hits === undefined) return enc;
  const fed = onFire(plan);
  const wants = fed === null ? null : { ...now.wants, cards: fed.card === null ? [] : [fed.card] };
  return { ...enc, mech: { ...enc.mech, case: { ...view, now: { ...now, wants } } as unknown as Json } };
}

/**
 * What the case pays where the end of the turn closes it: the sum it closes with is the one that is lit. Regression (a new
 * player at the Bag Man's, 2026-12-28): both his steps were full, the button said CLOSE THE CASE, and the sum without the money stood lit.
 */
export function paysAsEnds(enc: EncounterView, plan: EndTurnPlan): EncounterView {
  const now = plan.pays === undefined ? undefined : enc.paying?.ways.find((w) => w.says === plan.pays);
  return now === undefined ? enc : { ...enc, paying: { ways: enc.paying!.ways, now } };
}

/**
 * The plan as it would be with the card he has in hand let go where it is (places.ts `thenOf`): whoever it fells stands
 * there still, and his move comes to nothing. Where the fight would end with it nobody acts at all. A play whose
 * end cannot be said beforehand leaves the plan as it is.
 */
export function asLetGo(now: ScreenPlan, then: Then): ScreenPlan {
  const gone = (a: PlanActor): PlanActor => ({ ...a, acts: false, hits: 0 });
  if (then.over) return { plan: { ...now.plan, lost: 0, falls: false, closes: true, total: 0, afterBlock: 0, bleedNext: 0, unknown: [], actors: now.plan.actors.map(gone) }, staged: true };
  if (then.plan === null) return now;
  const { actors } = then.plan;
  const stays = new Set(actors.flatMap((a) => (a.uid === null || a.arrival !== null ? [] : [a.uid])));
  const felled = now.plan.actors.filter((a) => a.uid !== null && a.arrival === null && !stays.has(a.uid)).map(gone);
  return { plan: felled.length === 0 ? then.plan : { ...then.plan, actors: [...actors.slice(0, -1), ...felled, ...actors.slice(-1)] }, staged: then.spend.length > 0 || felled.length > 0 };
}

/**
 * What hangs over each head while a card is held over a man's box: his own move as it is, to be struck out there
 * (IntentChips.tsx), and everybody else's as it will be. Regression (Mrs. Abernathy Goes In, 2026-12-24): with Stumpy Regan
 * stopped, his hatchet stood in red as coming to you while END TURN had left it out already.
 */
export function overHisBox(now: ScreenPlan, then: ScreenPlan, uid: number): ScreenPlan {
  const own = boardActor(now.plan, uid);
  return own === null ? then : { ...then, plan: { ...then.plan, actors: then.plan.actors.map((a) => (a.uid === uid && a.arrival === null ? own : a)) } };
}

/** The plan's actor for an enemy on the board now. */
export function boardActor(plan: EndTurnPlan, uid: number): PlanActor | null {
  return plan.actors.find((a) => a.uid === uid && a.arrival === null) ?? null;
}

/** The Scene's actor: the plan's last. */
export function sceneActor(plan: EndTurnPlan): PlanActor {
  return plan.actors[plan.actors.length - 1]!;
}

/** "A, B and C". */
export const and = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/** Basis points as the Drunk chip prints them: "40%". */
export const pct = (bps: number): string => `${bps / 100}%`;

export type DrinkChances = { readonly miss: number; readonly dead: number };
/** What being Drunk does to the hand you draw next, the same on the chip and in END TURN's row. */
export const drinkChances = (c: DrinkChances): string => [...(c.miss > 0 ? [`each Attack you draw misses on ${pct(c.miss)}`] : []), ...(c.dead > 0 ? [`each card loses its symbols on ${pct(c.dead)}`] : [])].join(" and ");

/** What cannot be known, in words, for the heart tag's tooltip and the forecast. */
export function unknownLine(u: PlanUnknown): string {
  switch (u.why) {
    case "hiddenIntents":
      return "Your glasses hide the enemies' moves, so their hits are not counted.";
    case "unseenCard":
      return "A card you have not seen is drawn at the end of your turn, and it can change this.";
    case "foundOut":
      return "You find out as you end the turn, and it can change this.";
  }
}

/** Who an actor is, in words: an arrival's cast or name, an enemy on the board as the log numbers it, the Scene by its name. */
export function actorName(a: PlanActor, enc: EncounterView, enemyName: (uid: number) => string): string {
  if (a.arrival !== null) return a.arrival.cast ?? a.arrival.name;
  return a.uid === null ? enc.scene.name : enemyName(a.uid);
}

/**
 * What the end of the turn takes besides the hits past your Block, up to the start of your next turn: your Bleeding, and
 * whatever else takes health or gives it back, in sentences. The number beside them is core's `lost`, which has it all.
 */
function besides(plan: EndTurnPlan): string[] {
  const rest = (plan.trade?.lost ?? plan.lost - plan.bleedNext) - coming(plan).afterBlock;
  return [...(plan.bleedNext > 0 ? [`Your Bleeding takes ${plan.bleedNext} as your next turn starts.`] : []), ...(rest > 0 ? [`Something else takes ${rest} before your next turn.`] : rest < 0 ? [`You gain ${-rest} health.`] : [])];
}

/** The change of places as a sentence, said after whatever swings first: what you get, and what he has of yours; lying beaten, he gets up with it (core ops/trade.ts). */
const swapLine = (t: NonNullable<EndTurnPlan["trade"]>, enc: EncounterView, first: boolean): string => `${first ? "Then you" : "You"} change places: you have ${t.gets}, he ${enc.down?.some((d) => d.uid === t.foe) === true ? "gets up with" : "has"} your ${t.had}.`;

/** Who lands a blow as the case closes on this end of the turn, at you or at whoever you keep: nobody else acts then (core content CaseDef `lastBlows`). Not one whose move comes to nothing (Mr. Pope, with too little owed him yet). */
export const lastSwingers = (plan: EndTurnPlan): readonly PlanActor[] => (plan.closes ? plan.actors.filter((a) => a.acts && (a.intent === null ? a.unknown : a.intent.nothing === null)) : []);
export const lastBlows = (plan: EndTurnPlan): boolean => lastSwingers(plan).length > 0;

/** What CLOSE THE CASE still costs him, as it stands on the button: null where nobody swings any more, and where the turn ends without closing it. `heart`: what stands on his health bar (`heartOf`). */
export const closeCosts = (plan: EndTurnPlan, heart: Heart | null): Pick<Heart, "loss" | "then" | "gold" | "unknown"> | null =>
  (plan.closes ? lastBlows(plan) : plan.closesThen === true && heart !== null) ? (heart ?? { loss: 0, then: null, gold: 0, unknown: [] }) : null;

/** What your Block stops of all that hits you: the rest gets past it, or goes for money (Dips on the Trolley). */
const inBlock = (plan: EndTurnPlan): number => coming(plan).total - coming(plan).afterBlock - (plan.taken ?? 0);

/** The heart tag's number and words (ui-v2 D7): the health ending the turn now takes, up to the start of your next turn; the known part when something cannot be known, and why. */
export type Heart = { readonly loss: number; /** What blows take a turn late (core `EndTurnPlan.late`), absent for none. */ readonly late?: { readonly now: number; readonly then: number }; /** The health you have after it all, `loss` being what the swings take: where you change places with one of them once everybody has swung (`swap`), or where the case gives some as it closes (`heart`). */ readonly then: { readonly n: number; readonly by: "swap" | "heart" } | null; /** What of it comes out of your gold instead (Dips on the Trolley). */ readonly gold: number; readonly unknown: readonly PlanUnknown[]; /** What is not known only adds to the number (core `EndTurnPlan.least`): it wears a plus. */ readonly least: boolean; readonly tip: TipWords };

/**
 * Rule 154 from the plan: each acting actor's hits as its chips show them, in the order they land, what your Block takes
 * of them, and your Bleeding after. Null when nothing is coming and nothing is unknown, and when the case closes first and
 * gives no health as it does (`hp`: his now; the room's `leaves`).
 */
export function heartOf(plan: EndTurnPlan, enc: EncounterView, enemyName: (uid: number) => string, hp: number): Heart | null {
  // Everybody swings, and then the two of you change places: the swings first, and what you get after them.
  const swap = plan.trade;
  const quiet = plan.closes && !lastBlows(plan);
  const loss = quiet ? 0 : Math.max(0, swap?.lost ?? plan.lost);
  const leaves = swap === undefined && !plan.falls && (plan.closes || plan.closesThen === true) ? ((enc.mech?.["case"] as CaseView | undefined)?.now as { readonly leaves?: number } | null | undefined)?.leaves : undefined;
  const mended: Heart["then"] = leaves !== undefined && leaves > hp - loss ? { n: leaves, by: "heart" } : null;
  const goes = mended === null ? "" : `The case closes, and you leave with ${mended.n} health.`;
  if (quiet) return mended === null ? null : { loss, then: mended, gold: 0, unknown: [], least: false, tip: { page: "t:hp", title: `+${mended.n - hp} health if you end now`, line: goes } };
  const { total, afterBlock } = coming(plan);
  if (total === 0 && plan.lost <= 0 && plan.unknown.length === 0 && swap === undefined && mended === null) return null;
  const sources = plan.actors
    .filter((a) => a.acts && a.hits > 0)
    .map((a) => {
      const parts = a.intent?.parts ?? [];
      const hits = parts.flatMap((p) => (p.part === "hit" ? Array.from({ length: p.hits }, () => String(p.perHit)) : []));
      const sum = parts.reduce((n, p) => n + (p.part === "hit" ? p.hits * p.perHit : 0), 0);
      return `${actorName(a, enc, enemyName)}: ${sum === a.hits && hits.length > 0 ? and(hits) : a.hits}`;
    });
  // The cards still in your hand that go off as the turn ends.
  for (const h of plan.fromHand ?? []) sources.push(`${enc.hand.filter((c) => c.uid === h.card).map(cardName)[0] ?? "A card in your hand"}: ${h.hits}`);
  if (plan.early !== undefined) sources.unshift(`As your turn ends: ${plan.early.total}`);
  const gold = plan.gold ?? 0;
  const blocked = inBlock(plan);
  const floor = plan.unknown.length > 0;
  const more = besides(plan);
  const said = sources.length === 0 ? (floor ? ["No hit you can see."] : more.length > 0 ? [] : ["Nothing you can see."]) : [`${and(sources)}.`];
  const title = floor ? (loss > 0 ? (plan.least === true ? `At least −${loss} if you end now` : `−${loss} if you end now, as far as you can see`) : "Not known if you end now") : gold > 0 ? `−$${gold}${loss > 0 ? ` and −${loss}` : ""} if you end now` : loss > 0 ? `−${loss} if you end now` : afterBlock > 0 ? "No health lost if you end now" : swap !== undefined && total === 0 ? `You have ${swap.gets} next turn` : "All blocked";
  const felt = [...(plan.late === undefined || plan.late.now === 0 ? [] : [`${plan.late.now} from blows of before.`]), ...(plan.late === undefined || plan.late.then === 0 ? [] : [`${plan.late.then} more comes off as your next turn ends.`])];
  const line = [...(swap !== undefined && total === 0 ? [] : said), ...felt, ...(blocked > 0 ? [`Your Block takes ${blocked === total ? "all " : ""}${blocked}.`] : []), ...more, ...(swap === undefined ? [] : [swapLine(swap, enc, total > 0)]), ...(goes === "" ? [] : [goes]), ...plan.unknown.map(unknownLine)].join(" ");
  return { loss, ...(plan.late === undefined ? {} : { late: plan.late }), then: swap === undefined ? mended : { n: swap.gets, by: "swap" }, gold, unknown: plan.unknown, least: floor && (loss === 0 || plan.least === true), tip: { page: "t:incoming", title, line } };
}

/**
 * END TURN arms in two presses when ending the turn takes you to 0 HP (SPEC §6.8): the known part of what it costs you
 * by the start of your next turn already does.
 */
export const kills = (plan: EndTurnPlan): boolean => plan.falls;

/** A step by its name, the optional one too. */
const stepName = (enc: EncounterView, key: StepKey): string => stepsOf(enc.beats).find((s) => s.key === key)?.name ?? (enc.optional?.key === key ? enc.optional.name : key);

/** Who does something as the turn ends: not a man who will not live to act, nor one whose move comes to nothing (his sign says so: chips.ts `nothingLine`). */
const doing = (plan: EndTurnPlan): (PlanActor & { readonly intent: IntentView })[] => plan.actors.filter((a): a is PlanActor & { readonly intent: IntentView } => a.acts && a.intent !== null && a.intent.nothing === null);

/** What the moves that land put on you and in your piles: statuses by name ("SHAKEN +2"), and how many cards. */
function onYou(plan: EndTurnPlan): { readonly statuses: readonly string[]; readonly added: number } {
  const stacks = new Map<StatusId, number>();
  let added = 0;
  const parts: PartView[] = doing(plan).flatMap((a) => a.intent.parts);
  for (const p of parts) {
    if (p.part === "status" && p.on === "you" && p.stacks > 0) stacks.set(p.status, (stacks.get(p.status) ?? 0) + p.stacks);
    if (p.part === "junk") added++;
  }
  return { statuses: STATUSES.filter((s) => (stacks.get(s) ?? 0) > 0).map((s) => `${s.toUpperCase()} +${stacks.get(s)}`), added };
}

/** The hand cards the end of turn sends to the discard pile and those it keeps (rule 19), by name. */
function hand(plan: EndTurnPlan, enc: EncounterView, staged: readonly number[]): { readonly discards: readonly string[]; readonly keeps: readonly string[] } {
  if (plan.closes) return { discards: [], keeps: [] };
  const burnt = onFire(plan)?.card;
  const rest = enc.hand.filter((h) => !staged.includes(h.uid) && h.uid !== burnt);
  return { discards: rest.filter((h) => !plan.kept.includes(h.uid)).map(cardName), keeps: rest.filter((h) => plan.kept.includes(h.uid)).map(cardName) };
}

/** Symbols that go on no step, in words: "lens, lens and 1 wild". */
export function poolWords(pool: SymbolPool): string {
  const parts = [...pool.symbols, ...(pool.wilds > 0 ? [`${pool.wilds} wild`] : [])];
  return and(parts);
}

/**
 * Why a spend's lost symbols go on no step. Only an open step takes a symbol, so one that a step still waiting asks for
 * is lost too (rule 28), and then it is not said that no step is left. Regression (two whole runs on Hard, 2026-12-22):
 * "No step left in this case takes key" stood under a step that asked for three keys next.
 */
export function lostWhy(l: EndTurnPlan["landing"], enc: EncounterView, what: string): string {
  // Regression (a newcomer, 2026-12-28): his boot was lost beside a step that asked for one and was filling, for that step
  // turned into another first.
  const lost = turnedBy(l, enc).find((t) => l.lost.symbols.some((x) => t.was.includes(x) && !t.now.includes(x)));
  if (lost !== undefined) return `${lost.says} That one doesn't take ${what}.`;
  const reached = new Set(l.steps.map((p) => p.step));
  const waits = enc.beats
    .filter((b) => b.state === "locked" && !b.steps.some((s) => reached.has(s.key)))
    .flatMap((b) => b.steps)
    .some((s) => !s.filled && !s.goals.some((g) => g.goal === "defeat" && g.done) && s.goals.some((g) => g.goal === "symbols" && (l.lost.wilds > 0 || l.lost.symbols.some((x) => g.accepts.includes(x)))));
  return waits ? `No open step takes ${what}, and a step that waits takes nothing yet.` : `No step left in this case takes ${what}.`;
}

/** What the symbols that fit nothing come to where two of them make a wild (`matched`). */
export function matchedSaid(l: EndTurnPlan["landing"]): string {
  const { wilds = 0, left = 0 } = l.matched ?? {};
  return `${wilds > 0 ? ` Two by two, they make ${wilds} ${wilds === 1 ? "wild" : "wilds"}.` : ""}${left > 0 ? ` ${left} waits for another.` : ""}`;
}

/** Why a card of the spend comes to nothing: no step takes what it shows. */
export function wasteWhy(l: EndTurnPlan["landing"], enc: EncounterView, shows: readonly CardSymbol[]): string {
  const symbols = shows.filter((s): s is Sym => s !== "wild");
  const lost: SymbolPool = { symbols, wilds: shows.length - symbols.length };
  return lostWhy({ ...l, lost }, enc, poolWords(lost));
}

/**
 * Why a spend of `cards` cards is given wilds though it would do nothing without them (rule 29), with how many cards it
 * was: that it takes two is told by the two that lie there. A relic gives one to a single card that fits as well.
 */
export function badHandWhy(l: EndTurnPlan["landing"], cards: number): string {
  const fit = l.steps.reduce((n, p) => n + p.adds, 0) > l.floorPlaced;
  const because = fit ? `You spend ${cards} ${cards === 1 ? "card" : "cards"}` : cards === 1 ? "It fits no step" : cards === 2 ? "Two cards, and neither fits a step" : `${cards} cards, and none fits a step`;
  return `${because}, so you get ${l.floor} ${l.floor === 1 ? "wild" : "wilds"}.`;
}

/**
 * The forecast's rows, head and words, in order, for END TURN's hover (SPEC §5.8; ui-v2 D19 keeps every row). Each
 * head appears once: closing the case is said in the CASE row. Regression (2026-12-03, VERIFY-client-b): a closing
 * turn labelled two rows CASE. A step goes by its name, and then its number: "1 on 1 Calm her" was read as a sum
 * (a player with a phone, 2026-12-24).
 */
export function receiptRows(plan: EndTurnPlan, enc: EncounterView, staged: readonly number[], spends: readonly { readonly name: string; readonly symbols: readonly string[] }[], enemyName: (uid: number) => string, /** The health he goes out with, where the case gives some as it closes (`Heart.then`). */ leaves?: number): (readonly [string, string])[] {
  const l = plan.landing;
  // A step nothing is spent on may fill all the same: by its other way, as the hand won at Dunphy's.
  const others = l.filled.filter((f) => !l.steps.some((p) => p.step === f.step)).map((f) => `${stepName(enc, f.step)}: fills`);
  const placed = [...l.steps.map((p) => `${stepName(enc, p.step)}: ${p.adds}${l.filled.some((f) => f.step === p.step) ? ", fills" : ""}`), ...others].join("; ") || "nothing goes on the case";
  const rows: (readonly [string, string])[] = [
    ["SPEND", spends.length === 0 ? "nothing" : spends.map((c) => `${c.name} (${c.symbols.join(", ")})`).join("; ")],
    ["CASE", plan.closesThen === true ? `${placed}. The case closes before you play again.` : !plan.closes ? placed : lastBlows(plan) ? `${placed}. On Hard these still land, and then the case closes.` : `${placed}. The case closes, and nothing acts after it.`],
  ];
  const wilds = l.hunch + l.floor + (l.matched?.wilds ?? 0);
  if (wilds > 0) rows.push(["WILD", `+${wilds}`]);
  if (enc.sleepsOn !== undefined && !plan.closes) rows.push(["SLEEP", staged.length > 0 ? "a card is spent, so nothing counts twice next turn" : `next turn ${twiceWords(enc.sleepsOn)}`]);
  if (l.held.symbols.length + l.held.wilds > 0) rows.push(["HELD", `${poolWords(l.held)}, placed as the next steps open`]);
  // The case closes, and what its optional step would have paid is lost with it.
  const left = (plan.closes || plan.closesThen === true) && enc.optional !== null && !enc.optional.filled && !l.filled.some((f) => f.optional) ? [`${enc.optional.name} is not filled, and the case closes without it.`] : [];
  const lost = [...(l.lost.symbols.length + l.lost.wilds > 0 ? [`${poolWords(l.lost)}. ${lostWhy(l, enc, l.lost.symbols.length + l.lost.wilds === 1 ? "it" : "them")}${matchedSaid(l)}`] : []), ...left];
  if (lost.length > 0) rows.push(["LOST", lost.join(" ")]);
  if (leaves !== undefined) rows.push(["HEAL", `you leave with ${leaves} health`]);
  if (plan.closes && !lastBlows(plan)) return rows;
  const h = hand(plan, enc, staged);
  // In a deal where what is thrown away is out of the deck for good, that is what the row says (the panel's "The hatchet takes 1").
  if (h.discards.length > 0) rows.push(["HAND", `${h.discards.join(", ")} ${enc.goneAtEnd === undefined ? "to the discard pile" : "to the hatchet"}`]);
  if (h.keeps.length > 0) rows.push(["KEEP", h.keeps.join(", ")]);
  // What burns is out of the case and not in the discard pile, and what lands as the turn ends has its line before their moves.
  const fed = onFire(plan);
  if (fed !== null) rows.push(["FIRE", fed.card === null ? "a book" : `${enc.hand.filter((c) => c.uid === fed.card).map(cardName)[0] ?? "a card"}, back when the case is closed`]);
  const early = plan.early === undefined ? [] : [`as your turn ends: ${plan.early.total} damage`];
  const threats = [...early, ...doing(plan).map((a) => `${actorName(a, enc, enemyName)}: ${countFirst(a.intent.text)}`)];
  rows.push(["THEN", threats.length === 0 ? "no shown threats" : threats.join("; ")]);
  const you = onYou(plan);
  const blocked = inBlock(plan);
  const loss = Math.max(0, plan.trade?.lost ?? plan.lost);
  const known = loss > 0 ? [`${plan.least === true ? "at least " : ""}-${loss} HP`] : plan.unknown.length > 0 ? ["HP not known"] : [];
  const changes = [...known, ...(plan.gold === undefined ? [] : [`-$${plan.gold}`]), ...(blocked > 0 ? [`${blocked} into Block`] : []), ...you.statuses, ...(you.added > 0 ? [`${you.added} card${you.added === 1 ? "" : "s"} added to your piles`] : [])];
  const all = [...(changes.length === 0 ? [] : [changes.join(", ")]), ...besides(plan).map((s) => s.slice(0, -1))];
  // A turn that does nothing to you says nothing of you.
  if (all.length > 0) rows.push(["YOU", all.join(". ")]);
  if (plan.trade !== undefined) rows.push(["SWAP", swapLine(plan.trade, enc, coming(plan).total > 0)]);
  if (plan.unknown.length > 0) rows.push(["UNKNOWN", plan.unknown.map(unknownLine).join(" ")]);
  // Rule 172: what the Drunk the next turn reads does to the hand drawn then; nothing while it does nothing.
  const drunk = enc.drinking.next;
  if (!plan.closes && drunk !== null && drunk.miss + drunk.dead > 0) rows.push(["DRUNK", `next turn, ${drinkChances(drunk)}${drunk.mayRise ? ", or more" : ""}`]);
  return rows;
}
