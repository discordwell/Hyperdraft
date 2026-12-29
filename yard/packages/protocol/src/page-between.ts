// What lies between two fights as the page holds it (page.ts `Road`, `Board`, `Reward`, `Shop`, `Work`, `Over`), out of
// core's view of it.

import type { Action, BoardView, CardFaceView, EndingPanel, FenceView, HubView, MapStopView, MapView, Observation, OfferedFaceView, RewardView, SettingView, ThingView, Words } from "@yard/core";
import { andList, article, behindLine, capitalize, cardLabel, cardsForSale, exhibitSaid, goldBounds, goldText, hardFight, heroHealthWord, joinedLine, payWithoutZero, relicWord, ruleCited, studyBackWord, sumSaid, thingSaid, UNKNOWN_STOP } from "@yard/core";
import * as core from "@yard/core";
import type { NamedAction } from "./names.ts";
import { hubName, idOf, settingLine } from "./names.ts";
import { only, some } from "./only.ts";
import { cardOf, owedFor, sentence } from "./page-fight.ts";
import type { PageOptions } from "./page-of.ts";
import type { ActMap, Board, Extra, Lead, Offer, Over, Place, Reward, Road, Setting, Shop, Stop, Thing, Work } from "./page.ts";

// Laid over the build of a live game (players screen.ts), whose core may be older: Pelagic's has no such line.
const { healsFromHere }: Partial<Pick<typeof core, "healsFromHere">> = core;

type Deck = Observation["run"]["deck"];

/** The card of the deck that a line names, with its number where the line has it, so that lines alike but for the card can be told once. */
export function cardIn(deck: Deck): (line: string) => string | undefined {
  const labels = [...new Set(deck.map(cardLabel))].sort((a, b) => b.length - a.length);
  return (line) => {
    const label = labels.find((l) => line.includes(l));
    return label === undefined ? undefined : `${label}${/^ #\d+/.exec(line.slice(line.indexOf(label) + label.length))?.[0] ?? ""}`;
  };
}

/** The modules' acts between fights, each by its action's own name, so that it can be typed as it reads (X4b). Only a game with a hub has them (delve's forge). */
function extrasOf(hub: readonly HubView[] | undefined, deck: Deck, { works, takes }: Pick<PageOptions, "works" | "takes"> = {}): readonly Extra[] | undefined {
  const card = cardIn(deck), goes = (taken: CardFaceView | undefined): string | undefined => (taken === undefined ? undefined : works?.(taken));
  return some((hub ?? []).map((h) => {
    const says = hubName(h);
    return only<Extra>({ act: idOf(h.key), says, gives: h.gives, instead: h.instead, card: card(`${says}${h.gives === undefined ? "" : `: ${h.gives}`}`), works: goes(takes?.get(h.key)) });
  }));
}

/**
 * The modules' settings (core mechanic.ts Settings; ask T3-settings): typed as each reads, as often as wanted, and never
 * among the numbered actions.
 */
const settingsOf = (settings: readonly SettingView[] | undefined): readonly Setting[] | undefined => settings?.map((x) => only<Setting>({ id: idOf(x.key), says: settingLine(x), over: x.over }));

// ---------------------------------------------------------------------------
// The map

/**
 * What a stop pays, in the game's words, where the map gives its pay as data and no take: its money by the game's word
 * and no clause for none, a relic by the game's word (ask beast T4-money-words: "Fight, 0 gold and a card" for a fight
 * that pays no money, and "gold" for prize money). Else, and for a stop that pays nothing, the map's own words.
 *
 * The map's words are the core's sentence of that same pay (run/leads.ts `rewardText`, run/map.ts `prizePay`), money
 * first: only its money and relic clauses are said again, so every other clause it holds stands, what a game's module
 * pays and a prize's stated cards among them. Regression (A1 r2, 2026-12-12): built again from the data alone, delve's
 * harder way read "Hard fight, 30 gold and a card", its 3 bluesilver ore gone, and its bench "Bench, a card". A pay of
 * no money may have no money clause (a prize's: run/map.ts `prizePay` writes none); its relic is still the game's word.
 * Regression (A1 r2 verifier finding 7): a relic-only prize kept "a relic" under a game's own word for it.
 */
