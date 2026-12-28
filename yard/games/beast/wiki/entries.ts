// What only a person can say of the Site for its wiki (packages/wiki/src/entries-own.ts): each word said without the others,
// what cards are about, and what goes with what. Everything the rules know is read from them; what helps against a thing
// and how to play stand in hints.ts, the events in events.ts.
//
// A line says how it plays, the plain fact.

import type { EnemyId, GameState, Op } from "../../../packages/core/src/index.ts";
import type { ComesInto, OwnEntries } from "../../../packages/wiki/src/entries-own.ts";
import type { Address, Row } from "../../../packages/wiki/src/entries.ts";
import { DECK_KINDS } from "../content/deck-kinds.ts";
import { game } from "../content/index.ts";
import { TROPHIES } from "../content/pool/skeleton.ts";
import { PREFIX, trophyId } from "../content/keys.ts";
import { UNMET } from "../content/undealt.ts";
import { firstOf } from "../content/units.ts";
import { caseDataOf, risenIn } from "../mechanics/cage/data.ts";
import { PODS_SAY } from "../mechanics/cage/foes/scp_173.ts";
import type { CageState, GateWay } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import { events } from "./events.ts";
import { HOW } from "./hints.ts";
import { FROM_THE_WIKI } from "./notice.ts";
import { bagFree, burstShare, doorPrice, readMakes } from "./pack.ts";
import { caseParts, firstRule } from "./parts.ts";
import { GONE, LOUD_SAYS, T } from "./terms.ts";
import { WHY } from "./why.ts";

const { cards, relics, starterDeck, hardJunk } = game.content;

// ---- the words -------------------------------------------------------------------------------------------------------

const PLAIN: Readonly<Record<string, string>> = {
  [T.fright]: "How scared a thing is. Your cards scare it more and more, and at the number shown on it, it runs into your cage.",
  [T.panic]: "You scared it more than you had to. Each point too many makes it press 1 harder on your bars.",
  [T.push]: "How hard the things you have caught press on your bars, all of them together.",
  [T.bars]: "They hold your cage. As your turn ends you need as many of them as what is inside presses with.",
  [T.cage]: "Where a thing runs once it is scared enough. Shut the door on it, and it is out of the fight.",
  [T.door]: "It shuts by itself as your turn ends, if you have enough bars. What is behind it is out of the fight.",
  [T.cell]: "Each time the door shuts, all that was behind it shares one cell. The more of them in one, the more money you get.",
  [T.hold]: `You are short of bars as your turn ends. Pay ${doorPrice} health for each one missing, and the door shuts anyway.`,
  [T.burst]: "You are short of bars and don't pay for them. Everything in the cage gets out, and hits you harder than before.",
  [T.field]: "While this thing is in the fight, the cards you play cost you other cards from your hand, picked at random.",
  [T.offAir]: "Scare a boss enough in a single turn, and the name over the door goes dark. The boss then does nothing this turn.",
  [T.calm]: "Things you scared too much press harder on your bars. Calm takes that off again.",
  [T.loud]: LOUD_SAYS,
  [T.quiet]: "This card makes no noise. It scares only what its words say.",
  [T.loose]: "Still running about the room, and not in your cage.",
  [T.hiding]: "You can't see what it will do next. Aim a card at it, and you can.",
  [T.intent]: "The signs over a thing: what it does when you end your turn.",
  [T.cls]: "Safe, Euclid and Keter are three sorts of things. A few cards count how many sorts are in your cage.",
  [T.hype]: "A number you build up, and keep from turn to turn. Some cards do more the more of it you have.",
  [T.spooked]: "Every noise you make scares it twice.",
  [T.jittery]: "Each card you aim at it scares it by this much more.",
  [T.camera]: "Each time a card scares it, you get 1 Hype.",
  [T.creeped]: "It gets scared by itself: once a turn, with your first card, by 1 for each Chill on it.",
  [T.guest]: "In your cage it is worth two things, for your money and for your cards.",
  [T.mark]: "A small sign on a thing that says what has been done to it. A few cards do more for each kind of sign.",
  [T.used]: "It is gone for the rest of this fight. In the next one you have it again.",
  [T.dare]: "A bet on the next door you shut. Do what it asks, and you get money. If you don't, you lose health.",
  [T.forfeit]: "What a dare takes from your health when you lose it.",
  [T.prize]: "You gave it a present, and it is busy with that: it skips its next move.",
  [T.money]: "What you pay with at the Shop. You get it for the things you shut in.",
  [T.block]: "It takes hits for you, before your health does. It is gone when your next turn starts.",
  [T.cornered]: `It got out of your cage once. It hits ${burstShare} again as hard until you shut it in.`,
  [T.starstruck]: "Its hits do a quarter less, until you shut it in.",
  [T.counted]: "It hits harder every turn. The sooner you shut it in, the better.",
  [T.bag]: `The last boss counts the cards in your deck. For each one over ${bagFree}, he hits harder.`,
  [T.rest]: "A stop on the map with nobody to fight. You sleep and heal, or you make some of your cards better.",
  [T.read]: `Instead of sleeping at a Rest, you make up to ${readMakes} of your cards better.`,
  [T.shop]: "A vending machine. A tray holds two things, and you buy both or neither. It can also take a card out of your deck.",
  [T.map]: "The rooms of this act and the ways between them. You see what a room is before you choose it, but for the question marks.",
  [T.trophy]: "Something you win and keep for the whole run. It works by itself.",
  [T.hard]: "How difficult the run is. You choose it once, before the run starts.",
  [T.bonus]: "Something more you can do in this room. Do it, and you get paid for it.",
  [T.sponsor]: "A present at the start of a run on Hard, with something bad that comes with it. You keep both to the end.",
};

