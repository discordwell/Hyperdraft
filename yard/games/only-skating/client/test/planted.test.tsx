// What the page says before is what then comes (truth/says.ts), in states that a fight dealt by chance hardly comes to (truth.test.tsx): first every
// fight in the few states that matter most, then those in which the page once said a thing and another came. A bug of that kind gets a row here.

import { describe, expect, it } from "vitest";
import type { EncSim, EnemyState, GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions } from "../../../../packages/core/src/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { FIGHT_KEYS, STARTER } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { lineTuning } from "../../mechanics/line/tuning.ts";
import type { BlessingId, Kind, LineState } from "../../mechanics/types.ts";
import type { FightOpts } from "../../test/helpers/fight.ts";
import { edit, endTurn, holding, inHand, lineIn, plantHand, play } from "../../test/helpers/fight.ts";
import { lineFor, spotFight, tricksFor, unhurt } from "../../test/helpers/spots.ts";
import { cardHolds, cardSays, endsHold, lookAt } from "./truth/says.ts";

type Tricks = readonly (readonly [points: number, kind: Kind])[];
type Plant = {
  readonly at: string;
  /** The board it is played on, by its tuning. */
  readonly deal?: string;
  readonly opts?: Omit<FightOpts, "debt">;
  /** Gifts not paid, or paid. */
  readonly owes?: readonly BlessingId[];
  readonly paid?: readonly BlessingId[];
  /** A Style in play, cards played one after another, and cards in her hand. */
  readonly style?: CardKey;
  readonly plays?: readonly CardKey[];
  readonly hand?: readonly CardKey[];
  /** The line: tricks, or one plain card's points. */
  readonly line?: Tricks;
  readonly plain?: number;
  /** What each of them has instead, by name; null for one who is not there. */
  readonly foes?: (name: string, i: number) => Partial<EnemyState> | null;
  readonly then?: (es: EncSim, line: LineState) => void;
  /** This end of her turn, by the start of its key: what is asked is asked again after it. */
  readonly ends?: string;
};

const ENCORE = "deal-encore", ALL: Tricks = [[60, "spin"], [60, "grind"], [60, "flip"]], WON: Tricks = [[900, "spin"]];
const late = (es: EncSim): void => void (es.enc.turn = lineTuning(game).closing.enough + 1);
const hp = (n: number): Partial<EnemyState> => ({ hp: n, maxHp: Math.max(n, 30) });
/** With health to spare, and nothing they do themselves. */
const still = (_: string, i: number): Partial<EnemyState> => ({ hp: 200 + i, maxHp: 200 + i, intent: null });
const ready = (): Partial<EnemyState> => ({ justIn: false });

function planted(p: Plant): GameState {
  const { style, plays = [], hand = [] } = p, owes = p.owes ?? p.paid;
  const more = [...plays, ...hand], deck = [...STARTER, ...more, ...(style === undefined ? [] : [style])];
  let s = spotFight(p.at, { ...p.opts, ...(owes === undefined ? {} : { debt: holding(owes, p.owes === undefined ? 0 : owes.length) }) }, deck);
  if (p.opts?.hp === undefined) s = unhurt(s);
  if (p.deal !== undefined) s = { ...s, run: { ...s.run, tuning: p.deal } };
  if (style !== undefined) s = edit(game, s, ({ run, enc: { piles } }) => {
    const { uid } = Object.values(run.deck).findLast((c) => (c.card as string) === style)!;
    piles.hand = piles.hand.filter((h) => h.uid !== uid);
    for (const k of ["unseen", "window"] as const) piles[k] = piles[k].filter((u) => u !== uid);
    piles.habits.push(uid);
  });
  if (more.length > 0) s = plays.reduce((x, k) => play(game, x, inHand(game, x, k)[0]!).state, plantHand(game, s, more, 20));
  if (p.plain !== undefined) s = lineFor(s, p.plain);
  if (p.line !== undefined) s = tricksFor(s, p.line);
  return edit(game, s, (es) => {
    const { enc } = es, set = p.foes ?? ready;
    enc.enemies = enc.enemies.flatMap((e, i) => { const now = set(e.enemy as string, i); return now === null ? [] : [Object.assign(e, now)]; });
    p.then?.(es, lineIn(game, es.state));
  });
}

