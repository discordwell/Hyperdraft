// What only a person can say of Moult for its wiki (packages/wiki/src/entries-own.ts): how it is played, each word said
// without another of the game's words in it, what the cards are about, what a foe looks like. Tips on play are in
// hints.ts, what the bestiary tells in leaves.ts, and every number here is read from the game.

import type { CardDef, CaseDef } from "../../../packages/core/src/index.ts";
import { RACK, cardTextAt } from "../../../packages/core/src/index.ts";
import type { Address, EventEntry, EventKind, Row, SignEntry, StopEntry } from "../../../packages/wiki/src/entries.ts";
import type { OwnEntries, OwnFoe } from "../../../packages/wiki/src/entries-own.ts";
import { PLATES } from "../client/pages/pictures.ts";
import { blowCards } from "../content/cards/blows.ts";
import { castCards } from "../content/cards/casts.ts";
import type { Way } from "../content/cards/index.ts";
import { leans } from "../content/cards/index.ts";
import { limbCards } from "../content/cards/limbs.ts";
import { moultCards } from "../content/cards/moults.ts";
import { shellCards } from "../content/cards/shell.ts";
import { softCards } from "../content/cards/soft.ts";
import { EVENTS } from "../content/events.ts";
import { game } from "../content/index.ts";
import { PEOPLE } from "../content/people.ts";
import { jarCards } from "../content/potions.ts";
import type { RoomData } from "../mechanics/beasts.ts";
import { DRAGS } from "../mechanics/beasts.ts";
import { OFFER, isLoy } from "../mechanics/beasts/loy.ts";
import { MOULT } from "../mechanics/kinds.ts";
import { TUNING } from "../mechanics/moult.ts";
import { hints } from "./hints.ts";
import { once } from "./once.ts";
import { LAST, said } from "./run.ts";
import { moveSigns, symbols } from "./signs.ts";
import { signs } from "./pictures.ts";

const { content } = game, { economy: eco, tuning } = content;
const { holds, per, grows, cost, limbs, wears } = TUNING;
/** An amount of Shell for an example of what a moult gives. */
const SOME = 4 * per;

const HOW: OwnEntries["how"] = {
  turn: [
    { head: "Look what is coming", text: "The signs over a foe say what it does when you end your turn, and how hard it hits.", shows: ["e:watchman", "glyph:hit", "glyph:winds"] },
    { head: "Use your cards", text: `You have ${tuning.draw} cards and ${eco.energy} [[t:energy|energy]]. Drag a card onto a foe to hit it.`, shows: ["c:cut", "c:plate", "glyph:energy"] },
    { head: "Your Shell stays on", text: `[[t:holds|Shell]] stops the hits. What the foes leave of it is still there next turn. It holds ${holds} at first, and what goes over is lost.`, shows: ["glyph:guard", "c:plate"] },
    { head: "Climb out of it", text: `Once a turn, for ${cost} energy, you can [[t:moult|moult]]. All your Shell is gone, and you hit harder for the rest of the fight: 1 [[t:grit|Might]] for every ${per} Shell.`, shows: ["glyph:moult", "glyph:grit"] },
    { head: "Or wait a turn", text: `Shell that is still on from last turn counts double. ${SOME} Shell makes ${SOME / per} Might now, or ${(2 * SOME) / per} next turn, if the foes leave it on you.`, shows: ["glyph:guard", "glyph:grit"] },
    { head: "End your turn", text: "The foes do what their signs said. Then you draw again, with whatever Shell they left you.", shows: ["glyph:hit"] },
  ],
  hard: [
    { head: "They smell a moult", text: "Moult, and a foe that was not going to attack comes for you this turn. You have nothing on.", shows: ["glyph:smells_moult", "glyph:soft"] },
    { head: "Limbs come off", text: `You have ${limbs} [[t:limb|limbs]], and you draw a card fewer for each one lost. The first moult of a turn grows them back.`, shows: ["glyph:limb"] },
    { head: "Every foe has a rule", text: "Some answer your first hit, some count your cards. Read what stands under a foe before you touch it.", shows: ["e:trapjaw", "e:death_watch"] },
  ],
  run: [
    { head: "Choose your road", text: "You see the whole map of an act from the first step. There is always a rest before the boss.", shows: ["s:fight", "s:event", "s:shop", "s:rest"] },
    { head: "Win, and take a card", text: `You get pearls and one of ${eco.offerSize} cards. Or none. On Regular you heal ${eco.healAfterCase.regular}, too.`, shows: ["glyph:gold", "glyph:deck"] },
    { head: "Three acts, three bosses", text: "When a boss falls you heal all you have lost, or most of it on Hard. Beat the third, and you have won the run.", shows: ["glyph:last"] },
  ],
};

