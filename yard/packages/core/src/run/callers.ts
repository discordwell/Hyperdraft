// Who calls at the office of a morning (docs/yard/four-dollars/fights.md 9; content `Callers`), before a lead is picked:
// two mornings an act somebody is in the chair with a choice of answers, and an answer can come back days or acts later as
// another caller. Which of an act's callers come, and in what order, is the run's deal (core run/deal.ts), the ones the
// last run met last. The acts are the case module's between fights (core mechanic.ts HubActs): given, so the morning
// waits for an answer, and none of them takes the day.

import type { ActNo, CallerDef, CallerGift, CallerPrice, CallerWay, FindDef, PieceKind } from "../content.ts";
import { dealRule } from "../content.ts";
import type { NonEmpty } from "../symbols.ts";
import type { HubActs } from "../mechanic.ts";
import type { Game, Sim } from "../rules.ts";
import type { CardInstance, RewardRoll, RunState } from "../state.ts";
import { rngKeys } from "../rng-keys.ts";
import { drawFrom } from "../rng.ts";
import { kindSaid } from "../engine/label.ts";
import { cardDef, createCard, deckCards, gainPlace, relicDef } from "../engine/lookup.ts";
import { removable, removableAt } from "./fence.ts";
import { setFlag } from "./flags.ts";
import { lowerMostHealth, raiseMostHealth } from "./most-health.ts";
import { gainGold, giveRelic, healRun, openGifts, owedRolls, takeRelicAway } from "./rewards.ts";
import { economyValue } from "./economy.ts";
import { endDay } from "./days.ts";
import { dealFind, dealFindOf, kitHolds, pieceUse } from "./kit.ts";
import { raiseTier, topTier, upgradable } from "./off-duty.ts";
import { lastOpenDay } from "./leads.ts";
import { dropFavor, favorsOf, nextInLine } from "../engine/favors.ts";
import { startEncounter } from "../engine/encounter.ts";
import { relicText } from "../text/render.ts";
import { encounterWord, sumSaid, wordsOf } from "../text/words.ts";
import type { CardId, CaseId, FavorId, RelicId } from "../ids.ts";

// ---- who is in the chair --------------------------------------------------------------------------------------------

/** The relic he has his eye on: the last you got, and nothing another caller gave you. */
const wanted = (game: Game, run: RunState) => run.relics.findLast((r) => relicDef(game.content, r).place?.at !== "caller");

const RARITY = { special: 0, starter: 0, common: 0, uncommon: 1, rare: 2 } as const;

/** The best card you may lose, the last you got among equals. A starting card is nobody's best, nor is a dead one. */
function bestCard(game: Game, run: RunState): CardInstance | undefined {
  const rarity = (c: CardInstance) => cardDef(game.content, c.card).rarity;
  return removable(game, run)
    .filter((c) => rarity(c) !== "starter" && rarity(c) !== "special")
    .reduce<CardInstance | undefined>((best, c) => (best === undefined || RARITY[rarity(c)] >= RARITY[rarity(best)] ? c : best), undefined);
}
/** How many of the things you left behind are laid out. */
const LAID_OUT = 3;
/** The best of the cards you were offered and left, the ones left last first among equals. */
function cardsLeft(game: Game, run: RunState): readonly CardId[] {
  const best = (c: CardId): number => RARITY[cardDef(game.content, c).rarity];
  return [...new Set([...(run.leftBehind?.cards ?? [])].reverse())].sort((a, b) => best(b) - best(a)).slice(0, LAID_OUT);
}
const relicsLeft = (run: RunState): readonly RelicId[] => [...new Set([...(run.leftBehind?.relics ?? [])].reverse())].filter((r) => !run.relics.includes(r)).slice(0, LAID_OUT);

/** The two cards the barber would take: the oldest you may lose, and the newest you may once it is gone. */
function oldAndNew(game: Game, run: RunState): readonly CardInstance[] {
  const old = removable(game, run)[0];
  const rest = deckCards(run).filter((c) => c !== old);
  const may = removableAt(game, rest);
  const newest = rest.filter((_, i) => may[i]).at(-1);
  return old === undefined || newest === undefined ? [] : [old, newest];
}