/** The words that are needed first, in the order a first fight asks for them. */
const FIRST: readonly string[] = [T.fright, T.cage, T.push, T.bars, T.door, T.cell, T.loud, T.quiet, T.calm, T.burst, T.hold, T.block, T.intent];

const WORD_GROUPS: NonNullable<OwnEntries["wordGroups"]> = [
  { id: "your-cage", name: "Your cage", words: [T.fright, T.cage, T.push, T.panic, T.bars, T.door, T.cell, T.calm, T.hold, T.burst, T.loose] },
  { id: "your-cards", name: "Your cards", words: [T.loud, T.quiet, T.block, T.hype, T.used, T.dare, T.forfeit] },
  { id: "on-a-thing", name: "What a thing wears", words: [T.intent, T.mark, T.creeped, T.spooked, T.starstruck, T.prize, T.jittery, T.camera, T.guest, T.cornered, T.counted, T.hiding, T.field, T.offAir, T.cls] },
  { id: "the-run", name: "The run", words: [T.map, T.rest, T.read, T.shop, T.trophy, T.money, T.bonus, T.bag, T.hard, T.sponsor] },
];

/** The sign each word has on the page (client/glyphs.tsx). */
const WORD_SIGNS: NonNullable<OwnEntries["wordSigns"]> = {
  [T.fright]: "scare", [T.cage]: "cage", [T.push]: "push", [T.bars]: "bars", [T.door]: "shut", [T.calm]: "calm", [T.hold]: "hold", [T.burst]: "burst", [T.loose]: "loose",
  [T.loud]: "loud", [T.quiet]: "quiet", [T.block]: "block", [T.hype]: "hype", [T.used]: "exhausted", [T.dare]: "dare",
  [T.intent]: "hit", [T.mark]: "mark", [T.creeped]: "creeped", [T.spooked]: "spooked", [T.starstruck]: "starstruck", [T.prize]: "gift", [T.jittery]: "jittery", [T.guest]: "guest", [T.cornered]: "cornered", [T.counted]: "counted",
  [T.hiding]: "hiding", [T.field]: "takes", [T.offAir]: "lost", [T.map]: "map", [T.rest]: "rest", [T.read]: "page", [T.shop]: "shop", [T.trophy]: "trophy", [T.money]: "prize",
};