function paySays(s: MapStopView, w: Pick<Words, "money" | "relic">): string {
  const p = s.pays;
  if (p === undefined || p.takes.length > 0) return s.says;
  // A stop that pays no money says none, in any money word (ask beast T4-zero-pay): the core words a fight's money in
  // the game's own word, so "0 gold" was no longer the only zero. A range (core `LeadPay.goldRange`, LN540) pays none
  // only when its most is 0: "0 to 1 gold" is money, though its middle is 0.
  const gold = p.goldRange ?? p.gold;
  if (goldBounds(gold).max === 0) {
    const said = payWithoutZero(s.says, 0);
    return said === "" ? s.says : said.replace(/\ba relic\b/, article(relicWord(w)));
  }
  const money = [`${goldText(gold)} gold`, sumSaid(w, gold)].find((x) => s.says.startsWith(x));
  if (money === undefined) return s.says;
  return `${sumSaid(w, gold)}${s.says.slice(money.length)}`.replace(/\ba relic\b/, article(relicWord(w)));
}

/** The hidden stops that can still be reached from where the player stands, along the paths (ask beast T5-unknown-passed). */
function hiddenAhead(m: MapView, stops: readonly Stop[]): number {
  const reach = new Set<string>(m.at === null ? m.stops.filter((s) => s.row === 0).map((s) => s.id) : [m.at]);
  for (let was = -1; was !== reach.size; ) {
    was = reach.size;
    for (const [a, b] of m.paths) if (reach.has(a)) reach.add(b);
  }
  return stops.filter((s) => s.hidden === true && reach.has(s.id)).length;
}

/** The act's map (core run/map.ts `MapView`), row by row. A stop hidden on purpose says so, and one a module names is not hidden from this run. */
export function mapOf(m: MapView, w: Pick<Words, "money" | "relic" | "unknownHolds" | "unknownUntil"> = {}, there: ReadonlyMap<string, string> = new Map()): ActMap {
  const stops = [...m.stops].sort((a, b) => a.row - b.row || a.col - b.col).map((s) =>
    only<Stop>({
      id: s.id,
      kind: m.kinds[s.kind] ?? s.kind,
      name: s.name,
      been: s.been,
      to: some(m.paths.filter(([a]) => a === s.id).map(([, b]) => b)),
      says: s.says === "" || s.been !== undefined ? undefined : paySays(s, w),
      there: there.get(s.id),
      hidden: s.kind === UNKNOWN_STOP && s.name === undefined && s.been === undefined ? true : undefined,
    }),
  );
  const hidden = hiddenAhead(m, stops);
  return only<ActMap>({
    rows: m.rows + 1,
    on: m.at ?? undefined,
    next: m.next,
    stops,
    // What a hidden stop may hold, where the game says it (ask beast T7-unknown-ahead), so a route through one is planned.
    hidden: hidden > 0 ? only<NonNullable<ActMap["hidden"]>>({ n: hidden, kind: (m.kinds[UNKNOWN_STOP] ?? "unknown").toLowerCase(), may: w.unknownHolds, until: w.unknownUntil ?? "until reached" }) : undefined,
    owes: m.owes,
    bosses: m.bosses?.map(({ act, name }) => ({ act, name })),
  });
}

/**
 * The answers of the stop stood on that its page still draws, faint, because she cannot take them: they are the lines of
 * what the map says of the stop (`MapStopView.says`) that nothing on offer answers. Regression (a test player of
 * Mothlight's, 2026-12-25): the way he had planned his road on, for two lights, was gone from the list without a word.
 */
function shutHere(hub: readonly HubView[], m: MapView): readonly string[] | undefined {
  const stop = m.stops.find((s) => s.id === m.at);
  const told = (stop?.says ?? "").split("\n").filter((l) => l.includes(": "));
  // An offer may lead with the stop's name: "The Harbour Cat: Take the feather".
  const open = (l: string): boolean => ((answer) => hub.some((h) => [answer, `${stop?.name}: ${answer}`].some((x) => h.name.startsWith(x))))(l.slice(0, l.indexOf(": ")));
  return told.some(open) ? some(told.filter((l) => !open(l))) : undefined;
}

