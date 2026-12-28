// What only a person can say of the game for its wiki (packages/wiki/src/entries-own.ts): how it is played, what the cards are about, what makes
// a foe another than the rest and what it looks like, and who is asleep in the houses. What helps against a foe is in hints.ts, the stops in
// events.ts, the words in terms.ts, and every number is read from the game.

import { caseId, createLog, newRun, observe, seed, startEncounter } from "../../../packages/core/src/index.ts";
import type { Address } from "../../../packages/wiki/src/entries.ts";
import type { OwnEntries, OwnFoe } from "../../../packages/wiki/src/entries-own.ts";
import { DEVELOPERS, namesOf } from "../content/developers.ts";
import { isForNow } from "../content/given.ts";
import { game } from "../content/index.ts";
import { RULES } from "../content/levels.ts";
import { HAND, LIMIT, SACK, WINDOW } from "../content/night.ts";
import { NO_OFFER, PROMOTION } from "../content/after.ts";
import { REINDEER } from "../content/relics.ts";

const { content } = game, { economy: eco, tuning } = content;

/** Where the foes of an act stand on their page: a room of its first houses, a street, a lobby. */
const GROUNDS: Readonly<Record<number, string>> = { 1: "room/living", 2: "room/suburb-street", 3: "room/city-lobby" };

/** What the dress draws itself (client/skin-wiki.tsx `Pic`). */
const LIGHTS = "santa/limit", CLOCK = "santa/clock", PARCEL = "santa/present", sleeper = (id: string): string => `santa/asleep/${id}`;

const HOW: OwnEntries["how"] = {
  line: "One fight, and you have it.",
  turn: [
    { head: "Look what is coming", text: "The large sign over a foe is what it does when you end this turn. The small ones beside it are its moves on the turns after that, until the clock resets.", shows: ["e:flaky", "glyph:hit"] },
    { head: "Cards cost tokens", text: `The number on a card is how many tokens it costs. You have ${LIMIT}, and what you spend stays spent when your turn ends.`, shows: ["c:fix", "c:refactor"] },
    { head: `Every ${WINDOW === 3 ? "third" : `${WINDOW}th`} turn you have ${LIMIT} again`, text: "The clock beside them counts the turns: full, middle, dry. What is left when the dry turn ends is gone, so spend it.", shows: [LIGHTS, CLOCK] },
    { head: "Keep some for the hit", text: "[t:block] stops that much damage, until your next turn starts. If the hit comes on the dry turn, keep some tokens for it.", shows: ["c:check", "glyph:guard"] },
    { head: "Or open a present", text: `You have ${LIMIT} tokens at once, and ${HAND} new cards. You carry ${SACK} for a whole act, and you cannot get more.`, shows: [PARCEL] },
    { head: "Or give it away", text: "After a fight you have won, somebody is asleep at a desk. Give them a present, and you get what the note says. In the last fight, they send you 1 token.", shows: [sleeper("ingrid")] },
  ],
  hard: [
    { head: "The night runs out", text: `A hit costs you health, and you start with ${eco.maxHp}. It does not come back after the fight. At 0 you lose.`, shows: ["glyph:health"] },
    { head: "Nobody hits by your clock", text: `One foe hits hard every other turn, one hits harder every turn, one hits hardest on your dry turn. Each asks you to spend the same ${LIMIT} tokens in another way.`, shows: ["glyph:hit"] },
    { head: "One sack for two things", text: "Each present you open yourself is one you cannot give away, and nobody gives you anything for it.", shows: [PARCEL] },
  ],
  run: [
    { head: "Who goes in front", text: "Before the first house you choose one of four reindeer. Each changes how your tokens work.", shows: REINDEER.slice(0, 2).map((id): Address => `r:${id}`) },
    { head: "The roofs", text: "The map shows every house of the act from the start: who sleeps there, and what they would give you.", shows: ["glyph:map"] },
    { head: "On the way", text: "At an [s:rest] you get health back or improve a card. A [s:shop] sells cards and artifacts for cookies. Under a [s:event] there is something to choose.", shows: ["glyph:rest", "glyph:gold", "glyph:event"] },
    { head: "The last house of the act", text: `The map shows who waits there. Afterwards your sack holds ${SACK} presents again, and one more reindeer goes in front.`, shows: ["glyph:last"] },
  ],
  harder: RULES.map((r) => ({ head: r.name, text: r.says })),
};

