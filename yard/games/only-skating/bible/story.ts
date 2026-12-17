// The story as data (DESIGN 6.2, 8.1): what stage T2 decided, written from
// `docs/yard/only-skating/story/synthesis.md`. The story checks of `packages/lint/src/story` read it
// (harness/checks/story/). Section numbers are synthesis.md's.
//
// Every key here names a role, never the title, the hook or a person's name, so a name changes in one place: people
// are roles (`player`, `mentor`, `villain`, `tagalong`, `chaser`, `boss-1`, `sellers`), facts are the part they play
// (`hook.goal`, `want.loot`, `price.later`, `turn.cost`), scenes are act and slot, and parties are their tropes
// (`conscripts`, `brutes`, `keepers`). `test/story.test.ts` reads the title from the manifest and fails on any key
// that carries one of its words or a word of a cast member's name.
//
// Every line is held to docs/yard/harness/WORDS.md: what its speaker would say, in whole sentences, and no line
// written so that a fact is in it. A scene's `states` is what its picture or its talk makes plain; section 8 gives the
// pictures. A way out with no words is one its picture carries: its `when` says what the picture shows. A way in by
// the narrator is a note in the zine, in an old skater's hand, written to the next skater.
//
// A scene's `day` is its row on the zine's page (6.3): 0 where the act opens, 1 the first fight, 1.5 home, 6 and 10
// the two rows every road crosses, 11 the Rest stops, 12 the boss. A pool scene's row is the lowest it can stand on,
// and none stands past row 9. Every pool scene is a fight at a spot: what it is on the page, whose fight it is and the
// spot's shape are in `page` at the foot of this file.
//
// 2026-12-13, LN264, the owner's example, loose, built first exactly as given, to the letter and in his lower case:
// "yeah, consequences are for other people." The dark gods say it when a landed 720 lets her off a debt, in a fight.
// It is in `strings` (`gods/let-off`) and in `bible/owner-words.json`. The ending never says it and never lands a 720
// for the player: its third picture reads what the run did (`a3-other`).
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
  { id: "player", name: "Scuff", role: "detective", want: "to skate the Deep End", fear: "standing still: in a line, in a pen, in a pot", voice: ["I'm going to skate it, Wheels."] },
  { id: "mentor", name: "Wheels", role: "ally", want: "to see somebody skate the Deep End before she dies", fear: "Scuff taking what she took", voice: ["They gave me the fastest legs in the city. Then they took them back."] },
  // The dark gods' salesman. He sells to everybody and sets nobody on her; he is never fought.
  { id: "villain", name: "Velvet", role: "villain", want: "to sell, to anybody who will buy", fear: "the dark gods losing interest in him", voice: ["Everybody falls. You don't have to."] },
  { id: "tagalong", name: "Nibs", role: "ally", want: "a go on a board", fear: "the Cook's pot", voice: ["I'm not going to eat you. I just want a go on your board."] },
  // The Levy's sergeant. He never jokes and never catches her.
  { id: "chaser", name: "Sergeant Tolley", role: "recurring", want: "to hand in one full sack, once", fear: "going back with nothing again", voice: ["And I have an order for your booty, miss."] },
  { id: "boss-1", name: "Colonel Grimshaw", role: "boss", gone: "a1-close", want: "his men paid before they turn on him", fear: "his own men", voice: ["My men haven't been paid since they were drafted. You're their wages."] },
  // Renamed from "Gristle the Cook" at T7 (LN282; the T2 referee's finding 7: a 2016 animated film's King Gristle leads
  // a kind that eats the small heroes). Both names are searched and judged in the research's names/searched.json.
  { id: "boss-2", name: "Suet the Cook", role: "boss", gone: "a2-close", want: "dinner in the pot before the camp eats the cook", fear: "an empty pot", voice: ["The quick ones always taste best."] },
  // The collector (LN261, LN270): a name and a design of his own. He keeps ground, and nothing alive.
  { id: "boss-3", name: "Lord Alabaster", role: "boss", want: "nothing he keeps ever touched", fear: "a mark", voice: ["Off the floor, please."] },
  // Several, rival, never named, numbered or coloured. They sell, and never chase.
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
  { id: "restless", name: "one of the Owing", role: "minor" },
  { id: "hunter", name: "the Huntsman", role: "minor" },
  { id: "clown", name: "a Mummer", role: "minor" },
  { id: "turncoat", name: "an Oathless knight", role: "minor" },
  { id: "seer", name: "one of the Forewarned", role: "minor" },
  { id: "taker", name: "a Bailiff", role: "minor" },
];

// ---- 3. The facts every run must see, each boss's reasons and the ties ---------------------------------------------

