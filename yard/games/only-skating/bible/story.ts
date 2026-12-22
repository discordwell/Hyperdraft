// The story as data (DESIGN 6.2, 8.1): what stage T2 decided in round 4, written from
// `docs/yard/only-skating/story/synthesis.md`. The story checks of `packages/lint/src/story` read it
// (harness/checks/story/). Section numbers are synthesis.md's.
//
// Round 4 (2026-12-19) is the owner's send-back (LN577, LN578, LN613, LN614, LN620 to LN622, LN624, LN629). He liked the
// intro and the story of the three acts, so they stand, and every key of theirs stands, since the pack and the client
// read the bible by key. What changed:
// - Scuff is a grown woman in her twenties, small and slight, and Velvet is a woman (LN629): nobody says "kid".
// - The story hangs together (LN578; synthesis 1): Velvet sells to whoever is in Scuff's way and says so, the rule that
//   put every debt let go on Velvet is gone, every fight opens on words, and the lord's purchase comes due.
// - Four dark gods, one a kind of trick (LN624), in `gods` at the foot of this file, keyed by kind. Their lines are in
//   `strings`: an offer and its refusal by act, since each act has its god, and a blessing taken by its god's kind.
// - Act 4, *Private Collection* (LN613, LN614, LN620, LN621): a Rest, the Last Park, Velvet, and the thing in her.
// - Two endings (LN622): *Down at Last*, and the secret one, *Free and Clear*. Act 3's old ending is its closing.
//
// T7 round 5 (2026-12-20), the slice, read every line it shows aloud (LN494, LN578). It mends what T2's referee left
// for the cold read (LN631) and one picture that did not hang together, each at its scene: a1-home, a2-home, a2-late,
// a4-open, a4-free. The Last Park's note names no account for its Bailiffs, which is the rules' fork (LN633).
//
// Every key here names a role, never the title, the hook or a person's name, so a name changes in one place: people
// are roles (`player`, `mentor`, `villain`, `tagalong`, `chaser`, `boss-1`, `sellers`, `holder`), facts are the part
// they play (`hook.goal`, `want.loot`, `price.later`, `turn.cost`), scenes are act and slot, parties are their tropes
// (`conscripts`, `brutes`, `keepers`), and the gods are their kinds of trick (`spin`, `grind`, `flip`, `hands`).
// `test/story.test.ts` reads the title from the manifest and fails on any key that carries one of its words or a word
// of a cast member's name.
//
// Every line is held to docs/yard/harness/WORDS.md and to the game's voice page (docs/yard/only-skating/words/VOICE.md):
// what its speaker would say to the person in front of them, one thing a sentence, no saying, and no line written so
// that a fact is in it. A scene's `states` is what its picture or its talk makes plain. A way in or out with no words is
// one its picture carries: its `when` says what the picture shows, and is a note for whoever draws it, never text on a
// screen. Most ways out are pictures, so nobody has the last word after every fight. Every way in is words, since the
// pack places one line a fight (LN548): a spoken line, or a note in the zine in an old skater's hand.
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
// two are offered at the pump room (`a4-rest`, `gods/offer/act-4`), and Scuff says the eight in `a4-free`.
//
// 2026-12-19, LN580, the owner's example, loose, built first as given: the skater who can never touch the ground does
// tricks all the same and never lands one (`a4-free`, its second picture).
// 2026-12-19, LN622, the owner's instruction, kept: Velvet is redeemed in place of the last hit, the two kiss, and she
// is last seen in a naval officer's coat flying a drop ship that carries the armoured knights to battle (`a4-free`).
//
// 2026-12-13, LN259, the owner's word, kept: "booty". The Levy say it in earnest and mean her loot (`a1-call`).
// 2026-12-13, LN262, the owner's words, kept: "never ends well". Wheels says them in the intro's third picture.
// 2026-12-13, LN258, the owner's words, kept: "only Skating". They are the title, and Scuff says them once (`a1-mid`).
//
// LN266, LN270, LN274: every name here is the game's own. The theme's parties are read as roles and wants.

import type { Bible, Line, Optional, Scene, Speaker } from "../../../packages/lint/src/story/types.ts";

const say = (by: Speaker, text: string, more: Omit<Line, "by" | "text"> = {}): Line => ({ by, text, ...more });
/** A way in or out that the picture carries, with no words. */
const shown = (when: string): Line => ({ by: "narrator", text: "", when });
/** A note in the zine, in an old skater's hand: the way in of a spot. */
const note = (text: string): Line => ({ by: "narrator", text, when: "the zine's note on this spot, in an old skater's hand" });
const meet = (...people: readonly (readonly [string, Speaker])[]) => people.map(([person, by]) => ({ person, by }));
/**
 * A spot's optional trick: it says what it pays, and pays at once (B5.14-optional-pays). Each is a thing done, never a
 * thing avoided, so T3 can count it in the line (the engine's optional step is a count of symbols).
 */
const trick = (name: string, kind: Optional["pays"][number]["kind"]): Optional => ({ name, pays: [{ kind }] });

/** A pool piece: a fight at a spot, with its way in and its way out (L111). On the page it is a Fight. */
const fight = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  key, act, day, title, slot: "pool", opening, close, fight: true, ...more,
});
/** On the page it is a Hard fight. */
const hard = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  ...fight(key, act, day, title, opening, close, more), slot: "elite",
});
/** It comes only after the piece it follows has closed (L14). */
const after = (first: string, s: Scene): Scene => ({ ...s, slot: "follow-up", follows: first });

// ---- 4. The cast ---------------------------------------------------------------------------------------------------

const cast: Bible["cast"] = [
  // LN629: a grown woman in her twenties, small and slight. Nobody calls her a kid.
  { id: "player", name: "Scuff", role: "detective", want: "to skate the Deep End", fear: "being stopped: in a line, in a pen, in a pot", voice: ["I'm going to skate it."] },
  { id: "mentor", name: "Wheels", role: "ally", want: "to see somebody skate the Deep End", fear: "Scuff taking what she took", voice: ["It never ends well."] },
  // The dark gods' saleswoman (LN629: a woman). She sells to whoever is in Scuff's way, and is fought in Act 4.
  { id: "villain", name: "Velvet", role: "villain", want: "to come down and land, once", fear: "the dark gods losing interest in her", voice: ["I can make it so you never fall again, if you want."] },
  { id: "tagalong", name: "Nibs", role: "ally", want: "a go on a board", fear: "the Cook's pot", voice: ["I'm not going to eat you."] },
  // The Levy's sergeant. He never jokes and never catches her.
  { id: "chaser", name: "Sergeant Tolley", role: "recurring", want: "to hand in one full sack, once", fear: "going home empty-handed again", voice: ["And I have an order for your booty, miss."] },
  { id: "boss-1", name: "Colonel Grimshaw", role: "boss", gone: "a1-close", want: "his men paid before they turn on him", fear: "his own men", voice: ["You're their wages."] },
  // Renamed from "Gristle the Cook" at T7 (LN282; the T2 referee's finding 7: a 2016 animated film's King Gristle leads
  // a kind that eats the small heroes). Both names are searched and judged in the research's names/searched.json.
  { id: "boss-2", name: "Suet the Cook", role: "boss", gone: "a2-close", want: "dinner in the pot before the camp eats the cook", fear: "an empty pot", voice: ["Then you'll do for a starter."] },
  // The collector (LN261, LN270): a name and a design of his own. He keeps ground, and nothing alive.
  { id: "boss-3", name: "Lord Alabaster", role: "boss", want: "nothing he keeps ever touched", fear: "a mark", voice: ["Off my floor, please."] },
  // Four of them (LN624), each named in `gods` by its kind of trick, with no colour or number of its own. They sell,
  // and never chase. Their lines are in lower case.
  { id: "sellers", name: "the dark gods", role: "recurring", want: "a buyer, and something they have not seen", fear: "being bored for ever" },
  // What the gods keep in Velvet (LN620): it holds her up, and it is Act 4's true last boss. It speaks as they do.
  { id: "holder", name: "the Receiver", role: "boss", want: "Velvet back, and a skater to put in her place" },
  { id: "sweeper", name: "an Attendant", role: "recurring", want: "every surface left as it was found" },
  // The voices of one scene or a few, each met in the scene it speaks in.
  { id: "ranker", name: "a trooper", role: "minor" },
  { id: "priest", name: "a Wright", role: "minor" },
  { id: "nun", name: "a Sister of the Stair", role: "minor" },
  { id: "marshal", name: "the Provost", role: "minor" },
  { id: "deputy", name: "a Provost's man", role: "minor" },
  { id: "plated", name: "one of the Unbending", role: "minor" },
  { id: "scout", name: "a brute", role: "minor" },
  { id: "raider", name: "a Licensed privateer", role: "minor" },
  { id: "floater", name: "the floating man", role: "minor" },
  // Renamed from "one of the Owing" in round 2: a roguelike about debt, announced on Steam, is titled The Owing
  // (names/searched.json holds both names).
  { id: "restless", name: "one of the Bought", role: "minor" },
  { id: "hunter", name: "the Huntsman", role: "minor" },
  { id: "clown", name: "a Mummer", role: "minor" },
  { id: "turncoat", name: "an Oathless knight", role: "minor" },
  { id: "seer", name: "one of the Forewarned", role: "minor" },
  { id: "taker", name: "a Bailiff", role: "minor" },
  // Two who came to see the collection: one reviews it, and one hangs it.
  { id: "reviewer", name: "a critic", role: "minor" },
  { id: "hanger", name: "a picture framer", role: "minor" },
  // The undercity's: each keeps one petty rule of the Management's, and means it.
  { id: "robe", name: "Brother Many", role: "minor" },
  { id: "warden", name: "the Inspector", role: "minor" },
  { id: "hush", name: "Quiet Please", role: "minor" },
  { id: "refuser", name: "Old No", role: "minor" },
];

