// The line's words (synthesis 2.2, 2.5, 6.3; LN495, LN450, LN637; B5.21-card-words, B5.29-look-alike): every card the
// line fires at both tiers, every board part, the trick operation's clause, the rules, and the names of the kinds and the
// god tricks every screen reads. Unit `line-words`.
//
// A card says what it does in the rule's own words and leaves the rule to its tooltip and the wiki (LN495): "+9 to the
// line. A flip." and never what a flip does. Its words are its face's operations at the tier, in order:
// - the trick: "+N to the line.", or a plain card's "+N damage.", N its operation's number, then the symbols it prints ("A spin and a flip.", "Two
//   spins.", "A hand trick."), its own kind first. A reader that pays points says its count after the points, "+3 to the
//   line, plus 3 for each other spin on the bar."; one that pays Block, after the symbols, "Gain 3 Block for each other
//   grind on the bar." A count is said in the plan's `scalesSaid` words (`scales.ts` `SAID`) and no other card says them;
// - every other operation in core's own words, so a card's Block reads as Brace's does and the debt words its own;
// - a card act (`CardAct`), in the line's words, after them.
// Where a card goes is said first: Pocket (it stays in hand) in core's word, Exhaust in the game's. No other words of a
// card say what stays or leaves (`page.look-alike`'s words), so two flips that open "A flip." differ in nothing that
// check reads, and one that stays or leaves opens on its own word.
//
// One word means one thing (LN450): "the line" is the points the multiplier works on, "the bar" the symbols; "adds" and "+N"
// are points, "puts" is symbols, "Gain" is Block. What a plain card adds goes on after the multiplier and is never "to the
// line": it is "damage", as much as it says (a stranger, 2026-12-23: 13 points at ×2 came to 20, for the card of 6 said "to the
// line" as well). What a plain card counts does go into the line, and says so. The parts and the rules keep the same words.

import { PARK_LEVEL } from "../../content/park-level.ts";
import type { ActionCardDef, Amount, CardDef, CardFace, CardNow, CardOpTextAt, Game, MechRule, Op, RelicDef } from "../../../../packages/core/src/index.ts";
import { andList, capitalize, effectText, wordsOf } from "../../../../packages/core/src/index.ts";
import { lineOf, notchesOf } from "../state.ts";
import type { CardAct, CardLine, Clause, Do, Kind, LineTuning, Reader } from "../types.ts";
import { CARD_ACTS, KINDS, LINE } from "../types.ts";
import { spinTimes, spotPays } from "./bar.ts";
import { countsTimes } from "./boards.ts";
import { bringsNow } from "./brings.ts";
import { crowdAdds } from "./crowd.ts";
import { cardFxOf, cardLineOf, isPlain, lineHeld } from "./data.ts";
import { ACTS, COUNTS, MOMENTS, clauseWords, countSaid, perSaid, plainCounts, shareOf } from "./effects.ts";
import { GREETING } from "./hand.ts";
import { partKey, partWords } from "./parts.ts";
import { GOD_TRICK_NAME, KIND_WORD, figure, medalSaid, numberWord, symbolWords, tollsSaid } from "./say.ts";
import type { Often } from "./stale.ts";
import { WHOLE, oftenOps, shareNext, sharesSaid, stepsSaid, wornFx } from "./stale.ts";
import { LINE_TUNING, lineTuning } from "./tuning.ts";

export { GOD_TRICK_NAME, KIND_WORD, kindCount, numberWord, shareWord, symbolWords } from "./say.ts";

/** A multiplier as the Land button shows it: "×1.25", "×4". */
const times = (x: number): string => `×${Number(x.toFixed(2))}`;

// ---- a card's words -----------------------------------------------------------------------------------------------------

/** The tier's index in a card's line data: 0 at tier 0, 1 at every tier above (`ByTier`). */
const at = (tier: number): 0 | 1 => (tier > 0 ? 1 : 0);