/** What each sign looks like as client/glyphs.tsx draws it now, in two to five words, for the search: a sign drawn anew takes its words here with it. */
const SIGN_LOOKS: NonNullable<OwnEntries["signLooks"]> = {
  hit: "a clenched fist", lost: "a crossed-out fist", swing: "a shield with an arrow", call: "a person in a doorway", mend: "a burst, arrow pointing down", cut: "open scissors between bars", lays: "an egg with a plus", hatches: "a cracked egg",
  scare: "a pink spiky burst", cage: "a cage with a padlock", push: "an arrow against a wall", bars: "a row of grey bars", shut: "a door with a tick", cell: "a door with barred window", hold: "a hand holding a door", burst: "a door flying open",
  calm: "a heartbeat going flat", loud: "a loudspeaker with sound waves", quiet: "a crossed-out loudspeaker", loose: "a person on a line", hiding: "a face behind a wall", takes: "a hand under a card",
  hype: "a yellow flame", spooked: "two exclamation marks", jittery: "a shaking yellow face", creeped: "a purple ghost", starstruck: "a yellow star", cornered: "a burst in a corner", counted: "dots in growing piles", guest: "a person with a plus", mark: "a tag on a string",
  exhausted: "a crossed-out card", block: "a blue shield", dare: "a dice with five dots", forfeit: "a coin, arrow pointing down", gift: "a wrapped present, a bow", prize: "a coin, a dollar sign",
  map: "a floor plan, pink dot", rest: "a bunk bed", page: "an open book", shop: "a vending machine, an arrow", trophy: "a silver cup", hard: "a cross ringed in red",
};

// ---- what cards are about --------------------------------------------------------------------------------------------

/** What each kind of deck does, by the kind's id (content/deck-kinds.ts). */
const KIND_LINES: Readonly<Record<string, { readonly chip?: string; readonly line: string }>> = {
  show: { chip: "Hype", line: "Build up Hype, then play the cards that count it." },
  volume: { chip: "Loud", line: "Make as much noise as you can in one turn. These cards count it, or make more." },
  dread: { line: "Things with Chills scare themselves, a little every turn." },
  crowd: { chip: "Crowd", line: "Get many things behind one door. These cards count what is in your cage." },
  build: { line: "Put up more bars than you need, and make something of them." },
  giveaway: { chip: "Giveaway", line: "Use up your own cards. The more that are gone, the more these do." },
};
type Mech = Extract<Op, { readonly op: "mech" }>;
/** Every op a card or a trophy may do, those inside others too. */
function opsIn(x: unknown): Op[] {
  if (Array.isArray(x)) return x.flatMap(opsIn);
  if (typeof x !== "object" || x === null) return [];
  return [...("op" in x && typeof x.op === "string" ? [x as Op] : []), ...Object.values(x).flatMap(opsIn)];
}
const evsOf = (x: unknown): string[] => opsIn(x).map((o) => (o.op === "mech" ? (o as Mech).ev : o.op));
const EVS: ReadonlyMap<Address, readonly string[]> = new Map<Address, readonly string[]>([
  ...Object.values(cards).flatMap((c) => (c.type === "junk" ? [] : [[`c:${c.id}`, evsOf(c.base)] as const])),
  ...Object.values(relics).map((r) => [`r:${r.id}`, evsOf(r.passives)] as const),
]);
/** The noise a card makes, as its face has it. */
const loudOf = (to: Address): number => {
  const c = to.startsWith("c:") ? cards[to.slice(2) as keyof typeof cards] : undefined;
  return c === undefined || c.type === "junk" ? 0 : opsIn(c.base).reduce((n, o) => (o.op === "mech" && (o as Mech).ev === "loud" ? n + Number((o as Mech).n) : n), 0);
};

const KIND_OF: ReadonlyMap<string, string> = new Map(DECK_KINDS.flatMap((k) => k.cards.map((c) => [c as string, k.id] as const)));
function groupOf(card: string): string {
  if (card === hardJunk) return "junk";
  if ((starterDeck as readonly string[]).includes(card)) return "starter";
  return KIND_OF.get(card) ?? (EVS.get(`c:${card}`)?.includes("dared") === true ? "dares" : "any");
}
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const GROUPS: NonNullable<OwnEntries["groups"]> = [
  ...DECK_KINDS.map((k) => ({ id: k.id, name: cap(k.name), ...KIND_LINES[k.id]! })),
  { id: "dares", name: "Dares", line: "Bet health on your next door, and win money." },
  { id: "any", name: "Good in any deck", chip: "Any deck", line: "They ask for nothing else in your deck." },
  { id: "starter", name: "You start with these", chip: "Starters", line: `${starterDeck.length} cards, of ${new Set(starterDeck).size} kinds.` },
  { id: "junk", name: "On Hard only", chip: "Hard", line: "It is in your deck from the start, and it does nothing." },
];

