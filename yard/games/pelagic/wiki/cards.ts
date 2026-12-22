// What a card's page says beside its words: what it is good with and why, and what is true of its animal in the sea.
//
// Each line is told by the lines of the cards it names, and test/wiki-cards.test.ts plays it: change one and its proof
// together. The animals' facts stand on the cards themselves (content/pool/*.ts `fact`). A card that is not in the game yet
// has no page, and no line here may name it. The plain sources have nothing to say.

import type { Question } from "../../../packages/wiki/src/registry.ts";
import type { Cards } from "../content/pool/form.ts";
import { idOf } from "../mechanics/fall/data.ts";

/** What each card is good with, by its key. */
export const GOOD_WITH: Readonly<Record<string, string>> = {
  // ---- the starter
  grouper: "Tricks that cost little. Nip, Scraps and Little Fry in one turn make his strike 5.",
  goatfish: "Cards that make him join again, for he looks again each time. Undertow does it, and so do Argonaut and Jet Away.",
  rockfish: "A strike to stand before. Whatever hits it takes 1, the hunter too, and a Rockfish that has eaten lives to do it again.",
  wreckfish: "Scraps and Settle, which feed it when you cast it small. Cast whole beside Pyrosome, it drops its food twice.",
  nip: "Bosun, who hits harder for it, and kin with 2 toughness. A kin that it sinks leaves 1 more food.",
  scraps: "Something hungry, such as Sea Cucumber or a Wreckfish cast small. Beside Ventworm its 2 food are 6 damage.",
  // ---- Glow
  krill: "Whatever joins before it in the turn. After Spawning Run or Reef Edge it brings a fry, and each of them that strikes with it makes its Shoal bigger.",
  lanternfish: "Cards that count what joins, such as False Bottom and Comb Jelly. It can go home and join again every turn, 1 bigger each time.",
  "little-fry": "Krill, Comb Jelly and Spawning Run, which all want something to have joined first. It is a trick too, so Bosun hits harder for it.",
  moray: "A big follower that stands on your floor already, for it strikes as Moray joins and again as the turn ends. Sea Cucumber gulps before each of the two.",
  bristlemouth: "Other Bristlemouths. Three of them are 3/3 each, and with Shoal they strike together for 15.",
  "bomber-worm": "Cards that send it home to join again, such as Undertow, Jet Away and Dim Water. Each time it joins, another foe is Dazzled.",
  "spawning-run": "Followers that joined before it in the turn. After Krill and the fry of Reef Edge it costs nothing.",
  "lantern-shark": "Fry. With two of them striking beside it a third joins the strike, and its Shoal counts every one.",
  "herring-ball": "Cards that want a fry to sink, such as Sea Spider and Humboldt Squid. The ball brings two, and grows 1 for each that goes.",
  pyrosome: "Followers with something to do as they join, such as Wreckfish, Comb Jelly and Kitefin Shark. The first of them each turn does it twice.",
  "cleaner-shrimp": "Your biggest striker, which then strikes twice. Sea Cucumber gulps before each strike, so the second is the bigger one.",
  "comb-jelly": "Little Fry, Krill and Spawning Run. Once two others have joined, it gives more mana than it cost.",
  "spawn-and-die": "A follower that has grown. A Sea Cucumber with 6 power becomes six fry, and False Bottom hits for each of them.",
  "follow-the-light": "A turn in which much has joined. Kitefin Shark hits again, Wreckfish drops its food again and Krill brings another fry.",
  hatchetfish: "Nip, Scraps and any other trick that costs little, for then no kin can stand in its way. Each follower that strikes with it makes its Shoal bigger.",
  "light-up": "Several followers, and tricks played before it. After Nip and Scraps each follower strikes for 3 more.",
  "flashlight-fish": "Little Fry, which is a trick and brings a fry of its own, so two join. False Bottom hits for both of them.",
  "orange-roughy": "A full floor, which Herring Ball and Spawning Run make cheaply. With five fry beside it, each fry strikes for 6.",
  barreleye: "Many strikers, such as the fry of Spawning Run, and one that strikes often. Frilled Shark draws a card all by itself.",
  "strawberry-squid": "Cards that draw or make it stronger. After Little Fry and Light Up it strikes three times for 3.",
  "bait-ball": "Big followers, for each of them strikes and then stands before the hunt in the same round. A grown Sea Cucumber or a Wreckfish does both and lives.",
  // ---- Drift
  "sea-cucumber": "Food, and ways to leave your floor. Undertow takes it home as big as it is, and after Cannonball it comes back just as big with Old Bones.",
  "giant-larvacean": "Undertow, which makes it drop its 3 food and lets it join again, and Sinking, which leaves the food of its body too. Ventworm burns all of it.",
  grenadier: "Cards that sink several at once or one every turn, such as Down They Go and Sea Spider. A fry makes it grow as much as a giant does.",
  "swimming-cucumber": "Cards that want a follower to sink, such as Sea Spider, Barrel Shrimp and Cannonball. It goes on top of your deck, so you draw it again next turn.",
  "feather-star": "Bone Worm and The Bones Rise. The two cards it does not take lie in your spent pile, where the worm eats one and a big follower can join from.",
  undertow: "Followers with something to do as they join. Kitefin Shark hits, goes home and hits again, all for 5 mana.",
  settle: "Something that sank the same turn, for then it draws a card. Its 3 food feed Sea Cucumber, or are 9 damage beside Ventworm.",
  sinking: "A follower with much power, or one you get back. A grown Sea Cucumber is worth many cards, and Immortal Jelly joins again at once.",
  "old-bones": "A turn with losses, which make it cheaper. After Down They Go has sunk two, it takes one of them back for nothing.",
  "splitting-star": "Food before it splits. A star of 5/5 becomes two of 3/3, and each of those can split again on a later turn.",
  "sea-lily": "Several followers joining in one turn. The two fry of Spawning Run are worth 3 food, and a single Salp fills your floor.",
  "bone-worm": "Dear cards in your spent pile. A Wreckfish makes it grow 4, and Feather Star and Feel Around put cards there.",
  coelacanth: "Anything that sinks your own. Down They Go on four fry brings it at once, even from your deck.",
  "flapjack-octopus": "A hand with two sources. Reef Edge laid as the second brings a fry the same turn, and Squat Lobster has more to sink.",
  "handsaw-fish": "Kin that strike, for as a guard it sinks most of them. Each comes to your hand as a card for no mana, and counts for False Bottom and Comb Jelly as it joins.",
  "brittle-star": "Followers that want its food. Tripod Fish gulps 1 as it drops, and Sea Cucumber gulps the rest when it next strikes.",
  "tripod-fish": "Food that drops more than once in a turn. With Sea Lily on your floor, Spawning Run feeds it twice, and it can still strike.",
  "stir-the-silt": "A turn of cheap cards, with this as the last of them. After Nip, Scraps and Little Fry it drops 4 food, and Ventworm burns them as the turn ends.",
  "marine-snow": "An early turn, for it drops more each time. Four turns later it has dropped 10 food, and Hot Plume makes 30 damage of them.",
  "pelican-eel": "Sea Cucumber, which grows 4 each time it strikes over 2 food. With Gobble a Krill eats seven food and grows 14.",
  "whiptail-gulper": "Tripod Fish, which eats each time food drops. After Scraps and Stir the Silt the gulper has 4 power, and it gulps once more as it strikes.",
  "basket-star": "Tripod Fish and Glass Shrimp, which have a follower eat in the middle of your turn. The card then comes while you still have mana for it.",
  gobble: "A heap of food, and Frilled Shark to eat it. With seven food in it the shark strikes three times for 8.",
  "cough-it-up": "Sea Cucumber, which is soon big again. When it has grown 5 it gives back 10 food, and Hot Plume or Ventworm makes 30 damage of them.",
  "frilled-shark": "Whatever makes it bigger, for all three strikes have it. When Glass Shrimp feeds it 2 it strikes for 9 in all, and Nip and Light Up do as much.",
  // ---- Heat
  "vent-shrimp": "Boil Up, Ventworm and whatever else Vents, for it joins again each time, free. So it costs little to give to Cannonball or Sea Spider.",
  eelpout: "Cards that sink it on your turn, such as Sea Spider, Cannonball and Sinking. The 2 food it leaves are what it burns.",
  "kitefin-shark": "A fight with many losses. Vent Shrimp and Swimming Cucumber sink again and again, and Undertow lets the shark count them twice.",
  "boil-up": "Vent Shrimp, which joins again with the first burn. It brings its own food, so it works over an empty fall.",
  ventworm: "Scraps, Settle, Wreckfish and Giant Larvacean. The food they drop burns as the turn ends, and 2 or more of it hatch a pup from Vent Skate.",
  "vent-skate": "Burns of 2 or more at once, which Ventworm and Eelpout make. Boil Up and Down They Go burn one at a time, so they bring no pup.",
  cannonball: "Your biggest follower, for no kin can stand in its way. A Sea Cucumber thrown like this can be taken back as big as it was.",
  "squat-lobster": "Moray, which has it strike the turn it joins. With three sources sunk it is 11/11.",
  "humboldt-squid": "Fry for it to sink, from Herring Ball, Barrel Shrimp or Reef Edge. King Crab hits for each of them as well.",
  "giant-tube-worm": "Boil Up and Spout, which make it 4/7 in one turn. It guards well, and Cannonball throws it with all the power it has.",
  "yeti-crab": "Spout and Boil Up, played before it Acts. It then gives 2 mana, which is all that Boil Up cost.",
  "trench-amphipod": "Turns in which you lay several sources. Nodule Field and one more make its power 4, and Carry Stones can make it 8.",
  spout: "Scraps, whose 2 food are just what it burns, so it draws a card. Opah strikes once more for it.",
  jet: "Hot Seep, Boil Up or Spout before it, for then it comes back and you can play it again. Snapping Shrimp hits harder each time.",
  punch: "A follower that gulps, such as Sea Cucumber. It gulps for this strike, and again for the one as your turn ends.",
  opah: "Hot Seep and Boil Up, which burn for little mana or none. After Boil Up it strikes three times, and each strike has all that it has grown.",
  "hot-plume": "Marine Snow and Cough It Up, which make the heap it burns. Twelve food are 36 damage, and each kin takes 4 as well.",
  "scald-them": "Hunts with many small kin. Each that sinks leaves the food for its Vent, and Opah strikes once more for each.",
  "snapping-shrimp": "Tricks that cost little, all in one turn. Beside it Nip, Scraps, Little Fry and Change Colour are 10 more damage.",
  // ---- two colours
  "glass-shrimp": "Food in the fall and one big follower. It can go home each turn, and every time you cast it Sea Cucumber gulps 2 more.",
  "snipe-eel": "Growth. When it goes home or sinks, a fry stays with all it had grown, and the eel can join again and grow anew.",
  "sea-spider": "Followers that are worth something as they sink, such as Eelpout, Giant Larvacean and Swimming Cucumber. It can sink one every turn.",
  "hot-light": "Many followers joining, and food to burn. Beside Sea Lily, Spawning Run gives both.",
  nautilus: "Ways home. It can rise each turn by itself, and Undertow lets it join twice in one. Each time it draws one card more.",
  "false-bottom": "Cards that bring several followers, such as Spawning Run, Salp, and Spawn and Die. Each fry is 1 damage as it joins.",
  "octopus-squid": "Kin that strike. As a guard it hits back at one each turn and goes home unhurt, and it can join again for False Bottom to count.",
  salp: "Food. With 5 in the fall one Salp fills your floor, and each that joins counts for False Bottom and Comb Jelly.",
  argonaut: "Cheaper followers with something to do as they join, such as Whisk, Comb Jelly and Bomber Worm. A grown Sea Cucumber keeps its size.",
  "king-crab": "Every loss of yours. A fry is 2 damage, and a follower thrown with Cannonball hits for its power twice.",
  "sea-pigs": "A follower that has grown and then sinks. It leaves food for all of its toughness, and Ventworm burns it the same turn.",
  "barrel-shrimp": "Something cheap to sink as it joins, such as Swimming Cucumber or a fry. The fry it brings each turn feed Humboldt Squid and Sea Spider.",
  "down-they-go": "Fry and Vent Shrimp. Each one sunk is a card and 3 damage, for it leaves the food that its Vent burns.",
  "carve-the-marrow": "Kitefin Shark, which hits twice as it goes, and Wreckfish, which drops its food twice and leaves 3 more.",
  "immortal-jelly": "Sea Spider, which can sink it every turn and grows by it. King Crab and Grenadier count each loss.",
  "the-bones-rise": "A dear follower that lies in your spent pile. Feel Around can put Coelacanth there, and this has it join for 4 mana.",
  "scale-worm": "Spout, played twice. The worm puts back the 2 food that the first one burned, so each of them does 6 damage and draws a card.",
  // ---- no colour
  "feel-around": "The Bones Rise and Bone Worm, which use what it puts in the spent pile. It is a trick as well, so Bosun hits harder for it.",
  "jet-away": "Followers with something to do as they join, such as Wreckfish and Kitefin Shark, for you can cast them again. The strike that misses needs no guard.",
  "bloody-belly": "A dear trick, such as The Bones Rise or Follow the Light, and a way to make it leave, such as Undertow or Sea Spider. The trick then costs nothing.",
  "change-colour": "Followers that wait for a trick, such as Snapping Shrimp and Turncoat Octopus, for it costs nothing. Light Up counts it as well.",
  grab: "Wreckfish or another big follower, which sinks most kin with it and takes no harm. When Handsaw Fish does it, that kin comes to your hand.",
  coffinfish: "A turn with little to do before a turn with much. With three sources and what it holds you can cast Coelacanth.",
  "carry-stones": "Sources that do something as you lay them. Reef Edge, Drop-off and Hot Seep do it again, and Trench Amphipod doubles for each.",
  "turncoat-octopus": "Tricks that cost little. After Change Colour, Nip and Scraps it strikes for 8.",
  "same-again": "Black Water, which then hits twice for every ink, and Settle, which drops 6 food.",
  "black-water": "An ink every turn. After three of them it is 9 damage for 2 mana, and with Same Again before it 18.",
  "vampire-squid": "An ink of Heat, which each kin then takes twice, and one of Drift, which brings two ghosts. False Bottom hits for both.",
  "nine-brains": "Feel Around, which draws a card for each you give up and one more. The two you draw each turn are 2 damage by themselves.",
  "leave-it-to-wait": "Cards that cost 4, while you have few sources. Two turns later Wreckfish joins or The Bones Rise happens, and you have paid 1 mana.",
  "shape-in-the-ink": "A big follower with something to do as it joins. With each ink a second Wreckfish drops 2 food, and next turn both of them strike.",
  // ---- sources
  "reef-edge": "Krill and Spawning Run, for its fry has joined before them.",
  "dim-water": "A follower with something to do as it joins, cast the same turn. Kitefin Shark hits, goes home as the turn ends and can hit again.",
  "warm-silt": "Swimming Cucumber, which goes on top of your deck and is drawn again next turn. Vent Shrimp and a fry cost little to lose as well.",
  "nodule-field": "A second source in your hand, which you lay the same turn. Reef Edge then brings its fry at once.",
  "octopus-garden": "A follower you cast before you lay it. Wreckfish drops its food again, Kitefin Shark hits again and Krill brings another fry.",
  "drop-off": "Tripod Fish, which gulps some of it at once, and Ventworm, which burns it the same turn.",
  "hot-seep": "Jet and Opah, which want you to have Vented, for it does so without mana. The 2 food of a Drop-off laid the turn before are what it burns.",
};

/** The questions the cards' pages answer, by page (`c:krill`), for the cards given: those in the game. */
export const cardQuestions = (cards: Cards): Readonly<Record<string, readonly Question[]>> =>
  Object.fromEntries(
    Object.entries(cards).flatMap(([key, { name, fact }]) => {
      const good = GOOD_WITH[key];
      const of: Question[] = [
        ...(good === undefined ? [] : [{ id: `good-${key}`, q: `What is ${name} good with?`, a: good }]),
        ...(fact === undefined ? [] : [{ id: `real-${key}`, q: `What is the real ${name} like?`, a: fact, also: [`Is ${name} real?`] }]),
      ];
      return of.length === 0 ? [] : [[`c:${idOf(key)}`, of]];
    }),
  );
