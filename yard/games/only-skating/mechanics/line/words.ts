// The line's words (synthesis 2.2, 2.5, 6.3; LN495, LN450, LN637; B5.21-card-words, B5.29-look-alike): every card the
// line fires at both tiers, every board part, the trick operation's clause, the rules, and the names of the kinds and the
// god tricks every screen reads. Unit `line-words`.
//
// A card says what it does in the rule's own words and leaves the rule to its tooltip and the wiki (LN495): "+9 to the
// line. A flip." and never what a flip does. Its words are its face's operations at the tier, in order:
// - the trick: "+N to the line.", N its operation's number, then the symbols it prints ("A spin and a flip.", "Two
//   spins.", "A Hands."), its own kind first. A reader that pays points says its count after the points, "+3 to the
//   line, plus 3 for each other spin on the bar."; one that pays Block, after the symbols, "Gain 3 Block for each other
//   grind on the bar." A count is said in the plan's `scalesSaid` words (`scales.ts` `SAID`) and no other card says them;
// - every other operation in core's own words, so a card's Block reads as Brace's does and the debt words its own;
// - a card act (`CardAct`), in the line's words, after them.
// Where a card goes is said first: Pocket (it stays in hand) in core's word, Exhaust in the game's. No other words of a
// card say what stays or leaves (`page.look-alike`'s words), so two flips that open "A flip." differ in nothing that
// check reads, and one that stays or leaves opens on its own word.
//
// One word means one thing (LN450): "the line" is the points, "the bar" the symbols; "adds" and "+N" are points, "puts"
// is symbols, "Gain" is Block. The parts and the rules keep the same words.

import type { ActionCardDef, Amount, CardDef, CardOpTextAt, Game, MechRule, Op, RelicDef } from "../../../../packages/core/src/index.ts";
import { andList, capitalize, effectText, wordsOf } from "../../../../packages/core/src/index.ts";
import type { PartKey } from "../../content/keys.ts";
import { PART_KEYS, part } from "../../content/keys.ts";
import type { Arm, CardAct, CardLine, GodTrick, Kind, LineTuning, Reader, Symbols } from "../types.ts";
import { CARD_ACTS, KINDS, LINE } from "../types.ts";
import { spinTimes } from "./bar.ts";
import { cardLineOf } from "./data.ts";
import { saidIn } from "./scales.ts";
import { LINE_TUNING, lineTuning } from "./tuning.ts";

// ---- small words ------------------------------------------------------------------------------------------------------

/** A number as a card says it: a small whole number as a word, any other as digits. */
export function numberWord(n: number): string {
  return ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] ?? String(n);
}

/** Each kind's word, one and many ("a spin", "spins"; "Hands"). */
export const KIND_WORD: Readonly<Record<Kind, { readonly one: string; readonly many: string }>> = {
  spin: { one: "spin", many: "spins" },
  grind: { one: "grind", many: "grinds" },
  hands: { one: "Hands", many: "Hands" },
  flip: { one: "flip", many: "flips" },
};

/** Each god trick's name (2.5): the 720, Last Rail, Dead Hang, Four Under. Names searched by unit pool (names.py). */
export const GOD_TRICK_NAME: Readonly<Record<GodTrick, string>> = { seven20: "720", lastRail: "Last Rail", deadHang: "Dead Hang", fourUnder: "Four Under" };

/** `n` symbols of a kind: "a spin", "two spins", "three Hands". */
export function kindCount(k: Kind, n: number): string {
  return n === 1 ? `a ${KIND_WORD[k].one}` : `${numberWord(n)} ${KIND_WORD[k].many}`;
}

/** Symbols as a list, `first`'s kind first and the rest in `KINDS` order ("a flip and a grind"); "" for none. */
export function symbolWords(s: Symbols, first: Kind | null = null): string {
  const order = first === null ? KINDS : [first, ...KINDS.filter((k) => k !== first)];
  return andList(order.filter((k) => (s[k] ?? 0) > 0).map((k) => kindCount(k, s[k]!)));
}