/** A word said to somebody who knows none of the others. */
const PLAIN: OwnEntries["plain"] = {
  holds: "Your armour. It stops damage, and what is left of it is still on you next turn. Only so much of it fits.",
  moult: "You climb out of your armour. All of it is gone at once, and you hit harder for the rest of the fight. The more you took off, the harder.",
  grit: "Every one of your hits does that much more, for the rest of the fight.",
  soft: "You have no armour on. Every blow lands on you. Some cards are at their best like this.",
  limb: "You start with four. For each one you lose, you draw one card fewer every turn.",
  cast: "The armour you climbed out of. It lies beside you, and some cards put it to use.",
  energy: `What you pay for cards with. You get ${eco.energy} every turn, and you can't save it up.`,
  exposed: "Every hit on it does half as much again. It wears off, a turn at a time.",
  shaken: "Its hits do a third less. It wears off, a turn at a time.",
  bleeding: "It loses that much health at the start of its turn, and one less each time.",
  goes: "You can use that card once in a fight.",
};
const STOP_WORD: Readonly<Record<string, string>> = { fight: "stop-fight", hard: "stop-hard", event: "stop-event", shop: "stop-shop", rest: "stop-rest", chest: "stop-chest" };
const WORD_SIGNS: OwnEntries["wordSigns"] = { holds: "guard", moult: "moult", soft: "soft", limb: "limb", cast: "cast", energy: "energy", goes: "goes", ...Object.fromEntries(Object.entries(STOP_WORD).map(([kind, word]) => [word, kind])) };

// ---- the cards ------------------------------------------------------------------------------------------------------

const FILES: readonly (readonly [group: string, cards: readonly { readonly id: string }[]])[] = [["blows", blowCards], ["shell", shellCards], ["moults", moultCards], ["soft", softCards], ["limbs", limbCards], ["casts", castCards], ["jars", jarCards]];
const GROUP_OF = new Map(FILES.flatMap(([group, cards]) => cards.map((c) => [c.id, group] as const)));
const GROUPS: OwnEntries["groups"] = [
  { id: "blows", name: "Blows", line: "Hit it. They get better every time you moult." },
  { id: "shell", name: "Shell", line: "Put it on. What you don't lose stays on." },
  { id: "moults", name: "Moulting", line: "Climb out more often, or get more for it." },
  { id: "soft", name: "Soft", line: "At their best with no Shell on." },
  { id: "limbs", name: "Limbs", line: "You pay with an arm. A moult grows it back." },
  { id: "casts", name: "Old shells", line: "Use the shell you climbed out of." },
  { id: "jars", name: "Jars", line: "You carry them beside your deck. Each is used once, for no energy." },
  { id: "junk", name: "What gets into your deck", chip: "Junk", line: "You don't want these. Some choices and some foes put them there." },
];
/** What a card of the game's own mechanic does, by its text, as one looks for it. */
const DOES: readonly (readonly [string, RegExp])[] = [["damage", /\bdeals? |as damage|damage to/i], ["every foe", /every foe/i], ["shell", /\bgain[^.]*Shell/i], ["might", /Might/], ["moult", /\bmoult/i], ["draw", /\bdraw/i], ["energy", /energy/i], ["limbs", /\blimb/i], ["the old shell", /\bold shell/i], ["soft", /\bSoft\b/], ["heal", /\bheal/i]];
const textOf = (id: string): string => { const c = content.cards[id as never] as CardDef; return `${cardTextAt({ game, combat: null }, c, 0)} ${c.type === "junk" ? "" : cardTextAt({ game, combat: null }, c, 1)}`; };