/** What the page says of this state that is not so: of every end of the turn, and of every card she can play. */
function untrue(s: GameState, held = true): readonly string[] {
  const g = gameForRun(game, s.run), found: string[] = [], look = lookAt(g, s, (of, says) => void found.push(`${of}: ${says}`));
  if (look === null) throw new Error("no turn of hers");
  endsHold(look);
  for (const l of legalActions(g, s)) if (l.action.t === "play") if (held) cardHolds(look, l.key, () => 0); else cardSays(look, l.action.card as number);
  return found;
}

const only = (...names: readonly string[]) => (name: string): Partial<EnemyState> | null => (names.includes(name) ? {} : null);
const pieces = (n: number) => (es: EncSim, line: LineState): void => void (line.spot.trick!.n = n, es.enc.player.block = 500);
/** On Guard with two Grip: its Block comes before a landing. */
const GUARD: readonly BlessingId[] = ["foresight", "callus", "edge", "frenzy"];
const grip = (n: number) => (_: EncSim, line: LineState): void => void (line.grip = n);

const PLANTED: Readonly<Record<string, Plant>> = {
  // Where he stands, and whether he is there at all.
  "a Bailiff leaves with his debt": { at: "a1-first-boots", owes: ["upTheSleeve"], line: [[2, "grind"], [2, "hands"], [2, "flip"]] },
  "and does not get up again": { at: "a1-first-boots", deal: ENCORE, owes: ["upTheSleeve"], line: [[2, "grind"], [2, "hands"], [2, "flip"]], foes: (n) => (n.startsWith("bailiff") ? { hp: 1 } : {}) },
  "or leaves with one the place sends off": { at: "a2-debt", owes: ["upTheSleeve"], line: [[2, "spin"]], then: (_, line) => void (Object.assign(line.spot.trick!, { n: 2, on: [0] }), (line.tricksThisTurn = 1)) },
  "or goes home with whoever it is about": { at: "a1-under-last", owes: ["upTheSleeve"], line: WON, foes: (n) => (n === "old_no" || n.startsWith("bailiff") ? { hp: 5 } : null), then: ({ enc }) => void enc.enemies.reverse() },
  "or has not come yet, and is paid all the same": { at: "a1-first-boots", owes: ["edge", "regrowth"], line: [..."1234"].flatMap(() => [[2, "spin"], [2, "grind"]] as const) },
  "whoever comes in his place finds the line gone": { at: "a3-early", owes: ["upTheSleeve"], line: [[2, "spin"], [2, "hands"], [2, "flip"]], then: ({ enc, run }) => void ((enc.enemies = enc.enemies.slice(-1)), (run.act = 1)) },
  "and there where the place sent the last of them home": { at: "a3-early", owes: ["upTheSleeve"], line: [[2, "spin"], [2, "spin"]], then: ({ enc }) => void (enc.enemies = [Object.assign(enc.enemies[0]!, { hp: 1, block: 0 }), enc.enemies.at(-1)!]) },
  "the Mosh Pit Pass takes of them what they close in for": { at: "a1-first-boots", opts: { parts: ["pit_pass"] }, line: [[2, "spin"]], foes: still, then: late },
  "a tram goes through them after the landing": { at: "a1-again", line: [[2, "spin"]], foes: still, then: ({ enc }) => void (enc.turn = 2) },
  "Gravel Rash hits the weakest for her Block": { at: "a1-first-boots", opts: { parts: ["patchwork_deck"] }, style: "gravel_rash", line: [[1, "spin"], [1, "grind"], [1, "flip"]], foes: still },
  "and fells the last of them, so nothing is landed": { at: "a1-first-boots", owes: GUARD, style: "gravel_rash", line: [[4, "spin"], [4, "grind"], [4, "flip"], [4, "hands"]], foes: (_, i) => (i === 0 ? { hp: 1 } : null), then: (es, line) => void ((es.enc.waves = []), (line.grip = 2)) },
  "and fells him, so the next one has the landing": { at: "a1-first-boots", owes: GUARD, style: "gravel_rash", line: [[4, "spin"]], foes: (_, i) => hp(i === 0 ? 1 : 500), then: grip(2) },
  "a sign that falls first is up again": { at: "a1-under-last", deal: ENCORE, line: WON, foes: () => ({ hp: 5 }) },
  "and one that stays down leaves him less": { at: "a1-under-last", deal: ENCORE, line: WON, then: ({ enc }, line) => { for (const e of enc.enemies) if ((e.enemy as string) !== "old_no") line.gotUp.push(e.uid); } },
  "whoever has just come sits out though he gets up": { at: "a1-first-boots", deal: ENCORE, line: WON, foes: () => ({ hp: 5, justIn: true }) },
  "a Wright who gets up runs after the barrow": { at: "a1-first-shrine", deal: ENCORE, line: WON, foes: () => ({ hp: 5 }) },
  "a sign that gets up needs no new one": { at: "a1-under-last", deal: ENCORE, line: [[9, "hands"]], foes: (n) => ({ hp: n === "old_no" ? 900 : 5 }), then: (_, line) => void (line.printed.hands = 3) },
  "three acts keep the next ones away, and a Bailiff stands": { at: "a3-first-play", owes: ["upTheSleeve"], line: ALL, foes: (n) => ({ hp: n.startsWith("bailiff") ? 5000 : 5 }) },
  "Dominoes fells nobody who only then comes in": { at: "a3-first-play", plays: ["dominoes", "kickflip"], foes: (_, i) => (i === 0 ? { hp: 1 } : null) },
  "the Sergeant's men go home": { at: "a1-sacks", opts: { parts: ["hat_on_the_ground", "strongbox"] }, line: [[40, "spin"]], foes: (n) => hp(n === "sergeant" ? 5 : 4000) },
  "and none does where all three fall": { at: "a1-sacks", plain: 900 },
  "the tram wins the fight, and the landing is paid": { at: "a1-again", opts: { parts: ["hat_on_the_ground", "strongbox"] }, line: [[1, "spin"]], foes: () => ({ hp: 20 }), then: ({ enc }) => void (enc.turn = 2) },
  "a bell fells whom the landing leaves": { at: "a1-bells", line: [[12, "flip"]] },
  "and nothing that hangs over her falls": { at: "a1-bells", line: [[1, "spin"], [1, "grind"], [2, "hands"]], foes: (_, i) => ({ hp: i === 2 ? 12 : 1 }), then: ({ enc }, line) => void ((enc.waves = []), (line.held = 2)) },
  "won unseen as the last one leaves with his debt": { at: "a1-poster", owes: ["afterglow"], line: [..."1234"].map(() => [9, "flip"] as const), foes: (n) => hp(n.startsWith("bailiff") ? 9000 : 1) },
  "one left, and it is over with nothing in the line": { at: "a3-lost", foes: (_, i) => (i === 0 ? {} : null) },
  "the last Crawler falls before the pots do": { at: "a2-pots", plain: 400, foes: (_, i) => (i < 2 ? {} : null) },
  "a debt's Bailiff falls in no hole": { at: "a2-first-swarm", owes: ["regrowth"], plain: 5 },
  "the ditch takes no Bailiff": { at: "a3-ditch", owes: ["regrowth"], plain: 900, foes: (n) => (n.startsWith("bailiff") ? { intent: null } : null) },
  // Velvet, Lord Alabaster, Suet, the Pay Wagon.
  "what is in her comes out on a landing that deals something": { at: "a4-park", line: [[4, "spin"]], foes: (n) => (n === "velvet" ? { hp: 1 } : {}) },
  "and on no other": { at: "a4-park", line: [[0, "spin"]], foes: (n) => (n === "velvet" ? { hp: 1 } : {}) },
  "and where what is left of one on another reaches her": { at: "a4-park", line: WON, foes: (n) => (n === "velvet" ? { hp: 1 } : {}) },
  "and alone, in Block for each debt that landing has not paid": { at: "a4-park", owes: ["upTheSleeve", "edge", "regrowth"], line: [[4, "spin"], [4, "grind"], [4, "flip"], [4, "hands"]], foes: (n) => (n === "velvet" ? { hp: 1 } : {}) },
  "the marks on his floor once his Attendants fell after him": { at: "a3-boss", line: WON, foes: () => ({ hp: 5 }), then: (es, line) => (pieces(9)(es, line), void es.enc.enemies.sort((a, b) => Number(b.enemy === "lord") - Number(a.enemy === "lord"))) },
  "and where one of them gets up": { at: "a3-boss", deal: ENCORE, line: WON, foes: () => ({ hp: 5 }), then: pieces(9) },
  "he goes down, or he stands at so much": { at: "a3-boss", plain: 330, foes: (n) => (n === "lord" ? { hp: 400 } : null), then: pieces(4) },
  "he is up on his next floor in the same turn": { at: "a3-boss", opts: { parts: ["double_set"] }, hand: ["kickflip"], plain: 99_999, foes: only("lord"), then: pieces(9), ends: "land:" },
  "he hits her before he stands, for all he has brought loose": { at: "a3-collection", opts: { parts: ["double_set"] }, plays: ["kickflip"], foes: () => ({ hp: 1 }), then: ({ enc }) => void ((enc.turn = 2), (enc.player.block = 0)), ends: "land:" },
  "men left on the wagon tear a plate off": { at: "a1-boss", plain: 20, then: ({ enc }) => void (enc.player.block = 20) },
  "a pot tells the line's points and its own heat": { at: "a2-boss", plain: 369, then: ({ enc }) => void (enc.player.block = 200) },
  // What it takes off her, or gives.
  "a closing-in hit goes on the line under Hangtime": { at: "a1-first-boots", style: "hangtime", line: [[2, "spin"]], then: late },
  "nobody closes in for one just come": { at: "a1-first-boots", line: [[40, "spin"]], foes: (_, i) => (i > 1 ? null : i === 0 ? { hp: 5 } : { ...hp(5000), justIn: true }), then: late },
  "the Whistle takes his turn whose trick comes again": { at: "a3-early", opts: { parts: ["provosts_whistle"] }, plays: ["tail_grab", "ghost_ride"], then: (_, line) => void (line.ridden = 1) },
  "Decay goes by what a loss puts on the bar": { at: "a1-first-boots", style: "seeing_stars", line: [[4, "spin"], [4, "grind"]] },
  "a grind that comes for Block counts": { at: "a1-first-boots", owes: GUARD, style: "everything_is_a_ledge", line: [[4, "grind"], [4, "grind"], [4, "grind"]], foes: () => hp(500), then: grip(2) },
  "and in what a ride does at the place": { at: "a2-first-scouts", owes: ["foresight", "callus"], style: "everything_is_a_ledge", line: [[40, "grind"], [40, "grind"], [40, "spin"]], foes: () => hp(5000), then: grip(2) },
  "No Pads makes points of it": { at: "a1-first-boots", owes: GUARD, style: "no_pads", line: [[4, "grind"], [4, "spin"]], foes: () => hp(500), then: grip(2) },
  "but not before a landing her turn goes on after": { at: "a1-first-boots", opts: { parts: ["double_set"] }, owes: GUARD, style: "no_pads", line: [[4, "grind"], [4, "spin"]], foes: () => hp(500), then: grip(2) },
  "they take coin the golden hand has just given": { at: "a3-lost", opts: { gold: 0 }, line: [..."12345"].map(() => [90, "spin"] as const), foes: () => ({ hp: 1 }) },
  "and not what it gives after them": { at: "a3-private", opts: { gold: 30 }, line: [..."12345"].map(() => [90, "hands"] as const), foes: () => ({ hp: 1 }) },
  "no coin she hasn't got": { at: "a3-private", opts: { gold: 24 }, line: [[900, "hands"]], foes: () => ({ hp: 1 }) },
  "the other one pays and goes, and the next one steps in": { at: "a3-bids", plain: 100, foes: () => hp(90), then: ({ enc }) => void (enc.player.block = 60) },
  "his collar grabs what Block her hits leave": { at: "a3-bids", plain: 9000, then: ({ enc }) => void (enc.player.block = 60) },
  "two collars, and the Block she gets between them": { at: "a3-bids", opts: { parts: ["knee_pads"] } },
  "From the Top, which the worms have eaten": { at: "a1-first-boots", opts: { parts: ["can_of_worms"] }, plays: ["from_the_top"] },
  "his kind costs nothing where he falls by it": { at: "a2-debt", line: [[500, "spin"]], foes: () => ({ intent: null }), then: (_, line) => void (Object.assign(line.spot.trick!, { on: [0] }), (line.tricksThisTurn = 1)) },
  "he bites for a tenth of the drag": { at: "a2-first-scouts", plain: 100, then: grip(1) },
  "and where the drag fells him": { at: "a2-first-scouts", plain: 2000, then: (es, line) => void ((line.grip = 1), (es.enc.player.block = 80)) },
  "landing with Grip left has its price though the way out is shut": { at: "a3-rewrite", plain: 260, then: grip(5), ends: "land:" },
  "a ride mends her": { at: "a1-first-boots", opts: { hp: 30 }, plays: ["salad_grind", "ghost_ride"] },
  "her own trick spends Grip in their turn, and a Bailiff takes the rest": { at: "a1-first-boots", owes: ["upTheSleeve"], plays: ["kick_out", "yank"], then: (es, line) => void ((line.grip = 2), es.enc.enemies.unshift(es.enc.enemies.pop()!)) },
  "a debt is paid as they hit her": { at: "a1-first-boots", owes: ["callus", "afterglow"], plays: ["kick_out", "hang_on", "kickflip", "kickflip", "kickflip", "kickflip"], foes: () => ({ ...hp(900), justIn: false }) },
  "Chicken costs Grip once, whatever goes round again": { at: "a1-first-boots", plays: ["chicken", "lap_of_honour"], then: grip(5) },
  "and holds nobody off late": { at: "a1-first-boots", plays: ["chicken"], then: (es, line) => (late(es), void (line.grip = 5)) },
  "Crumple Zone keeps one ride's hits off": { at: "a1-first-boots", plays: ["kickflip", "slow_grind", "let_it_ride", "crumple_zone"], ends: "ride" },
  // What a place or a card of hers does by the way.
  "a move that is hidden promises nothing": { at: "a3-blind", line: [[4, "spin"]], foes: only("seer"), then: ({ enc }, line) => void ((enc.turn = 3), Object.assign(line, { closing: 1, ridden: 1 })) },
  "a trick goes on the wall": { at: "a3-hook", line: [[40, "spin"]], foes: (_, i) => (i === 0 ? { hp: 5 } : null) },
  "if it is still there to be hung": { at: "a3-hook", line: [[40, "spin"]], foes: (_, i) => (i === 0 ? { hp: 5 } : null), then: ({ enc: { piles } }, line) => {
    const uid = line.cards[0]!.uid as (typeof piles.exhausted)[number];
    piles.hand = piles.hand.filter((h) => h.uid !== uid);
    for (const k of ["unseen", "window", "discard"] as const) piles[k] = piles[k].filter((u) => u !== uid);
    piles.exhausted.push(uid);
  } },
  "a ride does nothing to those who have fallen by then": { at: "a1-first-boots", style: "noise_complaint", line: [[40, "spin"]], foes: () => ({ hp: 20, maxHp: 30 }) },
  "and does it where her Style fells the other one first": { at: "a3-lost", owes: ["foresight"], style: "gravel_rash", line: [[4, "spin"]], foes: (_, i) => (i > 1 ? null : i === 0 ? { hp: 1 } : {}), then: grip(2) },
  "they pay for the hit that comes, less her new Grip": { at: "a2-hunt", opts: { parts: ["pit_pass"] }, plays: ["death_grip"], foes: () => ({ ...hp(400), justIn: false, intent: null }), then: (_, line) => void Object.assign(line, { grip: 2, closing: 2 }) },
  "a ride that is a step here, and lands in their turn": { at: "a2-bowl", plays: ["kick_out"] },
  "a price goes by the multiplier, a part's share in it": { at: "a2-gap", opts: { parts: ["two_tone_deck"] }, line: [[10, "grind"], [10, "flip"], [10, "flip"]] },
  "Ghost Ride does all of the trick before it as she rides": { at: "a1-first-boots", plays: ["overrotate", "ghost_ride"], foes: still, then: (_, line) => void (line.closing = 4) },
  "and its Block is up before they close in": { at: "a1-first-boots", plays: ["smith", "ghost_ride"], foes: still, then: (_, line) => void (line.closing = 4) },
  "Come At Me comes again as she rides": { at: "a2-trench", plays: ["come_at_me", "ghost_ride"] },
  "Grip Tape Halo counts one more on a ride and for a card": { at: "a1-first-boots", opts: { parts: ["grip_tape_halo"] }, hand: ["carve"], line: [[4, "grind"], [4, "grind"], [4, "grind"], [4, "spin"], [4, "spin"]] },
  "a line that lies in the draw pile already": { at: "a1-first-boots", plays: ["kickflip", "nine_hundred", "from_the_top"], then: ({ enc: { piles } }) => void piles.unseen.push(...piles.discard.splice(0)) },
  "Stunt Double does High Five again for whoever comes up": { at: "a2-first-swarm", plays: ["stunt_double", "kickflip", "salad_grind", "smith", "high_five"], foes: () => ({ hp: 1 }) },
  "a plain card's points in what stays of a landing": { at: "a1-first-boots", plays: ["five_o", "lean_on_it", "run_it_back"], foes: () => hp(900), ends: "land:" },
  // What a card in her hand says it comes to, or costs her.
  "No Brakes counts a card up, but for its coin": { at: "a1-first-boots", opts: { parts: ["no_brakes"] }, plays: ["kickflip", "lunch_money", "three_sixty"], hand: ["kickflip", "lunch_money", "laser_flip", "three_sixty"], foes: () => hp(900) },
  "and its Block, but for the health it gives": { at: "a1-first-boots", opts: { parts: ["no_brakes"] }, plays: ["fifty_fifty", "smith"], hand: ["fifty_fifty", "salad_grind", "smith"], foes: () => hp(900) },
  "a price tag, and Block that does not stop it": { at: "a3-review", hand: ["kickflip", "fifty_fifty", "tail_grab", "three_sixty"], then: ({ enc }) => void (enc.player.block = 50) },
  "a price tag already paid for one kind": { at: "a3-review", plays: ["kickflip", "fifty_fifty"], hand: ["kickflip", "fifty_fifty", "tail_grab", "three_sixty"] },
  "past the dial the third trick scores nothing": { at: "a3-masks", hand: ["kickflip"], line: [[9, "spin"]], then: (_, line) => void (Object.assign(line.cards[0]!, { nth: 4 }), (line.tricksThisTurn = 2)) },
  "a trick he has seen scores nothing": { at: "a1-first-boots", plays: ["boardslide"], hand: ["darkslide"], then: (_, line) => void (line.heckled = true) },
  "Caveman counts its own Block": { at: "a1-first-boots", hand: ["caveman"], then: ({ enc }) => void (enc.player.block = 3) },
  "Dead Weight leaves out what No Grinds takes": { at: "a1-under-last", hand: ["dead_weight"], foes: only("old_no", "no_grind"), then: ({ enc }) => void (enc.player.block = 6) },
  "Full Send a second time": { at: "a1-first-boots", plays: ["full_send"], hand: ["full_send"], then: ({ enc }) => void (enc.player.energy = 5) },
  "Full Send at the Flat Bar's price": { at: "a1-first-boots", opts: { parts: ["flat_bar"] }, hand: ["full_send"] },
  "Blindside after what Quick Feet draws": { at: "a1-first-boots", style: "quick_feet", hand: ["blindside"], then: (_, line) => void (line.tricksThisTurn = 2) },
  "Duck! with all that hangs over her": { at: "a1-first-boots", opts: { hp: 20 }, hand: ["duck"], line: [..."1234"].map(() => [2, "hands"] as const), then: ({ enc }, line) => void ((enc.player.block = 0), Object.assign(line, { held: 14, closing: 3 })) },
  "Duck! where she can't ride": { at: "a1-first-boots", hand: ["duck"], line: [[2, "spin"]], then: ({ enc }, line) => void ((enc.player.block = 0), Object.assign(line, { closing: 1, whistled: true })) },
  "Come At Me levels the two kinds they hit by": { at: "a2-fees", hand: ["come_at_me"], line: [[3, "spin"], [3, "spin"], [3, "flip"]] },
  "Any Second Now behind the Velvet Rope": { at: "a1-first-boots", opts: { parts: ["velvet_rope"] }, plays: ["ollie_180"], hand: ["any_second_now"] },
  "the Medal has the words another way": { at: "a1-first-boots", opts: { parts: ["best_trick_medal"] }, plays: ["five_forty"], hand: ["bluntslide"], then: (_, line) => void (line.cards[0]!.points = 40) },
  "the first card free, and the others with the Razor Tail": { at: "a1-first-boots", opts: { parts: ["razor_tail"] }, paid: ["upTheSleeve"], hand: ["kickflip", "kickflip", "five_forty"] },
};