function comes(game: Game, run: RunState, c: CallerDef): boolean {
  const n = c.needs;
  if (n === undefined) return true;
  if ("relic" in n) return wanted(game, run) !== undefined;
  if ("hurt" in n) return run.hp * 2 < run.maxHp;
  if ("card" in n) return Object.values(run.deck).some((x) => x.card === n.card);
  return !run.closed.includes(n.open);
}

const reached = (run: RunState, act: number, day: number): boolean => run.act > act || (run.act === act && run.day >= day);
/** The act a run begins in: a deal may begin it past the first (content `DealRules` opens). */
const began = (game: Game): number => dealRule(game, "opens")?.act ?? 1;

/** Who is in the chair this morning and has had no answer yet, or null. One sent for by an earlier answer comes first. */
export function callerNow(game: Game, run: RunState): CallerDef | null {
  const callers = game.content.callers;
  if (callers === undefined) return null;
  const met = run.called ?? [];
  const fresh = callers.list.filter((c) => !met.some((m) => m.id === c.id) && comes(game, run, c));
  const due = fresh.find((c) => c.on !== undefined && reached(run, c.on.act, c.on.day) && (c.on.answered === undefined ? c.on.act >= began(game) : met.some((m) => m.id === c.on!.answered!.caller && m.way === c.on!.answered!.way)));
  if (due !== undefined) return due;
  const byDay = (id: string): boolean => callers.list.find((c) => c.id === id)?.on === undefined;
  if (!callers.days.includes(run.day) || met.some((m) => m.act === run.act && m.day === run.day && byDay(m.id))) return null;
  const mine = fresh.filter((c) => c.on === undefined && c.act === run.act);
  const order = run.deal?.places[run.act]?.callers ?? [];
  const place = (c: CallerDef): number => (order.includes(c.id) ? order.indexOf(c.id) : order.length + mine.indexOf(c));
  return [...mine].sort((a, b) => place(a) - place(b))[0] ?? null;
}

/** Who will be in the chair tomorrow if today passes as it stands: for a page that fetches his picture the evening before. */
export const callerTomorrow = (game: Game, run: RunState): CallerDef | null => callerNow(game, { ...run, day: run.day + 1 });

/** Nobody else comes in this run: everybody who might has been. For an example that is about the board itself. */
export function nobodyCalls(game: Game, run: RunState): void {
  run.called = (game.content.callers?.list ?? []).map((c) => ({ id: c.id, way: "", act: c.act, day: 0 }));
}

// ---- the answers ----------------------------------------------------------------------------------------------------

function canPay(game: Game, run: RunState, p: CallerPrice): boolean {
  if ("gold" in p) return run.gold >= p.gold;
  if ("maxHp" in p) return run.maxHp > p.maxHp;
  if ("hp" in p) return run.hp > p.hp;
  if ("relic" in p) return wanted(game, run) !== undefined;
  if ("card" in p) return p.card === "any" ? removable(game, run).length > 0 : bestCard(game, run) !== undefined;
  if ("favor" in p) return favorsOf(run).length > 0;
  // The act's last two days are its own.
  if ("days" in p) return run.day + p.days <= game.content.economy.daysPerAct - 2;
  return true;
}
/** The piece somebody gives: the first of his the kit has none like, or his first where there is nothing to look in. */
const pieceFor = (run: RunState | null, of: NonEmpty<FindDef>): FindDef => of.find((f) => !kitHolds(run?.kit, f.kind)) ?? of[0];
const found = (find: FindDef) => ({ id: "caller", tier: "normal", find }) as const;
/** What a piece pays instead where the kit holds one of its kind, or null where it can go in. */
const noRoom = (run: RunState | null, of: NonEmpty<FindDef>): number | null => {
  const deal = dealFind(run?.kit ?? [], found(pieceFor(run, of)));
  return deal !== null && "refused" in deal ? deal.gold : null;
};