const facts: Bible["facts"] = [
  { id: "hook.goal", says: "Scuff is a skater in a city at war, and all she wants is to skate the Deep End, the oldest pool there is, which no skater with the zine ever reached." },
  { id: "want.loot", says: "The Levy, the city's unpaid conscripts, want her loot, and they call it booty." },
  { id: "want.ground", says: "Lord Alabaster lifts every great skating ground out of the world to keep it untouched, and wants her off all of it." },
  { id: "want.meal", says: "The Greedyguts, the green brutes of No Man's Land, want to eat her." },
  { id: "price.later", says: "The dark gods give their power first and always collect later, unless she lands a 720." },
  { id: "boss-1.harm", says: "By Colonel Grimshaw's order the Levy took Wheels's shop as the regiment's back pay.", harm: { by: "boss-1", to: "mentor" } },
  { id: "boss-1.why", says: "The Colonel has told his unpaid men that her loot is their back pay, and has parked the Pay Wagon in the only gate out of the city." },
  { id: "boss-1.tie", says: "The Pay Wagon runs on the gods' power, which Velvet sold the Colonel.", tie: { from: "boss-1", to: "villain", how: "staked by" } },
  { id: "boss-2.why", says: "Suet the Cook has promised his whole camp that she is dinner, and the camp sits across the only road to the dome." },
  { id: "boss-2.harm", says: "The Cook has hung Nibs over the pot for refusing to bring her in.", harm: { by: "boss-2", to: "tagalong" } },
  { id: "boss-2.tie", says: "Velvet sold the Cook his glowing cleaver.", tie: { from: "boss-2", to: "villain", how: "staked by" } },
  { id: "boss-3.harm", says: "Lord Alabaster is filling the Deep End with sand sooner than see it skated.", harm: { by: "boss-3", to: "player" } },
  { id: "boss-3.tie", says: "At the pool's edge the lord buys the gods' power from Velvet to keep her off his floor.", tie: { from: "boss-3", to: "villain", how: "staked by" } },
  { id: "turn.cost", says: "Velvet asked the dark gods never to let him fall, and the price is that he never lands: his wheels have not touched the ground since." },
  { id: "end.ridden", says: "Scuff skates the Deep End, and her line stays in it." },
];

// ---- 7.1 Act 1, Holy Ground ------------------------------------------------------------------------------------------