// ---- the foes -------------------------------------------------------------------------------------------------------

/** What a foe has its eye on, by its rules. */
const AIM_OF: Readonly<Record<string, string>> = { nips: "limbs", limbs: "limbs", barbers: "limbs", dresses: "cast", rasps: "shell", strips: "shell", undoes: "shell", glues: "hand", tastes: "hand", robs: "hand", carries: "relics" };
const LOOKS: Readonly<Record<string, string>> = {
  watchman: "beetle blue purple dung mites", trapjaw: "ant brown jaws", corpse_carrier: "bug under a heap of dead ants", bombardier: "beetle orange blue spray", sexton: "beetle black orange stripes", sexton_hen: "beetle black orange stripes digging",
  grub: "maggot worm larva white fat", ked: "fly brown", pismire: "ant red brown", snail_hunter: "beetle black thin long neck", squire: "man patched shirt boathook", antlion: "big jaws sand pit", slater: "woodlouse grey pill bug", annis: "woman apron claw butcher",
  stag: "stag beetle horns antlers", wallfish: "snail striped shell", hornet: "wasp yellow black", dor: "beetle black dung ball", forty_legs: "centipede millipede",
  victuallers_man: "man white apron cook", sabre_wasp: "small black wasp drill", chinch: "bedbug brown flat bug", dubber: "old man apron kneeling", spitter: "spider yellow black spots", long_legs: "spider daddy long legs thin", blackbeetle: "cockroach dark blue", chucker_out: "man bouncer one big claw",
  earwig: "earwig pincers eggs", earwig_young: "small pale earwig", thumb_splitter: "mantis shrimp green blue", queue_1: "man in blue armour mace", queue_2: "man in armour", queue_3: "man in armour", queue_4: "man in a patched shirt", death_watch: "hole in a wooden beam dust", number_nine: "door cupboard dark curtain", robber: "purple coconut crab", victualler: "cauldron copper pot", upholsterer: "bee leaf", porter: "man relics crab",
  vinegaroon: "whip scorpion black green tail", seam_louse: "louse blue many legs", courser: "tiger beetle green spots", doorhead: "round stone door arch", master_gunner: "man huge claw on a prop cannon", barber_surgeon: "man many arms white scissors", taster: "fat man napkin fork goblet", headsman: "praying mantis green", petitioner: "caterpillar grub yellow spots", sir_aubrey: "knight sword yellow sac", sac: "yellow sac bag roots", bet_hannaway: "woman armour fists anemones", stinger: "sea anemone",
  lord_left: "louse blue jug chain", lord_right: "louse thin green", lord_nape: "louse white green", kings_leg: "blue lobster leg", kings_tongue: "woodlouse between blue wings", dowager_1: "lady blue dress", dowager_2: "lady blue dress", dowager_3: "lady blue dress", dowager_empty_1: "empty dress", dowager_empty_2: "empty dress", king_at_nineteen: "blue lobster armour young king", lord_claw: "lord in the suit", lord_legs: "lord in the suit", lord_head: "lord in the suit",
};
/** What makes a foe another than the rest, where no rule at its feet says it whole. */
const RULES: Readonly<Record<string, string>> = {
  grub: "Weak and hungry. Three of them come up where a Sexton has buried somebody.",
  annis: "She shows two blows each turn. One falls if you end your turn in Shell, the other if you end it Soft.",
  wallfish: "It rasps the Shell off you and puts it on. At half its health it shuts itself in and shoots.",
  hornet: "Its bites take your limbs. When you have none to spare, it carries you off.",
  earwig_young: "Weak and hungry. They come out of the Earwig's eggs all together.",
  stinger: "Bet Hannaway fights with one of these in each fist. While she holds one, your hits on her do half.",
  lord_left: "It pours vinegar on you before the others strike, and that takes Shell off you.",
  lord_right: "It hooks you every turn, and hardest the turn after the King's leg has come down.",
  dowager_3: "The largest and the last. There is no size after this one.",
  loy: "Loy has no shell left, and goes as you end your turn.",
  loy_dressed: "Loy has put on all the Shell you handed over, and hits you with it at once.",
};
/** One of the bosses' shells that Loy gets into: what stood there before is what one knows it by. */
const inShell = (id: string): string | undefined => ((boss) => (boss === undefined ? undefined : `Loy does in it what ${boss.name.replace(/^The /, "the ")} did. Break it, and it comes down on you.`))(isLoy(id) ? content.enemies[id.slice("loy_".length) as never] as { readonly name: string } | undefined : undefined);
const FOES: Readonly<Record<string, OwnFoe>> = Object.fromEntries(Object.values(content.enemies).map((d): [string, OwnFoe] => {
  const id: string = d.id, rule = RULES[id] ?? inShell(id), looks = LOOKS[id];
  const aims = [...new Set((d.traits ?? []).flatMap((t) => AIM_OF[t.id] ?? []))];
  return [id, { ...(rule === undefined ? {} : { rule }), ...(looks === undefined ? {} : { looks }), ...(aims.length === 0 ? {} : { aims }) }];
}));

