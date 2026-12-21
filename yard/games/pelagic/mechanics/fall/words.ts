// The fall's words (T4 unit fall-words; the architect's headers, 2026-12-19; 13, promise 27). Every card's words come
// from its `mech.fall` at the tier (`cardText`), so core's "Pocket." is never printed; a practised card's words say what
// its plain form does not (11.6). A card whose number grows with a count says it in `plan.scalesSaid`'s words and says
// no other count's (`mechanic.scales-said`). Look-alike cards open with sentences of their own (`page.look-alike`). Every
// card stays inside `cards.words` (read it from `yard/harness/targets.ts`). The rules print as the tuning plays them.
//
// A card's words are its rules alone, as 8.1's Words column gives them: its cost and its body are the face's, drawn from
// the same data, and are not words; `fallCardHead` says them beside the card's name. Only a follower with no rule of
// its own says its body, since every card has words at every tier (`mechanic.contract`, X4b). Each clause is said one
// way wherever it stands (a trick's, a trigger's, a source's as it is laid), and the fork arms that change a card
// change its words (F5's Eel, F14's two keepsakes). `scales.ts` states what each card grows with from the same data;
// the plan's words are what the two must agree on.

import type { CardDef, Game, MechRule, RelicDef } from "../../../../packages/core/src/index.ts";
import type { Clause, FallAmount, FallCard, FallCount, FallFace, FallTuning, KeepsakeRule, Keyword, ManaCost, Pick, SourceData, Static, Trigger } from "../types.ts";
import { COLOURS, COLOUR_WORD, FALL, INK } from "../types.ts";
import { cardOf, faceAt, keepsakeOf } from "./data.ts";
import { costOf } from "./mana.ts";
import { RIVAL_RULES } from "./rival.ts";
import { fallTuning } from "./tuning.ts";

// ---- small words ---------------------------------------------------------------------------------------------------------

const NUMBER_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/** A small count in words ("two"), a larger one in digits. For counts of things; an amount a scaler reads stays in digits. */
export const numberWord = (n: number): string => NUMBER_WORDS[n] ?? String(n);

/** "a card", "two cards". */
const cardsWord = (n: number): string => (n === 1 ? "a card" : `${numberWord(n)} cards`);

/** A sentence from a clause: its first letter up, one period at its end. */
export function sentence(s: string): string {
  const t = s.trim();
  if (t === "") return "";
  return `${t.charAt(0).toUpperCase()}${t.slice(1)}${/[.!?]$/.test(t) ? "" : "."}`;
}

/** What a count a card's number reads is called after "for each" (types.ts `FallCount`; plan.ts `scalesSaid`). */
const PER: Readonly<Record<FallCount, string>> = {
  inks: "ink this fight",
  shoal: "Shoal follower you have",
  fall: "food in the fall",
  putDown: "food you put down this turn",
};

/** An amount as its lead number and what follows the thing it counts: "3" and " for each ink this fight". */
function amountParts(a: FallAmount): { readonly lead: string; readonly tail: string } {
  if (typeof a === "number") return { lead: String(a), tail: "" };
  if (a.base === undefined) return { lead: String(a.each), tail: ` for each ${PER[a.per]}` };
  return { lead: String(a.base), tail: `, and ${a.each} more for each ${PER[a.per]}` };
}

/** Whom a card's pick names, and whether the verb after it is plural. */
function pickWords(who: Pick): { readonly who: string; readonly many: boolean } {
  switch (who) {
    case "biggest":
      return { who: "your biggest follower", many: false };
    case "smallest":
      return { who: "your smallest follower", many: false };
    case "all":
      return { who: "your followers", many: true };
    case "self":
      return { who: "it", many: false };
  }
}

// ---- clauses ----------------------------------------------------------------------------------------------------------

/** What a card's clauses are said in: whom it aims at, and whether its first fry has said what a fry is. */
type Said = { readonly aim: "foe" | "kin"; fry: boolean };