/** The families of the cards, as they were made. */
const GROUPS = {
  burn: ["Running low", "They count the tokens you have spent, or you can play them only when you have none left.", ["ship", "workaround", "byhand", "useit", "dnd", "paygo", "expense", "plug", "makedo"]],
  again: ["Pay once", "You pay for them once, and then they cost 0 for a while.", ["seen", "refresh", "samefix", "memoize", "warm", "again", "paste"]],
  sent: ["Subagents", "You pay for them now, and they do their job on a later turn.", ["delegate", "review", "until", "standup", "sync", "fan", "night", "allhands", "onboard"]],
  clock: ["By the clock", "They do more on the dry turn, wait for the next reset, or borrow from it.", ["alarm", "hotfix", "lights", "reschedule", "stash", "borrow", "build", "context", "crunch", "friday", "meeting", "scratch"]],
  presents: ["Presents", "They count the presents in your sack or the ones you gave away, or do more when you open one.", ["heavy", "favour", "launch", "refund", "pool", "split", "trial", "holiday"]],
  day: ["Day to day", "They deal damage, give you Block or draw cards. They fit into every deck.", ["fix", "check", "refactor", "followup", "ticket", "pushback", "running", "commit", "think", "freeze", "blame", "quit", "triage", "cherry", "inbox", "window", "merge", "squash", "wall", "reboot", "shift", "forcepush"]],
  faults: ["Faults", "They put Faults on foes, or do more to a foe that has some.", ["logging", "repro", "known", "fuzz", "wontfix", "trace", "coredump", "cascade"]],
  grows: ["Growing", "They do more damage the longer a fight lasts.", ["overfit", "learn", "scale"]],
  given: ["Put into your hand", "You are never offered them. A foe puts them into your hand, or they come with something else you took.", ["letter", "parcel", "notest", "warning", "later", "half"]],
} as const satisfies Readonly<Record<string, readonly [name: string, line: string, cards: readonly string[]]>>;
const groupOf = (card: string): string | undefined => Object.entries(GROUPS).find(([, [, , cards]]) => (cards as readonly string[]).includes(card))?.[0];

/** A foe: `sign`, the sign of its own whose words are the line of its page, or a `rule` where it has none that tells it whole. */
type Told = { readonly sign?: string; readonly rule?: string; readonly looks: string };
const BRINGS = "In each run he brings one of three things: his list, his basket or his chain. Point at him on the map, or at the last house, and it says which.";
/** Regression (a player with the wiki, 27 December 2026): the table said 26, the fight announced 62, and nothing on the page that this hit grows. */
const growsWith = (way: "list" | "basket" | "chain", what: string): string => { const { effect, hardEffect = effect } = game.content.enemies[`krampus_${way}` as never]!.pattern.actions[2]!, of = (e: typeof effect) => (e.find((o) => o.op === "attack") as unknown as { readonly amount: { readonly base: number; readonly per: number } }).amount, a = of(effect), b = of(hardEffect); return `On the dry turn he hits for ${a.base}, and for ${a.per} more for each ${what}. On Hard it is ${b.base}, and ${b.per} more for each. The number in the table is only one example. After each clock reset all his hits are harder.`; };
const ICICLE = "Kill it before it falls, and it hits whoever stands under it. Otherwise it hits you.";
/** What `n` votes hit for on the three turns, as the pack has it. */
const votes = (n: number, hard = false): string => { const [a, b, c] = game.content.enemies["consensus" as never]!.pattern.actions.slice(0, 3).map((m) => { const op = ((hard ? m.hardEffect : undefined) ?? m.effect).find((o) => o.op === "attack") as unknown as { readonly amount: { readonly base: number; readonly per: number } }; return op.amount.base + n * op.amount.per; }); return `${a}, ${b} and ${c}`; };

