// The story as data (DESIGN 6.2, 8.1): what stage T2 decided in round 2, written from
// `docs/yard/only-skating/story/synthesis.md`. The story checks of `packages/lint/src/story` read it
// (harness/checks/story/). Section numbers are synthesis.md's.
//
// Round 2 (2026-12-19) keeps round 1's frame, cast, parties, places and scene order, and every key, since the pack and
// the client read the bible by key. It writes every line again (LN494, LN505, LN506): the owner read the build's lines
// as machine-written, clauses stacked on "and" with a made-up saying to close on.
//
// Round 3 (2026-12-19) changes no line. It adds `tips` at the foot of this file: the hard fights each tip may point at.
//
// Every key here names a role, never the title, the hook or a person's name, so a name changes in one place: people
// are roles (`player`, `mentor`, `villain`, `tagalong`, `chaser`, `boss-1`, `sellers`), facts are the part they play
// (`hook.goal`, `want.loot`, `price.later`, `turn.cost`), scenes are act and slot, and parties are their tropes
// (`conscripts`, `brutes`, `keepers`). `test/story.test.ts` reads the title from the manifest and fails on any key
// that carries one of its words or a word of a cast member's name.
//
// Every line is held to docs/yard/harness/WORDS.md and to the game's voice page (docs/yard/only-skating/words/VOICE.md):
// what its speaker would say to the person in front of them, one thing a sentence, no saying, and no line written so
// that a fact is in it. A scene's `states` is what its picture or its talk makes plain. A way in or out with no words is
// one its picture carries: its `when` says what the picture shows, and is a note for whoever draws it, never text on a
// screen. Most ways out are pictures, so nobody has the last word after every fight. A way in by the narrator is a note
// in the zine, in an old skater's hand; five spots keep one, where it warns her or dares her.
//
// A scene's `day` is its row on the zine's page (6.3): 0 where the act opens, 1 the first fight, 1.5 home, 6 and 10
// the two rows every road crosses, 11 the Rest stops, 12 the boss. A pool scene's row is the lowest it can stand on,
// and none stands past row 9. Every pool scene is a fight at a spot: what it is on the page, whose fight it is and the
// spot's shape are in `page` at the foot of this file.
//
// 2026-12-19, LN535, the owner's words, exactly: "In the grim darkness of the far future, there is only skating". It is
// the game's description: `hook` in game.json, with no full stop, since he wrote none. It is listed in
// `bible/owner-words.json`. No line of the story says it.
//
// 2026-12-13, LN264, the owner's example, loose, built first exactly as given, to the letter and in his lower case:
// "yeah, consequences are for other people." The dark gods say it when a landed Ultimate lets her off a debt, in a
// fight: the 720 is spin's Ultimate, and every kind of trick has its own (LN498, LN509, LN522, LN533; which line of
// tricks is one, and whether it needs an upgrade, is T3's). It is in `strings` (`gods/let-off`) and in
// `bible/owner-words.json`. Every line of the gods is in lower case, so his reads as their voice. The ending never says
// it and never lands a trick for the player: its last picture but one reads what the run did (`a3-other`).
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
  { id: "player", name: "Scuff", role: "detective", want: "to skate the Deep End", fear: "being stopped: in a line, in a pen, in a pot", voice: ["I'm going to skate it."] },
  { id: "mentor", name: "Wheels", role: "ally", want: "to see somebody skate the Deep End", fear: "Scuff taking what she took", voice: ["It never ends well."] },
  // The dark gods' salesman. He sells to everybody and sets nobody on her; he is never fought.
  { id: "villain", name: "Velvet", role: "villain", want: "to sell, to anybody who will buy", fear: "the dark gods losing interest in him", voice: ["I can make it so you never fall again, if you want."] },
  { id: "tagalong", name: "Nibs", role: "ally", want: "a go on a board", fear: "the Cook's pot", voice: ["I'm not going to eat you."] },
  // The Levy's sergeant. He never jokes and never catches her.
  { id: "chaser", name: "Sergeant Tolley", role: "recurring", want: "to hand in one full sack, once", fear: "going home empty-handed again", voice: ["And I have an order for your booty, miss."] },
  { id: "boss-1", name: "Colonel Grimshaw", role: "boss", gone: "a1-close", want: "his men paid before they turn on him", fear: "his own men", voice: ["You're their wages."] },
  // Renamed from "Gristle the Cook" at T7 (LN282; the T2 referee's finding 7: a 2016 animated film's King Gristle leads
  // a kind that eats the small heroes). Both names are searched and judged in the research's names/searched.json.
  { id: "boss-2", name: "Suet the Cook", role: "boss", gone: "a2-close", want: "dinner in the pot before the camp eats the cook", fear: "an empty pot", voice: ["Then you'll do for a starter."] },
  // The collector (LN261, LN270): a name and a design of his own. He keeps ground, and nothing alive.
  { id: "boss-3", name: "Lord Alabaster", role: "boss", want: "nothing he keeps ever touched", fear: "a mark", voice: ["Off my floor, please."] },
  // Several, rival, never named, numbered or coloured. They sell, and never chase. Their lines are in lower case.
  { id: "sellers", name: "the dark gods", role: "recurring", want: "a buyer, and something they have not seen", fear: "being bored for ever" },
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
];

