// The cards' and the parts' words (unit line-words; section 8; B5.21-card-words, B5.29-look-alike, B5.24-scales-said):
// every card that carries `mech.line` is worded here at both tiers, a trick's words beginning "+N to the line", a
// reader's saying its count in the plan's `scalesSaid` words and no other count's, inside `cards.words` (the target
// in yard/harness/targets.ts), and no two cards opening with the same sentence while they differ in what stays or
// leaves. The parts' words are each relic's `says`. The module's rules, one entry a rule with its text.
//
// A card's words are its face's operations at the tier, in order, as section 8 reads them:
// - the trick, "+N to the line", N its operation's number; a reader adds "and P more" and its count (`scales.ts`
//   `readerAt`, the one reading of a reader under the game's tuning); then the trick's kind as a sentence of its own,
//   with its half turns or its Hold: "A flip.", "A spin of two half turns.", "A grab with 1 Hold." A plain trick says
//   no kind, since plain is not one (2.2);
// - a card act (`CardAct`) and the debt's `owe`, in the page's words;
// - a status put on a foe as the page says it ("Rattle a foe."), and every other core operation (Block, energy, a draw)
//   in core's own words for it, so a card's Block reads as Brace's does;
// - the face's Exhaust keyword, in the game's word for it, last.
// No card's words say what stays or leaves (none of `page.look-alike`'s words), so cards that open alike past "+N to
// the line." ("A flip.", "A grind.") differ in nothing that check reads.

import type { ActionCardDef, CardDef, Game, MechRule, Op } from "../../../../packages/core/src/index.ts";
import { effectText, wordsOf } from "../../../../packages/core/src/index.ts";
import type { PartKey } from "../../content/keys.ts";
import { STATUS } from "../../content/keys.ts";
import { DEBT_TUNING } from "../debt/tuning.ts";
import type { CardAct, CardLine, DebtTuning, LineTuning, SpotShape, TrickKind } from "../types.ts";
import { DEBT, LINE, SPOT_KIND } from "../types.ts";
import { cardLineOf } from "./data.ts";
import { spinTimes } from "./landing.ts";
import { readerAt } from "./scales.ts";
import { LINE_TUNING, lineTuning } from "./tuning.ts";

// ---- small words ---------------------------------------------------------------------------------------------------

/** A small whole number as a person says it; a larger one as digits. */
export function numberWord(n: number): string {
  return ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] ?? String(n);
}

const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const cards = (n: number): string => (n === 1 ? "1 card" : `${n} cards`);
const halves = (n: number): string => (n === 1 ? "a half turn" : `${numberWord(n)} half turns`);

/** A share as a person says it: "a quarter", "half", "a third"; any other as a per cent. */
export function shareWord(x: number): string {
  const near = (y: number): boolean => Math.abs(x - y) < 1e-9;
  if (near(0.25)) return "a quarter";
  if (near(0.5)) return "half";
  if (near(0.75)) return "three quarters";
  if (near(1 / 3)) return "a third";
  if (near(2 / 3)) return "two thirds";
  return `${Math.round(x * 100)}%`;
}

/** A multiplier as the line shows it: "×1.25", "×4". */
const times = (x: number): string => `×${Number(x.toFixed(2))}`;

// ---- a card's words ------------------------------------------------------------------------------------------------

/** The trick's kind as a sentence, with its half turns or its Hold; a plain trick says only what it carries. */
function kindWords(d: CardLine): string[] {
  const of = d.half === undefined || d.half <= 0 ? "" : ` of ${halves(d.half)}`;
  const hold = d.hold === undefined || d.hold <= 0 ? "" : `${d.hold} Hold`;
  if (d.kind !== null) return [`A ${d.kind}${of}${hold === "" ? "" : ` with ${hold}`}.`];
  return [...(of === "" ? [] : [`${cap(halves(d.half!))}.`]), ...(hold === "" ? [] : [`${hold}.`])];
}

/** The trick's sentence: "+N to the line", and a reader's "and P more" with its count. */
function trickWords(t: LineTuning, d: CardLine, tier: number, n: number): string {
  const r = readerAt(t, d, tier);
  return `+${n} to the line${r === null ? "" : `, and ${r.per} more ${r.said}`}.`;
}

/** The verb a card puts each of the game's foe statuses on with (content/keys.ts `STATUS`). */
const STATUS_VERB = { [STATUS.rattled]: "Rattle", [STATUS.slowed]: "Slow" } as const;

/** The card acts (types.ts `CardAct`): `owe` is the debt's operation, the rest the line's. */
const ACTS: readonly CardAct[] = ["windUp", "bailOut", "scout", "drawIfRidden", "owe"];