const FOES: Readonly<Record<string, Told>> = {
  flaky: { rule: "It hits you a little on one turn and hard on the next, so each time the hard hit comes on another turn of your clock.", looks: "cuckoo clock legs bird pine cones" },
  cron: { rule: "Its hardest hit always comes on your dry turn. Every other foe takes the same damage.", looks: "grandfather clock tall pendulum" },
  leak: { sign: "tap", looks: "radiator bucket water dripping" },
  zombie: { sign: "again", looks: "snowman carrot" },
  body: { rule: "Kill it before the clock resets, or it gets up again.", looks: "snowman lying on the floor puddle" },
  cookie: { sign: "front", looks: "tablecloth feet curtain" },
  merge: { sign: "heads", looks: "goose two heads bird" },
  merge2: { sign: "heads", looks: "goose two heads bird" },
  timeout_small: { rule: ICICLE, looks: "icicle ice hanging" },
  timeout: { rule: ICICLE, looks: "icicle ice hanging" },
  timeout_big: { rule: ICICLE, looks: "icicle ice hanging" },
  spam: { sign: "post", looks: "letter slot door mail letters" },
  terms: { sign: "twice", looks: "contract paper scroll snake magnifying glass offer promotion" },
  heisenbug: { sign: "look", looks: "spider large picture" },
  watchdog: { sign: "fed", looks: "dog chain" },
  daemon: { sign: "cold", looks: "small sooty boiler stoker" },
  firewall: { rule: "Each turn one of its doors is open. Only cards of the cost that stands on it can damage it.", looks: "fireplace iron door fire oven" },
  captcha: { sign: "squares", looks: "window nine panes squares pictures chimneys" },
  legacy: { sign: "cords", looks: "cupboard drawers cords wardrobe" },

  phish: { sign: "gift", looks: "parcel doormat present trap" },
  creep: { sign: "root", looks: "climbing plant ivy root vine" },
  shoot: { rule: "1 more comes every turn, up to 6. When you kill the root, they all die.", looks: "plant shoot leaf tendril" },
  garbage: { sign: "bin", looks: "possum bin rubbish" },
  deadlock: { sign: "locked", looks: "crab crabs claws" },
  recursion: { sign: "inside", looks: "toad frog armchair" },
  recursion_mid: { rule: "There are 2 smaller ones inside it. When you kill one, the next comes out and does nothing in its first turn.", looks: "toad frog" },
  recursion_small: { rule: "There is 1 smaller one inside it. When you kill it, that one comes out and does nothing in its first turn.", looks: "toad frog" },
  recursion_last: { rule: "There is nothing inside this one.", looks: "toad frog tiny" },
  rollback: { sign: "upright", looks: "buoy green bell" },
  fork: { sign: "fork", looks: "cutlery forks drawer" },
  stairs: { rule: "Play exactly as many cards as it shows, and it misses you and takes 12 damage.", looks: "steps stairs dark" },
  loop: { sign: "carriages", looks: "toy train tree" },
  zone: { sign: "zone", looks: "cock rooster white roof" },
  globe: { sign: "glass", looks: "snow globe house glass" },
  cloud: { sign: "above", looks: "snow cloud snowstorm storm" },
  lights: { sign: "string", looks: "red lamps string of lights house front" },
  lights_green: { sign: "string", looks: "green lamps string of lights" },
  lights_white: { sign: "string", looks: "white lamps string of lights" },
  queen: { sign: "behind", looks: "ant queen ants" },
  ant: { sign: "ants", looks: "ants leaves road" },

  race: { rule: "It hits you right after as many cards as it shows, or at the end of your turn if you play fewer.", looks: "cleaning robot vacuum socket" },
  printer: { sign: "copies", looks: "printer copier paper" },
  turnstile: { sign: "bar", looks: "turnstile barrier lobby gate" },
  balancer: { sign: "shared", looks: "server cabinet rack three" },
  update: { sign: "down", looks: "roller shutter" },
  meeting: { rule: "If you play no card this turn, some of them leave before the others hit you.", looks: "office chair swivel chairs table" },
  pointer: { sign: "nobody", looks: "jacket chair coat empty" },
  regression: { rule: "It remembers the card you won your first fight with. That card deals no damage to it.", looks: "cuckoo clock large patched" },
  pager: { rule: "Hit it this turn, or it calls another foe into the fight. It hits you either way.", looks: "pager small grey box clip" },
  deadline: { sign: "floor", looks: "lift elevator red lamp floors" },
  mock: { rule: "You cannot hit it until all the parcels are gone. It hits you harder for each one that is left.", looks: "christmas tree parcels lobby" },
  parcel: { sign: "empty", looks: "empty parcel box present" },
  debt: { sign: "flap", looks: "cash machine bank flap" },
  bottleneck: { sign: "lane", looks: "toll gate barrier motorway" },
  car: { sign: "line", looks: "car lane queue brake lights" },
  consensus: { sign: "vote", rule: `When 3 of the 5 are dead, you have won. Each turn one of them hits you for all that have a vote: ${votes(4)} with 4 votes, ${votes(3)} with 3, on the full, the middle and the dry turn. On Hard it is ${votes(4, true)}, or ${votes(3, true)}. With fewer than 3 votes nobody hits you.`, looks: "radio mast red lamp" },

  krampus_list: { sign: "names", rule: `${growsWith("list", "card on his list")} ${BRINGS}`, looks: "krampus horns goat legs grey sweater list" },
  krampus_basket: { rule: `The tokens the clock keeps back go into his basket. Hit the basket, and you get them back. ${growsWith("basket", "thing in it")} ${BRINGS}`, looks: "krampus horns goat legs grey sweater basket" },
  krampus_chain: { sign: "links", rule: `${growsWith("chain", "link in it")} ${BRINGS}`, looks: "krampus horns goat legs grey sweater chain" },
  basket: { sign: "things", looks: "wicker basket" },
};
const stands = (id: string): boolean => content.enemies[id as never] !== undefined;