/** What a card does, by the words a player looks for it with. */
function does(card: string): readonly string[] {
  const evs = EVS.get(`c:${card}`) ?? [];
  const has = (what: RegExp): boolean => evs.some((e) => what.test(e));
  return Object.entries({
    "frighten one": has(/^(scare(By[A-Z]\w*)?|doubleFright|premiere|prize)$/),
    "frighten all": has(/^(scareLoose\w*|reveal|mosh|rattle|tickNow|scareRun|giveaway|scareClass|passOn|echo|saves|stampede)$/),
    bars: has(/^(bars(?!Up)\w*|double|stack|blockToBars|barsUp|tug)$/),
    block: has(/^(block(?!ToBars)\w*|cooldown|hypeBlock|swap|swapNear)$/),
    draw: has(/^(draw\w*|scry)$/),
    hype: has(/^(hype(?!Block|Loud)\w*|doubleHype|stream|wild|onCamera\w*)$/),
    chills: has(/creep|haunt|contagion|doubleTick/i),
    calm: has(/^(calm\w*|soothe|mosh)$/),
    "stops a move": has(/^(prize|edge|moveOut|moveIn)$/),
    "shuts the door": has(/^(shutNow|shutFit|lockOne)$/),
    "brings them in": has(/^(runNow|swap|swapNear|payIn|runAgain|letIn|letInByHeads|stepBack|stepBackHalf)$/),
    noise: loudOf(`c:${card}`) >= 3 || has(/^(louder|loudUp|amp|saves|backByHeads|betterByHeads)$/),
    money: has(/^dared$/),
    marks: has(/^(star|spook|jitter|jitterLoose|guest|onCamera\w*)$/),
  }).flatMap(([what, yes]) => (yes ? [what] : []));
}

// ---- what goes with what ---------------------------------------------------------------------------------------------

/** What cards and trophies make, and what others make of it, by the ops that do either. */
const STUFF: readonly { readonly makes: readonly [RegExp, string]; readonly uses: readonly [RegExp, string]; readonly loud?: number }[] = [
  { makes: [/^(hype(?!Block|Loud)\w*|stream|wild|onCamera\w*)$/, "These use Hype"], uses: [/ByHype$|^(reveal|cooldown|megaphone|hypeBlock|hypeLoud|premiere|doubleHype)$/, "These give Hype"] },
  { makes: [/^(louder|loudUp|amp|backByHeads|betterByHeads)$/, "These count noise"], uses: [/ByNoise$|^stack$/, "These are loud"], loud: 3 },
  { makes: [/^(creep|creepLoose|creepBy\w+|creepLooseBy\w+|haunt|contagion)$/, "These make more of Chills"], uses: [/ByCreep$|^(doubleCreep\w*|tickNow|creepGrows|doubleTick|copyCreep)$/, "These give Chills"] },
  { makes: [/^(guest|runNow|scareRun|passOn|letIn|letInByHeads)$/, "These count what is in your cage"], uses: [/ByHeads$|^barsByClasses$/, "These fill your cage"] },
  { makes: [/^(exhaustFromHand|giveAll)$/, "These count used-up cards"], uses: [/ByUsed$|^giveaway$/, "These use up cards"] },
  { makes: [/^(star|spook|jitter|jitterLoose|guest|onCamera\w*)$/, "These count marks"], uses: [/^(scareByStatuses|hypeByMarks)$/, "These put marks on"] },
];