const act1: Scene[] = [
  // 8.1: three pictures. Wheels says the owner's "never ends well" (LN262, 2026-12-13). The armoured knights stand in
  // the first, which every run sees (LN281; the T2 referee's finding 4), as the painted picture has them.
  {
    key: "a1-intro", act: 1, day: 0, slot: "intro", title: "The Zine", fight: false,
    meets: meet(["player", "narrator"], ["mentor", "player"], ["sellers", "mentor"]),
    objects: ["obj.hook"], states: ["hook.goal"],
    lines: [
      say("narrator", "Everybody in this city is at war. Scuff would rather be skating.", { when: "the first picture: the city at war, a column of the Levy marching over a bridge, a row of the Unbending standing on the wall as still as pillars, and high above them all one small figure on a handrail" }),
      say("mentor", "That's the Deep End, the oldest pool there is. Every skater who had this zine drew in it, and not one of us got there.", { when: "the second picture: her shop, the zine held open on a hand-drawn pool with 720 scrawled up its wall" }),
      say("player", "I'm going to skate it, Wheels."),
      say("mentor", "Everyone between here and there will want something off you. And if something in the dark offers to help, don't take it. It never ends well.", { when: "the third picture: the whole road as a page of the zine, with blots of black ink in its margins and DON'T written over each" }),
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
      say("mentor", "He means your bag. Out the back, go on. I'll find you."),
    ],
  },
  // The cold opens: a run sees one. Three parties, three wants.
  { key: "a1-first-boots", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "Boots on the Stair", fight: true,
    opening: say("chaser", "There she goes! After the bag, lads!"),
    close: say("player", "You can keep the stairs.", { when: "from the bottom, looking back up" }) },
  { key: "a1-first-shrine", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "Wrights at the Bottom", fight: true,
    meets: meet(["priest", "priest"]),
    opening: say("priest", "Unblessed wheels! Bring them to the shrine!"),
    close: shown("The Wrights carry a pram's wheels off to their shrine instead.") },
  { key: "a1-first-bell", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "The Morning Bell", fight: true,
    meets: meet(["nun", "nun"]),
    opening: say("nun", "No wheels on the holy steps! Stop her!"),
    close: say("player", "Sorry, Sister!") },
  // 6.4: home, and the run's opening choice: two things left in the stash, of which she takes one, and a third that
  // is the gods', which she may take as well or leave. The villain is met here on every run, and names the way out
  // before she owes anything. The first hint at the turn, with its cover.
  {
    key: "a1-home", act: 1, day: 1.5, slot: "office", title: "The Stash", fight: false,
    meets: meet(["villain", "mentor"]), states: ["price.later"],
    lines: [
      say("villain", "Nice line down the steps. The stash is under the rail. Take one, everybody does.", { when: "sitting on the oldest rail in the city with his board across his knees" }),
      say("mentor", "Velvet. Your wheels still don't touch the ground.", { hint: { cover: "Velvet: \"That's how good I am.\"" } }),
      say("villain", "That's how good I am."),
      say("sellers", "Take the wrapped one. You can pay us later.", { when: "from the dark under the rail, as she reaches for the third thing, wrapped in a page with DON'T written on it" }),
      say("mentor", "Don't answer them, Scuff."),
      say("villain", "They always collect, kid. Unless you land a seven-twenty, and nobody does."),
    ],
  },
  // The collector, on every run: he lifts the ground she is standing on. She says the title once, as she would.
  {
    key: "a1-mid", act: 1, day: 6, slot: "midpoint", title: "The Lift", fight: false,
    meets: meet(["sweeper", "sweeper"], ["boss-3", "sweeper"]), states: ["want.ground"],
    opening: say("sweeper", "This square has been acquired by Lord Alabaster, miss. Could you lift your feet a moment?", { when: "hanging a velvet rope round the best ledges in the city, as chains come down out of the smoke" }),
    lines: [
      say("boss-3", "Young lady, you are standing on my collection. Off, please.", { when: "from a gallery in the smoke above, as the whole square lifts out of the street with her on it" }),
      say("player", "I'm not taking anything. I'm only skating it."),
      say("boss-3", "That is what I mean."),
    ],
    close: shown("She rides off the rising edge onto the roofs. The square goes up into the smoke on its chains, and where it stood there is a square hole."),
  },
  // The boss's reason, in his own mouth, and who sold him the wagon's power, in the picture.
  {
    key: "a1-late", act: 1, day: 10, slot: "late", title: "The Gate", fight: false,
    meets: meet(["ranker", "ranker"]), names: { people: ["boss-1", "villain"] }, states: ["boss-1.why", "boss-1.tie"],
    opening: say("boss-1", "Men! That skater is carrying your back pay! Bring it to me, and every one of you will be paid in full!", { when: "from the top of the Pay Wagon, parked in the only gate out, to the whole Levy drawn up before it" }),
    lines: [
      say("ranker", "He said that last year."),
      say("player", "Why's his wagon glowing?", { when: "a crack of dark light runs along its armour, and a man in a velvet coat is skating away from it without a sound" }),
      say("mentor", "Velvet's been selling. Somebody will pay for that later."),
    ],
    close: shown("The Colonel climbs down into the wagon's hatch, and its cannon turns round to the street."),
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
    close: say("boss-1", "There never is."),
  },
  // 8.2: the closing. The Colonel sits on his empty wagon; the sergeant goes after her anyway.
  {
    key: "a1-close", act: 1, day: 13, slot: "cutscene", title: "Through the Gate", fight: false,
    names: { people: ["boss-1"] },
    lines: [
      say("player", "That's the best skatepark I've ever seen.", { when: "through the gate: trenches, craters and a broken flyover, to the horizon" }),
      say("mentor", "That's a war."),
      say("chaser", "She's gone through the gate with the booty. Fall in, lads. We're going after her.", { when: "on the gate steps, with the sacks still empty" }),
      say("mentor", "Smell that? Something out there is cooking.", { when: "the gatehouse at night, Scuff asleep against her bag" }),
    ],
  },

  // ---- the pool (14): every piece is a fight at a spot ----
  fight("a1-sacks", 1, 2, "Pressed Men",
    note("The Levy walk this street every night with empty sacks, and they fill them off whoever's passing."),
    shown("The sacks are still empty.")),
  fight("a1-pilgrims", 1, 2, "The Holy Stair",
    note("This is the stair the pilgrims climb on their knees. It's also the best stair set in the city."),
    shown("One Sister is left at the top, ringing her hand bell for the others."),
    { optional: trick("Clear the whole stair in one", "card") }),
  after("a1-pilgrims", fight("a1-knees", 1, 3, "Sisters on the Stair",
    say("nun", "You came down our stair on wheels. You'll go back up it on your knees."),
    say("player", "I'll come back up it on wheels."),
    { meets: meet(["nun", "nun"]) })),
  fight("a1-hung", 1, 2, "The Wrights' Shrine",
    note("The Wrights keep a shrine of wheels here. They sing to it. Don't let them see yours."),
    shown("A hall of wheels hung like bells, every one of them ringing."),
    { optional: trick("Grind the shrine's rail from end to end", "gold") }),
  fight("a1-rite", 1, 4, "Wrights",
    say("priest", "Those wheels belong to the shrine."),
    say("player", "They're still on my board.", { when: "already gone" }),
    { meets: meet(["priest", "priest"]) }),
  // "Booty" in print, once, because the call said it first.
  fight("a1-poster", 1, 3, "Wanted",
    say("deputy", "That's her off the poster! Halt, in the name of the Colonel!", { when: "under a poster on every pillar: a bad drawing of her, and REWARD: HER BOOTY" }),
    shown("The poster has a moustache drawn on it, and there is a whistle on the ground."),
    { meets: meet(["deputy", "deputy"]), lines: [say("player", "That's a terrible drawing of me.")], optional: trick("Ride the wall over every poster", "card") }),
  // The owner's tip (B5.14-optional-list): the Unbending hear the bells and come down the next road.
  fight("a1-bells", 1, 4, "The Bell Tower",
    note("There's a ramp of old bells at the top of this tower. Every skater rings one on the way down."),
    shown("One bell is still swinging."),
    { optional: trick("Ring every bell on the way down", "tip") }),
  hard("a1-example", 1, 4, "The Provost",
    say("marshal", "Every trooper in this city is watching you. I'm going to show them what happens to anyone who runs.", { when: "with the troopers watching from a bridge" }),
    shown("The troopers on the bridge are very quiet."),
    { meets: meet(["marshal", "marshal"]) }),
  hard("a1-walker", 1, 5, "The Walking Cathedral",
    note("The Wrights' big cathedral gets up and walks. Its organ pipes make a quarter pipe, if you don't mind the noise."),
    say("player", "That was very loud."),
    { optional: trick("Hit every pipe", "card") }),
  hard("a1-orders", 1, 5, "The Unbending",
    say("plated", "Nothing in this city moves without orders. Stand still."),
    shown("The knight is still turning round."),
    { meets: meet(["plated", "plated"]), lines: [say("player", "No.")] }),
  after("a1-sacks", fight("a1-again", 1, 7, "Pressed Men Again",
    say("chaser", "That's her. She's still got the bag."),
    say("player", "And I'm keeping it."))),
  // The collector's people, after the lift: they rope off whatever she skates well.
  fight("a1-marble", 1, 7, "The Nave",
    say("sweeper", "The nave has been acquired, miss. Would you step off that, please?", { when: "on a floor of black marble as smooth as anything left in the world" }),
    shown("Her wheel marks cross the marble, and an Attendant is already on its knees with a cloth."),
    { optional: trick("Cross the whole nave on one push", "heal") }),
  fight("a1-label", 1, 8, "Spoken For",
    say("sweeper", "This rail is spoken for. We are fitting the stoppers now."),
    shown("One brass stopper lies on the ground, bent.")),
  fight("a1-bridge", 1, 8, "The Closed Bridge",
    say("plated", "This bridge is closed, by order. Turn round."),
    say("player", "I went under it."),
    { meets: meet(["plated", "plated"]) }),
];