const roadOf = (m: MapView, v: BoardView, deck: Deck, o: Pick<PageOptions, "works" | "takes">): Road => only<Road>({ place: "map", extras: extrasOf(v.hub, deck, o), shut: shutHere(v.hub ?? [], m), settings: settingsOf(v.settings) });

// ---------------------------------------------------------------------------
// The leads

/**
 * Rules 120 and 132, said where the board offers only one lead (tier 2 pilot 1, missing information 11), on the day the
 * lead must be followed by, as the game's calendar sets it (a twelve-day act's 11 and 10 were printed in a six-day act).
 * The rule itself is cited after it where the game's words name rules (the X4c check, core `ruleCited`).
 */
const MUST_FOLLOW: Readonly<Record<120 | 132, (day: number, w: Words) => string>> = {
  120: (day) => `the act's midpoint lead must be followed on day ${day} if it is still open`,
  132: (day, w) => `on Hard the act's first ${hardFight(w) ?? "elite lead"} must be followed by day ${day}`,
};

/** Somebody in the office, and his answers: each by its action's own name, those that cannot be paid for with no way to type them. */
function callerOf(v: BoardView): Board["caller"] {
  if (v.caller === undefined) return undefined;
  return {
    says: `${v.caller.name}, in your office${v.caller.says === undefined ? "." : `: "${v.caller.says}"`} Answer before you pick a lead:`,
    ways: v.caller.ways.map((way) => {
      const offer = v.hub?.find((h) => h.key === way.key);
      return offer === undefined ? `${way.label}${way.pays === "" ? "" : `, for ${way.pays}`}${way.gets === "" ? "" : `: ${way.gets}`}. You can't now.` : `${hubName(offer)}${offer.gives === undefined ? "" : `: ${offer.gives}`}`;
    }),
  };
}

function leadOf(l: BoardView["leads"][number], w: Words): Lead {
  // An elite's lead, by the game's word for its mark (the first game's red pencil; delve's "elite"). The hot tip's elite
  // (rule 187): open today only, as the client's lead card marks it.
  // A lead to a harder fight with no elite's mark of its own carries the game's mark for one, where it words it.
  const harder = !l.redPencil && l.harder === true && w.harderMark !== undefined ? w.harderMark : "";
  return only<Lead>({
    title: l.title,
    marks: some([l.redPencil ? (w.eliteLead ?? hardFight(w) ?? "elite") : "", harder, l.soured ? "soured" : "", l.tip === true ? "hot tip, today only" : ""].filter((t) => t !== "")),
    // A lead the game's card says without words of its own (the first game, BUILD-WORDS W5) is its title alone.
    says: l.text === "" ? undefined : l.text,
    kind: some([...(l.job === undefined ? [] : [`${l.job.name}.${l.job.says === "" ? "" : ` ${l.job.says}`}`]), ...(l.joined === undefined ? [] : [joinedLine(l.joined)])]),
    // A case that names no symbol has no hint (T5 r1: "Hints: boot." on every lead of a game with no steps).
    hints: some(l.hints),
    until: l.lastDay,
    // Rule 116: a lead's last day is not a promise while the board is full (tier 2 pilot 1, wording 9).
    leaving: some([behindLine(l).trim(), l.pushedOutNext ? `Tomorrow's new lead pushes it off the board if the board is still full then${ruleCited(w, "rule 116")}.` : ""].filter((x) => x !== "")),
    reward: sentence(l.reward),
    // Rule 190: the piece its case would put in the kit if it closed today.
    find: l.find === undefined ? undefined : `${l.find.name} (${l.find.kind})`,
    // Rules 120 and 132 (act1-tuned, 2026-12-07; break-bleed met them only on the forced morning): the board says from the
    // first day that a lead that never goes cold must be followed on its last day, as the client's lead card does.
    left: l.goesCold.cold === "never" ? `It never goes cold, but on day ${l.lastDay} it must be followed${ruleCited(w, `rule ${l.redPencil ? 132 : 120}`)}.` : `Cold: ${sentence(l.cold)}`,
    notes: some([
      ...owedFor(l.pays),
      // A hard case gets ready while it is left: who waits there today, and the one it is about tomorrow.
      ...(l.ready === undefined ? [] : [`In there today: ${l.ready.people}, ${l.ready.who.name} with ${l.ready.who.health} ${heroHealthWord(w)}${l.ready.who.tomorrow === l.ready.who.health ? "" : ` (${l.ready.who.tomorrow} tomorrow)`}. Their first blows: ${l.ready.blow}.`]),
      ...(l.routes.length === 0 ? [] : [`Routes: ${l.routes.join(" or ")}`]),
      // Rule 122: players counted two texts of one case as two cases (tier 2 pilot 1, missing information 6).
      ...(l.sameCase.length === 0 ? [] : [`Leads to the same ${w.fight} as ${l.sameCase.join(" and ")}, and a ${w.fight} is played only once${ruleCited(w, "rule 122")}.`]),
    ]),
  });
}

