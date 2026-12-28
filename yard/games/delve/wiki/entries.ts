// What only a person can say of Delve! for its wiki (packages/wiki/src/entries-own.ts): each word said without the others,
// what cards are about, and what goes with what. Everything the rules know is read from them; what helps against a foe
// and how to play stand in hints.ts, the events in events.ts.
//
// A line says how it plays, the plain fact.

import type { GameState } from "../../../packages/core/src/index.ts";
import type { OwnEntries } from "../../../packages/wiki/src/entries-own.ts";
import type { Address, Row } from "../../../packages/wiki/src/entries.ts";
import { rolesOf } from "../../../packages/wiki/src/roles.ts";
import { DECK_KINDS } from "../content/deck-kinds.ts";
import { game } from "../content/index.ts";
import type { CardSkeleton } from "../content/pool/skeleton.ts";
import { POOL } from "../content/pool/skeleton.ts";
import type { CourseState } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import { stops } from "./events.ts";
import { HOW } from "./hints.ts";
import { RUN_PAGES } from "./run.ts";
import { GONE, T, reading } from "./terms.ts";

const { cards, relics } = game.content;

// ---- the words -------------------------------------------------------------------------------------------------------

const PLAIN: Readonly<Record<string, string>> = {
  [T.work]: "What happens when you end your turn: your cards act one after the other, from left to right. Then the foes act.",
  [T.block]: "One of the places in the row you lay your cards on. A wide card takes two or three, side by side.",
  [T.more]: "Your row gets one place longer, and you get one card more every turn, for the whole fight.",
  [T.width]: "How much room a card takes in the row. Cards cost nothing else.",
  [T.tier]: "How strong a card is. The higher it is, the bigger the numbers on the card.",
  [T.metal]: "There are three sorts of ore, one for each act. Act 1's raises a card to level 2, Act 2's to level 3, Act 3's to level 4. The later ones need a stronger card to dig.",
  [T.next]: "The card just right of this one. If nothing lies there, nothing happens.",
  [T.right]: "Every card that lies right of this one, up to the end of the row.",
  [T.fire]: "Its turn has come in the row, and the card does what is written on it.",
  [T.stays]: "It stays where you laid it all fight, keeps that place taken, and works again every turn. A Lampstone and a few others leave their block after that Work and stand beside the blocks.",
  [T.beside]: "It leaves the row after its first turn and goes on working from the side. Its place is free again.",
  [T.usedUp]: "You can use it once a fight. In the next fight you have it again.",
  [T.firstHand]: "You have it in your hand as every fight starts.",
  [T.spike]: "It stays, and gets stronger every turn without an end. It is loud, so more foes come.",
  [T.edge]: "Picks, hammers, chisels and the like: cards that hit. Some other cards make all of them stronger.",
  [T.wall]: "It stands in front of you and takes hits until it breaks. It grows a little every turn.",
  [T.flat]: "When this wall is broken it isn't gone. It lies flat for a turn and then stands up again.",
  [T.joins]: "If the card beside this wall hits a foe, the wall hits too, as hard as it has health. That costs it half its health.",
  [T.gains]: "With another wall beside [c:delve_rampart], you get Guard each time it gets more health. On the turn you lay it you get none.",
  [T.behindWalls]: "For one turn your walls take the hits before your Guard does. What Guard you have left then hits the front foe.",
  [T.fold]: "[c:delve_fold] uses both sides of your walls: a card on the left heals the wall, a card on the right makes the wall hit.",
  [T.struck]: "With [c:delve_lode] in the row, each dig hits all foes once, and harder for every ore it gets you.",
  [T.lifts]: "[c:delve_temper] is loud only with a tool to the right of it. If it works twice in a turn it is loud twice, but your tools get stronger once.",
  [T.statuses]: "Marks on a foe, good and bad. Some cards count how many different ones it has.",
  [T.thrown]: "You take one of your own things off the row. You can draw it again later.",
  [T.cairn]: "A pile of stones that stays in the row. One alone does little; many of them make some cards very strong.",
  [T.light]: "With one light set you see what every foe will do, and the dark can't help them any more.",
  [T.dark]: "Foes in the dark hide what they will do, or hit harder, or hit past your Guard. One light ends all that.",
  [T.night]: "Wolves, bats and other foes that are stronger in the dark. A light makes them weaker.",
  [T.front]: "The one nearest to you. Your cards hit this foe, if they don't say anything else.",
  [T.guard]: "It takes hits for you before anything else does. It is gone when your next turn starts.",
  [T.batter]: "This hit does double to walls.",
  [T.reach]: "This hit goes past your walls. Only Guard stops it.",
  [T.behind]: "Some foes hit you from the back on Hard. Your walls don't stop that part. Guard does.",
  [T.snap]: "Hit this foe and it hits you back at once. With a wall of yours standing, most foes don't.",
  [T.shy]: "The first light scares it: it loses its next move. That works once, in Act 1.",
  [T.rime]: "You can't lay a card on this place in your next turn.",
  [T.seam]: "The ore you can dig in this fight. It lies at the right end of your row.",
  [T.face]: "The last place on the right. A card that digs gets ore there, and doesn't hit.",
  [T.dig]: "Lay this card on the last place on the right and it gets you ore. Anywhere else it does what is written on it.",
  [T.beyond]: "You dug more than there was. What is over counts for Burst the Vein, and you don't keep it.",
  [T.ore]: "You dig it in fights and spend it after them, to make your cards stronger.",
  [T.loose]: "Ore you get without digging. It makes noise like any other.",
  [T.forge]: "After each fight you win, you make cards stronger here. You pay with ore.",
  [T.noise]: "Digging is loud, and so are some cards. Make too much of it in a fight and another foe comes.",
  [T.ring]: "This card is loud each time it works, even if you dig nothing.",
  [T.mark]: `Every ${NOISE_TUNING.mark} noises something in the dark hears you. It stirs, or it comes into the fight.`,
  [T.arrival]: "One more foe, who comes because you were loud. Most of them stand in front of the others.",
  [T.level]: "The louder you are, the bigger the foe that comes: more health and harder hits.",
  [T.keepsake]: "Something you win and keep for the whole run. It works by itself.",
  [T.gold]: "You get it for fights you win, and spend it at a Stall.",
  [T.wager]: "A present at the start of a run on Hard, with something bad that comes with it. You keep both to the end.",
  [T.loan]: "You can use this card in one fight. Win it and the card leaves your deck, but the card you laid after it stays stronger.",
  rise: "Every hit does this much more, for the whole fight. You can have it, and so can a foe.",
  ravenous: "A foe that is hungry in the dark. Its hits do more until you set a light.",
  cracks: "It loses this much health every turn, and that never stops. Give it more, and it loses more each time.",
  exposed: "Your hits on it do half as much again, for as many turns as the number says.",
  shaken: "It hits you for a third less, for as many turns as the number says.",
};