/** A card act's words (section 8), `n` its operation's number. */
function actWords(t: LineTuning, act: CardAct, n: number): string {
  switch (act) {
    case "windUp":
      // T5 r4 (ask T7-hold-word): "has", so "hold" on a card means the line's Hold alone.
      return "If the line has a spin trick when it lands, it turns a half turn more.";
    case "bailOut":
      return "Take half the line out as Block.";
    case "scout":
      // Section 8 and L26: the second Scout in a turn takes all three (fork scout-twice: or draws one more).
      return `Look at the top 3 cards of your draw pile and take the best. If you scouted already this turn, ${t.scoutTwice === "all" ? "take all 3" : "also draw 1 card"}.`;
    case "drawIfRidden":
      return `If the line has ridden, draw ${cards(n)}.`;
    case "owe":
      return `You owe ${n === 1 ? "one more debt" : `${numberWord(n)} more debts`}.`;
  }
}

/** One operation's words on a card of line data `d`. */
function opWords(game: Game, t: LineTuning, d: CardLine, tier: number, op: Op): string[] {
  if (op.op === "mech" && typeof op.n === "number") {
    if (op.id === LINE && op.ev === "trick") return [trickWords(t, d, tier, op.n), ...kindWords(d)];
    const act = ACTS.find((a) => a === op.ev);
    if (act !== undefined && op.id === (act === "owe" ? DEBT : LINE)) return [actWords(t, act, op.n)];
  }
  // Section 8: "Rattle a foe", "Slow a foe": the card is aimed, and the status's own words say what it does.
  if (op.op === "applyStatus" && op.stacks === 1 && Object.hasOwn(STATUS_VERB, op.status)) return [`${STATUS_VERB[op.status as keyof typeof STATUS_VERB]} a foe.`];
  return [effectText({ game, combat: null }, [op], null)];
}

/** A card's words at a tier from its line data and its face at that tier. */
export function dataWords(game: Game, card: ActionCardDef, d: CardLine, tier: number): string {
  const t = lineTuning(game);
  const face = tier > 0 ? card.upgraded : card.base;
  const out = face.effect.flatMap((op) => opWords(game, t, d, tier, op));
  if (face.keywords.includes("exhaust")) out.push(`${wordsOf(game).exhaust ?? "Exhaust"}.`);
  return out.filter((s) => s !== "").join(" ");
}

/** The words of a card the line fires, at a tier, or null for a card that carries no line data. */
export function lineCardText(game: Game, card: CardDef, tier: number): string | null {
  if (card.type !== "attack" && card.type !== "skill") return null;
  const d = cardLineOf(game, card);
  return d === null ? null : dataWords(game, card, d, tier);
}

// ---- the parts -----------------------------------------------------------------------------------------------------

/** A board part's words, as its relic's `says`, at the given numbers (section 8; 5; 7.1; fork bell-metal's switch). */
export function partWords(key: PartKey, t: LineTuning = LINE_TUNING, debt: DebtTuning = DEBT_TUNING): string {
  const p = t.parts;
  switch (key) {
    case "bell_metal_bearings":
      return `Your ${t.bellMetal} spin trick each turn turns a half turn more.`;
    case "slate_grip_tape":
      return `Every new line starts with ${p.slateGrip} Hold.`;
    case "organ_pipe_trucks":
      return `Every grind that gives Block gives ${p.trucksBlock} more.`;
    case "shrine_nose":
      return `Your first trick each turn adds ${p.shrineNose} more, if it has a kind.`;
    case "trench_wheels":
      return `Your first trick each turn adds ${p.trenchWheels} more if the line has ridden.`;
    case "brass_kicktail":
      return `Every half turn you spin gives ${p.kicktailBlock} Block.`;
    case "patchwork_deck":
      return `A landing with ${p.patchworkKinds === 4 ? "all four" : numberWord(p.patchworkKinds)} kinds of trick in it deals ${shareWord(p.patchworkMore)} more.`;
    case "wire_pads":
      return `A bail keeps ${shareWord(p.wirePadsKeeps)} of the line.`;
    case "marble_bearings":
      return "The first bail each fight does not happen.";
    case "cracked_deck":
      return `Every trick adds ${p.crackedDeck} more for each gift of the gods you have.`;
    case "bailiffs_receipt":
      return `A Bailiff comes in at ${shareWord(debt.receipt) === "half" ? "half" : `${shareWord(debt.receipt)} of`} his health.`;
    case "hook_bearings":
      return `While a Bailiff stands, every trick adds ${p.hookBearings} more.`;
  }
}

// ---- the rules -----------------------------------------------------------------------------------------------------

/** The spot shapes as the rules name them, by the kind each favours (2.2; types.ts `SPOT_KIND`). */
const SHAPES: Readonly<Record<SpotShape, string>> = { stairs: "stairs", gap: "gaps", rail: "rails", ledges: "ledges", bowl: "bowls", ramp: "ramps", floor: "floors" };
const KINDS: Readonly<Record<TrickKind, string>> = { flip: "flips", grind: "grinds", grab: "grabs", spin: "spin" };