/** What a sign of a foe says as the first fight it stands in begins. */
function saidBy(foe: string, sign: string, difficulty: "regular" | "hard"): string {
  const at = Object.values(content.cases).find((c) => c.enemies.some((e) => e.enemy === foe))!.id, state = newRun(game, { seed: seed(7), difficulty });
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId(at), soured: false, street: null });
  const { screen } = observe(game, state), says = screen.view !== "encounter" ? undefined : screen.enemies.filter((e) => e.enemy === foe).flatMap((e) => e.traits ?? []).find((t) => t.id === sign)?.says;
  if (says === undefined) throw new Error(`${foe} has no sign ${sign} as its first fight begins`);
  return says;
}
/** The same words, and beside each number the one it is on Hard, where that is another. */
function onBoth(says: string, hard: string): string {
  const [a, b] = [says, hard].map((s) => s.split(/(\d+)/)) as [string[], string[]];
  return a.length !== b.length ? says : a.map((x, i) => (x === b[i] ? x : `${x} (${b[i]} on Hard)`)).join("");
}
const lineOf = (foe: string, { sign, rule }: Told): string => [...(sign === undefined ? [] : [onBoth(saidBy(foe, sign, "regular"), saidBy(foe, sign, "hard"))]), ...(rule === undefined ? [] : [rule])].join(" ");

const gift = (id: string): boolean => content.relics[id as never] !== undefined;
/** Everybody the presents are for: what they did, and what one gets. */
const PEOPLE: OwnEntries["pages"] = DEVELOPERS.map((d) => ({
  id: d.id, name: d.name, under: "Who is asleep in the houses", pic: sleeper(d.id), asks: ["developer", "who sleeps there", "desk", ...namesOf(d).slice(1)],
  text: [d.did, `For a present: ${d.gets.charAt(0).toLowerCase()}${d.gets.slice(1)}${gift(d.id) ? ` The artifact: [r:${d.id}].` : ""}`, `In another house the one at this desk is called ${namesOf(d).slice(1, -1).join(", ")} or ${namesOf(d).at(-1)}.`],
}));

/** A name of its own for each where two are called alike. */
const BESIDE: OwnEntries["beside"] = {
  "e:merge": "the head that bites", "e:merge2": "the head that drinks", "e:timeout_small": "the small one", "e:timeout": "the middle one", "e:timeout_big": "the big one",
  "e:krampus_list": "with the list", "e:krampus_basket": "with the basket", "e:krampus_chain": "with the chain",
};
const only = <T>(xs: Readonly<Record<string, T>>, has: (id: string) => boolean): Record<string, T> => Object.fromEntries(Object.entries(xs).filter(([id]) => has(id)));