/** The words that are needed first, in the order a first fight asks for them. */
const FIRST: readonly string[] = [T.work, T.block, T.front, T.guard, T.wall, T.stays, T.next, T.dig, T.ore, T.noise, T.light, T.dark, T.forge, T.tier];

const WORD_GROUPS: NonNullable<OwnEntries["wordGroups"]> = [
  { id: "the-row", name: "Your row of blocks", words: [T.work, T.block, T.more, T.width, T.next, T.right, T.fire, T.stays, T.beside, T.thrown, T.usedUp, T.firstHand, T.tier, T.spike, T.rime] },
  { id: "things", name: "What you lay", words: [T.edge, T.wall, T.flat, T.joins, T.gains, T.fold, T.behindWalls, T.lifts, T.cairn, T.light] },
  { id: "fighting", name: "Foes and hits", words: [T.front, T.guard, "cracks", "exposed", "shaken", "rise", T.statuses, T.batter, T.reach, T.behind, T.snap] },
  { id: "the-dark", name: "The dark", words: [T.dark, T.night, "ravenous", T.shy] },
  { id: "digging", name: "Digging and noise", words: [T.dig, T.face, T.seam, T.ore, T.metal, T.loose, T.beyond, T.struck, T.noise, T.ring, T.mark, T.arrival, T.level] },
  { id: "the-run", name: "The run", words: [T.forge, T.keepsake, T.gold, T.wager, T.loan] },
];

