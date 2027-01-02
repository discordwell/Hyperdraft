// The story as data (DESIGN 6.2, 8.1): what stage T2 decided in round 4, written from
// `docs/yard/only-skating/story/synthesis.md`. The story checks of `packages/lint/src/story` read it. Section numbers are synthesis.md's.
//
// What a player is told is very little, and that is the design. The owner, 2026-12-23: "Roguelikes are usually better with
// a story that is invisible if you have to have one", "A lot of the story is told in the gameplay". So a line is here only
// if it says something true and useful that the picture and the play do not, and a scene with nothing like that to say is
// its picture. Why each thing is in this world is `docs/yard/only-skating/story/reasons.md`, which no player reads. The one
// thread that is told is his: "The skater who's cursed to never, never touch the ground is actually a well-done story
// beat" (2026-12-19). It runs a1-home (seen), a2-mid (offered), a3-mid (seen), a3-late (told), a4-boss, and both endings,
// and it "gets clearer, by less" (the owner, 2026-12-23): no act has to say more of it than the one before.
//
// Round 4 (2026-12-19) is his send-back (LN577, LN578, LN613, LN614, LN620 to LN622, LN624, LN629), and stands:
// - Scuff is a grown woman in her twenties, small and slight, and Velvet is a woman (LN629): nobody says "kid".
// - Velvet sells to whoever is in Scuff's way and says so (LN578; synthesis 1).
// - Four dark gods, one a kind of trick (LN624), in `gods` at the foot of this file, keyed by kind.
// - Act 4, *Private Collection* (LN613, LN614, LN620, LN621): a Rest, the Last Park, Velvet, and the thing in her.
// - Two endings (LN622): *Down at Last*, and the secret one, *Emperor's Own Grind*. Act 3's old ending is its closing.
//
// Every key here names a role, never the title, the hook or a person's name, so a name changes in one place: people
// are roles (`player`, `mentor`, `villain`, `chaser`, `boss-1`, `sellers`, `holder`), facts are the part
// they play (`hook.goal`, `want.loot`, `price.later`, `turn.cost`), scenes are act and slot, parties are their tropes
// (`conscripts`, `brutes`, `keepers`), and the gods are their kinds of trick (`spin`, `grind`, `flip`, `hands`).
// `test/story.test.ts` reads the title from the manifest and fails on any key that carries one of its words or a word
// of a cast member's name.
//
// Every line is held to docs/yard/harness/WORDS.md and to the game's voice page (docs/yard/only-skating/words/VOICE.md):
// what its speaker would say to the person in front of them, one thing a sentence, no saying, and no line written so
// that a fact is in it. A scene's `states` is what its picture or its talk makes plain. A way in with no words is one its
// picture carries: its `when` says what the picture shows, and is a note for whoever draws it, never text on a screen. A
// fight opens on no words and closes on none: what is worth saying of it is its rule, which is on the page.
//
// A scene's `day` is its row on the zine's page (6.3): 0 where the act opens, 1 the first fight, 1.5 home, 6 and 10
// the two rows every road crosses, 11 the Rest stops, 12 the boss, 13 the closing. A pool scene's row is the lowest it
// can stand on, and none stands past row 9. Every pool scene is a fight at a spot: what it is on the page, whose fight
// it is and the spot's shape are in `page` at the foot of this file. Act 4 has no page and no pool: its rows are 0 the
// opening, 1 the pump room, 2 the Last Park and 3 the ending.
//
// 2026-12-19, LN535, the owner's words, exactly: "In the grim darkness of the far future, there is only skating". It is
// the game's description: `hook` in game.json, with no full stop, since he wrote none. It is listed in
// `bible/owner-words.json`. No line of the story says it.
//
// 2026-12-13, LN264, the owner's example, loose, built first exactly as given, to the letter and in his lower case:
// "yeah, consequences are for other people." The dark gods say it when a landed feat lets her off a debt, in a fight.
// It is in `strings` (`gods/let-off`) and in `bible/owner-words.json`. Every line of the gods is in lower case, so his
// reads as their voice. No ending says it, and no ending lands a trick for the player.
//
// 2026-12-19, LN611 and LN621, the owner's names for the feats, kept as he gave them: Hat Trick, 4x4, Emperor's Own
// Groove, 8x4. They are the screen's words (`feat/...` in `strings`); no line of the story says one.
//
// 2026-12-19, LN612, the owner's number, kept: a run takes up to eight blessings, two an act across four acts. The last
// two are offered at the pump room (`a4-rest`), and Scuff says the eight in `a4-free`.
//
// 2026-12-19, LN580, the owner's example, loose, built first as given: the skater who can never touch the ground does
// tricks all the same and never lands one (`a4-free`, its second picture).
// 2026-12-19, LN622, the owner's instruction, kept: Velvet is redeemed in place of the last hit, the two kiss, and she
// is last seen in a naval officer's coat flying a drop ship that carries the armoured knights to battle (`a4-free`).
//
// 2026-12-13, LN259, the owner's word, kept: "booty". The Levy say it in earnest and mean her loot (`a1-close`).
// 2026-12-13, LN262, the owner's words, kept: "never ends well". Wheels says them in the intro's third picture.
// 2026-12-13, LN258, the owner's words, kept: "only Skating". They are the title, and Scuff says them once, in the intro's
// second picture.
//
// LN266, LN270, LN274: every name here is the game's own. The theme's parties are read as roles and wants.

import type { Bible, Line, Scene, Speaker } from "../../../packages/lint/src/story/types.ts";

const say = (by: Speaker, text: string, more: Omit<Line, "by" | "text"> = {}): Line => ({ by, text, ...more });
/** A way in or out that the picture carries, with no words. */
const shown = (when: string): Line => ({ by: "narrator", text: "", when });
const meet = (...people: readonly (readonly [string, Speaker])[]) => people.map(([person, by]) => ({ person, by }));
/** A pool piece: a fight at a spot (L111). It opens on no words: its rule is on the page. On the map it is a Fight. */
const fight = (key: string, act: number, day: number, title: string, more: Partial<Scene> = {}): Scene => ({
  key, act, day, title, slot: "pool", fight: true, ...more,
});
/** On the map it is a Hard fight. */
const hard = (key: string, act: number, day: number, title: string, more: Partial<Scene> = {}): Scene => ({
  ...fight(key, act, day, title, more), slot: "elite",
});
/** It comes only after the piece it follows has closed (L14). */
const after = (first: string, s: Scene): Scene => ({ ...s, slot: "follow-up", follows: first });
/**
 * A scene that shows the boss a run was dealt, his fight by its key, and beside it what stands there in every other run,
 * true whoever waits: `any`, under the same key with "-any", or nothing.
 */
const his = (boss: string, s: Scene, any?: Partial<Scene>): Scene[] => (any === undefined ? [{ ...s, boss }] : [{ ...s, boss, group: s.key }, { ...s, group: s.key, names: {}, states: [], ...any, key: `${s.key}-any` }]);

// ---- 4. The cast ---------------------------------------------------------------------------------------------------