/** "stairs and gaps for flips, rails and ledges for grinds, ..." from `SPOT_KIND`, in its order. */
function spotsWords(): string {
  const by = new Map<TrickKind, string[]>();
  for (const [shape, kind] of Object.entries(SPOT_KIND) as [SpotShape, TrickKind][]) by.set(kind, [...(by.get(kind) ?? []), SHAPES[shape]]);
  return [...by].map(([kind, shapes]) => `${shapes.join(" and ")} for ${KINDS[kind]}`).join(", ");
}

/** The line's rules at the given numbers, each with its text (2.1 to 2.4, 2.6; the plan's promises said as rules). */
export function rulesAt(t: LineTuning = LINE_TUNING): readonly MechRule[] {
  const below = Array.from({ length: Math.max(0, t.seven20 - 1) }, (_, i) => `${times(spinTimes(t, i + 1))} at ${i === 0 ? "a half turn" : numberWord(i + 1)}`);
  return [
    { id: "line.trick", text: 'A trick is a card whose words begin "+N to the line". Played, it deals nothing: it joins your line, and the line shows what it would land for now.' },
    { id: "line.kinds", text: "A trick is a flip, a grind, a grab or a spin, or it is plain. Plain is not a kind. Your first deck's tricks are all plain, with no spin and no Hold." },
    {
      id: "line.readers",
      text: "A trick that counts something in the line counts it as the line lands: every trick in it, played before or after, this turn or on a turn the line rode. It is never of the kind it counts.",
    },
    { id: "line.turn-end", text: "You end your turn by landing the line on a foe or riding on. While the line holds a trick you can always land it. With nothing in the line, the turn just ends." },
    {
      id: "line.landing",
      text: "A landing hits the foe you name for the line's number, times its spin, and deals what the line showed. If that foe falls, the rest carries on to the next foe standing on its right, then round from the left, through each one's Block. Then the line is empty.",
    },
    {
      id: "line.ride",
      text:
        t.unwind === "half"
          ? "Riding keeps the line open: its tricks and its spin carry into your next turn. Each time it comes through their turn, its spin unwinds a half turn."
          : "Riding keeps the line open: its tricks carry into your next turn, and its spin does not. A landing spins only with the spin tricks played the turn it lands.",
    },
    { id: "line.closing", text: `While the line rides, every hit on you is ${t.closing} more for each turn it has ridden, and their intents show that number.` },
    { id: "line.bail", text: "While the line rides, a hit bigger than the Block you have left is a bail: the whole line is lost, and the hit lands as any hit does. A line you land is never at risk." },
    { id: "line.hold", text: "A grab gives the line Hold. The first hit of their turn that would bail the line spends one Hold instead, and the line holds through the rest of that turn. You still take the hits. Hold ends with the line." },
    {
      id: "line.spin",
      text: `Spin multiplies a landing: ${below.join(", ")}. ${cap(numberWord(t.seven20))} half turns, a 720, land at ${times(spinTimes(t, t.seven20))}, and ${numberWord(t.seven20 + 1)} at ${times(spinTimes(t, t.seven20 + 1))}. Nothing caps spin.`,
    },
    { id: "line.spot", text: `Every fight is at a spot that favours a kind: ${spotsWords()}. While the spot is open, a trick of its kind adds ${t.spotBonus} more. Some foes close it.` },
    {
      id: "line.scout",
      text: `Scouting takes the best of the cards you look at: the rarest, then the one that costs most. ${t.scoutTwice === "all" ? "Scouting a second time in a turn takes all 3." : "Scouting a second time in a turn also draws 1 card."}`,
    },
    { id: "line.marks", text: "Grabbed: you cannot ride, and you can land only on the foe that grabbed you; if it falls, the rest carries on. Roped: you cannot play grinds this turn. Whistled: you cannot ride this turn." },
    { id: "line.hits", text: "A foe's hit grows only when its intent or a trait beside it says so. The only other thing that makes a hit bigger is a riding line." },
    { id: "line.first-turn", text: "No rule stops a first-turn win: a line big enough may fell any foe on your first turn, a boss too." },
    { id: "line.no-countdown", text: "Nothing counts down: no mark lasts a set number of turns, and no rule waits for a turn's number." },
    { id: "line.end", text: "A line still open when the fight is won is gone. A fight pays the same however long it ran." },
    ...(t.ridePays === "energy" ? [{ id: "line.ride-pays", text: "On a turn your line rode into, you have 1 more energy." }] : []),
    ...(t.drawGrows === "perFour" ? [{ id: "line.draw-grows", text: "You draw 1 more card each turn for each 4 cards in your deck past 10." }] : []),
  ];
}

/** The line's rules, each with its text (the plan's promises 1 to 11, 19 to 24, 26, 27 and 30, said as rules). */
export function lineRules(): readonly MechRule[] {
  return rulesAt(LINE_TUNING);
}