/** The trick's sentences: its points (with a reader that pays points, or what its first clause adds for each thing it counts, `plus`), its symbols, and a reader that pays Block, said with the Block the card gives (`block`). A plain card's own points are damage, and only what it counts goes into the line; under Back to Basics its own go there too (`plain` false). */
function trickSentences(d: Pick<CardLine, "kind" | "symbols" | "reader">, tier: number, n: number, plus: Do | null, block: number, plain: boolean): string[] {
  const r: Reader | undefined = d.reader;
  const per = r?.per[at(tier)] ?? 0;
  const out: string[] = [];
  if (plain && n > 0) out.push(`+${n} damage.`);
  if (r !== undefined && r.pays === "points") {
    const own = plain ? 0 : n;
    if (r.count === "grindBlock") out.push(own > 0 ? `+${n} to the line, plus ${shareOf(per, countSaid("grindBlock"))}.` : `Add ${shareOf(per, countSaid("grindBlock"))} to the line.`);
    else out.push(own > 0 ? `+${n} to the line, plus ${figure(per)} ${countSaid(r.count)}.` : `+${figure(per)} to the line ${countSaid(r.count)}.`);
  } else if (plus !== null) out.push(`+${n} to the line, plus ${figure(plus.n)} ${perSaid(plus)}.`);
  else if (n !== 0 && !plain) out.push(`+${n} to the line.`);
  const symbols = symbolWords(d.symbols[at(tier)], d.kind);
  if (symbols !== "") out.push(`${capitalize(symbols)}.`);
  if (r !== undefined && r.pays === "block") out.push(r.count === "grindBlock" ? `Gain Block equal to ${shareOf(per, countSaid("grindBlock"))}.` : block > 0 ? `Gain ${figure(block)} Block, plus ${figure(per)} ${countSaid(r.count)}.` : `Gain ${figure(per)} Block ${countSaid(r.count)}.`);
  return out;
}

/** A card act's clause (types.ts `CardAct`), `n` its operation's number. */
const actClause = (act: CardAct, n: number): string => ACTS[act].say(n, "", { act, n }, "play");

const isAct = (ev: string): ev is CardAct => (CARD_ACTS as readonly string[]).includes(ev);

/** The sentences of a card's clauses: what it does as it is played (`now`), or what it does later. */
const fxSentences = (fx: readonly Clause[], now: boolean): string[] => fx.filter((c) => (c.on === "play") === now).map((c) => (!now && fx.some((x) => x.on === "play" && sameDone(x, c)) ? capitalize(`${MOMENTS[c.on].trick}the same again.`) : clauseWords(c, false)));
/** Whether two clauses do the same, for nothing paid: the later of them says no more than when ("Ride: the same again."). */
const sameDone = (a: Clause, b: Clause): boolean => a.spend === undefined && b.spend === undefined && JSON.stringify(a.do) === JSON.stringify(b.do);

/** The points a face adds to the line, or null for one that joins none. */
function pointsOf(face: CardFace): number | null {
  for (const op of face.effect) if (op.op === "mech" && op.id === LINE && op.ev === "trick" && typeof op.n === "number") return op.n;
  return null;
}

/** The points a card's first clause adds for each thing it counts, said with the card's own points ("+3 to the line, plus 2 for each card left in your hand."), and its clauses without them. */
function plusOf(fx: readonly Clause[], points: number): { readonly plus: Do | null; readonly fx: readonly Clause[] } {
  const [c, ...rest] = fx;
  const d = c?.do[0];
  if (c === undefined || d === undefined || points <= 0 || c.on !== "play" || c.spend !== undefined || c.if !== undefined || d.act !== "points" || d.per === undefined || COUNTS[d.per].noun === true) return { plus: null, fx };
  const left = c.do.slice(1);
  return { plus: d, fx: left.length === 0 ? rest : [{ ...c, do: left }, ...rest] };
}