/** A share as a person says it: "a tenth", "a fifth", "a quarter", "a third", "half"; any other as a per cent. */
export function shareWord(x: number): string {
  const near = (y: number): boolean => Math.abs(x - y) < 1e-9;
  const said: readonly (readonly [number, string])[] = [
    [0.1, "a tenth"],
    [0.2, "a fifth"],
    [0.25, "a quarter"],
    [1 / 3, "a third"],
    [0.4, "two fifths"],
    [0.5, "half"],
    [0.6, "three fifths"],
    [2 / 3, "two thirds"],
    [0.75, "three quarters"],
  ];
  return said.find(([y]) => near(y))?.[1] ?? `${Math.round(x * 100)}%`;
}

/** A multiplier as the Land button shows it: "×1.25", "×4". */
const times = (x: number): string => `×${Number(x.toFixed(2))}`;
/** A number as it reads in a rule: at most two places ("0.5", "4.67"). */
const figure = (x: number): string => String(Number(x.toFixed(2)));

// ---- a card's words -----------------------------------------------------------------------------------------------------

/** The tier's index in a card's line data: 0 at tier 0, 1 at every tier above (`ByTier`). */
const at = (tier: number): 0 | 1 => (tier > 0 ? 1 : 0);

/** A share of the Block of her grind tricks as a reader reads it: "the Block of your grind tricks", "half the Block of your grind tricks", "twice ...". */
function blockShare(per: number): string {
  const said = saidIn("grindBlock", "session");
  if (per === 1) return said;
  if (per === 2) return `twice ${said}`;
  if (per > 1) return `${Number.isInteger(per) ? numberWord(per) : figure(per)} times ${said}`;
  const share = shareWord(per);
  return share === "half" ? `half ${said}` : `${share} of ${said}`;
}

/** The trick's sentences: its points (with a reader that pays points), its symbols, and a reader that pays Block. */
function trickSentences(arm: Arm, d: CardLine, tier: number, n: number): string[] {
  const r: Reader | undefined = d.reader;
  const per = r?.per[at(tier)] ?? 0;
  const out: string[] = [];
  if (r !== undefined && r.pays === "points") {
    if (r.count === "grindBlock") out.push(n > 0 ? `+${n} to the line, plus ${blockShare(per)}.` : `Add ${blockShare(per)} to the line.`);
    else out.push(n > 0 ? `+${n} to the line, plus ${figure(per)} ${saidIn(r.count, arm)}.` : `+${figure(per)} to the line ${saidIn(r.count, arm)}.`);
  } else if (n !== 0) out.push(`+${n} to the line.`);
  const symbols = symbolWords(d.symbols[at(tier)], d.kind);
  if (symbols !== "") out.push(`${capitalize(symbols)}.`);
  if (r !== undefined && r.pays === "block") out.push(r.count === "grindBlock" ? `Gain Block equal to ${blockShare(per)}.` : `Gain ${figure(per)} Block ${saidIn(r.count, arm)}.`);
  return out;
}

/** A card act's clause (types.ts `CardAct`), `n` its operation's number. */
function actClause(act: CardAct, n: number): string {
  switch (act) {
    case "windUp":
      return `your next spin trick this turn puts ${n === 1 ? "one more spin" : `${numberWord(n)} more spins`} on the bar`;
    case "scabOver":
      // The words of Last Rail's own rule (`rulesAt`), so one thing is said one way.
      return "your Block does not fall at the start of your next turn";
    case "deathGrip":
      return "your first wipe-out this fight costs nothing";
  }
}

const isAct = (ev: string): ev is CardAct => (CARD_ACTS as readonly string[]).includes(ev);

/** A card's words at a tier from its line data `d` and its face at that tier (`held`: the run's relics, for core's words). */
export function dataWords(game: Game, card: ActionCardDef, d: CardLine, tier: number, held?: readonly string[]): string {
  const arm = lineTuning(game).bargain;
  const face = tier > 0 ? card.upgraded : card.base;
  const tc = { game, combat: null, ...(held === undefined ? {} : { relics: held }) };
  const out: string[] = [];
  // A card act is said after the face's other operations ("Gain 6 Block. Your Block does not fall ..."): it acts on a
  // later moment of the turn, and none reads what the others did.
  const acts: string[] = [];
  for (const op of face.effect as readonly Op[]) {
    if (op.op === "mech" && op.id === LINE && typeof op.n === "number") {
      if (op.ev === "trick") {
        out.push(...trickSentences(arm, d, tier, op.n));
        continue;
      }
      if (isAct(op.ev)) {
        acts.push(`${capitalize(actClause(op.ev, op.n))}.`);
        continue;
      }
    }
    out.push(effectText(tc, [op], face));
  }
  out.push(...acts);
  // Where the card goes is said first (B5.29-look-alike): past "+N to the line." two flips open alike, "A flip.", and
  // one that exhausts or stays in hand would read as the other until its last word. Core's keywords in core's words.
  const kept = [...(face.keywords.includes("both") ? ["Both."] : []), ...(face.keywords.includes("pocket") ? ["Pocket."] : [])];
  const leaves = face.keywords.includes("exhaust") ? [`${wordsOf(game).exhaust ?? "Exhaust"}.`] : [];
  return [...kept, ...leaves, ...out].filter((s) => s !== "").join(" ");
}