it.each(Object.keys(PLANTED))("is what comes: %s", (name) => {
  const p = PLANTED[name]!, s = planted(p);
  expect(untrue(s, p.hand !== undefined)).toEqual([]);
  if (p.ends !== undefined) expect(untrue(endTurn(gameForRun(game, s.run), s, legalActions(game, s).map((l) => l.key as string).find((k) => k.startsWith(`endTurn:${p.ends!}`))!.slice("endTurn:".length)).state)).toEqual([]);
});

// 2026-12-31: every second move of the last boss goes past her Block if she rides, and none does if she lands.
it("is what comes in each turn of a round with the last boss out", { timeout: 60_000 }, () => {
  const found: string[] = [];
  let s = endTurn(game, planted({ at: "a4-park", owes: ["upTheSleeve", "edge"], hand: ["duck", "come_at_me"], line: [[4, "spin"]], foes: (n) => (n === "velvet" ? { hp: 1 } : {}) }), "land:1").state;
  for (let turn = 1; turn <= 4; turn++) {
    const up = tricksFor(edit(game, plantHand(game, unhurt(s), ["duck", "come_at_me"]), (es) => void (es.enc.player.block = 60)), [[2, "spin"], [2, "grind"]]);
    found.push(...untrue(up, false).map((x) => `turn ${turn}: ${x}`));
    s = endTurn(game, up, "ride").state;
  }
  expect(found).toEqual([]);
});