/** What holds of the board as a whole today. */
function boardNotes(v: BoardView, w: Words): string[] {
  const forced = v.mustFollow === null ? undefined : v.leads.find((l) => l.lead === v.mustFollow!.lead), about = (p: { readonly title: string; readonly who: { readonly name: string } | null }): string => (p.who === null ? p.title : `${p.title}, with ${p.who.name}`);
  const ahead = w.ahead === undefined ? undefined : v.ahead, mid = ahead === undefined || ahead.people.midpoint === null || ahead.people.midpoint.day <= ahead.day ? null : ahead.people.midpoint;
  return [
    // Rule 109 (ruling 22, 2026-12-04): a day when no day off may be taken says why.
    ...(v.offDutyNot === null ? [] : [`${v.offDutyNot}${ruleCited(w, "rule 109")}.`]),
    ...(v.offDutyUsable > 0 ? [`${w.dayOffName.rest} would heal ${v.restHeals} ${heroHealthWord(w)}${ruleCited(w, "rule 110")}.`] : []),
    // What lies ahead in the act, where the game words it (HU check, not held 4): the days to come whose fight the rules
    // fix, each by its day and name, the boss's last.
    ...(ahead === undefined || ahead.days.length === 0 ? [] : [`${w.ahead}: ${ahead.days.map((d) => `day ${d.day}, ${d.name}${d.kind === "boss" ? ` (the act's boss)` : ""}`).join("; ")}.`]),
    // The two the act is about (core observe.ts `people`), from its first day: who the boss is, and who the midpoint is until it is on the board.
    ...(ahead === undefined ? [] : [`The act ends with ${about(ahead.people.boss)}.${mid === null ? "" : ` On day ${mid.day}: ${about(mid)}.`}`]),
    ...(v.mustFollow === null || forced === undefined ? [] : [`Today you can only follow ${forced.title}: ${MUST_FOLLOW[v.mustFollow.rule](forced.lastDay, w)}${ruleCited(w, `rule ${v.mustFollow.rule}`)}.`]),
  ];
}

function boardOf(v: BoardView, w: Words, deck: Deck): Board {
  // Rule 109 (ruling 22): those the act's days still leave room for, and the leads that would lose one today.
  const loses = v.offDutyLosers.length === 0 ? undefined : v.offDutyLosers.length === v.leads.length ? "any lead today loses one" : `lost by ${v.offDutyLosers.map((l) => v.leads.find((x) => x.lead === l)!.title).join(", ")} today`;
  const { door, informant } = v;
  return only<Board>({
    place: "leads",
    news: v.heals === undefined || healsFromHere === undefined ? undefined : healsFromHere(v.heals, w),
    caller: callerOf(v),
    // Who is at the office door, and what he wants, whether or not there is the gold for it: buying is among the acts.
    door: door === undefined ? undefined : `${door.name}, at the office door today:${door.says === undefined ? "" : ` "${door.says}"`} ${door.gets} for ${sumSaid(w, door.price)}${door.card === undefined ? "" : ` (${door.card.text})`}${door.key === null ? ", more than you have" : ""}.`,
    // Whom one can ask for a kind of card, whether or not there is the money: asking is among the acts, a word each.
    telephone: informant === undefined ? undefined : `${informant.name}, on the telephone: for ${sumSaid(w, informant.price)} she finds you ${informant.lays} cards that say one word you name, and you take one${informant.words.every((x) => x.key === null) ? ". That's more than you have" : ""}.`,
    // A game with no days off names none.
    daysOff: v.noDaysOff === true ? undefined : only<NonNullable<Board["daysOff"]>>({ left: v.offDutyUsable, loses }),
    notes: some(boardNotes(v, w)),
    leads: v.leads.map((l) => leadOf(l, w)),
    extras: v.caller === undefined ? extrasOf(v.hub, deck) : undefined,
    settings: settingsOf(v.settings),
  });
}

