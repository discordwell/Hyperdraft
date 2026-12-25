// What only a person can say of the game for its wiki (packages/wiki/src/entries-own.ts): how it is played, a word said without the others,
// what the cards are about, what makes a foe another than the rest and what it looks like, and who is asleep in the houses. What helps against a
// foe is in hints.ts, the stops in events.ts, and every number is read from the game.

import type { Address } from "../../../packages/wiki/src/entries.ts";
import type { OwnEntries, OwnFoe } from "../../../packages/wiki/src/entries-own.ts";
import { DEVELOPERS } from "../content/developers.ts";
import { isForNow } from "../content/given.ts";
import { game } from "../content/index.ts";
import { HAND, LIMIT, SACK, WINDOW } from "../content/night.ts";
import { REINDEER } from "../content/relics.ts";

const { content } = game, { economy: eco, tuning } = content;

/** What the dress draws itself (client/skin-wiki.tsx `Pic`). */
const LIGHTS = "santa/limit", CLOCK = "santa/clock", PARCEL = "santa/present", sleeper = (id: string): string => `santa/asleep/${id}`;

const HOW: OwnEntries["how"] = {
  line: "One fight, and you have it.",
  turn: [
    { head: "Look what is coming", text: "The large sign over a foe is what it does as you end this turn. The small ones beside it are the turns after that, up to your next reset.", shows: ["e:flaky", "glyph:hit"] },
    { head: "Cards use up your limit", text: `The number on a card is what it uses. Your limit is ${LIMIT}, and what you use stays used when your turn ends.`, shows: ["c:fix", "c:refactor"] },
    { head: `Every ${WINDOW === 3 ? "third" : `${WINDOW}th`} turn it is whole again`, text: "The clock beside it counts: a full turn, a middle one, a dry one. What is left as the dry turn ends is gone, so use it up.", shows: [LIGHTS, CLOCK] },
    { head: "Keep some for the blow", text: "[t:block] stops that much of a hit, until your next turn. If the hit comes on the dry turn, leave some of your limit for it.", shows: ["c:check", "glyph:guard"] },
    { head: "Or open a present", text: `Your limit is whole at once, and you have ${HAND} new cards. You carry ${SACK} for a whole act, and no more can be had.`, shows: [PARCEL] },
    { head: "Or leave it for somebody", text: `After a won fight somebody is asleep at a desk there. Leave a present, and you get what the note says. In the last house they give it back.`, shows: [sleeper("ingrid")] },
  ],
  hard: [
    { head: "The night runs out", text: `A hit costs you minutes, and you begin with ${eco.maxHp}. They stay gone after the fight. With none left it is morning.`, shows: ["glyph:health"] },
    { head: "Nobody hits by your clock", text: "One foe hits every other turn, one every turn, one always on your dry turn. Each asks for another way to spend the same limit.", shows: ["glyph:hit"] },
    { head: "One sack for two things", text: "Each present you open yourself is one that nobody gets, and nobody gives you anything for it.", shows: [PARCEL] },
  ],
  run: [
    { head: "Who goes in front", text: "Before the first house you choose one of four reindeer. Each changes how your limit works.", shows: REINDEER.slice(0, 2).map((id): Address => `r:${id}`) },
    { head: "The roofs", text: "The map shows every house of the act from the first step on: who sleeps there, and what they would give you.", shows: ["glyph:map"] },
    { head: "On the way", text: "An [s:rest] gives minutes back or improves a card. A [s:shop] sells cards and artifacts for cookies. Under a [s:event] there is something to choose.", shows: ["glyph:rest", "glyph:gold", "glyph:event"] },
    { head: "The last house of the act", text: "The map shows who waits there. Afterwards the sack is full again, and one more reindeer goes in front.", shows: ["glyph:last"] },
  ],
};

const PLAIN: OwnEntries["plain"] = {
  limit: `What you play cards with. You have ${LIMIT} for ${WINDOW} turns, not for each turn.`,
  reset: `Everything you used is there again. It comes by itself every ${WINDOW} turns.`,
  present: "One of the white parcels in your sack. You can use it up yourself, or leave it for somebody who needs it.",
  minutes: "How much of the night is left. It is what you lose when something hits you.",
  block: "It stops that much of a hit. What is left of it is gone when your next turn starts.",
  full: "The turn on which you have everything again.",
  middle: "The turn after that. You have what you did not use.",
  dry: "The turn before you have everything again. Often there is little left, and something hits.",
  sent: "Somebody goes off and does it for you. It happens on a later turn, by itself.",
  exhaust: "You can play that card once in a fight.",
  exposed: "Whoever has it takes half as much again from every attack.",
  grit: "Whoever has it hits harder, by that much with every hit.",
  bleeding: "It loses health by itself at the start of each of its turns, a little less each time.",
};