// ---- 3. The facts every run must see, each boss's reasons and the ties ---------------------------------------------

const facts: Bible["facts"] = [
  { id: "hook.goal", says: "Scuff is a skater in a city at war, and all she wants is to skate the Deep End, the oldest pool there is, on the far side of the war." },
  { id: "want.loot", says: "The Levy, the city's unpaid conscripts, want her loot, and they call it booty." },
  { id: "want.ground", says: "Lord Alabaster lifts every great skating ground out of the world to keep it untouched, and wants her off all of it." },
  { id: "want.meal", says: "The Greedyguts, the green brutes of No Man's Land, want to eat her." },
  // LN611: the feat that lets a debt go grows by act (6.5). The first home states Act 1's, before she can owe.
  { id: "price.later", says: "The dark gods give their power first and always collect later, unless she shows them a trick worth watching. In Act 1 that is an Ultimate, the top of one kind of trick as the 720 is spin's, or a Hat Trick of three kinds; each act after asks for more." },
  { id: "boss-1.harm", says: "By Colonel Grimshaw's order the Levy took Wheels's shop as the regiment's back pay.", harm: { by: "boss-1", to: "mentor" } },
  { id: "boss-1.why", says: "The Colonel has told his unpaid men that her loot is their back pay, and has parked the Pay Wagon in the only gate out of the city." },
  { id: "boss-1.tie", says: "The Pay Wagon runs on the gods' power, which Velvet sold the Colonel.", tie: { from: "boss-1", to: "villain", how: "staked by" } },
  { id: "boss-2.why", says: "Suet the Cook has promised his whole camp that she is dinner, and the camp sits across the only road to the dome." },
  { id: "boss-2.harm", says: "The Cook has carried Nibs off to the pot for refusing to bring her in.", harm: { by: "boss-2", to: "tagalong" } },
  { id: "boss-2.tie", says: "Velvet sold the Cook his glowing cleaver.", tie: { from: "boss-2", to: "villain", how: "staked by" } },
  { id: "boss-3.harm", says: "Lord Alabaster will have the Deep End filled with sand sooner than see it skated.", harm: { by: "boss-3", to: "player" } },
  { id: "boss-3.tie", says: "At the pool's edge the lord buys the gods' power from Velvet to keep her off his floor.", tie: { from: "boss-3", to: "villain", how: "staked by" } },
  { id: "turn.cost", says: "Velvet asked the dark gods never to let her fall, and the price is that she never lands: her wheels have not touched the ground since." },
  { id: "boss-3.price", says: "The gods take the one park Lord Alabaster never showed anybody, as the price of what he bought." },
  { id: "boss-4.harm", says: "Velvet sells the gods' power to everybody who stands in Scuff's way.", harm: { by: "villain", to: "player" } },
  { id: "boss-4.why", says: "The gods have told Velvet they will let her come down if she brings them Scuff, and she has brought her." },
  { id: "end.ridden", says: "Scuff skates the Deep End, and her line stays in it." },
];

// ---- 7.1 Act 1, Holy Ground ------------------------------------------------------------------------------------------

