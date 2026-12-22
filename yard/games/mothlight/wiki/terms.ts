// Mothlight's terms (packages/wiki/src/registry.ts): the one list the marked words and their popouts, the wiki in the
// game and the ask box read. Each is a word the cards, the relics, the foes or the pages say with one meaning. The
// questions a player asks about them, each answered in a line a test plays, are questions.ts.
//
// - `short` is the popout, one or two plain sentences. `page` says exactly how it works, one rule a sentence.
// - Every number is read from the game's data (content/economy.ts, content/road.ts, mechanics/wick.ts), never typed.
// - `makes` and `reads` are read from the cards, the relics and the foes (packages/wiki/src/roles.ts).
// - No page here tells a surprise of the game's lead: what a boss becomes when it falls, what the dark water holds, or
//   any foe of Act 2 or after. test/terms.test.ts holds the file to that.
// - The client reads this file, and so does Node: it imports no .tsx.

import type { CardDef, Statuses } from "../../../packages/core/src/index.ts";
import { computeHit, goldRange } from "../../../packages/core/src/index.ts";
import type { AskRule, GameTerm, GameTerms } from "../../../packages/wiki/src/registry.ts";
import { thingNames } from "../../../packages/wiki/src/registry.ts";
import type { RoleOf, RoleReading } from "../../../packages/wiki/src/roles.ts";
import { rolesOf } from "../../../packages/wiki/src/roles.ts";
import { cardKey } from "../content/cards.ts";
import { game } from "../content/index.ts";
import { lanterns } from "../content/relics.ts";
import { road, wreck } from "../content/road.ts";
import { reachOf } from "../mechanics/road.ts";
import { WICK_TUNING, carryRule, flameOf, wickRule } from "../mechanics/wick.ts";

/** Every term's id. A status's is the status's own id: Flame's is `grit`. */
export const T = {
  flame: "grit",
  exposed: "exposed",
  shaken: "shaken",
  bleeding: "bleeding",
  hesitate: "hesitate",
  block: "block",
  energy: "energy",
  wick: "wick",
  lantern: "lantern",
  hit: "hit",
  status: "status",
  attack: "attack",
  skill: "skill",
  habit: "habit",
  junk: "junk",
  pocket: "pocket",
  exhaust: "exhaust",
  played: "played-this-turn",
  turnStart: "start-of-turn",
  turnEnd: "end-of-turn",
  later: "next-turn",
  intent: "intent",
  hand: "hand",
  drawPile: "draw-pile",
  discard: "discard-pile",
  deck: "deck",
  upgrade: "upgrade",
  relic: "relic",
  health: "health",
  gold: "gold",
  chart: "chart",
  fight: "fight",
  hardFight: "hard-fight",
  cove: "cove",
  shop: "shop",
  wreck: "wreck",
  dark: "dark-water",
  beacon: "beacon",
  hard: "hard",
} as const;
export type TermId = (typeof T)[keyof typeof T];

// ---- what makes and reads each term, from the cards' and the relics' own data -----------------------------------------

type Data = Readonly<Record<string, unknown>>;

/** What an effect, a count or a passive says of the terms core does not know. */
function saysOf(value: unknown): RoleOf[] {
  const out: RoleOf[] = [];
  const makes = (term: TermId): void => void out.push({ term, role: "makes" });
  const reads = (term: TermId): void => void out.push({ term, role: "reads" });
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (typeof v !== "object" || v === null) return;
    const o = v as Data;
    if (o["op"] === "gainEnergy" || o["mod"] === "energyPerTurn" || o["mod"] === "energyCarry") makes(T.energy);
    if (o["op"] === "exhaustFromHand") makes(T.exhaust);
    if (o["op"] === "changeIntent" && o["to"] === "hesitate") makes(T.hesitate);
    if (o["op"] === "delay") makes(T.later);
    if (o["count"] === "energy") reads(T.energy);
    if (o["count"] === "exhausted") reads(T.exhaust);
    if (o["count"] === "playedThisTurn") reads(T.played);
    if (o["count"] === "differentStatusesOn" || o["on"] === "statusApplied") reads(T.status);
    if (o["on"] === "turnStart") reads(T.turnStart);
    if (o["on"] === "turnEnd") reads(T.turnEnd);
    Object.values(o).forEach(walk);
  };
  walk(value);
  return out;
}