/** The families of the cards, as they were made. */
const GROUPS = {
  burn: ["Running low", "They are paid by what you have used, or work only when nothing is left.", ["ship", "workaround", "byhand", "useit", "dnd", "paygo", "expense", "plug"]],
  again: ["Again for nothing", "You pay for them once, and until the reset they cost 0.", ["seen", "refresh", "samefix", "memoize", "warm", "again", "paste"]],
  sent: ["Somebody is sent", "They use your limit now and come home on a later turn. Whoever comes home together counts together.", ["delegate", "review", "standup", "sync", "fan", "night", "allhands"]],
  clock: ["By the clock", "They do more on the dry turn, wait for the reset, or borrow from it.", ["alarm", "hotfix", "lights", "reschedule", "stash", "borrow", "build", "context", "crunch", "friday", "meeting", "scratch"]],
  presents: ["Presents", "They count what is in your sack, what you gave away, or what you open.", ["heavy", "favour", "launch", "refund", "pool", "split", "trial", "holiday"]],
  day: ["Day to day", "Hit, block, tidy up. They go with anything.", ["fix", "check", "refactor", "followup", "ticket", "pushback", "running", "commit", "think", "freeze", "blame", "quit", "triage", "logging", "cherry", "inbox", "window", "merge", "squash", "wall", "reboot", "shift"]],
  given: ["Put into your hand", "No reward offers them: a foe pushes them at you, or they come with something you took.", ["letter", "parcel", "notest", "warning", "later", "half"]],
} as const satisfies Readonly<Record<string, readonly [name: string, line: string, cards: readonly string[]]>>;
const groupOf = (card: string): string | undefined => Object.entries(GROUPS).find(([, [, , cards]]) => (cards as readonly string[]).includes(card))?.[0];