/** The sign each word has on the page (client/glyphs.tsx). */
const WORD_SIGNS: NonNullable<OwnEntries["wordSigns"]> = {
  [T.width]: "width", [T.tier]: "tier", [T.usedUp]: "exhausted", [T.spike]: "spike", [T.rime]: "frozen", [T.stays]: "stands", [T.fire]: "fires",
  [T.edge]: "edge", [T.wall]: "wall", [T.cairn]: "cairn", [T.light]: "lamp", [T.fold]: "fold",
  [T.front]: "front", [T.guard]: "guard", cracks: "cracks", exposed: "exposed", shaken: "shaken", rise: "rise", ravenous: "ravenous",
  [T.batter]: "batter", [T.reach]: "reach", [T.behind]: "behind", [T.snap]: "snap", [T.dark]: "dark", [T.night]: "night",
  [T.dig]: "digs", [T.seam]: "seam", [T.ore]: "ore", [T.noise]: "noise", [T.ring]: "ring", [T.arrival]: "arrive",
  [T.forge]: "forge", [T.keepsake]: "relic", [T.gold]: "gold",
};

// ---- what cards are about --------------------------------------------------------------------------------------------

const KIND_LINES: Readonly<Record<string, string>> = {
  cairn: "Get many Cairns to stand, then lay the cards that count them.",
  edge: "Make all your tools stronger at once, then hit with them.",
  mason: "Keep walls standing. They take the hits, and with these cards they hit back.",
  lamplight: "Set more lights than the one you need. These cards count them.",
  lode: "Get a lot of ore in a fight and hit with it. It is loud.",
  quarry: "Give foes Cracks. They lose that much health every turn.",
};
const cardAt = (id: string): CardSkeleton | undefined => (POOL as Readonly<Record<string, CardSkeleton>>)[id.replace(/^delve_/, "")];
function groupOf(card: string): string {
  const c = cardAt(card);
  if (c === undefined) return "junk";
  if (c.rarity === "starter") return "starter";
  return [c.arch as string, ...c.for].find((k) => k in KIND_LINES) ?? "any";
}
const GROUPS: NonNullable<OwnEntries["groups"]> = [
  ...DECK_KINDS.map((k) => ({ id: k.id, name: k.name, line: KIND_LINES[k.id]! })),
  { id: "any", name: "Good in any deck", chip: "Any deck", line: "They ask for nothing else in your deck." },
  { id: "starter", name: "You start with these", chip: "Starters", line: `${game.content.starterDeck.length} cards, of ${new Set(game.content.starterDeck).size} kinds.` },
  { id: "junk", name: "In your way", chip: "In the way", line: "It does nothing, and takes the place of a good card in your hand." },
];

const roles = rolesOf(game, reading);
const at = (r: { readonly kind: string; readonly id: string }): readonly Address[] => (r.kind === "card" ? [`c:${r.id}`] : r.kind === "trophy" ? [`r:${r.id}`] : []);
/** The cards and keepsakes that make a word, or count it. */
const makers = (term: string): ReadonlySet<Address> => new Set(roles.makes(term).flatMap(at));
const readers = (term: string): ReadonlySet<Address> => new Set(roles.reads(term).flatMap(at));

/** What a card does, by the words a player looks for it with. */
function does(card: string): readonly string[] {
  const c = cardAt(card);
  if (c === undefined) return [];
  const says = (what: RegExp): boolean => c.shape.some((s) => what.test(s));
  const makes = (term: string): boolean => makers(term).has(`c:${card}`);
  return Object.entries({
    hits: says(/^(hit(?!s$)\w*|hits|cairnfall|oreHits|topple|spendOre|tick)$/),
    guard: makes(T.guard),
    "a wall": c.wall === true || c.feeds === "wall" || says(/^wall$/),
    "helps walls": says(/^(mendWalls|rebuild|robWalls|stagger|reachToWalls|unbatter|foldMend|hitBack|lampWalls)$/),
    "a light": makes(T.light),
    "a Cairn": c.feeds === "cairn",
    digs: c.digs === true || says(/^(faceAt|digAll|digSeam|digMore)$/),
    ore: says(/^(loose|ore(?!Hits)\w*)$/),
    cracks: makes("cracks"),
    blinds: makes("shaken"),
    undermines: makes("exposed"),
    "harder hits": makes("rise"),
    "raises cards": says(/^(tier\w*|edgeTier|rework|marks|forgeFree|climb|statusLifts)$/),
    "works twice": says(/^(twice|again|fireHand|repeat|countDouble)$/),
    "more cards": says(/^(drawNext|keep|returnNext|edgesFromHand)$/),
    "more room": says(/^(widen|acrossGap)$/) || c.kind === "stands" && c.beside === true,
    "less noise": says(/^(muffle|hush)$/),
    "stops a move": says(/^stone$/),
    heals: says(/^mend$/),
  }).flatMap(([what, yes]) => (yes ? [what] : []));
}