/** The kind of deck a trophy is for, as the pool's plan has it; a bet's for the dares, and none for one any deck wants. */
const LEANS: Readonly<Record<string, string>> = { Show: "show", Volume: "volume", Dread: "dread", Crowd: "crowd", Build: "build", Giveaway: "giveaway", risk: "dares" };
const LEAN_OF: ReadonlyMap<Address, string> = new Map(Object.entries(TROPHIES).flatMap(([key, t]) => (LEANS[t.lean] === undefined ? [] : [[`r:beast_${key}` as Address, LEANS[t.lean]!] as const])));
const kindAt = (to: Address): string | undefined => (to.startsWith("c:") ? groupOf(to.slice(2)) : LEAN_OF.get(to));

const EVERY: readonly Address[] = [...Object.keys(cards).map((id): Address => `c:${id}`), ...Object.keys(relics).map((id): Address => `r:${id}`)].filter((to) => !GONE.has(to));
/** The first five that fit, each thing's own list beginning after itself, so that not every page names the same five. */
function five(to: Address, fits: (x: Address) => boolean): readonly Address[] {
  const at = EVERY.indexOf(to) + 1, near = (x: Address): number => (kindAt(x) === kindAt(to) ? 0 : 1);
  return [...EVERY.slice(at), ...EVERY.slice(0, at)].filter((x) => x !== to && fits(x)).sort((a, b) => near(a) - near(b)).slice(0, 5);
}
/** What goes with a card or a trophy: those that use what it makes, those that make what it uses, and the trophies and cards of its kind of deck. */
function goes(to: Address): readonly Row[] {
  const side = (x: Address, s: (typeof STUFF)[number], which: "makes" | "uses"): boolean =>
    (EVS.get(x) ?? []).some((e) => s[which][0].test(e)) || (which === "makes" && s.loud !== undefined && loudOf(x) >= s.loud);
  const kind = GROUPS.find((g) => g.id === kindAt(to) && (g.id in KIND_LINES || g.id === "dares"));
  return [
    ...STUFF.filter((s) => side(to, s, "makes")).map((s): Row => ({ head: s.makes[1], with: five(to, (x) => side(x, s, "uses")) })).slice(0, 1),
    ...STUFF.filter((s) => side(to, s, "uses")).map((s): Row => ({ head: s.uses[1], with: five(to, (x) => side(x, s, "makes")) })).slice(0, 1),
    ...(kind === undefined ? [] : [{ head: to.startsWith("r:") ? `Cards it helps: ${kind.name}` : "Trophies that help it", with: five(to, (x) => x.charAt(0) !== to.charAt(0) && kindAt(x) === kind.id) }]),
  ].filter((r) => r.with.length > 0);
}

// ---- the fights ------------------------------------------------------------------------------------------------------

/** The fight with everything that hides found, as a card aimed at it finds it (mechanics/cage/index.ts, `CageState.found`). */
function unhidden(s: GameState): GameState {
  if (s.screen.screen !== "encounter") return s;
  const { enc } = s.screen, cage = enc.mech?.[CAGE] as unknown as CageState | undefined;
  if (cage === undefined) return s;
  const found: CageState = { ...cage, found: enc.enemies.map((e) => e.uid as unknown as number) };
  return { ...s, screen: { ...s.screen, enc: { ...enc, mech: { ...enc.mech, [CAGE]: found as unknown as NonNullable<typeof enc.mech>[string] } } } };
}

/**
 * The Doorman's fight as he is about to be shut in the first time, behind more bars than he and whoever he brings can break:
 * he is back as this turn ends. Nobody waits behind his doors: who comes through them is each run's own, and a sign would name them.
 */
function shutIn(s: GameState): GameState {
  if (s.screen.screen !== "encounter") return s;
  const { enc } = s.screen, cage = enc.mech?.[CAGE] as unknown as CageState;
  const held: CageState = { ...cage, bars: 999, inCage: enc.enemies.map((e) => e.uid as unknown as number), waiting: [] };
  return { ...s, screen: { ...s.screen, enc: { ...enc, mech: { ...enc.mech, [CAGE]: held as unknown as NonNullable<typeof enc.mech>[string] } } } };
}

/** Whoever is in the cage stays there: SCP-2317 tears off a second chain where it breaks in, and the locks the Doorman throws are gone too soon. */
const holdsTheDoor: ComesInto["ends"] = (ways) => ways.find((a) => a.t === "endTurn" && a.payload === "hold");