/** Whether there is anything to give: a fight already behind you, or a shelf with nothing on it, is no answer. */
function canGive(game: Game, run: RunState, g: CallerGift): boolean {
  if ("tonight" in g) return !run.closed.includes(g.tonight);
  if ("leftBehind" in g) return (g.leftBehind === "cards" ? cardsLeft(game, run) : relicsLeft(run)).length > 0;
  return true;
}
/** An answer that gives all his health back and nothing else, to a man who has it. */
const wasted = (run: RunState, w: CallerWay): boolean => run.hp >= run.maxHp && w.gets.length > 0 && w.gets.every((g) => "heal" in g && g.heal === "all");
const canTake = (game: Game, run: RunState, w: CallerWay): boolean => (w.pays ?? []).every((p) => canPay(game, run, p)) && w.gets.every((g) => canGive(game, run, g)) && !wasted(run, w);

function drop(sim: Sim, cards: readonly CardInstance[]): void {
  for (const c of cards) {
    delete sim.state.run.deck[c.uid];
    sim.log.emit({ e: "cardRemoved", card: c.uid });
  }
}

function pay(sim: Sim, id: string, p: CallerPrice): void {
  const run = sim.state.run;
  if ("gold" in p) gainGold(sim, -p.gold);
  else if ("maxHp" in p) lowerMostHealth(sim, p.maxHp);
  else if ("relic" in p) takeRelicAway(sim, wanted(sim.game, run)!);
  else if ("card" in p) drop(sim, [p.card === "best" ? bestCard(sim.game, run)! : drawFrom(run.seed, rngKeys.caller(id, "cut"), 0, removable(sim.game, run), (c) => c.origin)!]);
  else if ("hp" in p) {
    run.hp -= p.hp;
    sim.log.emit({ e: "hp", unit: { unit: "player" }, delta: -p.hp, after: run.hp, cause: "damage" });
  } else if ("favor" in p) dropFavor(sim, favorsOf(run)[0]!, "letGo");
  else if ("days" in p) for (let n = 0; n < p.days; n++) endDay(sim);
  else if ("holds" in p) {
    for (let n = 0; n < (p.n ?? 1); n++) {
      const uid = createCard(run, p.holds, 0, "run", gainPlace(sim.state));
      sim.log.emit({ e: "cardGained", card: uid, def: p.holds, tier: 0, lifetime: "run" });
    }
  } else drop(sim, Object.values(run.deck).filter((x) => x.card === p.opens));
}

/** Whether a gift is a relic in a run that has none: somebody owes you one in its place (content `DealRules` favorsForRelics). */
const owedInstead = (game: Game, g: CallerGift): boolean => dealRule(game, "favorsForRelics") !== undefined && ("relic" in g || "relics" in g || "bossRelics" in g);

/** Who will owe you one for a gift from `id`, a caller or whoever is at the door: known before you take it, so the page can say who. */
export function whoOwes(game: Game, run: RunState, id: string, g: CallerGift): FavorId | undefined {
  if (owedInstead(game, g)) return nextInLine(game, run);
  return "favors" in g ? drawFrom(run.seed, rngKeys.caller(id, "favor"), 0, g.favors, (f) => f) : undefined;
}

