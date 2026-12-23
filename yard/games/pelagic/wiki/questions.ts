// What a player asks of a word that its page leaves to be worked out, most of all how two of them meet, each answered in a
// line (packages/wiki/src/registry.ts `Question`). They stand on the word's page, in the game and on the hosted wiki, and
// the ask box finds one asked in other words by its `also`, which nothing shows.
//
// Every answer about a fight is played: test/wiki-questions.test.ts holds a proof for each id and fails for a question
// with none. Change an answer and its proof together. An answer is whole without the page round it, opens with "Yes." or
// "No." where the question can be answered so, and never tells a player how to play.
//
// The owner, 2026-12-21, of Gulp: "Is this synergistic with eat? Like if I have gulp 2 and there's 4 food can I eat to get
// all of it? Does waiting trigger gulp? These are the kinds of nits that players will care about".

import type { Question } from "../../../packages/wiki/src/registry.ts";

export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  // ---- food
  "t:the-fall": [
    { id: "who-eats-first", q: "Who eats first, my followers or the hunt?", a: "Your followers. They eat as your turn ends, and the hunt eats in its own turn, from what is left.", also: ["Does the hunter eat before me?", "Can I eat the food before the hunt does?"] },
    { id: "grown-leaves-more", q: "Does a follower that has grown leave more food when it sinks?", a: "No. It leaves food for the toughness printed on it, three at most, however big it was.", also: ["Does growth count for food?", "How much food does a big follower leave?"] },
    { id: "food-stays", q: "Does food stay from turn to turn?", a: "Yes. What nobody eats and nothing burns lies there until the fight ends.", also: ["Is the food gone at the end of the turn?"] },
    { id: "hunt-shares", q: "Several foes want to eat and there is not food for all. Who gets it?", a: "The hunter eats first, and then the kin from left to right." },
  ],
  "t:gulp": [
    { id: "gulp-and-eat", q: "Can a follower gulp and eat in the same turn?", a: "No. It gulps when it strikes and eats when it is told to eat, and it cannot do both in a turn.", also: ["Is Gulp synergistic with eat?", "If I have Gulp 2 and there are 4 food, can I eat all of it?", "Can a follower with Gulp 2 eat four food in one turn?", "Does Gulp add to eating?"] },
    { id: "gulp-waiting", q: "Does a follower with Gulp eat while it guards or waits?", a: "No. Its Gulp works only as it strikes. The Gizzard Stone makes it work for one that guards or eats too.", also: ["Does waiting trigger Gulp?", "Does guarding trigger Gulp?"] },
    { id: "gulp-before-damage", q: "Does what it gulps count for the same strike?", a: "Yes. It eats first, so it strikes with what it has just grown.", also: ["Does Gulp happen before damage?", "Is the bonus from Gulp in time for the strike?"] },
    { id: "gulp-order", q: "Several strikers gulp and there is not food for all. Who gets it?", a: "The one that joined first. Strikers gulp in the order they joined, after everything told to eat has eaten." },
  ],
  "t:eat": [
    { id: "eat-and-guard", q: "Can a follower eat and guard in the same round?", a: "No. Eating taps it, and a tapped follower cannot guard.", also: ["Can I eat and then block?"] },
    { id: "eat-empty", q: "What if there is no food when my follower goes to eat?", a: "You cannot put one to eat while the fall is empty. One whose turn comes when the food has run out eats nothing, and is tapped all the same.", also: ["Does eating nothing tap it?"] },
    { id: "eat-before-strikes", q: "Can a follower eat what my strikers leave when they sink?", a: "No, not in the same turn. Everything told to eat has eaten before the first strike lands." },
  ],
  "t:vent": [
    { id: "vent-few", q: "What if I Vent more than the food there is?", a: "What there is burns, and the hunter takes 3 for each.", also: ["What if I Vent 3 and there is only 1 food?", "Can I Vent more than the food there is?"] },
    { id: "vent-blocked", q: "Can the kin block a Vent?", a: "No. It is no strike, and the hunter takes it wherever its kin stand." },
    { id: "vent-empty", q: "Does a Vent with no food still set off what waits for a Vent?", a: "No. With no food it is no Vent at all.", also: ["Does venting zero count?"] },
    { id: "vent-or-eat", q: "Who gets the food first, a follower told to eat or a Vent as the turn ends?", a: "The follower. Everything told to eat has eaten before anything that happens as your turn ends.", also: ["Can Ventworm burn the food before my followers eat it?"] },
  ],
  "t:drop": [{ id: "dead-dropped", q: "Does the food my dead leave count as food I dropped?", a: "Yes. A card that counts the food you dropped this turn counts what your followers left when they sank.", also: ["Does sinking count as dropping?"] }],
  // ---- what happens to a follower
  "t:join": [
    { id: "join-back", q: "Does a follower that comes back do what it does as it joins again?", a: "Yes. Cast again, brought back or made to leave and join, it does it every time.", also: ["Does it trigger again when I replay it?"] },
    { id: "fry-joins", q: "Does a fry count as a follower that joined?", a: "Yes. A fry is a follower like any other, and each joins by itself.", also: ["Do tokens count as joining?"] },
    { id: "counts-itself", q: "When a card counts the followers that joined this turn, does it count itself?", a: "Yes. By the time it does what it does as it joins, it has joined." },
  ],
  "t:sink": [
    { id: "sink-mine-counts", q: "If I sink my own follower, does it count as sunk?", a: "Yes. It leaves its food, goes to your spent pile, and everything that waits for a sinking hears it." },
    { id: "bounce-sinks", q: "Does a follower that goes back to my hand sink?", a: "No. It leaves your floor, so it leaves no food, and nothing that waits for a sinking hears it.", also: ["Does going back to hand count as dying?"] },
  ],
  "t:grows": [
    { id: "growth-stays", q: "Is what a follower has grown gone at the end of the turn?", a: "No. It keeps it for as long as it stands on your floor.", also: ["Is growth permanent?", "How long does growth last?"] },
    { id: "growth-back", q: "Does a follower that comes back keep what it had grown?", a: "No, unless its card says so. It joins with the body printed on it.", also: ["Does it keep its size when I replay it?"] },
  ],
  "t:floor": [
    { id: "seventh", q: "What happens when a seventh follower joins?", a: "It joins and does what it does. Then a fry sinks to make room, or your smallest follower if there is no fry.", also: ["Can I play a follower on a full floor?", "What if my floor is full?"] },
    { id: "room-food", q: "Does a follower that sinks to make room leave food?", a: "Yes. It sank like any other, so it leaves food, and everything that waits for a sinking hears it." },
  ],
  // ---- strikes and guards
  "t:strike": [
    { id: "strike-and-guard", q: "Can a follower strike and guard in the same round?", a: "No. Striking taps it, unless a card says it can still guard.", also: ["Can my attackers block?"] },
    { id: "strike-kin", q: "Can I send a striker at a kin?", a: "No. Your strikers all go for the hunter. A kin is hit when it blocks a striker, when it strikes a guard, or by a card.", also: ["Can I attack the minions?", "Can I choose what my follower attacks?"] },
    { id: "strikes-now-again", q: "Can a follower that struck now still strike as the turn ends?", a: "Yes. A strike in the middle of your turn does not tap it, so it can strike or guard as the turn ends." },
    { id: "damage-stays", q: "Does damage stay on my followers?", a: "No. What they lived through is gone as your next turn starts.", also: ["Do my followers heal?", "Does damage wear off?"] },
  ],
  "t:block": [
    { id: "who-blocks", q: "Which of my strikers will a kin block?", a: "The biggest it sinks and outlives. If there is none, one it outlives, and if there is none, one it takes with it.", also: ["How do kin choose what to block?"] },
    { id: "kin-strike-block", q: "Can a kin that strikes this round still block?", a: "It can block in your turn and strike after it. Its strike then taps it, so in your next turn it cannot block.", also: ["When can a kin block?"] },
    { id: "block-twice", q: "Can a kin block more than once in a turn?", a: "No. A kin that blocked a strike made in the middle of your turn does not block again when the turn ends." },
  ],
  "t:guard": [
    { id: "many-guards", q: "Can several followers guard against one strike?", a: "Yes. The first takes what it can, and what is left goes to the next only if the strike has Through.", also: ["Can I double block?"] },
    { id: "guard-hits-hunter", q: "Does a guard hurt the hunter?", a: "No. It deals its power back to a kin, and the hunter takes nothing from a guard." },
    { id: "new-guards", q: "Can a follower guard on the turn it joins?", a: "Yes. A new follower cannot strike, eat, Act or rise, but it can guard.", also: ["Do followers have summoning sickness?"] },
  ],
  "t:through": [
    { id: "through-small-guard", q: "Does a small guard stop any of a strike with Through?", a: "Yes. It takes off what its toughness stands for and 1 more, and each further guard takes off a little more than the one before.", also: ["Is it worth guarding with a fry?"] },
    { id: "no-through", q: "How much of a strike without Through does one guard stop?", a: "All of it, whatever the guard's size." },
    { id: "through-sum", q: "How much of a strike with Through goes on past a guard?", a: "What the guard's toughness did not take, less 1. A guard with 1 toughness takes 2 off the strike.", also: ["How do I work out Through?"] },
  ],
  "t:shoal": [
    { id: "shoal-any", q: "Does Shoal count only other followers with Shoal?", a: "No. It counts every other follower of yours that strikes this turn, with Shoal or without.", also: ["Do non-Shoal strikers count for Shoal?"] },
    { id: "shoal-guards", q: "Does Shoal count followers that guard?", a: "No. Only those that strike this turn count, and only while a Shoal follower strikes itself." },
    { id: "shoal-both", q: "Do followers with Shoal make each other stronger?", a: "Yes. Each of them counts all the others that strike with it." },
    { id: "shoal-blocked", q: "Does a striker that a kin blocks still count for Shoal?", a: "Yes. Whatever strikes this turn counts, blocked or not." },
  ],
  "t:quick": [{ id: "quick-now", q: "Can a Quick follower strike on the turn I play it?", a: "Yes. It can strike, eat or Act at once.", also: ["Does Quick mean haste?"] }],
  "t:new": [{ id: "new-again", q: "Is a follower new again when I take it back and cast it once more?", a: "Yes. It joined this turn, so it can guard and nothing else, unless it is Quick." }],
  "t:rise": [
    { id: "rise-new", q: "Can a follower rise on the turn I cast it?", a: "No, unless it is Quick. It can guard, and rise from your next turn on." },
    { id: "rise-strike", q: "Can a follower rise and strike in the same turn?", a: "Only if it is Quick. Cast again it is new, so it can guard this turn and nothing else.", also: ["What do I give up when it rises?"] },
    { id: "rise-pay", q: "Do I pay for a follower again after it has risen?", a: "Yes, 1 less for each time it has risen this fight, down to nothing. When a cost of two colours loses one of them, any mana pays the rest.", also: ["Is a risen follower free to replay?", "How long does it stay cheaper?"] },
    { id: "rise-twice", q: "Can a follower rise again in the same turn?", a: "Not by its own Rise. Laying Dim Water lets any follower rise, even one that has.", also: ["Can I cast a free follower again and again?"] },
  ],
  "t:act": [
    { id: "act-and-strike", q: "Can a follower Act and strike in the same turn?", a: "No. Its Act taps it, and a tapped follower does not strike." },
    { id: "act-twice", q: "Can it Act more than once a turn?", a: "No. It Acts once, and is tapped by it." },
    { id: "act-new", q: "Can a follower Act on the turn it joins?", a: "No, unless it is Quick. A new follower Acts from your next turn on.", also: ["Can I use its ability right away?"] },
  ],
  "t:young": [
    { id: "young-joins", q: "Does a Young follower do what it does as it joins when I cast it small?", a: "No. It has no words yet. When it has eaten enough, it joins with its full body and does it then." },
    { id: "young-eats", q: "How does a Young one get its food?", a: "It eats when you tell it to eat, or when a card has it gulp. What it needs is used up, and what is over makes it grow.", also: ["How do I grow up a young follower?"] },
    { id: "young-counts", q: "Does a Young one join again once it has grown up?", a: "Yes. It joins when you cast it small, and again when it has eaten enough." },
    { id: "young-does", q: "What can a Young one do before it has grown up?", a: "What any 1/1 can. It strikes, guards and eats, and if it sinks it leaves 1 food." },
    { id: "young-back", q: "What if a Young one goes back to my hand?", a: "It is the whole card again, and you can cast it either way." },
  ],
  // ---- marks
  "t:stung": [
    { id: "sting-all", q: "How much does a Sting do in all?", a: "All its numbers down to 1 added up: Stung 3 is 3, then 2, then 1.", also: ["How does Sting count down?"] },
    { id: "sting-adds", q: "What if I sting a foe that is already Stung?", a: "The second adds to the first: Stung 1 and Sting 2 make Stung 3." },
    { id: "sting-damage", q: "Does a Sting add to the damage my follower took last round?", a: "No. That damage wears off first, and then it takes its Sting." },
    { id: "sting-wins", q: "Can a Sting win the fight?", a: "Yes. The hunter takes it as its own turn starts, before it does anything, and if that was its last health you have won." },
  ],
  "t:dazzled": [
    { id: "dazzle-block", q: "Can a Dazzled kin block?", a: "No. It neither blocks nor strikes nor eats this round." },
    { id: "dazzle-hunter", q: "Does Dazzling the hunter stop its strike?", a: "No. The strike still comes, halved.", also: ["What does Dazzle do to the hunter?"] },
    { id: "dazzle-odd", q: "How is an odd strike halved?", a: "It is rounded down, in your favour." },
  ],
  // ---- ink
  "t:ink": [
    { id: "ink-cost", q: "What does it cost to ink?", a: "The cards you give, and nothing else: no mana and no health.", also: ["Does ink cost health?", "How many cards does ink take?"] },
    { id: "ink-source", q: "Can I ink with a source?", a: "Yes. It does what the colour of its mana does.", also: ["Can I use a source as ink?"] },
    { id: "ink-gold", q: "What does a card of two colours do in the ink?", a: "What both of its colours do." },
    { id: "ink-block", q: "Is an ink in time to stop a kin from blocking?", a: "Yes. It happens at once, on your turn, and the kin choose whom to block only as the turn ends." },
    { id: "ink-trick", q: "Does a card given to the ink count as played?", a: "No. It does only what its colour does, and nothing that waits for a trick hears it.", also: ["Can I ink a trick and get its effect?"] },
    { id: "ink-again", q: "Can I ink more than once in a turn?", a: "No. You can ink once a turn, with as many cards as that ink takes." },
  ],
  "t:ghost": [{ id: "ghost-food", q: "Does a ghost leave food?", a: "No. It guards like a follower, but eats nothing and leaves nothing when it sinks." }],
  // ---- the hunt
  "t:eat-intent": [
    { id: "hunt-eat-when", q: "How does a foe decide to eat?", a: "Its moves come in a fixed order, and some of them are an Eat. It shows that Eat only if there is food in the fall as your turn starts.", also: ["When does the hunt eat?", "When will the enemy eat?", "How do I know when it will eat?"] },
    { id: "hunt-eat-emptied", q: "What if I empty the fall after a foe has shown an Eat?", a: "It eats nothing, and it does nothing in its place.", also: ["Can I stop a foe from eating?"] },
    { id: "hunt-eat-strike", q: "The hunter shows an Eat and a strike. Is that strike already bigger by what it eats?", a: "No. The number over a strike is the number that lands. What the hunter eats counts from the next round on.", also: ["When does the hunter get stronger from eating?"] },
    { id: "hunt-eat-dropped", q: "If I drop food after the foes have shown their moves, will they eat it?", a: "Only a foe that shows an Eat eats this round. The rest do what they showed.", also: ["Will dropping food make the enemy eat?"] },
  ],
  "t:strike-intent": [{ id: "strike-many", q: "The hunter shows two strikes. Does one guard stop both?", a: "No. Each strike comes by itself, and a guard stands before one of them.", also: ["Can one guard take two strikes?"] }],
  "t:beckon": [{ id: "beckon-guarded", q: "How do I keep a Beckon from taking my smallest follower?", a: "Have it strike or eat, for then it is tapped, or have a smaller follower stand on your floor, such as a fry. The strike pulls the smallest of those not tapped." }],
  "t:stages": [
    { id: "first-turn-safe", q: "Can anything hurt me on turn 1?", a: "No. The hunter circles: it Grows 1, and nothing strikes and nothing eats.", also: ["Does the hunter attack on the first turn?"] },
    { id: "frenzy-end", q: "Does the frenzy ever stop?", a: "No. From the turn on its plate the hunter strikes harder every turn until one of you is gone." },
    { id: "frenzy-when", q: "Do all hunters frenzy on the same turn?", a: "No. Each has a turn of its own for it, and its plate shows which.", also: ["When does the frenzy start?"] },
  ],
  "t:dark": [{ id: "dark-light", q: "How do I see a dark hunter's numbers?", a: "They show while a follower with Glow among its colours stands on your floor." }],
  // ---- cards
  "t:source": [
    { id: "source-at-once", q: "Does a source give mana on the turn I lay it?", a: "Yes, unless its card says it gives none that turn. The special ones mostly do.", also: ["Do lands come in tapped?"] },
    { id: "source-none", q: "Can I be left with no source?", a: "No, not while your deck has one. If your draw would leave you without a source, one comes in place of its last card.", also: ["Can I get mana screwed?"] },
  ],
  "t:mana-stones": [{ id: "stones-count", q: "Do mana stones count as sources?", a: "Yes. A card that counts your sources counts them. They are never laid, so a card that waits for you to lay one does not hear them." }],
  "t:mana": [{ id: "mana-kept", q: "Can I save mana for the next turn?", a: "No. What you did not spend is gone as your turn ends." }],
  "t:spent-pile": [{ id: "deck-empty", q: "What if my deck runs out?", a: "Your spent pile is shuffled and becomes your deck. What you played this turn stays spent until your next turn. An empty deck never loses you a fight.", also: ["Can I play the same trick twice in a turn?"] }],
  "t:hand-limit": [{ id: "hand-over", q: "What if I hold too many cards as my turn ends?", a: "The ones above the limit go to your spent pile, and you choose which." }],
  "t:held": [{ id: "held-two", q: "Do two of the same trick add up when both last for the rest of the fight?", a: "Yes. Each stays in an arm of its own and each works." }],
};