/** The rooms one hand long, by their fights' ids, each the id of its event too. */
const ONE_HAND: Readonly<Record<string, string>> = Object.fromEntries(events.filter((v) => v.kind === "one-hand").map((v) => [v.id, v.id]));

/**
 * Of whom no table of turns is made: what hits by the cards that are played or by the chains that are off, so that no turn of it is
 * known beforehand (SCP-457 as Act 3's end, 2026-12-24: his line stands alone), and what makes no move at all.
 */
const NO_TURNS: readonly string[] = ["beast_a3_gate_fire", "beast_a3_celebrant", "beast_a3_scp_2317"];

/** What the Doorman comes back with in each of the ways he fights (content/act3/ways.ts): his second form has one name and a page for each. */
const BRINGS: Readonly<Record<GateWay, string>> = { queue: "with everything you walked past", chains: "with SCP-2317", fire: "with SCP-457" };
/** Who is met in no fight but his, once he is out again. */
const WITH_HIM: readonly string[] = ["beast_a3_scp_2317", "beast_a3_celebrant", "beast_a3_scp_457"];
/** The Doorman's fights, one for each way he comes: who he is when he is back, and who is met there and nowhere else. */
const GATES = Object.values(game.content.cases).flatMap((c) =>
  (({ gate, calls = [] }) => (gate?.fight === "doorman" ? [{ at: c.id, risen: gate.risen, comes: gate.comes, met: [gate.risen, ...calls.filter((id) => WITH_HIM.includes(id))] }] : []))(caseDataOf(game, c.id)),
);
/** A line of a fight, where the Doorman's second form is named: with a link to the page of the one who stands there. */
const toHisPage = (fight: string, line: string): string => {
  const risen = risenIn(game, fight);
  return risen === undefined ? line : line.replaceAll(game.content.enemies[risen as EnemyId]!.name, `[e:${risen}]`);
};

/** Every kind that somebody meets (content/undealt.ts). */
const MET = Object.values(game.content.enemies).filter((e) => !UNMET.includes(e.id));

/** What shows best what each word means, for its page's picture. */
const SHOWS: Readonly<Record<string, Address>> = {
  starstruck: "c:beast_selfie", fright: "c:beast_surprise", panic: "e:beast_moth", push: "e:beast_gorilla", bars: "c:beast_put_up_bars",
  cage: "c:beast_squeeze_in", door: "c:beast_scaffolding", cell: "c:beast_hundred_days", calm: "c:beast_there_there", loud: "c:beast_lights_out",
  quiet: "c:beast_take_cover", loose: "c:beast_hello", hiding: "e:beast_shoes", intent: "e:beast_moth", hype: "c:beast_turn_it_up",
  spooked: "c:beast_creepy_mask", chills: "c:beast_under_bed", mark: "c:beast_never_seen", dare: "c:beast_double_dare", prize: "c:beast_prize",
  block: "c:beast_take_cover", rest: "s:rest", shop: "s:shop", read: "r:beast_reading_glasses", trophy: "s:lockers",
  class: "c:beast_mixed_company", "hold-the-door": "c:beast_brace", burst: "c:beast_lose_count", "more-fright": "c:beast_peekaboo", "counts-as-2": "c:beast_plus_one",
  "used-up": "c:beast_prize", "prize-money": "c:beast_last_to_leave", "antimemetic-field": "e:beast_grey", "off-the-air": "e:beast_grey",
};

/** The ground of each act's fights. */
const GROUND: readonly string[] = ["bg/cells/hall", "bg/offices/filing", "bg/yard/gate"];

/** Each section by the thing it is about, so nobody has to read to know which it is (skin/wiki-things.ts; as asked, 2026-12-24). */
const SECTIONS = {
  how: { pic: "section/how" },
  cards: { pic: "section/cards" },
  foes: { name: "Things", pic: "section/foes" },
  relics: { name: "Trophies", pic: "section/relics" },
  events: { line: "The rooms behind the question marks, and what else asks you to choose.", pic: "section/events" },
  words: { pic: "section/words" },
  hints: { pic: "section/hints" },
  plan: { pic: "section/plan" },
} as const satisfies OwnEntries["sections"];