describe("is what comes in every fight", () => {
  const HAND = ["duck", "come_at_me"] as const, UP: Tricks = [[2, "spin"], [2, "flip"]];
  const first = (key: string, tricks: Tricks = []): GameState => tricksFor(plantHand(game, unhurt(spotFight(key, { gold: 0 }, [...STARTER, ...HAND])), HAND), tricks);
  const rode = (key: string): GameState | null => { const s = endTurn(game, first(key, UP), "ride").state; return s.screen.screen === "encounter" ? edit(game, plantHand(game, s, HAND), (es) => void (es.enc.player.block = 0)) : null; };
  const STATES: Readonly<Record<string, (key: string) => GameState | null>> = {
    // Regressions (2026-12-24): of those who hide their move Duck! and Come At Me said "4 now" and 74 came; "no Gallery Attendants arrive".
    "after a ride with tricks up, and much hanging over her": (key) => { const s = rode(key); return s === null ? null : edit(game, s, (es) => void (lineIn(game, es.state).held = 14)); },
    // Regression (2026-12-24): LAND said "you lose 3 health" in a turn Bail Money had caught her in, and nothing went.
    "once Bail Money has caught her": (key) => edit(game, first(key, [[90, "spin"], [90, "grind"], [90, "hands"], [90, "flip"]]), (es) => (ready_(es), void (lineIn(game, es.state).bailed = true))),
    "so late that they have had enough": (key) => edit(game, first(key, UP), (es) => (ready_(es), late(es))),
    "with a line that clears the room": (key) => edit(game, first(key, [[9000, "spin"]]), (es) => es.enc.enemies.forEach((e) => void (e.hp = 1))),
  };
  const ready_ = (es: EncSim): void => es.enc.enemies.forEach((e) => void (e.justIn = false));
  it.each(Object.keys(STATES))("%s", { timeout: 60_000 }, (name) => {
    const found = FIGHT_KEYS.flatMap((key) => { const s = STATES[name]!(key); return s === null ? [] : untrue(s, false).map((x) => `${key}: ${x}`); });
    expect(found.slice(0, 12)).toEqual([]);
  });
});