/** A card's words at a tier, for every card carrying `mech.line` (core `cardText`); null for any other card, which the chassis words. */
export function lineCardText(game: Game, card: CardDef, tier: number, held?: readonly string[]): string | null {
  if (card.type !== "attack" && card.type !== "skill") return null;
  const d = cardLineOf(game, card);
  return d === null ? null : dataWords(game, card, d, tier, held);
}

/** The trick operation's clause (the card op's `text`), as core words a face op by op: "+9 to the line". */
export function trickOpWords(ev: string, n: Amount, said: (noun: (n: number) => string) => string, at?: CardOpTextAt): string {
  void at;
  if (ev === "trick") return `+${said(() => "")} to the line`;
  if (isAct(ev)) return actClause(ev, typeof n === "number" ? n : 1);
  return ev;
}

// ---- the parts --------------------------------------------------------------------------------------------------------

/** The codex arm's Dark God's Wheels: energy more on a fight's first turn (synthesis 3). No tuning key holds it yet. */
const CODEX_WHEELS_ENERGY = 2;

/** A part's words by key at a tuning (6.3; synthesis 3 for the two the arms make differ), as the relic's `says`. */
export function partWords(key: PartKey, t: LineTuning = LINE_TUNING): string {
  const p = t.parts;
  const blessings = saidIn("blessings", t.bargain);
  switch (key) {
    case "bell_metal_bearings":
      return `Your first spin trick each turn puts ${p.bellMetal === 1 ? "one more spin" : `${numberWord(p.bellMetal)} more spins`} on the bar.`;
    case "folded_deck":
      return `Each flip saves ${numberWord(p.foldedDeck)} more symbol${p.foldedDeck === 1 ? "" : "s"} from decay.`;
    case "slate_tape":
      return `Start each fight with ${p.slateTape} Grip.`;
    case "organ_trucks":
      return `Gain ${p.organTrucks} Block for each grind you put on the bar.`;
    case "gods_wheels":
      return t.bargain === "codex" ? `Gain ${CODEX_WHEELS_ENERGY} more energy on each fight's first turn.` : `Every landing deals ${shareWord(p.wheelsShare)} more ${blessings}.`;
    case "cracked_deck":
      return `Every trick adds ${p.crackedDeck} more to the line ${blessings}.`;
    case "wire_pads":
      return `Start each fight with ${p.wirePads} Block.`;
    case "shrine_nose":
      return `Your first trick each turn adds ${p.shrineNose} more to the line.`;
    case "brass_kicktail":
      return `Gain ${p.brassKicktail} Block for each spin you put on the bar.`;
    case "toe_caps":
      return `Gain ${p.toeCaps} Block at the start of each turn.`;
    case "night_wheels":
      return `After you ride on, draw ${p.nightWheels === 1 ? "1 more card" : `${p.nightWheels} more cards`} next turn.`;
    case "marble_bearings":
      return `Gain ${p.marbleBearings} Block for each Ultimate you land.`;
    case "patchwork_deck":
      return `Gain ${p.patchworkDeck} Block when you land three kinds or more.`;
    case "trench_wheels":
      // The codex arm's Trench Wheels doubles the length rule's pay for the turns the line rode (synthesis 3).
      return t.bargain === "codex" ? "Your longest kind adds twice as much for each turn the line rode." : `Every landing deals ${p.trenchWheels} more ${saidIn("paidRides", t.bargain)}.`;
  }
}