// ---------------------------------------------------------------------------
// What a fight paid, and the shop

/** The id of the one act that `takes` a thing; none where no act does now, or several ways to pay are. */
type ActFor = (takes: (a: Action) => boolean) => string | undefined;
const actFor = (named: readonly NamedAction[]): ActFor => (takes) => ((all) => (all.length === 1 ? idOf(all[0]!.legal.key) : undefined))(named.filter((n) => takes(n.legal.action)));

/** How a card on offer is told: with its rarity, with the cards that interact with it, and in "all" with what it can become. */
type Shows = { readonly rarity: true; readonly better: boolean; readonly kinds: Words["kinds"]; readonly works: PageOptions["works"] };

/** A relic or an exhibit on offer. */
const thingOf = (name: string, x: { readonly name: string; readonly text: string }, works: PageOptions["works"], says = x.text): Thing => only<Thing>({ name, says, works: works?.(x) });

/** A card on offer; one that comes with a partner (content `FirstChoice.partners`) has it with it, and what the two do together. */
const cardOffer = (c: OfferedFaceView, act: string | undefined, shows: Shows): Offer => only<Offer>({ card: cardOf(c, shows), act, with: c.partner === undefined ? undefined : cardOf(c.partner, shows), together: c.says } as Offer);

function thingOffer(o: ThingView, w: Words, act: string | undefined, shows: Shows): Offer {
  switch (o.gives) {
    case "card":
      return cardOffer(o.card, act, shows);
    case "gold":
    case "deck":
      return only<Offer>({ says: capitalize(thingSaid(o, w)), act } as Offer);
    case "lead":
      return only<Offer>({ says: `The next lead to come: ${o.lead.title}. Pays ${o.lead.reward}.`, act } as Offer);
    case "relic":
    case "exhibit":
      return only<Offer>({ thing: thingOf(capitalize(o.name), o, shows.works, `${o.text}${o.gives === "exhibit" ? ` ${exhibitSaid(o)}` : ""}`), act } as Offer);
  }
}

function rewardOf(v: RewardView, w: Words, deck: Deck, act: ActFor, shows: Shows): Reward {
  const { choice: c } = v, relic = relicWord(w);
  const pick = c.choice === "card" && c.options.some((x) => x.partner !== undefined) ? "choose a card, and the card with it comes too" : "choose a card";
  return only<Reward>({
    place: "reward",
    // The run's own first choice is titled in the game's words, apart from a fight's reward (HT-a, content firstChoice).
    opening: v.opening === true ? w.opening : undefined,
    // An elite's take is named by its case (teeth): "Big Sal's take: choose a card". A relic by the game's word for one
    // (Words.relic; ask beast T4-relic-words: its trophies were offered as "Choose a relic:").
    choose:
      c.choice === "card" ? `${c.take === null ? capitalize(pick) : `${c.take}: ${pick}`}${c.picks === undefined ? "" : ` (${c.picks} of them go in your deck)`}${c.any === undefined ? "" : " (as many as you like, one after another, until you go on)"}`
      : c.choice === "thing" ? "Choose one"
      : c.options.length === 1 ? "Take it, or leave it" : c.choice === "prizeRelic" ? `Take ${article(relic)}, or leave them` : `Choose ${article(relic)}`,
    offers:
      c.choice === "card" ? c.options.map((x) => cardOffer(x, act((a) => a.t === "takeCard" && a.card === x.card), shows))
      : c.choice === "thing" ? c.options.map((x, i) => thingOffer(x, w, act((a) => a.t === "takeThing" && a.at === i), shows))
      : c.options.map((x) => only<Offer>({ thing: thingOf(x.name, x, shows.works), act: act((a) => a.t === "takeRelic" && a.relic === x.relic) } as Offer)),
    // The modules' acts between fights, here too (T5 r1 finding F2): what the fight paid, spent before the next fight.
    extras: extrasOf(v.hub, deck),
    settings: settingsOf(v.settings),
  });
}