/** A card's words at a tier from its line data `d` and its face at that tier (`held`: the run's relics, for core's words; `snaps`: one of them makes it Snap; `more`: the points one of them adds to it; `share`: how much of itself it counts for now, `d` at that share already; `lined`: her line multiplies her plain cards' damage too, so it goes "to the line"; `trick`: whether it is one, where no symbol of it is left in `d`; `often`: how often it goes off as she plays it now, and what that comes to). */
export function dataWords(game: Game, card: ActionCardDef, d: Pick<CardLine, "kind" | "symbols" | "reader" | "fx">, tier: number, held?: readonly string[], snaps = false, more = 0, share = 1, lined = false, trick = !isPlain(d, tier), often?: Often): string {
  const whole = tier > 0 ? card.upgraded : card.base;
  const face = share === 1 && often?.now === undefined ? whole : { ...whole, effect: oftenOps(whole.effect, share, often) };
  const tc = { game, combat: null, ...(held === undefined ? {} : { relics: held }) };
  const out: string[] = [];
  const plain = !trick && !lined;
  const { plus, fx } = plusOf(d.fx?.[at(tier)] ?? [], plain ? 0 : (pointsOf(face) ?? 0));
  // A card act is said after the face's other operations ("Gain 6 Block. Your Block lasts another turn."): it acts on a
  // later moment of the turn, and none reads what the others did.
  const acts: string[] = [];
  // A reader's Block and the card's own are one sentence.
  const own = d.reader?.pays === "block" && d.reader.count !== "grindBlock" ? (face.effect as readonly Op[]).find((op) => op.op === "block" && typeof op.amount === "number") : undefined;
  for (const op of face.effect as readonly Op[]) {
    if (op === own) continue;
    if (op.op === "mech" && op.id === LINE && typeof op.n === "number") {
      if (op.ev === "trick") {
        out.push(...trickSentences(d, tier, op.n * countsTimes(game, trick) + more, plus, own?.op === "block" ? (own.amount as number) : 0, plain));
        continue;
      }
      if (op.ev === "fx") {
        // What the points beside it have counted is said once: "plus 4 for each card left in hand ... Gain 2 Block for each too."
        out.push(...fxSentences(fx, true).map((x) => (plus === null ? x : x.replace(perSaid(plus), "for each too"))));
        continue;
      }
      if (isAct(op.ev)) {
        acts.push(`${capitalize(actClause(op.ev, op.n))}.`);
        continue;
      }
    }
    if (op.op === "exhaustFromHand") {
      out.push(`${wordsOf(game).exhaust ?? "Exhaust"} ${op.n === 1 ? "a card" : `up to ${numberWord(op.n)} cards`} from your hand.`);
      continue;
    }
    out.push(effectText(tc, [op], face));
  }
  out.push(...acts, ...fxSentences(fx, false));
  // Where the card goes is said first (B5.29-look-alike): past "+N to the line." two flips open alike, "A flip.", and
  // one that exhausts or stays in hand would read as the other until its last word. Core's keywords in core's words.
  const kept = [...(face.keywords.includes("both") ? ["Both."] : []), ...(face.keywords.includes("pocket") ? ["Pocket."] : [])];
  const leaves = snaps || face.keywords.includes("exhaust") ? [`${wordsOf(game).exhaust ?? "Exhaust"}.`] : [];
  const said = out.filter((s) => s !== "");
  return [...kept, ...leaves, ...(said.length === 0 && share < 1 ? [SPENT] : said)].join(" ");
}

/** What a card says that has nothing left to do in this line. */
export const SPENT = "Nothing left in it.";

/** What a card that stays in play is called: the first word on its face. */
export const STYLE = "Style";

/** A card's words at a tier, for every card carrying `mech.line` (core `cardText`), a Style's its clauses alone; null for any other card, which the chassis words. */
export function lineCardText(game: Game, card: CardDef, tier: number, held?: readonly string[], now?: CardNow): string | null {
  if (card.type === "junk") return null;
  const own = cardFxOf(card);
  if (card.type === "habit") return own === null ? null : withMedal([`${STYLE}.`, ...own.fx[at(tier)].map((c) => clauseWords(c, true)), ...endsAt(own.fx[at(tier)], held, now)].join(" "), held);
  const line = cardLineOf(game, card);
  // Razor Tail's plain cards say that they Snap, as a card that Snaps by itself does.
  const snaps = line !== null && isPlain(line, tier) && held?.includes("razor_tail") === true;
  // Again in the same line, a card of her hand says what is left of it (`stale.ts`).
  const s = now?.fight == null || now.inHand === undefined || now.card === undefined ? null : lineOf(now.fight);
  const share = s === null ? WHOLE : shareNext(now!.fight!, s, now!.card!), whole = share.n === 1 && share.lasts === 1;
  // The ground she skates it on, and what the fight makes of it, are known only in a fight.
  const brings = s === null ? undefined : bringsNow(now!.fight!, s, now!.card!);
  const her = line === null ? null : lineHeld(game, line, tier, { relics: held ?? [], spot: now?.fight == null ? null : (lineOf(now.fight)?.spot.kinds[0] ?? null), notches: now === undefined ? {} : notchesOf(now.run, now.fight), ...(whole ? {} : sharesSaid([[now!.card!, share]])), ...(brings === undefined ? {} : { brings: { [now!.card!]: brings } }) }, now?.card);
  const d = her !== null ? her.d : own === null ? (whole && brings?.now === undefined ? null : { kind: null, symbols: [{}, {}] as const }) : { ...own, symbols: [{}, {}] as const, ...(whole && brings?.now === undefined ? {} : { fx: wornFx(own.fx, share, brings) }) };
  return d === null ? null : withMedal(dataWords(game, card, d, tier, held, snaps, her?.more, share.n, s !== null && plainCounts(now!.fight!, s), her?.trick, brings), held);
}

