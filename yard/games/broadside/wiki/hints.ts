// What the people who made this game tell a player beside its rules, in the form every game's wiki reads (packages/wiki/src/hints.ts). (The owner, 24 December 2026: "If it provides gameplay hints I think that's actually good.")
// A hint that is not true is worse than none (the lead, that day). So behind each line of `helps`, `ways` and `pairs` stands where it comes from, and what rests on nothing is not here:
//   rules: read out of play/grid/shadow. turn one: the table in duel.md of what a captain asks in turn one. plans: the count of 24 December in play/grid/shadow/COUNTS.md, every captain against decks of five plans. COUNTS, foes.md, duel.md: what was counted before. strangers: what people did who had never seen it.
// Whoever changes a captain, a card or a rule reads his line here again. No line holds a number: it stands in a table and would change there and not here (test/plan.test.ts).
// A foe's id: a captain's is that of his match, a small foe's is its kind.

import type { Hints } from "../../../packages/wiki/src/hints.ts";

/** The same body and the same mind, whatever he carries. */
const other = "Once his Bulkheads are closed save nothing up, for one turn costs him only so much: have something strike him every turn. Keep out of the way of his bow then, for his ram costs you the most."; // rules: Bulkheads. plans: his ram 2.3 of 5.9, and she is lost in 23 of 100

