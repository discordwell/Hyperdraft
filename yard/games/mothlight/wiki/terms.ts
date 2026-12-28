// Mothlight's terms (packages/wiki/src/registry.ts): the one list the marked words and their popouts, the wiki in the
// game and the ask box read. Each is a word the cards, the relics, the foes or the pages say with one meaning. The
// questions a player asks about them, each answered in a line, are questions.ts.
//
// - `short` is the popout, one or two plain sentences. `page` says exactly how it works, one rule a sentence.
// - Every number is read from the game's data (content/economy.ts, content/road.ts, mechanics/wick.ts), never typed.
// - `makes` and `reads` are read from the cards, the relics and the foes (packages/wiki/src/roles.ts).
// - No page here tells a surprise of the game's lead: what a boss becomes when it falls, what an answer in the dark
//   water gives, or any foe of Act 2 or after. test/wiki.test.ts holds the file to that.
// - The client reads this file, and so does Node: it imports no .tsx.

import type { CardDef, StaticMod, Statuses, Trigger } from "../../../packages/core/src/index.ts";
import { cardTextAt, computeHit, dealsOf, goldRange } from "../../../packages/core/src/index.ts";
import type { AskRule, GameTerm, GameTerms, Ref } from "../../../packages/wiki/src/registry.ts";
import { thingNames } from "../../../packages/wiki/src/registry.ts";
import type { RoleOf, RoleReading } from "../../../packages/wiki/src/roles.ts";
import { coreRoles, makerLines, rolesOf } from "../../../packages/wiki/src/roles.ts";
import { cardKey } from "../content/cards.ts";
import { game } from "../content/index.ts";
import { lanterns } from "../content/relics.ts";
import { buttons } from "../content/economy.ts";
import { BED, SALE, road, wreck } from "../content/road.ts";
import type { CardData, CountOf, Does, Happened, Rule } from "../mechanics/kinds.ts";
import { WICK } from "../mechanics/kinds.ts";
import { reachOf } from "../mechanics/road.ts";
import { WICK_TUNING, beaconRule, carryRule, darkRule, flameOf, unarmedRule, wickRule } from "../mechanics/wick.ts";
import { QUESTIONS } from "./questions.ts";

/** Every term's id. A status's is the status's own id: Flame's is `grit`. */
export const T = {
  flame: "grit",
  exposed: "exposed",
  shaken: "shaken",
  bleeding: "bleeding",
  mark: "mark",
  block: "block",
  energy: "energy",
  wick: "wick",
  catches: "wick-catches",
  lantern: "lantern",
  light: "light",
  hit: "hit",
  hesitate: "loses-its-move",
  attack: "attack",
  skill: "skill",
  power: "power",
  junk: "junk",
  firefly: "firefly",
  shadow: "shadow",
  soot: "soot",
  stays: "stays",
  burn: "burn",
  twice: "happens-twice",
  free: "costs-nothing",
  spend: "spend-all-but-1",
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
  gold: "buttons",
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
type Says = readonly Omit<RoleOf, "on" | "way">[];
const makes = (...terms: TermId[]): Says => terms.map((term) => ({ term, role: "makes" }));
const reads = (...terms: TermId[]): Says => terms.map((term) => ({ term, role: "reads" }));
const MARKS = [T.bleeding, T.exposed, T.shaken] as const;
/** Marks one foe holds, given to others: no way to put the first one on. */
const passes = MARKS.map((term): RoleOf => ({ term, role: "makes", on: "foes", way: "passes" }));

/** What the lantern's own rules (mechanics/kinds.ts) make and read, by their names in the data. */
const DOES: Readonly<Partial<Record<Does, readonly RoleOf[]>>> = {
  catch: makes(T.catches), spend: makes(T.spend),
  burn: makes(T.burn), burnUpTo: makes(T.burn), burnHand: makes(T.burn), burnTop: makes(T.burn),
  firefly: makes(T.firefly), brighter: reads(T.firefly), shadow: makes(T.shadow),
  cover: makes(T.light), putOut: reads(T.light),
  drop: reads(T.block), lose: reads(T.flame), raft: reads(T.block), wave: reads(T.block), decoy: reads(T.flame), sip: reads(T.flame), debt: reads(T.energy), eat: [...makes(T.block), ...reads(T.block)], eatAll: [...makes(T.block), ...reads(T.block)], misses: reads(T.hit), dazzles: [{ term: T.flame, role: "makes", on: "you", way: "puts" }, ...reads(T.hit)], calm: reads(T.block, T.stays),
  bleed: reads(T.bleeding), bleedAll: reads(T.bleeding),
  // Drift Net gives what you had, so neither names a way of its own to come by one.
  giveAll: makes(T.mark, ...MARKS), spread: [...makes(T.mark), ...passes],
  sting: [...makes(T.mark), { term: T.bleeding, role: "makes", on: "foes", way: "puts" }],
  twice: makes(T.twice), spring: reads(T.later),
};
const COUNTS: Readonly<Partial<Record<CountOf, readonly RoleOf[]>>> = {
  spark: reads(T.energy), near: reads(T.energy), caught: reads(T.catches), nth: reads(T.catches),
  burnt: reads(T.burn), burntCards: reads(T.burn), burnedBy3: reads(T.burn), firefly: reads(T.firefly),
  lights: reads(T.light), keeper: reads(T.light, T.flame), out: reads(T.light),
  dropped: reads(T.block), stayed: reads(T.stays), doubled: reads(T.stays), lines: reads(T.later),
  hand: reads(T.hand), lacks: reads(T.hand), pile: reads(T.drawPile), pileEmpty: reads(T.drawPile), deck: reads(T.deck),
  sips: reads(T.flame), sippable: reads(T.flame), bare: reads(T.block),
  allBleeding: reads(T.bleeding), came: reads(T.flame), brighter: reads(T.firefly), free: reads(T.free), lastPlays: reads(T.played),
};
const ANSWERS: Readonly<Partial<Record<Happened, readonly RoleOf[]>>> = {
  catch: reads(T.catches), empty: reads(T.energy), burned: reads(T.burn), marked: reads(T.mark), flame: reads(T.flame),
  block: reads(T.block), cardBlock: reads(T.block), played: reads(T.played), free: reads(T.free), dusk: reads(T.turnEnd),
};
const HOLDS: Readonly<Partial<Record<Rule, readonly RoleOf[]>>> = {
  asOne: reads(T.energy, T.catches), boats: makes(T.free, T.burn), third: makes(T.twice), red: reads(T.bleeding), waves: reads(T.later),
  neverLit: reads(T.lantern), fee: makes(T.light), stone: makes(T.light), star: reads(T.light), reading: reads(T.light), porch: [...reads(T.light), ...makes(T.free)],
  ashpan: [...makes(T.burn), ...reads(T.soot, T.shadow)], gaff: [...reads(T.mark), ...makes(...MARKS)], dial: reads(T.later), chart: makes(T.soot), candle: makes(T.twice),
  whale: [{ term: T.flame, role: "makes", on: "you", way: "puts" }, { term: T.block, role: "reads" }],
  // The Old Cork, the Oilskin Bag and the Harbour Wall are left out: a page would then say what goes with them, which is for the player to find (the owner, 2026-12-28).
  snuffer: [{ term: T.flame, role: "makes", on: "you", way: "puts" }],
  ballast: reads(T.free), grate: [...makes(T.burn, T.flame), ...reads(T.hand)], glass: reads(T.flame), chain: makes(T.block), bullseye: reads(T.flame, T.energy),
};

/** What an effect, a count or a passive says of the terms core does not know. */
function saysOf(value: unknown): RoleOf[] {
  const out: RoleOf[] = [];
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (typeof v !== "object" || v === null) return;
    const o = v as Data;
    if (o["op"] === "gainEnergy" || o["mod"] === "energyPerTurn" || o["mod"] === "energyCarry") out.push(...makes(T.energy));
    if (o["op"] === "takeGrit") out.push({ term: T.flame, role: "makes", on: "you", way: "puts" }, ...reads(T.flame));
    if (o["op"] === "changeIntent" && o["to"] === "hesitate") out.push(...makes(T.hesitate));
    if (o["op"] === "delay") out.push(...makes(T.later));
    if (o["op"] === "applyStatus" && (MARKS as readonly unknown[]).includes(o["status"])) out.push(...makes(T.mark));
    if (o["op"] === "mech") out.push(...(DOES[o["ev"] as Does] ?? []));
    if (o["count"] === "mech") out.push(...(COUNTS[o["of"] as CountOf] ?? []));
    if (o["on"] === "mech") out.push(...(ANSWERS[o["ev"] as Happened] ?? []));
    if (o["mod"] === "mech") out.push(...(HOLDS[o["of"] as Rule] ?? []));
    if (o["mod"] === "endOfTurnKeep") out.push(...makes(T.stays));
    if (o["mod"] === "statusesStay") out.push(...reads(T.mark));
    if (o["count"] === "energy") out.push(...reads(T.energy));
    if (o["count"] === "exhausted") out.push(...reads(T.burn));
    if (o["count"] === "playedThisTurn") out.push(...reads(T.played));
    if (o["count"] === "differentStatusesOn") out.push(...reads(T.mark));
    if (o["on"] === "turnStart") out.push(...reads(T.turnStart));
    if (o["on"] === "turnEnd") out.push(...reads(T.turnEnd));
    Object.values(o).forEach(walk);
  };
  walk(value);
  return out;
}

