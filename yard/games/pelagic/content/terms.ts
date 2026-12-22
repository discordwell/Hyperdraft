// Every word the game prints, and what it means: the popout's sentence, the page's lines, and the things that make it and
// read it. The wiki, the hover text and the RULES panel all read this one list; the questions a page answers stand in
// wiki/questions.ts.
//
// - A page says what a word does in plain words: no other keyword stands in for the explanation (the owner, 2026-12-21:
//   "when you're looking at a base mechanic it should explain what it does without keywords").
// - A line of a page is one sentence that names its subject again, so it can be read alone.
// - Numbers are the tuning's, and the rules a word rests on (mechanics/fall/words.ts) say them too.
// - What makes and what reads a word is found in the lines of the cards and keepsakes and in the hunts' own data.
// - A word that both sides use for different things has two rows: the hunt's, printed with a capital ("Strike 5"), first.
//
// The pack (content/index.ts) must not import this file: it reads the pack.

import type { Game, Op } from "../../../packages/core/src/index.ts";
import { opsIn } from "../../../packages/core/src/index.ts";
import type { GameTerm, GameTerms, Ref, TermKind } from "../../../packages/wiki/src/registry.ts";
import { thingNames } from "../../../packages/wiki/src/registry.ts";
import type { RoleOf, RoleReading } from "../../../packages/wiki/src/roles.ts";
import { rolesOf } from "../../../packages/wiki/src/roles.ts";
import { cardOf, faceAt, foeOf, keepsakeOf } from "../mechanics/fall/data.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { deedSaid } from "../mechanics/fall/say.ts";
import { DEED_NAME, EAT_GONE, eatShown, numberWord, stopSaid } from "../mechanics/fall/words.ts";
import type { FightDeed, KeywordName } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { cardQuestions } from "../wiki/cards.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import { DECK_CARDS, game } from "./index.ts";
import { STATUS } from "./keys.ts";
import { MARK_SAID } from "./statuses.ts";

/** Every term's id: its page's address. A mark's is its status's. */
export const TERM = {
  // the table
  creature: "creature",
  follower: "follower",
  kin: "kin",
  hunter: "hunter",
  foe: "foe",
  body: "power-and-toughness",
  size: "size",
  floor: "floor",
  fry: "fry",
  pup: "pup",
  ghost: "ghost",
  copy: "copy",
  // what happens
  join: "join",
  sink: "sink",
  leave: "leave",
  grows: "grows",
  // food
  fall: "the-fall",
  drop: "drop",
  eat: "eat",
  gulp: "gulp",
  vent: "vent",
  // orders
  strike: "strike",
  guard: "guard",
  rise: "rise",
  act: "act",
  wait: "wait",
  block: "block",
  // how a creature stands
  fresh: "new",
  tapped: "tapped",
  quick: "quick",
  young: "young",
  guest: "guest",
  shoal: "shoal",
  through: "through",
  shell: "shell",
  // marks
  stung: STATUS.stung,
  dazzled: STATUS.dazzled,
  grown: STATUS.grown,
  // the hunt
  strikeIntent: "strike-intent",
  eatIntent: "eat-intent",
  waitIntent: "wait-intent",
  grow: "grow",
  call: "call",
  stages: "stages",
  beckon: "beckon",
  gape: "gape",
  rake: "rakes",
  threads: "threads",
  dark: "dark",
  glowing: "glowing",
  // cards
  trick: "trick",
  held: "held",
  source: "source",
  stones: "mana-stones",
  mana: "mana",
  glow: "glow",
  drift: "drift",
  heat: "heat",
  ink: "ink",
  spent: "spent-pile",
  draw: "the-draw",
  look: "look",
  handLimit: "hand-limit",
  round: "round",
  practised: "practised",
  // between fights
  catch: "catch",
  keepsake: "keepsake",
  cleaners: "the-cleaners",
  deeds: "deeds",
  fight: "fight",
  hard: "hard-fight",
  rest: "rest",
  treasure: "treasure",
  unknown: "unknown",
  kit: "kit",
} as const;

// ---- what makes and reads each word, from the data --------------------------------------------------------------------------

const makes = (term: string, more: Omit<RoleOf, "term" | "role"> = {}): RoleOf => ({ term, role: "makes", ...more });
const reads = (term: string): RoleOf => ({ term, role: "reads" });