const QUESTIONS: OwnEntries["questions"] = [
  { id: "promotion", on: "t:token", q: "What is the Special Holiday Promotion?", a: `The reason why Santa Claude still works after Christmas. It is ${PROMOTION[1]}, and the time that is left is counted on the title and over the map. No rule of the game depends on it, and your run goes on after it. ${NO_OFFER}`, also: ["promotion", "countdown", "January 3rd", "4pm PT", "what happens when the time runs out"] },
  { id: "krampus-still", on: "e:krampus_list", q: "Why is he still here after Christmas?", a: "Somebody gave him a guest pass, and nobody can cancel it. No rule of the game depends on it.", also: ["why is Krampus still here", "guest pass", "31 days"] },
  { id: "terms-present", on: "e:terms", q: "Does a present count for its hit?", a: "Opening one adds nothing. The tokens you spend after it count like all the others.", also: ["the catch", "fine print and presents"] },
  { id: "meter-one", on: "r:meter", q: "What about a card that costs 1?", a: "It still costs 1. The half is rounded up." },
  { id: "tonight-which", on: "r:tonight", q: "Which present do I open first?", a: "This one. The ones in your sack are only used after it.", also: ["does it use up my own presents"] },
  { id: "left-over", on: "t:token", q: "Do I lose the tokens I don't spend when my turn ends?", a: "No. You still have them on your next turn. Only when the clock resets, after the dry turn, is the rest gone.", also: ["do I lose unused limit", "do I lose unused tokens", "should I spend everything each turn", "do tokens carry over"] },
  { id: "more-than-ten", on: "t:token", q: `Can I have more than ${LIMIT} tokens?`, a: "Yes. When a text says that you gain tokens, they come on top of what you have. With [r:sonnet] in front, you also keep the ones that are left at a reset.", also: ["maximum tokens", "maximum limit", "over 10"] },
  { id: "clock-and-present", on: "t:present", q: "Does a present set the clock back?", a: `No. The clock goes on as before. If you open one on the dry turn, you have ${LIMIT} tokens now and ${LIMIT} again next turn.`, also: ["does opening a present reset the clock", "present on the dry turn"] },
  { id: "hand-goes", on: "t:present", q: "What happens to my hand when I open one?", a: `You discard it and draw ${HAND} new cards. With [r:haruka] you keep it, and with [r:fable] the card in his place.`, also: ["do I keep my cards when I open a present"] },
  { id: "hand-full", on: "t:present", q: "How many cards can I hold?", a: `${game.content.economy.handCap}. When your hand is full you draw no more, and those cards stay in the draw pile. A card that would come back to your hand goes to your discard pile.`, also: ["hand limit", "maximum hand size", "full hand", "too many cards"] },
  { id: "more-presents", on: "t:present", q: "Where do I get more presents?", a: `Your sack is filled up to ${SACK} when the next act begins, and the ones you still have do not make it more. [r:tonight] is one more for a single fight.`, also: ["buy presents", "find presents", "how many presents"] },
  { id: "named-one", on: "t:present", q: "Why can't I open the last one in the sack?", a: "It has a name on it. It is for somebody, and it is not for you.", also: ["present with a name", "tag", "not this one"] },
  { id: "open-or-leave", on: "t:present", q: "Should I open one or give it away?", a: "Open one when it saves you more health than the gift is worth to you. A gift that works in every fight is worth more the earlier you get it.", also: ["what are presents for", "when should I open a present"] },
  { id: "heal", on: "t:health", q: "How do I get health back?", a: "At an [s:rest], from some developers and artifacts, and after the last house of an act. Winning a fight alone gives you none.", also: ["how do I heal", "get minutes back"] },
  { id: "block-stays", on: "t:block", q: "Can I keep Block for the next turn?", a: "No, it is gone when your next turn starts. [c:lights] keeps it until the next reset, and [r:wedge] keeps a little.", also: ["does block stay", "save block"] },
  { id: "sent-together", on: "t:subagent", q: "When does a subagent come back?", a: "At the start of the turn the card names. It does its job then, by itself.", also: ["who is away", "errand", "when does it come home"] },
  { id: "hint-foes", on: "t:dry", q: "What do I do with 0 tokens on the dry turn?", a: "Prepare for it: [c:alarm] gives you Block when the dry turn starts, and cards like [c:workaround] are played at 0 tokens. Or open a present.", also: ["out of tokens", "no tokens left", "no limit left", "cannot play anything"] },
  // What is true of one thing and stands on no card.
  { id: "fan-subagents", on: "c:fan", q: "Are the cards it sends subagents in everything?", a: "Yes. [c:sync] counts each one that comes back, [c:standup] brings them back at once, and what [c:onboard] has taught goes on every hit of an attack you send." },
  { id: "sync-many", on: "c:sync", q: "How does it go on when many come back in one turn?", a: "The 1st, 3rd, 6th, 10th, 15th, 21st, 28th and so on each add a step, with no end to it. If fifteen come back in one turn, [c:sync] deals 135 damage to every foe in all.", also: ["how many subagents count", "sync up limit", "does it stop"] },
  { id: "onboard-many", on: "c:onboard", q: "How does it go on when many come back in one turn?", a: "The 1st, 3rd, 6th, 10th, 15th, 21st, 28th and so on each count, with no end to it. If fifteen come back in one turn, the ones you send later deal 10 more damage.", also: ["how many subagents count", "onboarding limit"] },
  { id: "memoize-cached", on: "c:memoize", q: "What does the better one do with [c:warm]?", a: "The card you choose is Cached and costs 0 at once. With [c:warm] in play, before or after, it costs 0 for the rest of the fight.", also: ["memoize and warm cache", "costs 0 forever"] },
  { id: "memoize-scratch", on: "c:memoize", q: "Does it pay for [c:scratch]?", a: "No, you pay for that one in parts. The better [c:memoize] makes it Cached all the same: after its damage it goes back into your draw pile and needs all its tokens anew." },
  { id: "warm-memoize", on: "c:warm", q: "Can I use it with a card that is not Cached?", a: "Yes, with the better [c:memoize]. It makes a card Cached, and with [c:warm] that card costs 0 for the rest of the fight.", also: ["make a card cached", "memoize"] },
  { id: "build-present", on: "c:build", q: "What if I open a present before the clock resets?", a: "The damage comes at once when you open a present." },
  { id: "stash-present", on: "c:stash", q: "What if I open a present before the clock resets?", a: "The card comes back at once when you open a present." },
  { id: "samefix-copies", on: "c:samefix", q: "Do two copies count together?", a: "Yes. All copies of a card count together." },
  { id: "cached-copies", on: "t:cached", q: "Do two copies of a Cached card count together?", a: "Yes. All copies of a card count together." },
  { id: "refund-twice", on: "c:refund", q: "What if I play two before the reset, or one with [c:friday]?", a: "Only one refill is missing, the next one. With [c:friday] you also lose the tokens you have left.", also: ["two refunds"] },
  { id: "alarm-twice", on: "c:alarm", q: "What if I schedule two?", a: "The Block of both adds up." },
  { id: "cherry-again", on: "c:cherry", q: "Can I take the same card again?", a: "You can take the same card only once a turn." },
  { id: "reschedule-again", on: "c:reschedule", q: "Can I put the same foe off again?", a: "You can put a foe off only once until the next reset." },
  { id: "meeting-foes", on: "c:meeting", q: "What do the foes and the clock do?", a: `Each foe does the move it shows now, one turn later. The clock goes on. With the better card, you draw ${tuning.draw} cards on top of the hand you keep.` },
  { id: "pushback-half", on: "c:pushback", q: "How much damage is that with an odd number of Block?", a: "A half is rounded down. The card in your hand shows the number." },
  { id: "shift-foes", on: "c:shift", q: "When do the foes act?", a: "The foes act once, after your second turn." },
  { id: "paste-not", on: "c:paste", q: "What can it not copy?", a: "It cannot copy a power or a card that is used up." },
  { id: "fable-place", on: "r:fable", q: "Where is his place?", a: "Beside your hand, next to the button that ends your turn. Drag a card there whenever you like in your turn. It is not thrown away with your hand: not when your turn ends, not at a reset, not when you open a present, and not by a card like [c:inbox]. A foe can still take it. You can play it from there, or drag it back.", also: ["keep a card", "hold a card", "save a card for the next turn", "place beside the hand", "how do I keep a card"] },
  { id: "fable-two", on: "r:fable", q: "Can I keep two cards?", a: "No. Put another card there, and the first one goes back into your hand.", also: ["change the card in his place"] },
  { id: "opus-not", on: "r:opus", q: "Which cards do not work a second time?", a: "[c:shift], [c:holiday] and [c:refund] work only once. The next card that costs enough does." },
  { id: "launch-half", on: "c:launch", q: "Does Half a Present double it too?", a: "Yes. [c:half] doubles it too." },
  { id: "squash-for", on: "c:squash", q: "What is it good for?", a: "It is one single hit. That helps against the [e:loop], [e:globe] and [e:deadline], which mind only large hits." },
  { id: "pads-block", on: "r:pads", q: "What if I have Block?", a: "Block stops its part first. You lose half of the rest." },
  { id: "pointer-dies", on: "e:pointer", q: "When does it die at once?", a: "At 15 health or less it dies when you spend your last token." },
  { id: "turnstile-dead", on: "e:turnstile", q: "What if I kill it before it locks?", a: "Kill it, and you can play on." },
  { id: "cloud-back", on: "e:cloud", q: "How long does a card that comes back cost 0?", a: "A card that comes back costs 0 until you play it." },
];