function ofCard(def: CardDef, tier: number): RoleOf[] {
  if (def.type === "junk") return [];
  const face = tier > 0 ? def.upgraded : def.base;
  const keywords = face.keywords.flatMap((k) => (k === "exhaust" ? makes(T.burn) : k === "pocket" ? makes(T.stays) : []));
  const side = (def.mech?.[WICK] as unknown as CardData | undefined)?.sides[tier > 0 ? 1 : 0];
  // What it does when it burns, and what brings its cost down.
  const own = side === undefined ? [] : [...coreRoles(side.whenBurns ?? [], game, "you", T.block), ...saysOf([side.whenBurns ?? [], side.less ?? []]), ...(side.whenBurns === undefined ? [] : reads(T.burn)), ...(side.less === undefined ? [] : makes(T.free))];
  // Held as the fight is won (kinds.ts `Held`).
  const held: RoleOf[] = side?.held === undefined ? [] : [...makes(T.light), ...(side.held.least > 0 ? reads(T.energy) : [])];
  return [...keywords, ...own, ...held, ...saysOf([face.effect, "passives" in face ? face.passives : []])];
}

/** What of the game makes and reads a term, beside core's own statuses (packages/wiki/src/roles.ts). */
export const reading: RoleReading = {
  block: T.block,
  card: ofCard,
  trophy: (def) => saysOf(def.passives),
  unseen: [
    ...(["feed", "kiln"] as const).map((k) => ({ ref: { kind: "card" as const, id: cardKey(k) }, term: T.flame, why: "it gives it after the player has chosen what to burn" })),
    { ref: { kind: "card", id: cardKey("moult") }, term: T.block, why: "it gives it after the player has chosen what to burn" },
    { ref: { kind: "card", id: cardKey("tonight") }, term: T.flame, why: "it gives it as the next turn starts" },
    { ref: { kind: "card", id: cardKey("breakers") }, term: T.block, why: "upgraded, it gives it back as the next turn starts" },
    { ref: { kind: "card", id: cardKey("anchor") }, term: T.block, why: "it gives it when Flame comes, which the probe's one play doesn't bring" },
  ],
};
const roles = rolesOf(game, reading);

// ---- the game's numbers and names ----------------------------------------------------------------------------------------

const eco = game.content.economy;
const { spark, carry, more } = WICK_TUNING;
const cardOf = (key: string): CardDef => game.content.cards[cardKey(key)]!;
const card = (key: string): string => cardOf(key).name;
/**
 * The relics that do something, each with its number, found by what they do and not by their keys: the lead changes the
 * relics, and a line here goes with the relic it tells of.
 */
type Found = { readonly name: string; readonly n: number };
const found = (does: (x: StaticMod | Trigger) => number | null): readonly Found[] =>
  Object.values(game.content.relics).flatMap((d) => {
    const n = [...d.passives.statics, ...d.passives.triggers].map(does).find((x) => x !== null);
    return n == null ? [] : [{ name: d.name, n }];
  });