// ---- the road -------------------------------------------------------------------------------------------------------

const eventKinds: readonly EventKind[] = [{ id: "event", name: "At an Event", line: "You can always walk on, and that costs nothing.", stop: "event", pic: "glyph:event" }];
const events: readonly EventEntry[] = EVENTS.map((e): EventEntry => {
  // Who stands there under a name that is not his has none here either (run.ts `eventLines`).
  const by = e.who === undefined || e.who === "loy" ? undefined : PEOPLE[e.who].name, pic = `event/${e.id}`;
  return {
    id: e.id, name: e.name, kind: "event", act: e.act, ...(e.act > 1 ? { waits: { act: e.act } } : {}), ...(PLATES[pic] === undefined ? {} : { pic }),
    says: { ...(by === undefined ? {} : { by }), text: e.says },
    ways: e.choices.map((c) => ({ name: c.label, ...(c.pays.length === 0 ? {} : { asks: `${c.pays.map((x) => said(x, true)).join(". ")}.` }), gives: `${c.gets.map((x) => said(x, false)).join(". ")}.` })),
  };
});

const range = (g: number | { readonly min: number; readonly max: number }): string => (typeof g === "number" ? `${g}` : `${g.min} to ${g.max}`);
const stop = (id: string, name: string, line: string): StopEntry => ({ id, name, line, pic: `glyph:${id}`, ...(STOP_WORD[id] === undefined ? {} : { word: STOP_WORD[id] }) });
const stops: readonly StopEntry[] = [
  stop("fight", "Fight", `It pays ${range(eco.gold.normal)} pearls and one of ${eco.offerSize} cards.`),
  stop("hard", "Hard fight", `A harder fight. It pays ${range(eco.gold.elite)} pearls, one of ${eco.offerSize} cards and a relic.`),
  stop("event", "Event", "Two or three things you may do. Each says what it costs and what it gives before you choose."),
  stop("shop", "Shop", `It sells ${eco.fence.cards} cards, ${eco.fence.relics} relics and jars. One card is at half price. It also takes a card out of your deck, for ${eco.removal.base} pearls the first time.`),
  stop("rest", "Rest", `Heal ${eco.restHeal / 100}% of your health, or upgrade a card. There is one before every boss.`),
  stop("chest", "Oyster", "Three relics. It shuts on the first you take."),
  stop("last", "Boss", `The end of the act. It pays ${range(eco.gold.boss)} pearls, a card, and one of three boss relics.`),
];

// ---- the signs ------------------------------------------------------------------------------------------------------