/**
 * The Best Trick Medal changes what the words mean, so it changes the words, on every card that does a trick again.
 * Regression (2026-12-24, somebody's whole evening): Stunt Double, a Style, went on saying "the last trick in your line".
 */
const withMedal = (words: string, held?: readonly string[]): string => (held?.includes("best_trick_medal") === true ? medalSaid(words) : words);

/** Where what a Style puts up on her Block gives Block itself (Organ Trucks, Brass Kicktail, a grind spot), its circle ends after one more round (effects.ts `answering`), and it says so. */
function endsAt(fx: readonly Clause[], held?: readonly string[], now?: CardNow): readonly string[] {
  const s = now?.fight == null ? null : lineOf(now.fight);
  const gives = (k: Kind | undefined): boolean => (k === "grind" && (held?.includes("organ_trucks") === true || (s !== null && spotPays(s, "grind")))) || (k === "spin" && held?.includes("brass_kicktail") === true);
  const puts = fx.flatMap((c) => (c.on === "blockGained" ? c.do : [])).find((d) => d.act === "put" && gives(d.kind));
  return puts === undefined ? [] : [`The Block that ${KIND_WORD[puts.kind!].one} gives puts up no other.`];
}

/** The trick operation's clause (the card op's `text`), as core words a face op by op: "+9 to the line". */
export function trickOpWords(ev: string, n: Amount, said: (noun: (n: number) => string) => string, at?: CardOpTextAt): string {
  void at;
  if (ev === "trick") return `+${said(() => "")} to the line`;
  if (isAct(ev)) return actClause(ev, typeof n === "number" ? n : 1);
  return ev;
}

// ---- the parts --------------------------------------------------------------------------------------------------------

/** A board part's words (core `relicText`): the line's for each of the pack's parts, at the game's tuning; null for any other relic. */
export function lineRelicText(game: Game, relic: RelicDef): string | null {
  const key = partKey(relic.id);
  return key === null ? null : partWords(key, lineTuning(game));
}

// ---- the rules --------------------------------------------------------------------------------------------------------

/** The closing-in hits for the first four turns since a landing: "2, then 4, 8, 16". */
function closingWords(t: LineTuning): string {
  const hits = [0, 1, 2, 3].map((i) => figure(t.closing.first * t.closing.times ** i));
  return `${hits[0]}, then ${hits.slice(1).join(", ")}`;
}

/** Spin's figures, at a spin spot or not: "×1.25 for one spin, ×1.5 for two, ×1.75 for three. Four spins is a 720: ×4. Each spin past four adds 0.5." */
function spinWords(t: LineTuning, spot: boolean): string {
  const at720 = t.seven20;
  const below = Array.from({ length: Math.max(0, at720 - 1) }, (_, i) => `${times(spinTimes(t, i + 1, spot))} for ${i === 0 ? "one spin" : numberWord(i + 1)}`);
  const past = spinTimes(t, at720 + 1, spot) - spinTimes(t, at720, spot);
  return `${below.join(", ")}. ${capitalize(numberWord(at720))} spins is a 720: ${times(spinTimes(t, at720, spot))}. Each spin past ${numberWord(at720)} adds ${figure(past)}.`;
}

/** The additions (LN665, LN666): "Each symbol on the bar adds 0.25 to the multiplier, on top of spin's. Two kinds on the bar add 0.5 more. Three kinds add 1. All four add 2." */
function mixWords(t: LineTuning): string {
  const k = t.adds.kinds;
  return `Each symbol on the bar adds ${figure(t.adds.perTrick)} to the multiplier, on top of spin's. Two kinds on the bar add ${figure(k[2])} more. Three kinds add ${figure(k[3])}. All four add ${figure(k[4])}.`;
}