const HEAD = "Two heads on one goose: the one you hurt more this turn draws back and does nothing.", ICICLE = "It falls on you when its time is up. Break it off sooner, and it falls on whoever stands under it.";
const TOAD = "Beaten, it lets the next one out, smaller, which does nothing in the turn it comes.";
const FOES: Readonly<Record<string, OwnFoe>> = {
  flaky: { rule: "It hits on every other turn, so the blow falls on another turn of yours each time.", looks: "cuckoo clock legs bird pine cones" },
  cron: { rule: "It strikes once in three turns, always on your dry turn, and hits everybody beside it too.", looks: "grandfather clock tall pendulum" },
  leak: { rule: "Every blow is harder than the last. Enough damage in one turn shuts the tap, and it starts again from the first drop.", looks: "radiator bucket water dripping" },
  zombie: { rule: "Beaten, it lies on the floor, and gets up at the reset if you leave it there.", looks: "snowman carrot" },
  body: { rule: "The one that lies on the floor. It does nothing until the reset, and then it gets up.", looks: "snowman lying on the floor puddle" },
  cookie: { rule: "It hits nobody, but nothing behind it can be reached. It is back at the reset, smaller.", looks: "tablecloth feet curtain" },
  merge: { rule: `${HEAD} This one bites.`, looks: "goose two heads bird" },
  merge2: { rule: `${HEAD} This one drinks your limit.`, looks: "goose two heads bird" },
  timeout_small: { rule: ICICLE, looks: "icicle ice hanging" }, timeout: { rule: ICICLE, looks: "icicle ice hanging" }, timeout_big: { rule: ICICLE, looks: "icicle ice hanging" },
  spam: { rule: "It pushes letters into your hand, and its flap snaps harder for each one you still hold.", looks: "letter slot door mail letters" },
  heisenbug: { rule: "Only your first blow of each turn lands. After that it is behind the picture.", looks: "spider large picture" },
  watchdog: { rule: "Give it a card out of your hand and it does nothing this turn. After each reset it wants one more.", looks: "dog chain" },
  daemon: { rule: "It hits nobody and makes everybody else stronger. If it goes, your next reset gives less.", looks: "small sooty boiler stoker" },
  firewall: { rule: "One of its three doors is open each turn, and only cards of that size do it damage.", looks: "fireplace iron door fire oven" },
  captcha: { rule: "Every hit marks a square. Mark them all before the reset, and hits do double for a whole turn. It hits once for each you missed.", looks: "window nine panes squares pictures chimneys" },
  legacy: { rule: "Your first blow of a turn on a drawer pulls its cord, and something falls: on another drawer, on you, on your limit, or nothing.", looks: "cupboard drawers cords wardrobe" },

  phish: { rule: "At each reset it slips a card into your hand that hits hard, uses nothing and costs you minutes.", looks: "parcel doormat present trap" },
  creep: { rule: "Every turn one more shoot comes in. When the root goes, they all go.", looks: "climbing plant ivy root vine" },
  shoot: { rule: "One hits a little. There is one more every turn, until the root is gone.", looks: "plant shoot leaf tendril" },
  garbage: { rule: "As your turn ends it takes the dearest card you did not play. Beaten, it gives them all back.", looks: "possum bin rubbish" },
  deadlock: { rule: "Two that wait for each other while your night goes by. Hit one, and from then on they pinch by turns.", looks: "crab crabs claws" },
  recursion: { rule: TOAD, looks: "toad frog armchair" }, recursion_mid: { rule: TOAD, looks: "toad frog" }, recursion_small: { rule: TOAD, looks: "toad frog" }, recursion_last: { rule: "The last one. Nothing is inside.", looks: "toad frog tiny" },
  rollback: { rule: "At every reset by the clock it has nearly all its health back. A present you open is no reset to it.", looks: "buoy green bell" },
  fork: { rule: "Once they have all pricked, each one that is left becomes two.", looks: "cutlery forks drawer" },
  stairs: { rule: "Play exactly as many cards as it shows, and it misses you and breaks a step of its own.", looks: "steps stairs dark" },
  loop: { rule: "It hits once for each carriage, and couples on one more every round. One hard blow throws it off the rails for the turn.", looks: "toy train tree" },
  zone: { rule: "It moves your clock: one reset comes a turn late, the next a turn early.", looks: "cock rooster white roof" },
  globe: { rule: "Small blows leave cracks in its glass, one hard blow breaks it. After that hardly anything it does works.", looks: "snow globe house glass" },
  cloud: { rule: "On the full and the middle turn a card of yours goes up. On the dry turn it snows, harder for each, and they all come back and use nothing.", looks: "snow cloud snowstorm storm" },
  lights: { rule: "The first of three strings of lamps on one plug. Put it out, and the two behind it are dark as well.", looks: "red lamps string of lights house front" },
  lights_green: { rule: "The second string gives all three Block every turn. Put it out, and the white one is dark as well.", looks: "green lamps string of lights" },
  lights_white: { rule: "The third string adds a red lamp every turn, and the red string hits once for each.", looks: "white lamps string of lights" },
  queen: { rule: "You get at her only in a turn in which nobody is left on the road.", looks: "ant queen ants" },
  ant: { rule: "Each ant carries off a minute, and three on the dry turn. More come every turn.", looks: "ants leaves road" },

  race: { rule: "It hits in the middle of your turn, after as many cards as it shows.", looks: "cleaning robot vacuum socket" },
  printer: { rule: "As your turn ends it does to you what the last card you played did.", looks: "printer copier paper" },
  turnstile: { rule: "After a few cards it locks: you play no more this turn, and its bar hits you.", looks: "turnstile barrier lobby gate" },
  balancer: { rule: "What one of the three loses, all lose. Hits do half, but for the one whose door is open.", looks: "server cabinet rack three" },
  update: { rule: "It comes down in a few turns and takes your next hand with it. After that it is weak. You can pay to put it off.", looks: "roller shutter" },
  meeting: { rule: "End a turn without playing a card, and half of them get up and leave.", looks: "office chair swivel chairs table" },
  pointer: { rule: "Its sleeve points at a card you cannot play this turn. End a turn with your limit at nothing, and half of it falls in.", looks: "jacket chair coat empty" },
  regression: { rule: "The first thing you beat tonight, grown. The card that finished it then does nothing to it now.", looks: "cuckoo clock large patched" },
  pager: { rule: "Hit it with anything and it is quiet for the turn. If nobody answers, it fetches somebody who stays.", looks: "pager small grey box clip" },
  deadline: { rule: "It comes down a floor a turn, and when it is there it hits once, very hard. One hard blow holds it for a turn.", looks: "lift elevator red lamp floors" },
  mock: { rule: "It pushes empty parcels in front of itself, and falls on you harder for each that is left.", looks: "christmas tree parcels lobby" },
  parcel: { rule: "It stops one blow, however hard. There is nothing in it.", looks: "empty parcel box present" },
  debt: { rule: "It lends you some of your limit every turn. Your next reset gives more than that less, and it hits once more for each loan.", looks: "cash machine bank flap" },
  bottleneck: { rule: "Only so much damage gets through to it in a turn. The rest waits for the next, and the reset clears it.", looks: "toll gate barrier motorway" },
  car: { rule: "One gets through each turn, and all of them on the dry turn.", looks: "car lane queue brake lights" },
  consensus: { rule: "Five masts vote with their lamps. With three on, one blow falls, hardest on the dry turn. Enough damage in a turn puts one out until the reset.", looks: "radio mast red lamp" },

  krampus_list: { rule: "A card he has read out uses twice as much, until you play it all the same.", looks: "krampus horns goat legs grey sweater list" },
  krampus_basket: { rule: "What the clock keeps back lies in his basket. Hit the basket, and it falls out.", looks: "krampus horns goat legs grey sweater basket" },
  krampus_chain: { rule: "Each link of his chain takes 1 off your next reset. Every blow on him breaks one.", looks: "krampus horns goat legs grey sweater chain" },
  basket: { rule: "Take 6 health from it and the top thing falls out, up to 3 a turn.", looks: "basket glowing" },
};
const stands = (id: string): boolean => content.enemies[id as never] !== undefined;