// ---- what goes with what ---------------------------------------------------------------------------------------------

/** What cards and keepsakes make and others count, by the word for it, the ones that say most of a deck first. */
const STUFF: readonly { readonly of: string; readonly makes: string; readonly uses: string }[] = [
  { of: T.cairn, makes: "These count Cairns", uses: "Cairns for it" },
  { of: T.light, makes: "These count lights", uses: "Lights for it" },
  { of: T.wall, makes: "These work with walls", uses: "Walls for it" },
  { of: "cracks", makes: "These make more of Cracks", uses: "These give Cracks" },
  { of: T.edge, makes: "These work with tools", uses: "Tools for it" },
  { of: T.ore, makes: "These use the ore you get", uses: "These get ore" },
  { of: "exposed", makes: "These do more to an undermined foe", uses: "These undermine a foe" },
  { of: "shaken", makes: "These do more to a blinded foe", uses: "These blind a foe" },
  { of: T.noise, makes: "These keep it quieter", uses: "These are loud" },
];
const SIDES = STUFF.map((s) => ({ ...s, made: makers(s.of), read: readers(s.of) }));

const EVERY: readonly Address[] = [...Object.keys(cards).map((id): Address => `c:${id}`), ...Object.keys(relics).map((id): Address => `r:${id}`)].filter((to) => !GONE.has(to));
const KIND_OF: ReadonlyMap<Address, string> = new Map(Object.keys(cards).map((id) => [`c:${id}`, groupOf(id)]));
/** The first five that fit, each thing's own list beginning after itself, so that not every page names the same five; its own kind of deck first. */
function five(to: Address, fits: (x: Address) => boolean): readonly Address[] {
  const from = EVERY.indexOf(to) + 1, near = (x: Address): number => (KIND_OF.get(x) === KIND_OF.get(to) ? 0 : 1);
  return [...EVERY.slice(from), ...EVERY.slice(0, from)].filter((x) => x !== to && fits(x)).sort((a, b) => near(a) - near(b)).slice(0, 5);
}
/** What goes with a card or a keepsake: those that count what it makes, and those that make what it counts. */
const goes = (to: Address): readonly Row[] => [
  ...SIDES.filter((s) => s.made.has(to)).map((s): Row => ({ head: s.makes, with: five(to, (x) => s.read.has(x)) })).slice(0, 2),
  ...SIDES.filter((s) => s.read.has(to) && !s.made.has(to)).map((s): Row => ({ head: s.uses, with: five(to, (x) => s.made.has(x)) })).slice(0, 2),
].filter((r) => r.with.length > 0).slice(0, 3);

// ---- the fights ------------------------------------------------------------------------------------------------------

/** The fight with nothing hidden by the dark, as Night Eyes shows it (mechanics/course, `CourseState.revealed`). */
function unhidden(s: GameState): GameState {
  if (s.screen.screen !== "encounter") return s;
  const { enc } = s.screen, course = enc.mech?.[COURSE] as unknown as CourseState | undefined;
  if (course === undefined) return s;
  const seen: CourseState & { readonly revealed: true } = { ...course, revealed: true };
  return { ...s, screen: { ...s.screen, enc: { ...enc, mech: { ...enc.mech, [COURSE]: seen as unknown as NonNullable<typeof enc.mech>[string] } } } };
}

/** The pages of the Rules that a kind of stop says already (events.ts `stops`), by the stop's address (as asked, 2026-12-24). */
const TOLD_AS_STOP: readonly (readonly [Address, Address])[] = RUN_PAGES.flatMap((p) => stops.filter((s) => p.id === `run.${s.id}`).map((s) => [`u:${p.id}`, `s:${s.id}`] as const));