const cast: Bible["cast"] = [
  // LN629: a grown woman in her twenties, small and slight. Nobody calls her a kid.
  { id: "player", name: "Scuff", role: "detective", want: "to skate the Deep End", fear: "being stopped: in a line, in a pen, in a pot", voice: ["I'm going to skate it."] },
  { id: "mentor", name: "Wheels", role: "ally", want: "to see somebody skate the Deep End", fear: "Scuff taking what she took", voice: ["It never ends well."] },
  // The dark gods' saleswoman (LN629: a woman). She sells to whoever is in Scuff's way, and is fought in Act 4.
  { id: "villain", name: "Velvet", role: "villain", want: "to come down and land, once", fear: "the dark gods losing interest in her", voice: ["I can make it so you never fall again, if you want."] },
  // A sergeant of the Levy. He never jokes and never catches her. She knows his kind from the fights, so he is called what his plate says there.
  { id: "chaser", name: "Sergeant", role: "recurring", want: "to hand in one full sack, once", fear: "going home empty-handed again", voice: ["She can keep her rucksack, lads. Put it down as lost booty."] },
  { id: "boss-1", name: "Colonel Grimshaw", role: "boss", gone: "a1-close", want: "his men paid before they turn on him", fear: "his own men", voice: ["Bring it to me and you'll all be paid in full!"] },
  // Renamed from "Gristle the Cook" at T7 (LN282; the T2 referee's finding 7: a 2016 animated film's King Gristle leads
  // a kind that eats the small heroes). Both names are searched and judged in the research's names/searched.json.
  { id: "boss-2", name: "Suet the Cook", role: "boss", gone: "a2-close", want: "dinner in the pot before the camp eats the cook", fear: "an empty pot", voice: ["Dinner's just rolled in."] },
  // Act 2's other boss. He is there to be fought, and says nothing.
  { id: "fighter", name: "the Prizefighter", role: "boss", want: "the purse", fear: "going down" },
  // The third: two men and one boss. They stand in the road and say nothing either.
  { id: "pair", name: "the Two Brothers", role: "boss", want: "to be the heavier one", fear: "being the one who is up in the air" },
  // The collector (LN261, LN270): a name and a design of his own. He keeps ground, and nothing alive.
  { id: "boss-3", name: "the Collector", role: "boss", want: "nothing he keeps ever touched", fear: "a mark", voice: ["You're standing on my collection."] },
  // Four of them (LN624), each named in `gods` by its kind of trick, with no colour or number of its own. They sell,
  // and never chase. Their lines are in lower case.
  { id: "sellers", name: "the dark gods", role: "recurring", want: "a buyer, and something they have not seen", fear: "being bored for ever" },
  // Who the gods keep in Velvet (LN620): she holds her up, and is Act 4's true last boss. She speaks as they do. 2026-12-31, the
  // owner's own, kept: a "daemon princess (they are very strong and everyone loves them and they never mess up their ballet moves)".
  // Velvet asked never to fall and is ashamed of it; this is somebody who has never once touched the ground and never been happier.
  { id: "holder", name: "Her Highness", role: "boss", want: "the whole house on its feet, every night, for ever", fear: "an empty house", voice: ["velvet, darling. you were only ever the understudy."] },
  // Another lord of the steel dead, on a visit: he reads the stars, and is in one picture.
  { id: "stargazer", name: "the Stargazer", role: "minor" },
  { id: "sweeper", name: "an Attendant", role: "recurring", want: "every surface left as it was found" },
  // The voices of one scene or a few, each met in the scene it speaks in.
  { id: "ranker", name: "a trooper", role: "minor" },
  { id: "priest", name: "a Wright", role: "minor" },
  { id: "nun", name: "a Sister of the Stair", role: "minor" },
  { id: "marshal", name: "the Provost", role: "minor" },
  { id: "deputy", name: "a Provost's man", role: "minor" },
  { id: "plated", name: "one of the Unbending", role: "minor" },
  { id: "scout", name: "a Greedygut", role: "minor" },
  { id: "raider", name: "a Licensed privateer", role: "minor" },
  { id: "floater", name: "the floating man", role: "minor" },
  // Renamed from "one of the Owing" in round 2: a roguelike about debt, announced on Steam, is titled The Owing
  // (names/searched.json holds both names).
  { id: "restless", name: "one of the Bought", role: "minor" },
  { id: "hunter", name: "the Huntsman", role: "minor" },
  { id: "clown", name: "a Crusher", role: "minor" },
  { id: "turncoat", name: "an Oathless knight", role: "minor" },
  { id: "seer", name: "one of the Forewarned", role: "minor" },
  { id: "taker", name: "a daemon", role: "minor" },
  // Two more of the Collector's steel dead (docs/yard/only-skating/cast.md, 3): the one at his guns, and the one who fetches his iron home.
  { id: "reviewer", name: "a Gunner", role: "minor" },
  { id: "hanger", name: "a Magnet", role: "minor" },
  // The undercity's: the swarm of the front, grown old under the city, where it eats time.
  { id: "robe", name: "Brother Many", role: "minor" },
  { id: "warden", name: "the Limpet", role: "minor" },
  { id: "hush", name: "the Lapse", role: "minor" },
  { id: "refuser", name: "the Great No", role: "minor" },
];

// ---- What is so on every page --------------------------------------------------------------------------------------
//
// Somebody new to it read thirty-three pages in a row (2026-12-27) and found seven things that were one way on one page and
// another way on the next. Each is one way now, in the fights, the pictures, the map and the words:
// - What a god has done to Scuff (`gods[].change`) is on her on every page from the moment she takes its blessing until the
//   run is over, on the story's pages (client/given.tsx) as in the fights, and on the page that ends the run.
// - The Deep End is one pool: drained, tiled, as wide as the hall it stands in and deeper than a house. What stands on
//   plinths at the dome's door is the rest of the collection, and none of that is a tiled pool.
// - Under the dome it is always the same blue noon, painted on the glass, and stone halls to the wall: no country, no castle.
//   Only a hall with a roof of its own is dark.
// - Suet is a brute with a long jaw, tusks and a neck in folds. His camp and his pot, as big as a house, stand at the old
//   services on the highway.
// - The Gatehouse Clock is a tower a little over twice as high as Scuff, and its dial is about as wide as she is tall.
// - Whoever says something on a page of the story is in its picture, or it shows where the voice comes from
//   (test/story.test.ts).

// ---- 3. The facts every run must see, each boss's reasons and the ties ---------------------------------------------

const facts: Bible["facts"] = [
  { id: "hook.goal", says: "Scuff is a skater in a city at war, and all she wants is to skate the Deep End, the oldest pool there is, on the far side of the war." },
  { id: "want.loot", says: "The Levy, the city's unpaid conscripts, want her loot, and they call it booty." },
  { id: "want.ground", says: "The Collector lifts every great skating ground out of the world to keep it untouched, and wants her off all of it." },
  { id: "want.meal", says: "The Greedyguts, the green brutes of No Man's Land, want to eat her." },
  // LN611: the feat that lets a debt go grows by act (6.5). The first home states Act 1's, before she can owe.
  { id: "price.later", says: "The dark gods give their power first and always collect later, unless she shows them a trick worth watching. In Act 1 that is an Ultimate, the top of one kind of trick as the 720 is spin's, or a Hat Trick of three kinds; each act after asks for more." },
  { id: "boss-1.why", says: "The Colonel has told his unpaid men that her loot is their back pay, and has parked the Pay Wagon in the only gate out of the city." },
  { id: "boss-1.tie", says: "The Pay Wagon runs on the gods' power, which Velvet sold the Colonel.", tie: { from: "boss-1", to: "villain", how: "staked by" } },
  { id: "boss-2.why", says: "Suet the Cook has promised his whole camp that she is dinner, and the camp sits across the only road to the dome." },
  { id: "boss-2.tie", says: "Velvet sold the Cook his cleaver.", tie: { from: "boss-2", to: "villain", how: "staked by" } },
  { id: "boss-3.harm", says: "The Collector will have the Deep End filled with sand sooner than see it skated.", harm: { by: "boss-3", to: "player" } },
  { id: "boss-3.tie", says: "At the pool's edge the lord buys the gods' power from Velvet to keep her off his floor.", tie: { from: "boss-3", to: "villain", how: "staked by" } },
  { id: "turn.cost", says: "Velvet asked the dark gods never to let her fall, and the price is that she never lands: her wheels have not touched the ground since." },
  { id: "boss-3.price", says: "There is one park the Collector has never shown anybody." },
  { id: "boss-4.harm", says: "Velvet sells the gods' power to everybody who stands in Scuff's way.", harm: { by: "villain", to: "player" } },
  { id: "boss-4.why", says: "The gods have told Velvet they will let her come down if she brings them Scuff, and she has brought her." },
  { id: "end.ridden", says: "Scuff skates the Deep End, and her line stays in it." },
];

// ---- 7.1 Act 1, Holy Ground ------------------------------------------------------------------------------------------

/** The front seen through the gate, whoever stood in it, and the Collector's dome behind it: nobody else is named here. */
const throughTheGate = (when: string): Line[] => [
  say("player", "That's the best skatepark I've ever seen.", { when }),
  say("mentor", "That's a war."),
];