/** What is given on the spot; what has to be picked is a choice to come. */
export function give(sim: Sim, id: string, g: CallerGift): readonly RewardRoll[] {
  const run = sim.state.run;
  if (owedInstead(sim.game, g)) return owedRolls(sim, 1);
  if ("gold" in g) gainGold(sim, g.gold);
  else if ("heal" in g) healRun(sim, g.heal === "all" ? run.maxHp - run.hp : g.heal);
  else if ("maxHp" in g) raiseMostHealth(sim, g.maxHp);
  else if ("exhibit" in g) setFlag(sim, g.exhibit);
  else if ("cuts" in g) drop(sim, oldAndNew(sim.game, run));
  else if ("sends" in g) run.sent = { act: run.act, enemy: g.sends };
  else if ("sets" in g) setFlag(sim, g.sets);
  else if ("relic" in g) giveRelic(sim, g.relic);
  else if ("card" in g) {
    const tier = g.up === true ? topTier(sim.game) : 0;
    sim.log.emit({ e: "cardGained", card: createCard(run, g.card, tier, "run", gainPlace(sim.state)), def: g.card, tier, lifetime: "run" });
  } else if ("betters" in g) for (const c of upgradable(sim.game, run).filter((x) => g.betters.includes(x.card))) raiseTier(sim, c.uid);
  else if ("waits" in g) run.leads = run.leads.map((l) => ({ ...l, lastDay: lastOpenDay(sim.game, run, l.lastDay + g.waits) }));
  else if ("piece" in g) return dealFindOf(sim, found(pieceFor(run, g.piece)), gainGold);
  else if ("work" in g) return [{ choice: "deck", does: g.work, n: g.n ?? 1 }];
  else if ("leftBehind" in g) {
    const key = rngKeys.caller(id, g.leftBehind);
    return [g.leftBehind === "cards" ? { choice: "prizeCards", key, cards: cardsLeft(sim.game, run), tier: Math.min(1, topTier(sim.game)) } : { choice: "prizeRelic", key, count: LAID_OUT, of: relicsLeft(run) }];
  }
  else if ("cards" in g) return [{ choice: "card", key: rngKeys.caller(id, "cards"), tier: g.cards === "rare" ? "rare" : "normal", ...(g.better === true ? { upgraded: economyValue(sim.game, run, "offerSize") } : {}) }];
  else if ("relics" in g) return [{ choice: "prizeRelic", key: rngKeys.caller(id, "relics"), count: g.relics }];
  else if ("bossRelics" in g) return [{ choice: "bossRelic", key: rngKeys.caller(id, "relics") }];
  else if ("favors" in g) {
    const favor = whoOwes(sim.game, run, id, g);
    return favor === undefined ? [] : [{ choice: "favor", favor }];
  }
  return [];
}

// ---- words ----------------------------------------------------------------------------------------------------------

/** Told one after another; one that is a whole clause with a comma of its own stands apart from the last. */
const and = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")}${xs.length === 2 && xs.every((x) => x.length < 40) ? "" : ","} and ${xs.at(-1)}`);
const a = (name: string): string => (/^(the|a|an)\s/i.test(name) ? name : `${"AEIOU".includes(name.charAt(0)) ? "an" : "a"} ${name}`);
const WORK = { upgrade: "upgrade a card", remove: "remove a card", copy: "a second copy of a card" } as const;

function priceWords(game: Game, run: RunState | null, p: CallerPrice): string {
  if ("gold" in p) return sumSaid(wordsOf(game), p.gold);
  if ("maxHp" in p) return `${p.maxHp} of your max health`;
  if ("hp" in p) return `${p.hp} health`;
  if ("days" in p) return p.days === 1 ? "a day" : `${p.days} days`;
  if ("relic" in p) {
    const it = run === null ? undefined : wanted(game, run);
    return it === undefined ? "the relic you got last" : `your ${relicDef(game.content, it).name}`;
  }
  if ("card" in p) {
    if (p.card === "any") return "a card of yours, whichever comes up";
    const best = run === null ? undefined : bestCard(game, run);
    return best === undefined ? "your best card" : `your ${kindSaid(game, best.card, best.tier)}`;
  }
  if ("favor" in p) {
    const who = run === null ? undefined : favorsOf(run)[0];
    return who === undefined ? "somebody who owes you one" : `${game.content.favors?.[who]?.name ?? who}, who owes you one`;
  }
  if (!("holds" in p)) return "";
  const def = cardDef(game.content, p.holds);
  const junk = def.type === "junk" ? "Junk card" : "card";
  const many = (p.n ?? 1) === 1 ? `a ${junk}` : `${p.n} ${junk}s`;
  // What it does that another of its kind does not is said here too: he has no other sight of it before he takes it.
  const forGood = def.type === "junk" && def.leaves === "never" ? " for good" : "";
  const asks = def.type === "junk" && def.lastBossAsks !== undefined ? `, and the last boss asks ${def.lastBossAsks * (p.n ?? 1)} more` : "";
  return `${many} in your deck${forGood} (${def.name})${asks}`;
}