/** A pump's +power/+toughness: "+0/+3", "+1/+0 for each ink this fight". */
function pumpWords(power: FallAmount, toughness: FallAmount): { readonly stats: string; readonly grows: boolean } {
  const parts = (a: FallAmount) => (typeof a === "number" ? { base: a, each: 0, per: null } : { base: a.base ?? 0, each: a.each, per: a.per });
  const p = parts(power);
  const t = parts(toughness);
  const per = p.per ?? t.per;
  if (per === null) return { stats: `+${p.base}/+${t.base}`, grows: false };
  if (p.per !== null && t.per !== null && p.per !== t.per) return { stats: `+${p.each}/+0 for each ${PER[p.per]} and +0/+${t.each} for each ${PER[t.per]}`, grows: true };
  if (p.base === 0 && t.base === 0) return { stats: `+${p.each}/+${t.each} for each ${PER[per]}`, grows: true };
  return { stats: `+${p.base}/+${t.base}, and +${p.each}/+${t.each} more for each ${PER[per]}`, grows: true };
}

/**
 * One clause as the parts of a card's words: the clause itself (lower case where a sentence would not start it, so a
 * trigger can lead into it), then any sentences that follow from it.
 */
function clauseParts(c: Clause, said: Said): readonly string[] {
  switch (c.do) {
    case "damage": {
      const { lead, tail } = amountParts(c.n);
      const head = c.to === "hunter" ? `the hunter takes ${lead}${tail}` : `${lead} damage to a ${said.aim}${tail}`;
      const more: string[] = [];
      if (c.rich !== undefined && c.rich > 0) more.push(`a foe it kills leaves ${c.rich} more in the fall`);
      // Black Water practised (11.6): the ink chosen this turn is made after the card, so it is dealt as her next turn starts.
      if (c.chosen === true && typeof c.n !== "number") more.push(`if you ink this turn, ${c.to === "hunter" ? "it" : "that foe"} takes ${c.n.each} more as your next turn starts`);
      return [head, ...more];
    }
    case "pump": {
      const { who, many } = pickWords(c.who);
      const { stats, grows } = pumpWords(c.power, c.toughness);
      const head = grows ? `this round ${who} ${many ? "get" : "gets"} ${stats}` : `${who} ${many ? "get" : "gets"} ${stats} this round`;
      if (c.eatsIfLives === undefined || c.eatsIfLives <= 0) return [head];
      return [head, many ? `each that lives through the hunt's turn eats up to ${c.eatsIfLives}` : `if it lives through the hunt's turn, it eats up to ${c.eatsIfLives}`];
    }
    case "fry": {
      const what = said.fry ? "" : " (1/1, Shoal)";
      said.fry = true;
      return [c.n === 1 ? `a fry${what} joins` : `${numberWord(c.n)} fry${what} join`];
    }
    case "daze": {
      const status = c.status === "dazzled" ? "Dazzled" : "Grabbed";
      if (c.to === "aimed") return [`a ${said.aim} is ${status}`];
      return [c.n === 1 ? `the biggest kin is ${status}` : `the ${numberWord(c.n)} biggest kin are ${status}`];
    }
    case "feed":
      return [`put ${c.n} into the fall`];
    case "sink": {
      const { who, many } = pickWords(c.who);
      return [`${who} ${many ? "die" : "dies"}`];
    }
    case "eat": {
      const { who, many } = pickWords(c.who);
      return [many ? `${who} each eat up to ${c.n} now and do not rest` : `${who} eats up to ${c.n} now and does not rest`];
    }
    case "double":
      return ["double the fall"];
    case "vent": {
      if (c.n === "all") return ["Vent the whole fall"];
      if (c.n === "putDown") return ["Vent as much as you put down this turn"];
      const { lead, tail } = amountParts(c.n);
      return [`Vent ${lead}${tail}`];
    }
    case "glow":
      return [c.next === true ? "the floor glows next round" : "the floor glows this round"];
    case "draw":
      return [c.ifLooked === true ? `if you looked at your deck already this turn, draw ${cardsWord(c.n)}` : `draw ${cardsWord(c.n)}`];
    case "look":
      return [c.n === 1 ? "look at the top card of your deck; you may put it on the bottom" : `look at the top ${numberWord(c.n)} cards of your deck; put any of them on the bottom`];
    case "mana":
      return [`add ${numberWord(c.any)} mana of any colour`];
    case "away":
      return c.draws === undefined || c.draws <= 0 ? ["stop the next hit on Maren this round"] : ["stop the next hit on Maren this round", `when it stops one, draw ${cardsWord(c.draws)}`];
    case "returnEaten":
      return ["what it ate this fight goes back into the fall"];
    case "inkLine":
      return [`this fight, each turn you ink after a follower of yours strikes, the hunter takes ${c.each} for each ink this fight`];
  }
}