const act1: Scene[] = [
  // Three pictures, one or two lines each: the war she would rather skate through; the Collector, who takes the ground
  // from under her; and the road to the pool he has. The owner, 2026-12-24: "Referencing the final boss from the beginning
  // is generally good, in the way that villains work", so he stands in front in the second, on every run, and his name is
  // over his own line. Wheels says the owner's "never ends well" (LN262, 2026-12-13), and Scuff the title (LN258). The
  // armoured knights stand in the first (LN281). The third warns of Velvet with one hand, by her name: somebody new to it
  // (2026-12-27) met her as the last fight began and knew nothing of her. It names no god: their
  // signs mean the four tricks on the cards a minute later, and each god's name is met on its own offer (LN624).
  {
    key: "a1-intro", act: 1, day: 0, slot: "intro", title: "The Lift", fight: false,
    meets: meet(["player", "narrator"], ["sweeper", "narrator"], ["boss-3", "boss-3"], ["mentor", "mentor"], ["sellers", "mentor"]),
    objects: ["obj.hook"], states: ["hook.goal", "want.ground"],
    lines: [
      say("narrator", "Everybody in this city is at war. Scuff would rather be skating.", { when: "the first picture: a black cathedral city under searchlights and far guns, a column of the Levy marching over a bridge, a row of the Unbending standing on the wall as still as pillars, candle wax down their shoulders, drop ships crossing the sky, and high above them all one small, slight woman on a handrail" }),
      say("boss-3", "Please get off. You're standing on my collection.", { when: "the second picture: a square of the street goes up on four taut chains with Scuff's wheels on it, earth, roots and a broken pipe hanging from its under side, and the hole it was torn from is in the street below it; a red rope is round it already and an Attendant kneels at the hole, and the Collector stands in front, a steel skeleton with slabs of white stone for shoulders, more than twice her height, one flat hand held out to her and in the other the blade he has just cut the square out with" }),
      say("player", "I'm not taking anything. I'm only skating it."),
      say("player", "The Collector took our street, so I jumped off it. He's got the Deep End too, our oldest pool. I'm going to skate it.", { when: "the third picture, in Wheels's shop, where she tells her of the street that went up: the whole road as a page of the zine, from the city to the dome with the pool in it, and under the road one long black hand held out of the dark, with DON'T written over it in an old skater's hand" }),
      say("mentor", "Velvet will offer you a hand. It never ends well."),
    ],
  },
  // The cold opens: a run sees one. Three parties, three wants.
  { key: "a1-first-boots", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "Boots on the Stair", fight: true },
  // The first fight a new player ever has, in place of the three: two troopers, and a turn before they start. What they
  // want of her and why they wait is the one thing said at a fight's start outside the bosses.
  { key: "a1-new-boots", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "New Boots", fight: true,
    meets: meet(["ranker", "ranker"]),
    opening: say("ranker", "Hand over your booty! Hang on, my boots are new!") },
  { key: "a1-first-shrine", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "Wrights at the Bottom", fight: true, meets: meet(["priest", "priest"]) },
  { key: "a1-first-bell", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "The Morning Bell", fight: true, meets: meet(["nun", "nun"]) },
  // 6.4: home. The villain is met here on every run, and names the way out by its best-known example before she owes
  // anything (LN523: "like a seven-twenty" is one of a class). The first hint at the turn is in the picture alone.
  // It plays over the gods' first offer, wherever that stands (content/map.ts `AT_THE_OFFER`), so nothing said here names a place.
  {
    key: "a1-home", act: 1, day: 1.5, slot: "office", title: "The Stash", fight: false,
    meets: meet(["villain", "mentor"]), states: ["price.later"],
    drawn: [{ what: "A tall woman in a long black velvet coat sits on her board over the oldest rail in the city. Its wheels are a finger's width above the iron, and nothing holds them up. Her shadow on the wall behind her is bigger than she is.", hint: { cover: "She sells for the dark gods, so her board is one of theirs." } }],
    lines: [
      say("mentor", "That's Velvet. She sells for the dark gods. Whatever you get off her, you pay for."),
      say("villain", "They always collect. They only let you off if you show them something good, like a seven-twenty."),
    ],
  },
  // The boss's reason, in his own mouth, and who sold him the wagon's power, in the picture. He says it here and not again
  // in his fight. His runs' alone.
  ...his("a1-boss", {
    key: "a1-late", act: 1, day: 10, slot: "late", title: "The Gate", fight: false,
    meets: meet(["boss-1", "boss-1"]), names: { people: ["boss-1", "villain"] }, states: ["boss-1.why", "boss-1.tie"],
    opening: say("boss-1", "Men! That skater is carrying your back pay! Bring it to me and you'll all be paid in full!", { when: "from the top of the Pay Wagon, a strongbox on tracks with a cannon on it, parked in the only gate out of the city, to the whole Levy drawn up before it; two of the Unbending stand either side of the gate; the sign the zine draws for spin is burnt black into its cannon, and Velvet is skating away from it" }),
  }),
  { key: "a1-boss", act: 1, day: 12, slot: "boss", title: "The Pay Wagon", fight: true, names: { people: ["boss-1"] } },
  { key: "a1-clock", act: 1, day: 12, slot: "boss", title: "The Gatehouse Clock", fight: true },
  { key: "a1-giant", act: 1, day: 12, slot: "boss", title: "The Giant at the Gate", fight: true },
  // 8.2: the closing, through the gate. Where the Pay Wagon stood in it, it lies on its side.
  ...his("a1-boss", {
    key: "a1-close", act: 1, day: 13, slot: "cutscene", title: "Through the Gate", fight: false,
    meets: meet(["chaser", "chaser"]), names: { people: ["boss-1"] }, states: ["want.loot"],
    lines: [
      ...throughTheGate("past the Pay Wagon on its side, with the Colonel sitting on it and his men folding up their empty sacks, and through the gate: trenches, craters and a broken flyover, to the horizon"),
      // 2026-12-13, LN259, the owner's word, kept: "booty", in a sergeant's mouth, in earnest. Here the chase for her bag ends (the
      // owner, 31 December 2026, BRIEF 5.262: "That was an Act 1 thing. No IG randos follow Scruff to the deep end").
      say("chaser", "She can keep her rucksack, lads. Put it down as lost booty.", { when: "to his men, beside the empty Pay Wagon; he is the oldest of them, bareheaded, with the three stripes" }),
    ],
  }, { lines: throughTheGate("through the gate: trenches, craters and a broken flyover, to the horizon") }),

  // ---- the pool (14): every piece is a fight at a spot ----
  fight("a1-sacks", 1, 2, "Pressed Men", { meets: meet(["ranker", "ranker"]) }),
  fight("a1-pilgrims", 1, 2, "The Holy Stair"),
  after("a1-pilgrims", fight("a1-knees", 1, 3, "Sisters on the Stair", { meets: meet(["nun", "nun"]) })),
  fight("a1-hung", 1, 2, "The Wrights' Shrine"),
  fight("a1-rite", 1, 4, "Wrights", { meets: meet(["priest", "priest"]) }),
  fight("a1-poster", 1, 3, "Wanted", { meets: meet(["deputy", "deputy"]) }),
  fight("a1-bells", 1, 4, "The Bell Tower"),
  fight("a1-curfew", 1, 3, "After the Bell", { meets: meet(["nun", "nun"]) }),
  fight("a1-shares", 1, 4, "Fair Shares", { meets: meet(["priest", "priest"]) }),
  hard("a1-example", 1, 4, "The Provost", { meets: meet(["marshal", "marshal"]) }),
  hard("a1-walker", 1, 5, "The Walking Cathedral"),
  hard("a1-orders", 1, 5, "The Unbending", { meets: meet(["plated", "plated"]) }),
  after("a1-sacks", fight("a1-again", 1, 7, "Pressed Men Again")),
  // The collector's people, after the lift: they rope off whatever she skates well. Their polish is the light of a blade.
  fight("a1-marble", 1, 7, "The Nave"),
  fight("a1-label", 1, 8, "Spoken For"),
  fight("a1-statue", 1, 7, "The Statue", { meets: meet(["sweeper", "sweeper"]) }),
  fight("a1-bridge", 1, 8, "The Closed Bridge", { meets: meet(["plated", "plated"]) }),
];

// ---- Act 1's undercity: the storm drain under the square, a side road she can choose --------------------------------
//
// The owner, by voice, on the undercity: "the most gnarly cosmic horror shit from the 80s and all of it is out to get you
// because they all hate fun. [...] You just have to have a creepy-ass robed alien humanoid that's made of fucking worms,
// okay?" Brother Many is that one, and the first thing down there on every run. The others are the same swarm that eats the
// ground at the front (`swarm`), only older: down here it eats time. Whoever waits feeds it, and a skater starves it,
// because time flies when you're having fun, so they want her to stop. (The owner, 31 December 2026, BRIEF 5.260: "the whole
// bedtime theme needs to go"; docs/yard/only-skating/cast.md, 1.)

act1.push(
  fight("a1-under-robe", 1, 4, "Brother Many", { meets: meet(["robe", "robe"]) }),
  fight("a1-under-safety", 1, 5, "The Waiting Room", { meets: meet(["warden", "warden"]) }),
  fight("a1-under-hush", 1, 5, "Two Out of Three", { meets: meet(["hush", "hush"]) }),
  hard("a1-under-last", 1, 8, "The Great No", { meets: meet(["refuser", "refuser"]) }),
);

// ---- 7.2 Act 2, No Man's Land ---------------------------------------------------------------------------------------