/** What a gift is, in words. `from` is who gives it: with the run, it names who will owe you one. */
export function giftWords(game: Game, run: RunState | null, g: CallerGift, from: string): string {
  if ("favors" in g || owedInstead(game, g)) {
    const one = run === null ? undefined : whoOwes(game, run, from, g);
    const names = (one !== undefined ? [one] : "favors" in g ? g.favors : []).map((f) => game.content.favors?.[f]?.name ?? f);
    return `${names.length === 0 ? "somebody" : names.length === 1 ? names[0] : `one of ${and(names)}`} owes you one`;
  }
  if ("cuts" in g) return `remove ${run === null ? "the oldest card in your deck and the newest" : and(oldAndNew(game, run).map((c) => a(kindSaid(game, c.card, c.tier))))}`;
  if ("gold" in g) return sumSaid(wordsOf(game), g.gold);
  if ("heal" in g) return g.heal === "all" ? "all your health back" : `heal ${g.heal}`;
  if ("maxHp" in g) return `${g.maxHp} more max health`;
  if ("exhibit" in g) return game.content.flags[g.exhibit]?.name ?? g.exhibit;
  if ("sends" in g) return `${a(game.content.enemies[g.sends]?.name ?? g.sends)} in this act's boss fight`;
  if ("relic" in g) return inside(relicText({ game, combat: null }, relicDef(game.content, g.relic), undefined, run ?? undefined));
  // Said before he pays for it: with a full kit he gets gold and not the piece.
  if ("piece" in g && noRoom(run, g.piece) !== null) return `${sumSaid(wordsOf(game), noRoom(run, g.piece) ?? 0)}, for you have one in your kit`;
  if ("piece" in g) return `${inside(pieceFor(run, g.piece).name)}, ${pieceDoes(game, run, pieceFor(run, g.piece).kind)}`;
  if ("leftBehind" in g) return g.leftBehind === "cards" ? "1 of the best cards you ever left behind, upgraded" : "1 of the relics you left behind";
  if ("tonight" in g) return `${game.content.cases[g.tonight]?.name ?? g.tonight}, now, and the day is still yours`;
  if ("sets" in g) return "";
  if ("work" in g) return (g.n ?? 1) === 1 ? WORK[g.work] : `${g.work} ${g.n} cards`;
  if ("cards" in g) return `1 of 3 ${g.cards === "rare" ? "rare " : ""}cards${g.better === true ? ", upgraded" : ""}`;
  if ("relics" in g) return `1 of ${g.relics} relics`;
  if ("card" in g) return kindSaid(game, g.card, g.up === true ? topTier(game) : 0);
  if ("betters" in g) return `every ${g.betters.map((c) => cardDef(game.content, c).name).join(" and ")} you have, upgraded`;
  if ("waits" in g) return `every lead that can wait stays open ${g.waits === 1 ? "a day" : `${g.waits} days`} longer`;
  return "1 of 3 boss relics";
}

/** What a piece of the kit does in the last fight (rule 193), as a clause after its name; for a page about nobody's run, that it is for that fight. */
function pieceDoes(game: Game, run: RunState | null, kind: PieceKind): string {
  const last = `the last ${encounterWord(wordsOf(game))}`;
  if (run === null) return `for ${last}`;
  const use = pieceUse(game, run, kind);
  const does = [
    ...(use.own ? ["has a step of its own"] : []),
    ...(use.starts.length === 0 ? [] : [`fills ${and(use.starts.map((s) => `${s.n} ${s.n === 1 ? "circle" : "circles"} of the step "${s.step}"`))}`]),
    ...use.swaps.map((s) => `makes ${s.by} do "${s.to}" in place of "${s.from}"`),
  ];
  return does.length === 0 ? `which ${last} has no use for` : `which ${and(does)} in ${last}`;
}