/** A board part's words (core `relicText`): the line's for each of the pack's parts, at the game's tuning; null for any other relic. */
export function lineRelicText(game: Game, relic: RelicDef): string | null {
  const key = PART_KEYS.find((k) => part(k) === relic.id);
  return key === undefined ? null : partWords(key, lineTuning(game));
}

// ---- the rules --------------------------------------------------------------------------------------------------------

/** The closing-in hits for the first four turns since a landing: "2, then 4, 8, 16". */
function closingWords(t: LineTuning): string {
  const hits = [0, 1, 2, 3].map((i) => figure(t.closing.first * t.closing.times ** i));
  return `${hits[0]}, then ${hits.slice(1).join(", ")}`;
}

/** Spin's figures in an arm, at a spin spot or not: "×1.25 for one spin, ×1.5 for two, ×1.75 for three. Four spins is a 720: ×4. Each spin past four adds 0.5." */
function spinWords(t: LineTuning, spot: boolean): string {
  const arm = t.bargain;
  const at720 = t.seven20;
  const below = Array.from({ length: Math.max(0, at720 - 1) }, (_, i) => `${times(spinTimes(t, arm, i + 1, spot))} for ${i === 0 ? "one spin" : numberWord(i + 1)}`);
  const past = spinTimes(t, arm, at720 + 1, spot) - spinTimes(t, arm, at720, spot);
  return `${below.join(", ")}. ${capitalize(numberWord(at720))} spins is a 720: ${times(spinTimes(t, arm, at720, spot))}. Each spin past ${numberWord(at720)} adds ${figure(past)}.`;
}

/** The riding god tricks' rules under fork god-tricks: `lead` (built), `oneshot` (draft-1's, as she lands), `off`. */
function godTrickRules(t: LineTuning): MechRule[] {
  const n = GOD_TRICK_NAME;
  if (t.godTricks === "off") return [];
  if (t.godTricks === "oneshot")
    return [
      { id: "line.last-rail", text: `${n.lastRail}: land four grinds or more. Your Block does not fall at the start of your next turn.` },
      { id: "line.dead-hang", text: `${n.deadHang}: land four Hands or more. Your next ride takes no closing-in hit.` },
      { id: "line.four-under", text: `${n.fourUnder}: land four flips or more. Your next ride decays nothing.` },
    ];
  return [
    { id: "line.lead", text: "A kind leads the bar with four symbols or more, and more than any other kind. A ride gets the god trick of the kind that leads, and no other." },
    { id: "line.last-rail", text: `${n.lastRail}: ride with grinds leading. Your Block does not fall at the start of your next turn.` },
    {
      id: "line.dead-hang",
      text: `${n.deadHang}: ride with Hands leading. The closing-in hit hangs over you, not taken, and keeps doubling. All that is hanging lands on you when you ride without Hands leading, or land with a foe still standing. A landing that wins the fight pays none of it.`,
    },
    { id: "line.four-under", text: `${n.fourUnder}: ride with flips leading. Nothing comes off the bar that turn.` },
  ];
}