const gift = (id: string): boolean => content.relics[id as never] !== undefined;
/** Everybody the presents are for: what they did, and what one gets. */
const PEOPLE: OwnEntries["pages"] = DEVELOPERS.map((d) => ({
  id: d.id, name: d.name, under: "Who is asleep in the houses", pic: sleeper(d.id), asks: ["developer", "who sleeps there", "desk"],
  text: [d.did, `For a present: ${d.gets.charAt(0).toLowerCase()}${d.gets.slice(1)}${gift(d.id) ? ` That is the [r:${d.id}].` : ""}`],
}));

/** A name of its own for each where two are called alike. */
const BESIDE: OwnEntries["beside"] = {
  "e:merge": "the head that bites", "e:merge2": "the head that drinks", "e:timeout_small": "the small one", "e:timeout": "the middle one", "e:timeout_big": "the big one",
  "e:krampus_list": "with the list", "e:krampus_basket": "with the basket", "e:krampus_chain": "with the chain",
};
const only = <T>(xs: Readonly<Record<string, T>>, has: (id: string) => boolean): Record<string, T> => Object.fromEntries(Object.entries(xs).filter(([id]) => has(id)));

const QUESTIONS: OwnEntries["questions"] = [
  { id: "left-over", on: "t:limit", q: "Is what I don't use lost when my turn ends?", a: "No. You have it on the next turn. Only the reset by the clock takes what is left.", also: ["do I lose unused limit", "should I spend everything each turn", "does my limit carry over"] },
  { id: "more-than-ten", on: "t:limit", q: `Can I have more than ${LIMIT}?`, a: `Yes, for a while: [c:borrow] and some artifacts go over it. With [r:sonnet] in front, what is left at a reset comes on top of the new ${LIMIT}.`, also: ["maximum limit", "over 10"] },
  { id: "clock-and-present", on: "t:present", q: "Does a present put the clock back?", a: "No. The clock goes on as it was. Opened on the dry turn, your limit is whole now and whole again next turn.", also: ["does opening a present reset the clock", "present on the dry turn"] },
  { id: "hand-goes", on: "t:present", q: "What happens to my hand when I open one?", a: `It goes to your discard pile, and you draw ${HAND} new cards. With [r:haruka] it stays.`, also: ["do I keep my cards when I open a present"] },
  { id: "more-presents", on: "t:present", q: "Where do I get more presents?", a: `Nowhere. You have ${SACK} again as the next act begins, and what you keep does not make it more.`, also: ["buy presents", "find presents", "how many presents"] },
  { id: "named-one", on: "t:present", q: "Why can't I open the last one in the sack?", a: "It has a name on it. It is for somebody, and it is not for you.", also: ["present with a name", "tag", "not this one"] },
  { id: "open-or-leave", on: "t:present", q: "Should I open one or leave it at a desk?", a: "Open one when it saves you more minutes than the note at the desk is worth to you. A gift that works in every fight is worth more the earlier you get it.", also: ["what are presents for", "when should I open a present"] },
  { id: "heal", on: "t:minutes", q: "How do I get minutes back?", a: "In an [s:rest], from some developers and artifacts, and after the last house of an act. A won fight alone gives none.", also: ["how do I heal", "get health back"] },
  { id: "block-stays", on: "t:block", q: "Can I keep Block for the next turn?", a: "No, it is gone as your next turn starts. [c:lights] keeps it until the reset, and [r:wedge] keeps a little.", also: ["does block stay", "save block"] },
  { id: "sent-together", on: "t:sent", q: "When does somebody I sent come home?", a: "At the start of the turn the card names. What they bring happens then by itself.", also: ["who is away", "errand"] },
  { id: "hint-foes", on: "t:dry", q: "What do I do with nothing left on the dry turn?", a: "Block before it comes: [c:alarm] pays you Block then, and cards like [c:workaround] work only at 0. Or open a present.", also: ["out of limit", "no limit left", "cannot play anything"] },
];