/** The words that open a relic's line and take a small letter in the middle of a sentence; a name keeps its capital. */
const OPENERS: ReadonlySet<string> = new Set(["A", "An", "As", "In", "It", "Its", "The", "They", "What", "You", "Your"]);

/** A relic's words or a piece's name as they stand in the middle of a sentence, with no full stop. */
function inside(s: string): string {
  const said = s.endsWith(".") ? s.slice(0, -1) : s;
  return OPENERS.has(said.split(" ")[0]!) ? said.charAt(0).toLowerCase() + said.slice(1) : said;
}

/** The price of an answer to `caller` and what it brings, in words; `run` null: for a page that is about nobody's run. */
export function wayWords(game: Game, run: RunState | null, caller: string, w: CallerWay): { readonly pays: string; readonly gets: string } {
  const has = (xs: readonly string[]): string => and(xs.filter((x) => x !== ""));
  return { pays: has((w.pays ?? []).map((p) => priceWords(game, run, p))), gets: has(w.gets.map((g) => giftWords(game, run, g, caller))) };
}

/** Who comes another day because of this answer. */
const backFor = (game: Game, c: CallerDef, w: CallerWay): readonly CallerDef[] => (game.content.callers?.list ?? []).filter((x) => x.on?.answered?.caller === c.id && x.on.answered.way === w.id);

/** What an answer at the office is still to bring, in the words it was given for; `came`: each time somebody has been about it, with what you gave and got then. */
export type PromiseView = { readonly name: string; readonly by: string; readonly label: string; readonly says: string; readonly open: boolean; readonly came: readonly { readonly act: ActNo; readonly day: number; readonly pays: string; readonly gets: string }[] };

/** Every answer somebody is to come back about, in the order they were given. One that comes of another is told with it. */
export function promisesOf(game: Game, run: RunState): readonly PromiseView[] {
  const called = run.called ?? [];
  return called.flatMap((m) => {
    const c = game.content.callers?.list.find((x) => x.id === m.id);
    const w = c?.ways.find((x) => x.id === m.way);
    if (c === undefined || w === undefined) return [];
    const back = backFor(game, c, w);
    if (back.length === 0) return [];
    const came = called.flatMap((n) => {
      const then = back.find((x) => x.id === n.id)?.ways.find((x) => x.id === n.way);
      return then === undefined ? [] : [{ act: n.act, day: n.day, ...wayWords(game, null, n.id, then) }];
    });
    return [{ name: c.name, by: c.by, label: w.label, says: w.later ?? "", open: came.length < back.length, came }];
  });
}

// ---- about what it is worth, for the test players: in gold, 6 to a point of health ----------------------------------

export const GOLD_A_HEALTH = 6;
/** Somebody who owes you one. */
const A_FAVOR = 54;

/** What healing `n` is worth today: no more than is missing, and twice that below half. */
const healWorth = (run: RunState, n: number): number => GOLD_A_HEALTH * Math.min(n, run.maxHp - run.hp) * (run.hp * 2 < run.maxHp ? 2 : 1);