const ruled = (of: Rule): readonly Found[] => found((x) => ("mod" in x && x.mod === "mech" && x.of === of ? x.n : null));
/** A line for each of them, and none where no relic does it. */
const each = (xs: readonly Found[], line: (name: string, n: number) => string): string[] => xs.map((x) => line(x.name, x.n));
const RELICS = {
  asOne: ruled("asOne"),
  fee: ruled("fee"),
  neverLit: ruled("neverLit"),
  star: ruled("star"),
  stone: ruled("stone"),
  gaff: ruled("gaff"),
  candle: ruled("candle"),
  keepsEnergy: found((x) => ("mod" in x && x.mod === "energyCarry" ? x.cap : null)),
  /** 0: on foes alone. */
  marksStay: found((x) => ("mod" in x && x.mod === "statusesStay" ? (x.side === undefined ? 1 : 0) : null)),
  /** 0: the leftmost card alone. */
  keepsHand: found((x) => ("mod" in x && x.mod === "endOfTurnKeep" ? (x.which === "all" ? 1 : 0) : null)),
  heals: found((x) => ("on" in x && x.on === "caseClosed" ? (x.effect.flatMap((o) => (o.op === "heal" && typeof o.amount === "number" ? [o.amount] : []))[0] ?? null) : null)),
} as const;
const DRAW = game.content.tuning.draw;
const fireflySays = cardTextAt({ game, combat: null }, cardOf("firefly"), 0);

/**
 * How a player comes by a status, in the lines the kit writes from the data (roles.ts `makerLines`). Of the foes only those
 * of Act 1 are named: nobody has met one of a later act yet.
 */
function given(id: string, name: string): string[] {
  const made = roles.made(id).filter((m) => m.ref.kind !== "foe" || named(m.ref).length > 0);
  return makerLines(name, made, (ref) => `${ref.kind === "card" ? "play " : ref.kind === "trophy" ? "hold " : ""}${named(ref)[0]!}`).map((line) => ["play", "hold"].reduce(once, line));
}
/** A list says its verb once: "play Hush or Dead Calm", never "play Hush or play Dead Calm". */
function once(line: string, verb: string): string {
  let said = false;
  return line.replaceAll(`${verb} `, (v) => (said ? "" : ((said = true), v)));
}
function named({ kind, id }: Ref): string[] {
  const { cards, relics, enemies } = game.content;
  if (kind === "foe") return enemies[id as keyof typeof enemies]!.acts.includes(1) ? [enemies[id as keyof typeof enemies]!.name] : [];
  return [(kind === "card" ? cards[id as keyof typeof cards] : relics[id as keyof typeof relics])!.name];
}
const costOf = (key: string): number => { const d = cardOf(key); return d.type === "junk" ? 0 : d.base.cost; };
/** The cards and relics that answer something of the lantern's own, by its name in their data. */
function readersOn(ev: Happened): string {
  const answers = (v: unknown): boolean => (Array.isArray(v) ? v.some(answers) : typeof v === "object" && v !== null && ((v as Data)["on"] === "mech" && (v as Data)["ev"] === ev || Object.values(v).some(answers)));
  return and([...Object.values(game.content.cards), ...Object.values(game.content.relics)].filter(answers).map((d) => d.name));
}
/** The names of what makes or reads a term. */
const makers = (id: TermId, last?: string): string => and(roles.makes(id).flatMap(named), last);
const readers = (id: TermId, last?: string): string => and(roles.reads(id).flatMap(named), last);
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
/** What a warm bed asks for what it heals. */
const BED_SAYS = `${buttons(BED.asks)} for each ${BED.for} health`;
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
  { id: "wick.dark", title: "What the dark does", text: darkRule },
  { id: "wick.beacon", title: "What a beacon takes", text: beaconRule },
  { id: "wick.unarmed", title: "When every striking card has burned", text: unarmedRule },
];

