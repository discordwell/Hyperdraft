# Mothlight, what comes next

The plan of the round that began on 2026-12-22. It sets the direction and the seams between the parts; the numbers are first drafts for whoever builds a part to tune.

**The aim.** A run you want to start again the moment the last one ends. It is there when: under a third of ordinary fights end on turn 1; switching the flame off changes how many runs are won; two runs in a row feel different; it plays on a phone.

**The one idea.** Light held back. You keep one energy and the wick lights; you win with one left and the lantern stays lit; a lit lantern shows you more of the road; let it go out and its lights heal you; from the second act on the dark feeds the foes; the three beacons are dark until you light them. Every part should pull on this thread before it invents another.

**What stays.** The 3D sea and its creatures. Numbers on cards that change as you play. The one short rule at the start, with its reminder by the button. Undo. Act 1's difficulty.

## Rules for every part

- Every card is a piece of a combo in waiting, with a job no other card has. Commons enable. There are cards that change how you play at every rarity. No near-copies. Most pairings are left for the player to find: a card never names its partner.
- An upgrade changes what a card scales with, not only a flat number.
- Power is paid for by giving something up. Trades are of unlike things. No caps put there only for safety; stop only a true endless loop.
- Nothing that is kept past a fight gets better by staying in a fight that is won. No card or Power heals, pays or grows for the run. What a win gives (a light, health from the lights that go out, a relic's 3 health) is worth the same on every turn (2026-12-24).
- A preview is exactly what will happen. No hit on turn 1 that nothing can be done about. No foe that punishes a long fight for being long.
- Words: say only the result, in words a person would say, as few as will do. No "encounter", no "if it is turn 1", no rule numbers. Explanations come when asked for (point at the word).
- Story: who you are and what you want, in a line. No new cutscenes.
- Dark blue, moonlight and one warm light. Not orange on black.
- The page is composed for 1728 by 934 by mouse, and for a phone held sideways.

## The road

An act is a sea chart: `MapRules` (`packages/core/src/content.ts`; worked example `games/beast/content/map.ts`), nine rows and then the beacon, two to four stops a row. Every stop's kind and every way on is seen from the act's start. The forks are shared out (`shared`): a stop with one way on is the exception, and seldom two in a row.

| Stop | What it is |
| --- | --- |
| Fight | An ordinary fight. Its pay is a range. |
| Hard fight | An elite: a choice of two relics, more buttons. Two or three an act, each reachable by more than one way. |
| Cove | Rest or upgrade a card; before that, a warm bed for buttons. |
| Shop | Five cards, three relics, one card removed for a price that shows once you ask. It buys the light in your lantern, one at a time, 3 buttons each, and says what your next fight then starts with: with six lights and few buttons there is a choice there still. |
| Wreck | No fight: a relic of two, or buttons. Rare. What it shows is what it holds, whatever you meet on the way; in Act 1 nothing rare. |
| Dark water | A question mark. **With the lantern lit, the chart shows what it is.** Behind it: a small choice, or an ambush that pays better. |
| The beacon | The boss. |

- The dark choices trade unlike things and touch the game's own pieces: the lantern's streak for buttons, health for upgrades, Soot in the deck for a relic, a card burned for good for a stronger one. Nine or more, each in two short lines and two or three answers. Each answer says exactly what it does.
- Passing on a card pays nothing. A card that is only fair has to cost something to add, or passing is not a choice.
- The chart is dark. A stop you have passed is a lamp left burning behind you. When the boss falls its beacon lights and sweeps the chart. In a fight the lighthouse behind you is dark until its boss is beaten; beacons already lit are seen far off in the next acts.
- The ending: the three beacons answer each other, the ferry comes in, her light meets yours. Then the run on one page: the way you came, the deck, the longest the lantern stayed lit. **Again** starts the next run at once on the same setting. A lost run gets the same page, with who put the light out, and the same button.
- A win on Hard opens the deals (`games/mothlight/deals/`): six gifts with a catch, three laid out at a time and one to a run, on the ending and on the page of a new run. Each turns one rule over for the whole run: the hand stays, every card happens twice, every win is a light, what you play burns, a fallen foe's Flame is yours. The Long Night alone is only numbers (3 relics more, foes with half as much health again): two of three test players who had won on Hard asked for a harder game (2026-12-23).

## The cards

About 85 in reward, in six plans that share pieces: the wick (energy held back), the harbour wall (Block as a weapon), the ash (cards burned), the brine (Bleeding and marks), the tide (what comes next turn), the wings (many plays). Today half of them are a number and a keyword. Each plan needs: commons that start it, a card that changes how it is played at common, uncommon and rare, a payoff, and two bridges to other plans.

The wick and the lantern want many cards and relics that touch them: some that read whether the lantern is lit, some that spend it, some that make another number count as one, some that protect the streak at a price.

**A middling card has to cost something.** It does when it takes the place of a better one in the hand. A deck that draws itself whole every turn pays nothing for it, so drawing and energy are bought with something: a card burned, a turn's wait, the streak, health. A thin deck and a thick one are both ways to win, and each feels its size.

Relics: 27 in the branch `yard-moth-pool` to take from (leave its cards). Five starting lanterns, three offered a run, each asking for a different deck. Relics change what is worth playing; none is only "+N at the start". Each is good by itself in most decks: what it does with one kind of card comes on top of that. A pair that breaks the game stays as strong as it is and is met far apart: the first act gives one rare card or relic to a run. It also offers no second half of a pair named in `HALVES` (`content/deck-kinds.ts`): before that, somebody who looked for one could hold both halves by the sixth card page in about one run of three.

`yard/tools/pool/check_pool.py` reads the pool and says where it is flat.

## The foes

A finished deck plays fifteen cards in a turn. A foe asks something of that deck: which card first, how many, in what order, whom to finish. Eight ordinary foes and three hard ones an act, so two runs do not meet the same six. Each move is shown before it lands, and each question has an answer in every plan. No two foes of an act's ordinary fights share a rule: of the small ones that come in numbers, a Sprat is braver in company, a Chorister sings back half of the hardest hit it took.

The bosses of Acts 2 and 3 have to stand up to a finished deck: one that wins turn-1 fights should need three turns or more, and be hurt on the way. They do it by changing (what fell comes back as something else; a part that must go first), not with a wall of health alone and never with a limit on what you may do. Act 1's bosses stay as hard as they are. The Buoy King gets up once with 60 health if he falls while you hold exactly 1 energy, so his light is paid for. The Harbour Master hits once with each arm that is up, and each hit on him sends one under, so he asks for many hits or for Block. Grey Whiskers takes half while you hold less than 2 energy, so it asks what you strike with first and what you leave for last. The Two Choirs, the third keeper of Act 2, ask in what order and at whom: each of two singers takes half from a card if the last card that hit anyone hit it, so your blows go from one to the other, and whom you fell first leaves you the other, angrier. When both have fallen the Abbot takes half from an attack played right after an attack, so something else goes between. The Whale of Act 3 swallows the next two cards of your draw pile every turn, hits harder for each it holds, and gives them all back each time it has lost 80 health: do you hurry to that point with what you have, or guard until your good cards are in there with the rest? When it falls it swallows Pip, and the fight goes on inside, where its Heart takes half while a Rib stands and strikes once more for each Rib that is down: do you break the Ribs, or go through them?

## The look and the sound

- Light and dark carry the state of the game: Pip's light grows with Flame, the wick lights at one energy, the lit streak warms the water, a boss in Act 3 takes the light away.
- Every card strikes in its own way; at least every plan has its own family of blows, and each rare its own.
- Every page stands on the shore, not in a box on an empty screen. Every card and every relic has a picture of its own.
- The sea is heard in every scene, music under the boss, a sound for the wick catching that you come to want.
- A phone held sideways: `client/phone/`, as beast and delve have.
- The game's wiki (`games/mothlight/wiki/terms.ts`): each word in plain words, linked.
- Right click on an offered card shows its upgrade.