export function giftWorth(game: Game, run: RunState, g: CallerGift): number {
  if (owedInstead(game, g)) return A_FAVOR;
  if ("gold" in g) return g.gold;
  if ("heal" in g) return healWorth(run, g.heal === "all" ? run.maxHp : g.heal);
  if ("maxHp" in g) return GOLD_A_HEALTH * g.maxHp;
  // The oldest is a starting card, better gone; the newest may be one you picked.
  if ("cuts" in g) return oldAndNew(game, run).reduce((t, c) => t + (game.content.starterDeck.includes(c.card) ? 48 : -54), 0);
  if ("work" in g) return (g.n ?? 1) * (g.work === "remove" ? 48 : 54);
  if ("relic" in g) return g.worth;
  if ("piece" in g) return noRoom(run, g.piece) ?? 36;
  if ("leftBehind" in g) return 84;
  // A hard case's pay and no day gone, against what it hurts.
  if ("tonight" in g) return run.hp * 4 > run.maxHp * 3 ? 60 : -180;
  if ("sets" in g) return g.worth ?? -48;
  if ("cards" in g) return (g.cards === "rare" ? 72 : 36) + (g.better === true ? 24 : 0);
  if ("relics" in g) return 54 + 6 * g.relics;
  if ("card" in g) return 48 + 30 * RARITY[cardDef(game.content, g.card).rarity] + (g.up === true ? 18 : 0);
  if ("betters" in g) return 36 * upgradable(game, run).filter((c) => g.betters.includes(c.card)).length;
  if ("waits" in g) return 12 * run.leads.length;
  if ("bossRelics" in g) return 144;
  if ("exhibit" in g) return 30;
  return "sends" in g ? -84 : A_FAVOR;
}

function priceWorth(p: CallerPrice): number {
  if ("gold" in p) return p.gold;
  if ("maxHp" in p) return GOLD_A_HEALTH * p.maxHp;
  if ("hp" in p) return GOLD_A_HEALTH * p.hp;
  if ("relic" in p) return 78;
  if ("card" in p) return p.card === "best" ? 72 : 12;
  if ("favor" in p) return A_FAVOR;
  if ("days" in p) return 50 * p.days;
  return "holds" in p ? 36 * (p.n ?? 1) + 12 : 0;
}

/** An answer's worth, what it brings back later at three fifths of it: the run may be over by then. */
function worth(game: Game, run: RunState, c: CallerDef, w: CallerWay): number {
  const sum = (x: CallerWay): number => x.gets.reduce((t, g) => t + giftWorth(game, run, g), 0) - (x.pays ?? []).reduce((t, p) => t + priceWorth(p), 0);
  const back = backFor(game, c, w);
  return 5 * sum(w) + 3 * back.reduce((t, x) => t + Math.max(...x.ways.map(sum)), 0);
}

// ---- the acts between fights ----------------------------------------------------------------------------------------

/** The act an answer is, as its module lists it. */
export const callerAct = (c: CallerDef, w: CallerWay): string => `caller:${c.id}:${w.id}`;

export const callersHub: HubActs = {
  menu: (game, run, _r, at) => {
    const c = at === undefined || at.screen === "board" ? callerNow(game, run) : null;
    if (c === null) return [];
    return c.ways
      .filter((w) => canTake(game, run, w))
      .map((w) => ({ w, n: worth(game, run, c, w) }))
      .sort((x, y) => y.n - x.n)
      .map(({ w }) => {
        const { pays, gets } = wayWords(game, run, c.id, w);
        const gives = [gets, w.later ?? ""].filter((x) => x !== "").join(". ");
        return { payload: callerAct(c, w), name: `${c.name}: ${w.label}`, price: pays === "" ? "free" : pays, ...(gives === "" ? {} : { gives }), forced: true as const };
      });
  },
  apply: (sim, r, payload) => {
    const run = sim.state.run;
    const c = callerNow(sim.game, run);
    const w = c?.ways.find((x) => callerAct(c, x) === payload);
    if (c === null || w === undefined || !canTake(sim.game, run, w)) throw new Error(`nobody in the chair takes ${payload} now`);
    for (const p of w.pays ?? []) pay(sim, c.id, p);
    run.called = [...(run.called ?? []), { id: c.id, way: w.id, act: run.act, day: run.day }];
    const later = w.gets.flatMap((g) => give(sim, c.id, g));
    if (later.length > 0) openGifts(sim, later);
    const night = w.gets.find((g): g is Extract<CallerGift, { readonly tonight: CaseId }> => "tonight" in g);
    if (night !== undefined) startEncounter(sim, { caseId: night.tonight, soured: false, street: null, tonight: true });
    return r;
  },
};