const act2: Scene[] = [
  // The opening: who wants to eat her here, and why they are this hungry. The lifted crater crosses the sky with their pots on it. Nobody
  // comes along with her (the owner, 31 December 2026, BRIEF 5.266: "I don't think we need an ork buddy. Orks are for Act 2").
  {
    key: "a2-open", act: 2, day: 0, slot: "cutscene", title: "Meals on Wheels", fight: false,
    meets: meet(["scout", "scout"]), names: { people: ["boss-3"] }, states: ["want.meal"],
    lines: [
      say("scout", "The Collector's nicked our crater, with the dinner in it.", { when: "a camp of starving brutes round a cold fire at the edge of a clean round hole; the crater that was there goes up into the sky on chains, with their pots still on it; over the rim behind them Scuff has just rolled in" }),
      say("scout", "Hang on, lads. Meals on wheels."),
    ],
  },
  { key: "a2-first-scouts", act: 2, day: 1, slot: "cold-open", group: "a2-first", title: "Scouts", fight: true, meets: meet(["scout", "scout"]) },
  { key: "a2-first-swarm", act: 2, day: 1, slot: "cold-open", group: "a2-first", title: "The Teeming", fight: true },
  // Home. What the gods took of Wheels, told once, before their offer of this act. Her legs are in every picture of her.
  {
    key: "a2-home", act: 2, day: 1.5, slot: "office", title: "The Bunker", fight: false,
    lines: [
      say("player", "You never told me what happened to your legs.", { when: "a bunker on the front, by one lantern: Wheels oils the wheels under her two iron pipes, and Scuff sits across from her with her board on her knees" }),
      say("mentor", "I asked the dark gods to make me fast. They took my legs for it."),
    ],
  },
  // The saleswoman sells to the boss in front of her, says why she sells (the story's largest "why?", synthesis 1), and
  // then offers her what she took herself, which the pool in Act 3 gives the price of.
  ...his("a2-boss", {
    key: "a2-mid", act: 2, day: 6, slot: "midpoint", title: "The Cook's Fire", fight: false,
    meets: meet(["boss-2", "villain"]), names: { people: ["boss-2", "villain"] }, states: ["boss-2.tie", "boss-4.harm"],
    opening: shown("From the lip of a trench she watches Velvet hand the Cook a cleaver, handle first, as long as a propeller blade; in the firelight Velvet's shadow on the trench wall has horns."),
    lines: [
      say("villain", "I sell to everybody in your way, Scuff."),
      say("villain", "I can make it so you never fall again, if you want.", { hint: { cover: "It is one more thing she sells." } }),
    ],
  }, {
    title: "Velvet", meets: [], names: { people: ["villain"] }, states: ["boss-4.harm"],
    opening: shown("From the lip of a trench she watches Velvet drift past a fire; in its light Velvet's shadow on the trench wall has horns."),
  }),
  // His reason, before the fight: they are so hungry that they look at the cook.
  ...his("a2-boss", {
    key: "a2-late", act: 2, day: 10, slot: "late", title: "The Old Road", fight: false,
    names: { people: ["boss-2"] }, states: ["boss-2.why"],
    opening: say("boss-2", "Don't look at me like that, lads. Dinner's just rolled in.", { when: "on the old highway in front of his camp, which sits across the only road to the dome: his pot, as big as a house, lies on its side and is empty, his whole camp stands round him with their forks and looks at him, and over their heads he points at Scuff, who has just come round the bend" }),
  }),
  { key: "a2-boss", act: 2, day: 12, slot: "boss", title: "Suet the Cook", fight: true, meets: meet(["boss-2", "boss-2"]) },
  // He fights whoever comes along the road, for the purse the Levy's front line puts up. He has nothing to say.
  { key: "a2-ring", act: 2, day: 12, slot: "boss", title: "The Prizefighter", fight: true },
  // The road goes past them and no other way. Whoever is on the ground sees to her.
  { key: "a2-plank", act: 2, day: 12, slot: "boss", title: "The Two Brothers", fight: true },
  // 8.3: the closing. The camp wanders off hungry, and the dome is on the horizon.
  ...his("a2-boss", {
    key: "a2-close", act: 2, day: 13, slot: "cutscene", title: "The Dome", fight: false,
    names: { people: ["boss-2", "boss-3"] },
    lines: [
      say("mentor", "The Deep End's in there, with everything else the Collector has taken.", { when: "at the end of the old highway: a dome as big as a city with a blue sky inside it, and lifted squares and craters going in on their chains; the camp wanders off across the craters" }),
    ],
  }, {
    names: { people: ["boss-3"] },
    lines: [say("mentor", "The Deep End's in there, with everything else the Collector has taken.", { when: "at the end of the old highway: a dome as big as a city with a blue sky inside it, and lifted squares and craters going in on their chains" })],
  }),

  // ---- the pool (11) ----
  fight("a2-trench", 2, 2, "The Long Trench", { meets: meet(["scout", "scout"]) }),
  fight("a2-seal", 2, 2, "The Licensed", { meets: meet(["raider", "raider"]) }),
  after("a2-seal", fight("a2-bigger", 2, 7, "More Licences", { meets: meet(["raider", "raider"]) })),
  // The collector's people, out on the front: they lift what she skates.
  fight("a2-bowl", 2, 3, "The Crater"),
  // What the gods' price looks like when it lands, on a skater. The Bought wear the gods' changes before she does (3.3).
  fight("a2-air", 2, 3, "The Floating Man", { meets: meet(["floater", "floater"]) }),
  after("a2-air", fight("a2-debt", 2, 4, "The Bought", { meets: meet(["restless", "restless"]) })),
  fight("a2-gravy", 2, 3, "Gravy", { meets: meet(["scout", "scout"]) }),
  fight("a2-fees", 2, 4, "Two Licences", { meets: meet(["raider", "raider"]) }),
  fight("a2-larder", 2, 4, "The Larder", { meets: meet(["scout", "scout"]) }),
  hard("a2-hunt", 2, 5, "The Huntsman", { meets: meet(["hunter", "hunter"]) }),
  fight("a2-pots", 2, 7, "The Field Kitchen", { meets: meet(["scout", "scout"]) }),
  fight("a2-rubble", 2, 7, "Acquired", { meets: meet(["sweeper", "sweeper"]) }),
  // The Levy's own front: they hold the road against whoever comes along it.
  fight("a2-gap", 2, 8, "The Flyover"),
  hard("a2-road", 2, 9, "The Teeming, Grown"),
];

// ---- 7.3 Act 3, the Deep End ----------------------------------------------------------------------------------------

const act3: Scene[] = [
  // 8.3: the opening, a picture: what he has taken, on its plinths behind its ropes. The closing before it says whose it is.
  {
    key: "a3-open", act: 3, day: 0, slot: "cutscene", title: "Please Keep Off", fight: false,
    names: { people: ["boss-3"] },
    opening: shown("The dome's door, a hundred feet high, and she is very small in it; inside, under a painted blue noon, bowls and ramps and stair sets stand on plinths behind ropes."),
  },
  { key: "a3-first-brooms", act: 3, day: 1, slot: "cold-open", group: "a3-first", title: "Attendants", fight: true },
  { key: "a3-first-play", act: 3, day: 1, slot: "cold-open", group: "a3-first", title: "Three Locks", fight: true, meets: meet(["clown", "clown"]) },
  // Home, a picture: who else got this far. 2026-12-31, the owner's own picture, kept: "a big spraypaint of 'wheels was here' with
  // kind of a kilroy skater picture / then underneath, faded, but barely legible, is 'Velvet'" (BRIEF 5.265). Under the faded name, the
  // same day, kept: "it should show the symbols and then x8, indicating what you need to do to redeem her" (5.269).
  {
    key: "a3-home", act: 3, day: 1.5, slot: "office", title: "The Wall", fight: false,
    names: { people: ["villain"] },
    opening: shown("Wheels beside the words she once sprayed across a wall inside the door, WHEELS WAS HERE, with a little bald man who looks over the edge of a skateboard. Under them, faded, stand Velvet's name and one row: the four kinds' signs, and x8 after them. Scuff has found it."),
  },
  // The last hint, drawn, with its cover in the Attendant's mouth.
  {
    key: "a3-mid", act: 3, day: 6, slot: "midpoint", title: "The Exhibits", fight: false,
    names: { people: ["villain"] },
    opening: shown("Every famous spot she has ever heard of stands on a plinth behind a rope, kept like new. At the far end of the dome something as big as a cathedral stands under a dust sheet, with no rope round it."),
    drawn: [{ what: "Two Attendants on one knee scrape her wheel marks off an old stair set behind her with their blades. Velvet has drifted down the same stairs, and there is nothing behind her to scrape off; her shadow on the plinths reaches the ribs of the dome.", hint: { cover: "An Attendant: \"Madam Velvet never leaves any marks, miss.\"" } }],
    lines: [say("sweeper", "Madam Velvet never leaves any marks, miss. Please try to be more like her.")],
  },
  // The turn (7.5): the first thing nothing explains away. She cannot come down. The lord's threat has a condition and
  // no time in it (L75): the carts wait, and the Rest row reads after it.
  {
    key: "a3-late", act: 3, day: 10, slot: "late", title: "The Deep End", fight: false,
    names: { people: ["boss-3", "villain"] }, states: ["boss-3.harm", "turn.cost"],
    opening: say("boss-3", "If you put one wheel in my pool, I'll have it filled. I'd hate to do that.", { when: "on the coping of a drained pool, deep and wide and pale, with a faded 720 painted on its far wall; Attendants stand at the edge with carts of sand" }),
    lines: [
      say("player", "You got here once, Velvet. Come down and skate it with me.", { when: "to Velvet, on the coping, her wheels a finger's width above it" }),
      say("villain", "I can't. That's where I fell.", { when: "looking at the faded 720 on the far wall", hint: { cover: null } }),
      say("villain", "I asked the dark gods never to let me fall again. I haven't touched the ground since."),
    ],
  },
  // She drops in once, here, as the fight opens (LN283), and calls his threat: the last fight is skated in the pool
  // itself, with the sand coming in because she rolled in and never on a count. The lord buys what she would not, in
  // front of her. The crack in him is the story's: his floor and he are one stone.
  {
    key: "a3-boss", act: 3, day: 12, slot: "boss", title: "The Collector", fight: true,
    names: { people: ["boss-3", "villain"] }, states: ["boss-3.tie"],
    opening: say("boss-3", "Fill it in.", { when: "to his Attendants, as Scuff tips over the coping and drops into the Deep End, and the first cart goes over the edge after her" }),
  },
  // 8.4: the closing (round 3's ending, its first three pictures). The hook's promise is kept here, on every run that
  // beats the lord: she skates the Deep End. No trick is landed for the player.
  {
    key: "a3-close", act: 3, day: 13, slot: "cutscene", title: "One Session", fight: false,
    names: { people: ["boss-3"] }, states: ["end.ridden"],
    lines: [
      // 2026-12-31, the owner's exact words, kept: "I liked that body" (BRIEF 5.263).
      say("boss-3", "I liked that body.", { when: "Scuff carving the Deep End under the painted noon; what she has left of the lord lies at the bottom of the pool with its lamps out, and on the rim over it he stands in another body, the same to the last scale" }),
      say("boss-3", "Don't clean that off. It's in my collection now.", { when: "he holds back the blade an Attendant is about to scrape her line off the wall with, and ties a label to the end of it" }),
    ],
  },

  // ---- the pool (9) ----
  fight("a3-ledges", 3, 2, "The Plaza"),
  after("a3-ledges", fight("a3-seen", 3, 4, "More Attendants")),
  fight("a3-masks", 3, 3, "The Forewarned", { meets: meet(["seer", "seer"]) }),
  fight("a3-ditch", 3, 3, "The Ditch"),
  fight("a3-review", 3, 2, "The Proving Ground", { meets: meet(["reviewer", "reviewer"]) }),
  // He pulls her best trick off her line, and she gets it back by landing on him.
  fight("a3-hook", 3, 3, "One for the Wall", { meets: meet(["hanger", "hanger"]) }),
  fight("a3-blind", 3, 4, "Bad News", { meets: meet(["seer", "seer"]) }),
  fight("a3-next", 3, 5, "Single File", { meets: meet(["clown", "clown"]) }),
  after("a3-hook", fight("a3-bids", 3, 7, "Poles Apart", { meets: meet(["hanger", "hanger"]) })),
  hard("a3-private", 3, 5, "Load-Bearing", { meets: meet(["hanger", "hanger"]) }),
  hard("a3-oath", 3, 4, "The Oathless", { meets: meet(["turncoat", "turncoat"]) }),
  // The Collector had one small daemon of each god behind glass, and she has broken it.
  fight("a3-early", 3, 5, "Loose Specimens", { meets: meet(["taker", "taker"]) }),
  after("a3-first-play", fight("a3-rewrite", 3, 7, "Play Dead", { meets: meet(["clown", "clown"]) })),
  // A bayonet charge the Collector stopped three hundred years ago and put behind glass. She rides through the glass.
  fight("a3-lost", 3, 7, "Still Charging"),
  fight("a3-famous", 3, 8, "The Stairs of Old"),
];