/** Clauses as whole sentences, in order. */
const clausesText = (cs: readonly Clause[], said: Said): string[] => cs.flatMap((c) => clauseParts(c, said)).map(sentence);

/** One clause in words, as a card's sentence says it (aimed at a foe, its fry said in full). */
export function clauseText(game: Game, c: Clause): string {
  void game;
  return clauseParts(c, { aim: "foe", fry: false }).map(sentence).join(" ");
}

// ---- a follower's own ----------------------------------------------------------------------------------------------------

/** A keyword as a card says it: "Shoal", "Gulp 3". */
export function keywordText(k: Keyword): string {
  switch (k.kw) {
    case "shoal":
      return "Shoal";
    case "through":
      return "Through";
    case "gulp":
      return `Gulp ${k.n}`;
    case "rich":
      return `Rich ${k.n}`;
    case "tend":
      return `Tend ${k.n}`;
    case "shell":
      return `Shell ${k.n}`;
  }
}

/** What starts a trigger's sentence. */
function whenWords(tr: Trigger): string {
  switch (tr.when) {
    case "joins":
      return "When it joins";
    case "dies":
      return "When it dies";
    case "eats":
      return "When it eats";
    case "turnEnd":
      return "At the end of your turn";
    case "survives":
      return "When it lives through the hunt's turn";
    case "strikes":
      return tr.strikesWith === undefined ? "When it strikes" : `When it strikes with ${numberWord(tr.strikesWith)} or more other Shoal followers`;
    case "shoalStrike":
      return `When ${numberWord(tr.least)} or more Shoal followers strike`;
  }
}

/** The plain "When it <verb>" triggers, which join with "or" when they do the same ("When it joins or eats"). */
const JOINABLE: ReadonlySet<Trigger["when"]> = new Set(["joins", "dies", "eats"]);

/** A follower's triggers as sentences, those of one plain kind that do the same joined ("When it joins or eats, ..."). */
function triggersText(triggers: readonly Trigger[], said: Said): string[] {
  const groups: { when: Trigger[]; does: readonly Clause[] }[] = [];
  for (const tr of triggers) {
    const same = JOINABLE.has(tr.when) ? groups.find((g) => JOINABLE.has(g.when[0]!.when) && JSON.stringify(g.does) === JSON.stringify(tr.does)) : undefined;
    if (same !== undefined) same.when.push(tr);
    else groups.push({ when: [tr], does: tr.does });
  }
  return groups.flatMap((g) => {
    const lead = g.when.length === 1 ? whenWords(g.when[0]!) : `When it ${g.when.map((w) => w.when).join(" or ")}`;
    const parts = g.does.flatMap((c) => clauseParts(c, said));
    if (parts.length === 0) return [];
    return [sentence(`${lead}, ${parts.join(", then ")}`)];
  });
}