/** The line's rules as the game's tuning plays them (core `rulesAt`), one entry a rule, each in a player's words. */
export function rulesAt(t: LineTuning): readonly MechRule[] {
  const codex = t.bargain === "codex";
  const s = t.signature;
  const c = t.codex;
  const kinds = andList(KINDS.map((k) => KIND_WORD[k].many));
  return [
    { id: "line.trick", text: `Playing a card deals nothing. It adds its points to the line. A trick also puts its symbols on the bar: ${kinds}. A card with no symbol is plain.` },
    { id: "line.end", text: "You end your turn by landing the line on a foe or by riding on. With nothing in the line, ending your turn counts as riding on." },
    {
      id: "line.landing",
      text: `A landing hits the foe you pick for the line's total. ${t.spinOn === "all" ? "Spin multiplies all of its points." : "Spin multiplies the points of tricks. The points of plain cards add after."} What fells a foe carries on to the next foe on its right, then round from the left, through each one's Block. Then the line and the bar are empty.`,
    },
    { id: "line.spin", text: `Spin multiplies a landing: ${spinWords(t, false)}` },
    ...(codex
      ? [
          {
            id: "line.length",
            text: `Your longest kind adds to a landing. Each of its symbols adds ${c.lengthPer} times its length. Each adds ${c.secondKind} more if another kind is on the bar, and ${c.perRide} more for each turn the line rode.`,
          },
        ]
      : []),
    { id: "line.ultimate", text: `Four of one kind on the bar is that kind's Ultimate. Spin's is the ${GOD_TRICK_NAME.seven20}.` },
    ...(s.arm === "off"
      ? []
      : [
          {
            id: "line.signature",
            text: `Signature line: ${numberWord(s.at)} or more of one kind, and no other kind above ${numberWord(s.bound)}. That landing is ${shareWord(s.step)} harder for each other kind on the bar${s.arm === "two" ? `, ${shareWord(s.step * 2)} at most` : ""}.`,
          },
        ]),
    {
      id: "line.closing",
      text: `Every turn you end without landing, they close in with one more hit, the closing-in hit: ${closingWords(t)}, ${t.closing.times === 2 ? "doubling" : `times ${figure(t.closing.times)}`} each turn. Only a landing sets it back. ${codex ? "It passes your Block." : "Your Block stops it."}`,
    },
    {
      id: "line.grip",
      text: `Each Hands you put on the bar gives 1 Grip. While your line rides, a turn of theirs that takes your health spends 1 Grip, and one Grip covers the whole turn. ${codex ? "Grip lasts until you land." : "Grip lasts all fight."}`,
    },
    { id: "line.wipe-out", text: `With no Grip to spend, you wipe out: you lose ${t.wipeOut.hp} more health and have ${numberWord(t.wipeOut.energy)} energy less next turn. You keep the line.` },
    {
      id: "line.decay",
      text: codex
        ? "After a turn you ride, the bar loses one symbol of each kind it holds, flips too. Each flip you hold saves one kind and stays. Points never decay."
        : "After a turn you ride, the bar loses one symbol of each kind it holds, except flips. A flip saves one of them and is spent in its place. Points never decay.",
    },
    ...godTrickRules(t),
    ...(codex
      ? [
          { id: "line.two-of-a-kind", text: `Riding with two of a kind gives ${c.twoOfKindBlock} Block, once a line.` },
          { id: "line.out-of-deck", text: "A trick you play stays out of your deck until you land." },
        ]
      : []),
    { id: "line.spot", text: "Every fight is at a spot that favours one kind or two, shown by their symbols. Each kind it favours gets its bonus there." },
    { id: "line.spot-spin", text: `At a spin spot, spin multiplies more: ${spinWords(t, true)}` },
    { id: "line.spot-grind", text: `At a grind spot, gain ${t.spot.grindBlock} Block for each grind you put on the bar.` },
    { id: "line.spot-flip", text: `At a flip spot, each flip saves ${numberWord(t.spot.flipSaves)} more symbol${t.spot.flipSaves === 1 ? "" : "s"} from decay.` },
    { id: "line.spot-hands", text: `At a Hands spot, each Grip you hold takes ${t.spot.handsOff} off the closing-in hit.` },
    { id: "line.ultimate-bonus", text: `At a spot with the Ultimate bonus, the second trick of a kind you play in a turn puts ${numberWord(t.spot.ultimateExtra)} more symbol of that kind on the bar.` },
    { id: "line.marks", text: "Grabbed: you cannot ride while the grabber stands, and you land on him. Roped: you cannot play grinds next turn. Whistled: you cannot ride next turn. Sand takes from your next landing. Marked: your next landing is a fifth smaller." },
    { id: "line.hidden", text: "Every foe's next move shows before you end your turn. The Forewarned hide theirs while your line rides. Land to see them." },
    { id: "line.velvet", text: `Velvet's health stops at ${t.velvetFloor}. A landing that takes her down carries nothing past her. Hit her again, and the Receiver comes out at full health.` },
    { id: "line.first-turn", text: "No rule stops a first-turn win, a boss's included." },
    { id: "line.no-countdown", text: "Nothing counts down: no mark lasts a set number of turns, and no rule waits for a turn's number." },
    { id: "line.end-of-fight", text: "A line still open when the fight is won is gone. A fight pays the same however long it ran." },
  ];
}

/** The line's rules at its default tuning (`rules`). */
export function lineRules(): readonly MechRule[] {
  return rulesAt(LINE_TUNING);
}