// ---- 7.2 Act 2, No Man's Land ---------------------------------------------------------------------------------------

const act2: Scene[] = [
  // 8.2: the opening. It names the boss and what he has promised, and a lifted crater crosses the sky in its picture.
  {
    key: "a2-open", act: 2, day: 0, slot: "cutscene", title: "The Dinner Pot", fight: false,
    meets: meet(["tagalong", "tagalong"], ["boss-2", "tagalong"]), states: ["want.meal"],
    lines: [
      say("tagalong", "I'm Nibs. I'm not going to eat you. I just want a go on your board.", { when: "a young brute, twice her size, climbing out of a trench; far off a pot as big as a house is being banged like a gong, and a whole crater hangs in the sky on chains" }),
      say("player", "Who's banging that?"),
      say("tagalong", "That's Suet the Cook, ringing his pot. He's told the whole camp you're dinner."),
      say("mentor", "Greedyguts. Don't stand still out here."),
    ],
  },
  { key: "a2-first-scouts", act: 2, day: 1, slot: "cold-open", group: "a2-first", title: "Scouts", fight: true,
    meets: meet(["scout", "scout"]),
    opening: say("scout", "Smells like dinner."),
    close: say("player", "Not tonight.") },
  { key: "a2-first-swarm", act: 2, day: 1, slot: "cold-open", group: "a2-first", title: "The Teeming", fight: true,
    opening: note("Something eats the concrete here. Don't stand still."),
    close: shown("A ramp has been chewed to half its size.") },
  // Home. Wheels's price, told once, as a fact. The second hint, with its cover.
  {
    key: "a2-home", act: 2, day: 1.5, slot: "office", title: "The Bunker", fight: false,
    lines: [
      say("tagalong", "Sorry.", { when: "he has stood on her board and snapped it in two, and is eating the half in his hand" }),
      say("mentor", "I'll make you one out of a door."),
      say("tagalong", "What happened to your legs?"),
      say("mentor", "They gave me the fastest legs in the city. Then they took them back."),
      say("tagalong", "The man in the long coat went past in the night. He didn't leave any tracks in the mud.", { hint: { cover: "Wheels: \"He never does. He'll tell you it's style.\"" } }),
      say("mentor", "He never does. He'll tell you it's style."),
    ],
  },
  // The salesman sells to the boss in front of her. The third hint, with its cover.
  {
    key: "a2-mid", act: 2, day: 6, slot: "midpoint", title: "The Cook's Fire", fight: false,
    names: { people: ["boss-2", "villain"] }, states: ["boss-2.tie"],
    opening: note("Stay out of sight of the Greedyguts' kitchen."),
    lines: [
      say("player", "You sold him that.", { when: "from the lip of a trench she has watched Velvet hand the Cook a cleaver that glows with dark light; he has seen her, waved, and drifted up beside her" }),
      say("villain", "I sell to everybody, kid. That's the job."),
      say("player", "You don't even skate. You just float over it.", { hint: { cover: "Velvet: \"I've done my skating.\"" } }),
      say("villain", "I've done my skating. Everybody falls. You don't have to."),
      say("player", "Stay away from me."),
    ],
    close: say("villain", "You know where I'll be.", { when: "already going" }),
  },
  // The harm, before the fight: the Cook takes Nibs.
  {
    key: "a2-late", act: 2, day: 10, slot: "late", title: "The Old Road", fight: false,
    names: { people: ["boss-2"] }, states: ["boss-2.why", "boss-2.harm"],
    opening: say("boss-2", "Nibs! Bring her here, and there's a leg in it for you.", { when: "through cupped hands, from the camp that sits across the old highway, the only road to the dome" }),
    lines: [
      say("tagalong", "No."),
      say("boss-2", "Then you'll do for a starter.", { when: "picking him up by his bib" }),
      say("player", "Put him down."),
    ],
    close: shown("The Cook hangs Nibs over the pot by his bib, and the camp lays a long table across the road with a napkin at the head."),
  },
  {
    key: "a2-boss", act: 2, day: 12, slot: "boss", title: "Suet the Cook", fight: true,
    names: { people: ["boss-2"] },
    opening: say("boss-2", "The quick ones always taste best.", { when: "testing the cleaver's edge on his thumb" }),
    lines: [say("player", "Then you'll have to catch me.")],
    close: say("boss-2", "I'm starving.", { when: "sitting in the mud by the pot on its side, the cleaver's glow gone out, as Nibs climbs down" }),
  },
  // 8.3: the closing. The camp wanders off hungry, and the dome is on the horizon.
  {
    key: "a2-close", act: 2, day: 13, slot: "cutscene", title: "The Dome", fight: false,
    names: { people: ["boss-2", "boss-3"] },
    lines: [
      say("tagalong", "Can I come?", { when: "holding a door on four wheels, as the camp wanders off across the craters behind the Cook" }),
      say("player", "Bring your board."),
      say("mentor", "That's Lord Alabaster's dome. Everything he ever lifted is in there, and so is the Deep End.", { when: "at the end of the old highway: a dome as big as a city with a blue sky inside it, and lifted squares and craters going in on their chains" }),
    ],
  },

  // ---- the pool (11) ----
  fight("a2-trench", 2, 2, "The Long Trench",
    note("This trench runs for miles. It's the best half-pipe left anywhere."),
    say("player", "Tell him I said no."),
    { meets: meet(["scout", "scout"]), lines: [say("scout", "Here, she's the one the Cook wants.")], optional: trick("Ride it to the far end", "card") }),
  fight("a2-seal", 2, 2, "The Licensed",
    say("raider", "This is a licence to take anything in No Man's Land, and that means your bag.", { when: "waving a paper with a seal on a ribbon" }),
    shown("The licence blows away across the craters."),
    { meets: meet(["raider", "raider"]), lines: [say("player", "Who signed it?"), say("raider", "Never you mind.")] }),
  after("a2-seal", fight("a2-bigger", 2, 7, "More Licences",
    say("raider", "We've got a new licence. It's bigger."),
    say("player", "Who signed this one?"),
    { meets: meet(["raider", "raider"]) })),
  // The collector's people, out on the front: they lift what she skates.
  fight("a2-bowl", 2, 3, "The Crater",
    note("This crater is a perfect bowl. They still shell it now and then, so don't stay long."),
    shown("Her line runs round the bowl, and the bowl is going up on its chains with the Attendants still polishing."),
    { lines: [say("sweeper", "This crater has been acquired, miss. We are lifting it today.")], optional: trick("Carve the whole rim", "card") }),
  // What the gods' price looks like when it lands, on a skater. He warns her first.
  fight("a2-air", 2, 3, "The Floating Man",
    say("floater", "I asked them for more air. Don't ask them for anything.", { when: "hanging in the air over a crater with his board under his feet, a crack of dark light in it" }),
    shown("He is still up there, waving."),
    { meets: meet(["floater", "floater"]), optional: trick("Get high enough to hand him a can", "heal") }),
  after("a2-air", fight("a2-debt", 2, 4, "The Owing",
    say("restless", "They're offering again. I'd say no, but I never did.", { when: "a skater who cannot stop moving, circling her" }),
    // A way out true whether or not the run owes (the T2 referee's finding 6): the picture shows his price.
    shown("He goes off round the crater, still circling, and cannot stop."),
    { meets: meet(["restless", "restless"]) })),
  fight("a2-larder", 2, 4, "The Larder",
    say("scout", "Cook says nobody eats till she's caught. So hold still."),
    say("player", "Eat something else."),
    { meets: meet(["scout", "scout"]) }),
  hard("a2-hunt", 2, 5, "The Huntsman",
    say("hunter", "I've hunted everything on this world. You're the fastest thing left."),
    shown("The Huntsman walks off with his net, looking for something slower."),
    { meets: meet(["hunter", "hunter"]) }),
  // The owner's tip again: the whole camp comes running up the next road.
  fight("a2-pots", 2, 7, "The Field Kitchen",
    note("The Greedyguts' field kitchen. The pots are as big as a house."),
    shown("One pot is rolling away down the trench."),
    { optional: trick("Knock every pot over", "tip") }),
  // The sergeant has followed her through the gate. He never jokes.
  fight("a2-gap", 2, 8, "The Flyover",
    say("chaser", "The order still stands, miss.", { when: "his section drawn up across the old flyover, which ends in mid-air behind them" }),
    say("chaser", "Is it hard, the spinning?", { when: "watching her go" }),
    { lines: [say("player", "I know.")], optional: trick("Jump the gap", "gold") }),
  hard("a2-road", 2, 9, "The Teeming, Grown",
    note("The swarm's been eating here for weeks. There isn't much road left."),
    shown("All that is left of the road is a strip one board wide, with her wheel marks down it.")),
];