/** A lasting rule as the card says it, under the tuning's F5 arm for the Pelican Eel. */
function staticText(st: Static, t: FallTuning): string {
  switch (st.st) {
    case "shoalStrikers":
      return sentence(`your other Shoal strikers get +${st.power} power`);
    case "gulpBites":
      // F5 (floor.ts `biteWorth`, `eelGrowth`): `gulp` is the built arm; `doubled` doubles every other follower's bite;
      // `grows` makes the Eel +1/+1 for each food put down this turn.
      if (t.eel === "doubled") return sentence("your other followers get +2/+2 for each bite, not +1/+1");
      // The plan's words for the count (`scalesSaid.putDown`), as the Vent Keeper says it.
      if (t.eel === "grows") return sentence("it gets +1/+1 for each food, as much as you put down this turn");
      return sentence(`your Gulp followers get +${st.each}/+${st.each} for each bite, not +1/+1${st.self === true ? ", this one too" : ""}`);
    case "ready":
      return sentence("it may strike or eat the turn it joins");
    case "ventFirst":
      // fall-round's reading: it vents before the strikes every turn; 11.6's "may" is no choice the payload holds.
      return sentence("it vents before your strikes");
  }
}

/** Statics read by other bodies (said before the triggers) and those of the body itself (said after them). */
const OWN_STATICS: ReadonlySet<Static["st"]> = new Set(["ready", "ventFirst"]);

function followerText(face: FallFace, t: FallTuning, said: Said): string {
  const statics = face.statics ?? [];
  const out = [
    ...(face.keywords ?? []).map((k) => sentence(keywordText(k))),
    ...statics.filter((s) => !OWN_STATICS.has(s.st)).map((s) => staticText(s, t)),
    ...triggersText(face.triggers ?? [], said),
    ...statics.filter((s) => OWN_STATICS.has(s.st)).map((s) => staticText(s, t)),
  ];
  if (out.length > 0) return out.join(" ");
  const body = face.body ?? { power: 0, toughness: 1 };
  return `A ${body.power}/${body.toughness} follower.`;
}

function sourceText(src: SourceData, said: Said): string {
  const out = [`Gives ${src.colours.map((c) => COLOUR_WORD[c]).join(" or ")} mana.`];
  // cardop.ts `playCard`: only an unrested source of one colour gives its mana the turn it is laid.
  if (src.rested === true || src.colours.length > 1) out.push("It gives nothing the turn it is laid.");
  const parts = (src.onLay ?? []).flatMap((c) => clauseParts(c, said));
  if (parts.length > 0) out.push(sentence(`when it is laid, ${parts.join(", then ")}`));
  return out.join(" ");
}

/** A card's words from its fall data at a tier, under the game's tuning. */
export function fallCardWords(game: Game, fc: FallCard, tier: number): string {
  const face = faceAt(game, fc, tier);
  const said: Said = { aim: fc.aim ?? "foe", fry: false };
  switch (fc.kind) {
    case "source":
      return sourceText(fc.source ?? { colours: [] }, said);
    case "follower":
      return followerText(face, fallTuning(game), said);
    case "trick":
      return clausesText(face.does ?? [], said).join(" ");
  }
}

/** A cost in the words of mana.ts `payProblem` ("1 Glow short", "2 mana short"): "1 mana + 1 Glow"; nothing is "no cost". */
export function costWords(cost: ManaCost): string {
  const parts = [...(cost.generic > 0 ? [`${cost.generic} mana`] : []), ...COLOURS.filter((c) => (cost.pips[c] ?? 0) > 0).map((c) => `${cost.pips[c]} ${COLOUR_WORD[c]}`)];
  return parts.length === 0 ? "no cost" : parts.join(" + ");
}

/**
 * The module's `cardHead` (the verifier's finding 6): a face's cost, under the tuning (F8), and its kind, with a
 * follower's body: "1 Glow, 1/1 follower", "1 mana, trick", "source". A source costs nothing to lay.
 */
