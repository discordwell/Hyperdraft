// What a player asks of the game that a page leaves to be worked out: how two words meet, what a newcomer trips over in
// the first evening, what comes first of two cards that wait for the same thing, and what is lost for good and what comes
// back. Each is answered in a line (packages/wiki/src/registry.ts `Question`). They stand on the page they are about (`t:` a
// term, `c:` a card, `r:` a keepsake, `e:` a hunter, `u:` a rule or a page of the game's own), the likeliest first, in the
// game and on the hosted wiki, and the ask box finds one asked in other words by its `also`, which nothing shows.
//
// An answer that is not true is worse than none. What the words' pages say of a rule is held by test/rules.test.ts; whoever
// changes a card or a number reads the answers that name it here again. An answer is whole without the page round it, opens with "Yes." or "No." where the
// question can be answered so, never tells a player how to play, and has its names and numbers from the pack.
//
// What is a word's as much as one card's stands on the word's page: RULES lists the questions of a word and a rule, and
// draws the page of a card, a keepsake and a foe itself (client/lore.tsx), so those are found there by asking.
//
// The owner, 2026-12-21, of Gulp: "Is this synergistic with eat? Like if I have gulp 2 and there's 4 food can I eat to get
// all of it? Does waiting trigger gulp? These are the kinds of nits that players will care about".

import type { CardId, RelicId } from "../../../packages/core/src/index.ts";
import type { Question } from "../../../packages/wiki/src/registry.ts";
import type { FightKey } from "../content/foes.ts";
import { EASIER, HUNTER_SPECS, MORE_ON_HARD, MORE_ON_REGULAR, easierOf } from "../content/foes.ts";
import { game } from "../content/index.ts";
import { FIGHTS, hunterOf } from "../content/keys.ts";
import { cardOf, faceAt, idOf } from "../mechanics/fall/data.ts";
import { TOGETHER } from "../mechanics/fall/run.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { DEED_NAME, nth, numberWord } from "../mechanics/fall/words.ts";
import type { OwnRule } from "../mechanics/types.ts";

// ---- the names and the numbers ------------------------------------------------------------------------------------------

const t = fallTuning(game);
const eco = game.content.economy;
const card = (key: string): string => game.content.cards[idOf(key) as CardId]!.name;
const keepsake = (key: string): string => game.content.relics[idOf(key) as RelicId]!.name;
const hunter = (fight: FightKey): string => game.content.enemies[idOf(hunterOf(fight)) as keyof typeof game.content.enemies]!.name;
const face = (key: string) => faceAt(cardOf(game, idOf(key))!, 0);
/** A number a card's own line has where the pattern's group stands. */
function numberIn(key: string, at: RegExp): number {
  const m = face(key).rule.map((line) => at.exec(line)).find((x) => x !== null);
  if (m == null) throw new Error(`wiki/questions.ts: ${key} has no line like ${at}, and an answer says it has`);
  return Number(m[1]);
}
/** A hunter's own rule, by its word, with the numbers it is played with. */
function ruleOf<W extends OwnRule["word"]>(fight: FightKey, word: W): Extract<OwnRule, { readonly word: W }> {
  const own = HUNTER_SPECS[fight]?.own;
  if (own?.word !== word) throw new Error(`wiki/questions.ts: the hunter of ${fight} has no rule "${word}", and an answer says it has`);
  return own as Extract<OwnRule, { readonly word: W }>;
}

const [BOSUN, WHISK] = TOGETHER.map(card) as [string, string];
const [MORAY, NIP, NUMB, WRECKFISH, ROCKFISH] = ["moray", "nip", "numb", "wreckfish", "rockfish"].map(card) as [string, string, string, string, string];
const MORAY_COST = { glow: face("moray").cost.pips.glow ?? 0, any: face("moray").cost.generic };
/** The food a young Wreckfish needs, and what it drops as it joins. */
export const NEEDS = face("wreckfish").keywords.reduce((n, k) => (k.kw === "young" ? k.n : n), 0);
export const DROPS = numberIn("wreckfish", /drop\((\d+)\)/);
const stung = numberIn("numb", /sting\(aim,(\d+)\)/);
const falls = nth(numberIn("coelacanth", /n%(\d+)==0/));
const eats = numberIn("pelican-eel", /eat_each: (\d+)/);
const strikes = numberWord(numberIn("frilled-shark", /strikes: (\d+)/));
const shell = numberIn("kin-isopod-1", /shell: (\d+)/);
const threads = numberIn("kin-thread-1", /sting\(it,(\d+)\)/);
const nettle = numberIn("sea-nettle", /sting\(it,(\d+)\)/);

const TIGER = hunter("a1-tiger");
/** How much food the Tiger Shark eats in all, how much a turn, and the first turn it can be gone. */
const FEEDS = ((): { readonly all: number; readonly each: number; readonly from: number; readonly gone: number } => {
  const { at: all } = ruleOf("a1-tiger", "leaves");
  const { turns } = HUNTER_SPECS["a1-tiger"]!;
  const from = turns.findIndex((turn) => turn.some((m) => m.does === "eat")) + 1;
  const each = turns[from - 1]!.reduce((n, m) => n + (m.does === "eat" ? m.n : 0), 0);
  return { all, each, from, gone: from + Math.ceil(all / each) - 1 };
})();
const LANCET = hunter("a1-first-fangs");
/** The damage that frees one the Lancetfish swallowed. */
const FREES = ruleOf("a1-first-fangs", "keeps").each;
/** What wakes the seal, and what the Oarfish loses at most, of one hit. */
const wakes = ruleOf("a2-seal", "sleeps").from;
const { most } = ruleOf("a2-oarfish", "cap");

/** "nine tenths": what comes back between two acts of the health she has lost. */
const back = `${numberWord(eco.bossHealMissing.regular / 1000)} tenths`;
/** How much more health most hunters have on Hard, as a part of what they have on Regular. */
const more = { 85: "a sixth" }[EASIER.health];
/** What a boss and a plain hunter of Act 3 have more there, of their health and of each strike; one of Act 1 on top of what most have. */
const tenth = { 110: "tenth" }[(100 * MORE_ON_HARD.health) / MORE_ON_REGULAR.health];
/** The most that a hunter's strikes are harder there. */
const hardest = Math.max(...FIGHTS.map((f) => easierOf(f.key).strike));