const act1: Scene[] = [
  // 8.1: three pictures, one or two lines each. Wheels says the owner's "never ends well" (LN262, 2026-12-13). The
  // armoured knights stand in the first, which every run sees (LN281). The third gives each god's name beside its kind's
  // sign, in the zine's margin, so every run sees which god is whose kind (LN624; the names are `gods`, at the foot).
  {
    key: "a1-intro", act: 1, day: 0, slot: "intro", title: "The Zine", fight: false,
    meets: meet(["player", "narrator"], ["mentor", "player"], ["sellers", "mentor"]),
    objects: ["obj.hook"], states: ["hook.goal"],
    lines: [
      say("narrator", "Everybody in this city is at war. Scuff would rather be skating.", { when: "the first picture: a black cathedral city under searchlights and far guns, a column of the Levy marching over a bridge, a row of the Unbending standing on the wall as still as pillars, drop ships crossing the sky, and high above them all one small, slight woman on a handrail" }),
      say("mentor", "That's the Deep End, the oldest pool there is. It's on the far side of the war.", { when: "the second picture: her shop, boards on every wall, the zine held open on a hand-drawn pool with 720 painted up its far wall" }),
      say("player", "I'm going to skate it."),
      say("mentor", "If something in the dark offers to help you, say no. It never ends well.", { when: "the third picture: the whole road as a page of the zine, with four blots of black ink in its margins, each in the shape of one kind of trick's sign, with DON'T written over it and a name beside it in an old skater's hand: the Carver by spin's, the Scab by grind's, the Kick by flip's, the Catch by Hands'" }),
    ],
  },
  // LN259 (2026-12-13): the owner's word, in a sergeant's mouth, in earnest. Nobody on screen laughs.
  {
    key: "a1-call", act: 1, day: 0.5, slot: "call", title: "Back Pay", fight: false,
    meets: meet(["chaser", "chaser"], ["boss-1", "chaser"]), states: ["want.loot", "boss-1.harm"],
    lines: [
      say("chaser", "By order of Colonel Grimshaw, everything in this shop is the regiment's back pay.", { when: "at the shop door, reading from a paper, with the Levy behind him holding empty sacks" }),
      say("chaser", "And I have an order for your booty, miss."),
      say("player", "My what?"),
      say("mentor", "He means your bag. Go out the back. I'll find you."),
    ],
  },
  // The cold opens: a run sees one. Three parties, three wants.
  { key: "a1-first-boots", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "Boots on the Stair", fight: true,
    opening: say("chaser", "There she goes! Get the bag, lads!"),
    close: shown("The troopers lie in a heap at the foot of the stairs, their sacks still empty.") },
  // The first fight a new player ever has, in place of the three: two troopers, and a turn before they start.
  { key: "a1-new-boots", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "New Boots", fight: true,
    meets: meet(["ranker", "ranker"]),
    opening: say("ranker", "Hang on! These boots are new!"),
    close: say("player", "Nice boots.", { when: "over her shoulder" }) },
  { key: "a1-first-shrine", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "Wrights at the Bottom", fight: true,
    meets: meet(["priest", "priest"]),
    opening: say("priest", "Those wheels aren't blessed! Bring them to the shrine!"),
    close: shown("The Wrights carry off a pram's wheels instead.") },
  { key: "a1-first-bell", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "The Morning Bell", fight: true,
    meets: meet(["nun", "nun"]),
    opening: say("nun", "No wheels on the holy steps!"),
    close: say("player", "Sorry, Sister!", { when: "over her shoulder" }) },
  // 6.4: home. The villain is met here on every run, and names the way out by its best-known example before she owes
  // anything (LN523: "like a seven-twenty" is one of a class). The first hint at the turn, with its cover. Nothing said
  // here speaks of the stash, so the scene reads whichever side of the run's opening choice it plays on (ask
  // T7-home-order); the gods make their own offer there (`gods/offer/act-1`).
  {
    key: "a1-home", act: 1, day: 1.5, slot: "office", title: "The Stash", fight: false,
    meets: meet(["villain", "mentor"]), states: ["price.later"],
    lines: [
      // T7 r5 (LN631, finding 2): she sits on her board, so the fourth line's wheels above the iron are in the same picture.
      say("villain", "Nice line down the steps.", { when: "a tall woman in a long black velvet coat, sitting on her board on the oldest rail in the city; her shadow on the wall behind her is bigger than she is" }),
      // T7 r5 p1 (first-timer 4, looker-rules 8; LN578): the scene plays after the stash's first offer, and "Don't buy
      // anything off her" warned of a choice already made. Said so it holds on either side of it.
      say("mentor", "That's Velvet. She sells for the dark gods. Whatever you get off her, you pay for."),
      say("villain", "They always collect. They only let you off if you show them something good, like a seven-twenty."),
      say("player", "How are you doing that?", { when: "her wheels are a finger's width above the iron, and nothing holds them up", hint: { cover: "Velvet: \"Practice.\"" } }),
      say("villain", "Practice."),
    ],
  },
  // The collector, on every run: he lifts the ground she is standing on. She says the title once, as she would. The
  // knights go up with the square, since nobody ordered them off it.
  {
    key: "a1-mid", act: 1, day: 6, slot: "midpoint", title: "The Lift", fight: false,
    meets: meet(["sweeper", "sweeper"], ["boss-3", "sweeper"]), states: ["want.ground"],
    opening: say("sweeper", "This square has been acquired by Lord Alabaster, miss. Could you lift your feet a moment?", { when: "hanging a velvet rope round the best ledges in the city, as chains come down out of the smoke; a squad of the Unbending stands at the far side of the square, as still as pillars" }),
    lines: [
      say("boss-3", "Please get off. You're standing on my collection.", { when: "from a gallery in the smoke above, as the whole square lifts out of the street with her on it" }),
      say("player", "I'm not taking anything. I'm only skating it."),
      say("boss-3", "Your wheels are wearing it away."),
    ],
    close: shown("She rides off the rising edge onto the roofs. The square goes up into the smoke on its chains with the knights still standing on it, and where it stood there is a square hole."),
  },
  // The boss's reason, in his own mouth, and who sold him the wagon's power, in the picture.
  {
    key: "a1-late", act: 1, day: 10, slot: "late", title: "The Gate", fight: false,
    meets: meet(["ranker", "ranker"]), names: { people: ["boss-1", "villain"] }, states: ["boss-1.why", "boss-1.tie"],
    opening: say("boss-1", "Men! That skater is carrying your back pay! Bring it to me and you'll all be paid in full!", { when: "from the top of the Pay Wagon, a strongbox on tracks with a cannon on it, parked in the only gate out of the city, to the whole Levy drawn up before it; two of the Unbending stand either side of the gate" }),
    lines: [
      say("ranker", "He said that last year."),
      say("player", "Why is his wagon glowing?", { when: "a crack of dark light runs along its cannon, in the shape of the sign the zine draws for spin, and a woman in a velvet coat is skating away from it without a sound" }),
      say("mentor", "Velvet's sold him something."),
    ],
    close: shown("The Colonel climbs down into the wagon's hatch, and its cannon swings round to face the street."),
  },
  {
    key: "a1-boss", act: 1, day: 12, slot: "boss", title: "The Pay Wagon", fight: true,
    names: { people: ["boss-1"] },
    opening: say("boss-1", "My men haven't been paid since they were drafted. You're their wages.", { when: "from the hatch" }),
    lines: [
      say("player", "I've got a board and a zine."),
      say("boss-1", "Then they'll have the board."),
      say("ranker", "There's nothing in it, sir.", { when: "as it closes, looking into the strongbox of the wagon on its side" }),
    ],
    close: say("boss-1", "Shut it before the men see."),
  },
  // 8.2: the closing. The wagon lies on its side in the gate; the sergeant goes after her anyway.
  {
    key: "a1-close", act: 1, day: 13, slot: "cutscene", title: "Through the Gate", fight: false,
    names: { people: ["boss-1"] },
    lines: [
      say("player", "That's the best skatepark I've ever seen.", { when: "past the Pay Wagon on its side, with the Colonel sitting on it, and through the gate: trenches, craters and a broken flyover, to the horizon" }),
      say("mentor", "That's a war."),
      say("chaser", "She's gone through the gate with the booty. Fall in, lads. We're going after her.", { when: "on the gate steps, with the sacks still empty" }),
      shown("The gatehouse at night, Scuff asleep against her bag. Far off across the craters, the smoke of cooking fires."),
    ],
  },

  // ---- the pool (14): every piece is a fight at a spot ----
  fight("a1-sacks", 1, 2, "Pressed Men",
    say("ranker", "Hand over the bag, miss."),
    shown("The sacks are still empty."),
    { meets: meet(["ranker", "ranker"]) }),
  fight("a1-pilgrims", 1, 2, "The Holy Stair",
    note("This is the longest stair in the city. Don't stop on the way down."),
    shown("One Sister is left at the top, ringing her hand bell for the others."),
    { optional: trick("Clear the whole stair in one", "card") }),
  after("a1-pilgrims", fight("a1-knees", 1, 3, "Sisters on the Stair",
    say("nun", "You came down our stair on wheels. You'll go back up it on your knees."),
    shown("She is at the bottom, and the Sisters are still at the top."),
    { meets: meet(["nun", "nun"]) })),
  fight("a1-hung", 1, 2, "The Wrights' Shrine",
    note("The Wrights keep a shrine of old wheels in here. Keep yours out of sight."),
    shown("A hall of wheels hung like bells, every one of them ringing."),
    { optional: trick("Grind the shrine's rail from end to end", "gold") }),
  fight("a1-rite", 1, 4, "Wrights",
    say("priest", "Give us those wheels. We'll bless them."),
    say("player", "Get your own!", { when: "already gone" }),
    { meets: meet(["priest", "priest"]) }),
  // "Booty" in print, once, because the call said it first.
  fight("a1-poster", 1, 3, "Wanted",
    say("deputy", "That's her off the poster! Stop, in the Colonel's name!", { when: "under a poster on every pillar: a bad drawing of her, and REWARD: HER BOOTY" }),
    shown("One poster has a moustache drawn on it, and a whistle lies on the ground."),
    { meets: meet(["deputy", "deputy"]), optional: trick("Ride the wall over every poster", "card") }),
  // The owner's tip (B5.14-optional-list): the Unbending hear the bells, and their hard fight pays more if she takes it.
  // Where she can no longer reach them, the tip pays a little coin (LN549).
  fight("a1-bells", 1, 4, "The Bell Tower",
    note("There's a ramp of old bells at the top of this tower. Ring them all on your way down."),
    shown("One bell is still swinging."),
    { optional: trick("Ring every bell on the way down", "tip") }),
  fight("a1-curfew", 1, 3, "After the Bell",
    say("nun", "That was the last bell, miss. Nobody is out after the last bell."),
    say("player", "You're out."),
    { meets: meet(["nun", "nun"]) }),
  fight("a1-shares", 1, 4, "Fair Shares",
    say("priest", "The wheels are ours. The boys can have the rest of her."),
    shown("The troopers and the Wright are arguing over an empty bag."),
    { meets: meet(["priest", "priest"]) }),
  hard("a1-example", 1, 4, "The Provost",
    say("marshal", "Watch closely, men. This is what happens to anyone who runs.", { when: "to the troopers watching from a bridge" }),
    shown("The troopers on the bridge are very quiet."),
    { meets: meet(["marshal", "marshal"]) }),
  hard("a1-walker", 1, 5, "The Walking Cathedral",
    note("This one gets up and walks. Its organ pipes make a quarter pipe."),
    shown("The cathedral sits back down."),
    { optional: trick("Hit every pipe", "card") }),
  hard("a1-orders", 1, 5, "The Unbending",
    say("plated", "Halt. You have no orders to be on this stair."),
    shown("The knight is still turning round."),
    { meets: meet(["plated", "plated"]) }),
  after("a1-sacks", fight("a1-again", 1, 7, "Pressed Men Again",
    say("chaser", "That's her. She's still got the bag."),
    shown("The sergeant folds his order back into his coat."))),
  // The collector's people, after the lift: they rope off whatever she skates well. Their polish is the light of a blade.
  fight("a1-marble", 1, 7, "The Nave",
    say("sweeper", "This nave has been acquired, miss. Would you step off the marble, please?", { when: "on a floor of black marble" }),
    shown("Her wheel marks cross the marble, and an Attendant is already on its knees, polishing them out with the lit blade of its staff."),
    { optional: trick("Cross the whole nave on one push", "heal") }),
  fight("a1-label", 1, 8, "Spoken For",
    say("sweeper", "This rail is spoken for, miss. We're fitting the stoppers now."),
    shown("One brass stopper lies on the ground, bent.")),
  fight("a1-statue", 1, 7, "The Statue",
    say("sweeper", "We're only here for the statue, miss. The gentleman in front of it isn't part of it."),
    shown("The Attendant hangs a rope round the knight as well."),
    { meets: meet(["sweeper", "sweeper"]) }),
  fight("a1-bridge", 1, 8, "The Closed Bridge",
    say("plated", "This bridge is closed by order. Turn round."),
    shown("She lands on the far side of the gap, and the knight is still facing the other way."),
    { meets: meet(["plated", "plated"]) }),
];