/** "A", "A or B", "A, B or C". */
const orList = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} or ${xs[xs.length - 1]!}`);

/**
 * The cards of the deck that cannot be taken out, and why, where the rest can: `may`, the uids of those. Regression (test
 * players of Delve! and Everybody Back In, 2026-12-25): one learned after paying that Rubble never goes, the other found
 * Buffering missing from the list with no word on it.
 */
function neverOut(deck: Deck, may: ReadonlySet<number>, kept: readonly string[], w: Words): readonly string[] | undefined {
  const never = may.size === 0 ? [] : [...new Set(deck.filter((c) => !may.has(c.uid)).map((c) => c.name))].filter((n) => !kept.includes(n) && !deck.some((c) => c.name === n && may.has(c.uid)));
  return some([
    // The cards whose last copy the removal keeps, and the game's why (Words.keptWhy; beast promise 14).
    ...(kept.length === 0 ? [] : [`Never your last ${orList(kept)}${w.keptWhy === undefined ? "" : `: ${w.keptWhy}`}.`]),
    ...(never.length === 0 ? [] : [`${andList(never)} cannot be taken out.`]),
  ]);
}

function shopOf(v: FenceView, w: Words, deck: Deck, act: ActFor, named: readonly NamedAction[], shows: Shows): Shop {
  // What is sold is no longer on offer, and the page has no sign on it.
  const on = (c: { readonly sold: boolean }): Shows => (c.sold ? { ...shows, works: undefined } : shows);
  const { trade } = v, tray = (c: { readonly sold: boolean; readonly with?: CardFaceView }): Offer["with"] => (c.with === undefined ? undefined : cardOf(c.with, on(c)));
  // What is at half price says so: the page shows both, and the text had the half alone (Santa Claude and the Beast, 2026-12-26).
  const priced = ({ price, full }: { readonly price: number; readonly full?: number }): string => `${sumSaid(w, price)}${full === undefined ? "" : Math.abs(full - 2 * price) < 2 ? `, half of ${full}` : `, down from ${full}`}`;
  // The second shelf's cards (core `cardsForSale`, LN538) after the first's, each marked as sold only here.
  // A first shelf that is traded for (core `FenceView.trade`) names no price: a card's rarity is what pays for it.
  const cards = cardsForSale(v).map(({ slot: c, shelf }) => {
    const traded = trade !== undefined && shelf === "first";
    return only<Offer>({ card: cardOf(c.card, on(c)), act: act((a) => (a.t === "buyCard" || a.t === "tradeCard") && a.card === c.card.card), with: tray(c), price: c.sold ? undefined : traded ? "for a card of yours" : priced(c), sold: c.sold ? (traded ? "traded" : "sold") : undefined, onlyHere: shelf === "second" ? true : undefined } as Offer);
  });
  const relics = v.relics.map((r) => only<Offer>({ thing: thingOf(r.name, r, on(r).works), act: act((a) => a.t === "buyRelic" && a.relic === r.relic), with: tray(r), price: r.sold ? undefined : priced(r), sold: r.sold ? "sold" : undefined } as Offer));
  return only<Shop>({
    place: "shop",
    name: w.dayOffName.fence,
    notes: trade === undefined ? undefined : [`Give a card of yours for one of the same rarity. A starting card and ${sumSaid(w, trade.starter)} pay for a common. What you get is as well made as the card you give.`],
    offers: [...cards, ...relics],
    removal: v.noRemoval === true ? undefined : v.removalUsed ? "done this visit" : sumSaid(w, v.removalPrice),
    never: neverOut(deck, new Set(named.flatMap((n) => (n.legal.action.t === "removeCard" ? [n.legal.action.card as number] : []))), v.kept ?? [], w),
    // The acts of the modules listed here (core HubActs.atFence; ask T3-button-screens) and their settings.
    extras: extrasOf(v.hub, deck),
    settings: settingsOf(v.settings),
  });
}

// ---------------------------------------------------------------------------
// Work on the deck

const WORK: Readonly<Record<"upgrade" | "remove" | "copy", string>> = { upgrade: "a card to make better", remove: "a card to throw out", copy: "a card to have a second of" };

function workOf(s: Extract<Observation["screen"], { view: "study" }>, favors: NonNullable<Observation["run"]["favors"]>, w: Words, deck: Deck): Work {
  // Work a case paid; which piece a full kit leaves behind; which of those who owe you one goes when a fourth does.
  if (s.paid === true && s.does === "leavePiece") return { place: "work", choose: "Your kit is full. Pick which one stays behind:", things: (s.pieces ?? []).map((p) => ({ name: `${p.name} (${p.symbol})${p.pays === undefined ? "" : ", new"}`, says: p.says })) };
  if (s.paid === true && s.does === "letGo") return { place: "work", choose: "Only so many people can owe you at once. Pick who no longer does:", things: favors.map((f) => ({ name: f.name, says: f.text })) };
  const cards = s.upgrades.map((c) => cardOf(c, { kinds: w.kinds }));
  if (s.paid === true)
    return only<Work>({
      place: "work",
      choose: `${s.costs === undefined ? "Your pay: pick" : "You can pick"} ${WORK[s.does as keyof typeof WORK ?? "upgrade"]}${s.costs === undefined ? "" : `, for ${sumSaid(w, s.costs)}`}${s.left === 1 ? "" : `, ${s.left} times`}.`,
      cards,
      never: s.does === "remove" ? neverOut(deck, new Set(s.upgrades.map((c) => c.uid as number)), s.kept ?? [], w) : undefined,
    });
  // Four players batched "finish studying" after the last upgrade, which had already ended it (tier 2 pilot 1, missing information 10).
  // At a stop of one thing or another, finishing before a card is fixed goes back to its choices (StudyView.back).
  const { study } = w.dayOffName;
  return { place: "work", choose: `${study}: ${s.left} ${w.upgrade === undefined ? "upgrade" : "card"}${s.left === 1 ? "" : "s"} left. ${study} ends by itself after the last one${s.back === true ? `; until one is made, "${studyBackWord(w)}" keeps the other choice` : `, or now with "${w.finishUpgrades}"`}. ${w.upgrade?.done ?? "Upgraded"}, they read:`, cards };
}

// ---------------------------------------------------------------------------
// The end

/** One line of an ending picture: a speaker's quoted with the name, the hero's narration plain (core EndingPanel). */
export const endingLine = (l: EndingPanel["lines"][number]): string => (l.narrated === true ? ` ${l.says}` : ` ${l.name}: “${l.says}”`);

/** `pictures`: each of the ending's pictures by its painted name (Run-whole.md R9), else the words they say alone. */
function overOf(s: Extract<Observation["screen"], { view: "over" }>, pictures: boolean): Over {
  const said = s.ending.map((p) => ({ panel: p.panel, lines: p.lines.map(endingLine).join("") }));
  return only<Over>({ place: "over", won: s.result === "won", ending: some(pictures ? said.map((p) => `[${p.panel}]${p.lines}`) : said.flatMap((p) => (p.lines === "" ? [] : [p.lines.trimStart()]))) });
}

/** Where a run stands that is in no fight. */
export function betweenOf(obs: Observation, w: Words, named: readonly NamedAction[], { pictures, better, works, takes }: { readonly pictures: boolean; readonly better: boolean } & Pick<PageOptions, "works" | "takes">): Exclude<Place, { readonly place: "fight" }> {
  const { screen: s, run: r } = obs, act = actFor(named), shows: Shows = { rarity: true, better, kinds: w.kinds, works };
  switch (s.view) {
    case "board":
      // A run on a map goes on along its paths: the board is the map (core run/map.ts).
      return r.map === undefined ? boardOf(s, w, r.deck) : roadOf(r.map, s, r.deck, { works, takes });
    case "reward":
      return rewardOf(s, w, r.deck, act, shows);
    case "fence":
      return shopOf(s, w, r.deck, act, named, shows);
    case "study":
      return workOf(s, r.favors ?? [], w, r.deck);
    case "over":
      return overOf(s, pictures);
    case "encounter":
      throw new Error("a fight is no place between fights");
  }
}