const MARK = { on: "foes", way: "puts" } as const;
/** What a verb of the lines' language makes. */
const VERB: Readonly<Record<string, readonly RoleOf[]>> = {
  fry: [makes(TERM.fry)],
  pup: [makes(TERM.pup)],
  drop: [makes(TERM.drop), makes(TERM.fall)],
  boil: [makes(TERM.drop), makes(TERM.fall), makes(TERM.vent)],
  vent: [makes(TERM.vent), reads(TERM.fall)],
  vent_each: [makes(TERM.vent), reads(TERM.fall)],
  down: [makes(TERM.sink), makes(TERM.vent), reads(TERM.fall)],
  gulp: [makes(TERM.gulp), reads(TERM.fall)],
  gulp_hungry: [makes(TERM.gulp), reads(TERM.fall)],
  grow: [makes(TERM.grows)],
  keepgrow: [makes(TERM.grows)],
  growguards: [makes(TERM.grows)],
  eatspent: [makes(TERM.grows), reads(TERM.spent)],
  eatsources: [makes(TERM.grows), reads(TERM.source)],
  cannibal: [makes(TERM.sink), makes(TERM.grows)],
  sting: [makes(TERM.stung, MARK)],
  dazzle: [makes(TERM.dazzled, MARK)],
  strike: [makes(TERM.strike)],
  morestrike: [makes(TERM.strike)],
  sink: [makes(TERM.sink)],
  marrow: [makes(TERM.sink), reads(TERM.join)],
  lift: [makes(TERM.leave)],
  lift_many: [makes(TERM.leave)],
  escape: [makes(TERM.leave)],
  look: [makes(TERM.look)],
  mana: [makes(TERM.mana)],
  morelay: [reads(TERM.source)],
  regain: [reads(TERM.spent)],
  regain_more: [reads(TERM.spent)],
  regaintrick: [reads(TERM.spent)],
  raiseup: [makes(TERM.join), reads(TERM.spent)],
  rejoin: [makes(TERM.join)],
  rejoin_other: [makes(TERM.leave), makes(TERM.join)],
  rejoin_cheap: [makes(TERM.leave), makes(TERM.join)],
  copyjoin: [makes(TERM.copy), makes(TERM.join)],
  joinfree: [makes(TERM.join)],
  freejoin: [makes(TERM.join)],
  again_joins: [reads(TERM.join)],
  again_newest: [reads(TERM.join)],
  riseturn: [makes(TERM.rise)],
  stone: [makes(TERM.stones)],
};
/** What a line reads by waiting for it. A follower's own joining is every follower's, so it says nothing of the card. */
const WHEN: Readonly<Record<string, string>> = {
  joins: TERM.join, leaves: TERM.leave, lifted: TERM.leave, sinks: TERM.sink, eats: TERM.eat, strikes: TERM.strike, hurts: TERM.strike, kills: TERM.sink,
  grows: TERM.grows, stung: TERM.stung, dazzled: TERM.dazzled, trick: TERM.trick, lays: TERM.source, vents: TERM.vent, drops: TERM.drop, ink: TERM.ink, massstrike: TERM.strike, sourcesinks: TERM.source, survives: TERM.guard,
};
/** What a line reads by counting it, and the statics that change one word's rule. */
const NAME: Readonly<Record<string, string>> = {
  joined: TERM.join, lastjoined: TERM.join, timesjoined: TERM.join, sunk: TERM.sink, mysunk: TERM.sink, allsunk: TERM.sink, sunkany: TERM.sink, lifted: TERM.leave, tricks: TERM.trick, food: TERM.fall, mydropped: TERM.drop,
  dropcount: TERM.drop, vented: TERM.vent, burned: TERM.vent, eaten: TERM.eat, sources: TERM.source, heat: TERM.heat, inks: TERM.ink, inkcards: TERM.ink, unspent: TERM.mana, gr: TERM.grows,
  shoal_each: TERM.shoal, gulp_more: TERM.gulp, gulp_any: TERM.gulp, vent_more: TERM.vent, kettle: TERM.vent, eat: TERM.eat, young_less: TERM.young, twice_join: TERM.join, twice_sink: TERM.sink, fullfood: TERM.sink, keeps: TERM.grows,
  first_thrice: TERM.join, third_pup: TERM.fry, blot: TERM.ink, ink_source_all: TERM.ink, lays: TERM.source, firsttrick_free: TERM.trick, trick_less: TERM.trick, fromspent: TERM.spent, mass_clear: TERM.block, kin_small: TERM.block,
};
const KEYWORD: Readonly<Record<KeywordName, string>> = { shoal: TERM.shoal, through: TERM.through, quick: TERM.quick, rise: TERM.rise, guest: TERM.guest, gulp: TERM.gulp, young: TERM.young };