export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  // ---- food
  "t:the-fall": [
    { id: "who-eats-first", q: "Who eats first, my followers or the hunt?", a: "Your followers. They eat as your turn ends, and the hunt eats in its own turn, from what is left.", also: ["Does the hunter eat before me?", "Can I eat the food before the hunt does?"] },
    { id: "food-stays", q: "Does food stay from turn to turn?", a: "Yes. What nobody eats and nothing burns lies there until the fight ends.", also: ["Is the food gone at the end of the turn?"] },
    { id: "grown-leaves-more", q: "Does a follower that has grown leave more food when it sinks?", a: "No. It leaves food for the toughness printed on it, three at most, however big it was.", also: ["Does growth count for food?", "How much food does a big follower leave?"] },
    { id: "nip-food", q: `How much food do I get when ${NIP} sinks a small one?`, a: `What the small one leaves by itself, 1 for each toughness printed on it and ${numberWord(t.deathMost)} at most, and 1 more for ${NIP}.`, also: ["I sank a 1/3 and got 4 food, why?", "Does the small one leave its own food too?"] },
    { id: "hunt-shares", q: "Several foes want to eat and there is not food for all. Who gets it?", a: "The hunter eats first, and then the kin from left to right." },
  ],
  "t:gulp": [
    { id: "gulp-and-eat", q: "Can a follower gulp and eat in the same turn?", a: "No. It gulps when it strikes and eats when it is told to eat, and it cannot do both in a turn.", also: ["Is Gulp synergistic with eat?", "If I have Gulp 2 and there are 4 food, can I eat all of it?", "Can a follower with Gulp 2 eat four food in one turn?", "Does Gulp add to eating?"] },
    { id: "gulp-waiting", q: "Does a follower with Gulp eat while it guards or waits?", a: "No. Its Gulp works only as it strikes. The Gizzard Stone makes it work for one that guards or eats too.", also: ["Does waiting trigger Gulp?", "Does guarding trigger Gulp?"] },
    { id: "gulp-before-damage", q: "Does what it gulps count for the same strike?", a: "Yes. It eats first, so it strikes with what it has just grown.", also: ["Does Gulp happen before damage?", "Is the bonus from Gulp in time for the strike?"] },
    { id: "gulp-order", q: "Several strikers gulp and there is not food for all. Who gets it?", a: "The one you sent first. Strikers gulp in the order you sent them, after everything told to eat has eaten." },
  ],
  "t:eat": [
    { id: "eat-and-guard", q: "Can a follower eat and guard in the same round?", a: "No. Eating tires it, and a tired follower cannot guard.", also: ["Can I eat and then block?"] },
    { id: "eat-empty", q: "What if there is no food when my follower goes to eat?", a: "You cannot put one to eat while there is none. One whose turn comes when the food has run out eats nothing, and is tired all the same.", also: ["Does eating nothing tire it?"] },
    { id: "wreckfish-feeds", q: `Can my others eat what the ${WRECKFISH} drops as it grows up, in the same turn?`, a: `Yes, if you sent them to eat after it. Followers eat in the order you sent them, and its ${DROPS} food is there as soon as it has grown up.`, also: ["Does the order I feed them in matter?", "Can one fish's food feed the next one?"] },
    { id: "eat-before-strikes", q: "Can a follower eat what my strikers leave when they sink?", a: "No, not in the same turn. Everything told to eat has eaten before the first strike lands." },
  ],
  "t:vent": [
    { id: "vent-few", q: "What if I Vent more than the food there is?", a: "What there is burns, and the hunter takes 3 for each.", also: ["What if I Vent 3 and there is only 1 food?", "Can I Vent more than the food there is?"] },
    { id: "vent-blocked", q: "Can the kin block a Vent?", a: "No. It is no strike, and the hunter takes it wherever its kin stand." },
    { id: "vent-empty", q: "Does a Vent with no food still set off what waits for a Vent?", a: "No. With no food it is no Vent at all.", also: ["Does venting zero count?"] },
    { id: "vent-is-one", q: "If I Vent 3 food, does that count as three Vents?", a: `No. A Vent counts once, however much food it burns. ${card("boil-up")} Vents twice, so ${card("vent-skate")} brings two pups for it.`, also: ["How many pups does Vent Skate bring for Vent 3?", "Does Opah strike once more for each food I burn?"] },
    { id: "vent-or-eat", q: "Who gets the food first, a follower told to eat or a Vent as the turn ends?", a: "The follower. Everything told to eat has eaten before anything that happens as your turn ends.", also: ["Can Ventworm burn the food before my followers eat it?"] },
  ],
  // ---- what happens to a follower
  "t:follower": [
    { id: "orders-kept", q: "Do I have to give my orders again every turn?", a: "No. Each follower stays where you put it for as long as it can. One that would sink there goes back to waiting, and so does one that finds no food to eat or no strike to guard.", also: ["Do my fish keep attacking by themselves?", "Why did my fish go home and wait?", "Does my guard stay a guard?"] },
    { id: "floor-next-fight", q: "Are my followers still there in the next fight?", a: "No. Their cards are back in your deck, and you cast them again. What they had grown is gone, unless their card says it lasts for the run.", also: ["Do my fish stay big after the fight?", "Does my floor carry over?", "Do they keep what they ate?"] },
  ],
  "t:join": [
    { id: "join-back", q: "Does a follower that comes back do what it does as it joins again?", a: "Yes. Cast again, brought back or made to leave and join, it does it every time.", also: ["Does it trigger again when I replay it?", "Does a freed follower count as joining?", "When the Lancetfish spits my fish out, does it do its joining thing again?"] },
    { id: "fry-joins", q: "Does a fry count as a follower that joined?", a: "Yes. A fry is a follower like any other, and each joins by itself.", also: ["Do tokens count as joining?"] },
    { id: "counts-itself", q: "When a card counts the followers that joined this turn, does it count itself?", a: "Yes. By the time it does what it does as it joins, it has joined." },
    { id: "free-join-played", q: "Does a follower that joins free count as a card I played?", a: `No. It joins without being played, so ${card("stir-the-silt")} counts it only when you cast it from your hand.`, also: ["Does Vent Shrimp count for Stir Up Food when it comes back?", "Is a free Coelacanth a card played?"] },
    { id: "again-no-joining", q: `Does ${card("follow-the-light")} set off ${card("false-bottom")}?`, a: `No. Your followers do again what they did as they joined, but they do it where they stand, and nobody joins. ${card("comb-jelly")} counts nobody new either.`, also: ["When a follower does again what it did as it joined, does it count as joining again?", "Does Octopus Garden add to what joined this turn?"] },
  ],
  "t:sink": [
    { id: "sunk-card", q: "My fish died. Is that card gone for good?", a: "No. Its card goes to your spent pile, which becomes your deck again once the deck runs out. In the next fight it is back in your deck.", also: ["Do I lose Bosun if he dies?", "Does a dead follower come back?", "Is my fish dead for the whole run?"] },
    { id: "sink-mine-counts", q: "If I sink my own follower, does it count as sunk?", a: "Yes. It leaves its food, goes to your spent pile, and everything that waits for a sinking hears it." },
    { id: "bounce-sinks", q: "Does a follower that goes back to my hand sink?", a: "No. It leaves your floor, so it leaves no food, and nothing that waits for a sinking hears it.", also: ["Does going back to hand count as dying?"] },
  ],
  "t:grows": [
    { id: "growth-stays", q: "Is what a follower has grown gone at the end of the turn?", a: "No. It keeps it for as long as it stands on your floor.", also: ["Is growth permanent?", "How long does growth last?"] },
    { id: "growth-back", q: "Does a follower that comes back keep what it had grown?", a: "No, unless its card says so. It joins with the body printed on it.", also: ["Does it keep its size when I replay it?"] },
  ],
  "t:floor": [
    { id: "seventh", q: "What happens when a seventh follower joins?", a: "It takes the place of one of yours, and you say whose: let it go on that one. If it comes by itself, like a fry that a card brings, a ghost or a fry that has not grown goes, or else your smallest.", also: ["Can I play a follower on a full floor?", "What if my floor is full?"] },
    { id: "room-food", q: "Does a follower that sinks to make room leave food?", a: "Yes. It sank like any other, so it leaves food, and everything that waits for a sinking hears it." },
  ],
  "t:copy": [{ id: "copy-food", q: "Does a copy leave food when it sinks?", a: "Yes. It leaves food like any follower and counts as sunk. It has no card, so nothing of it goes to your spent pile.", also: ["Does the twin from Twin Pearl drop food when it dies?", "Does a copy count as sunk?"] }],
  // ---- strikes and guards
  "t:strike": [
    { id: "strike-kin", q: "Can I send a striker at a kin?", a: "No, unless the hunter is several bodies at once: then you choose which of them. All your other strikers go for the hunter. A kin is hit when it blocks a striker, when it strikes a guard, or by a card.", also: ["Can I attack the minions?", "Can I choose what my follower attacks?"] },
    { id: "strike-and-guard", q: "Can a follower strike and guard in the same round?", a: "No. Striking tires it, unless a card says it can still guard.", also: ["Can my attackers block?"] },
    { id: "strikes-now-again", q: "Can a follower that struck now still strike as the turn ends?", a: "Yes. A strike in the middle of your turn does not tire it, so it can strike or guard as the turn ends." },
    { id: "damage-stays", q: "Does damage stay on my followers?", a: "No. What they lived through is gone as your next turn starts.", also: ["Do my followers heal?", "Does damage wear off?"] },
    { id: "strike-now-once", q: "Does Frilled Shark strike three times when a card makes it strike now?", a: `No. Whoever is told to strike now strikes once. As the turn ends ${card("frilled-shark")} can strike too, and then it strikes ${strikes} times.`, also: ["Do I get all three strikes from Punch?", "How often does Opah hit when it strikes now?"] },
  ],
  "t:block": [
    { id: "who-blocks", q: "Which of my strikers will a kin block?", a: "The biggest it sinks and outlives. If there is none, one it outlives, and if there is none, one it takes with it. It chooses anew each time you change who strikes.", also: ["How do kin choose what to block?", "Why does the small one block somebody else now?", "The minion jumped in front of my biggest", "It was blocking my other fish a moment ago"] },
    { id: "kin-strike-block", q: "Can a kin that strikes this round still block?", a: "It can block in your turn and strike after it. Its strike then tires it, so in your next turn it cannot block.", also: ["When can a kin block?"] },
    { id: "punch-blocked", q: `Can a small one block a strike in the middle of my turn, such as ${card("punch")}'s?`, a: `Yes. One that is not tired can block it like any other strike. Once ${card("punch")} is practised, nothing blocks it.`, also: ["Can a small one get in the way of Punch?", "My Punch hit the jelly and not the hunter", "Does a strike in the middle of my turn get blocked?"] },
    { id: "block-twice", q: "Can a kin block more than once in a turn?", a: "No. A kin that blocked a strike made in the middle of your turn does not block again when the turn ends." },
  ],
  "t:guard": [
    { id: "new-guards", q: "Can a follower guard on the turn it joins?", a: "Yes. A new follower cannot strike, eat, Act or rise, but it can guard.", also: ["Do followers have summoning sickness?"] },
    { id: "many-guards", q: "Can several followers guard against one strike?", a: "Yes. The first takes what it can, and what is left goes to the next only if the strike has Through.", also: ["Can I double block?"] },
    { id: "guard-hits-hunter", q: "Does a guard hurt the hunter?", a: "No. It deals its power back to a kin, and the hunter takes nothing from a guard." },
    { id: "rockfish-pricks", q: `Does my ${ROCKFISH} hurt the hunter when it guards?`, a: `Yes. Whatever hits it takes 1, the hunter too, even when that strike sinks the ${ROCKFISH}.`, also: ["A guard does nothing to the hunter, does it?", "Does the Rockfish still prick it if the strike sinks the Rockfish?"] },
    { id: "guard-hurts", q: "When my guard hits back at a kin, does that count as hurting a foe?", a: `Yes. The guard deals its power to that kin, so with ${card("sea-nettle")} the kin is Stung ${nettle}, and a ${card("boxer-crab")} on guard doubles the Sting it has.`, also: ["Does Sea Nettle sting a kin that my guard hits?", "Does Boxer Crab double Sting when it guards?"] },
  ],
  "t:through": [
    { id: "through-lost", q: "I had a guard in front and still lost health. Why?", a: "That strike has Through: beside its number stands an arrow through a shield. What your guard does not stop of it goes on to Maren.", also: ["What is the arrow beside a strike's number?", "Damage came through my blocker", "My guard didn't stop it all"] },
    { id: "through-small-guard", q: "Does a small guard stop any of a strike with Through?", a: "Yes. It takes off its toughness and 1 more, the second guard its toughness and 2 more, the third 3 more.", also: ["Is it worth guarding with a fry?"] },
    { id: "no-through", q: "How much of a strike without Through does one guard stop?", a: "All of it, whatever the guard's size." },
    { id: "through-sum", q: "How much of a strike with Through goes on past a guard?", a: "The strike less the guard's toughness and 1 more. A guard with 1 toughness takes 2 off it.", also: ["How do I work out Through?"] },
  ],
  "t:shoal": [
    { id: "shoal-any", q: "Does Shoal count only other followers with Shoal?", a: "No. It counts every other follower of yours that strikes this turn, with Shoal or without.", also: ["Do non-Shoal strikers count for Shoal?"] },
    { id: "shoal-guards", q: "Does Shoal count followers that guard?", a: "No. Only those that strike this turn count, and only while a Shoal follower strikes itself." },
    { id: "shoal-both", q: "Do followers with Shoal make each other stronger?", a: "Yes. Each of them counts all the others that strike with it." },
    { id: "shoal-blocked", q: "Does a striker that a kin blocks still count for Shoal?", a: "Yes. Whatever strikes this turn counts, blocked or not." },
    { id: "shoal-many-strikes", q: "Does a follower that strikes more than once count more than once for Shoal?", a: `No. Shoal counts the followers that strike and not their strikes, so ${card("frilled-shark")} adds 1 like any other.`, also: ["Does Frilled Shark give my Shoal +3?", "Does Shoal count strikes or followers?"] },
  ],
  "t:quick": [{ id: "quick-now", q: "Can a Quick follower strike on the turn I play it?", a: "Yes. It can strike, eat or Act at once.", also: ["Does Quick mean haste?"] }],
  "t:new": [{ id: "new-again", q: "Is a follower new again when I take it back and cast it once more?", a: "Yes. It joined this turn, so it can guard and nothing else, unless it is Quick." }],
  "t:tapped": [{ id: "rejoin-rested", q: "If a tired follower leaves and joins again, can it guard?", a: "Yes. It comes back rested and new, so it can guard this round but not strike.", also: ["Does joining again untap it?", "Is it rested after Argonaut has it join again?"] }],
  "t:rise": [
    { id: "rise-new", q: "Can a follower rise on the turn I cast it?", a: "No, unless it is Quick. It can guard, and rise from your next turn on." },
    { id: "rise-strike", q: "Can a follower rise and strike in the same turn?", a: "Only if it is Quick. Cast again it is new, so it can guard this turn and nothing else.", also: ["What do I give up when it rises?"] },
    { id: "rise-pay", q: "Do I pay for a follower again after it has risen?", a: "Yes, 1 less for each time it has risen this fight, down to nothing. When a cost of two colours loses one of them, any mana pays the rest.", also: ["Is a risen follower free to replay?", "How long does it stay cheaper?"] },
    { id: "rise-twice", q: "Can a follower rise again in the same turn?", a: "Not by its own Rise. Laying Dim Water lets any follower rise, even one that has.", also: ["Can I cast a free follower again and again?"] },
  ],
  "t:act": [
    { id: "act-and-strike", q: "Can a follower Act and strike in the same turn?", a: "No. Its Act tires it, and a tired follower does not strike." },
    { id: "act-twice", q: "Can it Act more than once a turn?", a: "No. It Acts once, and that tires it." },
    { id: "act-new", q: "Can a follower Act on the turn it joins?", a: "No, unless it is Quick. A new follower Acts from your next turn on.", also: ["Can I use its ability right away?"] },
  ],
  "t:young": [
    { id: "young-eats", q: "How does a Young one get its food?", a: "It eats when you tell it to eat, or when a card has it gulp. What it needs is used up, and what is over makes it grow.", also: ["How do I grow up a young follower?"] },
    { id: "young-meals", q: "Does a young one have to eat all its food in one turn?", a: `No. What it has eaten adds up from turn to turn. A ${WRECKFISH} needs ${NEEDS} food and eats up to ${t.eat} a turn, so it grows up at its second meal.`, also: ["Does it remember what it ate last turn?", "How much has my baby fish eaten?", "It ate and is still 1/1"] },
    { id: "young-joins", q: "Does a Young follower do what it does as it joins when I cast it small?", a: "No. It has no words yet. When it has eaten enough, it joins with its full body and does it then." },
    { id: "young-does", q: "What can a Young one do before it has grown up?", a: "What any 1/1 can. It strikes, guards and eats, and if it sinks it leaves 1 food." },
    { id: "young-strikes", q: "Can a Young one strike the turn it grows up?", a: "Yes, if it was cast on an earlier turn and is not tired. Growing up does not make it new.", also: ["Is a follower new when it grows up?", "Can I feed my young one and attack with it at once?"] },
    { id: "young-counts", q: "Does a Young one join again once it has grown up?", a: "Yes. It joins when you cast it small, and again when it has eaten enough. Whatever counts or waits for followers that join takes it both times." },
    { id: "young-back", q: "What if a Young one goes back to my hand?", a: "It is the whole card again, and you can cast it either way." },
    { id: "young-revived", q: "If a small Young follower sinks and I bring it back from the spent pile, is it still small?", a: "No. It joins with its full body, and does what its card says as it joins.", also: ["Does The Bones Rise bring back a Young follower full size?", "Can I skip feeding a Young one by reviving it?"] },
    { id: "small-cost", q: "Does a follower I cast small for 1 mana count as a cheap one?", a: `No. It has the cost on its card, however little you paid: ${card("argonaut")} cannot take a small ${card("wreckfish")}, and ${card("upwelling")} gives you its whole cost in mana.`, also: ["Can Argonaut make a Wreckfish I played for 1 join again?", "How much mana does Upwelling give for a small Young follower?"] },
    { id: "pelican-young", q: "Does Pelican Eel make my Young followers grow up faster?", a: `No. Each food counts once towards what a Young one needs. With ${card("pelican-eel")} it grows ${eats} for each only from what it eats beyond that.`, also: ["Does each food count double for Young?", "Does Young 6 need only 3 food with Pelican Eel?"] },
  ],
  "t:guest": [
    { id: "guest-host-strikes", q: "Can a follower strike on the turn I put a guest on it?", a: "Yes, if it could have without the guest. The two strike as one, with the power of both.", also: ["Does a guest make its host new?", "Does my follower have to wait a turn when I add a guest?"] },
    { id: "guest-counts", q: "Does a guest count as one more follower?", a: `No. A follower and its guests are one creature, so ${card("trailing-threads")} and Shoal count one.`, also: ["Does Trailing Threads count guests?", "Is a follower with a guest one creature or two?"] },
  ],
  // ---- marks
  "t:stung": [
    { id: "sting-all", q: "How much does a Sting do in all?", a: "All its numbers down to 1 added up: Stung 3 is 3, then 2, then 1.", also: ["How does Sting count down?"] },
    { id: "sting-adds", q: "What if I sting a foe that is already Stung?", a: "The second adds to the first: Stung 1 and Sting 2 make Stung 3." },
    { id: "sting-home", q: "Does my follower lose its Sting when it goes back to my hand?", a: "Yes. The Sting is gone once it leaves your floor, and it has none when you cast it again.", also: ["How do I get the poison off my fish?", "Does Undertow take the Sting away?"] },
    { id: "sting-damage", q: "Does a Sting add to the damage my follower took last round?", a: "No. That damage wears off first, and then it takes its Sting." },
    { id: "sting-no-hit", q: "When my follower takes its Sting, does that count as being hit?", a: `No. It takes the damage, but nothing hit it, so ${card("brittle-star")} drops no food and ${card("rockfish")} deals nothing back.`, also: ["Does Brittle Star drop food when Sting hurts it?", "Does poison damage set off Rockfish?", "Does taking Sting count as being hit?"] },
    { id: "sting-wins", q: "Can a Sting win the fight?", a: "Yes. The hunter takes it as its own turn starts, before it does anything, and if that was its last health you have won." },
    { id: "numb-by-then", q: `Numb made it Stung ${stung}. Why is its strike only ${stung - 1} weaker?`, a: `The Sting hurts first and falls by 1, and only then does the foe strike. Its strike is weaker by the ${stung - 1} that are left.`, also: ["Does Numb count the Sting before or after it wears off?", "Is the strike 3 or 2 weaker with Numb?"] },
    { id: "crab-or-nettle", q: "I have Boxer Crab and Sea Nettle. Does it sting first or double first?", a: `Whichever joined first. With ${card("sea-nettle")} first the crab's strike leaves a foe Stung ${2 * nettle}, and with the crab first Stung ${nettle}.`, also: ["Which of my followers goes first when both trigger?", "In what order do followers' effects happen?"] },
  ],
  "t:dazzled": [
    { id: "dazzle-hunter", q: "Does Dazzling the hunter stop its strike?", a: "No. The strike still comes, halved.", also: ["What does Dazzle do to the hunter?"] },
    { id: "glow-which-strike", q: "Which of the hunter's strikes does Glow ink halve?", a: "The one where that saves you the most as you ink. It stays there, whoever guards then, until you drag the light to another strike.", also: ["Can I choose which strike is halved?", "Which strike does a Dazzle halve?", "Why did it halve the wrong strike?", "I inked Glow and I still lose just as much health. Why?", "Glow ink did nothing", "The number didn't change after Dazzle", "Glow took the big one and I wanted the other", "Is Dazzle broken?"] },
    { id: "dazzle-block", q: "Can a Dazzled kin block?", a: "No. It neither blocks nor strikes nor eats this round." },
    { id: "jet-and-glow", q: "If Jet Away makes a strike miss, does Glow ink halve the next one?", a: "Yes. A light on a strike that misses moves to another.", also: ["Do Jet Away and Dazzle go on the same strike?", "Does it matter if I ink before or after Jet Away?", "Can I dodge one strike with Jet Away and halve another with Glow?", "Which strike misses after Jet Away?"] },
    { id: "dazzle-odd", q: "How is an odd strike halved?", a: "It is rounded down, in your favour." },
  ],
  // ---- ink
  "t:ink": [
    { id: "ink-waits", q: "I gave Maren a card and nothing happened. Why?", a: "The ink still wants a card. The first ink of a fight takes one card, the second two, and so on, and it is made when the last of them is in Maren's arms.", also: ["Why is the ink not working?", "My card just sits in her arms", "I pressed Heat and nothing burned"] },
    { id: "ink-cost", q: "What does it cost to ink?", a: "The cards you give, and nothing else: no mana and no health.", also: ["Does ink cost health?", "How many cards does ink take?"] },
    { id: "ink-cheaper", q: "Does the ink ever get cheaper again?", a: `Yes, in the next fight, where the first ink takes one card again. In the same fight only a practised ${card("vampire-squid")} on your floor makes it one card cheaper.`, also: ["Why does the ink want three cards now?", "Does the ink price reset?", "Why does the number on the ink go up?"] },
    { id: "ink-recolour", q: "Can I still change what a grey card does in the ink?", a: "Yes, until the last card is in. Press the colour on the card in Maren's arm and pick another. Once the ink is made, UNDO takes it back.", also: ["It took Glow and I wanted Heat", "How do I pick the colour of the ink?", "What does a card with no colour do in the ink?"] },
    { id: "ink-half", q: "I ended my turn with a card still in Maren's arms. Is it lost?", a: "No. It goes back to your hand as the turn ends, and your next ink wants just as many cards as this one did.", also: ["What happens to a card I gave Maren if I don't finish the ink?", "Does half an ink carry over to the next turn?"] },
    { id: "ink-source", q: "Can I ink with a source?", a: "Yes. It does what the colour of its mana does.", also: ["Can I use a source as ink?"] },
    { id: "ink-gold", q: "What does a card of two colours do in the ink?", a: "What both of its colours do." },
    { id: "ink-again", q: "Can I ink more than once in a turn?", a: "No. You can ink once a turn, with as many cards as that ink takes." },
    { id: "ink-trick", q: "Does a card given to the ink count as played?", a: "No. It does only what its colour does, and nothing that waits for a trick hears it.", also: ["Can I ink a trick and get its effect?"] },
    { id: "ink-block", q: "Is an ink in time to stop a kin from blocking?", a: "Yes. It happens at once, on your turn, and the kin choose whom to block only as the turn ends." },
    { id: "ink-no-sinking", q: "Does a follower I give to the ink count as sunk?", a: `No. Its card goes from your hand to your spent pile, so it leaves no food, and ${card("old-bones")} costs no less for it.`, also: ["Does inking a follower make Old Bones cheaper?", "Does an inked follower leave food?"] },
    { id: "bones-inked", q: "Can The Bones Rise bring back a big follower I gave to the ink?", a: `Yes. A card you ink with goes to your spent pile, and ${card("the-bones-rise")} takes any follower from there, even in the same turn.`, also: ["Can I ink a dear follower and revive it?", "Do inked cards go where dead followers go?"] },
    { id: "doubled-ink-once", q: "If my ink happens twice, does Black Water count two inks?", a: `No. It is one ink for ${card("black-water")}, and your next ink takes one card more, not two.`, also: ["Does Vampire Squid double Black Water?", "Does a doubled ink make the next ink dearer?"] },
  ],
  "t:ghost": [
    { id: "ghost-lasts", q: "How long does a ghost stay?", a: "Until something sinks it or the fight ends. It stands on your floor like any follower, and can guard again every turn.", also: ["Is the ghost gone at the end of the turn?", "Can I use the same ghost again next turn?"] },
    { id: "ghost-gone", q: "Can I ink for a ghost when my floor is full?", a: "Yes. A ghost takes a place like any follower. You say whose it takes, and that follower sinks.", also: ["My little fish vanished when I inked a ghost", "Why does the ghost ask whose place it takes?", "Where does a ghost go on a full floor?", "Why has my ghost got crossed-out eyes?"] },
    { id: "ghost-food", q: "Does a ghost leave food?", a: "No. It guards like a follower, but eats nothing and leaves nothing when it sinks.", also: ["Can a ghost eat?", "Why won't my ghost eat?"] },
  ],
  // ---- the hunt
  "t:hunter": [{ id: "win-costs", q: "YOU WIN is showing. Can I still lose health this turn?", a: "Yes, if the hunter falls only in its own turn: what strikes before that still lands. If your strikers finish it, nothing strikes any more.", also: ["Do I take the damage on the turn I win?", "Do I need guards when YOU WIN stands there?"] }],
  "t:kin": [
    { id: "kin-left", q: "Do I have to sink the small ones too to win?", a: "No. When the hunter's health is gone you have won, and its small ones are gone with it.", also: ["Do I have to kill all the minions?", "Must I beat the kin as well as the hunter?"] },
    { id: "kin-heal", q: "Does my damage stay on the small ones, or do they heal back up?", a: "They heal. What a small one lives through is gone as your next turn starts. Only the hunter's wounds stay.", also: ["Why is the minion back at full health?", "Is damage on kin permanent?", "I hit the squid for 1, is that still there next turn?"] },
    { id: "kin-first-turn", q: "Does a small one strike on the turn it shows up?", a: "Yes, if it shows a Strike. It comes as your turn starts, can block in that turn, and strikes in the hunt's turn after it.", also: ["Do new minions attack right away?", "Do kin have summoning sickness?", "Can a kin that just came block me?"] },
    { id: "kin-sunk-come-back", q: "If I sink a small one, does another one come for it?", a: "No. New ones come on the same turns of that fight, however many you sink, unless the hunter's own rule brings one back.", also: ["Do the minions respawn?", "Do more kin come if I kill them?"] },
  ],
  "t:strike-intent": [
    { id: "heavy-light", q: "What is a heavy strike, and what is a light one?", a: "A light strike has Through, so it goes on past a guard with what the guard did not take. A heavy one hits harder and mostly has not: then one guard stops all of it, however small.", also: ["What does heavy mean on a strike?", "What does light mean on a strike?", "Does a small guard stop a big strike?"] },
    { id: "next-turn-seen", q: "Can I see what the hunter will do next turn?", a: "Yes. Its page in the wiki tells every turn of its hunt, and the turns come in that order in every fight, unless a rule on its plate changes them. The arrows in the fight show this turn alone.", also: ["How do I know a big hit is coming?", "The arrows only show this turn", "It went from 7 to 30 damage without warning", "Does a hunter always make the same moves?", "Are the hunter's attacks random?", "Where can I look up its next attack?"] },
    { id: "waiting-safe", q: "Can they hit my followers when I don't put them in the way?", a: "No. A strike hits a follower only where one guards. From Act 2 on a few hunters go for one that waits as well, and their plate or the sign on the strike says so.", also: ["Does the hunter attack my fish?", "Is a fish that waits safe?"] },
    { id: "strike-many", q: "The hunter shows two strikes. Does one guard stop both?", a: "No. Each strike comes by itself, and a guard stands before one of them.", also: ["Can one guard take two strikes?"] },
  ],
  "t:eat-intent": [
    { id: "hunt-eat-when", q: "How does a foe decide to eat?", a: "Its moves come in a fixed order, and some of them are an Eat. It shows that Eat only if there is food on the sand as your turn starts.", also: ["When does the hunt eat?", "When will the enemy eat?", "How do I know when it will eat?"] },
    { id: "hunt-eat-emptied", q: "What if I clear away all the food after a foe has shown an Eat?", a: "It eats nothing, and it does nothing in its place.", also: ["Can I stop a foe from eating?"] },
    { id: "hunt-eat-strike", q: "The hunter shows an Eat and a strike. Is that strike already bigger by what it eats?", a: "No. The number over a strike is the number that lands. What the hunter eats counts from the next round on.", also: ["When does the hunter get stronger from eating?"] },
    { id: "hunt-eat-dropped", q: "If I drop food after the foes have shown their moves, will they eat it?", a: "Only a foe that shows an Eat eats this round. The rest do what they showed.", also: ["Will dropping food make the enemy eat?"] },
  ],
  "t:grow": [{ id: "grow-once", q: "Does the hunter get stronger every turn, or only once?", a: "Once, for most of them: they Grow 1 on turn 1. After that they grow only by what they eat, until they frenzy and get stronger every turn. The Hooded Seal strikes 2 harder for each turn it slept.", also: ["Does Grow 1 happen each turn?", "Why do its hits keep getting bigger?", "Why do its strikes get stronger?"] }],
  "t:grown": [{ id: "plus-one", q: "What does the +1 beside the hunter mean?", a: "It has grown: each of its strikes is 1 stronger until the fight ends, and the numbers over its strikes count that already.", also: ["What is +1 -> +2 next to it?"] }],
  "t:beckon": [{ id: "beckon-guarded", q: "How do I keep a Beckon from taking my smallest follower?", a: "Have it strike or eat, for then it is tired, or have a smaller follower stand on your floor, such as a fry. The strike pulls the smallest of those not tired." }],
  "t:swallow": [{ id: "taken-cards-back", q: "Do I lose a card for good when a foe swallows or steals it?", a: "No. Whatever a foe takes from you in a fight is in your deck again when the fight is over, even if you win with it still inside.", also: ["Do I get back the fish it swallowed?", "Are the cards under Carmine's ink gone for the run?", "Is my card gone if I win with it still inside?"] }],
  "t:stages": [
    { id: "first-turn-safe", q: "Can anything hurt me on turn 1?", a: "No. The hunter circles: it Grows 1, and nothing strikes and nothing eats.", also: ["Does the hunter attack on the first turn?"] },
    { id: "frenzy-when", q: "Do all hunters frenzy on the same turn?", a: "No. Each has a turn of its own for it. The beads under its health show which: one bead is one turn.", also: ["When does the frenzy start?"] },
    { id: "frenzy-end", q: "Does the frenzy ever stop?", a: "No. Once the beads under its health are full it strikes harder every turn, until one of you is gone." },
  ],
  // ---- one hunter's own
  "e:hunter_a1_tiger": [
    { id: "tiger-eats", q: `How soon can I make the ${TIGER} swim away?`, a: `On turn ${FEEDS.gone} at the soonest. From turn ${FEEDS.from} on it eats up to ${FEEDS.each} food a turn, if food lies there as your turn starts, and once it has had ${FEEDS.all} it is gone before it strikes.`, also: ["When does the Tiger Shark eat, and how much?", "How do I feed the shark?", "It has eaten 0 so far, why?", "How many turns until it swims away?"] },
    { id: "tiger-pays", q: `If the ${TIGER} swims away, do I still get my catch and a card?`, a: `Yes. It counts as a win like any other: ${eco.gold.normal} catch, what your deeds pay, and one of ${numberWord(eco.offerSize)} cards.`, also: ["Does feeding the shark count as a win?", "Do I lose the reward if I don't kill it?"] },
  ],
  "e:hunter_a1_first_fangs": [{ id: "lancet-frees", q: `The ${LANCET} swallowed my fish. Do I get it back?`, a: `Yes. Every ${FREES} damage it takes frees one, whether it takes them in one turn or in several. What is still inside when you win is in your deck for the next fight.`, also: ["Is a swallowed fish dead?", "How do I get my fish out of its belly?", "Do I have to do the 6 damage in one turn?"] }],
  "e:hunter_a1_thresher": [{ id: "tail-strikers-only", q: "Does the Thresher's tail stun a fish that ate or guarded?", a: "No. It stuns only those that struck this turn. One that ate or guarded is rested as your next turn starts.", also: ["Who gets stunned by the tail?", "Is my guard safe from the tail?", "Does the tail hit everybody?"] }],
  "e:hunter_a1_mackerel": [{ id: "mackerel-dive", q: "Can I hurt the Snake Mackerel while it dives?", a: "Yes. Strikes and tricks hit it as on any other turn.", also: ["Do my strikes reach it under water?", "Can I hit it when it is under?"] }],
  "e:hunter_boss_1": [
    { id: "sword-second-guard", q: "If two guards stand before Broadbill's sword, who gets it?", a: "The first that lives through it, even a ghost. It gets all the power the strike came with, however much the guards before it took off.", also: ["Does the second guard get the whole sword?", "Can a ghost take the sword?", "Does the sword go to the biggest guard?"] },
    { id: "sword-leaves", q: "Do I lose the sword if the fish that has it goes back to my hand?", a: "Yes. The sword is gone when that fish sinks or goes back to your hand, and when the fight ends. Broadbill never gets it back.", also: ["Is the sword gone when that fish sinks?", "Does Broadbill get his sword back?", "Do I keep the sword for the next fight?"] },
  ],
  "e:hunter_boss_1b": [{ id: "gloves-blood", q: "Does Gloves's pack go for me if only my fish got hurt?", a: "No. Only health that Maren or Gloves himself has lost this turn counts, and a hurt guard does not. If neither has lost any, the pack bites nobody.", also: ["Does it count as bleeding when my guard takes damage?", "What counts as bleeding?", "Do the Silkies bite me if I blocked everything?"] }],
  "e:hunter_boss_1c": [{ id: "lion-full-hand", q: "If the Sea Lion drops my cards when my hand is full, do I lose some?", a: `No. Every card he drops goes into your hand, however many you hold. The limit of ${numberWord(t.hand.limit)} counts only the next time you end a turn.`, also: ["Do the cards he drops count for the hand limit?", "When do I get my stolen cards back?", "Does he give my cards back at half health?"] }],
  "e:hunter_boss_1d": [
    { id: "war-all-four", q: "Do I need to sink all four parts of the Man o' War?", a: "Yes. Its health is that of the four together, and you have won when the last of them falls. With the sail down the other three fight on.", also: ["Do I have to kill everything in the fight with the Man o' War?", "Is it over when the sail is down?", "Does the mouth flee when the sail falls?"] },
    { id: "vent-four-parts", q: "Do a Vent and Heat ink hit all four parts of the Man o' War?", a: `Heat ink does, for ${t.ink.hunter} on the sail and ${t.ink.kin} on each of the others. A Vent hits the sail alone, and once that is down the part with the least health.`, also: ["Which part does a Vent burn?", "Can I choose which part a Vent hits?", "What does a Vent hit when the sail is gone?"] },
  ],
  "e:hunter_a2_cookies": [{ id: "bite-back", q: "Do I get back what a Cookiecutter bit off?", a: "Yes, once the bitten one leaves your floor. Take it back to your hand, and it is whole when you cast it again.", also: ["Is a bitten follower small for the whole fight?", "How do I heal a bitten fish?"] }],
  "e:hunter_a2_seal": [{ id: "seal-one-hit", q: "Does a Vent or its Sting wake the Hooded Seal?", a: `Yes, if it takes ${wakes} health or more at once, like any other hit. Smaller ones never add up.`, also: ["Do three small hits wake the seal, or does it take one big one?", "Does a Sting wake the Hooded Seal?", "Does a Vent wake it?", "What wakes the seal up?"] }],
  "e:hunter_a2_oarfish": [{ id: "oarfish-vent", q: "Is a big Vent one hit on the Oarfish, or several?", a: `One hit, so it takes ${most} at most, however much food it burns. Its Sting takes no more than ${most} a turn either.`, also: [`Does the ${most} damage limit count for a Vent?`, "How much does Vent 3 do to the Oarfish?", "Does a Sting count as a hit on it?"] }],
  "e:hunter_boss_2": [{ id: "whisk-glim", q: "Where is Whisk in the fight with Auntie Glim?", a: "In her mouth from the start, if he is in your deck, and you have him back only when the fight is over. If you left him at home, she starts with nobody.", also: ["Why is Whisk not in my deck?", "When do I get Whisk back?", "Does she still have him if I left him at home?"] }],
  "e:hunter_a3_first_slime": [{ id: "slime-off", q: "How do I get the slime off my fish?", a: "Have it eat, even just 1 food. The slime never goes by itself, but one that goes back to your hand is clean when you cast it again.", also: ["Does the slime go away by itself?", "Is the slime gone if I take it back to my hand?", "Why is my fish at half power?"] }],
  "e:hunter_boss_3": [{ id: "carmine-rises", q: "Does Carmine get up again when I beat him?", a: "Yes, once, in the fight where he eats the smallest creature each turn. In the two other ways he fights he falls for good.", also: ["Does the last boss have a second health bar?", "How often does Carmine come back?", "Is it over when Carmine falls?"] },
    { id: "carmine-that-turn", q: "What does Carmine do in the turn he falls?", a: "He eats what is left of his pack, rises, and then has his turn like any other: he strikes three times. Where none of his pack was left he eats the smallest creature too. So keep guards for that turn. Your own damage does nothing more to him until your next turn.", also: ["Is he safe or does he still strike when he rises?", "Do I need guards on the turn I beat Carmine?", "Why did he hit me after he fell?"] },
    { id: "carmine-eats", q: "How many does Carmine eat once he has risen?", a: "Two creatures a turn, and one more for each of his pack that he ate as he fell. If you sink his pack before you fell him, it stays at two.", also: ["Why does he eat three of mine a turn?", "Does his pack matter when he falls?"] }],
  // ---- sources, mana, the hand
  "t:source": [
    { id: "source-at-once", q: "Does a source give mana on the turn I lay it?", a: "Yes, unless its card says it gives none that turn. The special ones mostly do.", also: ["Do lands come in tapped?"] },
    { id: "source-none", q: "Can I be left with no source?", a: "No, not while your deck has one. If your draw would leave you without a source, one comes in place of its last card.", also: ["Can I get mana screwed?"] },
    { id: "source-fewer", q: "Can I have more or fewer sources in my deck?", a: `No. Your deck always holds ${numberWord(t.sources.few)}, or ${numberWord(t.sources.more)} once it has ${numberWord(t.sources.from)} other cards. A special source you take replaces a plain one by itself, and before you take it the sign over the card shows which colour goes.`, also: ["Can I have fewer sources in my deck?", "My hand is full of sources", "I draw too many lands", "How do I take a source out?", "If I take a source, do I have one source more in my deck?", "Does a new source replace an old one?", "Why didn't it ask me what to swap for the source?", "How do I get more sources?"] },
    { id: "source-new-colour", q: "I took a card in a new colour. Where does its mana come from?", a: `From your plain sources, which follow your deck by themselves. With your first Heat card, one or more of them become ${card("source-heat")}s.`, also: ["Why did my sources change colour?", "Do I have to add a source for it?", "Why do I have a Heat source now?"] },
    { id: "source-played", q: "Does laying a source count as playing a card?", a: `Yes. ${card("stir-the-silt")} and ${keepsake("moon-snail-collar")} count a source you laid this turn like any other card.`, also: ["Does Stir Up Food count sources?", "Is a land a card for Moon Snail Collar?"] },
    { id: "source-no-follower", q: `Does ${card("king-crab")} hit when ${card("quake")} sinks my sources?`, a: `No. A source is no follower. ${card("coelacanth")} does not count it either.`, also: ["Does a source that sinks count as a follower that sank?", "When a card sinks my source, does that count as something sinking?", "Do sunk sources count for Coelacanth?"] },
  ],
  "t:mana-stones": [{ id: "stones-count", q: "Do mana stones count as sources?", a: "Yes. A card that counts your sources counts them. They are never laid, so a card that waits for you to lay one does not hear them." }],
  "t:mana": [
    { id: "mana-colour", q: "I have enough mana. Why can't I cast this card?", a: `Part of its cost has a colour, and only mana of that colour pays that part. A ${MORAY} costs ${MORAY_COST.any} mana and ${MORAY_COST.glow} Glow: any mana pays the ${MORAY_COST.any}, and only Glow pays the ${MORAY_COST.glow}.`, also: ["Why is my card grey?", "It costs 3 and I have 3 mana", "What does the coloured part of the cost mean?"] },
    { id: "numb-both", q: "A card's cost shows two colours. Is one of them enough?", a: `No. You pay both: ${NUMB} costs ${face("numb").cost.pips.glow} Glow and ${face("numb").cost.pips.heat} Heat.`, also: ["The sign is half Glow and half Heat. Is one of the two enough?", "Do I need both colours for Numb?", "Split mana sign: either or both?"] },
    { id: "mana-kept", q: "Can I save mana for the next turn?", a: "No. What you did not spend is gone as your turn ends." },
  ],
  "t:spent-pile": [{ id: "deck-empty", q: "What if my deck runs out?", a: "Your spent pile is shuffled and becomes your deck. What you played this turn stays spent until your next turn. An empty deck never loses you a fight.", also: ["Can I play the same trick twice in a turn?"] }],
  "t:hand-limit": [
    { id: "hand-kept", q: "Do I keep the cards I didn't play?", a: `Yes. Your hand stays from turn to turn, up to the hand's limit, and you draw ${numberWord(t.draw.perTurn)} more each turn.`, also: ["Do I discard my hand at the end of the turn?", "Do I get a new hand every turn?"] },
    { id: "hand-over", q: "What if I hold too many cards as my turn ends?", a: "The ones above the limit go to your spent pile, and you choose which." },
  ],
  "t:the-draw": [
    { id: "basket-when", q: `Can I still play the card ${card("basket-star")} draws me?`, a: "Yes, on your next turn, if a follower of yours ate by its order: that is as the turn ends, when it is too late to play anything. Only a card drawn by a gulp in the middle of your turn can be played at once.", also: ["When do I get the card from Basket Star?", "Basket Star drew nothing this turn"] },
    { id: "turn-draw-counts", q: "Do the cards I draw as my turn starts count as cards I drew this turn?", a: `Yes. With nothing else drawn ${card("strawberry-squid")} strikes ${numberWord(t.draw.perTurn)} times, and what hits for each card you draw hits for each of them.`, also: ["Do the three cards I draw each turn count for Nine Brains?", "Does Strawberry Squid count my normal draw?"] },
  ],
  "t:look": [{ id: "look-no-draw", q: "Does taking a card with Whisk count as drawing it?", a: "No. A look puts the card in your hand without a draw, so nothing that waits for a draw hears it.", also: ["Does looking at my top cards set off Nine Brains?", "Is look and take one the same as draw?"] }],
  "t:round": [
    { id: "sunk-last-turn", q: "My guards sank in the hunt's turn. Do they count as sunk this turn when my turn comes?", a: `No. The count starts again as your turn starts, so ${card("old-bones")} is no cheaper for them.`, also: ["Is Old Bones cheaper for what died in the enemy's turn?", "Does 'this turn' include the enemy's turn?"] },
    { id: "jelly-both-turns", q: "If Immortal Jelly came back in my turn, does it come back again in the hunt's turn?", a: "No. Once a turn means once in your turn and the hunt's turn after it together. It can guard there, but if it sinks again it stays in your spent pile.", also: ["Is once a turn counted for my turn and the enemy's turn apart?", "Can I sink Immortal Jelly and still guard with it for free?"] },
  ],
  // ---- tricks
  "t:trick": [
    { id: "doubled-trick-once", q: "If a trick happens twice, does Bosun get his +1 twice?", a: `No. You played it once, so it counts once. ${card("same-again")} is a trick as well, and gives him +1 of its own.`, also: ["Does a doubled trick count as two tricks?", "Does Snapping Shrimp hit twice with Same Again?"] },
    { id: "doubled-nip", q: "If a doubled Nip sinks the kin with its first hit, where does the second hit go?", a: "To the hunter, even if other kin stand there. You are not asked again.", also: ["Is the second hit wasted if the target is dead?", "Can I pick a new target when a trick happens twice?"] },
    { id: "fry-before-trick", q: "Does the fry from Flashlight Fish join before the trick happens?", a: `Yes. What waits for a trick comes first, and then the trick, so ${card("trailing-threads")} counts that fry.`, also: ["Does Trailing Threads count the fry it brings?", "What comes first, the trick or what waits for a trick?"] },
  ],
  "t:held": [
    { id: "held-two", q: "Do two of the same trick add up when both say This fight?", a: "Yes. Each stays in an arm of its own and each works." },
    { id: "held-twice", q: "What if a trick that says This fight happens twice?", a: `It works twice until the fight ends, as if you had played two of it. A doubled ${card("marine-snow")} drops twice the food each turn.`, also: ["Can I double Marine Snow with Same Again?", "Does Message in a Bottle work on False Bottom?"] },
  ],
  // ---- one card, one keepsake
  "c:grouper": [{ id: "bosun-before", q: `Does ${BOSUN} get stronger from tricks I played before he joined?`, a: "No. Only a trick you play while he is on your floor gives him +1 power, and it is gone again as your next turn starts.", also: ["Should I cast Bosun before Nip?", "Bosun didn't get his +1", "Does the order of my tricks matter for Bosun?"] }],
  "c:one_body": [{ id: "one-body-home", q: "If I take a follower made with One Body back to my hand, do I get both cards?", a: "No. The one you named first goes to your hand. The other stays on your floor by itself, and does what it does as it joins.", also: ["What happens to One Body when it sinks?", "Do the two split up again when they leave?"] }],
  "c:coelacanth": [{ id: "coelacanth-itself", q: "If Coelacanth itself is the fourth to sink, does it come back?", a: `Yes. It counts itself, and joins again at once from your spent pile. It can do that at every ${falls} sinking of the fight.`, also: ["Does Coelacanth count its own death?", "Can the same Coelacanth come back more than once?"] }],
  "c:bone_worm": [{ id: "worm-eaten-card", q: "Is the card that Bone Worm eats gone for good?", a: `No. It is in your deck again for the next fight. In this fight only a practised ${card("bone-worm")} gives it back, as it sinks.`, also: ["Do I lose the card Bone Worm eats?", "Do I get my card back when Bone Worm dies?"] }],
  "c:homesick_eel": [{ id: "fetched-home-again", q: "Does a card that Homesick Eel fetches stay in my deck?", a: "No. You have it until the fight is over, and then it is at home again.", also: ["Do I keep the card the Eel brings?", "Where does a fetched card go after the fight?"] }],
  "c:paid_in_fish": [{ id: "fish-pays-last", q: "Does Paid in Fish take my food while I still have mana?", a: "No. Your mana goes first, and food pays only what is left of a cost. It never pays a colour.", also: ["Can I choose to pay with food first?", "Can food pay for Glow, Drift or Heat?", "Why can I not cast a card with food?"] }],
  "c:says_who": [
    { id: "hush-ring", q: "Do the followers I add while the Humpback's ring is crossed out stay?", a: "Only as many as have a place. As your next turn starts the ring closes again, and those with no place in it sink.", also: ["What happens to my followers when the rule counts again?", "How long is the rule crossed out?"] },
    { id: "hush-put-off", q: "If a hunter falls to half its health while its rule is crossed out, does it miss what it does there?", a: "No, it comes later. As the rule counts again, the hunter does it then.", also: ["Can I skip the Fire Body breaking in two with Says Who?", "Does Says Who? stop a boss from changing?"] },
  ],
  "c:no_vacancy": [{ id: "vacancy-opens", q: "When do the places that No Vacancy closes open again?", a: "Once the next fight is over. In that fight they are closed from its first turn.", also: ["Are my places closed in the next fight too?", "How long does a sign hang?", "Do my places come back after No Vacancy?"] }],
  "c:hatching": [{ id: "hatched-no-joining", q: `If ${card("hatching")} turns my fry into ${card("wreckfish")}, do I get their food?`, a: "No. The fry change where they stand and nobody joins, so nothing that a card does as it joins happens.", also: ["Do the fry that Hatching changes do what the card does as it joins?", "Does Hatching count as joining?"] }],
  "c:pyrosome": [{ id: "fry-before-pyrosome", q: "If a fry joins first, does Pyrosome still double my next follower?", a: `Yes. A fry does nothing as it joins, so it uses nothing up. ${card("pyrosome")} doubles the first follower each turn that does something.`, also: ["Does a fry use up Pyrosome?", "Which follower does Pyrosome double?"] }],
  "c:shape_in_the_ink": [{ id: "shape-one-copy", q: "Do I get two copies from Shape in the Ink if Vampire Squid makes my ink happen twice?", a: `No. What the colours do happens twice, but you inked once, so one copy joins. It is one copy for an ink of several cards too. ${keepsake("driftwood")} gives its mana once for each source as well.`, also: ["Does Shape in the Ink trigger twice with Vampire Squid?", "Do I get two copies if I ink two cards?"] }],
  "c:leave_it_to_wait": [{ id: "wait-aims", q: "Whom does a card aim at when it plays itself after Leave It to Wait?", a: "It picks by itself: the hunter for damage, your biggest follower for help, and your smallest where one has to sink. A card that may take several takes as few as it can.", also: ["Do I choose the target when a set aside card is played?", "What does Nip hit if I set it aside?", "Which two does One Body join when I set it aside?"] }],
  "c:bloody_belly": [{ id: "belly-not-played", q: "Does the trick that Bloody-Belly lets out count as a trick I played?", a: `No. It happens without being played. Bosun gets nothing for it, and ${card("same-again")} waits for the next trick you do play.`, also: ["Does Bosun get stronger from Bloody-Belly's trick?", "Does Same Again double the trick inside Bloody-Belly?"] }],
  "c:light_up": [{ id: "light-up-later", q: "Does Light Up work on a follower I cast after it?", a: "Yes. Whoever joins later this turn has the bonus too. It was counted as you played it, so tricks after it add nothing.", also: ["Do I have to play Light Up last?", "Does a fry that joins later get the bonus too?"] }],
  "c:chum": [{ id: "chum-guarded", q: "Does Chum count a strike that a guard stopped?", a: "No. Only health Maren loses counts, so a strike that a guard stops drops nothing. What goes on past the guard does count.", also: ["Does Chum drop food for damage my followers take?", "Does Chum work when I guard?", "What if a guard takes only part of the strike?"] }],
  "c:manta": [
    { id: "manta-later", q: "Does a follower that joins later get what the Manta's guests do?", a: `Yes. Whoever is on your floor has it for as long as the guest rides on ${card("manta")}. What ${card("pearlfish")} does as it joins happens once, and who comes later misses it.`, also: ["Does the Manta work on followers I cast after it?", "Do I lose Pilotfish's gift when the Manta sinks?"] },
    { id: "manta-anemone", q: "Whom does Cloak Anemone save when it rides on Manta?", a: "The first of your cards that would sink, whichever it is. It sinks for that one alone. A fry does not use it up.", also: ["Does Cloak Anemone on Manta save all my followers?", "Does a fry use up Cloak Anemone on the Manta?"] },
  ],
  "c:loneliest_whale": [{ id: "whale-company", q: "What takes a place from The Loneliest Whale?", a: "Every follower on your floor, the whale itself and a fry too. A guest rides on its host and takes none. On a floor of six the whale alone is 11/11.", also: ["Does The Loneliest Whale count its own place?", "Does a guest make The Loneliest Whale smaller?", "How big is The Loneliest Whale at most?"] }],
  "c:cuttlefish": [{ id: "cuttle-alone", q: "Can I ink with Cuttlefish alone when the ink wants three cards?", a: "Yes. It fills every arm that is still empty, so alone it is all three. Give other cards first, and it is the rest. The ink after it takes one card more, as after any ink.", also: ["How many cards does Cuttlefish count as?", "Does Cuttlefish make the next ink cheaper?", "Do I need enough cards in my hand to ink with Cuttlefish?"] }],
  "c:vampire_squid": [{ id: "ink-thrice", q: "Does my ink happen three times with two of them?", a: `No. It happens twice, whether one ${card("vampire-squid")} or several are on your floor. A second one is only there in case the first sinks.`, also: ["Do two Vampire Squids stack?", "Is a second Vampire Squid worth taking?"] }],
  "c:pelican_eel": [{ id: "eels-twice", q: "Do two of them make my followers grow even more?", a: "No. Food and growth count double once, whether one or several are on your floor. A second one is only there in case the first sinks.", also: ["Do two Pelican Eels stack?", "Do my followers grow four times as much with two?"] }],
  "r:squid_pen": [{ id: "pen-cost", q: "Does it go by what a card costs now, or by what is printed on it?", a: "By what it costs now. A big follower that something has made cheaper joins too once it is down to 2. If several are, the one with the highest printed cost joins.", also: ["Can Squid Pen bring in a big follower?", "Does a card made cheaper count for Squid Pen?"] }],
  "r:jawbone": [
    { id: "jaw-ghost", q: "Who gets its Gulp when a ghost is my biggest?", a: "The biggest follower that eats. A ghost eats nothing, so it is passed over.", also: ["Can a ghost have Gulp?"] },
    { id: "jaw-at-once", q: `Does ${card("tripod-fish")} gulp 1 more with it?`, a: "No. It makes the Gulp bigger that a follower has for its strikes. When a card says that a follower gulps, it eats what the card says and no more.", also: ["Does Jawbone add to a card that makes a follower gulp?"] },
  ],
  "r:driftwood": [{ id: "wood-twice", q: `Does it give its mana twice if ${card("vampire-squid")} makes my ink happen twice?`, a: "No. You gave the source to the ink once, so you have 2 mana for it once.", also: ["Does Driftwood work with Vampire Squid?"] }],
  "c:king_tide": [{ id: "tide-two", q: "What if I lay two of them in one turn?", a: "You have 10 mana that turn, and your sources and mana stones give nothing for the next two turns.", also: ["Do two King Tides skip the same turn?"] }, { id: "tide-dry-turn", q: "What can I still do in the turn that King Tide skips?", a: "What costs no mana: your ink, Acts, Rise and orders. A source you lay then gives nothing that turn, and mana stones skip it too. Mana you did not spend is gone, as after any turn.", also: ["Does King Tide stop my mana stones?", "Can I save the 5 mana of King Tide for the next turn?", "Can I lay a source in the turn after King Tide?"] }],
  "c:open_arms": [{ id: "kin-keeps-words", q: "Does a kin that joins me keep its shell or its Threads?", a: `Yes. Each hit on an Isopod is still ${shell} smaller, and what hits a Thread is still Stung ${threads}.`, also: ["Do stolen Threads still sting for me?", "What can an Isopod do when it is mine?"] }],
  "c:stargazer": [
    { id: "gazer-let-past", q: "Does Stargazer go off when a guard lets part of a strike past?", a: "No. A strike that somebody guards sets nobody off, however much of it gets to Maren.", also: ["Does a guarded strike count for Stargazer?", "Do my followers strike back if a small guard dies?"] },
    { id: "gazer-first-kills", q: "If my followers fell the hunter as they strike back, do its other strikes still come?", a: "No. The fight is won with the first strike that lets them fell it, and nothing after that reaches Maren.", also: ["Does the hunter finish its turn when Stargazer kills it?"] },
  ],
  "c:trade_teeth": [{ id: "teeth-dazzled", q: "What does Trade Teeth do with a strike that a Dazzle lies on?", a: "It trades with the whole strike, as it was before the Dazzle halved it. The Dazzle then lies on another strike, if there is one. If it stays on this one, the strike lands for half of what it was before the trade or for your follower's power, whichever is less.", also: ["Does my follower get half the power if the hunter is Dazzled?", "Should I ink Glow before Trade Teeth?"] }],
  "c:it_grows_back": [
    { id: "arm-guards", q: "If the arm guards a strike, is it hit twice?", a: "No. It takes that strike as any guard does. Only what gets to Maren hits it as well, and that may be another strike.", also: ["Can Maren's arm guard?", "Is the arm hit by a strike it blocks and by the one on Maren?"] },
    { id: "arm-sinks", q: "What do I lose if the arm sinks?", a: "The 10 health Maren gave for it. She has them back only as you win while it stands.", also: ["Does the arm grow back if it dies?", "Do I get the health back after the fight?"] },
  ],
  "r:divers_weight": [
    { id: "weight-young", q: "Does Diver's Weight do anything if I cast my first follower small?", a: "Yes. The small one counts as your first follower. Once it has eaten enough it joins whole, and what it does as it joins then happens three times.", also: ["Does a Young one use up Diver's Weight?", "Does it work three times when the young one grows up?", "Does a small Wreckfish join three times?"] },
    { id: "weight-and-pyrosome", q: "Do Diver's Weight and Pyrosome add up?", a: `No. With both, what the first follower you cast does as it joins still happens three times, as with ${keepsake("divers-weight")} alone.`, also: ["Does it happen three, four or six times with both?", "Do two doublings stack?"] },
  ],
  "r:message_in_a_bottle": [{ id: "bottle-free-trick", q: "Is Message in a Bottle used up by a trick that costs 0?", a: `Yes. It takes the first trick you play, whatever that costs. ${card("change-colour")} then happens twice, and you pay for the next trick as always.`, also: ["Does a free trick waste Message in a Bottle?", "Does Change Colour count as my first trick?"] }],
  // ---- her health, UNDO, and Hard
  "u:health": [
    { id: "health-after-fight", q: "How do I get health back?", a: `At a Rest you heal ${eco.restHeal / 100}% of your full health, and passing a page of cards heals ${t.pass.heal}. Between two acts you get back ${back} of what you have lost. Winning a fight heals nothing.`, also: ["Does my health come back after a fight?", "How do I heal?", "I won everything and I'm at 24 health", "Do I start each fight with full health?"] },
    { id: "forecast-true", q: "Can the health it shows me before I end the turn turn out wrong?", a: "No. The game plays the whole turn ahead with the orders you have given, so what it shows is what happens. Change an order, and the number changes with it.", also: ["Is the number after the arrow exact?", "Can I trust YOU DIE?", "Does the preview count everything?"] },
  ],
  "u:fall.turn-end": [
    { id: "undo-turn", q: "Can I take back a turn I already ended?", a: "Yes, on Regular. Each press of UNDO goes back one step, over draws and ended turns, to where the fight began. On Hard an ended turn stays, and so does a step that drew a card.", also: ["Why can't I undo?", "Can I undo after I drew a card?", "I pressed End Turn too early"] },
    { id: "undo-lost", q: "I died. Can I go back?", a: "Yes, on Regular: UNDO takes back the turn you died in. On Hard the run is over.", also: ["Can I undo losing?", "Is my run over when my health is gone?", "Can I retry the last fight?"] },
    { id: "undo-same-draw", q: "If I undo a draw and draw again, do I get other cards?", a: "No. The same cards come again, and the hunter does the same again.", also: ["Can I reroll my draw with undo?", "Is it random again after undo?", "Will the enemy do something else if I go back?"] },
  ],
  "c:silt": [{ id: "on-hard", q: "What is different on Hard?", a: `Most hunters have about ${more} more health, and their strikes are ${EASIER.strike} to ${hardest} harder. The bosses of Acts 2 and 3, and the hunters you meet in the Fights of Act 3, have a ${tenth} more of both. The boss of Act 1 has that ${tenth} on top of what most have, and from turn ${MORE_ON_HARD.without} on it strikes as it would a turn later on Regular. Your deck holds Silt, and UNDO takes back neither a card drawn nor a turn ended.`, also: ["What does hard mode change?", "Is undo different on Hard?", "How much stronger are the hunters on Hard?", "Why do I have Silt?"] }],
  // ---- between the fights
  "u:fall.deck": [
    { id: "deck-adds", q: "Do I have to send a card home for each new one?", a: "No. The new card goes into your deck whether you send one home or not, and a deck can hold as many cards as you like.", also: ["Does a new card replace an old one?", "What does \"instead of\" ask me?", "Can my deck have more than ten cards?"] },
    { id: "home-back", q: "Is a card that stays home gone for good?", a: "No. It is still yours. Press it on your deck's page between two fights, and it is in your deck again.", also: ["Can I get a card back from home?", "Did I just delete my Scraps?"] },
    { id: "home-who", q: "I took a card. Why am I offered only a few of mine to leave at home for it?", a: `You are asked only about cards you started with, and not about ${BOSUN}, ${WHISK} or one you practised or put back yourself. On your deck's page you can leave any of them at home, the new card too.`, also: ["It only offers me a Wreckfish to give up", "Why can't I send my new card home instead?", "Why can I pick from only a few cards for who stays home?"] },
    { id: "deck-filled", q: "Why is a card I left at home back in my deck?", a: "A new act asks for a bigger deck, and what is missing comes from home by itself, the cards you took on the way first. If you own too few, you go on with all you have.", also: ["Who put my old card back?", "Does my deck change by itself in Act 2?", "What if I don't have enough cards for the next act?"] },
  ],
  "t:deeds": [{ id: "together-when", q: `Do ${BOSUN} and ${WHISK} have to be on my floor for ${DEED_NAME.together}?`, a: "No. It is enough that neither of them sinks in the fight. In your hand or your deck they are safe, and so is one a hunter has swallowed. But both must be in your deck: with one of them left at home nobody pays you for it.", also: ["What is Bring everyone through?", "Should I wait until I draw Whisk for the bonus?", "Do I lose the bonus if Bosun died once?"] }],
  "t:the-cleaners": [{ id: "shop-undo", q: "Can I put back something I bought by mistake?", a: "Yes. Until you go on to the next stop, UNDO takes back what you bought, thing by thing, and you have your catch again.", also: ["Can I return a card to the shop?", "Can I undo buying something?", "I bought the wrong card, can I get my catch back?"] }],
  "t:practised": [{ id: "rest-practice-price", q: "If I practise at a Rest, does the next one at the cleaners cost more?", a: "No. Only what you practise at the cleaners raises their price, and it never goes down again.", also: ["Does the practice price ever go down again?", "Why does practising cost more now?", "Do Rests count toward the shop's price?"] }],
  "t:keepsake": [{ id: "keepsake-left", q: "If I leave a keepsake, can I still find it later?", a: "Yes. What you left can turn up again, and what you own never does. But a boss's keepsakes come from that boss alone, and what you leave there is gone for the run.", also: ["Is a keepsake I didn't take gone for good?", "Can the same keepsake be offered again?", "Can I get a boss's other keepsake later?"] }],
  "t:unknown": [
    { id: "unknown-health", q: "Can a price in health end my run?", a: "No. A way that would take your last health is not offered.", also: ["Can I die of an Unknown?", "What if I have less health than an Unknown wants?"] },
    { id: "give-from-home", q: "Can I give an Unknown a follower that I left at home?", a: "Yes. You choose from all your followers, in your deck or at home, and whoever you give is gone for the rest of the run.", also: ["Which follower do I lose with Leave one, take one?", "Do I have to give up a card from my deck?", "Is the follower I leave there gone for good?"] },
  ],
  "u:boss": [{ id: "new-act", q: "What do I keep when a new act starts?", a: `Everything: your cards, keepsakes, catch and friends. And you get back ${back} of the health you have lost.`, also: ["Do I heal after the boss?", "Are my cards and keepsakes gone in Act 2?", "Does my catch carry over?"] }],
  "t:kit": [{ id: "friends-when", q: "When do the fish I freed from the net come to help me?", a: "In the last fight, and in no other. They stand on your floor as it opens.", also: ["Where are the friends I paid for?", "Why isn't the squid I fed in my deck?", "Do my friends fight in every fight?"] }],
};
