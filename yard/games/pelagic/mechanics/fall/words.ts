// What the game says in words: a card, its cost and kind, a keepsake, and the rules, one a line. A card's sentence and a
// keepsake's stand on them (content/); here a number a card counts is said beside the words that count it. The rules'
// numbers are the tuning's.

import type { AmountNow, CardDef, CardNow, CardUid, EncSim, EnemyDef, Game, MechRule, RelicDef } from "../../../../packages/core/src/index.ts";
import { opsIn } from "../../../../packages/core/src/index.ts";
import type { Face, FallState, FallTuning, FightDeed, ManaCost } from "../types.ts";
import { COLOURS, COLOUR_WORD, FALL } from "../types.ts";
import { cardOf, faceAt, foeOf, keepsakeOf } from "./data.ts";
import { fallOf } from "../state.ts";
import { costNow } from "./mana.ts";
import { deedSaid } from "./say.ts";
import { fallTuning } from "./tuning.ts";
import { BURNED } from "./verbs/food.ts";
import { grownBefore, sunkAway } from "./verbs/join.ts";

const NUMBER_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

/** A small count of things in words ("two"), a larger one in digits. An amount (damage, food, health) stays in digits. */
export const numberWord = (n: number): string => NUMBER_WORDS[n] ?? String(n);
const NTH = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"];
/** "third" for 3. */
export const nth = (n: number): string => NTH[n] ?? `${n}th`;
/** 3 for "third"; -1 for no such word. */
export const readNth = (word: string): number => NTH.indexOf(word.toLowerCase());
const cards = (n: number): string => `${numberWord(n)} ${n === 1 ? "card" : "cards"}`;
/** "2 or 3", "one, two and three": the last joined by its own word. */
const listed = (xs: readonly (number | string)[], last: string): string => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${last} ${xs.at(-1)}`);

// ---- a card -----------------------------------------------------------------------------------------------------------------

/** "1 mana + 1 Glow"; nothing is "no cost". */
export function costWords(cost: ManaCost): string {
  const parts = [...(cost.generic > 0 ? [`${cost.generic} mana`] : []), ...COLOURS.filter((c) => (cost.pips[c] ?? 0) > 0).map((c) => `${cost.pips[c]} ${COLOUR_WORD[c]}`)];
  return parts.length === 0 ? "no cost" : parts.join(" + ");
}

/** A face's cost and kind beside its name: "1 Glow, 1/1 follower", "1 mana, trick", "source"; in her hand, what it costs now. One of the run's own cards has the body it would join with, wherever it is read. */
export function fallCardHead(game: Game, card: CardDef, tier: number, now?: CardNow): string | null {
  const fc = cardOf(game, card.id);
  if (fc === null) return null;
  if (fc.kind === "source") return "source";
  const face = faceAt(fc, tier);
  const s = now?.fight == null ? null : fallOf(now.fight);
  const held = s === null || now?.fight == null || now.inHand === null ? null : { es: now.fight, s, uid: now.inHand };
  const cost = costWords(held === null ? face.cost : costNow(held.es, held.s, held.uid));
  if (face.body === undefined) return `${cost}, trick`;
  const young = face.keywords.some((k) => k.kw === "young") ? `, or ${held === null ? fallTuning(game).young : costNow(held.es, held.s, held.uid, true).generic} young;` : ",";
  const uid = now?.inHand ?? now?.card ?? null;
  const grown = now === undefined || uid === null ? 0 : grownBefore(now.run, s, uid);
  return `${cost}${young} ${face.body.power + grown}/${face.body.toughness + grown} follower${grown > 0 ? `, grown ${grown}` : ""}`;
}

/** What a head says its card has grown (`fallCardHead`). */
export const grownIn = (head: string): number => Number(/, grown (\d+)$/.exec(head)?.[1] ?? 0);

type Counted = { readonly es: EncSim; readonly s: FallState; readonly card: CardUid };

/**
 * The words of a card's sentence that count something, and the count as it stands. Its number follows them on a card in
 * her hand: "draw a card for each time it joined this fight (2 now)". Not what lies open before her (her sources, the
 * tricks in her arms): a number costs a card room (2026-12-23). The first that fits is said, so a longer one stands
 * before its own beginning.
 */
const COUNTED: readonly (readonly [words: RegExp, now: (at: Counted) => number])[] = [
  [/for each that joined this turn or last/, ({ s }) => s.ledger.turn.joined + s.ledger.last.joined],
  [/for each follower that joined or sank this turn/, ({ s }) => s.ledger.turn.joined + s.ledger.turn.sunk],
  [/for each (?:follower )?that joined this turn/, ({ s }) => s.ledger.turn.joined],
  [/[Ff]or each (?:follower )?that sank this turn/, ({ s }) => s.ledger.turn.sunk],
  [/for each follower that sank this fight/, ({ s }) => s.ledger.fight.mysunk],
  [/Every follower that sank this fight/, ({ es, s }) => sunkAway(es, s).length],
  [/for everything that sank this fight/, ({ s }) => s.ledger.fight.allsunk],
  [/for every (?:three|four) followers that sink in a fight/, ({ s }) => s.ledger.fight.mysunk],
  [/for each time it joined this fight/, ({ s, card }) => s.ledger.timesjoined[String(card)] ?? 0],
  [/each time you play it again this fight/, ({ s, card }) => s.flags[`played ${card}`] ?? 0],
  [/for each trick (?:you played|before it this turn|before it|this turn)/, ({ s }) => s.ledger.turn.tricks],
  [/for each card you played or drew this turn/, ({ s }) => s.ledger.turn.cards + s.ledger.turn.drawn],
  [/for each card you played/, ({ s }) => s.ledger.turn.cards],
  [/for each card you drew this turn/, ({ s }) => s.ledger.turn.drawn],
  [/for each Vent(?: before it)? this turn/, ({ s }) => s.ledger.turn.vented],
  [/for each food Vented(?: before it)? this turn/, ({ s }) => s.ledger.turn.burned],
  [/for each food Vented before it this fight/, ({ s }) => s.flags[BURNED] ?? 0],
  [/for each drop this turn/, ({ s }) => s.ledger.turn.dropcount],
  [/all the food you dropped this turn/, ({ s }) => s.ledger.turn.mydropped],
  [/for each time you inked this fight/, ({ s }) => s.ledger.fight.inks],
  [/for each card you inked with this fight/, ({ s }) => s.ledger.fight.inkcards],
];

/** Where a sentence counts something, and what it counts: the end of the words, and the count. */
export function countSaid(text: string): { readonly end: number; readonly now: (at: Counted) => number } | null {
  for (const [words, now] of COUNTED) {
    const m = words.exec(text);
    if (m !== null) return { end: m.index + m[0].length, now };
  }
  return null;
}

/** A card's sentence at a tier. */
export function fallCardText(game: Game, card: CardDef, tier: number): string | null {
  const fc = cardOf(game, card.id);
  return fc === null ? null : faceAt(fc, tier).text;
}

/** What a card in her hand counts, as it stands, and the words of its sentence it is said after. */
export function fallAmountNow(es: EncSim, s: FallState, card: CardUid): AmountNow | null {
  const inst = es.run.deck[card];
  const fc = inst === undefined ? null : cardOf(es.game, inst.card);
  if (inst === undefined || fc === null) return null;
  const { text } = faceAt(fc, inst.tier);
  const at = countSaid(text);
  if (at === null) return null;
  const after = text.slice(0, at.end);
  // What a follower does as it joins counts its own joining, which her hand has not seen yet.
  const own = /When it joins,[^.]*\bjoined\b[^.]*$/.test(after) ? 1 : 0;
  return { n: at.now({ es, s, card }) + own, after };
}

/** A keepsake's sentence; null for a relic that is none. */
export const fallRelicText = (game: Game, relic: RelicDef): string | null => keepsakeOf(game, relic.id)?.text ?? null;

/** What a follower's Act does in a word or two, for the button that does it: "sink another". Null for a face with no Act. */
export const actWord = (face: Face): string | null => face.act ?? null;

/** A card's tier: null for the plain one, which its name alone says. */
export const fallTierWord = (tier: number): string | null => (tier <= 0 ? null : "practised");

// ---- lines that stand in more than one place --------------------------------------------------------------------------------

/** What the deck's pile says of the draw to come. */
export const deckSaid = (t: FallTuning): string => `Each turn brings ${numberWord(t.draw.perTurn)}, with a source and a card to play while any are here.`;

/**
 * When a foe shows an Eat, and what comes of one with the food gone (the owner, 2026-12-22: "explain how the mechanic
 * where the enemy decides when it's going to try to eat works so I even know how food dropping would work").
 */
export const eatShown = (who: "A foe" | "It"): string => `${who} shows an Eat only if there is food on the sand as your turn starts.`;
export const EAT_ELSE = "With no food there, a kin shows the move after its Eat, and the hunter shows its turn without one.";
export const EAT_GONE = "If no food is left when a foe goes to Eat, it eats nothing, and does nothing in its place.";

// ---- the rules --------------------------------------------------------------------------------------------------------------

const rule = (id: string, text: string): MechRule => ({ id: `${FALL}.${id}`, text });

/** Each deed by its name in the story. What it asks is said where the engine tells it (say.ts `deedSaid`). */
export const DEED_NAME: Readonly<Record<FightDeed, string>> = { together: "Bring everyone through", untouched: "Don't get touched" };
export const deedAsks = (g: Game, deed: FightDeed): string => `${DEED_NAME[deed]}: as you win, ${deedSaid(g, deed)}.`;

/** What each kind of stop on the way down holds. Its word's page, the page of the run and the rules all read it here. */
export function stopSaid(g: Game) {
  const eco = g.content.economy;
  const t = fallTuning(g);
  return {
    fight: `A Fight is a hunter to beat. It pays ${t.catch.normal} catch, and you take one of ${numberWord(eco.offerSize)} cards or pass.`,
    hard: `A Hard fight is a stronger hunter. It pays ${t.catch.elite} catch and a keepsake, and none of its ${numberWord(eco.offerSize)} cards is common. Another way always leads past it.`,
    unknown: "An Unknown is somebody or something on the way down, with two to four ways to go on. Each shows its price and what it gives.",
    whale: "Three things that fell out of the whale. Take one.",
    treasure: "A Treasure is three keepsakes, of which you take one. There is no fight.",
    shop: `At a Shop the cleaners sell ${numberWord(eco.fence.cards)} cards and ${numberWord(eco.fence.relics)} keepsakes for catch${t.collection ? ", and practise a card of yours" : ", and take a card out of your deck"}.`,
    rest: `At a Rest you heal ${eco.restHeal / 100}% of your maximum health or practise a card, and not both.`,
  } as const;
}

/** Whether every strike a hunter makes in its frenzy goes Through (content/foes.ts names those turns `frenzy_1` and so on). */
export function ragesThrough(hunter: EnemyDef): boolean {
  const strikes = hunter.pattern.actions.filter((a) => a.id.startsWith("frenzy_")).flatMap((a) => opsIn(a.effect).filter((op) => op.op === "attack"));
  return strikes.length > 0 && strikes.every((op) => op.flags?.includes("through") === true);
}
/** Whether that is so of every hunter, and so a rule. */
export const frenzyIsThrough = (g: Game): boolean => Object.values(g.content.enemies).filter((d) => foeOf(g, d.id)?.role === "hunter").every(ragesThrough);

/** The rules that need the whole pack and not the fall's tuning alone: what every hunter does, the stops, by its economy, and the deeds, by its creatures' names. */
export const packRules = (g: Game): readonly MechRule[] => [
  ...(frenzyIsThrough(g) ? [rule("frenzy-through", "Once the hunter frenzies, every strike of its has Through.")] : []),
  ...Object.entries(stopSaid(g)).map(([id, text]) => rule(`stop-${id}`, text)),
  rule("deeds", `A fight has deeds beside the win, and each one done pays ${fallTuning(g).deedPays} catch when you win. ${(Object.keys(DEED_NAME) as FightDeed[]).map((d) => deedAsks(g, d)).join(" ")}`),
];

/** What only a foe does, or is, by the rule that says it. */
const OF_FOES: readonly string[] = ["call", "beckon", "gape", "rake", "tail", "swallow", "threads", "shell", "dark"];
/** Those of them that no foe of the game does now: they are no rule of its, no word and no sign (content/terms.ts, 2026-12-23). */
export function idleRules(game: Game): ReadonlySet<string> {
  const done = new Set(
    Object.values(game.content.enemies).flatMap((d) => {
      const f = foeOf(game, d.id);
      const has = [...(f?.dark === true ? ["dark"] : []), ...(f?.threads === undefined ? [] : ["threads"]), ...(f?.shell === undefined ? [] : ["shell"])];
      return [...has, ...d.pattern.actions.flatMap((a) => opsIn(a.effect)).flatMap((op): readonly string[] => (op.op === "attack" ? (op.flags ?? []) : op.op === "mech" ? [op.ev] : op.op === "summon" ? ["call"] : [op.op]))];
    }),
  );
  return new Set(OF_FOES.filter((r) => !done.has(r)));
}

/** The rules of a fight and of what lies between fights, one a line, in the order a player meets them. */
export function fallRules(t: FallTuning): readonly MechRule[] {
  const [first = 0, ...further] = t.through;
  return [
    // The words.
    rule("creature", "A creature is anything with power and toughness. Yours are followers, the hunt's are kin. Foes are the kin and the hunter."),
    rule("body", "A creature's body is its power and its toughness, printed as 2/3: 2 power and 3 toughness. Power is what it deals, and damage takes toughness."),
    rule("floor", `Your followers stand on your floor, which has ${numberWord(t.floor)} places, and at most ${numberWord(t.floor)} kin stand before it.`),
    rule("fall", "Food lies in one heap on the sand, and both sides eat from it."),
    rule("join", "A follower joins when it comes on to your floor, from anywhere, in any way. Where several join, each is answered and makes room before the next one joins."),
    rule("sink", `What has no toughness left sinks. It leaves food for its printed toughness, ${numberWord(t.deathMost)} at most, and a follower's card goes to your spent pile.`),
    rule("leave", "A follower leaves your floor when it sinks, when it goes back to your hand, or when it leaves and joins again. One that leaves and joins again as your turn ends still does what you told it to."),
    rule("grow", "A follower that grows N has +N/+N until it leaves your floor."),
    rule("size", "Biggest and smallest go by power and toughness together. Of two the same, the biggest is the one that joined first, the smallest the one that joined last."),
    rule("spent", "Your spent pile holds the tricks you have played, the followers that sank and the cards you gave up. When your deck is empty it is shuffled and becomes your deck, but what you played this turn stays in it until your next turn."),
    rule("fry", "A fry is a 1/1 with no words. A pup is a plain creature of the size its card says. Neither has a card, so off the floor it is gone."),
    // Food.
    rule("drop", "To drop N food is to put N food on the sand now."),
    rule("eat", `A follower told to eat eats up to ${t.eat} food as your turn ends, before anything strikes, and is tired. Eaters eat in the order you told them to.`),
    rule("fed", "Each food a follower eats makes it grow 1."),
    rule("gulp", "A follower that gulps N eats up to N food at once, and does not tire by it. One with Gulp N does so each time it strikes, before its strike lands. Gulps from several places do not add up: the largest counts. What a guest gives its host comes on top."),
    rule("vent", `To Vent N is to burn up to N of the food on the sand. The hunter takes ${t.vent} for each. With no food there it is no Vent.`),
    // A round.
    rule("round", "A round is your turn and the hunt's turn after it. This turn means since your turn started, and a count of this fight never goes back."),
    rule("wears", "As your turn starts, the damage on every creature wears off, and your followers are rested again. The hunter's wounds stay."),
    rule("arrive", "New kin arrive as your turn starts, and every foe then shows what it will do this round."),
    rule("starts", "What says as your turn starts happens next: the tricks in your arms first, then followers in the order they joined, then keepsakes."),
    rule("opening", `A fight opens on ${cards(t.hand.opening)}, ${listed([...new Set(t.draw.sources)].map(numberWord), "or")} of them sources.`),
    rule("draw", `You draw ${numberWord(t.draw.perTurn)} as each later turn starts. You never start a turn without a source, or without a card to play, while your deck has one.`),
    rule("look", "When you look at the top cards of your deck you take one into your hand, and the others go to the bottom unless the card says otherwise."),
    rule("orders", "Each turn you put each follower where it will strike, guard, eat or wait. One you put nowhere waits."),
    rule("at-once", "Everything you play happens at once. Whatever happens is finished before the next thing it set off begins."),
    rule("order-of-lines", "Those that wait for the same thing answer in this order: the tricks in your arms, followers in the order they joined, keepsakes."),
    rule("line-most", "One line of a card happens at most 99 times a turn."),
    rule("aim", "A card asks what it needs before you let go of it. What it has to pick after that, it picks: the hunter if it hurts, your biggest if it helps, your smallest if it sinks one. Where it may take several, it takes as few as it can."),
    rule("turn-end", "When you end your turn, eaters eat, strikers strike in the order you sent them, and what says as your turn ends happens."),
    rule("mana-gone", "Mana you did not spend is gone as your turn ends."),
    rule("hand-limit", `You keep ${cards(t.hand.limit)} from one turn to the next, ${numberWord(t.hand.late)} from Act ${t.hand.lateAct}.`),
    rule("full-floor", "When every place on your floor is taken, a follower from your hand, or a ghost from your ink, takes the place of one of yours: you say whose. It does what it does as it joins, and then that one sinks. One that joins by itself takes the place of a ghost or a fry that has not grown, or else of your smallest, and that may be itself. A fry that comes as a 1/1 takes no card's place: it sinks itself."),
    // Mana.
    rule("source", `You lay ${numberWord(t.lays.first)} sources on turn 1 and ${numberWord(t.lays.later)} on each later turn. A source gives one mana of its colour at once, unless its card says otherwise, and one as each later turn starts.`),
    rule("cost", "Only mana of a colour pays that colour's part of a cost, and any mana pays the rest: first of the colour your other cards ask for least. What makes a card cheaper takes the part any mana pays off first. When a cost of two colours loses one of them, any mana pays the rest."),
    rule("source-again", "A source taken back to your hand can be laid again and gives its mana again. A source that sinks goes to your spent pile."),
    rule("stones", `You have ${numberWord(t.stones[1] ?? 0)} mana stone in Act 2 and ${numberWord(t.stones[2] ?? 0)} in Act 3. Each counts as a source and gives one mana a turn, but it is not laid. You choose their colours on turn 1 of each fight, with your hand showing, and no card sinks or moves them.`),
    rule("held", "A trick that says This fight stays in one of Maren's arms, and goes back to your deck when the fight ends. Two of the same both work."),
    // Strikes.
    rule("new", "A follower that joined this turn is new. It can guard, but it cannot strike, eat, Act or rise until your next turn, unless it is Quick."),
    rule("strike", "A striker deals its power to the hunter, unless a kin blocks it. Then the two deal their power to each other. Striking tires it."),
    rule("block", "Each kin that is not tired, biggest first, blocks one striker: the biggest it kills and lives, or else one it lives through, or else one it trades with. A kin blocks once a turn."),
    rule("block-saves", "When the strikes that get by would fell the hunter, a kin throws itself in front."),
    rule("tapped", "A creature that strikes, eats or Acts is tired, and a tired creature cannot block or guard. The kin are rested again as the hunt's turn starts."),
    rule("twice", "A follower that strikes twice, or once more, strikes again on whatever blocks it. When that has sunk, the rest reaches the hunter."),
    rule("strikes-now", "A follower told to strike now strikes at once, in the middle of your turn. New or tired, it can, and it does not tire it. A kin may block it."),
    rule("shoal", "A striker with Shoal has +1 power for each other follower that strikes this turn."),
    rule("through", `A strike with Through goes on past a guard or a blocker. It loses that one's toughness and ${first} more${further.map((n, i) => `, at the ${nth(i + 2)} ${n} more`).join("")}. A strike without it stops at the first.`),
    rule("guard", "A guard stands before one strike and takes it. Several before one strike meet it in the order you put them there, and what is left reaches Maren."),
    rule("guard-back", "A guard deals its power back to a kin that strikes it, and nothing to the hunter, which is no creature."),
    rule("double", "A follower whose power doubles this turn adds the power it has at that moment."),
    // Ways to stand.
    rule("quick", "A follower that is Quick can strike, eat and Act on the turn it joins."),
    rule("rise", "Once in each of your turns a follower with Rise can go back to your hand, unless it is new or tired. Its card costs 1 less from then on, each time, for the rest of the fight."),
    rule("act", "An Act is what a follower does by itself, on your turn, at once, once a turn. That tires it."),
    rule("young", `A follower with Young N can be cast for ${t.young} mana. It is then a 1/1 that does nothing its card says, not even as it joins, until it has eaten N food, which is used up. Then it has its full body and words, and it joins: what its card does as it joins, it does then. Growing up does not make it new.`),
    rule("guest", `A guest is played on to one of your followers, or by itself as a plain body. Aboard, the two are one creature with both bodies and take one place on your floor, and what the guest says of its host is said of the two. A follower carries ${numberWord(t.guests)} guests at most. When its host sinks or goes back to your hand, a guest joins by itself, unhurt. When the host leaves and joins again, its guests stay aboard.`),
    rule("copy", "A copy has everything the creature has but its card, so off the floor it is gone."),
    // Marks.
    rule("stung", "A creature that is Stung N takes N, and then N falls by 1, so that Stung 3 takes 3, then 2, then 1: yours as your turn starts, the foes' as the hunt's turn starts. A second Sting adds to the first, and no guard stops it."),
    rule("dazzled", "A Dazzled kin does nothing and blocks nothing this round. Each time you Dazzle the hunter, one more of its strikes this round does half, rounded down: you say which."),
    // Ink.
    rule("ink", "Once a turn you can give Maren cards from your hand, and each does what its colour does. The first ink of a fight takes one card, the second two, and so on. The cards go to your spent pile, and it costs nothing else."),
    rule("ink-glow", "A Glow card in the ink flashes: every foe is Dazzled."),
    rule("ink-drift", `A Drift card in the ink holds a shape: a 0/${t.ink.ghost} ghost joins you. It guards, eats nothing and leaves nothing.`),
    rule("ink-heat", `A Heat card in the ink scalds: each kin takes ${t.ink.kin} and the hunter ${t.ink.hunter}.`),
    rule("ink-colours", "A card of two colours does what both do. A card of none does the one you pick. A source goes by its colour."),
    // The hunt.
    rule("hunt-turn", "As the hunt's turn starts the kin are rested again. The hunter acts, and then each kin from left to right."),
    rule("stages", "The hunter circles on turn 1: most Grow 1 then, and nothing strikes or eats. From turn 2 it hunts. When the beads under its health are full, one for each turn, it frenzies: all its strikes go Through, and each is stronger every turn, without end."),
    rule("own", "A hunter may have a rule of its own, which stands on its plate. It holds in that hunt alone."),
    rule("hunt-eats", "The hunt eats after you. A kin grows +1/+1 for each food it eats, and the hunter's strikes are 1 bigger for each it eats, from the next round on."),
    rule("hunt-eat-shown", `${eatShown("A foe")} ${EAT_ELSE}`),
    rule("hunt-eat-gone", EAT_GONE),
    rule("grows", "When the hunter Grows N, every later strike of its is N bigger. A kin that Grows N gets +N/+N."),
    rule("call", "Kin the hunter Calls come as your turn starts."),
    rule("gape", "What a Gape strike sinks leaves no food."),
    rule("beckon", "A Beckon strike pulls your smallest follower that is not tired in its way, whatever you had put it to do. It meets the strike first, and any guard of yours after it."),
    rule("rake", "When a foe Rakes N, it hits every follower for N. It is no strike, so no guard stops it."),
    rule("tail", "When a hunter's tail is up, it stuns each follower of yours that struck this turn: that one stays tired through your next turn. It is no strike, so no guard stops it and a flash does not dim it."),
    rule("swallow", "When a hunter swallows, your biggest follower is gone before the first strike comes, with whoever is aboard it. It has not sunk, it leaves no food, and its card is yours again when the fight is over."),
    rule("threads", `What a kin with Threads hits, or what hits it, is Stung ${t.threads}.`),
    rule("shell", "Each hit on a creature with a shell is 1 smaller."),
    rule("dark", "The numbers of a dark hunter show only while the floor glows. It glows while a follower with Glow among its colours stands on it."),
    rule("win", "You win when the hunter's health is gone, and its kin flee. One whose own rule makes it leave is beaten too."),
    // Between fights.
    ...(t.collection
      ? [
          rule("deck", `Your deck is the cards you choose from those you own, at least ${listed(t.least, "and")} beside its sources in the three Acts. A card you take goes into it, and between fights you can leave others at home.`),
          rule("pass", `Pass a page of cards, and you heal ${t.pass.heal} and get ${t.pass.catch} catch.`),
        ]
      : []),
    rule("sources-follow", `Your plain sources follow your deck: ${numberWord(t.sources.few)} of them, ${numberWord(t.sources.more)} from ${numberWord(t.sources.from)} cards on, in its colours. A special source takes a plain one's place.`),
    // Where a card can stay at home none need be taken out, and the cleaners sell practice in that one's place.
    t.collection
      ? rule("practice", `The cleaners practise a card for ${t.practice.price} catch, and ${t.practice.more} more each time.`)
      : rule("clean-out", "The cleaners take a card out of your deck for catch, and ask more each time."),
  ];
}