export const entries: OwnEntries = {
  say: {
    relic: ["trophy", "trophies"], upgraded: "Made better", money: "prize money",
    acts: game.content.acts.map((a, i) => ({ name: a.name, ground: GROUND[i]! })),
    examples: ["how many bars do I need", "what does Loud do", "how do I stop a burst", "SCP-173", "Hype", "how do I get more prize money"],
    // Who says the hints: he does, to whoever watches (asked for so, 2026-12-24).
    helper: { name: "The Beast", pic: "face/host" },
    over: "Over a thing",
  },
  sections: SECTIONS,
  drawn: Object.values(SECTIONS).map((x) => x.pic),
  how: HOW,
  plain: PLAIN,
  shows: SHOWS,
  // Who is met in two acts, at each act's size (content/units.ts `firstOf`): one name on two pages. And the Doorman's second form, on three.
  beside: {
    ...Object.fromEntries(MET.filter((e) => MET.some((x) => x !== e && firstOf(x.id) === firstOf(e.id))).map((e) => [`e:${e.id}`, `of Act ${e.acts[0]}`])),
    ...Object.fromEntries(GATES.map((g) => [`e:${g.risen}`, BRINGS[g.comes]])),
    ...Object.fromEntries(WITH_HIM.map((id) => [`e:${id}`, "with the Doorman"])),
  },
  first: FIRST,
  wordGroups: WORD_GROUPS,
  wordSigns: WORD_SIGNS,
  signLooks: SIGN_LOOKS,
  groups: GROUPS,
  groupOf,
  does,
  goes,
  unhidden,
  foes: Object.fromEntries(
    MET.flatMap(({ id }) => {
      const rule = firstRule(game, id);
      const from = FROM_THE_WIKI[id], gate = GATES.find((g) => g.met.includes(id));
      return rule === null ? [] : [[id, { rule, ...(NO_TURNS.includes(id) ? { turns: false as const } : {}), ...(gate === undefined ? {} : { comesInto: { fight: gate.at, from: shutIn, ends: holdsTheDoor } }), ...(from === undefined ? {} : { from: { says: from.says, page: from.page } }) }]];
    }),
  ),
  // The trophies that are SCPs (2026-12-25): the one line said of each, what The Eye Pods are to SCP-173, and its page there.
  relics: Object.fromEntries(
    Object.values(relics).flatMap((r) => {
      const from = FROM_THE_WIKI[r.id];
      return r.line === undefined ? [] : [[r.id, { told: [r.line, ...(r.id === trophyId("clipboard") ? [PODS_SAY] : [])], ...(from === undefined ? {} : { source: { says: from.says, page: from.page } }) }]];
    }),
  ),
  // What a cell pays is the same in every fight, and stands with the word; what a room one hand long does, its event says.
  fightLines: (id) => (id in ONE_HAND ? [] : [...caseParts(game, id).flatMap((p) => (p.title === "Prize money" ? [] : p.lines.map((line) => toHisPage(id, line)))), ...(WHY[id.slice(PREFIX.length)] === undefined ? [] : [WHY[id.slice(PREFIX.length)]!])]),
  // Nobody falls here: who waits for an empty room comes in as the last one there is shut in.
  when: (fight, foe) => {
    const come = Object.values(game.content.cases).find((c) => c.id === fight)!.waves.flatMap((w) => (w.turn === null ? w.enemies.filter((s) => s.enemy === foe) : [])).length;
    return come === 0 ? undefined : `Once everything here is shut in${come === 1 ? "" : `: ${come} of them`}`;
  },
  // A room one hand long is told as the event it is: nobody trades blows in it (as asked, 2026-12-24).
  toldIn: ONE_HAND,
  // A card that left the pool is kept for the runs that hold one, and a foe no room deals (content/undealt.ts) for the fights saved with him; nobody finds them any more (as asked, 2026-12-25).
  without: Object.fromEntries([...UNMET.map((id) => [`e:${id}`, "no room deals it"] as const), ...[...GONE].map((card) => [card, "no run is offered it any more"] as const)]),
};