// ---- 7.4 Act 4, Private Collection (LN613, LN614, LN620 to LN622) ---------------------------------------------------

// No pool and no page: the owner's act is one Rest and one park, so the spine is the whole act (WORDS rule 8: a page
// with nothing to choose is not drawn). The Rest stands between Act 3's boss and Velvet, so no fight follows a boss.
const act4: Scene[] = [
  // 8.4: the opening. The dust sheet comes off the one thing the lord hid. Velvet asks Scuff
  // in with the words Scuff said to her at the pool. What the gods
  // want there she says as the fight opens. It said here that she had sold to him too and the gods were taking the park for
  // it: no page shows that sale, and somebody new to it (2026-12-27) read the line three times and did not understand it.
  // Nor does she ask to be helped "down" here: she hangs a finger's width over the floor, and two new readers looked for what from.
  // What she wants of it is said here, once, for the plain ending is that and no more: "I fell.", glad (two new readers did not
  // know why, 2026-12-28).
  {
    key: "a4-open", act: 4, day: 0, slot: "cutscene", title: "Not That One", fight: false,
    names: { people: ["boss-3", "villain"] }, states: ["boss-3.price"],
    lines: [
      say("villain", "This is the one park he never showed anybody. Skate it with me, and free me from the dark gods. I want to touch the ground again, even if I fall.", { when: "drifting down beside Scuff, a finger's width above the tiles; at the far end of the dome the dust sheet as big as a cathedral is sliding off something by itself, and the lord stands before it and looks small for once" }),
      say("player", "I will. I need to sit down first."),
    ],
  },
  // The act's one Rest (LN613: the owner's fire; LN614: the last two blessings are offered here): its page is the scene, and
  // nobody speaks. Its blot is every Rest's: the act's god's sign, its name and DON'T (6.1).
  {
    key: "a4-rest", act: 4, day: 1, slot: "office", title: "The Pump Room", fight: false,
    names: { people: ["villain"] },
  },
  // The last fight, in three parts of one fight (LN614, LN620, LN621; the rules are T3's). Velvet has so little health
  // that she falls in a turn. Beaten, she stands at 1 health, because she cannot fall. Hit again, the thing that holds
  // her up comes out, and it is the true last boss. So the last fight is a rescue.
  // Velvet waits for Scuff alone. Everybody who ever chased Scuff has come to watch, and they are all there for somebody
  // else: they have known for years who is in Velvet, and they love her.
  {
    key: "a4-boss", act: 4, day: 2, slot: "boss", title: "The Last Park", fight: true,
    meets: meet(["holder", "holder"]), names: { people: ["villain"] }, states: ["boss-4.why"],
    opening: say("villain", "They'll let me go if I bring them you. Knock me down first, love.", { when: "the Last Park in the dark: a stair set, rails, a bowl and a ramp in white concrete nobody has touched, the dust sheet behind it in a heap as high as a hill, one god's sign cut an arm deep into the concrete in each of its four corners, black, and everybody who ever chased Scuff along its rim; Velvet waits in the middle, a finger's width above the floor" }),
    drawn: [{ what: "Hit again, Velvet opens like a curtain and a ballerina of hell steps out of her, twice her height, on the tip of one black satin toe and with clear air under it, both arms in a perfect round over two horns that bend together into a tiara. She hangs Velvet up behind her like a coat. The whole rim gets to its feet.", hint: { cover: null } }],
    lines: [
      say("villain", "I can't fall. I asked them.", { when: "beaten once: she hangs in the air with her head down, at 1 health, and nothing holds her up", hint: { cover: null } }),
      say("holder", "velvet, darling. you were only ever the understudy.", { when: "hit again: Her Highness, on the tip of one toe, and everybody on the rim in tears" }),
    ],
  },
  // 8.5: the endings. A run sees one. No trick is landed for the player in either, and the owner's line is in neither.
  // The plain ending has its price: she gets the ground, and her years come back with it. 2026-12-31, the owner's own, kept (BRIEF
  // 5.269): "when you beat the demon you do get the scene where she lands for the first time. The curse is broken and she's old now, so
  // white hair Velvet, but it shows the two of you skating the final park together"; and last of all `a4-exhibit`.
  {
    key: "a4-down", act: 4, day: 3, slot: "ending", group: "a4-end", title: "Down at Last", fight: false,
    names: { people: ["villain"] },
    lines: [
      say("villain", "I landed.", { when: "the first picture: four wheels have just come down on the white concrete, the first thing they have touched in a lifetime; Velvet stands over them with her knees bent and stares at them, and her hair, thrown up by the jolt, has gone white. Behind her the gods' open hand falls out of the wall in pieces" }),
      say("villain", "I'd forgotten how loud wheels are.", { when: "the second picture: Velvet, old now, and Scuff skate the whole park together, hand in hand and laughing; their black lines run down the stair and round every bowl, and Wheels sits on the stair with both arms in the air" }),
    ],
  },
  // The secret ending (LN621, LN622), for a run that chose Skate with her (`fight/redeem`) in place of the last hit.
  // Her changed body is her argument: eight blessings did that to her, and Velvet got one. 2026-12-19, LN612, the owner's
  // number, kept: eight blessings a run, two an act across four acts, and the eight is hers here. 2026-12-19, LN580, the
  // owner's example, built first as given: in the second picture Velvet does tricks and never lands one. 2026-12-19,
  // LN622: the kiss, the naval officer's coat, the drop ship and the knights. Velvet's horned shadow, which is Her
  // Highness's on the plain run, ends here at her own size as the signs go out (7.5), and Her Highness never gets her entrance.
  // 2026-12-31, the owner's own ending, kept (BRIEF 5.266): she never touches the ground here either, "she simply turns it into an
  // upside"; the shadows of the two who kiss are "just two girls, no horns"; she flies a squad of yellow marines and says "get ready to
  // jump, boys, 'cause I don't do landings", and then, "four words, four panels", "And I NEVER fall", through ridiculous fire and
  // untouched (client/strips.tsx); and Scuff has got into the Emperor's palace, bumped his fist, left her board at his feet, and
  // is chased out on a golden one with a two-headed eagle on it. The palace is "in full skate graphic comic style" (BRIEF 5.267): four
  // panels, then "the full scene", with places "for the Emperor's old things" and tags saying "on loan to Roboute," etc.
  // 2026-12-31, the owner's own last two pictures, kept (BRIEF 5.271): "At the end your skateboard has the emperor's sticker; his name is
  // crossed out and you've written yours in." And "At the very end, on your skateboard, there's a 'property of Scuff' on it; the name has
  // been crossed out and in golden letters says 'Big E'": each of the two has written on the board they got from the other.
  {
    // 2026-12-31, the owner's name for this ending, kept (BRIEF 5.269).
    key: "a4-free", act: 4, day: 3, slot: "ending", group: "a4-end", title: "Emperor's Own Grind", fight: false,
    names: { people: ["villain"] },
    lines: [
      // T7 r5 (LN631, finding 5): "eight of them" read as eight gods, and the game has four. Blessing is the screen's word.
      say("player", "Look what eight blessings did to me.", { when: "the first picture: the four signs in the park's corners go out, one after another, and Velvet's shadow on the white concrete shrinks to her own size; Scuff rolls up under Velvet and holds out her arms, the cracks, the crust and the long fingers, on a board with no crack in it" }),
      say("villain", "I still can't land.", { hint: { cover: null } }),
      say("player", "So don't land."),
      say("sellers", "fine. keep her."),
      shown("The second picture: Velvet skates the air over the park, a flip, a spin, a grab and a grind along nothing at all, and never touches down. Scuff skates under her."),
      shown("The third picture: Velvet floats down to Scuff's height, and they kiss; on the wall behind them their two shadows, and neither has horns."),
      say("villain", "Get ready to jump, boys, 'cause I don't do landings.", { when: "the fourth picture: Velvet in a naval officer's jacket at the controls of a drop ship, and behind her a squad of giants in yellow armour with black and white checks, who hold on to the straps" }),
      say("villain", "And I NEVER fall.", { when: "the fifth picture, in four panels with a word on each: her ship dives, slips and rolls through all the fire there is in the world, and there is not a scratch on it" }),
      say("narrator", "Meanwhile, at the Emperor's palace", { when: "the sixth picture, in four panels, all of it a skateboard's graphic: Scuff bumps the skeleton Emperor's fist, and both their hands open and wiggle; she leans her old board against his golden shin; she flees on the Emperor's own board, two golden guards after her; that board close up, a two-headed eagle on it" }),
      shown("The seventh picture, the same graphic over the whole page: two more guards have come to the door and see it all. On the walls the places of the Emperor's old things are empty, each with a tag that says who has it on loan; the case where his skateboard hung is smashed. Her old board stands at his feet, and he, who has not moved for ten thousand years, has his thumb up. One guard is on his knees, and the other looks at him."),
      shown("The eighth picture, the same graphic: the golden board across her knees, close up. On its old tag PROPERTY OF BIG E his name is crossed out with a fat pink marker, and she has just written SCUFF under it."),
      shown("The ninth picture, the last: her old board across his bony knees, close up. On its tag PROPERTY OF SCUFF her name is crossed out with one straight golden stroke, and with a tiny brush he has just written BIG E under it, in golden letters."),
    ],
  },
  // The zine's one blank page, drawn at last, on the run that ended with her down on the ground.
  {
    key: "a4-page", act: 4, day: 3.5, slot: "ending", title: "The Last Page", fight: false,
    lines: [
      shown("The zine's last page, blank until now: the Last Park in her pen, her line round it, her name, and room left under it; Velvet, old now, bends over it from the other side and has her finger on the place where she wants to go next."),
    ],
  },
  // The plain ending's last picture. Both lines are the owner's, 2026-12-31, kept to the letter (BRIEF 5.269).
  {
    key: "a4-exhibit", act: 4, day: 3.7, slot: "ending", title: "A Living Exhibit", fight: false,
    lines: [
      say("stargazer", "What's this? Intruders in your exhibit hall, phaeron?", { when: "a dark gallery high over the Last Park, where two small skaters roll through the bowls: the Collector leans on the rail with his chin in his hand, very pleased, and holds up a brass label; beside him, bent double, another of the steel dead with one great eye, a staff and a little orrery turning round his shoulders points down at them, scandalised" }),
      say("boss-3", "I'm trying something new. Call it a living exhibit. What's the point of a skatepark without tricks?"),
    ],
  },
];