export const hints: Hints = {
  play: [
    "Each turn you send the ships that are already out, lay cards for the orders you have and press End turn, and then your orders and his happen together.",
    "Send the ships first: it costs nothing, and a ship without work is a turn given away.",
    "He gives his orders before you give yours, so read them, stop what would hurt, and hit where he will be.",
    "Point at one of his ships and each of yours that can get to it shows what it would do there and whether you lose it for that, so compare them before you send one.",
    "Hold a ship over an empty space before you let it go: its own sign shows what it stops from there, and signs with a rim show whom it can get to next turn.",
    "On his first third a ship goes to his bow and on his last to his stern: take it up and let it go there again, and it goes to the bay on that side.",
    "The hard part is her weight: a swing comes a turn after you order it, so you steer for where she should be in two turns.",
    "His armor eats what comes one at a time, so let several things reach the same side in the same turn.",
    "A run is three maps, and at the end of each waits a captain you have to beat.",
    "You begin with a plain deck and can add a card or a part at most stops, so take what works with what you already have.",
    "What she loses in one fight is still missing in the next, so look where you can be mended before you choose your way.",
  ],
  // plans, and what they are built on: play/grid/players/plans.mjs. Hard and easy: hull each costs that way beside the four others, in brackets.
  ways: [
    { name: "Many flights", cards: ["fighters", "drones", "bombers", "lead", "hitrun", "again", "wait"], relics: ["deck2", "patrol"], // rules: lead, again, stilled. pairs
      lines: [
        "Keep as many flights out as you can and send all of them to him, for Lead Flight hits harder with every other ship on him.",
        "Again lets everything that is out work twice, so keep it for a turn in which most of them are with him.",
        "Have them out when you lay Wait for It: that turn they strike whatever stands, and nothing strikes back.",
        "Ambush is hard for it, and Sealed and Twice Over are easy.", // plans: Ambush 4.3 (2.7), Sealed 1.8 (3.7), Twice Over 1.7 (4.3)
      ] },
    { name: "Strong ships", cards: ["corvette", "frigate", "destroyer", "tender"], relics: ["deck2", "escort"], // rules: stay out, mends. duel.md: a ship first is always right
      lines: [
        "Lay a Corvette, a Frigate or a Destroyer in each of the first turns, for they stay out the whole fight and get something done every turn.",
        "A Repair Ship close by makes them whole again when the turn ends.",
        "In and Out is hard for it, because his Bombers break any of them in one hit, and so are Long Fuse and The Other One.", // plans: In and Out 9.3 (2.0), Long Fuse 6.0 (2.4), The Other One 7.8 (5.5). rules: Bombers bring 4, no ship of hers has more
      ] },
    { name: "Many torpedoes", cards: ["torpedo", "slow", "spread", "hauler"], relics: ["magazine"], // rules. COUNTS 23 Dec 11:08: they hit from near. pairs
      lines: [
        "Get near him first, and then send several so that they reach him in the same turn, out of the bays and out of the bow.",
        "With a Magazine each of them hits harder and turns once more to meet him.",
        "A torpedo that would go past him is not lost: a Hauler takes it along and sets it down close to his side.", // rules. COUNTS 24 Dec: Hauler
        "The Salvo and Closing In are hard for it, and Close Escort and In and Out are easy.", // plans: The Salvo 6.0 (3.5), Closing In 6.2 (4.9), Close Escort 1.6 (2.9), In and Out 0.7 (4.2)
      ] },
    { name: "Guns and ships", cards: ["gun", "loose", "close", "burglar", "corvette", "torpedo"], relics: ["gundeck", "telegraph"], // plans: of what it takes from him 15 of 100 come from guns, 35 from torpedoes, 23 from Corvettes. duel.md: a third of the guns laid go off. COUNTS 23 Dec 14:01: the guns' parts
      lines: [
        "Loaded guns hit whoever comes past, and a captain keeps away from the side they are on.",
        "Loose Cannon takes such a gun out to him, and with a Gun Deck it goes off there by itself.", // rules. COUNTS 24 Dec: the deck of guns with it
        "Send a Burglar to the bay whose gun would hit you: it is gone before it fires, and next turn it is yours to lay.", // rules: steals
        "Let Corvettes and torpedoes do most of the damage, for guns alone do not beat him.",
        "Sealed, Spearhead and One Pass are hard for it, and Dead Stop is easy.", // plans: Sealed 4.9 (2.9), Spearhead 5.3 (2.6), One Pass 5.8 (3.7), Dead Stop 1.9, where its act costs it 4.7
      ] },
    { name: "The ram", cards: ["ahead", "grapple", "call"], relics: ["ram", "telegraph", "bowTugs"], // rules: ram. pairs. plans: she rams him in one match of five
      lines: [
        "Hold him with a Grapple, turn her bow to him and go into him with Full Burn, and with the Ram it costs her nothing.",
        "He swings toward the side you lie on more often than not, so name that one with Called It. A swing that a Grapple holds back you can see, and then you are sure.", // COUNTS 24 Dec 20:30: 65 of 100, 77 when she lies beside him. rules: calls, gripped
        "She gets to it in few fights, so carry Corvettes and torpedoes for the others.",
        "Closing In and Twice Over are hard for it, and Spearhead and The Salvo are easy.", // plans: Closing In 6.4 (4.8), Twice Over 5.1 (3.4), Spearhead 1.6 (3.5), The Salvo 2.0 (4.5)
      ] },
  ],
  mistakes: [
    "You lay new cards and forget the ships that are out. Look at each of them every turn before you look at your hand.", // COUNTS 23 Dec 09:19: whoever forgets them passes act 1 once in 24 runs, the same player who sends them on 19 times
    "You hit two foes a little, and both are whole again next turn. Send everything at one of them until it breaks, and then go on to the next.", // rules: size. strangers
    "You order a swing when you already need it. Order it a turn before, while he is still on his way.", // rules
    "You lay guns in the first turn, and nobody comes past them. Lay ships first, and guns on the side where you see him coming.", // duel.md: of 100 guns laid 35 go off, he keeps away from her side; on turn one a ship first is always right
    "You send torpedoes from far away, and he has moved on when they get there. Each turns toward him only once, so wait until he is near.", // duel.md, 24 Dec: from within six spaces 67 to 83 of 100 hit him, from further off 15 to 36 and fewer
    "You leave one small ship of his at your stern because it looks harmless. She has no armor there, so drive it off before you do anything else.", // rules. strangers: two of four lost most of their hull that way
    "You leave a flight out until its fuel is gone, and it is lost. Bring it aboard the turn before, and one order sends it out again with a full tank.", // rules. strangers
    "You refuse cards in the first act to keep the deck small. Take one every time there, because with so few cards each one more helps.", // COUNTS 23 Dec 07:35: with twelve cards four more save over two hull a match, from seventeen on none does anything
    "You save steel for later, and it does nothing in a fight. Buy a part early, and it works in every fight after that.", // rules. sailor.mjs
    "You show him your bow for the whole match, until its armor is gone. Turn a long side to him in between, for the armor there does not wear.", // rules: strips. COUNTS 23 Dec 07:23
  ],
  // Counted, and nothing else is here: duel.md, "Two things together", 23 December, in brackets the hull each saves a match and how far that may be off. Both were refitted there.
  pairs: {
    magazine: { cards: ["destroyer", "slow", "spread"], line: "It counts for each torpedo by itself. A Spread is several of them, and a Destroyer sends one after the other all fight long." }, // 2.6, 2.2, 1.8 (1.0)
    ram: { cards: ["ahead", "grapple"], line: "Full Burn brings her bow to him before he can turn away, and a Grapple keeps him where he is until it is there." }, // 1.9, 1.5 (1.0)
    again: { cards: ["drones"], line: "Everything that is out works twice, and Drones are more than one flight for a single card." }, // 1.8 (0.7)
    deck2: { cards: ["corvette", "drones"], line: "Both stay out for the whole fight and never need a way home, so the places it gives are never empty." }, // 1.7, 1.4 (0.8)
    lead: { cards: ["drones"], line: "It hits harder for every other ship on the same foe, and Drones are more than one flight for a single card." }, // 1.6 (0.9)
  },
  helps: {
    // ---- the small foes
    flight: "Send Fighters at once: they take it out the same turn, and until then it picks off your small ships.", // rules: clears, prey
    torpedoBoat: "Send a Corvette or two flights after it, and keep something in the lane of its torpedo until they are there.", // rules: its size. foes.md
    gunboat: "It comes up on the side with fewer loaded guns, so let your ships wait there and strike it with all of them when it arrives.", // rules: its mind in foes.mjs, its size
    monitor: "Order a swing in the turn in which its line appears, for a turn later is too late.", // rules: told three ends ahead, and she lies elsewhere only if she has swung before the last. foes.md: whoever never swings pays over ten hull
    minelayer: "It stays right ahead of her, so send a Corvette and a flight at it together, and swing if a mine already lies in her way.", // rules: its place, its size, inWay
    screen: "Send your ships round it to whoever it covers: it stops shots and torpedoes, and no ships.", // rules: it only lies in the line
    boarder: "Send a Corvette to each as it comes to a bay. With a Deck Guard they can do nothing at all.", // rules: its size, and aim() with `rail`
    breaker: "Swing away before it reaches her: she cannot crush it, and to break it nearly all you have must strike it in one turn.", // rules: tough, its size. foes.md: whoever never swings pays about five hull, who swings none
    chaser: "Nothing of hers shoots backward, so send a Corvette and a flight back to it in the same turn.", // rules: its size. foes.md: whoever keeps all ships beside her pays three hull, who does not none
    // ---- the captains of act 1
    "match.headlong": "Swing toward him in the turn in which he has ordered his own swing, for whoever swings away then is rammed all the same.", // turn one: in turn three 2.3 toward, 4.8 away, 4.6 straight on
    "match.fuse": "Break both his Drones in the first two turns, and your flights are free for his torpedoes.", // COUNTS 24 Dec 13:45: both gone by then, he costs 0.2 from there on, none gone 2.3; torpedoes 0.7 of 1.7, the Drones 0.5
    "match.fullside": "He turns in beside you on the side he comes from, so lay your small ships and flights on that side in the first two turns, three of them or more.", // COUNTS 24 Dec 17:50: three or more on that side by then, he costs 0.7, one 2.4
    "match.interceptor": "Corvettes and torpedoes do the most to him, and his flights strike at your stern, so keep a ship there.", // plans: Corvettes 2.2, torpedoes 1.8, guns 1.0; at her stern 1.4 of 2.5
    "match.heldfire": "He goes slowly across your way, so torpedoes find his long side: send them while he crosses.", // rules: he wishes to be slow. plans: torpedoes 4.9 of his 6, most of it at his sides
    "match.sealed": "Bow meets bow in about the third turn, and most of it is decided there, so have your ships out and a torpedo ready by then.", // plans: in 32 of 60 matches the third turn is her worst, and in it he loses 2.6 of his 6
    "match.ambush": "He comes out bow first to ram, and close by, so keep your torpedoes until he does.", // plans: his ram 1.4 of 3.0; torpedoes take 3.5 of his 5
    "match.carrier": "Swing toward him in the first turn, for his Shield Ships cannot keep up with a bow, and keep Fighters at your stern, where his flights strike.", // turn one: 6.3 toward, 8.1 and 8.3. rules: Fighters take out a flight. plans: at her stern 2.6 of 3.1; an early swing toward him 1.2, none 3.7
    "match.coldstart": "Turn your bow to him and send torpedoes from the first turn, for he cannot get out of the way until all of him is awake, and a ram goes past the armor he sleeps in.", // rules: ends/coldstart.mjs. duel.md: torpedoes 1.0 of her hull, the ram 2.9, escorts 3.1, fighters 5.5, guns 5.7
    "match.rake": "Let torpedoes reach one side of him in the same turn, until an arm is gone, and keep your small ships at his bow or behind his arms, for under one a ship strikes once and is lost. Your own ship loses hull there.", // rules: ends/rake.mjs. Finished decks of one plan, eight matches each: torpedoes 0.0 of her hull, guns 3.1, the ram 3.5, escorts 3.6, flights 4.8
    // ---- of act 2
    "match.belt": "Swing toward him in the first turn, because holding your course costs the most, and torpedoes hit his long side as he crosses.", // turn one: 1.1 toward, 4.3 straight on. plans: 2.5 and 4.2; torpedoes 8.3 of his 13, most of it at one side
    "match.escort": "He lies beside you from the start, so torpedoes out of the bays on that side reach him early.", // rules: where he begins. plans: torpedoes 6.2 of his 14, and he loses the most in turns three and four
    "match.range": "Swing toward him in the first turn, for from far off only his guns reach, and send flights to his stern.", // rules: a Long Gun+ reaches twice as far as a Gun. turn one: 1.6 toward, 3.6 and 4.3. plans: 1.2 and 1.9; flights 4.7 of his 12, and 6.8 at his stern
    "match.boarder": "Hold your course in the first turn. With a Deck Guard nobody can hold a bay of yours shut.", // turn one: 2.6 straight on, 4.7 and 5.6. rules: `rail`
    "match.inout": "Keep Fighters at your stern, where his Bombers strike, and let Corvettes go for him, for they do the most to him.", // rules: Fighters take out a flight. plans: at her stern 2.3 of 3.4; Corvettes 4.7 of his 7 and more
    "match.spearhead": "Most of what he costs you is one ram in about the fourth turn, so be out of the way of his bow by then.", // plans: his ram 1.9 of 3.1, and the fourth turn is her worst in 19 matches of 35
    "match.salvo": "Keep Fighters at home for the turn in which he sends everything, for each of them takes out one torpedo.", // rules: Fighters. plans: his torpedoes 3.0 of 4.0
    "match.halves": "Bring him to half in small steps, for whatever a blow has beyond that is lost, and keep something on each side of you for when he has broken. A turn takes only so much of one half, so strike both. Leave the marked spaces before his back runs, or turn your bow to it.", // rules: ends/halves.mjs. Finished decks of one plan, ten matches each: torpedoes 3.2 of her hull, flights 3.7, a side of guns 4.9, escorts 5.8, the ram 10.9
    "match.onecable": "Keep your small ships out of the line between the two of you, for the cable cuts them. When you swing and he does not, he is dragged around with you, so turn his long side to your torpedoes. From turn six on the cable draws you together, and no other one thing of his costs you as much as his ram, so be out of the way of his bow by then.", // rules: ends/onecable.mjs. Forty real decks: ram 1.1 of 3.6, his Slow Torpedoes 0.8, his Guns 0.7
    // ---- of act 3
    "match.twice": "Flights of your own do best against him, and most of what he sends comes to your stern, so leave some of them there.", // plans: many flights 1.7, the four other ways 4.3; at her stern 2.3 of 4.0
    "match.deadstop": "Swing away from him in the first turn and go round behind him, not past his guns.", // turn one: 1.4 away, 3.4 and 4.3
    "match.blindside": "Send your first ships to your stern, because nearly everything he does in the first turns he does there.", // plans: at her stern 3.0 of 3.7, and her worst turns are the second to the fourth
    "match.onepass": "Hold your course: he is beside you in about the third turn, so have ships on that side and torpedoes in hand by then.", // plans: no early swing 3.8, any 5.0; in turn three he loses 4.8 and it is her worst as well
    "match.closing": "Swing away from him in the first turn, before his mines lie there, and break his Frigates first, because they do most of the damage.", // turn one: 2.3 away, 4.7 straight on. plans: 2.6 and 5.1; Frigates 2.4 of 5.2
    "match.other": other,
    "match.otherLost": other,
    "match.fall": "Have torpedoes strike him every turn, for he cannot get out of their way and his Bulkheads let only so much through at once. Break his Frigates, and call no flight back from him, for on the way back it gets half as far.", // rules: ends/fall.mjs, `climbs`. forty real decks: torpedoes 16.7 of his 24, his Frigates 1.9 of 6.2. Finished decks of one plan: torpedoes 8.5, escorts 8.8, guns 9.5, flights 10.0, the ram 10.5
    "match.shuts": "Send flights, for they fly over his ice, and keep your torpedoes until her bow has opened a way to him. Do not lie before his bow from turn five on, for then he has his Ram.", // rules: a flight goes over rubble, a torpedo ends in it; captains.mjs, `later`. finished decks of one plan, 36 matches each: flights 5.4, torpedoes 6.6, guns 7.8, the ram 8.7, strong ships 9.3
  },
};