export function fallCardHead(game: Game, card: CardDef, tier: number): string | null {
  const fc = cardOf(game, card.id);
  if (fc === null) return null;
  if (fc.kind === "source") return "source";
  const cost = costWords(costOf(fc, tier, fallTuning(game)));
  if (fc.kind === "trick") return `${cost}, trick`;
  const body = faceAt(game, fc, tier).body ?? { power: 0, toughness: 1 };
  return `${cost}, ${body.power}/${body.toughness} follower`;
}

/** The module's `cardText`: every card that carries `mech.fall`, at the tier. A keepsake held changes no card's words. */
export function fallCardText(game: Game, card: CardDef, tier: number, held?: readonly string[]): string | null {
  void held;
  const fc = cardOf(game, card.id);
  return fc === null ? null : fallCardWords(game, fc, tier);
}

// ---- keepsakes --------------------------------------------------------------------------------------------------------

/** "twice", "3 times". */
const timesWord = (n: number): string => (n === 2 ? "twice" : `${n} times`);

/** A keepsake's rule in words (8.3), under the tuning's F14 arm. Every rule the fall or the ink reads has its words here. */
export function keepsakeText(rule: KeepsakeRule, t: FallTuning): string {
  switch (rule.k) {
    case "firstDeathFeeds":
      return `The first follower of yours to die each fight leaves ${rule.n} more in the fall.`;
    case "mostHealth":
      return `+${rule.n} most health.`;
    case "oldShell":
      return "An ink's bill takes half the health, rounded down.";
    case "squirt":
      return `When you ink, each kin takes ${rule.n} for each ink this fight.`;
    case "combOfLight":
      return `Each fight starts with ${rule.n} in the fall for each colour among your sources.`;
    case "firstStrikerThrough":
      return "Your first striker each turn has Through.";
    case "hollowStone": {
      const free = `Eating does not rest a follower: your strikers and guards eat up to ${rule.eat} as they act.`;
      // F14 `keeps-place` (foes.ts `eatTimes`): the built arm's cost, or none.
      return t.keepsPlace === "cost" ? `${free} The hunt's Eats take ${timesWord(rule.huntTimes)} as much.` : free;
    }
    case "ventMore":
      return `Vent deals ${rule.n} more for each food.`;
    case "shoalMore":
      // F14's other arm turns the Shard off (round.ts `shoalEach`).
      return t.keepsPlace === "cost" ? `Shoal gives +${rule.n} for each other Shoal striker, not +1.` : "It does nothing in this game.";
    case "blot":
      return "On an inked turn the hunt does not eat.";
    case "firstStrikerFight":
      return `Your first striker each fight has Through and +${rule.power}/+0.`;
    case "alwaysGlow":
      return "Your floor glows every round.";
    // The slice's ten more (content/keepsakes.ts).
    case "tendMore":
      return `Each tend puts ${rule.n} more into the fall.`;
    case "deathsFeed":
      return `Each follower of yours that dies leaves ${rule.n} more in the fall.`;
    case "fryAtStart":
      return rule.n === 1 ? "Each fight starts with a fry on your floor." : `Each fight starts with ${numberWord(rule.n)} fry on your floor.`;
    case "twoColours":
      return `At the start of your turn, if your sources give two or more colours, put ${rule.n} into the fall.`;
    case "gulpMore":
      return `Gulp eats up to ${rule.n} more.`;
    case "shoalVent":
      return `When ${numberWord(rule.least)} or more Shoal followers strike, Vent ${rule.n}.`;
    case "theirDeadMine":
      return "What the hunt's dead put into the fall counts as put down by you.";
    case "inkedVent":
      return `When you ink, Vent ${rule.n}.`;
    case "eatMore":
      return `An eater takes up to ${t.eat + rule.n} from the fall, not ${t.eat}.`;
    case "ventKin":
      return `When you Vent, each kin takes ${rule.n} too.`;
  }
}