// ---- Act 1's undercity: the storm drain under the square, a side road she can choose --------------------------------
//
// The owner, by voice, on the undercity: "the most gnarly cosmic horror shit from the 80s and all of it is out to get you
// because they all hate fun. [...] You just have to have a creepy-ass robed alien humanoid that's made of fucking worms,
// okay?" Brother Many is that one, and the first thing down there on every run. The rest are his colleagues: municipal,
// polite, and wrong. No war reaches here, and nobody wants her loot; they want her to stop.

act1.push(
  fight("a1-under-robe", 1, 4, "Brother Many",
    say("robe", "Do stop, dear. You're upsetting my face.", { when: "in an ochre robe, in the green light at the far end of the storm drain; there is no face in his hood, only what is standing in for one" }),
    say("player", "Ew. Ew. Ew.", { when: "shaking out her shoes" }),
    { meets: meet(["robe", "robe"]) }),
  fight("a1-under-safety", 1, 5, "Health and Safety",
    say("warden", "Wheels are a hazard. So are knees. We'll be taking both.", { when: "ticking a box, with every eye he has on her" }),
    shown("On the form, in every box, a wheel mark."),
    { meets: meet(["warden", "warden"]) }),
  fight("a1-under-hush", 1, 5, "The Reading Room",
    say("hush", "Shh.", { when: "one long finger held up where a mouth would be" }),
    shown("Far down the drain a trolley of wet books goes over, one at a time, for a long while."),
    { meets: meet(["hush", "hush"]) }),
  hard("a1-under-last", 1, 8, "Old No",
    say("refuser", "No.", { when: "filling the whole drain, under every NO SKATING sign there has ever been" }),
    say("player", "Yes."),
    { meets: meet(["refuser", "refuser"]) }),
);

// ---- 7.2 Act 2, No Man's Land ---------------------------------------------------------------------------------------

const act2: Scene[] = [
  // 8.2: the opening. It names the boss and what he has promised, and a lifted crater crosses the sky in its picture.
  {
    key: "a2-open", act: 2, day: 0, slot: "cutscene", title: "The Dinner Pot", fight: false,
    meets: meet(["tagalong", "tagalong"], ["boss-2", "tagalong"]), states: ["want.meal"],
    lines: [
      say("tagalong", "I'm Nibs. I'm not going to eat you. Can I have a go on your board?", { when: "a young brute, twice her size, climbing out of a trench; far off a pot as big as a house is being banged like a gong, a whole crater hangs in the sky on chains, and drop ships go over in the flare light" }),
      say("player", "Who's banging that pot?"),
      say("tagalong", "That's Suet the Cook. He's told the whole camp you're dinner."),
    ],
  },
  { key: "a2-first-scouts", act: 2, day: 1, slot: "cold-open", group: "a2-first", title: "Scouts", fight: true,
    meets: meet(["scout", "scout"]),
    opening: say("scout", "Oi! It's the dinner!"),
    close: shown("The scouts lie in a heap at the bottom of the ramp.") },
  { key: "a2-first-swarm", act: 2, day: 1, slot: "cold-open", group: "a2-first", title: "The Teeming", fight: true,
    opening: note("Something under here eats concrete. Keep moving."),
    close: shown("A ramp has been chewed down to half its size.") },
  // Home. The board that breaks is one off Wheels's cart, never Scuff's (LN283). Wheels's price, told once, as she
  // would tell it. The second hint, with its cover. T7 r5 (LN631, finding 1): the cover is Scuff's, who does not know
  // yet. Wheels knows Velvet never touches the ground (she says so at the pool), so a cover in her mouth read as a slip
  // or a lie; she says nothing to it, which is her fear (Scuff taking what she took).
  {
    key: "a2-home", act: 2, day: 1.5, slot: "office", title: "The Bunker", fight: false,
    names: { people: ["villain"] },
    lines: [
      // T7 r5 p1 (ask T5-story-seams; LN578): "I'll make you one out of a door." answered a board nobody had named.
      say("mentor", "He's eating my spare board. I'll make another one out of a door.", { when: "a bunker on the front; Nibs has stood on a board off Wheels's cart and snapped it in two, and is eating the half in his hand" }),
      say("tagalong", "What happened to your legs?"),
      say("mentor", "I asked the dark gods to make me fast. They took my legs for it."),
      say("tagalong", "A woman in a long coat went past last night. She didn't leave any tracks in the mud.", { hint: { cover: "Scuff: \"That'll be Velvet. She must have kept to the duckboards.\"" } }),
      say("player", "That'll be Velvet. She must have kept to the duckboards.", { when: "Wheels says nothing, and looks at the mud" }),
    ],
  },
  // The saleswoman sells to the boss in front of her, says why she sells (the story's largest "why?", synthesis 1), and
  // then offers her what she took herself. She knows Scuff's name, which nobody has told her. The third hint, with its
  // cover. Her shadow has horns in the firelight: the second picture of the thread that ends in the Last Park.
  {
    key: "a2-mid", act: 2, day: 6, slot: "midpoint", title: "The Cook's Fire", fight: false,
    names: { people: ["boss-2", "villain"] }, states: ["boss-2.tie", "boss-4.harm"],
    opening: shown("From the lip of a trench she watches Velvet hand the Cook a cleaver that glows with dark light; in the firelight Velvet's shadow on the trench wall has horns. Velvet sees her, waves, and drifts up beside her."),
    lines: [
      say("player", "You sold him that."),
      say("villain", "I sell to everybody in your way, Scuff. You'll come round."),
      say("player", "Do you ever actually skate?", { hint: { cover: "Velvet: \"I've done plenty of skating.\"" } }),
      say("villain", "I've done plenty of skating. I can make it so you never fall again, if you want."),
    ],
    close: shown("She drifts off along the trench without a sound, and leaves no tracks in the mud."),
  },
  // The harm, before the fight: the Cook takes Nibs, and she offers herself. T7 r5 (LN578): Nibs was last at the bunker
  // with her, so the picture says how he comes to be at the Cook's side: his brutes have brought him in.
  {
    key: "a2-late", act: 2, day: 10, slot: "late", title: "The Old Road", fight: false,
    names: { people: ["boss-2"] }, states: ["boss-2.why", "boss-2.harm"],
    opening: say("boss-2", "Nibs! Bring her here and you can eat first.", { when: "on the old highway in front of his camp, which sits across the only road to the dome; two of his brutes have brought Nibs in by the arms and stand him beside the Cook" }),
    lines: [
      say("tagalong", "No."),
      say("boss-2", "Then you'll do for a starter.", { when: "picking him up by his bib" }),
      say("player", "Put him down. I'm right here."),
    ],
    close: shown("The Cook carries Nibs off to the camp by his bib, and the brutes lay a long table across the road with a napkin at the head."),
  },
  {
    key: "a2-boss", act: 2, day: 12, slot: "boss", title: "Suet the Cook", fight: true,
    names: { people: ["boss-2"] },
    opening: say("boss-2", "Pot's boiling. In you get.", { when: "testing the glowing cleaver on his thumb, with Nibs hung over the pot by his bib" }),
    close: say("boss-2", "I'm starving.", { when: "sitting in the mud by the pot on its side, the cleaver's glow gone out, as Nibs climbs down" }),
  },
  // 8.3: the closing. The camp wanders off hungry, and the dome is on the horizon.
  {
    key: "a2-close", act: 2, day: 13, slot: "cutscene", title: "The Dome", fight: false,
    names: { people: ["boss-2", "boss-3"] },
    lines: [
      say("tagalong", "Can I come?", { when: "holding a door on four wheels, as the camp wanders off across the craters behind the Cook" }),
      say("player", "Bring your board."),
      say("mentor", "That's Lord Alabaster's dome. The Deep End's in there, with everything else he's taken.", { when: "at the end of the old highway: a dome as big as a city with a blue sky inside it, and lifted squares and craters going in on their chains" }),
    ],
  },

  // ---- the pool (11) ----
  fight("a2-trench", 2, 2, "The Long Trench",
    say("scout", "Here! It's the one the Cook wants!"),
    shown("The brutes run off down the trench the wrong way."),
    { meets: meet(["scout", "scout"]), optional: trick("Ride it to the far end", "card") }),
  fight("a2-seal", 2, 2, "The Licensed",
    say("raider", "I've got a licence to take anything in No Man's Land. That means your bag.", { when: "waving a stamped paper in one hand, with a cutlass in the other" }),
    shown("The licence blows away across the craters."),
    { meets: meet(["raider", "raider"]), lines: [say("player", "Who signed it?"), say("raider", "Never you mind.")] }),
  after("a2-seal", fight("a2-bigger", 2, 7, "More Licences",
    say("raider", "We've got a new licence. This one's bigger."),
    say("player", "Who signed this one?"),
    { meets: meet(["raider", "raider"]) })),
  // The collector's people, out on the front: they lift what she skates.
  fight("a2-bowl", 2, 3, "The Crater",
    say("sweeper", "This crater has been acquired, miss. We're lifting it today."),
    shown("The bowl goes up on its chains, with the Attendants still polishing her line off it."),
    { optional: trick("Carve the whole rim", "card") }),
  // What the gods' price looks like when it lands, on a skater. He warns her first. The Bought wear the gods' changes
  // before she does (3.3).
  fight("a2-air", 2, 3, "The Floating Man",
    say("floater", "I asked them for more air. Don't ask them for anything.", { when: "hanging in the air over a crater with his board under his feet, his fingers a joint too long, a crack of dark light in his board" }),
    shown("He is still up there, waving."),
    { meets: meet(["floater", "floater"]), optional: trick("Get high enough to hand him a can", "heal") }),
  // The owner's line from the other side: the gods do not mind who pays, so the Bought try to hand a debt on. It is
  // what their foe does in the fight (the push), and the picture shows his price whether or not the run owes.
  after("a2-air", fight("a2-debt", 2, 4, "The Bought",
    say("restless", "Take one of my debts. They don't mind who pays.", { when: "a skater who cannot stop moving, circling her, his eyes catching the dark light" }),
    shown("He goes off round the crater, still circling, and cannot stop."),
    { meets: meet(["restless", "restless"]) })),
  fight("a2-gravy", 2, 3, "Gravy",
    say("scout", "Hold her still, will you? I'll do the gravy.", { when: "to one of the Bought, who is sitting by his fire and wishes she were not" }),
    shown("The gravy boils over, and nobody is looking."),
    { meets: meet(["scout", "scout"]) }),
  fight("a2-fees", 2, 4, "Two Licences",
    say("raider", "He's licensed for this side of the trench. I've got the other."),
    shown("Both licences are in the trench, and both men are looking for them."),
    { meets: meet(["raider", "raider"]) }),
  fight("a2-larder", 2, 4, "The Larder",
    say("scout", "Cook says nobody eats till you're caught. So hold still."),
    say("player", "Go and eat something else!"),
    { meets: meet(["scout", "scout"]) }),
  hard("a2-hunt", 2, 5, "The Huntsman",
    say("hunter", "You're fast. Your wheels will look good on my string.", { when: "a string of skate wheels rattling at his belt" }),
    shown("The Huntsman walks off with his string of wheels, looking for something slower."),
    { meets: meet(["hunter", "hunter"]) }),
  // The owner's tip again. It points at a hard fight she can still reach (LN549): the Huntsman, who hears the pots go
  // over, or the Teeming, Grown, which the spilled pots draw. With neither in reach it pays a little coin. The Kitchen
  // stands from row 7 and the Huntsman from row 5, so a tip at him alone could point behind her (the T2 referee's
  // tuning 4 of round 2; mended in round 3).
  fight("a2-pots", 2, 7, "The Field Kitchen",
    say("scout", "Get the fire going, lads! Dinner's here!", { when: "stirring a pot as big as a house with a spit as long as a spear" }),
    shown("One pot is rolling away down the trench."),
    { meets: meet(["scout", "scout"]), optional: trick("Knock every pot over", "tip") }),
  fight("a2-rubble", 2, 7, "Acquired",
    say("sweeper", "Could you stop them eating that, please, miss? It has been acquired.", { when: "over a stair the Teeming are chewing, trying to hang a rope round it" }),
    shown("There is nothing left but the rope."),
    { meets: meet(["sweeper", "sweeper"]) }),
  // The sergeant has followed her through the gate. He never jokes. His question holds whatever she did to get past.
  fight("a2-gap", 2, 8, "The Flyover",
    say("chaser", "The order still stands, miss.", { when: "his section drawn up across the old flyover, which ends in mid-air behind them" }),
    say("chaser", "Is that hard, miss?", { when: "watching her go" }),
    { optional: trick("Jump the gap", "gold") }),
  hard("a2-road", 2, 9, "The Teeming, Grown",
    note("Something's eaten this road down to one board wide. Don't stop."),
    shown("Her wheel marks run down the strip.")),
];