/** The words one line makes and reads. */
function lineRoles(line: string): RoleOf[] {
  const [, when = "", whom = ""] = /^(?:(?:keep:|spent|anywhere) )?(\w+)(?: (other|yours|any|kin|fry|host))?/.exec(line) ?? [];
  const heard = when === "joins" && whom === "" ? undefined : WHEN[when];
  return [
    ...(heard === undefined ? [] : [reads(heard)]),
    ...(when === "act" ? [makes(TERM.act)] : []),
    ...(line.startsWith("keep: ") ? [makes(TERM.held)] : []),
    ...(/\ball_gulp\b/.test(line) ? [makes(TERM.gulp)] : []),
    ...[...line.matchAll(/(\w+)\(/g)].flatMap(([, verb]) => VERB[verb!] ?? []),
    ...[...line.slice(line.indexOf(when) + when.length).matchAll(/\b[a-z_]+\b(?!\()/g)].flatMap(([name]) => (NAME[name] === undefined ? [] : [reads(NAME[name])])),
  ];
}

const HIT: Readonly<Record<string, string>> = { through: TERM.through, beckon: TERM.beckon, gape: TERM.gape };
const FOE_WORD: Readonly<Record<string, string>> = { eat: TERM.eatIntent, grow: TERM.grow, wait: TERM.waitIntent, rake: TERM.rake };
function foeRoles(op: Op): RoleOf[] {
  if (op.op === "attack") {
    const flags: readonly string[] = op.flags ?? [];
    return [makes(TERM.strikeIntent), ...flags.flatMap((f) => (HIT[f] === undefined ? [] : [makes(HIT[f])])), ...(flags.includes("sting") ? [makes(TERM.stung, { on: "you", way: "puts" })] : [])];
  }
  if (op.op !== "mech" || op.id !== FALL || FOE_WORD[op.ev] === undefined) return [];
  return [makes(FOE_WORD[op.ev]!), ...(op.ev === "eat" || op.ev === "grow" ? [makes(TERM.grown, { on: "foes", way: "adds", own: true })] : [])];
}

/** The fall's reading of its own data: what each card, keepsake and foe makes and reads. */
export const reading: RoleReading = {
  card(def, tier, g) {
    const fc = cardOf(g, def.id);
    if (fc === null) return [];
    const face = faceAt(fc, tier);
    return [...(fc.kind === "source" ? [makes(TERM.source), makes(TERM.mana)] : []), ...face.keywords.map((k) => makes(KEYWORD[k.kw])), ...face.rule.flatMap(lineRoles)];
  },
  trophy: (def, g) => keepsakeOf(g, def.id)?.rule.flatMap(lineRoles) ?? [],
  foe(def, g) {
    const f = foeOf(g, def.id);
    if (f === null) return [];
    return [
      ...(f.dark === true ? [makes(TERM.dark)] : []),
      ...(f.threads === undefined ? [] : [makes(TERM.threads), makes(TERM.stung, { on: "you", way: "puts" })]),
      ...(f.shell === undefined ? [] : [makes(TERM.shell)]),
      ...def.pattern.actions.flatMap((a) => opsIn(a.effect).flatMap(foeRoles)),
    ];
  },
};

// ---- the words ---------------------------------------------------------------------------------------------------------------

/** Whether a card of the pack prints a keyword: a word no card has yet has no page. */
const printed = (g: Game, kw: KeywordName): boolean =>
  Object.keys(g.content.cards).some((id) => cardOf(g, id)?.faces.some((f) => f.keywords.some((k) => k.kw === kw)) === true);

/** The game's words, from its own data and tuning. */
export function termsOf(g: Game): GameTerms {
  const t = fallTuning(g);
  const roles = rolesOf(g, reading);
  // Who comes to the whale, and kin that turn up as cards, are met late and never on offer: no word's page names them.
  const shown = (refs: readonly Ref[]): Ref[] => refs.filter((r) => r.kind !== "card" || g.content.cards[r.id as keyof typeof g.content.cards]?.rarity !== "special");
  /** `rules`: the ids of the rules it rests on, the one that says it first. */
  const row = (id: string, name: string, kind: TermKind, forms: readonly string[], short: string, page: readonly string[], rules: string): GameTerm => ({
    id,
    name,
    kind,
    forms,
    short,
    page,
    rules: rules.split(" ").filter((r) => r !== "").map((r) => `${FALL}.${r}`),
    makes: shown(roles.makes(id)),
    reads: shown(roles.reads(id)),
  });
  const places = numberWord(t.floor);
  const most = numberWord(t.deathMost);
  const stop = stopSaid(g);
  const terms: GameTerm[] = [
    // ---- the table
    row(TERM.creature, "Creature", "term", ["creatures?"], "Anything with power and toughness: your followers and the hunt's kin.", ["A creature is a follower of yours or a kin of the hunter's.", "The hunter is no creature: it has health, and no power or toughness."], "creature body"),
    row(TERM.follower, "Follower", "term", ["followers?"], "A creature on your side. It stays on your floor until it sinks or goes back to your hand.", ["A follower stays on your floor from turn to turn.", "A follower does one thing a round: strike, guard, eat, rise or wait."], "creature orders"),
    row(TERM.kin, "Kin", "term", ["kin", "Kin"], "The hunter's creatures. Each shows over it what it will do in the hunt's turn, and one that is not tapped may block a striker.", [
      "Kin arrive as your turn starts, and each shows at once what it will do.",
      "Kin act after the hunter, from left to right.",
      "Kin are gone when the hunter falls.",
    ], "creature block hunt-turn arrive win"),
    row(TERM.hunter, "Hunter", "term", ["hunters?"], "Whom you fight. When its health is gone, you have won.", ["The hunter has health and no toughness, and its wounds stay from turn to turn.", "The hunter neither blocks nor is blocked.", "The hunter's plate shows the turn from which it strikes hardest."], "win guard-back stages"),
    row(TERM.foe, "Foe", "term", ["foes?"], "The hunter or any of its kin.", ["A foe is the hunter or a kin of its.", "A card that names a foe can be let go on either."], "creature"),
    row(TERM.body, "Power and toughness", "term", ["power and toughness", "power", "toughness"], "A creature's two numbers, written 2/3: the damage it deals, then the damage that sinks it.", [
      "Power is the damage a creature deals when it strikes, blocks or guards.",
      "Toughness is how much damage sinks a creature.",
      "The toughness on a creature's plate has this round's damage taken off.",
      "Damage to a creature's toughness wears off as your next turn starts.",
    ], "body wears"),
    row(TERM.size, "Biggest and smallest", "term", ["biggest", "smallest"], "By power and toughness added together. Of two the same, the biggest joined first and the smallest joined last.", ["The biggest creature is the one with the most power and toughness together.", "The smallest of two the same is the one that joined last."], "size"),
    row(TERM.floor, "Floor", "term", ["floor"], `Where your followers stand. It has ${places} places.`, [
      `Your floor has ${places} places.`,
      "A follower can join a full floor: it does what it does as it joins, and then a fry sinks to make room.",
      "On a full floor without a fry your smallest follower sinks, even if it has just joined.",
    ], "floor full-floor"),
    row(TERM.fry, "Fry", "term", ["fry"], "A 1/1 follower with no words and no card.", ["A fry is a 1/1 with no words.", "A fry has no card, so off the floor it is gone."], "fry full-floor"),
    row(TERM.pup, "Pup", "term", ["pups?"], "A plain follower of the size the card says, with no words and no card.", ["A pup is as big as the card that made it says.", "A pup has no card, so off the floor it is gone."], "fry"),
    row(TERM.ghost, "Ghost", "term", ["ghosts?"], `A 0/${t.ink.ghost} follower made of ink. It eats nothing and leaves no food.`, ["A ghost guards like any follower.", "A ghost eats nothing, and leaves no food when it sinks."], "ink-drift"),
    row(TERM.copy, "Copy", "term", ["cop(?:y|ies)", "twins?"], "Everything the creature has but its card.", ["A copy has the body, the words and the growth its card says.", "A copy has no card, so off the floor it is gone."], "copy"),
    // ---- what happens to a follower
    row(TERM.join, "Joins", "term", ["joins?", "joined", "joining"], "It comes on to your floor, from anywhere, in any way.", [
      "A follower joins when you cast it, when a card brings it, and when it comes back.",
      "A follower that leaves and joins again does once more what it does as it joins.",
      "A follower that joined this turn can guard at once.",
    ], "join new leave"),
    row(TERM.sink, "Sinks", "term", ["sinks?", "sank", "sunk", "sinking"], `It dies. It leaves food for the toughness printed on it, ${most} at most, and a card of yours goes to your spent pile.`, [
      "A creature sinks when its toughness is gone.",
      `What sinks leaves food for the toughness printed on it, ${most} at most.`,
      "A follower's card goes to your spent pile when it sinks.",
      "A follower that a card sinks is a follower that sank, like any other.",
    ], "sink spent"),
    row(TERM.leave, "Leaves", "term", ["leaves your floor", "leaves(?= and joins)", "go(?:es)? back to your hand", "back to your hand"], "It sinks, goes back to your hand, or is gone for a moment and joins again.", [
      "A follower leaves your floor when it sinks, when it goes back to your hand, and when it leaves and joins again.",
      "A follower that leaves your floor loses what it has grown, unless its card says it keeps it.",
    ], "leave grow"),
    // The hunt's words stand first, so that "Grows 1" and "Grown" with their capitals are the hunt's.
    row(TERM.grown, "Grown", "status", ["Grown"], MARK_SAID.grown, ["Grown on a kin is +1/+1 for each food it ate.", "Grown on the hunter makes each of its strikes that much bigger."], "hunt-eats grows"),
    row(TERM.grow, "Grow N", "symbol", ["Grows? [0-9]+", "Grows?"], "Every later strike of the hunter's is N bigger, until the fight ends.", ["A Grow adds to each strike the hunter makes from then on.", "Every hunter Grows 1 on turn 1."], "grows stages"),
    row(TERM.grows, "Grows N", "term", ["grows? [0-9]+", "grows?", "grown", "growth"], "+N power and +N toughness until it leaves your floor.", [
      "What a follower has grown stays from turn to turn.",
      "What a follower has grown is lost when it leaves your floor, unless its card says it keeps it.",
      "A follower grows 1 for each food it eats.",
    ], "grow fed"),
    // ---- food
    row(TERM.fall, "The fall", "term", ["the fall", "food"], "The heap of food both sides eat from. Whatever sinks leaves food in it.", [
      "The fall gets food from whatever sinks, on either side, and from cards that drop some.",
      "The fall feeds your followers first, and then the hunt.",
      "The fall stays from turn to turn, and is gone when the fight ends.",
    ], "fall sink hunt-eats"),
    row(TERM.drop, "Drop N food", "term", ["drops?", "dropped"], "N food goes into the heap at once.", ["When you drop food, it is there at once.", "The food you dropped this turn counts what your cards dropped and what your followers left when they sank."], "drop"),
    // An order comes after the hunt's word, so a capitalised "Eat 3" is the hunt's.
    row(TERM.eatIntent, "Eat N", "symbol", ["Eats? [0-9]+", "Eats?"], "In the hunt's turn it eats up to N food. A kin grows by it at once, and the hunter's strikes from the next round on.", [
      eatShown("A foe"),
      "Without that food a kin skips its Eat and shows its next move, and the hunter strikes without one.",
      "What a foe will do comes in a fixed order, so an Eat comes round again whatever you do.",
      EAT_GONE,
      "A kin that Eats grows +1/+1 for each food, and an Eat makes the hunter's strikes 1 bigger for each.",
      "A kin is tapped by its Eat, so it cannot block in your next turn.",
    ], "hunt-eats hunt-eat-shown hunt-eat-gone tapped"),
    row(TERM.eat, "Eat", "term", ["eats?", "eating", "eaten", "eaters?", "ate"], `Told to eat, a follower takes up to ${t.eat} food as your turn ends, before anything strikes. It grows 1 for each, and is tapped.`, [
      `A follower told to eat takes up to ${t.eat} food.`,
      "Followers eat in the order they joined, and all of them before any of yours strikes.",
      "A follower that eats is tapped, so it cannot guard this round.",
      "A follower that gulps eats too: a card that waits for one to eat hears both.",
    ], "eat fed tapped gulp"),
    // The owner's own model for a page (2026-12-21): "Eats up to N food while attacking or guarding, before damage is
    // calculated. (Is this synergistic with eat? ... Does waiting trigger gulp? ...)"
    row(TERM.gulp, "Gulp N", "keyword", ["Gulp", "gulps?"], "Each time it strikes, it first eats up to N food and grows 1 for each. It is not tapped by the eating.", [
      "A follower with Gulp eats as it strikes, before a kin blocks it and before any damage.",
      "A follower with Gulp that strikes more than once in a turn eats before each strike.",
      "When a card says a follower gulps, it eats up to that much at once, on your turn, and is not tapped.",
      "Gulps from several places do not add up: the largest counts.",
    ], "gulp fed"),
    row(TERM.vent, "Vent N", "keyword", ["Vent", "Vents", "Vented", "Venting"], `Burn up to N food out of the heap. The hunter takes ${t.vent} for each.`, [
      `When you Vent, the hunter takes ${t.vent} for each food that burns.`,
      "A Vent goes past every kin.",
      "With no food in the fall there is no Vent, and nothing that waits for a Vent happens.",
    ], "vent"),
    // ---- orders
    row(TERM.strikeIntent, "Strike N", "symbol", ["Strikes? [0-9]+", "Strike", "Strikes"], "In the hunt's turn it strikes Maren for N. A guard can stand before it.", [
      "A Strike nobody guards takes its number off Maren's health.",
      "A hunter's light Strike goes on past a guard, and a heavy Strike mostly stops at the first.",
      "A kin is tapped by its Strike, so it cannot block in your next turn.",
    ], "guard through stages tapped"),
    row(TERM.strike, "Strike", "term", ["strikes?", "striking", "strikers?", "struck"], "It deals its power to the hunter as your turn ends, unless a kin blocks it. It is tapped by it.", [
      "Strikers strike in the order they joined, after your followers have eaten.",
      "A striker a kin blocks deals its power to that kin, and the kin deals its power back.",
      "A follower that strikes is tapped, so it cannot guard this round.",
      "A follower that strikes twice strikes again on the same kin while that kin stands, and the hunter after that.",
      "A follower told to strike now strikes at once, tapped or not, and can still strike or guard this round.",
    ], "strike turn-end tapped twice strikes-now"),
    row(TERM.guard, "Guard", "term", ["guards?", "guarding"], "It stands before one strike and takes it for Maren. It deals its power back to a kin.", [
      "A guard takes the strike you put it before.",
      "Several guards before one strike meet it in the order they stand.",
      "A guard deals its power back to a kin, and nothing to the hunter.",
      "A guard is not tapped by guarding.",
    ], "guard guard-back"),
    row(TERM.rise, "Rise", "keyword", ["Rise", "rises?"], "As your turn ends it can go back to your hand, in place of striking, eating or guarding.", [
      "A follower with Rise can go back to your hand even on the turn it joined.",
      "A follower that rises can be cast again next turn, and does again what it does as it joins.",
      "A follower that rises loses what it has grown, unless its card says it keeps it.",
    ], "rise turn-end grow"),
    row(TERM.act, "Act", "keyword", ["Act:", "Acts?(?! [0-9])"], "What a follower does by itself when you tell it to, on your turn, at once. It is tapped by it.", ["An Act happens at once, in the middle of your turn.", "A follower that Acts is tapped, so it cannot strike, eat or guard this round.", "A new follower cannot Act until your next turn."], "act tapped new"),
    row(TERM.waitIntent, "Wait", "symbol", ["Waits?"], "This kin does nothing in the hunt's turn, so it can block in your next turn.", ["A kin that shows Wait does not strike and does not eat.", "A Wait leaves a kin untapped, so it can block in your next turn."], "tapped hunt-turn"),
    row(TERM.wait, "Wait", "term", ["waits?", "waiting"], "It does nothing this round.", ["A follower you put nowhere waits.", "A follower that waits is not tapped, so a Beckon can still pull it in the way of a strike."], "orders"),
    row(TERM.block, "Block", "term", ["blocks?", "blocked", "blocker", "blocking"], "A kin steps in front of one of your strikers, and they deal their power to each other.", [
      "Each kin that is not tapped blocks one striker, the biggest kin first.",
      "A kin blocks the biggest striker it sinks and outlives, or else one it outlives, or else one it takes with it.",
      "A kin that can do none of that blocks only when the strikes that get by would fell the hunter.",
      "A kin blocks once a turn.",
    ], "block block-saves"),
    // ---- how a creature stands
    row(TERM.fresh, "New", "term", ["new"], "It joined this turn. It can guard and rise, but not strike, eat or Act.", ["A new follower can guard and rise.", "A new follower cannot strike, eat or Act until your next turn."], "new quick"),
    row(TERM.tapped, "Tapped", "term", ["Tapped", "tapped", "taps?", "untapped", "untaps?"], "It has done its work this round, so it cannot block or guard until it untaps.", [
      "A creature that strikes, eats or Acts is tapped.",
      "A tapped follower cannot guard, and a tapped kin cannot block.",
      "Your followers untap as your turn starts, and the kin untap as the hunt's turn starts.",
    ], "tapped wears"),
    row(TERM.quick, "Quick", "keyword", ["Quick"], "It can strike, eat and Act on the turn it joins.", ["A Quick follower need not wait a turn before it strikes, eats or Acts."], "quick new"),
    row(TERM.young, "Young N", "keyword", ["Young"], `You can cast it for ${t.young} mana. It is then a 1/1 with no words until it has eaten N food.`, [
      `A Young follower can be cast whole for its cost, or small for ${t.young} mana.`,
      "A Young one uses up the N food it still needs, and does not grow by it.",
      "Once a Young one has eaten enough it has its full body and words, and it joins.",
      "What a Young one eats beyond what it needs makes it grow.",
    ], "young fed"),
    ...(printed(g, "guest") ? [row(TERM.guest, "Guest", "keyword", ["Guest", "guests?"], "Play it on to one of your followers, and the two are one creature with both bodies. Or play it by itself.", ["A guest takes no place on your floor.", `A follower carries ${numberWord(t.guests)} guests at most.`, "When its host leaves, a guest stands by itself, unhurt."], "")] : []),
    row(TERM.shoal, "Shoal", "keyword", ["Shoal"], "When it strikes, it has +1 power for each other follower that strikes this turn.", ["A Shoal striker counts every other follower that strikes with it, whatever its words.", "Shoal adds power for that strike alone."], "shoal"),
    row(TERM.through, "Through", "keyword", ["Through"], "What the creature in its way does not take goes on: yours to the hunter, a foe's to Maren.", [
      `A strike with Through goes on with what the first guard's toughness did not take, less ${t.through[0] ?? 0}.`,
      "Each further guard takes a little more off a strike with Through.",
      "A strike without Through stops at the first creature in its way, however big it is.",
    ], "through"),
    row(TERM.shell, "Shell", "term", ["shell"], "Each hit on it is 1 smaller.", ["A creature with a shell takes 1 less from each hit.", "A shell stops no Sting."], "shell stung"),
    // ---- the marks
    row(TERM.stung, "Stung N", "status", ["Stung", "Sting"], MARK_SAID.stung, [
      "A Stung follower takes it as your turn starts, and a Stung foe as the hunt's turn starts.",
      "A second Sting adds to the first.",
      "No guard and no shell stops a Sting.",
    ], "stung"),
    row(TERM.dazzled, "Dazzled", "status", ["Dazzled", "Dazzle"], MARK_SAID.dazzled, [
      "A Dazzled kin neither strikes, eats nor blocks this round.",
      "A Dazzled hunter's next strike is halved, and its next two if you Dazzle it twice.",
      "A Dazzle lasts until your next turn starts.",
    ], "dazzled"),
    // ---- the hunt
    row(TERM.stages, "Circles, hunts, frenzies", "term", ["circles", "frenz(?:y|ies|ied)"], "The hunter circles on turn 1, hunts from turn 2, and frenzies from the turn on its plate.", [
      "While the hunter circles, on turn 1, nothing strikes and nothing eats.",
      "Before its frenzy the hunter's light strikes and heavy ones take turns.",
      "In its frenzy the hunter strikes light and heavy every turn, and each turn stronger, without end.",
    ], "stages"),
    row(TERM.call, "Call", "symbol", ["Calls?"], "The hunter brings more kin. They come as your turn starts.", ["A kin the hunter Calls comes as your turn starts and shows at once what it will do.", `A Call brings none while ${places} kin stand.`], "call arrive floor"),
    row(TERM.beckon, "Beckon", "symbol", ["Beckon"], "Your smallest follower that is not tapped must stand in this strike's way.", ["A Beckon strike pulls your smallest untapped follower, whatever you had put it to do.", "A guard you put before a Beckon strike stands behind the follower it pulled."], "beckon"),
    row(TERM.gape, "Gape", "symbol", ["Gape"], "What this strike sinks leaves no food.", ["A Gape strike leaves you no food from the guards it sinks."], "gape"),
    row(TERM.rake, "Rakes N", "symbol", ["Rakes?(?: [0-9]+)?"], "Every follower of yours takes N.", ["When a foe Rakes, every follower takes it, whether it guards or not."], "rake"),
    row(TERM.threads, "Threads", "symbol", ["Threads"], "What it hits, or what hits it, is Stung 2: it takes 2 as its next turn starts, then 1.", ["A kin with Threads marks your striker it blocks, and your guard it strikes."], "threads stung"),
    row(TERM.dark, "Dark", "symbol", ["Dark", "dark"], "Its numbers show only while the floor glows.", ["A dark hunter shows that it will strike, and not how hard.", "The numbers of a dark hunter show while a follower with Glow among its colours stands on your floor."], "dark"),
    row(TERM.glowing, "Glows", "term", ["glows", "glowing"], "The floor glows while a follower with Glow among its colours stands on it.", ["While the floor glows, a dark hunter's numbers show."], "dark"),
    // ---- cards
    row(TERM.trick, "Trick", "term", ["tricks?"], "A card that does what it says at once and then goes to your spent pile.", ["A trick happens at once, on your turn.", "A trick you have played goes to your spent pile, unless it lasts for the rest of the fight."], "at-once spent held"),
    row(TERM.held, "For the rest of the fight", "term", ["for the rest of the fight", "tricks you hold"], "The trick stays in one of Maren's arms and works until the fight ends.", ["A trick that lasts for the rest of the fight costs nothing to keep.", "Two of the same that last for the rest of the fight both work."], "held"),
    row(TERM.source, "Source", "term", ["sources?", "lay", "lays", "laid"], "A card you lay on the sea bed, one a turn. It gives one mana of its colour each turn.", [
      "You lay one source a turn, unless a card lets you lay more.",
      "A source gives its mana the turn you lay it, unless its card says otherwise.",
      "A source that sinks goes to your spent pile.",
      "Your plain sources follow your deck by themselves, in its colours.",
    ], "source source-again sources-follow"),
    row(TERM.stones, "Mana stones", "term", ["mana stones?", "stones?"], "A source you own from the start of each fight, of a colour you choose. It is not laid, and nothing moves it.", ["You choose the colours of your mana stones on turn 1, with your hand showing.", "Mana stones count among your sources."], "stones"),
    row(TERM.mana, "Mana", "term", ["mana"], "What sources give and cards cost. What you do not spend is gone as your turn ends.", ["Mana of a colour pays that colour's part of a cost, and any mana pays the rest.", "Mana of any colour pays for every part of a cost.", "Mana you do not spend is gone as your turn ends."], "cost source mana-gone"),
    row(TERM.glow, "Glow", "term", ["Glow"], "The colour of light: many small followers. In the ink it flashes, and every foe is Dazzled.", ["A Glow card given to the ink Dazzles every foe.", "A follower with Glow among its colours makes the floor glow."], "ink-glow dark"),
    row(TERM.drift, "Drift", "term", ["Drift"], `The colour of the dead and what eats them: food, and followers that sink and come back. In the ink it makes a 0/${t.ink.ghost} ghost.`, ["A Drift card given to the ink makes a ghost that guards for you."], "ink-drift"),
    row(TERM.heat, "Heat", "term", ["Heat"], `The colour of the hot deep: damage that goes past the kin. In the ink it scalds each kin for ${t.ink.kin} and the hunter for ${t.ink.hunter}.`, ["A Heat card given to the ink scalds every foe at once."], "ink-heat"),
    row(TERM.ink, "Ink", "term", ["inks?", "inked", "inking", "Ink"], "Once a turn, give Maren cards from your hand, and each does what its colour does: Glow stops the kin, Drift makes a guard, Heat burns them.", [
      "The first ink of a fight takes one card, the second two, and so on.",
      "An ink costs no mana and no health.",
      "The cards you ink with go to your spent pile.",
      "An ink happens at once, on your turn, before any kin has blocked.",
      "A card of no colour does in the ink what the colour you pick does.",
    ], "ink ink-colours"),
    row(TERM.spent, "Spent pile", "term", ["spent pile"], "Where played tricks, followers that sank and cards you gave up lie. An empty deck takes it back, shuffled.", ["The spent pile is open: you can look through it at any time.", "The spent pile is shuffled and becomes your deck when your deck is empty."], "spent"),
    row(TERM.draw, "The draw", "term", ["the draw", "draws?", "drawn", "drew"], `You draw ${numberWord(t.draw.perTurn)} cards each turn. You never start one without a source, or without a card to play, while your deck has one.`, [
      `You draw ${numberWord(t.hand.opening)} cards as a fight opens, two or three of them sources.`,
      `You draw ${numberWord(t.draw.perTurn)} cards as each later turn starts.`,
      "If the draw would leave you without a source, or without a card to play, the next one in your deck comes in place of its last card.",
    ], "draw opening"),
    row(TERM.look, "Look", "term", ["looks?"], "See the top cards of your deck and take one. The others go to the bottom, unless the card says otherwise.", ["When you look, you take one card into your hand.", "The cards a look leaves go to the bottom of your deck."], "look"),
    row(TERM.handLimit, "The hand's limit", "term", ["hand's limit"], `You keep ${numberWord(t.hand.limit)} cards from one turn to the next, ${numberWord(t.hand.late)} from Act ${t.hand.lateAct}.`, ["The hand's limit counts only as your turn ends: within a turn you can hold more.", "Above the hand's limit you choose which cards go to your spent pile."], "hand-limit"),
    row(TERM.round, "Round", "term", ["rounds?", "this turn"], "Your turn and the hunt's turn after it.", ["A round is your turn and the hunt's turn after it.", "What a card says of this turn it means since your turn started."], "round"),
    row(TERM.practised, "Practised", "term", ["practised", "practise"], `A better form of the card, said on it. You practise one at a Rest${t.collection ? " or at the cleaners" : ""}.`, ["A card can be practised once.", ...(t.collection ? [`A card practised at the cleaners costs ${t.practice.price} catch, and ${t.practice.more} more each time.`] : [])], t.collection ? "practice" : ""),
    // ---- between fights
    row(TERM.catch, "Catch", "term", ["catch"], "What fights pay, and what the cleaners take.", ["Catch is yours for the whole run."], ""),
    row(TERM.keepsake, "Keepsake", "term", ["keepsakes?"], "A thing Maren keeps for the run. It works in every fight.", ["A keepsake works by itself, and costs nothing."], ""),
    row(TERM.cleaners, "The cleaners", "term", ["the cleaners", "Shops?"], stop.shop, ["You can buy as much as you can pay for at the cleaners."], `stop-shop ${t.collection ? "practice" : "clean-out"}`),
    row(TERM.deeds, "Deeds", "term", ["deeds?"], `A fight's own aims beside the win. Each deed done pays ${t.deedPays} catch when you win.`, (Object.keys(DEED_NAME) as FightDeed[]).map((d) => `The deed ${DEED_NAME[d]} is done if, as you win, ${deedSaid(g, d)}.`), "deeds"),
    // The longer name first, so that "Hard fight" is not read as a Fight.
    row(TERM.hard, "Hard fight", "term", ["Hard fights?"], stop.hard, ["The map shows each Hard fight, so you never walk into it unawares."], "stop-hard"),
    row(TERM.fight, "Fight", "term", ["Fights?"], stop.fight, ["The first stop of every act is a Fight."], "stop-fight"),
    row(TERM.rest, "Rest", "term", ["Rests?"], stop.rest, ["A card you practise at a Rest is a better form of itself for the rest of the run."], "stop-rest"),
    row(TERM.treasure, "Treasure", "term", ["Treasures?"], stop.treasure, ["A Treasure costs no catch."], "stop-treasure"),
    row(TERM.unknown, "Unknown", "term", ["Unknowns?"], stop.unknown, ["An Unknown hides no cost, and a way you cannot pay for is not shown."], "stop-unknown"),
    row(TERM.kit, "The kit", "term", ["the kit"], "Those you met on the way. They stand with you in the last fight.", ["The kit joins as the last fight opens, as many as your floor has places for.", "The rest of the kit joins as places come free."], ""),
  ];
  return { game: "pelagic", terms, names: thingNames(g), questions: { ...QUESTIONS, ...cardQuestions(DECK_CARDS) } };
}

/** Pelagic's terms, read from the pack. */
export const terms: GameTerms = termsOf(game);