/** The module's `relicText`: a keepsake's words from its rule, the ink's keepsakes too (the ink words none); null for a relic that is no keepsake. */
export function fallRelicText(game: Game, relic: RelicDef): string | null {
  const k = keepsakeOf(game, relic.id);
  if (k === null) return null;
  return keepsakeText(FALL in k ? k[FALL] : k[INK], fallTuning(game));
}

/** The module's `tierWord`: "plain" for tier 0 (the contract asks a word at every tier), "practised" above it. */
export function fallTierWord(tier: number): string {
  return tier <= 0 ? "plain" : "practised";
}

// ---- the rules ----------------------------------------------------------------------------------------------------------

const rule = (id: string, text: string): MechRule => ({ id: `${FALL}.${id}`, text });

/** "one card", "two cards". */
const cardsSaid = (n: number): string => (n === 1 ? "one card" : `${numberWord(n)} cards`);

/** F15 `sure`: "two or three", the sources turn one's hand holds. */
export function sourcesDealt(t: FallTuning): string {
  const [least, most] = t.draw.sources;
  return least === most ? numberWord(least) : `${numberWord(least)} ${most === least + 1 ? "or" : "to"} ${numberWord(most)}`;
}

/** The cards turn one's hand holds, the opening's and the turn's own draw together. */
export const turnOneHand = (t: FallTuning): number => (t.opening === "seven" ? 7 : t.hand.opening) + (t.opening === "noDraw" || t.draw.form === "pick" ? 0 : t.draw.perTurn);

/** The opening's line: its size, and the first turn's draw or pick (F11, F15). */
function openingLine(t: FallTuning, opening: number): string {
  if (t.draw.form === "sure") return `A fight opens on ${numberWord(turnOneHand(t))} cards, ${sourcesDealt(t)} of them sources.`;
  if (t.opening === "noDraw") return `A fight opens on ${opening} cards, and you draw none as your first turn starts.`;
  if (t.draw.form === "pick") return `A fight opens on ${opening} cards, and your first turn starts with a pick.`;
  return `A fight opens on ${opening} cards, and you draw ${t.draw.perTurn === 1 ? "one more" : `${numberWord(t.draw.perTurn)} more`} as your first turn starts.`;
}

/** The turn's draw as F15's form plays it. */
function drawLine(t: FallTuning): string {
  if (t.draw.form === "pick") return `As each turn starts, you see the top ${numberWord(t.draw.shown)} cards of your deck and take one into your hand; the others go to the bottom.`;
  return `You draw ${cardsSaid(t.draw.perTurn)} as each later turn starts.`;
}

/** Whether the button's top number is one a deck meets (`draw.most`; an arm with none states 99). */
export const mostSaid = (t: FallTuning): boolean => t.draw.form === "sure" && t.draw.most < 20;

/** What the deck's pile says of the draw to come (the client's tooltip on it). */
export function deckSaid(t: FallTuning): string {
  if (t.draw.form === "pick") return `Each turn you see the top ${numberWord(t.draw.shown)} and take one.`;
  const brings = `Each turn brings ${numberWord(t.draw.perTurn)}`;
  return t.draw.form === "sure" ? `${brings}, and you never start one without a source, or without a follower or a trick, while one is still here.` : `${brings}.`;
}