// ---- 3. The facts every run must see, each boss's reasons and the ties ---------------------------------------------

const facts: Bible["facts"] = [
  { id: "hook.goal", says: "Scuff is a skater in a city at war, and all she wants is to skate the Deep End, the oldest pool there is, on the far side of the war." },
  { id: "want.loot", says: "The Levy, the city's unpaid conscripts, want her loot, and they call it booty." },
  { id: "want.ground", says: "Lord Alabaster lifts every great skating ground out of the world to keep it untouched, and wants her off all of it." },
  { id: "want.meal", says: "The Greedyguts, the green brutes of No Man's Land, want to eat her." },
  { id: "price.later", says: "The dark gods give their power first and always collect later, unless she shows them a trick worth watching: an Ultimate, the top of one kind of trick, as the 720 is spin's." },
  { id: "boss-1.harm", says: "By Colonel Grimshaw's order the Levy took Wheels's shop as the regiment's back pay.", harm: { by: "boss-1", to: "mentor" } },
  { id: "boss-1.why", says: "The Colonel has told his unpaid men that her loot is their back pay, and has parked the Pay Wagon in the only gate out of the city." },
  { id: "boss-1.tie", says: "The Pay Wagon runs on the gods' power, which Velvet sold the Colonel.", tie: { from: "boss-1", to: "villain", how: "staked by" } },
  { id: "boss-2.why", says: "Suet the Cook has promised his whole camp that she is dinner, and the camp sits across the only road to the dome." },
  { id: "boss-2.harm", says: "The Cook has carried Nibs off to the pot for refusing to bring her in.", harm: { by: "boss-2", to: "tagalong" } },
  { id: "boss-2.tie", says: "Velvet sold the Cook his glowing cleaver.", tie: { from: "boss-2", to: "villain", how: "staked by" } },
  { id: "boss-3.harm", says: "Lord Alabaster will have the Deep End filled with sand sooner than see it skated.", harm: { by: "boss-3", to: "player" } },
  { id: "boss-3.tie", says: "At the pool's edge the lord buys the gods' power from Velvet to keep her off his floor.", tie: { from: "boss-3", to: "villain", how: "staked by" } },
  { id: "turn.cost", says: "Velvet asked the dark gods never to let him fall, and the price is that he never lands: his wheels have not touched the ground since." },
  { id: "end.ridden", says: "Scuff skates the Deep End, and her line stays in it." },
];

// ---- 7.1 Act 1, Holy Ground ------------------------------------------------------------------------------------------