// ---- 7.3 Act 3, the Deep End ----------------------------------------------------------------------------------------

const act3: Scene[] = [
  // 8.3: the opening. The lord's voice, from everywhere at once.
  {
    key: "a3-open", act: 3, day: 0, slot: "cutscene", title: "Please Keep Off", fight: false,
    names: { people: ["boss-3"] },
    lines: [
      say("sweeper", "Please keep off the exhibits.", { when: "at the dome's door, a hundred feet high; beyond it, under a painted blue noon, pools and plazas and stair sets stand on plinths behind velvet ropes" }),
      say("boss-3", "You are standing on the finest concrete in the galaxy, young lady. Off it, please."),
      say("player", "That's why I came."),
    ],
  },
  { key: "a3-first-brooms", act: 3, day: 1, slot: "cold-open", group: "a3-first", title: "Attendants", fight: true,
    opening: say("sweeper", "Please step off the exhibit."),
    close: shown("An Attendant polishes the spot where she was.") },
  { key: "a3-first-play", act: 3, day: 1, slot: "cold-open", group: "a3-first", title: "The Play", fight: true,
    meets: meet(["clown", "clown"]),
    opening: say("clown", "We play every skater who comes this far, and every one of them falls in the last act. You're the Fool.", { when: "from a cart stage" }),
    close: say("player", "Not in this one.") },
  // Home. Wheels's own bargain, and the fourth hint, with its cover.
  {
    key: "a3-home", act: 3, day: 1.5, slot: "office", title: "The Wall", fight: false,
    names: { people: ["villain"] },
    lines: [
      say("mentor", "That's mine. I got this far, once.", { when: "running her hand along a wall inside the door, where every skater who got this far scratched a name" }),
      say("tagalong", "Did you skate it?"),
      say("mentor", "No. Something in the dark offered me a hand."),
      say("player", "Velvet's name is here, right at the top.", { hint: { cover: "Wheels: \"He got further than any of us.\"" } }),
      say("mentor", "He got further than any of us."),
    ],
  },
  // The fifth hint, drawn, with its cover in the Attendant's mouth.
  {
    key: "a3-mid", act: 3, day: 6, slot: "midpoint", title: "The Exhibits", fight: false,
    names: { people: ["villain"] },
    opening: note("Every famous spot you've ever heard of is in here, kept like new."),
    drawn: [{ what: "Two Attendants polish her wheel marks out of the old stair set behind her. Velvet has drifted down the same stairs, and there is nothing behind him to polish.", hint: { cover: "An Attendant: \"The gentleman never leaves a mark, miss.\"" } }],
    lines: [say("sweeper", "The gentleman never leaves a mark, miss.")],
    close: say("player", "They're polishing me off."),
  },
  // The turn (7.4): the first thing nothing explains away. He cannot come down.
  {
    key: "a3-late", act: 3, day: 10, slot: "late", title: "The Deep End", fight: false,
    names: { people: ["boss-3", "villain"] }, states: ["boss-3.harm", "turn.cost"],
    opening: say("boss-3", "Fill it in.", { when: "on the coping of a drained pool, deep and wide and pale, with a faded 720 on its far wall, to Attendants with carts of sand" }),
    lines: [
      say("villain", "You won't stay on that floor, kid. Want some help?", { when: "on the coping, his wheels a finger's width above it" }),
      say("player", "You got here once. Come down and skate it with me."),
      say("villain", "I can't, kid.", { hint: { cover: null } }),
      say("mentor", "He asked them never to let him fall. He hasn't touched the ground since."),
    ],
    close: shown("The Attendants tip the first cart, and Scuff drops in."),
  },
  // The lord buys what she would not, in front of her. His glove is dress, and the scuff on it is the story's. He asks as
  // a man who has heard of a salesman would, and knows of no other buyer (the T2 referee's finding 5).
  {
    key: "a3-boss", act: 3, day: 12, slot: "boss", title: "Lord Alabaster", fight: true,
    names: { people: ["boss-3", "villain"] }, states: ["boss-3.tie"],
    opening: say("boss-3", "You, sir. I am told you sell things.", { when: "to Velvet, across the pool" }),
    lines: [
      say("villain", "Anything you like. You pay later."),
      say("boss-3", "Off the floor, please.", { when: "as the pool's floor cracks with dark light and heaves under her" }),
      say("player", "It's a pool. It wants skating."),
    ],
    close: shown("Lord Alabaster sits on the coping, holding up a white glove with a black scuff on it, and looks at it for a long time."),
  },
  // 8.4: the ending. No 720 is landed for the player, and the owner's line is not said here.
  {
    key: "a3-end", act: 3, day: 13, slot: "ending", title: "One Session", fight: false,
    names: { people: ["boss-3"] }, states: ["end.ridden"],
    lines: [
      say("mentor", "There. Somebody skated it.", { when: "the second picture: Scuff carving the Deep End under the painted noon, Wheels and Nibs at the coping" }),
      say("chaser", "Put her booty down as lost, lads.", { when: "at the dome's door, his section sitting down on the plinths to watch, their sacks still empty" }),
      say("boss-3", "Leave it. This one stays.", { when: "the third picture: he stops an Attendant's hand over her line in the pool, and hangs a rope round it himself" }),
    ],
  },
  // The fourth picture reads what the run did. A run whose 720 let her off a debt sees who paid for it.
  {
    key: "a3-other-falls", act: 3, day: 13.3, slot: "ending", group: "a3-other", title: "Other People", fight: false,
    names: { people: ["villain"] },
    lines: [
      say("sellers", "He owed us. You know how it is.", { when: "Velvet's board is cracked with dark light from end to end, a crack for every debt she was let off; his wheels touch the coping with a small sound, the first they have made, and he falls flat on his back" }),
      say("villain", "I'd forgotten what that feels like.", { when: "lying there, with his palms on the concrete" }),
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
    note("This plaza had a fountain and a hundred ledges, and skaters were thrown out of it every day for years."),
    shown("An Attendant chases her across it with a broom."),
    { optional: trick("Grind every ledge", "card") }),
  after("a3-ledges", fight("a3-seen", 3, 4, "More Attendants",
    say("sweeper", "You were seen on the plaza, miss. The exhibits are not to be ridden."),
    shown("The Attendants sweep up after themselves."))),
  fight("a3-masks", 3, 3, "The Forewarned",
    say("seer", "We have seen how this ends. Go home.", { when: "in a long mask with its eyeholes too high" }),
    shown("The masks are gone, and nothing was said."),
    { meets: meet(["seer", "seer"]), lines: [say("player", "You didn't say how it ends.")] }),
  fight("a3-ditch", 3, 3, "The Ditch",
    note("A concrete ditch from a world that's gone. Skaters rode it for years before anyone built them anywhere to skate."),
    say("player", "I'd have ridden it too."),
    { optional: trick("Ride it to the end", "heal") }),
  hard("a3-oath", 3, 4, "The Oathless",
    say("turncoat", "They made us strong. They'd do the same for you.", { when: "his armour split with dark light" }),
    shown("The knight's crack glows brighter, and he is on his knees."),
    { meets: meet(["turncoat", "turncoat"]), lines: [say("player", "Look what it did to you.")] }),
  // It reads whether or not the run owes: either they are collecting, or they are early.
  fight("a3-early", 3, 5, "The Bailiffs",
    say("taker", "We're here about what you owe.", { when: "in a long coat, with a hook for taking things" }),
    shown("The hook is left behind."),
    { meets: meet(["taker", "taker"]), lines: [say("player", "I don't owe anything."), say("taker", "Then we're here early.")] }),
  after("a3-first-play", fight("a3-rewrite", 3, 7, "The Play, Again",
    say("clown", "We've rewritten the last act. You still fall."),
    say("player", "Rewrite it again."),
    { meets: meet(["clown", "clown"]) })),
  fight("a3-lost", 3, 7, "A Long Way for a Bag",
    say("chaser", "We've come a long way for that bag, miss.", { when: "his section among the plinths, a long way from home" }),
    say("chaser", "I'm not going home empty-handed again."),
    { lines: [say("player", "You could just go home.")] }),
  fight("a3-famous", 3, 8, "The Stairs of Old",
    say("sweeper", "Have you an appointment?", { when: "at the top of the most famous stairs of a lost age, where there were always guards" }),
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
    // LN264 (2026-12-13): the owner's line, built first exactly as given, to the letter. The dark gods say it once, at
    // speaking volume, when a landed 720 lets her off a debt. No other screen says it.
    { path: "gods/let-off", text: "yeah, consequences are for other people.", story: true },
    // 6.5: the dark gods' offer, one an act, with what they say when it is taken and when it is refused. They make it
    // at the stash and wherever she rests.
    // Said at the stash and at every Rest of Act 1, so it names the stair it means (the T2 referee's finding 6).
    { path: "gods/offer/act-1", text: "We watched the first skater in this city fall down the cathedral steps. You're better than she was. Want to be better still?", story: true },
    { path: "gods/taken/act-1", text: "Lovely. Now we've both got something to look forward to.", story: true },
    { path: "gods/refused/act-1", text: "Suit yourself. We've got forever.", story: true },
    { path: "gods/offer/act-2", text: "We can give you a little more air. We'll take it out of you later.", story: true },
    { path: "gods/taken/act-2", text: "We'll let you down gently. Eventually.", story: true },
    { path: "gods/refused/act-2", text: "We've seen that face before. They all come back.", story: true },
    { path: "gods/offer/act-3", text: "You won't beat him clean. Nobody has. We could help.", story: true },
    { path: "gods/taken/act-3", text: "There. Now go and do something we haven't seen.", story: true },
    { path: "gods/refused/act-3", text: "Good. We haven't seen that in a while.", story: true },
    // 8.5: the loss. One picture an act; Act 3's has a line. Then Wheels, picking up the zine.
    { path: "loss/act-3", text: "There. Good as new.", story: true },
    { path: "loss/line", text: "She got further than most.", story: true },
    // 6.2: Wheels at her cart, one line an act; the zine's note on a Rest and on each Stash.
    { path: "shop/act-1", text: "I got the cart out the back before they got the shop. What do you need?", story: true },
    { path: "shop/act-2", text: "Everything's dearer past the gate. I had to carry it.", story: true },
    { path: "shop/act-3", text: "This is the last of what I've got. Spend it here.", story: true },
    { path: "rest/note", text: "Skaters have slept here for years. If something talks to you in the dark, don't answer.", story: true },
    { path: "stash/act-1/font", text: "Somebody left a stash in the dry font. Leave something back if you can.", story: true },
    { path: "stash/act-1/bell", text: "It's under the big bell. You'll have to lift it.", story: true },
    { path: "stash/act-2/tank", text: "There's a stash inside the tank with the broken track.", story: true },
    { path: "stash/act-3/case", text: "There's a board in a glass case here. The label says it's the oldest one there is.", story: true },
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
  /** What a player knows it by at a glance, in a design that is the game's own. */
  readonly glance: string;
};

export const parties = {
  conscripts: { name: "the Levy", trope: "the empire's conscript infantry", acts: [1, 2, 3], want: "her loot, which they call booty: it is their back pay", glance: "mismatched helmets, long coats, bayonets, empty sacks" },
  officers: { name: "the Provosts", trope: "the political officers", acts: [1], want: "to make an example of her, so that no trooper thinks of skating off", glance: "peaked caps, black coats, a whistle and a pistol" },
  nuns: { name: "the Sisters of the Stair", trope: "the warrior nuns", acts: [1], want: "her back up the holy stair on her knees", glance: "armoured nuns in tall starched white headdresses, with door-shaped shields and hand bells" },
  priests: { name: "the Wrights", trope: "the machine priests", acts: [1], want: "her wheels: every wheel is holy, and hers are unblessed", glance: "hooded robes, brass hands, censers on chains, a shrine of hung wheels" },
  // The glance is the trope's free parts (research grimdark.md, the armoured knights' row: a giant in plate with the face
  // hidden, a squad that moves as one) and none of LN281's cues (the T2 referee's finding 4).
  knights: { name: "the Unbending", trope: "the armoured knights of a fanatic empire", acts: [1], want: "her standing still: nothing in the city moves without orders", glance: "giants in plate as tall and narrow as a cathedral's pillars, under smooth bell helms that hide their faces, with bell-headed hammers; they move as one and cannot turn fast" },
  keepers: { name: "the Attendants", trope: "the skeletal metal undead", acts: [1, 2, 3], want: "her off whatever their lord has acquired, and her wheel marks polished out", glance: "tall silver skeletons in museum guards' coats, with brooms, cloths, brass stoppers and velvet rope" },
  brutes: { name: "the Greedyguts", trope: "the green brutes", acts: [2], want: "to eat her", glance: "huge, green and wide-jawed, in scrap and bibs, with forks and spits" },
  swarm: { name: "the Teeming", trope: "the devouring swarm", acts: [2], want: "the ground she is standing on, and her with it", glance: "pale grey crawling things in their thousands, chewing the concrete" },
  debtors: { name: "the Owing", trope: "the mutants: what the gods' price looks like when it lands", acts: [2], want: "her to take the offer, and be one of them", glance: "skaters changed by what they bought: one floats, one cannot stop" },
  privateers: { name: "the Licensed", trope: "the licensed privateers", acts: [2], want: "her loot, with a licence", glance: "long coats, a seal on a ribbon, a paper they wave" },
  hunter: { name: "the Huntsman", trope: "the trophy hunter", acts: [2], want: "the fastest thing left on the world, for his belt", glance: "a tall masked hunter with a net and a belt of trophies" },
  troupe: { name: "the Mummers", trope: "the clown troupe", acts: [3], want: "her as the Fool in their play, the one who falls", glance: "ragged painted masks, a cart stage, bells" },
  turncoats: { name: "the Oathless", trope: "the traitor knights", acts: [3], want: "her signed up to the gods, as they are", glance: "knights' armour split with cracks of dark light" },
  seers: { name: "the Forewarned", trope: "the space elves", acts: [3], want: "her turned back, from an end they have already seen", glance: "tall and thin, in long masks with the eyeholes too high" },
  collectors: { name: "the Bailiffs", trope: "the daemons: the dark gods' collectors", acts: [1, 2, 3], want: "what she owes", glance: "horned, hooved and tailed, in long coats, with hooks for taking things" },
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