/** What only one moment of a fight makes true, said for every fight. */
const SIGN_LINES: Readonly<Record<string, string>> = {
  leg: "The King's leg comes down here: on whoever strikes the hardest blow this turn.",
  order: "What nobody may do this turn. Do it, and you break the order.",
  orderNext: "What nobody may do next turn.",
  again: "It strikes once more on the turn it says, if the Sac lives.",
};
/** Whose a sign is: the relic's that has its name, else the foe's whose rule it is, where few have that rule. */
function ruleOf(sign: string, name: string): Pick<SignEntry, "to"> {
  const relic = Object.values(content.relics).find((r) => r.name === name);
  if (relic !== undefined) return { to: `r:${relic.id}` };
  const its = Object.values(content.enemies).filter((d) => !LAST.is(d.id) && (d.traits ?? []).some((t) => t.id === sign));
  return its.length === 0 || its.length > 4 ? {} : { to: `e:${its[0]!.id}` };
}
/** The key of the page's signs (signs.ts), each drawing once: what a foe's move shows, then what stands at its feet, on the hero and in the margin. */
function keyOfSigns(): readonly SignEntry[] {
  const moves = Object.entries(moveSigns()).flatMap(([sign, g]) => ("line" in g && typeof g.line === "string" ? [{ sign, name: g.title, line: g.line }] : []));
  const all = [...moves, ...symbols().map((s) => ({ sign: s.glyph!, name: s.name, line: s.short }))].map((s) => ({ ...s, line: SIGN_LINES[s.sign] ?? s.line }));
  const had = new Set<string>();
  return all.filter((s) => { const as = `${signs.paintOf(s.sign)} ${s.name}`; return !had.has(as) && had.add(as) !== undefined; }).map((s) => ({ ...s, ...ruleOf(s.sign, s.name) }));
}

// ---- questions ------------------------------------------------------------------------------------------------------