// ---- 7.3 Act 3, the Deep End ----------------------------------------------------------------------------------------

const act3: Scene[] = [
  // 8.3: the opening. The lord's voice, from everywhere at once.
  {
    key: "a3-open", act: 3, day: 0, slot: "cutscene", title: "Please Keep Off", fight: false,
    names: { people: ["boss-3"] },
    lines: [
      say("boss-3", "You again, miss. Off my floor, please.", { when: "the dome's door, a hundred feet high; inside, under a painted blue noon, pools and plazas and stair sets stand on plinths behind ropes; his voice comes from everywhere at once" }),
    ],
  },
  { key: "a3-first-brooms", act: 3, day: 1, slot: "cold-open", group: "a3-first", title: "Attendants", fight: true,
    opening: say("sweeper", "Please step off the exhibit, miss."),
    close: shown("An Attendant polishes the spot where she was.") },
  { key: "a3-first-play", act: 3, day: 1, slot: "cold-open", group: "a3-first", title: "The Play", fight: true,
    meets: meet(["clown", "clown"]),
    opening: say("clown", "We're doing a play about you. You fall off at the end.", { when: "from a cart stage" }),
    lines: [say("player", "No I don't.")],
    close: shown("The Mummers bow to an empty hall.") },
  // Home. Where Wheels's own bargain came due, and the fourth hint, with its cover. Beside the top name somebody has
  // scratched the four kinds' signs twice over: the 8x4, for whoever looks, and no line points at it.
  {
    key: "a3-home", act: 3, day: 1.5, slot: "office", title: "The Wall", fight: false,
    names: { people: ["villain"] },
    lines: [
      say("mentor", "That's mine. I got this far once.", { when: "running her hand along a wall inside the door, where every skater who got this far scratched a name; beside the top name, the four kinds' signs are scratched twice over, in two rows" }),
      say("tagalong", "Did you skate it?"),
      say("mentor", "No. This is where they came for my legs."),
      say("player", "Velvet's name is at the very top.", { hint: { cover: "Wheels: \"She was the best skater I ever saw.\"" } }),
      say("mentor", "She was the best skater I ever saw."),
    ],
  },
  // The fifth hint, drawn, with its cover in the Attendant's mouth.
  {
    key: "a3-mid", act: 3, day: 6, slot: "midpoint", title: "The Exhibits", fight: false,
    names: { people: ["villain"] },
    opening: shown("Every famous spot she has ever heard of stands on a plinth behind a rope, kept like new. At the far end of the dome something as big as a cathedral stands under a dust sheet, with no rope round it."),
    drawn: [{ what: "Two Attendants polish her wheel marks off an old stair set behind her with the light of their blades. Velvet has drifted down the same stairs, and there is nothing behind her to polish; her shadow on the plinths reaches the ribs of the dome.", hint: { cover: "An Attendant: \"Madam Velvet never leaves any marks, miss.\"" } }],
    lines: [say("sweeper", "Madam Velvet never leaves any marks, miss. Please try to be more like her.")],
    close: shown("Behind her the stairs are clean again."),
  },
  // The turn (7.5): the first thing nothing explains away. She cannot come down. The lord's threat has a condition and
  // no time in it (L75): the carts wait, and the Rest row reads after it.
  {
    key: "a3-late", act: 3, day: 10, slot: "late", title: "The Deep End", fight: false,
    names: { people: ["boss-3", "villain"] }, states: ["boss-3.harm", "turn.cost"],
    opening: say("boss-3", "If you put one wheel in my pool, I'll have it filled. I'd hate to do that.", { when: "on the coping of a drained pool, deep and wide and pale, with a faded 720 painted on its far wall; Attendants stand at the edge with carts of sand" }),
    lines: [
      say("villain", "He means it. I can help, if you want.", { when: "on the coping, her wheels a finger's width above it" }),
      say("player", "You got here once. Come down and skate it with me."),
      say("villain", "I can't. That's where I fell.", { when: "looking at the faded 720 on the far wall", hint: { cover: null } }),
      say("mentor", "She asked them never to let her fall again. She hasn't touched the ground since."),
    ],
    close: shown("The carts wait at the edge. The lord waits on the coping. Nobody moves."),
  },
  // She drops in once, here, as the fight opens (LN283), and calls his threat: the last fight is skated in the pool
  // itself, with the sand coming in because she rolled in and never on a count. The lord buys what she would not, in
  // front of her. His glove is dress, and the scuff on it is the story's.
  {
    key: "a3-boss", act: 3, day: 12, slot: "boss", title: "Lord Alabaster", fight: true,
    names: { people: ["boss-3", "villain"] }, states: ["boss-3.tie"],
    opening: say("boss-3", "Fill it in.", { when: "to his Attendants, as Scuff tips over the coping and drops into the Deep End, and the first cart goes over the edge after her" }),
    lines: [
      say("boss-3", "You, madam. I'm told you sell things.", { when: "to Velvet, across the pool" }),
      say("villain", "Anything you like. You pay later."),
      say("boss-3", "Off the floor, please.", { when: "as the pool's floor cracks with dark light, in the shape of the sign the zine draws for grind, and heaves under her" }),
    ],
    close: shown("Lord Alabaster sits on the coping with the carts on their sides behind him, holding up a white glove with a black scuff on it."),
  },
  // 8.4: the closing (round 3's ending, its first three pictures). The hook's promise is kept here, on every run that
  // beats the lord: she skates the Deep End. No trick is landed for the player.
  {
    key: "a3-close", act: 3, day: 13, slot: "cutscene", title: "One Session", fight: false,
    names: { people: ["boss-3"] }, states: ["end.ridden"],
    lines: [
      say("mentor", "Somebody finally skated it.", { when: "the first picture: Scuff carving the Deep End under the painted noon, round a drift of sand in the shallow end, with Wheels and Nibs at the coping" }),
      say("chaser", "Put her booty down as lost, lads.", { when: "the second picture: at the dome's door, his section sitting down on the plinths to watch, their sacks still empty" }),
      say("boss-3", "Leave it. This one stays.", { when: "the third picture: he stops an Attendant's blade over her line in the pool, and hangs a rope round it himself" }),
    ],
  },

  // ---- the pool (9) ----
  fight("a3-ledges", 3, 2, "The Plaza",
    note("This plaza has a hundred ledges. Grind every one."),
    shown("An Attendant strides after her across it, the blade of its staff lit."),
    { optional: trick("Grind every ledge", "card") }),
  after("a3-ledges", fight("a3-seen", 3, 4, "More Attendants",
    say("sweeper", "You were seen on the plaza, miss. The exhibits are not for riding."),
    shown("The Attendants hang the ropes back up behind her."))),
  fight("a3-masks", 3, 3, "The Forewarned",
    say("seer", "That's where you fall. Go home.", { when: "in a long mask with its eyeholes too high, pointing at a spot on the floor" }),
    shown("Her wheel marks run straight across the spot."),
    { meets: meet(["seer", "seer"]) }),
  fight("a3-ditch", 3, 3, "The Ditch",
    say("sweeper", "This ditch is very old, miss. Please don't ride it.", { when: "beside a long concrete ditch of a lost age on its plinth, roped off on brass posts" }),
    shown("An Attendant is already polishing her marks off the ditch."),
    { optional: trick("Ride it to the end", "heal") }),
  // He goes after what a player leans on: a trick like the last one scores nothing with him.
  fight("a3-review", 3, 2, "First Night",
    say("reviewer", "You've done that one already.", { when: "in the front row of the Mummers' stage, a long pen in his hand, before she has done anything" }),
    shown("He is writing it all down, and it is not kind."),
    { meets: meet(["reviewer", "reviewer"]) }),
  // He takes her best trick for the wall, and she gets it back by landing on him.
  fight("a3-hook", 3, 3, "One for the Wall",
    say("hanger", "Oh, that's lovely. Hold it there. I'll just fetch the frame."),
    shown("An empty frame hangs on the wall with her wheel marks going through it."),
    { meets: meet(["hanger", "hanger"]) }),
  fight("a3-blind", 3, 4, "Bad News",
    say("seer", "Those two fall as well. They won't listen to me either.", { when: "pointing at two troopers from the city, who are not listening" }),
    shown("The troopers are sitting on the floor, and the mask is not surprised."),
    { meets: meet(["seer", "seer"]) }),
  fight("a3-next", 3, 5, "Next in Line",
    say("taker", "When the clown's finished with you, we're next."),
    say("player", "Get a ticket."),
    { meets: meet(["taker", "taker"]) }),
  after("a3-hook", fight("a3-bids", 3, 7, "Two Bidders",
    say("hanger", "I saw her first. She's going over my fireplace."),
    shown("There are two empty frames on the floor, and one man under each."),
    { meets: meet(["hanger", "hanger"]) })),
  hard("a3-private", 3, 5, "Private View",
    say("hanger", "This evening is by invitation, miss. You can be on the wall or you can be outside."),
    shown("Everybody has left, and the wine is still on the table."),
    { meets: meet(["hanger", "hanger"]) }),
  hard("a3-oath", 3, 4, "The Oathless",
    say("turncoat", "They made us strong. They'll do the same for you.", { when: "his armour split with dark light, holding out a paper and a pen" }),
    shown("The knight's cracks glow brighter, and he goes down on his knees."),
    { meets: meet(["turncoat", "turncoat"]) }),
  // It reads whether or not the run owes: either they are collecting, or they are early.
  fight("a3-early", 3, 5, "The Bailiffs",
    // T7 r5 p1 (ask T5-story-seams; LN633): said on every run, owing or not, so it reads either way on its own.
    say("taker", "We're here about what you owe. Or what you will.", { when: "in a long coat, with a long hooked blade for taking things" }),
    shown("The hooked blade is left behind on the floor."),
    { meets: meet(["taker", "taker"]), lines: [say("player", "I don't owe you anything."), say("taker", "Then we're early.")] }),
  after("a3-first-play", fight("a3-rewrite", 3, 7, "The Play, Again",
    say("clown", "We've changed the ending. You still fall off."),
    say("player", "Change it again."),
    { meets: meet(["clown", "clown"]) })),
  fight("a3-lost", 3, 7, "A Long Way for a Bag",
    say("chaser", "We've come a long way for that bag, miss.", { when: "his section among the plinths, a long way from home" }),
    say("chaser", "I'm not going home empty-handed again."),
    { lines: [say("player", "You could just go home.")] }),
  fight("a3-famous", 3, 8, "The Stairs of Old",
    say("sweeper", "Do you have an appointment, miss?", { when: "at the top of the most famous stairs of a lost age, where there were always guards" }),
    shown("An Attendant stands at the top, as the guards did."),
    { optional: trick("Go down them in one", "card") }),
];