export const terms: GameTerms = {
  game: "mothlight",
  names: [...thingNames(game), ...game.content.acts.map((a) => a.name)],
  // Which of the player's cards a piece on offer works with goes by these words (packages/wiki speaks.ts).
  goes: [T.flame, T.exposed, T.shaken, T.bleeding, T.mark, T.block, T.firefly, T.stays, T.burn, T.light, T.catches],
  kinds: [
    { forms: ["[Aa]ttack cards?"], types: ["attack"] },
    { forms: ["[Ss]kill cards?"], types: ["skill"] },
    { forms: ["Powers?"], types: ["habit"] },
    { forms: ["(?:thing|[Ee]verything)(?: you)? set for next turn"], says: "[Nn]ext turn" },
  ],
  terms: [
    // ---- the wick and the lantern ---------------------------------------------------------------------------------------
    row({
      id: T.flame,
      name: "Flame",
      kind: "status",
      forms: ["Flame"],
      short: "Each one adds 1 damage to every attack hit this fight.",
      page: [
        "It adds up, and there is no most. It never wears off, and it is gone when the fight ends.",
        `A card that hits several times adds it to each hit: with ${spark} Flame, 3 damage 3 times does ${hits(3, { grit: spark })} each time.`,
        "It is added before Exposed and Shaken change the hit.",
        "Every card's damage takes it, and so does damage a card sets for next turn. Damage from a Power or a relic is the number written.",
        `To gain it, end your turn with exactly 1 energy: the wick lights, and you gain ${spark}.`,
        `A lit lantern gives you ${carry} as a fight starts, and ${more} more for each light after the first.`,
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
        "It can light once a turn, as you end it. With any other energy it stays dark.",
        `With ${card("smoulder")}, 0 energy counts as 1.`,
        ...each(RELICS.asOne, (it, n) => `With the ${it}, ${n} does.`),
        "It lights before anything else that happens at the end of your turn, so that counts the new Flame.",
        "The energy is then gone like the rest.",
        ...each(RELICS.keepsEnergy, (it) => `The ${it} keeps it.`),
        "The Flame lasts for the rest of the fight.",
      ],
      rules: ["wick.spark"],
      glyph: "energy",
    }),
    row({
      id: T.catches,
      name: "coming to 1 energy",
      kind: "keyword",
      forms: ["c(?:ome|ame|oming) to 1 (?:or 2 )?energy"],
      short: "Your energy has just become 1.",
      page: [
        "It can happen many times in a turn: by paying for a card, by gaining energy or by spending it.",
        "The energy a turn starts with doesn't count.",
        `With ${card("smoulder")}, 0 energy counts too, and until it is upgraded, each time you come to it a ${card("shadow")} goes on your draw pile.`,
        ...each(RELICS.asOne, (it, n) => `With the ${it}, ${n} does.`),
        `${card("stump")} counts as more of it.`,
        `By itself it does nothing. These answer it or count it: ${readers(T.catches)}.`,
        "What answers it waits until the card you are playing has done all it says. Relics come first, then Powers.",
        "A card that counts them this turn counts the one its own cost made.",
        "The count starts from 0 each turn.",
        "The Flame for ending your turn with 1 energy is another thing: the wick lights once then, however often you came to 1.",
      ],
      rules: ["wick.spark"],
      glyph: "energy",
    }),
    row({
      id: T.lantern,
      name: "lantern",
      kind: "keyword",
      forms: ["[Ll]anterns?"],
      short: `Win a fight with exactly 1 energy left and it stays lit: the next fight starts with ${carry} Flame, and ${more} more for each win like it in a row.`,
      page: [
        "It is lit with one light or more in it, and dark with none. You set out with it dark.",
        `Win with any other energy and it goes out, and each light in it heals you ${WICK_TUNING.warm}. The count starts again from the first.`,
        darkRule,
        "What counts is the energy you have as the last foe falls, after you have paid for the card.",
        "If the last foe falls after your turn has ended, what counts is the energy you ended it with.",
        `A win that adds a light also shows more of the chart: ${word(reachOf(1))} rows ahead with one light, and one row more for each light after.`,
        "What it has shown on the chart stays shown when it goes out.",
        `Win at a beacon with exactly 1 energy left and gain ${WICK_TUNING.beacon} max health for each light, the new one too. Then all but one go out.`,
        `Win with ${card("leftlight")} in your hand, and any energy but none keeps it lit. Upgraded, it keeps it lit on none too.`,
        ...each(RELICS.fee, (it, n) => `${it} keeps it lit too, for ${buttons(n)}.`),
        ...each(RELICS.neverLit, (it) => `The ${it} never lets it stay lit, but with it the dark no longer takes a card from you or gives foes Flame.`),
        `The ${word(lanterns.length)} relics you choose from as you set out are called lanterns too: ${and(lanterns.map((l) => l.name))}. They are other things, and work whether your own lantern is lit or dark.`,
      ],
      rules: ["wick.carry", "wick.dark"],
      glyph: "lantern",
    }),
    row({
      id: T.light,
      name: "light",
      kind: "keyword",
      forms: ["(?<=\\b(?:[Aa]|[Ee]ach|[Ee]very|[Nn]o|one|two|three|\\d+|more) )lights?(?= (?:in|out|after|and|or|as)\\b|[.,:])", "(?<=your )lights", "(?<=one of its )lights"],
      short: `One for each fight in a row won with exactly 1 energy left. The first gives ${carry} Flame as the next fight starts, and each after it ${more} more.`,
      page: [
        `Win with any other energy and every light goes out, however many there were. Each one heals you ${WICK_TUNING.warm}, up to your most health.`,
        `So one, two and three lights start a fight with ${and([1, 2, 3].map((n) => String(flameOf(n))))} Flame.`,
        "There is no most.",
        ...each(RELICS.star, (it, n) => `With the ${it} your lantern holds ${n} at most.`),
        "A card can put lights out in the middle of a fight. The Flame they gave you stays, but the lights are gone after the fight too, and heal nothing.",
        `When you win, the first of these that holds sets the lights of the next fight.`,
        ...each(RELICS.neverLit, (it) => `You hold the ${it}: none.`),
        `You have exactly 1 energy left, or any energy but none and ${card("leftlight")} in your hand: one more than you have now.`,
        ...each(RELICS.fee, (it, n) => `You hold ${it}, your lantern is lit and you have ${buttons(n)}: as many as you have now, for ${buttons(n)}.`),
        "None of these: none.",
        ...each(RELICS.stone, (it, n) => `Resting with a ${it} adds ${n}.`),
      ],
      rules: ["wick.carry"],
      glyph: "lantern",
    }),
    row({
      id: T.energy,
      name: "energy",
      kind: "keyword",
      forms: ["energy"],
      short: `What cards cost to play. You start each turn with ${eco.energy}, and with more by some relics.`,
      page: [
        "What you don't use is gone when your turn ends.",
        ...each(RELICS.keepsEnergy, (it, n) => `With the ${it} it is kept, up to ${n}, and added to the ${eco.energy} of your next turn.`),
        "“With 1 energy left” means what is left once you have paid for the card. So does “for each energy left”.",
        "End your turn with exactly 1 and the wick lights. Win the fight with exactly 1 and your lantern stays lit.",
        ...each(RELICS.asOne, (it, n) => `With the ${it}, ${n} counts as 1.`),
        `With ${card("smoulder")}, 0 counts as 1. That holds for the wick and for every card that says “with 1 energy left”.`,
        "For your lantern only 1 is 1: it reads the energy you have as you win, whatever you hold.",
      ],
      rules: ["wick.spark", "wick.carry"],
      glyph: "energy",
    }),
    row({
      id: T.spend,
      name: "spend all but 1 energy",
      kind: "keyword",
      forms: ["[Ss]pend all but 1 energy"],
      short: "Your energy goes down to 1, and the card counts what went.",
      page: [
        `With ${eco.energy} energy it spends ${eco.energy - 1}, and “for each” means ${eco.energy - 1} times.`,
        "You can't play it with 1 energy or less.",
        "Your energy has become 1, so you have come to 1 energy, once.",
        "The card itself costs nothing.",
        "If it happens twice, the second time has nothing left to spend, and gives nothing for it.",
      ],
      rules: ["wick.spark"],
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
        `${card("eaten")} takes a foe's Block, and it is yours then. A foe with none gets 1 Exposed.`,
        `${card("raft")} and ${card("still")} keep it for your next turn. Two of them in one turn still keep it for one.`,
        "A card that counts your Block counts what you have at that moment, with what the same card has just given you.",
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
      forms: ["(?<=[Ee]ach |[Ee]very |per |attack |[Yy]our |[Aa] )hits?", "hits? again", "hits every foe"],
      short: "One blow of an attack. Damage 3 times is 3 hits, and each is worked out by itself.",
      page: [
        "First the attacker's Flame is added. Then Exposed and Shaken change it, and any part of a point is dropped. Then Block takes what it can.",
        "Damage to every foe is one hit on each of them.",
        "If the foe you aim at falls, the hits still to come at it are lost.",
        `After ${card("blowout")} the next hits on you miss, one for each light you put out, however hard they are.`,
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
        "It counts for hits of cards and for foes' attacks. Bleeding, Powers and relics do the damage they say.",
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
      forms: ["Bleeding", "bleeds?(?: at once)?"],
      short: "Loses 1 health per stack at turn start, then sheds 1 stack. Ignores Block.",
      page: [
        "So 4 Bleeding does 4, then 3, then 2, then 1: 10 in all.",
        "A foe bleeds just before it makes its move. If that fells it, the move never comes.",
        "You bleed as your turn starts.",
        "A foe that bleeds at once does it there and then: it loses that much health and sheds 1 stack. It still bleeds again before its move.",
        "Stacks add up. Flame, Exposed and Shaken don't change what it does.",
        ...given(T.bleeding, "Bleeding"),
      ],
      rules: [],
      glyph: "bleeding",
      canonical: "damageOverTime",
    }),
    row({
      id: T.mark,
      name: "mark",
      kind: "keyword",
      forms: ["marks?"],
      short: "Bleeding, Exposed and Shaken are marks. A card marks a foe when it puts one of them on it.",
      page: [
        "Flame isn't one.",
        "Cards that count kinds of mark count up to three, whatever the numbers beside them.",
        "A card marks a foe once for each kind it puts on, even if it puts that kind on twice.",
        "What a Power or a relic puts on a foe is a mark on it, but no card has marked it then.",
        `These answer a card that marks a foe: ${readersOn("marked")}.`,
        `${card("drift")} moves your marks to every foe.`,
        ...each(RELICS.gaff, (it) => `When a foe falls, the ${it} gives twice its marks to another.`),
        ...each(RELICS.marksStay, (it, all) => (all ? `With the ${it} no mark wears off, on foes or on you.` : `With the ${it} no mark on a foe wears off. Your own still do.`)),
        "Every mark is gone when the fight ends.",
      ],
      rules: [],
      glyph: "bleeding",
    }),
    row({
      id: T.hesitate,
      name: "loses its next move",
      kind: "keyword",
      forms: ["loses its next move", "[Nn]o foe moves(?: this turn)?", "Hesitates?"],
      short: "It does nothing on its next turn.",
      page: [
        "The move over its head is lost, not put off: next turn it shows the one after it.",
        "It still bleeds, and its Block still clears.",
        `${makers(T.hesitate)} do it.`,
      ],
      rules: [],
      glyph: "hesitate",
    }),
    // ---- the cards ------------------------------------------------------------------------------------------------------
    row({
      id: T.attack,
      name: "attack",
      kind: "term",
      forms: ["[Aa]ttack cards?"],
      short: "Each hit benefits from Flame and can be changed by Exposed or Shaken.",
      page: ["A card is an attack if it says “deal” damage. One that only puts marks on a foe is a skill.", "After you play it, it goes to the discard pile unless it burns."],
      rules: [],
      glyph: "hit",
    }),
    row({
      id: T.skill,
      name: "skill",
      kind: "term",
      forms: ["[Ss]kill cards?"],
      short: "After you play it, it goes to the discard pile unless it burns.",
      page: ["A skill deals no damage as you play it. It gives you Block, cards, energy or Flame, or changes something else."],
      rules: [],
      glyph: "guard",
    }),
    row({
      id: T.power,
      name: "Power",
      kind: "keyword",
      forms: ["Powers?"],
      short: "It stays in play and works until the fight ends.",
      page: [
        "What its card says with “whenever”, “each turn” or “when your turn ends” works again every time. The rest happens once, as you play it.",
        `It doesn't answer what its own card does before the word “whenever”: the Block ${card("spray")} gives as you play it strikes no one.`,
        "It leaves your hand for this fight and is back in your deck for the next. It isn't burned, and cards that count burned cards don't count it.",
        "Play the same Power twice and both work.",
        "Its damage is the number written: Flame, Exposed and Shaken don't change it.",
        "Still in your hand it is a card like any other, and another card can burn it.",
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
      short: "Cannot be played. You can still burn it or put it back.",
      page: [
        `There are two: ${card("shadow")}, which is gone after the fight, and ${card("soot")}, which stays in your deck.`,
        "It counts as one of the cards you draw and hold, and it goes to the discard pile with the rest of your hand.",
      ],
      rules: [],
      glyph: "junk",
    }),
    row({
      id: T.shadow,
      name: "Shadow",
      kind: "term",
      forms: ["Shadows?"],
      short: "Cannot be played. Gone when the fight ends.",
      page: [
        `Some foes put them among your cards. ${makers(T.shadow)} puts them on top of your draw pile.`,
        "One you draw takes the place of a card you could play.",
        "You can burn it, and it counts as a card burned.",
      ],
      rules: [],
      glyph: "junk",
    }),
    row({
      id: T.soot,
      name: "Soot",
      kind: "term",
      forms: ["Soot"],
      short: "Cannot be played. It stays in your deck.",
      page: [
        "On Hard you start with one.",
        `The ${makers(T.soot)} puts another in your deck with every fight you win.`,
        "A shop can't take it out. You can burn it, for that fight.",
      ],
      rules: [],
      glyph: "junk",
    }),
    row({
      id: T.firefly,
      name: "Firefly",
      kind: "keyword",
      forms: ["Firefl(?:y|ies)"],
      short: `Costs ${costOf("firefly")}. ${fireflySays}`,
      page: [
        "You never find one: other cards and relics put it in your hand.",
        "It is gone when your turn ends, whatever else stays in your hand. That isn't burning.",
        "Played, it counts as a card you played this turn, and then lies in your burned pile.",
        "Flame adds to its damage.",
        `With ${eco.handCap} cards in your hand no more are made.`,
        `${card("round")} makes every Firefly do more for the rest of the fight, and most when it leaves you 1 energy.`,
        `These make them: ${makers(T.firefly)}.`,
        unarmedRule,
      ],
      rules: ["wick.unarmed"],
      glyph: "hit",
    }),
    row({
      id: T.stays,
      name: "Stays",
      kind: "keyword",
      forms: ["Stays(?=\\.)", "(?<=turn it )stayed"],
      short: "The card stays in your hand when your turn ends.",
      page: [
        `You still draw ${word(DRAW)} cards next turn. It counts toward the ${eco.handCap} your hand can hold.`,
        "You can keep it turn after turn.",
        "“For each turn it stayed” counts the ends of your turns it was in your hand for, whatever kept it there. It starts again from 0 when the card leaves your hand.",
        `${card("still")} keeps your whole hand once.`,
        ...each(RELICS.keepsHand, (it, all) => `The ${it} keeps ${all ? "your whole hand" : "the leftmost card of your hand"} each turn.`),
      ],
      rules: [],
      canonical: "retain",
    }),
    row({
      id: T.burn,
      name: "Burn",
      kind: "keyword",
      forms: ["Burns(?=\\.)", "[Bb]urn(?= (?:a|up|any|your|the) )", "burned(?: pile)?", "(?<=[Tt]his |card |it |play )burns"],
      short: "A card that burns is out of this fight.",
      page: [
        "Your own cards are back in your deck for the next fight.",
        "“Burns” on a card: it burns once it has done all it says, so it doesn't count itself.",
        "“Burn a card”: choose one from your hand, of any kind. You must, if you hold one. “Up to” lets you stop sooner, or choose none.",
        "Your burned pile holds every card that is out of this fight, whatever burned it. One that comes back to your hand leaves it.",
        `“When this burns” happens however the card burns: chosen from your hand, taken from the draw pile, or played and burned.`,
        "Burning from the draw pile takes the cards on top, as many as there are. The discard pile isn't shuffled in for it.",
        "A Power you play never burns.",
        "At a shop, burning a card takes it out of your deck for good.",
      ],
      rules: [],
      glyph: "exhausted",
      canonical: "exhaust",
    }),
    row({
      id: T.twice,
      name: "happens twice",
      kind: "keyword",
      forms: ["(?<=\\bcards?\\b[^.]*)happens? twice"],
      short: "The card does all it says two times. You pay for it once.",
      page: [
        "It is one card played, and it burns once. What it does when it burns happens twice.",
        ...each(RELICS.candle, (it) => `The ${it} passes over a Power, and over a card whose words spend your energy, and waits for the next.`),
        `Twice is the most, however many things ask for it. ${card("twins")} waits for a card that wouldn't happen twice without it.`,
        "The second time goes to the same foe. If that one has fallen, it goes to the foe with the most health.",
        "“With 1 energy left” is read again the second time.",
        `A card that spends your energy, as ${card("pour")} does, has none left to spend the second time.`,
        "A Power that happens twice is in play twice for this fight.",
        `These do it: ${makers(T.twice)}.`,
      ],
      rules: [],
    }),
    row({
      id: T.free,
      name: "costs nothing",
      kind: "keyword",
      forms: ["[Cc]osts? nothing", "[Cc]osts? \\d+ less"],
      short: "You pay no energy for the card.",
      page: [
        "“Costs 1 less” adds up, and no card costs less than 0. The card shows what it costs now.",
        "What counts is what you paid. A card brought down to 0 is a card that costs nothing too.",
        `These answer one: ${readersOn("free")}.`,
      ],
      rules: [],
      glyph: "energy",
    }),
    row({
      id: T.played,
      name: "played this turn",
      kind: "term",
      forms: ["(?<=cards? )you (?:play|played)(?: (?:this|each|in a) turn)?", "other cards this turn", "first card (?:this|each) turn", "played this turn"],
      short: "The cards you have played since your turn started.",
      page: [
        `The one you are playing doesn't count itself, unless it says so. ${card("comet")} does: it counts every card of the turn, those after it too.`,
        "It counts every card, Powers and Fireflies too. A card that happens twice counts once.",
        "It starts from 0 each turn.",
        "“The fifth card”, “every third card” and “your first card” count the one you are playing.",
        `You can play ${eco.playsPerTurn!.limit} cards in a turn at most.`,
      ],
      rules: [],
    }),
    // ---- the turn -------------------------------------------------------------------------------------------------------
    row({
      id: T.turnStart,
      name: "start of your turn",
      kind: "term",
      forms: ["start of your turn", "[Ee]ach turn starts", "On turn 1(?=,)"],
      short: `Your Block clears, your energy is ${eco.energy} again and you draw ${DRAW} cards.`,
      page: [
        "In order: your Block clears, you bleed, your energy comes back, you draw, your relics work, your Powers work, and then what was set for this turn.",
        "On turn 1 the Flame of a lit lantern comes first.",
        "A relic that says “On turn 1” works once in each fight, after you have drawn.",
      ],
      rules: [],
    }),
    row({
      id: T.turnEnd,
      name: "end of your turn",
      kind: "term",
      forms: ["[Ee]nd (?:of )?(?:your|a) turn", "(?<=[Ww]hen )your turn ends"],
      short: "The wick lights if you have exactly 1 energy. Then the foes make the moves they show.",
      page: [
        "In order: the wick, your relics and your Powers. Then your hand goes to the discard pile, all but the cards that stay.",
        "Your own Exposed and Shaken drop by 1, and the energy you didn't use is gone.",
        "Then the foes act, from left to right. Each one's Block clears, it bleeds, and it makes its move.",
      ],
      rules: ["wick.spark"],
    }),
    row({
      id: T.later,
      name: "next turn",
      kind: "term",
      forms: ["[Nn]ext turn(?=,)", "set for next turn", "[Ee]ach of your next \\d+ turns"],
      short: "It happens as your next turn starts, after you have drawn. Its damage takes the Flame you have then.",
      page: [
        "Until then it is a line in the Next turn list. A card adds one line, even if the line does two things, and each line is one thing set for next turn.",
        `The lines happen in the order you set them, but ${card("owe")} is paid before all of them: your energy goes down to 1, and what the others give comes on top.`,
        `Energy comes on top of the ${eco.energy} you get, and cards on top of the ${DRAW} you draw. Block comes after your old Block has cleared.`,
        `The number is fixed as you set it, and only ${card("comet")}'s grows with the cards you play after it. Your Flame and the marks on a foe are read as the blow lands.`,
        "A blow set for one foe goes to the foe with the most health if that one has fallen.",
        "“Each of your next 2 turns” is one line that comes back once.",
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
        "Most foes make their moves in order, and then start again. A foe's page lists them.",
      ],
      rules: [],
    }),
    // ---- where the cards are ----------------------------------------------------------------------------------------------
    row({
      id: T.hand,
      name: "hand",
      kind: "term",
      forms: ["(?<=[Yy]our )hand"],
      short: `The cards you can play now. You draw ${DRAW} each turn and can hold ${eco.handCap}.`,
      page: [`At ${eco.handCap} cards you stop drawing. The cards you would have drawn stay on the draw pile.`, "When your turn ends, your hand goes to the discard pile, all but the cards that stay.", "A card that counts the cards in your hand doesn't count itself."],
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
        "Burned cards and Powers in play are not shuffled in.",
        "A card you put on top is the next one you draw, in this turn or the next.",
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
        "A shop takes a card out of it for buttons.",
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
      short: "A better version of a card, with a + after its name. A cove upgrades one card, and each card can be upgraded once.",
      page: [
        "It stays upgraded for the rest of the run.",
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
      short: "A thing that works in every fight for the rest of the run. Hard fights, wrecks, shops and bosses have them.",
      page: [
        `As you set out you choose one of ${word(game.content.firstChoice!.drawRelics ?? lanterns.length)} lanterns. There are ${word(lanterns.length)}: ${and(lanterns.map((l) => l.name))}.`,
        `A hard fight offers ${word(eco.eliteRelicOffer)}, a wreck two, and a shop sells ${word(eco.fence.relics)}.`,
        `A boss leaves ${word(eco.offerSize)} that are found nowhere else, and you take one.`,
        "You can hold any number, and you never find one you hold already.",
      ],
      rules: [],
      glyph: "relic",
      canonical: "relic",
    }),
    row({
      id: T.health,
      name: "health",
      kind: "term",
      forms: ["max health", "Health", "(?<=\\d )health"],
      short: "At 0 the run is over. A foe falls when its own is gone.",
      page: [
        `You start with ${eco.maxHp}. It isn't filled up between fights.`,
        `You heal ${pct(eco.restHeal)} of your max health when you rest at a cove, as much again in a warm bed there for ${BED_SAYS}, and ${pct(eco.bossHealMissing.regular)} of what you have lost after a boss (${pct(eco.bossHealMissing.hard)} on Hard).`,
        `A win that lets your lantern go out heals you ${WICK_TUNING.warm} for each light in it.`,
        ...each(RELICS.heals, (it, n) => `The ${it} heals ${n} after every fight you win.`),
      ],
      rules: [],
      glyph: "health",
    }),
    row({
      id: T.gold,
      name: "buttons",
      kind: "term",
      forms: ["buttons?"],
      short: "The money of this sea. You win them in fights and spend them at a shop.",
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
        "Every chart starts with a fight, and the last stop before the beacon is a cove.",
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
      short: `Beat every foe to win it. You get buttons, and one card of ${word(eco.offerSize)} if you want it.`,
      page: [
        `It pays ${pays("normal")} buttons.`,
        `Win it with exactly 1 energy left and your lantern stays lit. If not, each light in it heals you ${WICK_TUNING.warm} as it goes out.`,
        "Block, Flame, marks and burned cards are over with the fight. Lost health is not.",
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
        `It pays ${pays("elite")} buttons, and its card offer has more uncommon and rare cards.`,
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
      forms: ["[Cc]oves?", "Resting"],
      short: "A quiet stop. Rest to heal, or upgrade a card. A warm bed there heals you for buttons.",
      page: [
        `Resting heals ${pct(eco.restHeal)} of your max health: ${MENDED} with ${eco.maxHp}.`,
        `Or make ${word(eco.studyUpgrades)} card better, for the rest of the run. You do one of the two, then sail on.`,
        `Before that you can sleep once in a warm bed. It heals as much as resting, for ${BED_SAYS}, or as far as your buttons go.`,
        "Your lantern stays as it is.",
        ...each(RELICS.stone, (it, n) => `With a ${it}, resting puts ${n} lights in it.`),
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
      short: "Spend buttons on cards and relics, or burn a card out of your deck. It buys your lantern's light.",
      page: [
        `It has ${word(eco.fence.cards)} cards and ${word(eco.fence.relics)} relics. Buy as many as you can pay for.`,
        `A card costs ${prices("card")} buttons, by how rare it is. A relic costs ${prices("relic")}.`,
        `Burning a card here takes it out of your deck for good. It costs ${eco.removal.base} the first time and ${eco.removal.step} more each time after, once a visit.`,
        `It won't burn ${HARD_JUNK}, or your last attack.`,
        `It buys the lights in your lantern, one at a time, for ${buttons(SALE.each)} each.`,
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
      page: [`There are two relics and ${buttons(WRECK_GOLD)}. You see both relics before you choose.`, "A chart has one at most."],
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
        "It holds a choice, or an ambush: a fight whose foes start with more Flame, and which pays more buttons than another.",
        `A win that adds a light shows ${word(reachOf(1))} rows ahead with one light in your lantern, and one row more for each light after.`,
        "With your lantern dark, you find out when you get there.",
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
        `It pays ${pays("boss")} buttons, one of ${word(eco.offerSize)} rare cards and one of ${word(eco.offerSize)} relics you seldom find anywhere else. The last one ends the run instead.`,
        `Before the next act you heal ${pct(eco.bossHealMissing.regular)} of the health you have lost, or ${pct(eco.bossHealMissing.hard)} on Hard.`,
        `Win it with exactly 1 energy left and gain ${WICK_TUNING.beacon} max health for each light in your lantern, and as much healed. Then all but one go out.`,
      ],
      rules: ["wick.beacon"],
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
        "Every foe has more health and hits harder.",
        `After a boss you heal ${pct(eco.bossHealMissing.hard)} of the health you have lost. On Regular it is ${pct(eco.bossHealMissing.regular)}.`,
        `You start with one ${HARD_JUNK}: a card you can't play and can't burn at a shop.`,
      ],
      rules: [],
    }),
  ],
  questions: QUESTIONS,
  // What a player asks in no word of the game's: each page's first line is its answer.
  pages: [
    {
      id: "win",
      title: "Winning a run",
      text: [
        `Light all ${word(game.content.acts.length)} beacons. A boss waits at each, at the end of a chart.`,
        "If your health comes to 0, the run is over.",
      ].join("\n"),
      asks: ["do I win", "how to win", "win the game", "win this game", "win the run", "win a run", "beat the game", "beat this game", "goal", "point of the game", "objective", "supposed to do", "game over"],
    },
    // The deals (deals/), each by its own face. A page and no term: "deal" is a word every attack says.
    {
      id: "deals",
      title: "Deals",
      text: [
        "Win a run on Hard, and deals are laid out each time you start one on Hard. You take one or none.",
        "A deal is a gift with a catch. Both last the whole run.",
        ...dealsOf(game).map((d) => `${d.name}: ${d.face}`),
      ].join("\n"),
      asks: ["a deal", "take a deal", "the deals", "no deal", "gift with a catch", "after I win on Hard", "won on Hard", ...dealsOf(game).map((d) => d.name)],
    },
    {
      id: "play-card",
      title: "Playing a card",
      text: [
        "Drag it onto a foe, or press it and then press the foe. One that needs no foe goes on the sea.",
        "It costs the energy in its corner. When you have played what you want, press End turn.",
        "A foe's next move is shown over its head.",
        "The first steps can be played again: press Tutorial, on the first page or in Settings.",
      ].join("\n"),
      asks: ["the lesson", "the tutorial", "how do I start", "play a card", "use a card", "playing a card", "play cards", "target a foe", "choose a target", "pick a target"],
    },
    {
      id: "healing",
      title: "Healing",
      text: [
        `Rest at a cove, and you heal ${pct(eco.restHeal)} of your max health, and as much again in a warm bed there, for ${BED_SAYS}.`,
        `After a boss you heal ${pct(eco.bossHealMissing.regular)} of the health you have lost, or ${pct(eco.bossHealMissing.hard)} on Hard.`,
        ...each(RELICS.heals, (it, n) => `The ${it} heals ${n} after every fight you win.`),
      ].join("\n"),
      asks: ["heal", "healing", "health back", "recover", "regain health", "restore health"],
    },
    {
      id: "remove-card",
      title: "Taking a card out of your deck",
      text: [
        `A shop burns one card a visit out of your deck for good. It costs ${eco.removal.base} buttons the first time and ${eco.removal.step} more each time after.`,
        `It won't take ${HARD_JUNK}, or your last attack.`,
        "A card burned in a fight is back in your deck for the next one.",
      ].join("\n"),
      asks: ["remove a card", "remove cards", "delete a card", "get rid of a card", "get rid of a bad card", "get rid of cards", "bad card", "thin my deck", "smaller deck"],
    },
    {
      id: "see-upgrade",
      title: "Seeing an upgrade",
      text: ["Right-click a card and it shows what it becomes. On a touch screen, hold it.", "A cove upgrades one card."].join("\n"),
      asks: ["see an upgrade", "see the upgrade", "see upgrades", "preview", "upgraded card does", "upgraded card do", "card becomes"],
    },
  ],
  /**
   * The words a player brings for a page before they know the game's own (registry.ts `GameTerms.asks`). Each says its
   * page and no other.
   */
  asks: {
    [`t:${T.flame}`]: ["strength", "fire", "more damage", "hit harder", "damage boost", "attack bonus", "stronger", "flames"],
    [`t:${T.wick}`]: ["save energy", "saving energy", "save one energy", "save 1 energy", "candle", "end my turn with 1", "end on 1"],
    [`t:${T.catches}`]: ["reach 1 energy", "get to 1 energy", "land on 1", "down to 1 energy"],
    [`t:${T.lantern}`]: ["lamp", "stay lit", "stays lit", "goes out", "go out", "went out", "win with 1", "win with exactly 1", "left when I win", "energy when I win"],
    [`t:${T.light}`]: ["streak", "lights", "win streak"],
    [`t:${T.energy}`]: ["mana", "action points", "energy points", "cost of a card", "how much energy"],
    [`t:${T.spend}`]: ["spend energy", "spend all my energy", "x cost", "cost x"],
    [`t:${T.block}`]: ["shield", "shields", "armor", "armour", "defend", "defense", "defence", "protect", "guard"],
    [`t:${T.exposed}`]: ["vulnerable", "takes more damage", "take more damage"],
    [`t:${T.shaken}`]: ["weak", "weakness", "weakened", "deals less damage", "deal less damage"],
    [`t:${T.bleeding}`]: ["poison", "poisoned", "damage over time", "bleed", "bleeds", "blood"],
    [`t:${T.mark}`]: ["debuff", "debuffs", "status effect", "status effects", "statuses", "conditions"],
    [`t:${T.hesitate}`]: ["stun", "stunned", "freeze", "frozen", "skip a turn", "skips its turn", "foe from attacking", "enemy from attacking", "foe from moving", "stop a foe", "stop an enemy"],
    [`t:${T.power}`]: ["habit", "habits", "permanent", "enchantment", "aura", "stays in play"],
    [`t:${T.junk}`]: ["useless card", "unplayable", "curse", "curses", "can't be played", "cannot be played", "card I can't play", "cards I can't play", "can't play this card", "clogging my deck"],
    [`t:${T.firefly}`]: ["bug", "moth card", "free attack"],
    [`t:${T.stays}`]: ["retain", "keep a card", "keep my hand", "keep cards", "hold a card", "hold on to a card"],
    [`t:${T.burn}`]: ["exhaust", "exhausted", "banish", "exile", "removed from the fight", "burning"],
    [`t:${T.twice}`]: ["double", "doubled", "replay", "copy a card", "play a card twice"],
    [`t:${T.free}`]: ["free", "free card", "free cards", "discount", "cheaper", "zero cost", "0 cost", "cost less", "costs less", "reduce the cost"],
    [`t:${T.played}`]: ["combo", "cards played", "how many cards I played", "how many cards can I play"],
    [`t:${T.turnStart}`]: ["beginning of my turn", "new turn", "first turn", "when my turn starts"],
    [`t:${T.turnEnd}`]: ["turn order", "order of events", "when do foes act", "when do enemies act", "after my turn", "finish my turn"],
    [`t:${T.later}`]: ["delay", "delayed", "later", "future turn", "next turn list"],
    [`t:${T.intent}`]: ["telegraph", "what will the foe do", "next move", "number over", "number above", "over its head", "above its head", "enemy's head", "foe's head"],
    [`t:${T.hand}`]: ["hand size", "how many cards can I hold", "how many cards do I draw", "max hand"],
    [`t:${T.drawPile}`]: ["reshuffle", "shuffle", "run out of cards", "no cards left to draw", "deck runs out"],
    [`t:${T.discard}`]: ["discard", "discarded", "graveyard", "used cards"],
    [`t:${T.deck}`]: ["my cards", "all my cards", "starting cards", "starter deck", "starting deck", "deck size"],
    [`t:${T.upgrade}`]: ["improve a card", "make a card better", "better card", "plus", "smith"],
    [`t:${T.relic}`]: ["artifact", "artifacts", "trinket", "trinkets", "item", "items", "equipment"],
    [`t:${T.health}`]: ["hp", "life", "hit points", "die", "dying", "lose the run"],
    [`t:${T.gold}`]: ["gold", "money", "coins", "cash", "currency", "get paid"],
    [`t:${T.chart}`]: ["map", "route", "path", "where can I go", "which way", "where do I go"],
    [`t:${T.fight}`]: ["reward", "rewards", "win a fight", "after a fight", "skip the card", "card reward", "more cards", "new cards", "new card", "get cards", "find cards"],
    [`t:${T.hardFight}`]: ["elite", "elites", "skull"],
    [`t:${T.cove}`]: ["campfire", "rest site", "rest", "camp", "bonfire"],
    [`t:${T.shop}`]: ["store", "merchant", "vendor", "buy"],
    [`t:${T.wreck}`]: ["treasure", "chest", "loot"],
    [`t:${T.dark}`]: ["event", "events", "mystery", "question mark", "unknown stop", "hidden stop", "see ahead", "how far can I see"],
    [`t:${T.beacon}`]: ["lighthouse", "end of the act", "next act", "last fight"],
    [`t:${T.hard}`]: ["difficulty", "hard mode", "harder", "regular", "easy"],
  },
};