function ofCard(def: CardDef, tier: number): RoleOf[] {
  if (def.type === "junk") return [];
  const face = tier > 0 ? def.upgraded : def.base;
  // The exhaust keyword sends the card itself there; "Pocket" stays on it.
  const keywords = face.keywords.flatMap((k): RoleOf[] => (k === "exhaust" ? [{ term: T.exhaust, role: "makes" }] : k === "pocket" ? [{ term: T.pocket, role: "makes" }] : []));
  return [...keywords, ...saysOf([face.effect, "passives" in face ? face.passives : []])];
}

/** What of the game makes and reads a term, beside core's own statuses (packages/wiki/src/roles.ts). */
export const reading: RoleReading = {
  block: T.block,
  card: ofCard,
  trophy: (def) => saysOf(def.passives),
  unseen: [
    ...(["pilot", "gale"] as const).map((k) => ({ ref: { kind: "card" as const, id: cardKey(k) }, term: k === "pilot" ? T.flame : T.block, why: "it gives it only with exactly 1 energy left once it is paid for" })),
    { ref: { kind: "card", id: cardKey("kiln") }, term: T.flame, why: "it gives it after the player has chosen what to exhaust" },
    { ref: { kind: "card", id: cardKey("moult") }, term: T.block, why: "it gives it after the player has chosen what to exhaust" },
    { ref: { kind: "card", id: cardKey("tonight") }, term: T.flame, why: "it gives it as the next turn starts" },
    { ref: { kind: "card", id: cardKey("tinder") }, term: T.block, why: "it gives it as a turn starts with 3 cards Exhausted" },
  ],
};
const roles = rolesOf(game, reading);

// ---- the game's numbers and names ----------------------------------------------------------------------------------------

const eco = game.content.economy;
const { spark, carry } = WICK_TUNING;
const card = (key: string): string => game.content.cards[cardKey(key)]!.name;
/**
 * How a player comes by a status: the cards that give it when played and the relics that give it while held, and the foes
 * of Act 1 that put it on them. No foe of a later act is named: nobody has met one yet.
 */