// ---- 7.4 Act 4, Private Collection (LN613, LN614, LN620 to LN622) ---------------------------------------------------

// No pool and no page: the owner's act is one Rest and one park, so the spine is the whole act (WORDS rule 8: a page
// with nothing to choose is not drawn). The Rest stands between Act 3's boss and Velvet, so no fight follows a boss.
const act4: Scene[] = [
  // 8.4: the opening. What the lord bought in the pool comes due: the gods take the one thing he hid. Velvet asks Scuff
  // in with the words Scuff said to her at the pool. T7 r5 (LN631, finding 4): Scuff asks what is under the sheet before
  // anyone says "it", and Velvet names the takers as the dark gods, whom nobody in the scene had named.
  {
    key: "a4-open", act: 4, day: 0, slot: "cutscene", title: "Not That One", fight: false,
    names: { people: ["boss-3", "villain"] }, states: ["boss-3.price"],
    lines: [
      say("boss-3", "No. Not that one.", { when: "standing up from the coping, very quietly; at the far end of the dome the dust sheet as big as a cathedral is sliding off something by itself, with dark light under it" }),
      say("player", "What's under there?"),
      say("villain", "The one park he never showed anybody. He bought from me, so the dark gods are taking it.", { when: "drifting down beside Scuff, a finger's width above the tiles" }),
      say("villain", "Come and skate it with me."),
    ],
  },
  // Home, and the act's one Rest (LN613: the owner's fire; LN614: the last two blessings are offered here). The bed
  // shows what the curse costs her before the fight. The worn-out board on the wall is hers, and comes back in the
  // plain ending. Then the Rest: rest, or fix the board, and the gods' last offer (`gods/offer/act-4`). Its blot is
  // every Rest's: the act's god's sign, its name and DON'T (6.1).
  {
    key: "a4-rest", act: 4, day: 1, slot: "office", title: "The Pump Room", fight: false,
    names: { people: ["villain"] },
    lines: [
      say("tagalong", "Whose bed is that?", { when: "the Deep End's old pump room, on the way to the sheet, where skaters who got this far have slept: pipes and valves, a fire in an iron stove, a sleeping bag on a hook that has never been unrolled, an old board on the wall with its tail worn through, and above the stove a blot of ink in the shape of Hands' sign, with the Catch written beside it and DON'T over it" }),
      say("mentor", "Velvet's. She sleeps standing up.", { hint: { cover: null } }),
      say("mentor", "Whatever they offer you down here, say no."),
    ],
  },
  // The last fight, in three parts of one fight (LN614, LN620, LN621; the rules are T3's). Velvet has so little health
  // that she falls in a turn. Beaten, she stands at 1 health, because she cannot fall. Hit again, the thing that holds
  // her up comes out, and it is the true last boss. Scuff says for Velvet what she said for Nibs, in new words (a refrain
  // is said once a speaker), so the last fight is a rescue. Bailiffs sit along the rails, and no line or note says whom
  // they collect for, since that is the rules' fork (LN633; mechanic synthesis 2.10, DEBT_TUNING.park.bailiffs): as T3
  // decided, two sit there on every run on Velvet's account, beside any that come for Scuff's own debts; under the
  // other arm only hers come, and a run that owes nothing finds Velvet alone (T7 r5, ask T3-park-bailiffs declined).
  {
    key: "a4-boss", act: 4, day: 2, slot: "boss", title: "The Last Park", fight: true,
    meets: meet(["holder", "holder"]), names: { people: ["villain"] }, states: ["boss-4.why"],
    opening: say("villain", "They said they'd let me come down, if I brought them you. I'm sorry, love.", { when: "the Last Park in the dark: a stair set, rails, a bowl and a ramp in white concrete nobody has touched, the dust sheet in folds round it, one god's sign burning in dark light in each of its four corners, and Bailiffs sitting along its rails; Velvet waits in the middle, a finger's width above the floor" }),
    drawn: [{ what: "Hit again, Velvet's shadow stands up off the floor of the park, horned, in a long coat, with a hooked blade in one hand, and lifts her by the collar with the other.", hint: { cover: null } }],
    lines: [
      say("villain", "I can't fall. I asked them.", { when: "beaten once: she hangs in the air with her head down, at 1 health, and nothing holds her up", hint: { cover: null } }),
      say("holder", "she's done selling. we'll take her back now.", { when: "hit again: the Receiver, with Velvet hanging from its hand" }),
      say("player", "Put her down. It's me you want."),
    ],
    close: shown("The Receiver comes apart into the dark."),
  },
  // 8.5: the endings. A run sees one. No trick is landed for the player in either, and the owner's line is in neither.
  // The plain ending has its price: she gets the ground, and her years come back with it.
  {
    key: "a4-down", act: 4, day: 3, slot: "ending", group: "a4-end", title: "Down at Last", fight: false,
    names: { people: ["villain"] },
    lines: [
      say("villain", "Can you give me a hand?", { when: "the first picture: Velvet on her back on the white concrete, her board beside her with its wheels on the floor, the first sound they have made; her hair has gone white", hint: { cover: null } }),
      say("villain", "I'd forgotten how loud it is.", { when: "the second picture: an old woman rolling slowly across the park on the worn-out board from the pump room, wobbling, with Scuff beside her and Wheels watching from the stairs" }),
    ],
  },
  // The secret ending (LN621, LN622), for a run that chose Skate with her (`fight/redeem`) in place of the last hit.
  // Her changed body is her argument: eight blessings did that to her, and Velvet got one. 2026-12-19, LN612, the owner's
  // number, kept: eight blessings a run, two an act across four acts, and the eight is hers here. 2026-12-19, LN580, the
  // owner's example, built first as given: in the second picture Velvet does tricks and never lands one. 2026-12-19,
  // LN622: the kiss, the naval officer's coat, the drop ship and the knights. Velvet's shadow, which stands up as the
  // Receiver on the plain run, ends here at her own size as the signs go out (7.5).
  {
    key: "a4-free", act: 4, day: 3, slot: "ending", group: "a4-end", title: "Free and Clear", fight: false,
    names: { people: ["villain"] },
    lines: [
      // T7 r5 (LN631, finding 5): "eight of them" read as eight gods, and the game has four. Blessing is the screen's word.
      say("player", "Look what eight blessings did to me.", { when: "the first picture: the four signs in the park's corners go out, one after another, and Velvet's shadow on the white concrete shrinks to her own size; Scuff rolls up under Velvet and holds out her arms, the cut, the crust and the long fingers, on a board with no crack in it" }),
      say("villain", "They only gave me one."),
      say("player", "You got off easy, Velvet. You can't fall."),
      say("villain", "I can't land.", { hint: { cover: null } }),
      say("player", "So don't land."),
      say("sellers", "fine. keep her."),
      shown("The second picture: Velvet skates the air over the park, a flip, a spin, a grab and a grind along nothing at all, and never touches down. Scuff skates under her."),
      shown("The third picture: at the top of the ramp Velvet floats down to Scuff's height, and they kiss."),
      say("villain", "Hold on to something, lads. I don't do landings.", { when: "the fourth picture: over the front at dawn, Velvet in a naval officer's long coat at the controls of a drop ship, with a row of the Unbending behind her, as still as pillars" }),
      shown("The fifth picture: the ship hangs a finger's width above the mud, and the knights step off it one by one."),
    ],
  },
  // The zine's one blank page, drawn at last. On a run that ended free and clear there are two lines on it.
  {
    key: "a4-page", act: 4, day: 3.5, slot: "ending", title: "The Last Page", fight: false,
    lines: [
      say("player", "Your go, Nibs.", { when: "the zine's last page, blank until now: the Last Park in her pen, her line round it, her name, and room left under it; on a run that ended free and clear, a second line beside hers that never touches the paper; Nibs at the edge with his door" }),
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
      { act: 1, boss: "boss-1", scene: "a1-boss", why: ["boss-1.harm", "boss-1.why", "boss-1.tie"] },
      { act: 2, boss: "boss-2", scene: "a2-boss", why: ["boss-2.why", "boss-2.harm", "boss-2.tie"] },
      { act: 3, boss: "boss-3", scene: "a3-boss", why: ["want.ground", "boss-3.harm", "boss-3.tie"] },
      // The villain is the last act's boss: she has sold to everybody in Scuff's way, and now she has sold Scuff.
      { act: 4, boss: "villain", scene: "a4-boss", why: ["boss-4.harm", "turn.cost", "boss-4.why"] },
    ],
    must: ["hook.goal", "want.loot", "want.ground", "want.meal", "price.later", "turn.cost", "end.ridden", "boss-3.price"],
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
  // 8: the order between acts, as the shell plays it. The heal's share is A6's; the story asks for full on Regular and
  // near-full on Hard, and about half of what is missing before the last fight. The safe place is the zine, open on the act's page, where the road is planned before any fight.
  seams: [
    { from: 1, to: 2, steps: [{ kind: "boss-close", scene: "a1-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a1-close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Two: No Man's Land" }, { kind: "opening", scene: "a2-open" }, { kind: "safe", place: "the zine, open on the act's page" }, { kind: "case", scene: "a2-first-scouts" }] },
    { from: 2, to: 3, steps: [{ kind: "boss-close", scene: "a2-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a2-close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Three: The Deep End" }, { kind: "opening", scene: "a3-open" }, { kind: "safe", place: "the zine, open on the act's page" }, { kind: "case", scene: "a3-first-brooms" }] },
    // Act 4 has no page: the Rest is the safe place, and it stands between Act 3's boss and the last fight. She comes down
    // with half of what is missing given back, so what the Lord took is still on her and its Rest or its fix is a choice.
    { from: 3, to: 4, steps: [{ kind: "boss-close", scene: "a3-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a3-close" }, { kind: "heal", regular: 0.5, hard: 0.4 }, { kind: "act-card", words: "Act Four: Private Collection" }, { kind: "opening", scene: "a4-open" }, { kind: "safe", place: "the pump room, a Rest" }, { kind: "case", scene: "a4-boss" }] },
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
    // LN611: the feat that lets a debt go grows by act, and no line says the rule. When she lands one the act no
    // longer counts, they say this, if the debt's rules can tell (T3's).
    { path: "gods/seen", text: "we've seen that.", story: true },
    // 6.5 (LN577, LN624): each act has its god, the one its boss bought from, and that god makes the offers of its act
    // and answers an offer left: the Carver in Act 1, the Kick in Act 2, the Scab in Act 3 and the Catch in Act 4, at
    // Velvet's door. A blessing taken is answered by its own god, by kind. On the screen all of them are the dark gods.
    // None names a price or a blessing. All in lower case, as the owner's line is.
    { path: "gods/offer/act-1", text: "they hurt you. wouldn't you like to hurt them back?", story: true },
    { path: "gods/refused/act-1", text: "suit yourself. we'll be there when you fall.", story: true },
    { path: "gods/offer/act-2", text: "doesn't it feel good up there? it could feel like that all the time.", story: true },
    { path: "gods/refused/act-2", text: "your friend with the wheels said no to us once.", story: true },
    { path: "gods/offer/act-3", text: "you're coming apart, scuff. let us hold you together.", story: true },
    { path: "gods/refused/act-3", text: "good for you. we haven't seen that in a while.", story: true },
    // Act 4's one Rest, the pump room (LN614), where the last two blessings are offered.
    { path: "gods/offer/act-4", text: "everybody who got this far said yes.", story: true },
    { path: "gods/refused/act-4", text: "velvet said no the first time, too.", story: true },
    { path: "gods/taken/spin", text: "good. now go and hurt something.", story: true },
    { path: "gods/taken/grind", text: "there. you won't feel the next one.", story: true },
    { path: "gods/taken/flip", text: "oh, you felt that, didn't you?", story: true },
    { path: "gods/taken/hands", text: "we've got you now. we won't let go.", story: true },
    // 8.6: the loss. One picture an act. Act 3's has an Attendant's line and Act 4's the gods'. Then Wheels picking up
    // the zine, with no words.
    { path: "loss/act-3", text: "There. Good as new.", story: true },
    { path: "loss/act-4", text: "now you'll never fall.", story: true },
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
  conscripts: { name: "the Levy", trope: "the empire's conscript infantry", acts: [1, 2, 3], want: "her loot, which they call booty: it is their back pay", glance: "mismatched helmets, long mud-heavy greatcoats, long guns with bayonets fixed, empty sacks; they come in ranks" },
  officers: { name: "the Provosts", trope: "the political officers", acts: [1], want: "to make an example of her, so that no trooper thinks of skating off", glance: "peaked caps, long black leather coats, a whistle and a heavy pistol, always drawn" },
  nuns: { name: "the Sisters of the Stair", trope: "the warrior nuns", acts: [1], want: "her back up the holy stair on her knees", glance: "armoured nuns in tall starched white headdresses over black plate, with door-shaped shields and long swords, a hand bell at the belt" },
  priests: { name: "the Wrights", trope: "the machine priests", acts: [1], want: "her wheels: every wheel is holy, and hers are unblessed", glance: "hooded robes of soot grey over iron bodies, brass hands, heavy long-handled cutters, and smoking censers swung on chains" },
  // The glance is the trope's free parts (research grimdark.md, the armoured knights' row: a giant in plate with the face
  // hidden, a squad that moves as one) and none of LN281's cues (the T2 referee's finding 4). Broad, for the trope's
  // weight (LN519, LN553). They fight in Act 1 only, and ride in Velvet's drop ship in the secret ending.
  knights: { name: "the Unbending", trope: "the armoured knights of a fanatic empire", acts: [1], want: "her standing still: nothing in the city moves without orders", glance: "giants as broad as a church door in scarred plate, under smooth bell helms that hide their faces, with bell-headed war hammers as long as a man; they move as one and turn slowly" },
  // LN520: a long staff that ends in a blade with a lit core. The blade's light polishes a mark off stone, or a skater off
  // a floor, so the joke of their polish stays and what they hold is a weapon. Stoppers and rope are what they fit to a
  // spot, never what they fight with. The core is lit cold white, never green: the research's row xenos-29 gives green-lit
  // machines to the theme's metal dead. Their lord carries no staff (xenos-22: the theme's collector carries one).
  keepers: { name: "the Attendants", trope: "the skeletal metal undead", acts: [1, 2, 3], want: "her off whatever their lord has acquired, and her wheel marks polished out", glance: "tall skeletons of dark, ancient metal in long museum guards' coats, each with a long staff that ends in a blade with a core lit cold white" },
  brutes: { name: "the Greedyguts", trope: "the green brutes", acts: [2], want: "to eat her", glance: "huge, green and wide-jawed, in scrap armour and bibs, with cleavers, meat hooks and spits as long as spears" },
  swarm: { name: "the Teeming", trope: "the devouring swarm", acts: [2], want: "the ground she is standing on, and her with it", glance: "pale grey crawling things in their thousands, chewing the concrete" },
  debtors: { name: "the Bought", trope: "the mutants: what the gods' price looks like when it lands", acts: [2], want: "to hand her one of their debts, since the gods do not mind who pays", glance: "skaters changed by what they bought: one floats, with fingers a joint too long, and one cannot stop, with eyes that catch the dark light" },
  privateers: { name: "the Licensed", trope: "the licensed privateers", acts: [2], want: "her loot, with a licence", glance: "long coats, a stamped paper waved in one hand and a cutlass or a heavy pistol in the other" },
  // LN553: no mask, net or belt of trophies (the research's row xenos-89). He takes wheels.
  hunter: { name: "the Huntsman", trope: "the trophy hunter", acts: [2], want: "the wheels of the fastest thing left on the world, for his string", glance: "a tall hunter in a hood, with a long gun and a string of skate wheels rattling at his belt" },
  troupe: { name: "the Mummers", trope: "the clown troupe", acts: [3], want: "her as the Fool in their play, the one who falls", glance: "ragged painted masks, a cart stage, bells, and thin blades they dance with" },
  turncoats: { name: "the Oathless", trope: "the traitor knights", acts: [3], want: "her signed up to the gods, as they are", glance: "knights' armour split with cracks of dark light, swords gone black along the edge, and a paper to sign" },
  seers: { name: "the Forewarned", trope: "the space elves", acts: [3], want: "her turned back, from an end they have already seen", glance: "tall and thin, in long masks with the eyeholes too high, with long thin glaives" },
  // They come wherever a debt lands, in any act (T3's), and sit along the Last Park's rails (7.4; whom for is the rules').
  // The undercity's (the owner's "cosmic horror shit from the 80s", above `a1-under-robe`): old things that came up
  // through the drains and found work with the council. Every NO SKATING sign in the city is theirs.
  undercity: { name: "the Management", trope: "the cosmic horror under the city", acts: [1], want: "her to stop: they hate fun, and she is having it", glance: "a robe full of worms, a clock with a mouth, a librarian made of ears, an inspector made of eyes, a trunk on a dozen hands, and the old thing behind every NO SKATING sign, with fists wrapped round the signposts" },
  collectors: { name: "the Bailiffs", trope: "the daemons: the dark gods' collectors", acts: [1, 2, 3, 4], want: "what she owes", glance: "horned, hooved and tailed, in long coats, with long hooked blades for taking things, each blade cut with the sign of the god it collects for" },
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
  spin: { name: "the Carver", is: "the god of slaughter, who likes things cut", shape: "a long, thin shape with too many edges, like knives hung on a rack", change: "a thin cut along her forearm that never closes and never bleeds, with dark light in it", bought: { by: "boss-1", what: "the Pay Wagon's cannon" } },
  grind: { name: "the Scab", is: "the god of rot, who outlasts everything", shape: "a heavy, slow shape crusted like old plaster, that never moves", change: "a grey crust over one elbow and one knee, as hard as plate", bought: { by: "boss-3", what: "the heave in the Deep End's floor" } },
  flip: { name: "the Kick", is: "the god of excess, who never has enough", shape: "a shape that never keeps still, all bright eyes", change: "her eyes catch the dark light, and she cannot keep her feet still", bought: { by: "boss-2", what: "the glowing cleaver" } },
  hands: { name: "the Catch", is: "the god of schemes, who deals", shape: "many long hands reaching out of the dark, each holding something out", change: "her fingers grow a joint too long, and her grip will not let go", bought: { by: "villain", what: "never to fall, long ago; it keeps the Receiver in her" } },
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
  "a3-next": { stop: "fight", party: "collectors", spot: "bowl" },
  "a3-bids": { stop: "fight", party: "keepers", spot: "gap" },
  "a3-private": { stop: "hard-fight", party: "keepers", spot: "ramp" },
  "a3-oath": { stop: "hard-fight", party: "turncoats", spot: "bowl" },
  "a3-early": { stop: "fight", party: "collectors", spot: "floor" },
  "a3-rewrite": { stop: "fight", party: "troupe", spot: "ramp" },
  "a3-lost": { stop: "fight", party: "conscripts", spot: "gap" },
  "a3-famous": { stop: "fight", party: "keepers", spot: "stairs" },
};

// ---- 7.1, 7.2 Where a tip points ----------------------------------------------------------------------------------------

/**
 * The hard fights a spot's tip may point at (B5.14-optional-list), in the order it takes them: it points at the first
 * she can still reach from where she stands (LN549: by reach, never by row alone). With none in reach it pays a little
 * coin, as it does if the engine cannot mark a fight (ask T2-tip). Each spot names a hard fight whose own row is later
 * than its own, so its tip is not spent on a fight that can only be behind her (the T2 referee's tuning 4 of round 2,
 * mended in round 3: the Field Kitchen stands from row 7 and pointed only at the Huntsman, who stands from row 5).
 */
export const tips: Readonly<Record<string, readonly string[]>> = {
  "a1-bells": ["a1-orders"],
  "a2-pots": ["a2-hunt", "a2-road"],
};