/** What shows best what each word means, for its page's picture. */
const SHOWS: Readonly<Record<string, Address>> = {
  rise: "c:delve_peg", cracks: "c:delve_wedge", exposed: "c:delve_adze", shaken: "c:delve_dazzle", block: "c:delve_prop",
  width: "c:delve_mattock", level: "c:delve_hone", next: "c:delve_chisel", activate: "c:delve_edgeonedge", stands: "c:delve_wall",
  tool: "c:delve_hammer", wall: "c:delve_wall", cairn: "c:delve_cairn", light: "c:delve_lamp", guard: "c:delve_brace",
  batter: "e:delve_ringstone", snap: "e:delve_wolf", reach: "e:delve_pebble", shy: "e:delve_wolf", rime: "e:delve_thaw",
  seam: "c:delve_dowsing", dig: "c:delve_pick", ore: "c:delve_motherlode", forge: "c:delve_commission", noise: "c:delve_hush",
  mark: "c:delve_echo", arrival: "c:delve_door", size: "r:delve_toll", gold: "r:delve_coin", keepsake: "r:delve_gloves",
  "to-the-right": "c:delve_cairn", "used-up": "c:delve_cavein", "in-your-first-hand": "c:delve_commission", "stands-up-again": "c:delve_turf", "hits-with": "c:delve_turf", "behind-your-walls": "c:delve_getbehind",
  "beside-walls": "c:delve_fold", "each-ore-hits": "c:delve_lode", "one-more-block": "c:delve_foot", "what-it-gains": "c:delve_rampart", "when-it-lifts": "c:delve_temper", statuses: "r:delve_box", "thrown-down": "c:delve_topple",
  "night-thing": "e:delve_wolf", "front-foe": "c:delve_holdsplit", "from-behind": "e:delve_crawler", "last-block": "r:delve_mossy", "ore-shaken-loose": "c:delve_burst",
};

/** The ground of each act's fights. */
const GROUND: readonly string[] = ["bg/meadow/night", "bg/caves/stair", "bg/oldcountry/hall"];

/** What each sign looks like to somebody who does not know what it is called, by its name in client/glyphs.tsx: the search finds by it. */
const SIGN_LOOKS: NonNullable<OwnEntries["signLooks"]> = {
  rise: "two green arrows up", ravenous: "a white fang", cracks: "a block with a crack", exposed: "an open eye", shaken: "two zigzag lines",
  work: "a yellow arrow over blocks", width: "a block under a bracket", tier: "three bars going up", fires: "a box with rays",
  stands: "a mossy stone post", exhausted: "a card torn in two", spike: "a red pointed rock", edge: "a blue knife", wall: "a heap of grey bricks",
  fold: "a green arrow over bricks", cairn: "a little pile of stones", lamp: "a glowing orange cube", dark: "a white square on a post",
  night: "a crescent moon", front: "a red flag", guard: "a blue shield", batter: "two arrows breaking bricks", reach: "an arrow jumping a block",
  behind: "an arrow through a doorway", snap: "two teeth over an arrow", frozen: "a snowflake", seam: "a rock with blue veins",
  digs: "a pickaxe on a rock", ore: "a blue gem, a pentagon", forge: "a hammer over a fire", noise: "sound waves, like wifi",
  ring: "a white circle", arrive: "a yellow horn", relic: "a red bag with dots", gold: "a coin with a hole",
  hit: "an orange arrowhead", waits: "an arrow to a pause", stretch: "three blocks over a line",
};

/** Each section by the thing it is about, so nobody has to read to know which it is (client/skin/wiki-things.ts; as asked, 2026-12-24). */
const SECTIONS = {
  how: { pic: "section/how" },
  cards: { pic: "section/cards" },
  foes: { pic: "section/foes" },
  relics: { name: "Keepsakes", pic: "section/relics" },
  events: { pic: "section/events" },
  words: { pic: "section/words" },
  hints: { pic: "section/hints" },
  plan: { pic: "section/plan" },
} as const satisfies OwnEntries["sections"];

export const entries: OwnEntries = {
  say: {
    relic: ["keepsake", "keepsakes"], upgraded: "Raised", money: "gold",
    acts: game.content.acts.map((a, i) => ({ name: a.name, ground: GROUND[i]! })),
    examples: ["what does Next do", "how do I get ore", "wolf", "how do I get rid of a card", "Cracks", "can I stop what the noise wakes"],
    // Who says the hints: she does, by the light of her lamp (asked for so, 2026-12-24).
    helper: { name: "Wren", pic: "hero" },
  },
  sections: SECTIONS,
  drawn: Object.values(SECTIONS).map((x) => x.pic),
  how: HOW,
  plain: PLAIN,
  shows: SHOWS,
  first: FIRST,
  wordGroups: WORD_GROUPS,
  wordSigns: WORD_SIGNS,
  signLooks: SIGN_LOOKS,
  groups: GROUPS,
  groupOf,
  does,
  goes,
  unhidden,
  without: Object.fromEntries(TOLD_AS_STOP.map(([page, stop]) => [page, `the stop ${stop} says it`])),
  questionsOn: Object.fromEntries(TOLD_AS_STOP),
};