const act1: Scene[] = [
  // 8.1: three pictures, one or two lines each. Wheels says the owner's "never ends well" (LN262, 2026-12-13). The
  // armoured knights stand in the first, which every run sees (LN281).
  {
    key: "a1-intro", act: 1, day: 0, slot: "intro", title: "The Zine", fight: false,
    meets: meet(["player", "narrator"], ["mentor", "player"], ["sellers", "mentor"]),
    objects: ["obj.hook"], states: ["hook.goal"],
    lines: [
      say("narrator", "Everybody in this city is at war. Scuff would rather be skating.", { when: "the first picture: a black cathedral city under searchlights and far guns, a column of the Levy marching over a bridge, a row of the Unbending standing on the wall as still as pillars, and high above them all one small figure on a handrail" }),
      say("mentor", "That's the Deep End, the oldest pool there is. It's on the far side of the war.", { when: "the second picture: her shop, boards on every wall, the zine held open on a hand-drawn pool with 720 painted up its far wall" }),
      say("player", "I'm going to skate it."),
      say("mentor", "If something in the dark offers to help you, say no. It never ends well.", { when: "the third picture: the whole road as a page of the zine, with blots of black ink in its margins and DON'T written over each" }),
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
      say("villain", "Nice line down the steps, kid.", { when: "a tall man in a long black velvet coat, sitting on the oldest rail in the city with his board across his knees" }),
      say("mentor", "That's Velvet. He sells for the dark gods. Don't buy anything off him."),
      say("villain", "They always collect, kid. They only let you off if you show them something good, like a seven-twenty."),
      say("player", "How are you doing that?", { when: "his wheels are a finger's width above the iron, and nothing holds them up", hint: { cover: "Velvet: \"Practice.\"" } }),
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
      say("player", "Why is his wagon glowing?", { when: "a crack of dark light runs along its armour, and a man in a velvet coat is skating away from it without a sound" }),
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
    shown("Pilgrims climb the longest stair in the city on their knees, with a Sister of the Stair at every landing."),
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
    say("priest", "Give us those wheels, child. We'll bless them."),
    say("player", "Get your own!", { when: "already gone" }),
    { meets: meet(["priest", "priest"]) }),
  // "Booty" in print, once, because the call said it first.
  fight("a1-poster", 1, 3, "Wanted",
    say("deputy", "That's her off the poster! Stop, in the Colonel's name!", { when: "under a poster on every pillar: a bad drawing of her, and REWARD: HER BOOTY" }),
    shown("One poster has a moustache drawn on it, and a whistle lies on the ground."),
    { meets: meet(["deputy", "deputy"]), optional: trick("Ride the wall over every poster", "card") }),
  // The owner's tip (B5.14-optional-list): the Unbending hear the bells, and their hard fight pays more taken next.
  // Where they stand on no later row of her page, the tip pays a little coin.
  fight("a1-bells", 1, 4, "The Bell Tower",
    note("There's a ramp of old bells at the top of this tower. Ring them all on your way down."),
    shown("One bell is still swinging."),
    { optional: trick("Ring every bell on the way down", "tip") }),
  hard("a1-example", 1, 4, "The Provost",
    say("marshal", "Watch closely, men. This is what happens to anyone who runs.", { when: "to the troopers watching from a bridge" }),
    shown("The troopers on the bridge are very quiet."),
    { meets: meet(["marshal", "marshal"]) }),
  hard("a1-walker", 1, 5, "The Walking Cathedral",
    shown("A cathedral gets up on its legs, and its organ pipes curve down its side like a quarter pipe."),
    shown("The cathedral sits back down."),
    { optional: trick("Hit every pipe", "card") }),
  hard("a1-orders", 1, 5, "The Unbending",
    say("plated", "Nothing in this city moves without orders. Stand still."),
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
  fight("a1-bridge", 1, 8, "The Closed Bridge",
    say("plated", "This bridge is closed by order. Turn round."),
    shown("She lands on the far side of the gap, and the knight is still facing the other way."),
    { meets: meet(["plated", "plated"]) }),
];

// ---- 7.2 Act 2, No Man's Land ---------------------------------------------------------------------------------------

const act2: Scene[] = [
  // 8.2: the opening. It names the boss and what he has promised, and a lifted crater crosses the sky in its picture.
  {
    key: "a2-open", act: 2, day: 0, slot: "cutscene", title: "The Dinner Pot", fight: false,
    meets: meet(["tagalong", "tagalong"], ["boss-2", "tagalong"]), states: ["want.meal"],
    lines: [
      say("tagalong", "I'm Nibs. I'm not going to eat you. Can I have a go on your board?", { when: "a young brute, twice her size, climbing out of a trench; far off a pot as big as a house is being banged like a gong, and a whole crater hangs in the sky on chains" }),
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
  // would tell it. The second hint, with its cover.
  {
    key: "a2-home", act: 2, day: 1.5, slot: "office", title: "The Bunker", fight: false,
    names: { people: ["villain"] },
    lines: [
      say("mentor", "I'll make you one out of a door.", { when: "a bunker on the front; Nibs has stood on a board off Wheels's cart and snapped it in two, and is eating the half in his hand" }),
      say("tagalong", "What happened to your legs?"),
      say("mentor", "I asked the dark gods to make me fast. They took my legs for it."),
      say("tagalong", "A man in a long coat went past last night. He didn't leave any tracks in the mud.", { hint: { cover: "Wheels: \"That'll be Velvet. He keeps to the duckboards.\"" } }),
      say("mentor", "That'll be Velvet. He keeps to the duckboards."),
    ],
  },
  // The salesman sells to the boss in front of her, and then offers her what he took himself. The third hint, with its
  // cover.
  {
    key: "a2-mid", act: 2, day: 6, slot: "midpoint", title: "The Cook's Fire", fight: false,
    names: { people: ["boss-2", "villain"] }, states: ["boss-2.tie"],
    opening: shown("From the lip of a trench she watches Velvet hand the Cook a cleaver that glows with dark light. He sees her, waves, and drifts up beside her."),
    lines: [
      say("player", "You sold him that."),
      say("villain", "I sell to everybody, kid."),
      say("player", "Do you ever actually skate?", { hint: { cover: "Velvet: \"I've done plenty of skating.\"" } }),
      say("villain", "I've done plenty of skating. I can make it so you never fall again, if you want."),
    ],
    close: shown("He drifts off along the trench without a sound, and leaves no tracks in the mud."),
  },
  // The harm, before the fight: the Cook takes Nibs, and she offers herself.
  {
    key: "a2-late", act: 2, day: 10, slot: "late", title: "The Old Road", fight: false,
    names: { people: ["boss-2"] }, states: ["boss-2.why", "boss-2.harm"],
    opening: say("boss-2", "Nibs! Bring her here and you can eat first.", { when: "on the old highway in front of his camp, which sits across the only road to the dome, with Nibs beside him" }),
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
  // What the gods' price looks like when it lands, on a skater. He warns her first.
  fight("a2-air", 2, 3, "The Floating Man",
    say("floater", "I asked them for more air. Don't ask them for anything.", { when: "hanging in the air over a crater with his board under his feet, a crack of dark light in it" }),
    shown("He is still up there, waving."),
    { meets: meet(["floater", "floater"]), optional: trick("Get high enough to hand him a can", "heal") }),
  // The owner's line from the other side: the gods do not mind who pays, so the Bought try to hand a debt on. It is
  // what their foe does in the fight (the push), and the picture shows his price whether or not the run owes.
  after("a2-air", fight("a2-debt", 2, 4, "The Bought",
    say("restless", "Take one of my debts. They don't mind who pays.", { when: "a skater who cannot stop moving, circling her" }),
    shown("He goes off round the crater, still circling, and cannot stop."),
    { meets: meet(["restless", "restless"]) })),
  fight("a2-larder", 2, 4, "The Larder",
    say("scout", "Cook says nobody eats till you're caught. So hold still."),
    say("player", "Go and eat something else!"),
    { meets: meet(["scout", "scout"]) }),
  hard("a2-hunt", 2, 5, "The Huntsman",
    say("hunter", "You're fast. You'll look good on my belt."),
    shown("The Huntsman walks off with his net, looking for something slower."),
    { meets: meet(["hunter", "hunter"]) }),
  // The owner's tip again. It points at a hard fight on a later row of her page: the Huntsman, who hears the pots go
  // over, or the Teeming, Grown, which the spilled pots draw. With neither ahead of her it pays a little coin. The
  // Kitchen stands from row 7 and the Huntsman from row 5, so a tip at him alone could point behind her (the T2
  // referee's tuning 4 of round 2; mended in round 3).
  fight("a2-pots", 2, 7, "The Field Kitchen",
    shown("The Greedyguts' field kitchen: pots as big as houses, and cooks stirring them with long spits."),
    shown("One pot is rolling away down the trench."),
    { optional: trick("Knock every pot over", "tip") }),
  // The sergeant has followed her through the gate. He never jokes. His question holds whatever she did to get past.
  fight("a2-gap", 2, 8, "The Flyover",
    say("chaser", "The order still stands, miss.", { when: "his section drawn up across the old flyover, which ends in mid-air behind them" }),
    say("chaser", "Is that hard, miss?", { when: "watching her go" }),
    { optional: trick("Jump the gap", "gold") }),
  hard("a2-road", 2, 9, "The Teeming, Grown",
    shown("The swarm has eaten the road down to a strip one board wide."),
    shown("Her wheel marks run down the strip.")),
];

// ---- 7.3 Act 3, the Deep End ----------------------------------------------------------------------------------------

const act3: Scene[] = [
  // 8.3: the opening. The lord's voice, from everywhere at once.
  {
    key: "a3-open", act: 3, day: 0, slot: "cutscene", title: "Please Keep Off", fight: false,
    names: { people: ["boss-3"] },
    lines: [
      say("boss-3", "You again, young lady. Off my floor, please.", { when: "the dome's door, a hundred feet high; inside, under a painted blue noon, pools and plazas and stair sets stand on plinths behind ropes; his voice comes from everywhere at once" }),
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
  // Home. Where Wheels's own bargain came due, and the fourth hint, with its cover.
  {
    key: "a3-home", act: 3, day: 1.5, slot: "office", title: "The Wall", fight: false,
    names: { people: ["villain"] },
    lines: [
      say("mentor", "That's mine. I got this far once.", { when: "running her hand along a wall inside the door, where every skater who got this far scratched a name" }),
      say("tagalong", "Did you skate it?"),
      say("mentor", "No. This is where they came for my legs."),
      say("player", "Velvet's name is at the very top.", { hint: { cover: "Wheels: \"He was the best skater I ever saw.\"" } }),
      say("mentor", "He was the best skater I ever saw."),
    ],
  },
  // The fifth hint, drawn, with its cover in the Attendant's mouth.
  {
    key: "a3-mid", act: 3, day: 6, slot: "midpoint", title: "The Exhibits", fight: false,
    names: { people: ["villain"] },
    opening: shown("Every famous spot she has ever heard of stands on a plinth behind a rope, kept like new."),
    drawn: [{ what: "Two Attendants polish her wheel marks off an old stair set behind her with the light of their blades. Velvet has drifted down the same stairs, and there is nothing behind him to polish.", hint: { cover: "An Attendant: \"Mr Velvet never leaves any marks, miss.\"" } }],
    lines: [say("sweeper", "Mr Velvet never leaves any marks, miss. Please try to be more like him.")],
    close: shown("Behind her the stairs are clean again."),
  },
  // The turn (7.4): the first thing nothing explains away. He cannot come down. The lord's threat has a condition and
  // no time in it (L75): the carts wait, and the Rest row reads after it.
  {
    key: "a3-late", act: 3, day: 10, slot: "late", title: "The Deep End", fight: false,
    names: { people: ["boss-3", "villain"] }, states: ["boss-3.harm", "turn.cost"],
    opening: say("boss-3", "If you put one wheel in my pool, I'll have it filled. I'd hate to do that.", { when: "on the coping of a drained pool, deep and wide and pale, with a faded 720 painted on its far wall; Attendants stand at the edge with carts of sand" }),
    lines: [
      say("villain", "He means it, kid. I can help, if you want.", { when: "on the coping, his wheels a finger's width above it" }),
      say("player", "You got here once. Come down and skate it with me."),
      say("villain", "I can't, kid.", { hint: { cover: null } }),
      say("mentor", "He asked them never to let him fall. He hasn't touched the ground since."),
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
      say("boss-3", "You, sir. I'm told you sell things.", { when: "to Velvet, across the pool" }),
      say("villain", "Anything you like. You pay later."),
      say("boss-3", "Off the floor, please.", { when: "as the pool's floor cracks with dark light and heaves under her" }),
    ],
    close: shown("Lord Alabaster sits on the coping with the carts on their sides behind him, holding up a white glove with a black scuff on it."),
  },
  // 8.4: the ending. No trick is landed for the player, and the owner's line is not said here.
  {
    key: "a3-end", act: 3, day: 13, slot: "ending", title: "One Session", fight: false,
    names: { people: ["boss-3"] }, states: ["end.ridden"],
    lines: [
      say("mentor", "Somebody finally skated it.", { when: "the first picture: Scuff carving the Deep End under the painted noon, round a drift of sand in the shallow end, with Wheels and Nibs at the coping" }),
      say("chaser", "Put her booty down as lost, lads.", { when: "the second picture: at the dome's door, his section sitting down on the plinths to watch, their sacks still empty" }),
      say("boss-3", "Leave it. This one stays.", { when: "the third picture: he stops an Attendant's blade over her line in the pool, and hangs a rope round it himself" }),
    ],
  },
  // The fourth picture reads what the run did. A run the gods let off a debt, by an Ultimate of any kind, sees who paid.
  {
    key: "a3-other-falls", act: 3, day: 13.3, slot: "ending", group: "a3-other", title: "Other People", fight: false,
    names: { people: ["villain"] },
    lines: [
      say("sellers", "we let you off, so we took it out of him.", { when: "Velvet's board is cracked with dark light from end to end, a crack for every debt she was let off; his wheels touch the coping with a small sound, the first they have made, and he falls flat on his back" }),
      say("villain", "Can you give me a hand?", { when: "lying on the concrete" }),
    ],
  },
  // A run that was let off nothing: he goes on selling.
  {
    key: "a3-other-goes", act: 3, day: 13.3, slot: "ending", group: "a3-other", title: "Still Skating", fight: false,
    names: { people: ["villain"] },
    lines: [
      say("villain", "Nice line, kid.", { when: "at the coping, his wheels a finger's width above it" }),
      say("player", "Your go."),
      say("villain", "Not me.", { when: "drifting out through the dome's door without a sound, past the wall with his name on it" }),
    ],
  },
  {
    key: "a3-page", act: 3, day: 13.6, slot: "ending", title: "The Last Page", fight: false,
    lines: [
      say("player", "Your go, Nibs.", { when: "the zine's last page: the Deep End as she drew it, her line round the pool, her name, and room left under it; Nibs at the coping with his door" }),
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
    shown("A long concrete ditch of a lost age on its plinth, roped off on brass posts."),
    shown("An Attendant is already polishing her marks off the ditch."),
    { optional: trick("Ride it to the end", "heal") }),
  hard("a3-oath", 3, 4, "The Oathless",
    say("turncoat", "They made us strong. They'll do the same for you.", { when: "his armour split with dark light, holding out a paper and a pen" }),
    shown("The knight's cracks glow brighter, and he goes down on his knees."),
    { meets: meet(["turncoat", "turncoat"]) }),
  // It reads whether or not the run owes: either they are collecting, or they are early.
  fight("a3-early", 3, 5, "The Bailiffs",
    say("taker", "We're here about what you owe.", { when: "in a long coat, with a long hooked blade for taking things" }),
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
    ],
    must: ["hook.goal", "want.loot", "want.ground", "want.meal", "price.later", "turn.cost", "end.ridden"],
    // 7.4: one turn, of tone. For two acts the salesman who never falls is the coolest skater alive. At the pool he
    // could not land in, it turns out he cannot come down. It is teased once in Act 1, twice in Act 2 and twice more
    // in Act 3, each time with its plain reading in the scene.
    turn: { fact: "turn.cost", scene: "a3-late" },
  },
  cast,
  facts,
  scenes: [...act1, ...act2, ...act3].map(withHookObject),
  // Rule 9's table waits for G1: no person or kind has a picture yet.
  pictures: [],
  // 8: the order between acts, as the shell plays it. The heal's share is A6's; the story asks for full on Regular and
  // near-full on Hard. The safe place is the zine, open on the act's page, where the road is planned before any fight.
  seams: [
    { from: 1, to: 2, steps: [{ kind: "boss-close", scene: "a1-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a1-close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Two: No Man's Land" }, { kind: "opening", scene: "a2-open" }, { kind: "safe", place: "the zine, open on the act's page" }, { kind: "case", scene: "a2-first-scouts" }] },
    { from: 2, to: 3, steps: [{ kind: "boss-close", scene: "a2-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a2-close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Three: The Deep End" }, { kind: "opening", scene: "a3-open" }, { kind: "safe", place: "the zine, open on the act's page" }, { kind: "case", scene: "a3-first-brooms" }] },
  ],
  // 1 and 8: the zine carries the hook from the intro's second picture to the last page, where her own line is drawn.
  objects: [
    { id: "obj.hook", name: "the zine", hook: ["zine"], held: { "1-2": "Scuff, in her bag", "2-3": "Scuff, in her bag", end: "Scuff, open on its last page, with her line drawn in it and room left under her name" } },
  ],
  // 7.5: no kit. The board in her pictures already shows what a run found (its parts) and what it took (its cracks).
  collectible: null,
  // No line gives a year, an age or a span, so the story keeps no chronology.
  chronology: null,
  limits: { cutsceneWords: 50 },
  method: {
    "2": { taken: true },
    "3": { taken: true },
    "4": { taken: true },
    "5": { taken: true },
    "6": { taken: false, because: "her board already shows what a run found, part by part, and what it took from the gods, crack by crack, in every picture (7.5); a kit spent at one boss would be a second count for the same job" },
    "7": { taken: true },
    "8": { taken: true },
    "10": { taken: true },
    "11": { taken: true },
    "12": { taken: true },
  },
  strings: [
    // LN264 (2026-12-13): the owner's line, built first exactly as given, to the letter and in his lower case. The dark
    // gods say it, at speaking volume, each time a landed Ultimate lets her off a debt (the 720 is spin's; LN498, LN509,
    // LN533). No other screen says it.
    { path: "gods/let-off", text: "yeah, consequences are for other people.", story: true },
    // 6.5: the dark gods' offer, one line an act, with what they say when a gift is taken and when the offer is left.
    // They make it at the stash and wherever she rests. All in lower case, as the owner's line is.
    { path: "gods/offer/act-1", text: "you're good. we can make you better, and you can pay us later.", story: true },
    { path: "gods/taken/act-1", text: "good. we'll be in touch.", story: true },
    { path: "gods/refused/act-1", text: "suit yourself.", story: true },
    { path: "gods/offer/act-2", text: "we can give you a little more. we'll take it out of you later.", story: true },
    { path: "gods/taken/act-2", text: "lovely. we'll see you later.", story: true },
    { path: "gods/refused/act-2", text: "all right. we'll ask again.", story: true },
    { path: "gods/offer/act-3", text: "nobody's ever beaten him on their own. let us help you.", story: true },
    { path: "gods/taken/act-3", text: "there. now show us something we haven't seen.", story: true },
    { path: "gods/refused/act-3", text: "good for you. we haven't seen that in a while.", story: true },
    // 8.5: the loss. One picture an act; Act 3's has an Attendant's line. Then Wheels picking up the zine, with no words.
    { path: "loss/act-3", text: "There. Good as new.", story: true },
    // 6.1: the page's key, the game's own plain words for the kinds of stop. T7 sets the final words.
    { path: "page/key/fight", text: "Fight", story: false },
    { path: "page/key/hard-fight", text: "Hard fight", story: false },
    { path: "page/key/stash", text: "Stash", story: false },
    { path: "page/key/rest", text: "Rest", story: false },
    { path: "page/key/shop", text: "Shop", story: false },
    { path: "page/key/boss", text: "Boss", story: false },
    { path: "fight/end-turn", text: "End turn", story: false },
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
  priests: { name: "the Wrights", trope: "the machine priests", acts: [1], want: "her wheels: every wheel is holy, and hers are unblessed", glance: "hooded robes over iron bodies, brass hands, cutters and clamps on long jointed arms, smoking censers on chains" },
  // The glance is the trope's free parts (research grimdark.md, the armoured knights' row: a giant in plate with the face
  // hidden, a squad that moves as one) and none of LN281's cues (the T2 referee's finding 4).
  knights: { name: "the Unbending", trope: "the armoured knights of a fanatic empire", acts: [1], want: "her standing still: nothing in the city moves without orders", glance: "giants in scarred plate as tall and narrow as a cathedral's pillars, under smooth bell helms that hide their faces, with bell-headed war hammers as long as a man; they move as one and turn slowly" },
  // LN520: a long staff that ends in a blade with a lit core. The blade's light polishes a mark off stone, or a skater off
  // a floor, so the joke of their polish stays and what they hold is a weapon. Stoppers and rope are what they fit to a
  // spot, never what they fight with. The core is lit cold white, never green: the research's row xenos-29 gives green-lit
  // machines to the theme's metal dead. Their lord carries no staff (xenos-22: the theme's collector carries one).
  keepers: { name: "the Attendants", trope: "the skeletal metal undead", acts: [1, 2, 3], want: "her off whatever their lord has acquired, and her wheel marks polished out", glance: "tall skeletons of dark, ancient metal in long museum guards' coats, each with a long staff that ends in a blade with a core lit cold white" },
  brutes: { name: "the Greedyguts", trope: "the green brutes", acts: [2], want: "to eat her", glance: "huge, green and wide-jawed, in scrap armour and bibs, with cleavers, meat hooks and spits as long as spears" },
  swarm: { name: "the Teeming", trope: "the devouring swarm", acts: [2], want: "the ground she is standing on, and her with it", glance: "pale grey crawling things in their thousands, chewing the concrete" },
  debtors: { name: "the Bought", trope: "the mutants: what the gods' price looks like when it lands", acts: [2], want: "to hand her one of their debts, since the gods do not mind who pays", glance: "skaters changed by what they bought: one floats, one cannot stop" },
  privateers: { name: "the Licensed", trope: "the licensed privateers", acts: [2], want: "her loot, with a licence", glance: "long coats, a stamped paper waved in one hand and a cutlass or a heavy pistol in the other" },
  hunter: { name: "the Huntsman", trope: "the trophy hunter", acts: [2], want: "the fastest thing left on the world, for his belt", glance: "a tall masked hunter with a long gun, a weighted net and a belt of trophies" },
  troupe: { name: "the Mummers", trope: "the clown troupe", acts: [3], want: "her as the Fool in their play, the one who falls", glance: "ragged painted masks, a cart stage, bells, and thin blades they dance with" },
  turncoats: { name: "the Oathless", trope: "the traitor knights", acts: [3], want: "her signed up to the gods, as they are", glance: "knights' armour split with cracks of dark light, swords gone black along the edge, and a paper to sign" },
  seers: { name: "the Forewarned", trope: "the space elves", acts: [3], want: "her turned back, from an end they have already seen", glance: "tall and thin, in long masks with the eyeholes too high, with long thin glaives" },
  collectors: { name: "the Bailiffs", trope: "the daemons: the dark gods' collectors", acts: [1, 2, 3], want: "what she owes", glance: "horned, hooved and tailed, in long coats, with long hooked blades for taking things" },
} as const satisfies Readonly<Record<string, Party>>;

export type PartyId = keyof typeof parties;

// ---- 6.1 What each fight is on the zine's page -----------------------------------------------------------------------

/** The shape of the spot a fight is skated at, drawn beside it on the page (L23). */
export type SpotShape = "stairs" | "rail" | "ledges" | "bowl" | "ramp" | "gap" | "floor";

/** What a cold open or a pool scene is on the page (6.1): a Fight or a Hard fight, whose fight it is, and its spot. */
export type PageStop = { readonly stop: "fight" | "hard-fight"; readonly party: PartyId; readonly spot: SpotShape };

export const page: Readonly<Record<string, PageStop>> = {
  "a1-first-boots": { stop: "fight", party: "conscripts", spot: "stairs" },
  "a1-first-shrine": { stop: "fight", party: "priests", spot: "stairs" },
  "a1-first-bell": { stop: "fight", party: "nuns", spot: "stairs" },
  "a1-sacks": { stop: "fight", party: "conscripts", spot: "ledges" },
  "a1-pilgrims": { stop: "fight", party: "nuns", spot: "stairs" },
  "a1-knees": { stop: "fight", party: "nuns", spot: "stairs" },
  "a1-hung": { stop: "fight", party: "priests", spot: "rail" },
  "a1-rite": { stop: "fight", party: "priests", spot: "ledges" },
  "a1-poster": { stop: "fight", party: "officers", spot: "ramp" },
  "a1-bells": { stop: "fight", party: "conscripts", spot: "ramp" },
  "a1-example": { stop: "hard-fight", party: "officers", spot: "ledges" },
  "a1-walker": { stop: "hard-fight", party: "priests", spot: "rail" },
  "a1-orders": { stop: "hard-fight", party: "knights", spot: "stairs" },
  "a1-again": { stop: "fight", party: "conscripts", spot: "rail" },
  "a1-marble": { stop: "fight", party: "keepers", spot: "floor" },
  "a1-label": { stop: "fight", party: "keepers", spot: "rail" },
  "a1-bridge": { stop: "fight", party: "knights", spot: "gap" },
  "a2-first-scouts": { stop: "fight", party: "brutes", spot: "ramp" },
  "a2-first-swarm": { stop: "fight", party: "swarm", spot: "ramp" },
  "a2-trench": { stop: "fight", party: "brutes", spot: "ramp" },
  "a2-seal": { stop: "fight", party: "privateers", spot: "ledges" },
  "a2-bigger": { stop: "fight", party: "privateers", spot: "rail" },
  "a2-bowl": { stop: "fight", party: "keepers", spot: "bowl" },
  "a2-air": { stop: "fight", party: "debtors", spot: "bowl" },
  "a2-debt": { stop: "fight", party: "debtors", spot: "ramp" },
  "a2-larder": { stop: "fight", party: "brutes", spot: "ledges" },
  "a2-hunt": { stop: "hard-fight", party: "hunter", spot: "floor" },
  "a2-pots": { stop: "fight", party: "brutes", spot: "bowl" },
  "a2-gap": { stop: "fight", party: "conscripts", spot: "gap" },
  "a2-road": { stop: "hard-fight", party: "swarm", spot: "floor" },
  "a3-first-brooms": { stop: "fight", party: "keepers", spot: "ledges" },
  "a3-first-play": { stop: "fight", party: "troupe", spot: "ramp" },
  "a3-ledges": { stop: "fight", party: "keepers", spot: "ledges" },
  "a3-seen": { stop: "fight", party: "keepers", spot: "rail" },
  "a3-masks": { stop: "fight", party: "seers", spot: "floor" },
  "a3-ditch": { stop: "fight", party: "keepers", spot: "ramp" },
  "a3-oath": { stop: "hard-fight", party: "turncoats", spot: "bowl" },
  "a3-early": { stop: "fight", party: "collectors", spot: "floor" },
  "a3-rewrite": { stop: "fight", party: "troupe", spot: "ramp" },
  "a3-lost": { stop: "fight", party: "conscripts", spot: "gap" },
  "a3-famous": { stop: "fight", party: "keepers", spot: "stairs" },
};

// ---- 7.1, 7.2 Where a tip points ----------------------------------------------------------------------------------------

/**
 * The hard fights a spot's tip may point at (B5.14-optional-list), in the order it takes them: it points at the first
 * that stands on a later row of her page. With none ahead of her it pays a little coin, as it does if the engine cannot
 * mark a fight (ask T2-tip). Each spot names a hard fight whose own row is later than its own, so its tip is not spent
 * on a fight that can only be behind her (the T2 referee's tuning 4 of round 2, mended in round 3: the Field Kitchen
 * stands from row 7 and pointed only at the Huntsman, who stands from row 5).
 */
export const tips: Readonly<Record<string, readonly string[]>> = {
  "a1-bells": ["a1-orders"],
  "a2-pots": ["a2-hunt", "a2-road"],
};