/** She carries the hook's object in her bag in every scene, and it is the page the run is planned on (default 11: its word names only it). */
const withHookObject = (s: Scene): Scene => ({ ...s, names: { ...s.names, objects: [...new Set([...(s.names?.objects ?? []), "obj.hook"])] } });

export const story: Bible = {
  game: "only-skating",
  spine: {
    villain: "villain",
    bosses: [
      // One of an act's bosses waits, dealt for each run, and he is there in his own act only: nothing before it or after
      // it names him, and no run is owed a reason for him (the owner, 2026-12-24). Act 3's is one man, whichever way he fights.
      { act: 1, boss: "boss-1", scene: "a1-boss", why: [] },
      { act: 1, boss: "town-clock", scene: "a1-clock", why: [] },
      { act: 1, boss: "giant", scene: "a1-giant", why: [] },
      { act: 2, boss: "boss-2", scene: "a2-boss", why: [] },
      { act: 2, boss: "fighter", scene: "a2-ring", why: [] },
      { act: 2, boss: "pair", scene: "a2-plank", why: [] },
      { act: 3, boss: "boss-3", scene: "a3-boss", why: ["want.ground", "boss-3.harm", "boss-3.tie"] },
      // The villain is the last act's boss: she has sold to everybody in Scuff's way, and now she has sold Scuff.
      { act: 4, boss: "villain", scene: "a4-boss", why: ["boss-4.harm", "turn.cost", "boss-4.why"] },
    ],
    must: ["hook.goal", "want.ground", "want.meal", "price.later", "turn.cost", "end.ridden", "boss-3.price"],
    // 7.5: one turn, of tone. For two acts the saleswoman who never falls is the coolest skater alive. At the pool she
    // fell in, it turns out she cannot come down. It is teased once in Act 1, twice in Act 2 and twice more in Act 3,
    // each time with its plain reading in the scene. Act 4 shows what it costs her and what holds her up.
    turn: { fact: "turn.cost", scene: "a3-late" },
  },
  cast,
  facts,
  scenes: [...act1, ...act2, ...act3, ...act4].map(withHookObject),
  // Rule 9's table waits for G1: no person or kind has a picture yet.
  pictures: [],
  // 8: the order between acts, as the shell plays it. The heal's share is A6's: on Regular all she has lost, and half
  // before the last fight. On Hard nearly all of it into Act 2, half into Act 3 and a quarter before the last fight, so what
  // Act 2 took goes with her into Act 3 (docs/yard/only-skating/hard-round-2.md). The map says it at the act's last stop. The safe place is the zine, open on the act's page, where the road is planned before any fight.
  seams: [
    { from: 1, to: 2, steps: [{ kind: "boss-close", scene: "a1-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a1-close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "opening", scene: "a2-open" }, { kind: "safe", place: "the zine, open on the act's page" }, { kind: "case", scene: "a2-first-scouts" }] },
    { from: 2, to: 3, steps: [{ kind: "boss-close", scene: "a2-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a2-close" }, { kind: "heal", regular: 1, hard: 0.5 }, { kind: "opening", scene: "a3-open" }, { kind: "safe", place: "the zine, open on the act's page" }, { kind: "case", scene: "a3-first-brooms" }] },
    // Act 4 has no page: the Rest is the safe place, and it stands between Act 3's boss and the last fight. She comes down
    // with half of what is missing given back, a quarter on Hard, so what the Lord took is still on her and its Rest or its fix is a choice.
    { from: 3, to: 4, steps: [{ kind: "boss-close", scene: "a3-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a3-close" }, { kind: "heal", regular: 0.5, hard: 0.25 }, { kind: "opening", scene: "a4-open" }, { kind: "safe", place: "the pump room, a Rest" }, { kind: "case", scene: "a4-boss" }] },
  ],
  // 1 and 8: the zine carries the hook from the intro's second picture to its one blank page, which she draws herself.
  objects: [
    { id: "obj.hook", name: "the zine", hook: ["zine"], held: { "1-2": "Scuff, in her bag", "2-3": "Scuff, in her bag", "3-4": "Scuff, in her bag, with one page still blank", end: "Scuff, open on its last page, with the Last Park and her line drawn in it and room left under her name" } },
  ],
  // 7.6: no kit. The board in her pictures already shows what a run found (its parts) and what she owes (its cracks).
  collectible: null,
  // No line gives a year, an age or a span, so the story keeps no chronology.
  chronology: null,
  limits: { cutsceneWords: 50 },
  method: {
    "2": { taken: true },
    "3": { taken: true },
    "4": { taken: true },
    "5": { taken: true },
    "6": { taken: false, because: "her board already shows what a run found, part by part, and what she owes the gods, crack by crack, in every picture (7.6); a kit spent at one boss would be a second count for the same job" },
    "7": { taken: true },
    "8": { taken: true },
    "10": { taken: true },
    "11": { taken: true },
    "12": { taken: true },
  },
  strings: [
    // LN264 (2026-12-13): the owner's line, built first exactly as given, to the letter and in his lower case. The dark
    // gods say it, at speaking volume, each time a landed feat lets her off a debt. No other screen says it.
    { path: "gods/let-off", text: "yeah, consequences are for other people.", story: true },
    // The dark gods say nothing as they offer, nor as a gift is taken or left: what it costs is the rule beside it.
    // 8.6: the loss. Act 4's alone has a line, the gods': what they have done to her is what they did to Velvet.
    { path: "loss/act-4", text: "now you'll never fall.", story: true },
    // 2026-12-31, the owner: "gruesome death scenes (varied by enemy!)". What stands under YOU LOST beside the painting of it
    // (client/deaths.ts), by whoever did it; where there is none here the painting says it all.
    { path: "death/conscripts", text: "An arm or a leg? You're owed both.", story: true },
    { path: "death/priests", text: "They only wanted the wheels.", story: true },
    { path: "death/knights", text: "There. Was that so hard?", story: true },
    { path: "death/privateers", text: "It's all perfectly legal.", story: true },
    { path: "death/preserved", text: "He'd been meaning to finish that swing.", story: true },
    { path: "death/seers", text: "She hasn't noticed yet.", story: true },
    { path: "death/undercity", text: "Thank you for waiting.", story: true },
    { path: "death/pay_wagon", text: "Pay day, lads!", story: true },
    { path: "death/town_clock", text: "Half past.", story: true },
    { path: "death/cook", text: "Mind the wheels, lads.", story: true },
    { path: "death/brother", text: "Yours is bigger.", story: true },
    { path: "death/lord", text: "Don't you think it's just like her?", story: true },
    { path: "death/own_doing", text: "Nobody touched her.", story: true },
    { path: "death/weeper", text: "One more verse!", story: true },
    { path: "death/two_for_one", text: "Two for the price of one.", story: true },
    { path: "death/butchers_bill", text: "Nice and straight.", story: true },
    { path: "death/old_bellyful", text: "There, there.", story: true },
    { path: "death/too_much", text: "Do you have it in plum?", story: true },
    { path: "death/told_you_so", text: "Exactly as drawn.", story: true },
    { path: "death/seen_it", text: "Seen better.", story: true },
    { path: "death/fine_print", text: "It did say so, right at the bottom.", story: true },
    { path: "death/good_boy", text: "He only wanted to say hello.", story: true },
    { path: "death/her_highness", text: "It was beautiful, though. Everybody cried.", story: true },
    // 2026-12-19, LN611 and LN621: the owner's names for the feats, kept as he gave them. The screen's words, T3's rules.
    { path: "feat/four-of-a-kind", text: "Ultimate", story: false },
    { path: "feat/three-kinds", text: "Hat Trick", story: false },
    { path: "feat/four-then-each", text: "4x4", story: false },
    { path: "feat/four-of-each", text: "Emperor's Own Groove", story: false },
    { path: "feat/eight-of-each", text: "8x4", story: false },
    // 6.1: the page's key, the game's own plain words for the kinds of stop. T7 sets the final words.
    { path: "page/key/fight", text: "Fight", story: false },
    { path: "page/key/hard-fight", text: "Hard fight", story: false },
    { path: "page/key/stash", text: "Stash", story: false },
    { path: "page/key/rest", text: "Rest", story: false },
    { path: "page/key/shop", text: "Shop", story: false },
    { path: "page/key/boss", text: "Boss", story: false },
    { path: "page/key/under", text: "Undercity", story: false },
    { path: "page/key/under-hard", text: "Undercity, hard fight", story: false },
    // The turn's two ends, each on its button with what it does.
    { path: "fight/end-on-a-foe", text: "Land", story: false },
    { path: "fight/end-turn", text: "Ride on", story: false },
    // The secret ending's control (LN622), beside the landing, only when its condition holds. A skating verb. Its path
    // names its role, redeeming Velvet in place of the last hit, so its words, still open (synthesis 15), change here.
    { path: "fight/redeem", text: "Skate with her", story: false },
  ],
};

// ---- 5.3 The parties (LN269, LN273) ----------------------------------------------------------------------------------

/** A party after the skater: its trope is its id, so its name changes in one place. */
export type Party = {
  readonly name: string;
  /** The well-understood trope a player knows it by at a glance (LN269). */
  readonly trope: string;
  readonly acts: readonly number[];
  /** Its own want of a skater (LN273). */
  readonly want: string;
  /** What a player knows it by at a glance and what it fights with, in a design that is the game's own (LN519, LN520). */
  readonly glance: string;
};

// Every party holds a weapon that reads as a weapon of its kind (LN520, LN524: the undead's read as plungers in the
// build of 2026-12-16). The look is grimdark, dark and heavy (LN518, LN526), and T6 draws it in code.
export const parties = {
  // They want her bag in the city and nowhere else (the owner, 2026-12-31). At the front they are the men of that front.
  conscripts: { name: "the Levy", trope: "the empire's conscript infantry", acts: [1, 2], want: "in the city her loot, which they call booty: it is their back pay; at the front nobody has heard of her, and they want a toll from whoever comes along their trench", glance: "mismatched helmets, long mud-heavy greatcoats, long guns with bayonets fixed, and in the city empty sacks; they come in ranks" },
  officers: { name: "the Provosts", trope: "the political officers", acts: [1], want: "to make an example of her, so that no trooper thinks of skating off", glance: "peaked caps, long black leather coats, a whistle and a heavy pistol, always drawn" },
  nuns: { name: "the Sisters of the Stair", trope: "the warrior nuns", acts: [1], want: "her back up the holy stair on her knees", glance: "armoured nuns in starched white headdresses as wide as their shoulders over black plate, with a real church door for a shield, a long sword, a string of beads and a hand bell" },
  priests: { name: "the Wrights", trope: "the machine priests", acts: [1], want: "her wheels: every wheel is holy, and hers are unblessed", glance: "soot-black hoods with two round glass lenses, iron bodies under the robes, a spoked wheel strapped to the back, cutters as long as a man, and smoking censers on chains" },
  // The glance is the trope's free parts (research grimdark.md, the armoured knights' row: a giant in plate with the face
  // hidden, a squad that moves as one) and none of LN281's cues (the T2 referee's finding 4). Broad, for the trope's
  // weight (LN519, LN553). They fight in Act 1 only, and ride in Velvet's drop ship in the secret ending.
  knights: { name: "the Unbending", trope: "the armoured knights of a fanatic empire", acts: [1], want: "her standing still: nothing in the city moves without orders", glance: "giants as broad as a church door in black powered armour: shoulder plates larger than their helmets with the white tower of their order on them, candle wax run down over both from people who took them for statues, a power pack with two round vents, a huge square gun, and a hammer as long as a man with pale arcs round its head; they move as one and turn slowly" },
  // LN520: a long straight blade on a steel pole. It scrapes a mark off stone, or a skater off a floor, so the joke of their
  // polish stays and what they hold is a weapon. Stoppers and rope are what they fit to a spot, never what they fight with.
  // Nothing on them is lit: the research's row xenos-29 gives green-lit machines to the theme's metal dead.
  keepers: { name: "the Collector's Attendants", trope: "the skeletal metal undead", acts: [1, 2, 3], want: "her off whatever their lord has acquired, and her wheel marks polished out", glance: "dark steel skeletons, long straight blades, a coil of red rope over one shoulder, a paper label round the neck" },
  brutes: { name: "the Greedyguts", trope: "the green brutes", acts: [2], want: "to eat her", glance: "huge, black-green and without a neck, each with an iron lower jaw beaten out of whatever he won it with, a meat hook on a chain, and the manhole cover he eats off" },
  swarm: { name: "the Teeming", trope: "the devouring swarm", acts: [2], want: "the ground she is standing on, and her with it", glance: "pale loaves of ringed shell in their thousands, no eyes, a man's worn teeth, and dust where there was a street" },
  debtors: { name: "the Bought", trope: "the mutants: what the gods' price looks like when it lands", acts: [2], want: "to hand her one of their debts, since the gods do not mind who pays", glance: "skaters changed by what they bought: they hang in the air over their own boards, a sandbag roped to each ankle, fingers a joint too long, eyes with no white" },
  privateers: { name: "the Licensed", trope: "the licensed privateers", acts: [2], want: "her loot, with a licence", glance: "a licence of parchment worn from chin to knee over armour, with a seal as big as a plate, and a pistol with an axe blade under the barrel" },
  // LN553: no mask, net or belt of trophies (the research's row xenos-89). He takes wheels.
  hunter: { name: "the Huntsman", trope: "the trophy hunter", acts: [2], want: "the wheels of the fastest thing left on the world, for his coat", glance: "a tall bareheaded man in a coat of mail made of skate wheels, with a net and a long knife" },
  // The rest of his steel dead, each built again for one job: his doors, his guns, and whatever fetches the iron home.
  troupe: { name: "the Collector's Guard", trope: "the skeletal metal undead, built for one job each", acts: [3], want: "her off his ground", glance: "squat steel skeletons whose arms are the two plates of a press, and others on one knee behind a gun longer than they are" },
  // Whoever was in a battle when the Collector took it: he stopped them, and put them behind glass with it.
  preserved: { name: "the Preserved", trope: "the exhibits: battles stopped dead in glass cases", acts: [3], want: "nothing of hers: they go on with what they were stopped in, and she is what stands before them", glance: "a brass museum label on the chest, dust all over, and splinters of glass on helmet and shoulders" },
  turncoats: { name: "the Oathless", trope: "the traitor knights", acts: [3], want: "her signed up to the gods, as they are", glance: "the same powered armour gone bad: split down the front and riveted back crooked, the tower scratched out of the shoulder plate, spikes on every rim, a sword with teeth run through a stack of papers, and a pen" },
  seers: { name: "the Forewarned", trope: "the space elves", acts: [3], want: "her turned back, from an end they have already seen", glance: "tall and narrow, in ash-blue plates under closed helms of horn without eyeholes, with long thin glaives and a clean bandage where she is going to hit them" },
  // The undercity's (the owner's "cosmic horror shit from the 80s", above `a1-under-robe`): the Teeming too, the old ones
  // that have lived under the city for longer than anybody knows. Every NO SKATING sign in the city is theirs.
  undercity: { name: "the Teeming", trope: "the cosmic horror under the city", acts: [1], want: "her to stop: they eat the time of people who wait, and get nothing from somebody who is having fun", glance: "pale, blind, ringed with shell, too many long arms, and everything round them gone old" },
  // They come wherever a debt lands, in any act (T3's), and sit along the Last Park's rails (7.4; whom for is the rules').
  collectors: { name: "the dark gods' daemons", trope: "the daemons, each of its own god's kind", acts: [1, 2, 3, 4], want: "what she owes", glance: "a red swordsman with no skin and somebody's knee pads on his belt; a grey-green one-eyed devil in bandages with an arm out for a friend; a dancer as white as wax with a crab's claw; a pink barrel that is all mouth and hands" },
} as const satisfies Readonly<Record<string, Party>>;

export type PartyId = keyof typeof parties;

// ---- 3.2 The four dark gods (LN624) ------------------------------------------------------------------------------------

/** A kind of trick, which is also the key of its god (LN600: grab is Hands). */
export type Kind = "spin" | "grind" | "flip" | "hands";

/** A dark god: its kind of trick is its id, so its name changes in one place. */
export type God = {
  /** The name old skaters gave it, in a word every skater uses. */
  readonly name: string;
  /** What it is: the owner's domain for its kind (LN624), under no name of the theme's setting. */
  readonly is: string;
  /** Its shape in the dark at an offer. Its sign is its kind's symbol, which T6 draws (LN617): it has no other. */
  readonly shape: string;
  /** What a blessing of its does to her body for as long as she holds it, small and never gory (LN577). */
  readonly change: string;
  /** Who bought from it through the villain, by role, and what. */
  readonly bought: { readonly by: string; readonly what: string };
};

// LN624 (2026-12-19): the owner's pairing of kinds and domains, kept; the four he named stay out of the game (LN266,
// LN274). No god has a colour, a number, a star or a mark on a body: the research keeps those for the theme's four.
export const gods = {
  // Cracks and no cut: a cut lengthwise on an arm reads as somebody who has hurt herself (the owner's side, 24 December 2026, ADDENDUM-424).
  spin: { name: "the Carver", is: "the god of slaughter, who likes things cut", shape: "a long, thin shape with too many edges, like knives hung on a rack", change: "fine forking cracks over one hand and up the arm to the shoulder, as in old glaze, and black", bought: { by: "boss-1", what: "the Pay Wagon's cannon" } },
  grind: { name: "the Scab", is: "the god of rot, who outlasts everything", shape: "a heavy, slow shape crusted like old plaster, that never moves", change: "a grey crust over one elbow and one knee, as hard as plate", bought: { by: "boss-3", what: "the heave in the Deep End's floor" } },
  flip: { name: "the Kick", is: "the god of excess, who never has enough", shape: "a shape that never keeps still, all bright eyes", change: "no white is left in her eyes, and she cannot keep her feet still", bought: { by: "boss-2", what: "the cleaver" } },
  hands: { name: "the Catch", is: "the god of schemes, who deals", shape: "many long hands reaching out of the dark, each holding something out", change: "her fingers grow a joint too long, and her grip will not let go", bought: { by: "villain", what: "never to fall, long ago; it keeps Her Highness in her" } },
} as const satisfies Readonly<Record<Kind, God>>;

// ---- 6.1 What each fight is on the zine's page -----------------------------------------------------------------------

/** The shape of the spot a fight is skated at, drawn beside it on the page (L23). */
export type SpotShape = "stairs" | "rail" | "ledges" | "bowl" | "ramp" | "gap" | "floor";

/** What a cold open or a pool scene is on the page (6.1): a Fight or a Hard fight, whose fight it is, and its spot. `under`: it stands on the undercity's side road alone. */
export type PageStop = { readonly stop: "fight" | "hard-fight"; readonly party: PartyId; readonly spot: SpotShape; readonly under?: true };

export const page: Readonly<Record<string, PageStop>> = {
  "a1-first-boots": { stop: "fight", party: "conscripts", spot: "stairs" },
  "a1-new-boots": { stop: "fight", party: "conscripts", spot: "stairs" },
  "a1-first-shrine": { stop: "fight", party: "priests", spot: "stairs" },
  "a1-first-bell": { stop: "fight", party: "nuns", spot: "stairs" },
  "a1-sacks": { stop: "fight", party: "conscripts", spot: "ledges" },
  "a1-pilgrims": { stop: "fight", party: "nuns", spot: "stairs" },
  "a1-knees": { stop: "fight", party: "nuns", spot: "stairs" },
  "a1-hung": { stop: "fight", party: "priests", spot: "rail" },
  "a1-rite": { stop: "fight", party: "priests", spot: "ledges" },
  "a1-poster": { stop: "fight", party: "officers", spot: "ramp" },
  "a1-bells": { stop: "fight", party: "conscripts", spot: "ramp" },
  "a1-curfew": { stop: "fight", party: "nuns", spot: "rail" },
  "a1-shares": { stop: "fight", party: "priests", spot: "ramp" },
  "a1-example": { stop: "hard-fight", party: "officers", spot: "ledges" },
  "a1-walker": { stop: "hard-fight", party: "priests", spot: "rail" },
  "a1-orders": { stop: "hard-fight", party: "knights", spot: "stairs" },
  "a1-again": { stop: "fight", party: "conscripts", spot: "rail" },
  "a1-marble": { stop: "fight", party: "keepers", spot: "floor" },
  "a1-label": { stop: "fight", party: "keepers", spot: "rail" },
  "a1-statue": { stop: "fight", party: "keepers", spot: "bowl" },
  "a1-bridge": { stop: "fight", party: "knights", spot: "gap" },
  "a1-under-robe": { stop: "fight", party: "undercity", spot: "bowl", under: true },
  "a1-under-safety": { stop: "fight", party: "undercity", spot: "ramp", under: true },
  "a1-under-hush": { stop: "fight", party: "undercity", spot: "ledges", under: true },
  "a1-under-last": { stop: "hard-fight", party: "undercity", spot: "bowl", under: true },
  "a2-first-scouts": { stop: "fight", party: "brutes", spot: "ramp" },
  "a2-first-swarm": { stop: "fight", party: "swarm", spot: "ramp" },
  "a2-trench": { stop: "fight", party: "brutes", spot: "ramp" },
  "a2-seal": { stop: "fight", party: "privateers", spot: "ledges" },
  "a2-bigger": { stop: "fight", party: "privateers", spot: "rail" },
  "a2-bowl": { stop: "fight", party: "keepers", spot: "bowl" },
  "a2-air": { stop: "fight", party: "debtors", spot: "bowl" },
  "a2-debt": { stop: "fight", party: "debtors", spot: "ramp" },
  "a2-gravy": { stop: "fight", party: "brutes", spot: "rail" },
  "a2-fees": { stop: "fight", party: "privateers", spot: "stairs" },
  "a2-larder": { stop: "fight", party: "brutes", spot: "ledges" },
  "a2-hunt": { stop: "hard-fight", party: "hunter", spot: "floor" },
  "a2-pots": { stop: "fight", party: "brutes", spot: "bowl" },
  "a2-rubble": { stop: "fight", party: "keepers", spot: "stairs" },
  "a2-gap": { stop: "fight", party: "conscripts", spot: "gap" },
  "a2-road": { stop: "hard-fight", party: "swarm", spot: "floor" },
  "a3-first-brooms": { stop: "fight", party: "keepers", spot: "ledges" },
  "a3-first-play": { stop: "fight", party: "troupe", spot: "ramp" },
  "a3-ledges": { stop: "fight", party: "keepers", spot: "ledges" },
  "a3-seen": { stop: "fight", party: "keepers", spot: "rail" },
  "a3-masks": { stop: "fight", party: "seers", spot: "floor" },
  "a3-ditch": { stop: "fight", party: "keepers", spot: "ramp" },
  "a3-review": { stop: "fight", party: "troupe", spot: "floor" },
  "a3-hook": { stop: "fight", party: "keepers", spot: "rail" },
  "a3-blind": { stop: "fight", party: "seers", spot: "ledges" },
  "a3-next": { stop: "fight", party: "troupe", spot: "bowl" },
  "a3-bids": { stop: "fight", party: "keepers", spot: "gap" },
  "a3-private": { stop: "hard-fight", party: "keepers", spot: "ramp" },
  "a3-oath": { stop: "hard-fight", party: "turncoats", spot: "bowl" },
  "a3-early": { stop: "fight", party: "collectors", spot: "floor" },
  "a3-rewrite": { stop: "fight", party: "troupe", spot: "ramp" },
  "a3-lost": { stop: "fight", party: "preserved", spot: "gap" },
  "a3-famous": { stop: "fight", party: "keepers", spot: "stairs" },
};