function given(id: string, name: string): string[] {
  const made = roles.made(id);
  const from = (kind: "card" | "trophy" | "foe", on: "you" | "foes"): string[] => made.filter((m) => m.ref.kind === kind && m.on.includes(on)).flatMap((m) => named(kind, m.ref.id));
  const line = (on: "you" | "foes"): string[] => {
    const [play, hold] = [from("card", on), from("trophy", on)];
    const ways = [...(play.length === 0 ? [] : [`play ${and(play, "or")}`]), ...(hold.length === 0 ? [] : [`hold ${and(hold, "or")}`])];
    return ways.length === 0 ? [] : [`To ${on === "you" ? "gain" : "give a foe"} ${name}, ${ways.join(", or ")}.`];
  };
  const foes = from("foe", "you");
  return [...line("you"), ...line("foes"), ...(foes.length === 0 ? [] : [`${and(foes)} ${foes.length === 1 ? "gives" : "give"} you ${name}.`])];
}
function named(kind: "card" | "trophy" | "foe", id: string): string[] {
  const { cards, relics, enemies } = game.content;
  if (kind === "foe") return enemies[id as keyof typeof enemies]!.acts.includes(1) ? [enemies[id as keyof typeof enemies]!.name] : [];
  return [(kind === "card" ? cards[id as keyof typeof cards] : relics[id as keyof typeof relics])!.name];
}
const pct = (bps: number): string => `${bps / 100}%`;
const and = (xs: readonly string[], last = "and"): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} ${last} ${xs.at(-1)!}`);
const NUMBERS = ["no", "one", "two", "three", "four", "five", "six"];
const word = (n: number): string => NUMBERS[n] ?? String(n);
const pays = (tier: "normal" | "elite" | "boss"): string => {
  const { lo, hi } = goldRange(eco, tier);
  return lo < hi ? `${lo} to ${hi}` : `${lo}`;
};
/** What a hit of `n` does with these statuses on either side, by the engine's own sum. */
const NONE = { grit: 0, exposed: 0, shaken: 0, bleeding: 0 } as Statuses;
const hits = (n: number, by: Partial<Statuses>, on: Partial<Statuses> = {}): number => computeHit(n, { ...NONE, ...by } as Statuses, { ...NONE, ...on } as Statuses, true);
const HARD_JUNK = game.content.cards[game.content.hardJunk]!.name;
const WRECK_GOLD = wreck.answers.flatMap((a) => a.does).find((d) => d.do === "gold")!.n;
const MENDED = Math.floor((eco.maxHp * eco.restHeal) / 10000);
const JAR = lanterns[0]!.name;
const RARE = (["common", "uncommon", "rare"] as const).map((r) => ({ card: eco.cardPrice[r], relic: eco.relicPrice[r] }));
const prices = (of: "card" | "relic"): string => and(RARE.map((r) => String(r[of])), "or");
/** One stop kind's word on the chart. */
const stop = (kind: string): string => road.kinds[kind]!.word;

type Row = Omit<GameTerm, "makes" | "reads">;
/** A term whose page opens with its popout's own line, so the page is whole by itself. */
const row = (r: Row): GameTerm => ({ ...r, page: [r.short, ...r.page], makes: roles.makes(r.id), reads: roles.reads(r.id) });

/** The wick's two rules as the engine states them, each a page with a title a player can read. */
export const rules: readonly AskRule[] = [
  { id: "wick.spark", title: "How the wick lights", text: wickRule },
  { id: "wick.carry", title: "How the lantern stays lit", text: carryRule },
];

export const terms: GameTerms = {
  game: "mothlight",
  names: [...thingNames(game), ...game.content.acts.map((a) => a.name)],
  terms: [
    // ---- the wick and the lantern ---------------------------------------------------------------------------------------
    row({
      id: T.flame,
      name: "Flame",
      kind: "status",
      forms: ["Flame"],
      short: "Each one adds 1 damage to every attack hit this fight.",
      page: [
        "It never wears off, and it is gone when the fight ends.",
        `A card that hits several times adds it to each hit: with ${spark} Flame, 3 damage 3 times does ${hits(3, { grit: spark })} each time.`,
        "It is added before Exposed and Shaken change the hit.",
        "Only attack cards use it. Damage from a Habit or a relic doesn't.",
        `To gain it, end your turn with exactly 1 energy: the wick lights, and you gain ${spark}.`,
        `Win a fight with exactly 1 energy left, and the next one starts with ${flameOf(1)}.`,
        ...given(T.flame, "Flame"),
        "A foe can have it too. Then each hit of its attacks does that much more.",
      ],
      rules: ["wick.spark", "wick.carry"],
      glyph: "grit",
      canonical: "attackBonus",
    }),
    row({
      id: T.wick,
      name: "wick",
      kind: "keyword",
      forms: ["(?<=[Tt]he )wick"],
      short: `End your turn with exactly 1 energy and the wick lights: you gain ${spark} Flame.`,
      page: [
        `It can light once a turn. With 0 energy left, or 2 or more, it stays dark.`,
        "It lights as you end your turn, before your Habits work and before any foe acts.",
        `The energy is then gone like the rest, unless you hold the ${JAR}.`,
        "The Flame lasts for the rest of the fight.",
      ],
      rules: ["wick.spark"],
      glyph: "energy",
    }),
    row({
      id: T.lantern,
      name: "lantern",
      kind: "keyword",
      forms: ["[Ll]anterns?"],
      short: `Win a fight with exactly 1 energy left and it stays lit: the next fight starts with ${carry} Flame.`,
      page: [
        `Each win like it in a row adds ${carry} more: ${and([1, 2, 3].map((n) => String(flameOf(n))))} Flame after one, two and three.`,
        "Win with any other energy and it goes out. The next such win starts again from the first.",
        "What counts is the energy you have as the last foe falls, after you have paid for the card.",
        "If the last foe falls after your turn has ended, what counts is the energy you ended it with.",
        `A lit lantern shows more of the chart: ${word(reachOf(1))} rows ahead after one win, and one row more for each win after.`,
        "What it has shown on the chart stays shown when it goes out.",
        "A rest, a shop or a wreck doesn't change it.",
        `The lantern you choose as you set out is a relic (${and(lanterns.map((l) => l.name), "or")}). It works whether your lantern is lit or not.`,
      ],
      rules: ["wick.carry"],
      glyph: "lantern",
    }),
    row({
      id: T.energy,
      name: "energy",
      kind: "keyword",
      forms: ["energy"],
      short: `What cards cost to play. You start each turn with ${eco.energy}.`,
      page: [
        "What you don't use is gone when your turn ends.",
        `With the ${JAR} it is kept, and added to the ${eco.energy} of your next turn, up to ${eco.handCap}.`,
        "A card that counts your energy counts what is left once you have paid for it.",
        `End your turn with exactly 1 and the wick lights. Win the fight with exactly 1 and your lantern stays lit.`,
      ],
      rules: ["wick.spark", "wick.carry"],
      glyph: "energy",
    }),
    // ---- a hit, and what changes it -------------------------------------------------------------------------------------
    row({
      id: T.block,
      name: "Block",
      kind: "keyword",
      forms: ["Block"],
      short: "Absorbs damage before you lose health. Clears at the start of your turn.",
      page: [
        "Each point stops 1 damage and is used up.",
        "It adds up. There is no most.",
        "What is left clears as your next turn starts, before you draw.",
        "It doesn't stop Bleeding.",
        "A foe's Block works the same way. It clears as the foe makes its next move.",
      ],
      rules: [],
      glyph: "guard",
      canonical: "block",
    }),
    row({
      id: T.hit,
      name: "hit",
      kind: "term",
      forms: ["(?<=[Ee]ach |[Ee]very |per |attack )hits?"],
      short: "One blow of an attack. Damage 3 times is 3 hits, and each is worked out by itself.",
      page: [
        "First the attacker's Flame is added. Then Exposed and Shaken change it, and any part of a point is dropped. Then Block takes what it can.",
        "Damage to all enemies is one hit on each of them.",
        "If the foe you aim at falls, the hits still to come at it are lost.",
      ],
      rules: [],
      glyph: "hit",
    }),
    row({
      id: T.exposed,
      name: "Exposed",
      kind: "status",
      forms: ["Exposed"],
      short: "Takes 50% more damage from attacks. More stacks extend the effect.",
      page: [
        `A hit of 8 does ${hits(8, {}, { exposed: 1 })}. Part of a point is dropped: a hit of 5 does ${hits(5, {}, { exposed: 1 })}.`,
        "Two stacks don't add more damage. They last longer.",
        "A foe loses 1 stack each time the foes have acted. One you have just put on isn't counted that turn, so 1 Exposed lasts this turn and your next.",
        "You lose 1 of your own as you end your turn, before the foes act.",
        "It counts for hits of attack cards and for foes' attacks. Bleeding, Habits and relics do the damage they say.",
        "If you are Shaken and the foe is Exposed, the two cancel out.",
        ...given(T.exposed, "Exposed"),
      ],
      rules: [],
      glyph: "exposed",
      canonical: "takeMore",
    }),
    row({
      id: T.shaken,
      name: "Shaken",
      kind: "status",
      forms: ["Shaken"],
      short: "Attacks deal a third less damage. More stacks extend the effect.",
      page: [
        `A hit of 9 does ${hits(9, { shaken: 1 })}. Part of a point is dropped: a hit of 10 does ${hits(10, { shaken: 1 })}.`,
        "Two stacks don't take more off. They last longer.",
        "A foe loses 1 stack each time the foes have acted, so 1 Shaken covers its next move.",
        "You lose 1 of your own as you end your turn.",
        "Flame is added first, and the third is taken off after.",
        ...given(T.shaken, "Shaken"),
      ],
      rules: [],
      glyph: "shaken",
      canonical: "dealLess",
    }),
    row({
      id: T.bleeding,
      name: "Bleeding",
      kind: "status",
      forms: ["Bleeding"],
      short: "Loses 1 health per stack at turn start, then sheds 1 stack. Ignores Block.",
      page: [
        "So 4 Bleeding does 4, then 3, then 2, then 1: 10 in all.",
        "A foe bleeds just before it makes its move. If that fells it, the move never comes.",
        "You bleed as your turn starts.",
        "Stacks add up. Flame, Exposed and Shaken don't change what it does.",
        ...given(T.bleeding, "Bleeding"),
      ],
      rules: [],
      glyph: "bleeding",
      canonical: "damageOverTime",
    }),
    row({
      id: T.hesitate,
      name: "Hesitate",
      kind: "keyword",
      forms: ["Hesitates?"],
      short: "The enemy skips its next move.",
      page: [
        "The move over its head is lost, not put off: next turn it shows the one after it.",
        "It still bleeds, and its Block still clears.",
      ],
      rules: [],
      glyph: "hesitate",
    }),
    row({
      id: T.status,
      name: "status",
      kind: "term",
      forms: ["status(?:es)?"],
      short: "Flame, Exposed, Shaken or Bleeding. Each is a number under you or a foe.",
      page: [
        "The same status put on again adds to the number.",
        "Every status is gone when the fight ends.",
        "A card that counts different statuses counts kinds, whatever their numbers. A foe's own Flame is one of them.",
      ],
      rules: [],
    }),
    // ---- the cards ------------------------------------------------------------------------------------------------------
    row({
      id: T.attack,
      name: "attack",
      kind: "term",
      forms: ["[Aa]ttack cards?"],
      short: "Each hit benefits from Flame and can be changed by Exposed or Shaken.",
      page: ["A card is an attack if it deals damage, or if it puts a status on the one foe you aim it at.", "After you play it, it goes to the discard pile unless it exhausts.", "Its damage set for next turn counts as an attack too."],
      rules: [],
      glyph: "hit",
    }),
    row({
      id: T.skill,
      name: "skill",
      kind: "term",
      forms: ["[Ss]kill cards?"],
      short: "After you play it, it goes to the discard pile unless it exhausts.",
      page: ["A skill deals no damage. It gives you Block, cards, energy or Flame, or does something to every foe."],
      rules: [],
      glyph: "guard",
    }),
    row({
      id: T.habit,
      name: "Habit",
      kind: "keyword",
      forms: ["Habits?"],
      short: "Stays in play for the rest of this fight.",
      page: [
        "Some of it happens once, as you play it. The line with a time in it works again every time: at the start of your turn, at the end of it, or whenever something happens.",
        "It leaves your hand for good this fight, and is back in your deck for the next.",
        "It is not Exhausted, and cards that count Exhausted cards don't count it.",
        "Play the same Habit twice and both work.",
        "Its damage is no attack: Flame, Exposed and Shaken don't change it.",
      ],
      rules: [],
      glyph: "habit",
      canonical: "power",
    }),
    row({
      id: T.junk,
      name: "junk",
      kind: "term",
      forms: ["[Jj]unk"],
      short: "Cannot be played. You can still choose it to put back or exhaust.",
      page: [
        `${card("shadow")} is put in your draw pile by some foes and leaves your deck when the fight ends.`,
        `${HARD_JUNK} stays in your deck, and the shop can't take it out.`,
        "It counts as one of the cards you draw and hold, and it goes to the discard pile with the rest of your hand.",
      ],
      rules: [],
      glyph: "junk",
    }),
    row({
      id: T.pocket,
      name: "Pocket",
      kind: "keyword",
      forms: ["Pocket"],
      short: "Keep this card in your hand when your turn ends.",
      page: [`You still draw ${word(game.content.tuning.draw)} cards next turn.`, "You can keep it turn after turn. It counts toward the most your hand can hold."],
      rules: [],
      canonical: "retain",
    }),
    row({
      id: T.exhaust,
      name: "Exhaust",
      kind: "keyword",
      forms: ["Exhaust(?:ed|s)?", "exhausts?"],
      short: "Set the card aside for the rest of this fight.",
      page: [
        "It can't be drawn again until the next fight, where it is back in your deck.",
        "A card with Exhaust is set aside once it has done all it says, so it doesn't count itself.",
        "Cards you exhaust from your hand count at once, for the rest of the same card too.",
        "When a card says up to 2, you may choose fewer, or none.",
        "Any card in your hand will do, junk too.",
      ],
      rules: [],
      glyph: "exhausted",
      canonical: "exhaust",
    }),
    row({
      id: T.played,
      name: "played this turn",
      kind: "term",
      forms: ["played (?:this turn|no cards this turn|\\d+ or more cards this turn)"],
      short: "The cards you have played since your turn started. The one you are playing doesn't count itself.",
      page: ["It counts every card, Habits and cards that Exhaust too.", "It starts from 0 each turn.", `You can play ${eco.playsPerTurn!.limit} cards in a turn at most.`],
      rules: [],
    }),
    // ---- the turn -------------------------------------------------------------------------------------------------------
    row({
      id: T.turnStart,
      name: "start of your turn",
      kind: "term",
      forms: ["start of your turn", "start of each fight"],
      short: `Your Block clears, your energy is ${eco.energy} again and you draw ${game.content.tuning.draw} cards.`,
      page: [
        "In order: your Block clears, you bleed, your energy comes back, you draw, your relics work, your Habits work, and then what a card set for this turn.",
        `On turn 1 the Flame of a lit lantern comes first.`,
        "What says “at the start of each fight” happens once, on turn 1, after you have drawn.",
      ],
      rules: [],
    }),
    row({
      id: T.turnEnd,
      name: "end of your turn",
      kind: "term",
      forms: ["[Ee]nd (?:of )?your turn"],
      short: "The wick lights if you have exactly 1 energy. Then the foes make the moves they show.",
      page: [
        "In order: the wick, your Habits, then your hand goes to the discard pile, all but Pocket cards.",
        "Your own Exposed and Shaken drop by 1, and the energy you didn't use is gone.",
        "Then the foes act, from left to right. Each one's Block clears, it bleeds, and it makes its move.",
      ],
      rules: ["wick.spark"],
    }),
    row({
      id: T.later,
      name: "next turn",
      kind: "term",
      forms: ["[Nn]ext turn(?=,)"],
      short: "It happens as your next turn starts, after you have drawn.",
      page: [
        `Energy comes on top of the ${eco.energy} you get, and cards on top of the ${game.content.tuning.draw} you draw.`,
        "Block set for next turn comes after the old Block has cleared, so it is there for that whole turn.",
        "It happens once, in the order you played the cards.",
        "Damage set for next turn still counts as an attack. It uses the Flame you have then.",
        "If the fight ends first, it is lost.",
      ],
      rules: [],
      glyph: "later",
    }),
    row({
      id: T.intent,
      name: "intent",
      kind: "term",
      forms: ["intents?"],
      short: "The move a foe will make when you end your turn, shown over its head.",
      page: [
        "The number is the damage of each hit, with its Flame and Shaken, and your Exposed, counted in. Your Block is not.",
        "Foes act from left to right.",
        "Each foe makes its moves in order, and then starts again. Its page lists them.",
      ],
      rules: [],
    }),
    // ---- where the cards are ----------------------------------------------------------------------------------------------
    row({
      id: T.hand,
      name: "hand",
      kind: "term",
      forms: ["(?<=your )hand"],
      short: `The cards you can play now. You draw ${game.content.tuning.draw} each turn and can hold ${eco.handCap}.`,
      page: [`At ${eco.handCap} cards you stop drawing. The cards you would have drawn stay on the draw pile.`, "When your turn ends, your hand goes to the discard pile, all but Pocket cards."],
      rules: [],
    }),
    row({
      id: T.drawPile,
      name: "draw pile",
      kind: "term",
      forms: ["draw pile"],
      short: "The cards you will draw from, face down. When it is empty, the discard pile is shuffled into it.",
      page: [
        "Your whole deck is shuffled into it as a fight starts.",
        "If you still have cards to draw when it runs out, you go on drawing after the shuffle.",
        "Exhausted cards and Habits in play are not shuffled in.",
        "A card you put on top is the next one you draw.",
      ],
      rules: [],
      glyph: "draw",
    }),
    row({
      id: T.discard,
      name: "discard pile",
      kind: "term",
      forms: ["discard pile"],
      short: "Where cards go after you play them, and your hand when your turn ends.",
      page: ["When the draw pile is empty and you have cards to draw, it is shuffled into a new draw pile."],
      rules: [],
      glyph: "discard",
    }),
    row({
      id: T.deck,
      name: "deck",
      kind: "term",
      forms: ["(?<=[Yy]our )deck"],
      short: `Every card you own. You start with ${game.content.starterDeck.length}.`,
      page: [
        "After a fight you may add a card to it, or none.",
        `A shop takes a card out of it for gold.`,
        `On Hard it starts with ${HARD_JUNK} in it too.`,
      ],
      rules: [],
      glyph: "deck",
    }),
    row({
      id: T.upgrade,
      name: "upgrade",
      kind: "term",
      forms: ["[Uu]pgraded?", "[Uu]pgrades"],
      short: "A better version of a card, with a + after its name. A cove upgrades one card.",
      page: [
        "Each card can be upgraded once, for the rest of the run.",
        "Right-click a card to see what it becomes. On a touch screen, hold it.",
        `A card you are offered may be upgraded already: ${pct(eco.upgradedOfferByAct[1]!)} of them in Act 2 and ${pct(eco.upgradedOfferByAct[2]!)} in Act 3.`,
      ],
      rules: [],
      glyph: "upgrade",
      canonical: "upgrade",
    }),
    // ---- the crossing -----------------------------------------------------------------------------------------------------
    row({
      id: T.relic,
      name: "relic",
      kind: "term",
      forms: ["[Rr]elics?"],
      short: "A thing that works in every fight for the rest of the run. You can hold any number.",
      page: [
        `You choose a lantern as you set out: ${and(lanterns.map((l) => l.name), "or")}.`,
        `A hard fight offers ${word(eco.eliteRelicOffer)}, a wreck two, and a shop sells ${word(eco.fence.relics)}.`,
        `A boss leaves ${word(eco.offerSize)} that are found nowhere else, and you take one.`,
        "You never find one you hold already.",
      ],
      rules: [],
      glyph: "relic",
      canonical: "relic",
    }),
    row({
      id: T.health,
      name: "health",
      kind: "term",
      forms: ["max health", "Health"],
      short: "At 0 the run is over. A foe falls when its own is gone.",
      page: [
        `You start with ${eco.maxHp}. It isn't filled up between fights.`,
        `You heal ${eco.healAfterCase.regular} after each fight, ${pct(eco.restHeal)} of your max health when you rest at a cove, and ${pct(eco.bossHealMissing.regular)} of what you have lost after a boss.`,
        `On Hard a fight heals ${eco.healAfterCase.hard === 0 ? "nothing" : eco.healAfterCase.hard}, and a boss ${pct(eco.bossHealMissing.hard)} of what you have lost.`,
      ],
      rules: [],
      glyph: "health",
    }),
    row({
      id: T.gold,
      name: "gold",
      kind: "term",
      forms: ["gold"],
      short: "You win it in fights and spend it at a shop.",
      page: [`You set out with ${eco.startGold}.`, `A fight pays ${pays("normal")}, a hard fight ${pays("elite")} and a boss ${pays("boss")}.`, `A wreck has ${WRECK_GOLD}, if you leave its relics.`],
      rules: [],
      glyph: "gold",
      canonical: "gold",
    }),
    row({
      id: T.chart,
      name: "chart",
      kind: "term",
      forms: ["(?<=[Tt]he )chart"],
      short: `The sea between you and the next beacon: ${word(road.rows)} rows of stops, and then the beacon.`,
      page: [
        "You sail to one stop in each row. The lines show where you can go from the stop you are at.",
        "You can look at it at any time.",
        `Every chart starts with a fight, and the last stop before the beacon is a cove.`,
        `Stops marked ${stop("dark")} hide what they are until you get there, or until a lit lantern shows them.`,
      ],
      rules: [],
      glyph: "map",
      canonical: "map",
    }),
    row({
      id: T.fight,
      name: "fight",
      kind: "term",
      forms: ["(?<=[Aa]fter (?:a|each) )fight"],
      short: "Beat every foe to win it.",
      page: [
        `It pays ${pays("normal")} gold and offers ${word(eco.offerSize)} cards. Take one, or none.`,
        `You heal ${eco.healAfterCase.regular} after it, and nothing on Hard.`,
        "Win it with exactly 1 energy left and your lantern stays lit.",
        "Block, Flame, other statuses and Exhausted cards are over with the fight. Lost health is not.",
      ],
      rules: ["wick.carry"],
    }),
    row({
      id: T.hardFight,
      name: "hard fight",
      kind: "term",
      forms: ["[Hh]ard fights?"],
      short: "A stronger foe, and a better prize: a relic.",
      page: [
        `It offers ${word(eco.eliteRelicOffer)} relics, and you take one.`,
        `It pays ${pays("elite")} gold, and its card offer has more uncommon and rare cards.`,
        `None stands in the first ${word(road.spacing!.from!["hard"]!)} rows of a chart.`,
      ],
      rules: [],
      glyph: "elite",
      canonical: "elite",
    }),
    row({
      id: T.cove,
      name: "cove",
      kind: "term",
      forms: ["[Cc]oves?"],
      short: "A quiet stop. Rest to heal, or upgrade a card.",
      page: [
        `Resting heals ${pct(eco.restHeal)} of your max health: ${MENDED} with ${eco.maxHp}.`,
        `Or make ${word(eco.studyUpgrades)} card better, for the rest of the run.`,
        "You do one of the two, then sail on.",
        "Your lantern stays as it is.",
      ],
      rules: [],
      glyph: "rest",
      canonical: "restSite",
    }),
    row({
      id: T.shop,
      name: "shop",
      kind: "term",
      forms: ["[Ss]hops?"],
      short: "Spend gold on cards and relics, or burn a card out of your deck.",
      page: [
        `It has ${word(eco.fence.cards)} cards and ${word(eco.fence.relics)} relics. Buy as many as you can pay for.`,
        `A card costs ${prices("card")} gold, by how rare it is. A relic costs ${prices("relic")}.`,
        `Burning a card takes it out of your deck for good. It costs ${eco.removal.base} the first time and ${eco.removal.step} more each time after, once a visit.`,
        `It won't burn ${HARD_JUNK}, or your last attack.`,
      ],
      rules: [],
      glyph: "gold",
      canonical: "shop",
    }),
    row({
      id: T.wreck,
      name: "wreck",
      kind: "term",
      forms: ["[Ww]recks?"],
      short: "A stop with no fight. Take one thing from it.",
      page: [`There are two relics and ${WRECK_GOLD} gold. You see both relics before you choose.`, "A chart has one at most."],
      rules: [],
      glyph: "relic",
    }),
    row({
      id: T.dark,
      name: "dark water",
      kind: "term",
      forms: ["[Dd]ark water"],
      short: "Something waits there. A lit lantern shows what it is before you sail to it.",
      page: [
        `The lantern shows ${word(reachOf(1))} rows ahead after one win with exactly 1 energy left, and one row more for each such win after.`,
        "With your lantern out, you find out when you get there.",
      ],
      rules: [],
      glyph: "unknown",
    }),
    row({
      id: T.beacon,
      name: "beacon",
      kind: "term",
      forms: ["[Bb]eacons?", "[Bb]oss(?:es)?"],
      short: "The last stop of a chart, where a boss waits. Beat it and the beacon is lit.",
      page: [
        `There are ${word(game.content.acts.length)}, one at the end of each act. Light them all and you have won.`,
        `It pays ${pays("boss")} gold, one of ${word(eco.offerSize)} rare cards and one of ${word(eco.offerSize)} relics found nowhere else. The last one ends the run instead.`,
        `Before the next act you heal ${pct(eco.bossHealMissing.regular)} of the health you have lost, or ${pct(eco.bossHealMissing.hard)} on Hard.`,
        "Win it with exactly 1 energy left and your lantern is lit for the next act.",
      ],
      rules: ["wick.carry"],
      glyph: "last",
      canonical: "boss",
    }),
    row({
      id: T.hard,
      name: "Hard",
      kind: "term",
      forms: ["Hard(?! fight)"],
      short: `Tougher foes, less healing, and ${HARD_JUNK} in your deck.`,
      page: [
        "Every foe has more health, and from Act 2 on their hits do more.",
        `A fight heals nothing. On Regular it heals ${eco.healAfterCase.regular}.`,
        `After a boss you heal ${pct(eco.bossHealMissing.hard)} of the health you have lost. On Regular it is ${pct(eco.bossHealMissing.regular)}.`,
        `You start with one ${HARD_JUNK}: a card you can't play and can't burn at a shop.`,
      ],
      rules: [],
    }),
  ],
};