const QUESTIONS: OwnEntries["questions"] = [
  { id: "shell-stays", on: "t:holds", q: "Does my Shell go away when the turn ends?", a: `No. What is left of it stays on. It holds ${holds} at first, and what goes over is lost.`, also: ["does shell stay", "is shell like block", "do I lose shell each turn"] },
  { id: "shell-most", on: "t:holds", q: `How do I hold more than ${holds} Shell?`, a: `[[t:moult|Moult]]. Your shell holds ${grows} more from then on, for the rest of the fight. A few cards and relics let it hold more, too.`, also: ["maximum shell", "shell limit", "max shell"] },
  { id: "moult-gives", on: "t:moult", q: "What do I get for a moult?", a: `1 [[t:grit|Might]] for every ${per} Shell you take off. Shell that was still on from last turn counts double.`, also: ["how much might does a moult give", "is moulting worth it"] },
  { id: "moult-smell", on: "t:moult", q: "Why did it attack me? It wasn't going to.", a: "It smelled a moult. A foe that was not attacking comes for you when you climb out.", also: ["why did the foe change its move", "foes smell a moult"] },
  { id: "moult-twice", on: "t:moult", q: "Can I moult twice in one turn?", a: `By yourself once a turn, for ${cost} energy. Some cards make you moult as well, and those don't use it up.`, also: ["how often can I moult"] },
  { id: "moult-cannot", on: "t:moult", q: "Why can't I moult?", a: "With no [[t:holds|Shell]] on there is nothing to climb out of. Put some on first.", also: ["moult button does nothing", "moult is greyed out"] },
  { id: "limb-back", on: "t:limb", q: "How do I get a limb back?", a: "The first [[t:moult|moult]] of a turn grows them all back.", also: ["I lost an arm", "grow back a limb", "regrow limbs"] },
  { id: "limb-cards", on: "t:limb", q: "Why do I draw fewer cards?", a: "You lost a limb. You draw one card fewer each turn for every one that is gone.", also: ["why is my hand smaller", "only four cards"] },
  { id: "cast-for", on: "t:cast", q: "What is the old shell for?", a: "It lies there until a card uses it. Stood up, it takes the hits before you do.", also: ["what does the old shell do", "empty shell"] },
  { id: "cast-again", on: "t:cast", q: "What happens to my old shell when I moult again?", a: "The new one takes its place, and what was in the old one is lost. Use it before you moult.", also: ["can I have two old shells"] },
  { id: "cast-use", on: "t:cast", q: "How do I use my old shell?", a: "With a card. [c:topple] throws it on every foe, [c:stand] puts it in front of you to take the hits, and [c:climb] puts it back on you.", also: ["can I put my old shell back on", "which cards use the old shell"] },
  { id: "shell-quiet", on: "t:holds", q: "Should I put on Shell when nobody is about to hit me?", a: "Yes. It is still on you next turn, and a [[t:moult|moult]] then gives twice as much for it.", also: ["is shell wasted", "block when nothing attacks"] },
  { id: "shell-start", on: "t:holds", q: "Why do I have Shell on before I have played a card?", a: `You walk into every fight with ${wears} on.`, also: ["how much shell do I start with"] },
  { id: "shell-past", on: "t:holds", q: "Why did I lose health with Shell on?", a: "The blow was bigger than your Shell, or it was one that Shell doesn't stop. [[t:bleeding|Leaking]] goes past it, and so do the bites of a few foes. The sign over the foe says so.", also: ["shell did not block", "does shell stop everything", "damage through shell"] },
  { id: "moult-when", on: "t:moult", q: "When should I moult?", a: "Wait a turn if the foes will leave your Shell on you, for then it gives twice as much. Moult now if they are about to knock it off.", also: ["should I moult now or wait", "best time to moult", "moult every turn"] },
  { id: "moult-first", on: "t:moult", q: "Should I attack first or moult first?", a: "Moult first, most of the time. The [[t:grit|Might]] it gives counts only for the hits you make after it. But a hit that kills now may save you a turn, and your Shell keeps for a bigger moult.", also: ["order of moult and attack"] },
  { id: "moult-after", on: "t:moult", q: "What stops the blows after I have moulted?", a: "Not much, until you put on new [[t:holds|Shell]]. [r:wedge], which you start with, halves them once a fight. Keep a card that gives Shell, or moult on a turn when little is coming.", also: ["I die after moulting", "naked after a moult", "is moulting dangerous"] },
  { id: "might-stays", on: "t:grit", q: "Does Might wear off?", a: "No. It stays until the fight is over. In the next fight you begin without it.", also: ["how long does might last", "do I keep might"] },
  { id: "might-each", on: "t:grit", q: "Does Might count for every hit of a card that hits twice?", a: "Yes. Each hit does that much more, so cards with many small hits gain most from it.", also: ["might with several hits"] },
  { id: "might-foes", on: "t:grit", q: "Why do the foes hit harder and harder?", a: `From turn ${DRAGS.from} on every foe gains Might each turn, a boss from turn ${DRAGS.boss} on. You can't sit a fight out behind your [[t:holds|Shell]].`, also: ["enemies get stronger", "long fight", "is there a time limit"] },
  { id: "soft-how", on: "t:soft", q: "How do I get Soft?", a: "Have no [[t:holds|Shell]] on. You are Soft after a [[t:moult|moult]], and when the foes have knocked the last of it off.", also: ["what makes me soft", "why can't I play this card"] },
  { id: "soft-good", on: "t:soft", q: "Is it bad to be Soft?", a: "Every blow lands on you, so it is dangerous. But some cards are only good then. [c:slip] makes the next hit miss.", also: ["why would I want to be soft"] },
  { id: "limb-lost", on: "t:limb", q: "How do I lose a limb?", a: "Some foes tear one off, and some of your own cards cost one. [c:arm] is such a card.", also: ["where did my arm go", "why did I lose an arm"] },
  { id: "limb-all", on: "t:limb", q: "What happens if I lose every limb?", a: `You can't. Of your ${limbs} you never lose the last.`, also: ["no limbs left", "do I die without limbs"] },
  { id: "energy-save", on: "t:energy", q: "Can I save energy for the next turn?", a: `No. What you don't use is gone, and you get ${eco.energy} again.`, also: ["does energy carry over"] },
  { id: "energy-hand", on: "t:energy", q: "Do I keep the cards I haven't played?", a: `No. They go when your turn ends, and you draw ${tuning.draw} new ones. They come round again when you have drawn all the others.`, also: ["what happens to my hand", "discard at end of turn"] },
  { id: "goes-back", on: "t:goes", q: "Do I get a card back that is gone once played?", a: "Yes, in the next fight. It is out only until this one ends.", also: ["did I lose my card for good"] },
  { id: "bleeding-shell", on: "t:bleeding", q: "Does Shell stop Leaking?", a: "No. It takes the health past any Shell, from you and from a foe alike.", also: ["leaking and block"] },
  { id: "exposed-long", on: "t:exposed", q: "How long does Cracked last?", a: "As many turns as its number says. It goes down by 1 each turn.", also: ["when does cracked end"] },
  { id: "heal", on: "t:stop-rest", q: "How do I heal?", a: `A rest gives back ${eco.restHeal / 100}% of your health. On Regular you also heal ${eco.healAfterCase.regular} after each fight you win, and everything when a boss falls.`, also: ["get health back", "how do I get hp", "low health"] },
  { id: "rest-which", on: "t:stop-rest", q: "Should I heal or upgrade a card?", a: "Heal if you are badly hurt and the next stop is a boss. Early in an act, with most of your health left, an upgrade is worth more.", also: ["rest or upgrade"] },
  { id: "card-out", on: "t:stop-shop", q: "How do I get a card out of my deck?", a: `Pay for it in a shop. The first costs ${eco.removal.base} pearls, and each one after it ${eco.removal.step} more.`, also: ["remove a card", "make my deck smaller", "delete a card"] },
  { id: "jars", on: "t:stop-shop", q: "What is a jar?", a: `A thing you use once in a fight, on your turn, for no energy. You can carry ${RACK}. Shops sell them, and some fights leave one.`, also: ["potion", "how do I use a jar", "where do I get jars"] },
  { id: "card-none", on: "t:stop-fight", q: "Do I have to take a card after a fight?", a: "No. Leave them all if none goes with what you have: a small deck shows you your best cards more often.", also: ["skip a card", "is it bad to take a card"] },
  { id: "hard-worth", on: "t:stop-hard", q: "Is a hard fight worth it?", a: "It always pays a relic, which a plain fight never does. Go when you have most of your health, and not when you are hurt.", also: ["should I fight elites", "how do I get relics"] },
  { id: "event-no", on: "t:stop-event", q: "Can I say no at an event?", a: "Yes. You can always walk on, and it costs nothing.", also: ["skip an event", "leave an event"] },
];