export const entries: OwnEntries = {
  say: {
    relic: ["artifact", "artifacts"], upgraded: "Improved", money: "cookies",
    acts: content.acts.map((a) => ({ name: a.name, ...(a.act === 1 ? { ground: "room/living" } : {}) })),
    rarities: { boss: "reindeer" },
    relicHow: { common: "Out of the drawer in a hacker house.", uncommon: "Out of the drawer in a hacker house, or from a developer you left a present for.", rare: "Out of the drawer in a hacker house, less often.", boss: "One goes in front before the first house, and one more after each act's last." },
    helper: { name: "Haiku", pic: "r:haiku" },
    examples: ["when does my limit come back", "what are presents for", "goose", "how do I heal", "Watchdog", "no limit left"],
  },
  sections: {
    how: { pic: LIGHTS }, cards: { pic: "c:refactor" }, foes: { pic: "e:flaky" }, relics: { name: "Artifacts", pic: "r:haiku", line: "They work by themselves, for the rest of the night." }, events: { name: "Stops", pic: "glyph:map" }, words: { pic: CLOCK },
    hints: { pic: PARCEL, line: "A deck that is about one of these is better than one about all of them." }, plan: { pic: "glyph:map" },
  },
  drawn: [LIGHTS, CLOCK, PARCEL, ...DEVELOPERS.map((d) => sleeper(d.id))],
  how: HOW,
  plain: PLAIN,
  called: { limit: "Limit", reset: "Reset", present: "Present", full: "Full turn", middle: "Middle turn", dry: "Dry turn", minutes: "Minutes" },
  known: ["minutes"],
  shows: { limit: "c:refactor", reset: "e:cron", present: "c:launch", block: "c:check", dry: "c:alarm", middle: "r:sione", full: "r:emeka", sent: "c:delegate", minutes: "s:rest", exhaust: "c:friday", exposed: "c:blame", bleeding: "c:logging", grit: "e:leak" },
  first: ["limit", "reset", "present", "minutes", "block", "dry"],
  wordGroups: [
    { id: "limit", name: "Your limit", words: ["limit", "reset", "full", "middle", "dry", "present"] },
    { id: "night", name: "You", words: ["minutes", "block"] },
    { id: "cards", name: "On the cards", words: ["sent", "exhaust"] },
    { id: "wears", name: "Under a figure", words: ["exposed", "bleeding", "grit"] },
  ],
  groups: Object.entries(GROUPS).map(([id, [name, line]]) => ({ id, name, line })),
  groupOf,
  worth: (card) => (card === "useit" ? 0 : undefined),
  without: Object.fromEntries(Object.keys(content.cards).filter(isForNow).map((id) => [`c:${id}`, "the rare card, as Putri gives it"])),
  goesToo: (to) => { const id = to.slice(2); return to.startsWith("r:") && DEVELOPERS.some((d) => d.id === id) ? [{ head: "Somebody gives it for a present", with: [`u:${id}`] }] : []; },
  foes: only(FOES, stands),
  beside: only(BESIDE, (to) => stands(to.slice(2))),
  pages: PEOPLE,
  questions: QUESTIONS,
};