const told: Readonly<Record<string, OwnFoe>> = Object.fromEntries(Object.entries(FOES).filter(([id]) => stands(id)).map(([id, f]) => [id, { rule: lineOf(id, f), looks: f.looks }]));

export const entries: OwnEntries = {
  say: {
    relic: ["artifact", "artifacts"], upgraded: "Improved", money: "cookies",
    acts: content.acts.map((a) => ({ name: a.name, ...(GROUNDS[a.act] === undefined ? {} : { ground: GROUNDS[a.act]! }) })),
    rarities: { boss: "reindeer" },
    relicHow: { common: "From the drawer in a hacker house.", uncommon: "From the drawer in a hacker house, or from a developer you give a present to.", rare: "From the drawer in a hacker house, less often.", boss: "One goes in front before the first house, and one more after each act's last fight." },
    helper: { name: "Haiku", pic: "r:haiku" },
    examples: ["when do my tokens come back", "what are presents for", "goose", "how do I heal", "Watchdog", "no tokens left"],
  },
  sections: {
    how: { pic: LIGHTS }, cards: { pic: "c:refactor" }, foes: { pic: "e:flaky" }, relics: { name: "Artifacts", pic: "r:haiku", line: "They work by themselves, for the rest of the run." }, events: { name: "Stops", pic: "glyph:map" }, words: { pic: CLOCK },
    hints: { pic: PARCEL, line: "A deck that is about one of these is better than one about all of them." }, plan: { pic: "glyph:map" },
  },
  drawn: [LIGHTS, CLOCK, PARCEL, ...DEVELOPERS.map((d) => sleeper(d.id))],
  how: HOW,
  known: ["health"],
  shows: { token: "c:refactor", reset: "e:cron", dry: "c:alarm", subagent: "c:delegate", cached: "c:seen", bleeding: "c:logging", block: "c:check", exhaust: "c:friday", present: "c:launch", health: "s:rest", weakest: "c:wall", exposed: "c:blame", grit: "e:leak" },
  first: ["token", "reset", "present", "health", "block", "dry"],
  wordGroups: [
    { id: "tokens", name: "Your tokens", words: ["token", "reset", "dry", "present"] },
    { id: "night", name: "You", words: ["health", "block"] },
    { id: "cards", name: "On the cards", words: ["subagent", "cached", "exhaust", "weakest"] },
    { id: "wears", name: "Under a figure", words: ["bleeding", "exposed", "grit"] },
  ],
  groups: Object.entries(GROUPS).map(([id, [name, line]]) => ({ id, name, line })),
  groupOf,
  worth: (card) => (card === "useit" ? 0 : undefined),
  without: Object.fromEntries(Object.keys(content.cards).filter(isForNow).map((id) => [`c:${id}`, "the rare card, as Putri gives it"])),
  goesToo: (to) => { const id = to.slice(2); return to.startsWith("r:") && DEVELOPERS.some((d) => d.id === id) ? [{ head: "Somebody gives it for a present", with: [`u:${id}`] }] : []; },
  // (the owner, 2026-12-25) Cards that are called after a command of Claude Code say so.
  cardsFrom: { alarm: "In Claude Code: /schedule.", delegate: "In Claude Code: /goal.", until: "In Claude Code: /goal." },
  once: { "c:alarm": "Set an Alarm", "c:reschedule": "Reschedule", "c:delegate": "Delegate" },
  foes: told,
  // The sign whose words are the line at the head of the page is not told again among its rules.
  lineIs: (line, foe) => (told[foe]?.rule !== undefined && line.endsWith(told[foe].rule) ? "tabled" : undefined),
  beside: only(BESIDE, (to) => stands(to.slice(2))),
  pages: PEOPLE,
  questions: QUESTIONS,
};