/** The way to win (hints.ts) that each kind of deck is, by what the cards themselves say they serve. */
const WAY: Readonly<Record<Way, number>> = { long: 0, quick: 1, butter: 2, short: 3, suits: 4 };
/** For a card that a way to win does not name itself: what the way it serves is built on. */
const goesOfWay = (to: Address): readonly Row[] => {
  const id = to.slice(2);
  return to.startsWith("c:") && !hints.ways.some((w) => w.cards.includes(id)) ? (leans[id] ?? []).map((l) => hints.ways[WAY[l]]!).map((w) => ({ head: `In a deck of the same kind: ${w.name}`, with: w.cards.map((c): Address => `c:${c}`) })) : [];
};
/** A relic that only one boss has on it stands with that boss. */
const goesOfBoss = (to: Address): readonly Row[] => Object.values(content.relics).flatMap((r) => {
  const cases = (r.place as { readonly cases?: readonly string[] } | undefined)?.cases ?? [];
  const foes = cases.flatMap((c) => content.cases[c as never] as { readonly enemies: readonly { readonly enemy: string }[] }).flatMap((c) => c.enemies.map((e): Address => `e:${e.enemy}`));
  return to === `r:${r.id}` && foes.length > 0 ? [{ head: "Only this boss leaves it", with: [...new Set(foes)] }] : [];
});

