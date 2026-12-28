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
import { DEED_NAME, eatShown, frenzyIsThrough, idleRules, numberWord, stopSaid } from "../mechanics/fall/words.ts";
import type { FallCard, FightDeed, KeywordName } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { cardQuestions } from "../wiki/cards.ts";
import { keepsakeQuestions } from "../wiki/keepsakes.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import { UNKNOWN_PAGES } from "../wiki/unknowns.ts";
import { DECK_CARDS, game } from "./index.ts";
import { OWN_PAGES } from "./own-pages.ts";
import { MARK_SAID } from "./statuses.ts";
import { TERM } from "./term-ids.ts";

export { TERM };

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
  gulp: [makes(TERM.gulps), reads(TERM.fall)],
  gulp_hungry: [makes(TERM.gulps), reads(TERM.fall)],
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
  upwell: [makes(TERM.leave), makes(TERM.mana)],
  escape: [makes(TERM.leave)],
  look: [makes(TERM.look)],
  mana: [makes(TERM.mana)],
  morelay: [reads(TERM.source)],
  laynext: [reads(TERM.source)],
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
  rise: [makes(TERM.rise)],
  stone: [makes(TERM.stones)],
};
/** What a line reads by waiting for it. A follower's own joining is every follower's, so it says nothing of the card. */
const WHEN: Readonly<Record<string, string>> = {
  joins: TERM.join, leaves: TERM.leave, lifted: TERM.leave, sinks: TERM.sink, eats: TERM.eat, strikes: TERM.strike, hurts: TERM.strike, kills: TERM.sink,
  grows: TERM.grows, stung: TERM.stung, dazzled: TERM.dazzled, trick: TERM.trick, lays: TERM.source, vents: TERM.vent, drops: TERM.drop, ink: TERM.ink, massstrike: TERM.strike, sourcesinks: TERM.source, survives: TERM.guard, guards: TERM.guard,
};
/** The keywords a static gives to followers that have not got them. */
const GIVES: Readonly<Record<string, readonly RoleOf[]>> = { all_gulp: [makes(TERM.gulp)], big_gulp: [makes(TERM.gulp)], big_shoal: [makes(TERM.shoal)], first_rise: [makes(TERM.rise)] };
/** What a line reads by counting it, and the statics that change one word's rule. */
const NAME: Readonly<Record<string, string>> = {
  joined: TERM.join, lastjoined: TERM.join, lastsunk: TERM.sink, timesjoined: TERM.join, sunk: TERM.sink, mysunk: TERM.sink, allsunk: TERM.sink, sunkany: TERM.sink, lifted: TERM.leave, tricks: TERM.trick, food: TERM.fall, mydropped: TERM.drop,
  dropcount: TERM.drop, fell: TERM.drop, vented: TERM.vent, burned: TERM.vent, eaten: TERM.eat, sources: TERM.source, heat: TERM.heat, inks: TERM.ink, inkcards: TERM.ink, unspent: TERM.mana, gr: TERM.grows,
  shoal_each: TERM.shoal, gulp_more: TERM.gulp, gulp_any: TERM.gulp, smoker: TERM.vent, eat: TERM.eat, young_less: TERM.young, twice_join: TERM.join, twice_sink: TERM.sink, fullfood: TERM.sink, keeps: TERM.grows,
  first_thrice: TERM.join, third_grown: TERM.join, inkedsources: TERM.ink, big_strikes: TERM.strike, guard_tough: TERM.guard, host_tough: TERM.guest, two_guests: TERM.guest, blot: TERM.ink, ink_source_all: TERM.ink, ink_rest: TERM.ink, lays: TERM.source, firsttrick_free: TERM.trick, trick_less: TERM.trick, hold: TERM.mana, colour_less: TERM.mana, fromspent: TERM.spent, mass_clear: TERM.block,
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
    ...(GIVES[/^static (\w+)/.exec(line)?.[1] ?? ""] ?? []),
    ...[...line.matchAll(/(\w+)\(/g)].flatMap(([, verb]) => VERB[verb!] ?? []),
    ...[...line.slice(line.indexOf(when) + when.length).matchAll(/\b[a-z_]+\b(?!\()/g)].flatMap(([name]) => (NAME[name] === undefined ? [] : [reads(NAME[name])])),
  ];
}

const HIT: Readonly<Record<string, string>> = { through: TERM.through, beckon: TERM.beckon, gape: TERM.gape };
const FOE_WORD: Readonly<Record<string, string>> = { eat: TERM.eatIntent, grow: TERM.grow, wait: TERM.waitIntent, rake: TERM.rake, tail: TERM.tail, swallow: TERM.swallow };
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

type Asked = NonNullable<GameTerms["questions"]>;
/** Several lists of questions as one: a page that more than one has answers all of theirs, the first list's first. */
const byPage = (...lists: readonly Asked[]): Asked =>
  Object.fromEntries([...new Set(lists.flatMap((l) => Object.keys(l)))].map((page) => [page, lists.flatMap((l) => l[page] ?? [])]));

/** The game's words, from its own data and tuning. */
export function termsOf(g: Game): GameTerms {
  const t = fallTuning(g);
  const roles = rolesOf(g, reading);
  // A word whose first rule is none of the game's is no word of its either: what no foe does now, and a floor that glows, which shows what is dark.
  const idle = idleRules(g);
  const foes = Object.values(g.content.enemies).filter((d) => d.acts.includes(1));
  const every = (["hunter", "kin"] as const).map((role) => foes.filter((d) => foeOf(g, d.id)?.role === role).map((d) => d.id as string));
  /**
   * The things a word's page names. Who comes to the whale, and kin that turn up as cards, are met late and never on offer.
   * A foe of a later act is not yet met. What every hunter does, or every kin, tells none of them apart.
   */
  const shown = (refs: readonly Ref[]): Ref[] => {
    const named = new Set(refs.map((r) => r.id as string));
    const all = new Set(every.filter((ids) => ids.every((id) => named.has(id))).flat());
    return refs.filter((r) => (r.kind === "card" ? g.content.cards[r.id as keyof typeof g.content.cards]?.rarity !== "special" : r.kind !== "foe" || (foes.some((d) => d.id === r.id) && !all.has(r.id))));
  };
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
    row(TERM.creature, "Creature", "term", ["creatures?"], "Anything with power and toughness: your followers and the hunt's kin.", ["The hunter is no creature: it has health, and no power or toughness."], "creature body"),
    row(TERM.follower, "Follower", "term", ["followers?"], "A creature on your side. It stays on your floor until it sinks or goes back to your hand.", ["A follower does one thing a round: strike, guard, eat or wait."], "creature orders"),
    row(TERM.kin, "Kin", "term", ["kin", "Kin", "small ones?"], "The hunter's small ones, who fight on its side.", [
      "Each kin shows over it what it will do in the hunt's turn.",
      "A kin that is not tired may block a striker.",
      "New kin arrive as your turn starts.",
      "Kin act after the hunter, from left to right.",
      "Kin are gone when the hunter falls.",
    ], "creature block hunt-turn arrive win"),
    row(TERM.hunter, "Hunter", "term", ["hunters?"], "Whom you fight. When its health is gone, you have won.", ["The hunter has health and no toughness, and its wounds stay from turn to turn.", "The hunter neither blocks nor is blocked.", "The beads under the hunter's health count the turns until it frenzies."], "win guard-back stages"),
    row(TERM.foe, "Foe", "term", ["foes?"], "The hunter, or any of its small ones.", ["A card that names a foe can be let go on either."], "creature"),
    row(TERM.body, "Power and toughness", "term", ["power and toughness", "power", "toughness"], "A creature's two numbers, written 2/3: the damage it deals, then the damage that sinks it.", [
      "Power is the damage a creature deals when it strikes, blocks or guards.",
      "Toughness is how much damage sinks a creature.",
      "The toughness on a creature's plate has this round's damage taken off.",
      "Damage to a creature's toughness wears off as your next turn starts.",
    ], "body wears"),
    row(TERM.size, "Biggest and smallest", "term", ["biggest", "smallest"], "By power and toughness added together. Of two the same, the biggest joined first and the smallest joined last.", [], "size"),
    row(TERM.floor, "Floor", "term", ["floor"], `Where your followers stand. It has ${places} places.`, [
      `The kin stand across from your floor, ${places} at most.`,
    ], "floor full-floor"),
    row(TERM.fry, "Fry", "term", ["fry"], "A 1/1 follower with no words and no card.", ["A fry has no card, so off the floor it is gone."], "fry full-floor"),
    row(TERM.pup, "Pup", "term", ["pups?"], "A plain follower of the size the card says, with no words and no card.", ["A pup has no card, so off the floor it is gone."], "fry"),
    row(TERM.ghost, "Ghost", "term", ["ghosts?"], `A 0/${t.ink.ghost} follower made of ink. It guards like any other, but it never eats, and it leaves no food.`, [], "ink-drift"),
    row(TERM.copy, "Copy", "term", ["cop(?:y|ies)", "twins?"], "Everything the creature has but its card.", ["A copy has the body, the words and the growth its card says.", "A copy has no card, so off the floor it is gone."], "copy"),
    // ---- what happens to a follower
    row(TERM.join, "Joins", "term", ["joins?", "joined", "joining"], "It comes on to your floor, from anywhere, in any way.", [
      "A follower joins when you cast it, when a card brings it, and when it comes back.",
      "A follower that leaves and joins again does once more what it does as it joins.",
      "A follower that joined this turn can guard at once.",
    ], "join new leave"),
    row(TERM.sink, "Sinks", "term", ["sinks?", "sank", "sunk", "sinking"], `It dies. It leaves food for the toughness printed on it, ${most} at most, and a card of yours goes to your spent pile.`, [
      "A creature sinks when its toughness is gone.",
    ], "sink spent"),
    row(TERM.leave, "Leaves", "term", ["leaves your floor", "leaves?(?= and joins?|,| or sinks)", "go(?:es)? (?:back )?to your hand", "back to your hand"], "It sinks, goes back to your hand, or is gone for a moment and joins again.", [
      "A follower that leaves your floor loses what it has grown, unless its card says it keeps it.",
      "One that leaves and joins again as your turn ends still does what you told it to.",
    ], "leave grow"),
    // The hunt's words stand first, so that "Grows 1" and "Grown" with their capitals are the hunt's.
    row(TERM.grown, "Grown", "status", ["Grown"], MARK_SAID.grown, ["Grown on a kin is +1/+1 for each food it ate, and for each 1 it Grew."], "hunt-eats grows"),
    row(TERM.grow, "Grow N", "symbol", ["Grows? [0-9]+", "Grows?"], "Every later strike of the hunter's is N bigger, until the fight ends.", ["Most hunters Grow 1 on turn 1.", "A kin that Grows N gets +N/+N."], "grows stages"),
    row(TERM.grows, "Grows N", "term", ["grows? [0-9]+", "grows?", "grown", "growth"], "+N power and +N toughness until it leaves your floor.", [
      "A follower grows 1 for each food it eats, a Young one once it is grown.",
    ], "grow fed"),
    // ---- food
    row(TERM.fall, "Food", "term", ["food"], "What both sides eat to grow. It lies in one heap on the sand, and whatever sinks leaves more.", [
      "Cards that drop food put it on the same heap.",
    ], "fall sink hunt-eats"),
    row(TERM.drop, "Drop N food", "term", ["drops?", "dropped"], "N food goes into the heap at once.", ["When you drop food, your followers can eat it the same turn."], "drop"),
    // An order comes after the hunt's word, so a capitalised "Eat 3" is the hunt's.
    row(TERM.eatIntent, "Eat N", "symbol", ["Eats? [0-9]+", "Eats?"], "In the hunt's turn it eats up to N food. A small one grows by it at once, and the hunter's strikes from the next round on.", [
      eatShown("A foe"),
      "Without that food a kin skips its Eat and shows its next move, and the hunter strikes without one.",
      "Its Eat tires a kin, so it cannot block in your next turn.",
    ], "hunt-eats hunt-eat-shown hunt-eat-gone tapped"),
    row(TERM.eat, "Eat", "term", ["eats?", "eating", "eaten", "eaters?", "ate"], `Told to eat, a follower takes up to ${t.eat} food as your turn ends, and is tired.`, [
      "It grows 1 for each. What a Young one eats goes into growing up first.",
      "Followers eat in the order you told them to, and all of them before any of yours strikes.",
      "A follower that gulps eats too: a card that waits for one to eat hears both.",
    ], "eat fed tapped gulp"),
    // The owner's own model for a page (2026-12-21): "Eats up to N food while attacking or guarding, before damage is
    // calculated. (Is this synergistic with eat? ... Does waiting trigger gulp? ...)"
    row(TERM.gulp, "Gulp N", "keyword", ["Gulp", "gulp", "gulps(?= as)"], "Each time it strikes, it first eats up to N food and grows 1 for each. The eating does not tire it.", [
      "A follower with Gulp eats as it strikes, before a kin blocks it and before any damage.",
      "A follower with Gulp that strikes more than once in a turn eats before each strike.",
      "Gulps from several places do not add up: the largest counts.",
    ], "gulp fed"),
    // Tripod Fish "gulps 1", and the box said of it that it eats each time it strikes (a careful reader, 2026-12-25).
    row(TERM.gulps, "Gulps", "term", ["gulps(?! as)"], "It eats that much at once, as far as there is food, and grows 1 for each. That does not tire it.", [
      "A follower that a card makes gulp eats no more than the card says, whatever Gulp it has for its strikes.",
    ], "gulp fed"),
    row(TERM.vent, "Vent N", "keyword", ["Vent", "Vents", "Vented", "Venting"], `Burn up to N food out of the heap. The hunter takes ${t.vent} for each.`, [
      "What you Vent is gone from the heap, so nobody eats it.",
    ], "vent"),
    // ---- orders
    row(TERM.strikeIntent, "Strike N", "symbol", ["Strikes? [0-9]+", "Strike", "Strikes"], "In the hunt's turn it strikes Maren for N. A guard can stand before it.", [
      "A Strike nobody guards takes its number off Maren's health.",
      `A hunter's light Strike goes on past a guard, and a heavy Strike mostly stops at the first${frenzyIsThrough(g) ? " until the hunter frenzies" : ""}.`,
      "Its Strike tires a kin, so it cannot block in your next turn.",
    ], "guard through stages tapped"),
    row(TERM.strike, "Strike", "term", ["strikes?", "striking", "strikers?", "struck"], "It deals its power to the hunter as your turn ends, unless something small blocks it. That tires it.", [
      "Strikers strike in the order you sent them, after your followers have eaten.",
      "A striker a kin blocks deals its power to that kin, and the kin deals its power back.",
      "A follower that strikes twice strikes again on the same kin while that kin stands, and the hunter after that.",
      "A follower told to strike now strikes at once, whether it is new or tired.",
    ], "strike turn-end tapped twice strikes-now"),
    row(TERM.guard, "Guard", "term", ["guards?", "guarding"], "It stands before one strike and takes it for Maren. If a small one struck, it deals its power back.", [
      "Several guards before one strike meet it in the order you put them there. One that it does not reach hits nothing back.",
      "A guard does not tire by guarding.",
    ], "guard guard-back"),
    row(TERM.rise, "Rise", "keyword", ["Rise", "rises?"], "Once a turn it can go back to your hand, 1 cheaper.", [
      "Each time it rises its card costs 1 less, for the rest of the fight.",
      "One that rises and is cast again does all it does as it joins, and can still guard this turn.",
      "One that is new or tired cannot rise. One that is Quick can rise the turn it joins.",
      "A follower that rises loses what it has grown, unless its card says it keeps it.",
    ], "rise new grow cost"),
    row(TERM.act, "Act", "keyword", ["Act:", "Acts?(?! [0-9])"], "What a follower does by itself when you tell it to, on your turn, at once. That tires it.", ["A follower that Acts is tired, so it cannot strike, eat or guard this round."], "act tapped new"),
    row(TERM.waitIntent, "Wait", "symbol", ["Waits?"], "It does nothing in the hunt's turn, so it can block in your next turn.", [], "tapped hunt-turn"),
    row(TERM.wait, "Wait", "term", ["waits?", "waiting"], "It does nothing this round.", ["A follower you put nowhere waits.", "A follower that waits is not tired, so a Beckon can still pull it in the way of a strike."], "orders"),
    row(TERM.block, "Block", "term", ["blocks?", "blocked", "blocker", "blocking"], "A small one of the hunter's steps in front of one of your strikers, and they deal their power to each other.", [
      "Each kin that is not tired blocks one striker, the biggest kin first.",
      "A kin blocks the biggest striker it can sink without sinking itself. Where there is none it blocks one whose strike it lives through, and failing that, one that sinks together with it.",
      "A kin that would sink for nothing does not block, unless the strikes that get by would win you the fight.",
    ], "block block-saves"),
    // ---- how a creature stands
    row(TERM.fresh, "New", "term", ["new"], "It joined this turn. It can guard, but not strike, eat, Act or rise.", ["A new follower that is Quick can do all of that at once."], "new quick"),
    row(TERM.tapped, "Tired", "term", ["Tired", "tired", "tires?"], "It has done its work this round, so it cannot block or guard until it is rested.", [
      "A creature that strikes, eats or Acts is tired.",
      "A tired follower is rested again as your turn starts, and a tired kin as the hunt's turn starts.",
    ], "tapped wears"),
    row(TERM.quick, "Quick", "keyword", ["Quick"], "It can strike, eat and Act on the turn it joins.", [], "quick new"),
    row(TERM.young, "Young N", "keyword", ["Young"], `You can cast it for ${t.young} mana as a 1/1. Until it has eaten N food it does nothing its card says, not even as it joins. What it eats beyond that makes it grow.`, [
      `A Young follower can be cast whole for its cost, or small for ${t.young} mana.`,
      "Once a Young one has eaten enough it has its full body and words, and it joins: what its card does as it joins, it does then.",
      "Growing up does not make a Young one new: cast on an earlier turn, it can strike the turn it grows up.",
    ], "young fed"),
    ...(printed(g, "guest") ? [row(TERM.guest, "Guest", "keyword", ["Guest", "guests?"], "Play it on to one of your followers, and the two are one creature with both bodies. Or play it by itself.", ["A guest takes no place on your floor.", `A follower carries ${numberWord(t.guests)} guests at most.`, "When its host leaves, a guest stands by itself, unhurt."], "guest")] : []),
    row(TERM.shoal, "Shoal", "keyword", ["Shoal"], "When it strikes, it has +1 power for each other follower that strikes this turn.", ["Shoal adds power for that strike alone."], "shoal"),
    row(TERM.through, "Through", "keyword", ["Through"], `The strike goes on past whoever is in its way, but loses that one's toughness and ${t.through[0] ?? 0} more.`, [
      "What gets by with Through hits the hunter where the strike is yours, and Maren where it is a foe's.",
      "A strike without Through stops at the first creature in its way, however big it is.",
    ], "through"),
    row(TERM.shell, "Shell", "term", ["shell"], "Each hit on it is 1 smaller.", ["A shell stops no Sting."], "shell stung"),
    // ---- the marks
    row(TERM.stung, "Stung N", "status", ["Stung", "Sting"], MARK_SAID.stung, [
      "A Stung follower takes it as your turn starts, and a Stung foe as the hunt's turn starts.",
      "No guard and no shell stops a Sting.",
    ], "stung"),
    row(TERM.dazzled, "Dazzled", "status", ["Dazzled", "Dazzle"], MARK_SAID.dazzled, [
      "Each Dazzle on the hunter halves the strike where that saves you the most. It stays there until you move it to another.",
      "A Dazzle lasts until your next turn starts.",
    ], "dazzled"),
    // ---- the hunt
    row(TERM.stages, "Circles, hunts, frenzies", "term", ["circles", "frenz(?:y|ies|ied)"], "On turn 1 the hunter circles and strikes nobody. From turn 2 it hunts. The beads under its health count the turns: after the last one it frenzies, and from then on it is stronger every turn.", [
      "Before its frenzy most hunters strike light one turn and heavy the next.",
      ...(frenzyIsThrough(g) ? ["In its frenzy every strike of the hunter's has Through, so no guard stops one whole."] : []),
    ], `stages${frenzyIsThrough(g) ? " frenzy-through" : ""}`),
    row(TERM.call, "Call", "symbol", ["Calls?"], "The hunter brings more small ones. They come as your turn starts.", [`A Call brings none while ${places} kin stand.`], "call arrive floor"),
    row(TERM.beckon, "Beckon", "symbol", ["Beckon"], "Your smallest follower that is not tired must stand in this strike's way.", ["A Beckon strike pulls that follower away from whatever you had told it to do.", "A guard you put before a Beckon strike stands behind the follower it pulled."], "beckon"),
    row(TERM.gape, "Gape", "symbol", ["Gape"], "What this strike sinks leaves no food.", [], "gape"),
    row(TERM.rake, "Rakes N", "symbol", ["Rakes?(?: [0-9]+)?"], "It hits every follower of yours for N.", ["When a foe Rakes, it hits every follower, whether it guards or not. It is no strike, so no guard stops it."], "rake"),
    row(TERM.tail, "Tail", "symbol", ["Tail"], "It stuns each follower of yours that struck this turn: that one stays tired through your next turn.", ["A Tail stuns a follower that struck, in your turn or as it ended, wherever it stands. It is no strike: no guard stops it, and Dazzling the hunter does not.", "One a Tail has stunned does not strike, eat, guard or Act until the turn after."], "tail"),
    row(TERM.swallow, "Swallow", "symbol", ["Swallow"], "It takes your biggest follower whole, before it strikes. You have it back after the fight.", ["What a Swallow takes has not sunk: it leaves no food, and nothing that waits for a sinking hears it.", "A guard that a Swallow takes guards nothing."], "swallow"),
    row(TERM.threads, "Threads", "symbol", ["Threads"], "What it hits, or what hits it, is Stung 2: it takes 2 as its next turn starts, then 1.", ["A kin with Threads marks your striker it blocks, and your guard it strikes."], "threads stung"),
    row(TERM.dark, "Dark", "symbol", ["Dark", "dark"], "Its numbers show only while the floor glows.", ["A dark hunter shows that it will strike, and not how hard."], "dark"),
    row(TERM.glowing, "Glows", "term", ["glows", "glowing"], "The floor glows while a follower with Glow among its colours stands on it.", ["While the floor glows, a dark hunter's numbers show."], "dark"),
    // ---- cards
    row(TERM.trick, "Trick", "term", ["tricks?"], "A card that does what it says at once and then goes to your spent pile.", ["A trick that says This fight stays in one of Maren's arms and works until the fight ends."], "at-once spent held"),
    row(TERM.held, "This fight", "term", ["This fight(?=:)", "tricks in your arms", "trick in your arms"], "The trick stays in one of Maren's arms and works until the fight ends.", ["Tricks in your arms cost nothing to keep."], "held"),
    row(TERM.source, "Source", "term", ["sources?", "lay", "lays", "laid"], `A card you lay on the sea bed, one a turn and ${numberWord(t.lays.first)} on turn 1. It gives one mana of its colour each turn.`, [
      "Some cards let you lay more sources in a turn.",
      "A source that sinks goes to your spent pile.",
      "Your plain sources follow your deck by themselves, in its colours.",
    ], "source source-again sources-follow"),
    row(TERM.stones, "Mana stones", "term", ["mana stones?", "stones?"], `Each gives you one mana a turn, of a colour you choose, from the start of every fight. You have ${numberWord(t.stones[1] ?? 0)} in Act 2 and ${numberWord(t.stones[2] ?? 0)} in Act 3.`, ["You choose the colours of your mana stones on turn 1, with your hand showing.", "No card sinks or moves a mana stone."], "stones"),
    row(TERM.mana, "Mana", "term", ["mana"], "What sources give and cards cost. What you do not spend is gone as your turn ends.", ["Mana of a colour pays that colour's part of a cost, and any mana pays the rest.", "Mana of any colour pays for every part of a cost.", "When a card of two colours gets so cheap that one of them falls away, any mana pays what is left."], "cost source mana-gone"),
    row(TERM.glow, "Glow", "term", ["Glow"], "The colour of small followers. In the ink it Dazzles: a strike of the hunter's is halved, and the small ones do nothing this turn.", idle.has("dark") ? [] : ["A follower with Glow among its colours makes the floor glow."], "ink-glow dark"),
    row(TERM.drift, "Drift", "term", ["Drift"], `The colour of food, and of followers that sink and come back. In the ink it makes a 0/${t.ink.ghost} ghost.`, [], "ink-drift"),
    row(TERM.heat, "Heat", "term", ["Heat"], `The colour of damage that passes the small ones. In the ink it scalds each of them for ${t.ink.kin} and the hunter for ${t.ink.hunter}.`, [], "ink-heat"),
    row(TERM.ink, "Ink", "term", ["inks?", "inked", "inking", "Ink"], "Once a turn, give Maren cards: Glow stops the small ones and halves a strike, Heat burns, Drift guards.", [
      "The first ink of a fight takes one card, the second two, and so on.",
      "Two cards of one colour in an ink do twice what that colour does.",
      "The cards you ink with go to your spent pile.",
      "A card of no colour does in the ink what the colour you pick does.",
    ], "ink ink-colours dazzled"),
    row(TERM.spent, "Spent pile", "term", ["spent pile", "spent(?= cards?| followers?|\\.)", "spend(?= the rest| any cards)"], "Where played tricks, followers that sank and cards you gave up lie. An empty deck takes it back, shuffled.", ["What you played this turn stays in the spent pile until your next turn.", "The spent pile is open: you can look through it at any time."], "spent"),
    row(TERM.draw, "The draw", "term", ["the draw", "draws?", "drawn", "drew"], `You draw ${numberWord(t.draw.perTurn)} cards each turn. You never start one without a source, or without a card to play, while your deck has one.`, [
      `You draw ${numberWord(t.hand.opening)} cards as a fight opens, two or three of them sources.`,
      "If the draw would leave you without a source, or without a card to play, the next one in your deck comes in place of its last card.",
    ], "draw opening"),
    row(TERM.look, "Look", "term", ["looks?"], "See the top cards of your deck and take one. The others go to the bottom, unless the card says otherwise.", [], "look"),
    row(TERM.handLimit, "The hand's limit", "term", ["hand's limit"], `You keep ${numberWord(t.hand.limit)} cards from one turn to the next, ${numberWord(t.hand.late)} from Act ${t.hand.lateAct}.`, ["The hand's limit counts only as your turn ends: within a turn you can hold more."], "hand-limit"),
    row(TERM.round, "Round", "term", ["rounds?", "this turn"], "Your turn and the hunt's turn after it.", ["What a card says of this turn it means since your turn started."], "round"),
    row(TERM.practised, "Practised", "term", ["practised", "practise"], `A better form of the card. You practise one at a Rest${t.collection ? " or at the cleaners" : ""}.`, ["A card can be practised once.", ...(t.collection ? [`A card practised at the cleaners costs ${t.practice.price} catch, and ${t.practice.more} more each time.`] : [])], t.collection ? "practice" : ""),
    // ---- between fights
    row(TERM.catch, "Catch", "term", ["catch"], "What fights pay, and what the cleaners take.", ["Catch is yours for the whole run."], ""),
    row(TERM.keepsake, "Keepsake", "term", ["keepsakes?"], "A thing Maren keeps for the run. It works in every fight.", ["A keepsake works by itself, and costs nothing."], ""),
    row(TERM.cleaners, "The cleaners", "term", ["the cleaners", "Shops?"], stop.shop, ["You can buy as much as you can pay for at the cleaners."], `stop-shop ${t.collection ? "practice" : "clean-out"}`),
    row(TERM.deeds, "Deeds", "term", ["deeds?"], `A fight's own aims beside the win. Each deed done pays ${t.deedPays} catch when you win.`, (Object.keys(DEED_NAME) as FightDeed[]).map((d) => `The deed ${DEED_NAME[d]} is done if, as you win, ${deedSaid(g, d)}.`), "deeds"),
    // The longer name first, so that "Hard fight" is not read as a Fight.
    row(TERM.hard, "Hard fight", "term", ["Hard fights?"], stop.hard, ["The map shows each Hard fight, so you never walk into it unawares."], "stop-hard"),
    row(TERM.fight, "Fight", "term", ["Fights?"], stop.fight, ["The first stop of every act is a Fight."], "stop-fight"),
    row(TERM.rest, "Rest", "term", ["Rests?"], stop.rest, ["A card you practise at a Rest stays practised for the rest of the run."], "stop-rest"),
    row(TERM.whale, "From the whale", "term", ["From the whale"], stop.whale, ["Every way down Act 1 comes by it.", "You can leave all three."], "stop-whale"),
    row(TERM.treasure, "Treasure", "term", ["Treasures?"], stop.treasure, ["A Treasure costs no catch."], "stop-treasure"),
    row(TERM.unknown, "Unknown", "term", ["Unknowns?"], stop.unknown, ["An Unknown hides no cost, and a way you cannot pay for is not shown."], "stop-unknown"),
    row(TERM.kit, "Friends", "term", ["friends"], "Those you met on the way. They stand beside you in the last fight, against Carmine.", ["Your friends join as the last fight opens, as many as your floor has places for.", "The rest of your friends join as places come free."], ""),
  ];
  const gone = (rule: string | undefined): boolean => rule !== undefined && idle.has(rule.slice(FALL.length + 1));
  // Which of the player's cards a piece on offer works with goes by these words (packages/wiki speaks.ts). Every follower joins, strikes and guards: only a card by which more than one joins is told of there.
  const cardsOf = (is: (c: FallCard) => boolean): string[] => Object.keys(g.content.cards).filter((id) => [cardOf(g, id)].some((c) => c !== null && is(c)));
  const goes = [TERM.sink, TERM.fall, TERM.eat, TERM.gulp, TERM.gulps, TERM.vent, TERM.rise, TERM.young, TERM.guest, TERM.shoal, TERM.stung, TERM.dazzled, TERM.ink, TERM.spent, TERM.fry, TERM.pup, TERM.grows, TERM.grown];
  const kinds: GameTerms["kinds"] = [
    { forms: ["tricks?"], cards: cardsOf((c) => c.kind === "trick") },
    { forms: ["followers?"], cards: cardsOf((c) => c.kind === "follower"), priced: true },
    ...(["glow", "drift", "heat"] as const).map((x) => ({ forms: [`${x[0]!.toUpperCase()}${x.slice(1)} (?:cards?|sources?)`], cards: cardsOf((c) => c.colours.includes(x)) })),
    { forms: ["sources?"], cards: cardsOf((c) => c.kind === "source") },
    { forms: ["leaves your floor", "goes back to your hand"], says: "[Tt]ake (?:a|any number of) followers? (?:back )?to your hand|\\bleaves? and joins? again" },
    { forms: ["(?:followers?|others?) (?:to )?join(?:s|ed)?", "that joined this turn"], says: "\\b(?:fry|pup|Salp|copy|twin) joins?\\b|\\bjoins? (?:again|from|free)\\b" },
  ];
  return { game: "pelagic", goes, kinds, foes: ["kin", "hunter"], terms: terms.flatMap((x) => (gone(x.rules[0]) ? [] : [{ ...x, rules: x.rules.filter((id) => !gone(id)) }])), pages: [...OWN_PAGES, ...UNKNOWN_PAGES], names: thingNames(g), questions: byPage(QUESTIONS, cardQuestions(DECK_CARDS), keepsakeQuestions(g)) };
}

/** Pelagic's terms, read from the pack. */
export const terms: GameTerms = termsOf(game);