/** The rule lines the wiki and the text game print, as the tuning plays them: one rule a line, each a sentence or two. */
export function fallRules(t: FallTuning): readonly MechRule[] {
  const seven = t.opening === "seven";
  const limit = seven ? Math.min(t.hand.limit, 7) : t.hand.limit;
  const late = seven ? Math.min(t.hand.late, 7) : t.hand.late;
  const opening = seven ? 7 : t.hand.opening;
  const rules: MechRule[] = [
    // The turn's resources (3.2 steps 1, 2 and 4; promises 1 to 3, 19).
    rule("source", "You may lay one source a turn from your hand."),
    rule("mana", "Each source gives one mana of its colour as your turn starts."),
    rule("mana-gone", "Mana you do not spend is gone at the end of your turn."),
    rule("cost", "Only mana of a colour pays that colour's part of a cost, and any mana pays the rest."),
    rule("opening", openingLine(t, opening)),
    // LN450: "free" is the term for a follower set to guard nothing, so the redeal is said "at no cost".
    ...(t.draw.form === "sure" ? [] : [rule("dealt-again", "An opening hand with no source, or with nothing but sources, is dealt again once, at no cost.")]),
    // F15, the draw (2026-12-21, the owner asked the draw fixed by the game, or the next three shown and one picked).
    ...(t.draw.form === "even" ? [rule("even", "Each time your deck is shuffled, its sources are spread evenly through it, so they come at a steady pace.")] : []),
    rule("draw", drawLine(t)),
    // 2026-12-21, the owner: "Mana screw (and mana flood) aren't fun in MTG. We can kind of force this by fixing the player's draw".
    ...(t.draw.form === "sure" ? [rule("always-a-source", "You never start a turn without a source, or without a follower or a trick, while your deck still has one."), rule("left-on-top", "Cards you left on top of your deck still come first."), ...(mostSaid(t) ? [rule("most-sources", `The button asks for ${numberWord(t.draw.most)} sources at most: the draw brings one each turn while your deck has one.`)] : [])] : []),
    rule("deck", "An empty deck takes back the spent pile, shuffled, and a source on the floor stays on the floor."),
    rule("deck-never-loses", "An empty deck never loses a fight."),
    rule("hand", "Your hand is kept from turn to turn."),
    rule("hand-limit", `${limit === late ? `The hand's limit is ${limit} cards` : `The hand's limit is ${limit} cards (${late} from act ${t.hand.lateAct})`}; above it, the extra are spent at the end of your turn: the ones you pick, then the newest.`),
    rule("full-hand", "A draw draws nothing while your hand is full."),
    // The floor and the orders (3.2 steps 4 and 5; promises 4, 5, 26).
    rule("floor", `A follower stays on the floor until it dies, and each side holds ${t.floor} followers at most.`),
    rule("new", "A follower that joins is new: that turn it may guard or wait, and it cannot strike, eat or tend."),
    rule("orders", "Each ready follower takes one order a turn: strike, guard, eat, tend or wait."),
    rule("wait", "A follower you give no order waits."),
    rule("size", "Biggest and smallest are by size, which is power plus toughness now; a tie goes to the one that joined first, or between kin to the leftmost."),
    rule("round", "A round is your turn and the hunt's turn after it; what lasts this round lasts until your next turn starts."),
    // The fall (4; promises 6, 7, 22, 23).
    rule("sink", `Whatever dies in a fight, on either side, puts its printed toughness into the fall, at most ${t.deathMost}.`),
    rule("rich", "A body with Rich puts that much more into the fall when it dies."),
    rule("eat", `An eater rests and takes up to ${t.eat} from the fall.`),
    rule("eat-order", "Eaters eat in the order they joined, before anything dies that round."),
    rule("grown", "Each bite a follower eats is +1/+1 until the fight ends."),
    rule("gulp", "A follower with Gulp eats from the fall as it strikes, up to its Gulp, and it does not rest for it."),
    rule("tend", "A follower with Tend may tend: it rests and puts its Tend into the fall."),
    rule("put-down", "What your side puts into the fall in a turn is put down this turn, and it is gone at the end of that turn."),
    rule("vent", `Vent takes food from the fall, up to its number, and the hunter takes ${t.vent} for each.`),
    rule("fry", "A fry is a 1/1 Shoal follower with no card of its own."),
    rule("shoal", "A Shoal striker gets +1 power for each other Shoal follower striking with it."),
    rule("through", "What a Through striker's blocker does not stop goes on to the hunter, and what a Through strike's guards do not stop goes on to Maren."),
    rule("shell", "A follower with Shell takes that much less from each strike."),
    // Strikes and blocks (3.2 step 6c, 3.3; promises 9, 10).
    rule("strike", "A striker wounds the hunter unless a kin blocks it."),
    rule("blocked", "A blocked striker and its kin deal their power to each other."),
    rule("block", "Each ready kin, biggest first, steps in front of a striker it can kill and live through, or failing that one it can kill."),
    rule("block-guard", "A kin that shows Guard, or that stings, steps in front of your biggest striker when it blocks no other."),
    rule("no-block", "A Dazzled or Grabbed kin does not block."),
    rule("stings", "A kin that stings deals that much more back when it blocks."),
    // The hunt's turn (3.2 steps 3 and 6f; promises 8, 10, 11, 24).
    rule("grabbed", "A Grabbed kin does not act in the hunt's turn."),
    rule("guard", "A guard takes the strike it was set against, and several guards on one strike take it smallest first."),
    rule("guard-back", "A guard deals its power back to a kin that struck it, and never to the hunter."),
    rule("unguarded", "A strike nobody guards hits Maren."),
    rule("away", "Away stops the next hit that reaches Maren this round, and never an ink's bill, which is no hit."),
    rule("beckon", "A Beckon strike nobody guards pulls your smallest free follower in front of it."),
    rule("gape", "A Gape strike swallows whole a guard it can kill, and that guard leaves nothing in the fall."),
    rule("twice", "A Twice strike strikes two times."),
    rule("at-glow", "An At glow strike lands only while the floor glows."),
    rule("wears", "Damage on followers and kin wears off before your next turn, and the hunter's wounds stay."),
    rule("hunt-eats", "The hunt eats after you, and a kin grows +1/+1 for each bite it eats."),
    rule(
      "hunter-feeds",
      t.hunterFeed.form === "heals" ? `The hunter heals ${t.hunterFeed.heal} for each bite it eats.` : "The hunter's strikes grow 1 for each bite it eats, and nothing heals in a fight.",
    ),
    rule("grow", "A Grow adds to the hunter's Grown, and every later strike of the hunter's is that much bigger."),
    rule("glow", "Laying a Glow source or playing a Glow card makes the floor glow this round."),
    rule("dark", "A dark hunter's strike shows its number only while the floor glows."),
    // Bold and the Bite (3.4; promises 13, 14, 25).
    rule("bold", "If the hunter lost no health in your turn while a follower of yours that could have struck did not eat, Bold rises."),
    rule(
      "bold-rise",
      t.bold === "rising"
        ? "The first time Bold rises the hunter's strikes grow 1, the second time 2 more, and so on for the rest of the fight, and a Bold hunter's strikes go Through."
        : "Each time Bold rises the hunter's strikes grow 1 for the rest of the fight.",
    ),
    ...(t.bite.form === "byRule"
      ? [rule("bite", `When Bold would rise, the game takes Maren's Bite for you while your health is above its price: you lose ${t.bite.price} health and the hunter loses 1, and Bold does not rise.`)]
      : [
          rule("bite", `At the end of your turn you may take Maren's Bite: you lose ${t.bite.price} health and the hunter loses 1, past every kin.`),
          rule("bite-price", t.bite.form === "rising" ? `Each Bite after the first in a fight costs ${t.bite.step} more than the one before.` : "Every Bite in a fight costs the same."),
          rule("bite-refused", "A Bite is refused while your health is at its price or below."),
        ]),
    // The end (promises 12, 18).
    rule("win", "The hunter at 0 wins the fight and its kin flee, whatever wounded it."),
    rule("ends", "The fall, every grown body and Bold are gone when the fight ends."),
  ];
  // F1's other arm, the deck foe (rival.ts says its own rules).
  return t.foe === "rival" ? [...rules, ...RIVAL_RULES] : rules;
}