/** The thing whose picture says best what a word means. */
const SHOWS: OwnEntries["shows"] = {
  moult: "c:skinoff", holds: "c:plate", limb: "c:arm", cast: "c:claw", grit: "c:crusher", exposed: "c:pickin", shaken: "c:show", bleeding: "c:stick", soft: "c:slip", energy: "c:pay", goes: "c:eat",
};

/** Who comes into a fight later, on Hard, does so only from one stop of the act on (content/foes/kit.ts `late`). */
const when: OwnEntries["when"] = (fight, foe) => {
  const room = content.cases[fight as never] as CaseDef, late = (room.mech?.[MOULT] as unknown as RoomData | undefined)?.late;
  const n = (room.hardWaves ?? []).flatMap((w) => w.enemies).filter((e) => e.enemy === foe).length;
  return n === 0 || late === undefined ? undefined : `Only on Hard, from stop ${late.from} of the act on, as your turn 2 ends${n > 1 ? `: ${n} of them` : ""}`;
};

export const entries: OwnEntries = {
  say: {
    relic: ["relic", "relics"], upgraded: "Upgraded", money: "pearls",
    acts: content.acts.map((a, i) => ({ name: a.name, ground: ["ground/hanger-wood", "ground/hasp-street", "ground/king-stairs"][i]! })),
    relicHow: { common: "In hard fights, oysters and shops.", uncommon: "In hard fights, oysters and shops.", rare: "The same places, less often.", fence: "Only in shops.", boss: "Only a boss leaves them. Most take something, too.", starter: "You start with it." },
    rarities: { fence: "shop" },
    helper: { name: "The bestiary", pic: "e:watchman" },
    examples: ["how do I get a limb back", "why can't I moult", "snail", "why did it attack me", "14 damage", "what is the old shell for"],
  },
  sections: {
    how: { pic: "page/her" }, cards: { pic: "c:crusher" }, foes: { pic: "e:stag" }, relics: { pic: "r:stone" }, events: { pic: "event/scales" }, words: { pic: "glyph:moult" },
    hints: { line: "Decks that win often mix two of these.", pic: "e:watchman" }, plan: { pic: "glyph:map" },
  },
  how: HOW,
  plain: PLAIN,
  shows: SHOWS,
  first: ["holds", "moult", "grit", "soft", "limb", "cast", "energy"],
  wordGroups: [
    { id: "fight", name: "In a fight", words: ["holds", "moult", "soft", "limb", "cast", "energy", "goes"] },
    { id: "wears", name: "On you or on a foe", words: ["grit", "exposed", "shaken", "bleeding"] },
    { id: "map", name: "On the map", words: Object.values(STOP_WORD) },
  ],
  wordSigns: WORD_SIGNS,
  groups: GROUPS,
  groupOf: (id) => GROUP_OF.get(id) ?? "junk",
  does: (id) => DOES.filter(([, re]) => re.test(textOf(id))).map(([what]) => what),
  without: { [`c:${OFFER}`]: "it is in no deck: the last foe of one ending lays it in the hand" },
  asks: {
    "t:holds": ["armour", "armor", "block", "shield", "defence"], "t:limb": ["arm", "leg", "claw"], "t:grit": ["strength", "more damage"], "t:exposed": ["vulnerable"], "t:shaken": ["weak"], "t:bleeding": ["poison", "bleed"], "t:cast": ["old shell", "empty shell"],
    "t:goes": ["exhaust", "one use"], "t:stop-chest": ["treasure", "chest"], "t:stop-rest": ["campfire", "heal"], "t:stop-hard": ["elite"],
  },
  foes: FOES,
  aims: { limbs: "your limbs", cast: "your old shell", shell: "your Shell", hand: "your cards", relics: "your relics" },
  unsaid: Object.keys(content.enemies).filter((id) => LAST.is(id)),
  when, once,
  events, eventKinds, stops,
  questions: QUESTIONS,
  signs: keyOfSigns(),
  goesToo: (to) => [...goesOfBoss(to), ...goesOfWay(to)],
};