/** The riding god tricks' rules (fork god-tricks closed on `lead` at T5 r7). */
function godTrickRules(): MechRule[] {
  const n = GOD_TRICK_NAME;
  return [
    { id: "line.lead", text: "A kind leads the bar with four symbols or more, and more than any other kind. A ride gets the god trick of the kind that leads, and no other." },
    { id: "line.last-rail", text: `${n.lastRail}: ride with grinds leading. Your Block lasts another turn.` },
    {
      id: "line.dead-hang",
      text: `${n.deadHang}: ride with hand tricks leading. The closing-in hit hangs over you, not taken, and keeps doubling. All that is hanging lands on you when you ride without hand tricks leading, when you land with a foe still standing, and when it is more than your health. A landing that wins the fight pays none of it.`,
    },
    { id: "line.four-under", text: `${n.fourUnder}: ride with flips leading. Nothing comes off the bar that turn.` },
  ];
}

/** The line's rules as the game's tuning plays them (core `rulesAt`), one entry a rule, each in a player's words. */
export function rulesAt(t: LineTuning): readonly MechRule[] {
  const kinds = andList(KINDS.map((k) => KIND_WORD[k].many));
  return [
    { id: "line.trick", text: `Playing a card deals nothing yet. A trick adds its points to the line and puts its symbols on the bar: ${kinds}. A card with no symbol is plain. It adds damage.` },
    { id: "line.words", text: `What a card says after "Ride:" happens each time you ride with it in the line. What it says after "Land:" happens when you land it. What it says after "In the line:" holds for as long as it is in the line.` },
    { id: "line.style", text: `A ${STYLE} is not a trick and joins no line. It stays in play until the fight ends, and does what it says each time.` },
    { id: "line.end", text: "You end your turn by landing the line on a foe or by riding on. With nothing in the line, or only what stayed there from a landing, you can only ride on." },
    {
      id: "line.landing",
      text: `A landing hits the foe you pick for the line's points times the multiplier. The damage of plain cards goes on after that, and is not multiplied. What fells a foe carries on to the next foe on its right, then round from the left, through each one's Block. Then the line and the bar are empty.`,
    },
    { id: "line.spin", text: `Spin multiplies a landing: ${spinWords(t, false)}` },
    { id: "line.mix", text: mixWords(t) },
    { id: "line.hand", text: `Land more tricks in one line than ever before in the run, ${numberWord(t.hand.tricks)} at the least, and a golden hand comes down with a ${GREETING.golden_five} and ${t.hand.coin} coin. For more than ${numberWord(t.hand.tricks)}, it is a ${GREETING.fist_bump}. A trick that stayed from a landing doesn't count.` },
    {
      id: "line.stale",
      text: `The same card played again in one line, or in one turn, is stale: it counts ${stepsSaid(t)}. That goes for all it does: its points, its symbols, its Block, the cards it draws and the energy it gives. Halves round up. Another card of the same name is another card. Land the line and end the turn, and everything is fresh. A trick that happens again counts as it did the first time, and is no staler for it.`,
    },
    { id: "line.ultimate", text: `Four of one kind on the bar is that kind's Ultimate. Spin's is the ${GOD_TRICK_NAME.seven20}.` },
    {
      id: "line.closing",
      text: `Every turn you end without landing, they close in with one more hit, the closing-in hit: ${closingWords(t)}, ${t.closing.times === 2 ? "doubling" : `times ${figure(t.closing.times)}`} each turn. Only a landing sets it back. They don't while all of them have only just come in. Your Block stops it. From turn ${t.closing.enough} of a fight they've had enough: they close in even when you land, and Block doesn't stop it.`,
    },
    {
      id: "line.grip",
      text: `Each hand trick you put on the bar gives 1 Grip. While your line rides, a turn of theirs that takes your health spends 1 Grip, and one Grip covers the whole turn. Grip lasts all fight.`,
    },
    { id: "line.wipe-out", text: `With no Grip to spend, you wipe out: you lose ${t.wipeOut.hp} more health and have ${numberWord(t.wipeOut.energy)} energy less next turn. You keep the line.` },
    {
      id: "line.decay",
      text: "After a turn you ride, the bar loses a spin, a grind and a hand trick, if it has them. Each flip on it goes in place of one of those. Points never decay.",
    },
    ...godTrickRules(),
    { id: "line.spot", text: "Every fight is at a spot. Some spots have a trick of their own. It is said large as the fight opens. After that it stands in the top left corner as a sign, small pictures with their numbers. Point at the sign or hold it, and it is said again with what each picture means. A button that would do the trick shows it. Every other spot favours one kind or two, shown by their symbols, and each kind it favours gets its bonus there." },
    { id: "line.spot-spin", text: `At a spin spot, spin multiplies more: ${spinWords(t, true)}` },
    { id: "line.spot-grind", text: `At a grind spot, gain ${t.spot.grindBlock} Block for each grind you put on the bar.` },
    { id: "line.spot-flip", text: `At a flip spot, each flip saves ${numberWord(t.spot.flipSaves)} more symbol${t.spot.flipSaves === 1 ? "" : "s"} from decay.` },
    { id: "line.spot-hands", text: `At a Hands spot, each Grip you hold takes ${t.spot.handsOff} off the closing-in hit.` },
    { id: "line.ultimate-bonus", text: `At a spot with the Ultimate bonus, the second trick of a kind you play in a turn puts ${numberWord(t.spot.ultimateExtra)} more symbol of that kind on the bar.` },
    { id: "line.marks", text: `Grabbed: you can land on no foe but the one who has you. To ride on you tear loose of it, for ${t.tearLoose.grip} Grip. Without that much you wipe out. Roped: one kind of trick is roped off, and you cannot play it next turn. Whistled: you cannot ride next turn. Sand takes from your next landing. Off Balance: your next landing is a fifth smaller. Seen Before: next turn a trick of the same kind as the one before it scores nothing. Shorthanded: next turn you draw 1 card fewer for each one a foe has taken, but never none. Stuck to Him: your best trick scores only when you land on the foe it sticks to.` },
    { id: "line.hidden", text: "Every foe's next move shows before you end your turn. Some, later on, hide theirs while your line rides. Land to see them." },
    { id: "line.crowd", text: `In the last fight a crowd asks what you came to do, before your first card. From then on each trick of the kind you call adds to the line's multiplier: +${figure(crowdAdds(t, 1))} for the first, +${figure(crowdAdds(t, 2) - crowdAdds(t, 1))} for the second, +${figure(crowdAdds(t, 3) - crowdAdds(t, 2))} for the third, and on up with no limit. Your turn doesn't end before you answer. There, an arm can reach for a line that rides and take a trick off it, one of the other kinds while you have one.` },
    { id: "line.velvet", text: `The last boss's health stops at ${t.velvetFloor}. A landing that takes her down carries nothing past her. Then an arm reaches out of her, harder every turn, until you land on her again and what it belongs to comes out at full health.` },
    { id: "line.receiver", text: `What comes out of the last boss stands up again each time you put it down, and no landing reaches it before your next turn. As it stands up or comes out it hits you with every card you have out, those you landed and those in your hand, which no Block stops. On Hard it takes one of four things instead as your next turn starts, and each of them only once: ${tollsSaid(PARK_LEVEL.hard.tolls!)}. The ones you landed it keeps for a turn. After its own hits it takes and wears whatever Block you have left, and the Block you keep as it comes out. It hits harder every turn, and harder by half the Block it wears. What one turn of it can take has a top, which it says: low until its first turn out, then higher every turn.` },
    { id: "line.first-turn", text: "In Act 1 one line that is big enough wins nearly every fight on its first turn. Later more of them walk in once the first are down, so one landing is rarely enough. Some bosses can't be beaten on turn 1 at all." },
    { id: "line.no-countdown", text: `Nothing counts down: no mark lasts a set number of turns. From turn ${t.closing.enough} they close in even when you land. A few spots go by the turn's number too, and their signs say so. The Gatehouse Clock strikes from turn 2. A bell or a tram comes every second turn.` },
    { id: "line.end-of-fight", text: "A line still open when the fight is won is gone. A fight pays the same however long it ran." },
  ];
}

/** The line's rules at its default tuning (`rules`). */
export function lineRules(): readonly MechRule[] {
  return rulesAt(LINE_TUNING);
}
