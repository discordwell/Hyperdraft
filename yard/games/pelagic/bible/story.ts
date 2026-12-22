// The story as data: who is in it, what every run must see, each act's scenes, and an Unknown's ways. The story checks
// (packages/lint/src/story, harness/checks/story/) read it; docs/yard/pelagic/story/synthesis.md says why.
//
// Every key names a role, never the title, the hook or a person's name, so a name changes in one place: people are roles
// (`player`, `villain`, `mate`, `scout`, `elder`, `guide`, `boss-1`), facts are the part they play (`hook.fall`,
// `boss-1.tie`, `turn.garden`), and scenes are act and slot.
//
// Every line is what its speaker would say, in whole sentences (docs/yard/harness/WORDS.md), and none is written so that
// a fact is in it. A scene's `states` is what its picture or its talk makes plain. A way out with no words is one its
// picture carries: its `when` says what the picture shows.
//
// A scene's `day` is its row on the page of the slope: 0 the top of the depth, 1 the first fight (the act's three cold
// opens stand there side by side, and she picks one), 1.5 the den where the gang stops, 6 the place every way crosses, 11
// the last dens before the boss, 12 the boss. A pool scene's row is the first it can stand on, and a run can deal it on
// any later row, so a piece says nothing that a later row makes untrue. Two kinds of piece are not dealt by themselves: a
// tipped fight stands only on the row right below the Unknown whose tip puts it there, and the eel is fought at once
// where *A Sunken Boat* stands, when its hold is searched. A pool piece with no hunt of its own (content/keys.ts
// `FIGHTS`) is on no page yet.
//
// No line gives a year, an age or a count of years, so the story keeps no chronology.

import type { Bible, Line, Optional, Scene, Speaker } from "../../../packages/lint/src/story/types.ts";

const say = (by: Speaker, text: string, more: Omit<Line, "by" | "text"> = {}): Line => ({ by, text, ...more });
/** A way in or out that the picture carries, with no words. */
const shown = (when: string): Line => ({ by: "narrator", text: "", when });
const meet = (...people: readonly (readonly [string, Speaker])[]) => people.map(([person, by]) => ({ person, by }));

// Three deeds, each a condition on how the fight ends (mechanics/fall/run.ts `deedDone`).
/** Win with Bosun and Whisk both on her side. */
const everyone = (kind: Optional["pays"][number]["kind"]): Optional => ({ name: "Bring everyone through", pays: [{ kind }] });
/** Win without the player losing any health. */
const untouched = (kind: Optional["pays"][number]["kind"]): Optional => ({ name: "Don't get touched", pays: [{ kind }] });
/** Win with three followers or more on her side. */
const crowd = (kind: Optional["pays"][number]["kind"]): Optional => ({ name: "Win in a crowd", pays: [{ kind }] });

/** A pool piece with a fight: its way in and its way out. On the page it is a Fight. */
const fight = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  key, act, day, title, slot: "pool", opening, close, fight: true, ...more,
});
/** On the page it is a Hard fight. */
const hard = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  ...fight(key, act, day, title, opening, close, more), slot: "elite",
});
/**
 * A pool piece with nobody to fight. On the page it is an Unknown: its two or three ways are in `choices`, and
 * two of them can always be taken.
 */
const unknown = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  key, act, day, title, slot: "pool", opening, close, fight: false, ...more,
});

// ---- The cast ---------------------------------------------------------------------------------------------------

const cast: Bible["cast"] = [
  { id: "player", name: "Maren", role: "detective", want: "her young to hatch with food all round them", fear: "the gang being eaten for following her", voice: ["Then stay close to me."] },
  { id: "mate", name: "Bosun", role: "ally", want: "to see Maren safe, and then to go home to the shelf", fear: "the dark", voice: ["I can't see a thing down there."] },
  // Away: in Glim's mouth from the canyon until her fight closes.
  { id: "scout", name: "Whisk", role: "ally", want: "to be the first to see everything", fear: "teeth, all of them", voice: ["I'll go and look. I'm the fastest."], away: [{ from: "a2-late", back: "a2-boss" }] },
  { id: "elder", name: "Old Hollis", role: "recurring", want: "to eat, eventually; he is never in a hurry", fear: "nothing he will admit to", voice: ["Don't worry, Bosun, I'm not hungry yet."] },
  { id: "villain", name: "Carmine", role: "villain", want: "the whole whale for his pack, so that it is the biggest in the sea", fear: "being slow in front of his pack", voice: ["Only the slow ones.", "They go when I say they go."], gone: "a3-end" },
  // She turns back at the canyon's foot: the bottom is too cold for her.
  { id: "guide", name: "Agnes", role: "recurring", want: "to be left alone to eat what falls", fear: "everything that hunts", voice: ["Please don't eat me. I only eat what falls."], gone: "a2-close" },
  { id: "boss-1", name: "Broadbill", role: "boss", want: "something easier to catch than squid", fear: "nothing in the blue", voice: ["Squid. I should have stuck to squid."], gone: "a1-close" },
  { id: "boss-2", name: "Auntie Glim", role: "boss", want: "everything that comes to her light", fear: "the cold, and an empty mouth", voice: ["Come into the light, dears. It's so cold out there."], gone: "a2-close" },
  // Minor speakers, each with no name of their own.
  { id: "rank", name: "a squid of the pack", role: "minor", want: "to keep up, because the pack eats the ones who fall behind" },
  { id: "first-there", name: "the crab", role: "minor" },
  { id: "swarm", name: "a firefly squid", role: "minor" },
  { id: "walker", name: "a sea pig", role: "minor" },
];

// ---- The facts every run must see, each boss's reasons and the ties ---------------------------------------------

const facts: Bible["facts"] = [
  { id: "hook.fall", says: "A whale has died and is sinking to the bottom of the sea, and every hunter in the sea is going down after it." },
  { id: "hook.want", says: "Maren is going down after it to lay her eggs where it lands, because a whale feeds the bottom for years." },
  { id: "villain.whole", says: "Carmine wants the whole whale for his pack, and his pack eats its own slow ones." },
  { id: "boss-1.tie", says: "Carmine told Broadbill the gang is easier to catch than squid.", tie: { from: "boss-1", to: "villain", how: "paid by" } },
  { id: "boss-1.harm", says: "Broadbill has cut Bosun's tail.", harm: { by: "boss-1", to: "mate" } },
  { id: "boss-1.way", says: "Broadbill is circling across the way down." },
  { id: "boss-2.way", says: "The slope narrows to one canyon, the only way down, and one warm light sits in its mouth." },
  { id: "boss-2.tie", says: "Carmine promised Auntie Glim every fish in the gang if she sat in the canyon.", tie: { from: "boss-2", to: "villain", how: "paid by" } },
  { id: "boss-2.harm", says: "Auntie Glim has Whisk in her mouth.", harm: { by: "boss-2", to: "scout" } },
  { id: "villain.bit", says: "Carmine's pack took a bite out of Agnes's cloak.", harm: { by: "villain", to: "guide" } },
  { id: "cost.arm", says: "Maren loses an arm getting Whisk out of Glim's jaws, and has seven for the rest of the run." },
  { id: "boss-3.holds", says: "Carmine's pack reached the whale first, rings it, and has driven everything else on the bottom off it." },
  { id: "boss-3.harm", says: "Carmine will let her lay her eggs nowhere but the bare mud, where something would find them.", harm: { by: "villain", to: "player" } },
  { id: "boss-3.cold", says: "His pack is pale with cold and does not leave until he says." },
  { id: "turn.garden", says: "A whale on the bottom becomes a garden that feeds everything that comes to it for years, and nobody could keep one." },
  { id: "end.left", says: "When Carmine is beaten in front of his pack, the pack leaves him." },
  { id: "end.laid", says: "Maren lays her eggs in the whale's jaw and stays with them, and the young hatch into a garden." },
];

// ---- Act 1, the Blue --------------------------------------------------------------------------------------------

const act1: Scene[] = [
  // Three pictures. The hunters rising toward the whale from all over the blue are the second picture's, not a line's.
  {
    key: "a1-intro", act: 1, day: 0, slot: "intro", title: "The Whale Goes Down", fight: false,
    meets: meet(["scout", "player"], ["elder", "mate"], ["mate", "elder"], ["player", "mate"]),
    objects: ["goal", "clutch"], states: ["hook.fall", "hook.want"],
    lines: [
      say("scout", "Is it asleep?", { when: "the first picture: the shelf's edge, and a whale sinking past it" }),
      say("player", "No, Whisk, it's dead. It's going all the way to the bottom."),
      say("mate", "Careful. That's Old Hollis.", { when: "the second picture: shapes rising toward the whale from all over the blue, and close by a huge grey shark, very slow" }),
      say("elder", "Don't worry, Bosun, I'm not hungry yet. I'm saving myself for that whale. One of those feeds the bottom for years."),
      say("player", "Years? Then that's where I'm laying my eggs."),
      say("mate", "Maren, it's a long way down, and it gets dark.", { when: "the third picture: Maren going over the shelf's edge, the gang after her" }),
      say("player", "Then stay close to me."),
    ],
  },
  {
    key: "a1-call", act: 1, day: 0.5, slot: "call", title: "Hundreds of Them", fight: false,
    meets: meet(["villain", "mate"], ["rank", "mate"]), states: ["villain.whole"],
    lines: [
      say("mate", "That's Carmine and his pack. They eat their own, you know.", { when: "squid all round the gang, hundreds of them, flashing red and white; the biggest comes close" }),
      say("villain", "Only the slow ones. Go back to your shelf, cousin. That whale is for my pack, every bit of it."),
      say("player", "It's a big whale."),
      say("villain", "It's a big pack."),
      shown("the whole pack goes down into the blue at once"),
    ],
  },
  // The cold opens: all three stand on row 1 with their marks, and the player picks one, so a run sees one.
  { key: "a1-first-stragglers", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "Stragglers", fight: true,
    opening: say("rank", "Carmine says nobody follows us down."), close: say("player", "Tell him we're coming anyway.") },
  { key: "a1-first-threads", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "A Curtain of Threads", fight: true,
    opening: say("scout", "Don't touch the threads. Whatever you do, don't touch them.", { when: "a curtain of fine threads hangs across the way down, too long to see the end of" }),
    close: shown("the gang through a gap, the threads swaying behind them") },
  { key: "a1-first-fangs", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "A Mouthful of Fangs", fight: true,
    opening: say("mate", "Look at the teeth on that.", { when: "a long silver fish with a tall sail on its back" }), close: say("scout", "Is it gone? Tell me it's gone.") },
  // Where the gang stops after the first fight. The run's opening choice is here: one of three things the den's
  // last owner left (`choices`). The elder's line is the first hint at the turn, and Bosun gives its plain reading.
  {
    key: "a1-den", act: 1, day: 1.5, slot: "office", title: "Somebody Lived Here", fight: false,
    lines: [
      say("scout", "Somebody lived here.", { when: "a hollow under a ledge, its door piled with shells and stones, a glass bottle lying in it" }),
      say("player", "An octopus did. Look at all her things."),
      say("elder", "Nobody keeps a whale, you know. You'll see when you get down there.", { when: "he drifts past outside, slowly, once she has taken one", hint: { cover: "Bosun says he only says it because he never gets anywhere first" } }),
      say("mate", "He only says that because he never gets anywhere first."),
    ],
  },
  // Every way crosses here. The picture ties the villain to the boss before anyone names the boss.
  {
    key: "a1-mid", act: 1, day: 6, slot: "midpoint", title: "Everything's Going Up", fight: false,
    opening: say("scout", "Everything's going up, and we're the only ones going down!", { when: "dusk far above: a storm of small living lights rising past the gang; far below, Carmine flashing red at a swordfish" }),
    lines: [say("mate", "Keep your heads down and push."), say("mate", "What's Carmine saying to that swordfish?", { when: "when the rise has gone by" })],
    close: say("player", "Nothing good for us."),
  },
  // Row 11 is a row of dens, so no pool piece is dealt on it: the scene takes its day. The picture carries the way:
  // he circles across it. Hollis says only what he knows; Broadbill says what Carmine told him on the next screen.
  {
    key: "a1-late", act: 1, day: 11, slot: "late", title: "Where the Light Runs Out",
    meets: meet(["boss-1", "elder"]), states: ["boss-1.harm", "boss-1.way"],
    opening: say("scout", "He came out of nowhere!", { when: "above, the last thin blue; below, dark. A swordfish circles at the edge of the light, right across the way down. Bosun's tail is torn" }),
    lines: [
      say("mate", "He got my tail."),
      say("elder", "That's Broadbill. He hunts squid up here every night.", { when: "passing slowly below them" }),
    ],
    close: shown("Broadbill turning for another pass"),
  },
  {
    key: "a1-boss", act: 1, day: 12, slot: "boss", title: "Broadbill", fight: true,
    states: ["boss-1.tie"],
    opening: say("boss-1", "The squid says you're slow and soft, and there are plenty of you."),
    lines: [say("player", "Bosun, get behind me.")],
    close: say("boss-1", "Squid. I should have stuck to squid.", { when: "his bill stuck fast in the rock of the slope, the gang going past below him into the dark" }),
  },
  // The seam's first half. It closes the act: the boss is still stuck above them, and the gang rests.
  {
    key: "a1-close", act: 1, day: 13, slot: "cutscene", title: "The Last Ledge", fight: false,
    names: { people: ["boss-1"] },
    lines: [
      say("scout", "He's still stuck up there.", { when: "the gang resting on the last ledge the sun reaches; above them, a bill jammed in the rock and a tail thrashing" }),
      say("mate", "Good. He can stay there."),
    ],
  },

  // ---- the pool, and two Treasure stops that are a picture and a choice of three ----
  fight("a1-flashes", 1, 2, "Carmine's Pack", say("rank", "Carmine wants you gone, cousin."), shown("red and white flashes going away below"), { optional: everyone("gold") }),
  fight("a1-jellies", 1, 2, "Jellies on the Current", say("scout", "They're pretty. Are they nice?"), shown("the jellies drifting on as if nothing had happened"), { lines: [say("mate", "No.")] }),
  unknown("a1-lanterns", 1, 2, "Lanternfish", say("scout", "There's thousands of them, and they're all lit up.", { when: "a school of small fish lit along their sides, rising" }), shown("the school rising away above them")),
  fight("a1-barracudinas", 1, 3, "I Counted Six", say("mate", "Thin ones, fast ones. Stay together."), say("scout", "I counted six. Did anyone else count six?"), { optional: untouched("gold") }),
  fight("a1-gannets", 1, 3, "From Above", say("scout", "Birds! There are birds down here!", { when: "white birds dropping in through the surface one after another, each on a line of bubbles" }), say("mate", "They can't stay long. Keep going down.")),
  unknown("a1-net", 1, 3, "The Ghost Net", say("mate", "Somebody's lost their net. There's fish stuck in it.", { when: "an old torn net hanging in the blue" }), shown("the net swaying behind them")),
  hard("a1-long", 1, 4, "The Long One", say("scout", "Where does it end?", { when: "a chain of lights in the water, going on and on" }), shown("the chain drifting on behind them, still not ended"), { lines: [say("mate", "I don't think it does.")] }),
  unknown("a1-hatchets", 1, 4, "Hatchetfish", say("scout", "Where did they go? They were right there.", { when: "little silver fish whose bellies glow just like the light above, so they vanish against it" }), shown("a silver flicker, gone")),
  fight("a1-tiger", 1, 5, "It Eats Anything", say("mate", "That's a tyre. It's eaten a tyre.", { when: "a broad striped shark, slow, with something round pushing out its belly" }), shown("a tyre sinking past them, and a tail going away above")),
  hard("a1-thresher", 1, 6, "Mind the Tail", say("mate", "Never mind its teeth. Mind the tail.", { when: "a shark whose tail is as long as the rest of it, bent up over its own back" }), say("scout", "It slapped me. It's got all those teeth and it slapped me!")),
  hard("a1-humpback", 1, 7, "The Closing Ring", say("scout", "There's bubbles all round us.", { when: "a ring of rising bubbles, and something huge turning slowly below it" }), shown("the bubbles thinning out, and a broad dark back going up toward the light")),
  hard("a1-shark", 1, 5, "Blue Shark", say("mate", "That's no squid.", { when: "a long blue shape coming down out of the light above" }), shown("the shark going back up toward the light"), { optional: crowd("card") }),
  unknown("a1-boat", 1, 5, "A Sunken Boat", say("scout", "Something's living in there.", { when: "a small wooden boat lying on a ledge of the slope, its hold open" }), shown("the boat behind them")),
  // What comes out when the hold is searched: a hard fight at once, where the boat stands. It is never a stop.
  { ...hard("a1-eel", 1, 5, "The Eel in the Hold", say("scout", "I told you something was living in there."), shown("the eel sliding back into the hold")), slot: "follow-up", follows: "a1-boat" },
  { ...fight("a1-flashes-again", 1, 7, "The Pack Again", say("rank", "You're still here? Carmine won't like that."), say("player", "Carmine can tell me himself.")), slot: "follow-up", follows: "a1-flashes" },
  unknown("a1-swarm", 1, 7, "Firefly Squid", say("swarm", "You're the one Carmine's after? Good.", { when: "a swarm of tiny squid sparkling blue" }), shown("the swarm sparkling away"), { meets: meet(["swarm", "swarm"]) }),
  // Tipped by the firefly squid: it stands only on the row right below them.
  { ...hard("a1-biggest", 1, 8, "Carmine's Biggest", say("rank", "Carmine says you're mine if I want you, and I want you.", { when: "the biggest squid of the pack, alone" }), shown("the big squid going away down after the pack"), { optional: everyone("gold") }), slot: "follow-up", follows: "a1-swarm" },
  fight("a1-cloud", 1, 8, "A Cloud of Stingers", say("scout", "Mind your arms, Maren."), say("mate", "I'm stung all over.")),
  fight("a1-mackerel", 1, 8, "From Underneath", say("mate", "Look out, it's coming up from underneath."), shown("the gang going on down"), { optional: untouched("heal") }),
];

// ---- Act 2, the Sparks ------------------------------------------------------------------------------------------

const act2: Scene[] = [
  // The seam's second half. It sets the act up: the only way down, and the light sitting in it.
  {
    key: "a2-open", act: 2, day: 0, slot: "cutscene", title: "Lights All the Way Down", fight: false,
    states: ["boss-2.way"],
    lines: [
      say("mate", "I can't see a thing down there.", { when: "Maren stretching one arm out over the edge" }),
      say("player", "Look again."),
      say("mate", "Oh.", { when: "the dark below is full of tiny lights, blue and green; far down the pack's red and white; deeper still, where the slope narrows to one canyon, a single warm yellow light" }),
      say("scout", "What's the big yellow one, right at the bottom?"),
      say("player", "I don't know. It isn't moving."),
    ],
  },
  {
    key: "a2-call", act: 2, day: 0.5, slot: "call", title: "A Cloak in the Dark", fight: false,
    meets: meet(["guide", "guide"]), states: ["villain.bit"],
    lines: [
      say("scout", "What is that?", { when: "something small, soft and dark red pulls its cloak up over its head; a bite is missing from one corner of the cloak" }),
      say("guide", "Please don't eat me. I only eat what falls."),
      say("player", "Nobody's eating you. We're going down after the whale."),
      say("guide", "So was that squid. Look what his lot did to my cloak."),
      say("player", "Will you show us the way?"),
      say("guide", "Follow the snow. It all goes down the canyon. Just don't go near the light.", { when: "putting her cloak down" }),
    ],
  },
  { key: "a2-first-lamp", act: 2, day: 1, slot: "cold-open", group: "a2-first", title: "A Little Lamp", fight: true,
    opening: say("guide", "Don't follow the little lights.", { when: "a small light bobbing in the dark, a fish's open jaws under it" }), close: say("scout", "I wasn't going to follow it.") },
  { key: "a2-first-teeth", act: 2, day: 1, slot: "cold-open", group: "a2-first", title: "Teeth That Don't Fit", fight: true,
    opening: say("mate", "Its teeth don't even fit in its mouth."), close: say("scout", "Nothing should have teeth like that.") },
  { key: "a2-first-cold", act: 2, day: 1, slot: "cold-open", group: "a2-first", title: "Cold Squid", fight: true,
    opening: say("rank", "It's so cold. Carmine says keep going."), close: shown("the squid going on down, slower") },
  // Agnes's line is the second hint: she is telling Bosun what she eats.
  {
    key: "a2-den", act: 2, day: 1.5, slot: "office", title: "Where the Snow Piles", fight: false,
    meets: meet(["guide", "elder"]),
    lines: [
      say("elder", "I'm not lost. I'm just slow. Hello, Agnes.", { when: "a hollow where the snow has drifted deep and soft; his huge grey shape comes slowly out of the dark" }),
      say("guide", "Hello, Hollis. You're the only one who ever says hello."),
      say("mate", "What do you eat down here, anyway?"),
      say("guide", "The snow. Everything that falls feeds somebody in the end.", { hint: { cover: "she is telling Bosun what she eats: the snow" } }),
      say("mate", "Even us?"),
      say("guide", "Even you, one day. Not today."),
    ],
  },
  {
    key: "a2-mid", act: 2, day: 6, slot: "midpoint", title: "A Great Eye", fight: false,
    opening: say("guide", "Keep your lights low and she'll leave you alone.", { when: "beside the gang an eye opens in the dark, bigger than Bosun, and behind it a long pale shape; she whispers" }),
    close: shown("the eye closing, and one long arm sliding away into the dark"),
  },
  // Row 11, the last dens: Whisk is in her mouth from here to the end of her fight, and no pool piece is dealt after it.
  {
    key: "a2-late", act: 2, day: 11, slot: "late", title: "The Canyon's Mouth",
    meets: meet(["boss-2", "guide"]), states: ["boss-2.tie", "boss-2.harm", "boss-2.way"],
    opening: say("scout", "It's only a light. I'll go and look. I'm the fastest.", { when: "the slope opens into a canyon going down out of sight; in its mouth hangs one soft, warm light" }),
    lines: [
      say("guide", "That's Auntie Glim. Your squid promised her every fish you've got if she'd sit in that canyon.", { when: "the light belongs to an anglerfish as big as the canyon's mouth, and Whisk's tail is sticking out of her closed jaws" }),
      say("player", "Then she can give that one back."),
    ],
    close: shown("Glim's light swaying in the canyon's mouth"),
  },
  // The harm that stays: she gets him out, and it costs her an arm. Every picture after this one draws her with seven.
  {
    key: "a2-boss", act: 2, day: 12, slot: "boss", title: "Auntie Glim", fight: true,
    states: ["cost.arm"],
    opening: say("boss-2", "Come into the light, dears. It's so cold out there.", { when: "through her teeth" }),
    lines: [
      say("player", "Spit him out."),
      say("scout", "It was warm in there. I don't want to talk about it.", { when: "as the fight closes: Maren has reached into the jaws and pulled him out, Glim's light has gone dark, and one of Maren's arms ends short" }),
      say("scout", "Maren. Your arm."),
    ],
    close: say("player", "I've got seven more."),
  },
  // The seam's first half. Glim's light is dark in the canyon behind them, and Agnes turns back.
  {
    key: "a2-close", act: 2, day: 13, slot: "cutscene", title: "Out of the Canyon", fight: false,
    names: { people: ["boss-2"] },
    lines: [
      say("guide", "This is as far as I go. It's too cold for me down there.", { when: "the canyon's foot, Glim's dark light far behind in it; ahead, a wide grey plain under falling snow" }),
      say("player", "Thank you for showing us the way."),
      say("guide", "Lay your eggs somewhere soft."),
    ],
  },

  // ---- the pool, and one Treasure stop ----
  fight("a2-gulper", 2, 2, "A Gulper", say("scout", "It's just a mouth. It's a mouth with a tail."), say("mate", "I didn't like that one.")),
  // The third hint is drawn: tiny red specks falling among the flakes. They look like more snow.
  unknown("a2-snow", 2, 2, "Thick Snow", say("guide", "This is the good part. It's thicker here than anywhere."), shown("the snow closing behind them"), {
    drawn: [{ what: "tiny red specks drifting down among the flakes of snow", hint: { cover: "they look like more snow, and nobody remarks on them" } }],
  }),
  // Tipped by the thick snow: it stands only on the row right below it.
  { ...hard("a2-red", 2, 3, "A Red Light", say("guide", "If you can see a red light, he's already seen you."), shown("the red light going out")), slot: "follow-up", follows: "a2-snow" },
  fight("a2-dragon", 2, 3, "Dragonfish", say("guide", "There's one here you can't see. It can see you, though."), shown("a faint red glint going away")),
  fight("a2-flashes", 2, 3, "The Pack in the Dark", say("rank", "Carmine said the dark wouldn't bother us. It bothers me."), shown("the squid going on down"), { optional: everyone("gold") }),
  hard("a2-fangtooth", 2, 4, "Fangtooth", say("mate", "It's small. Why is it scary?"), say("scout", "I'm never going to stop thinking about those teeth."), { lines: [say("guide", "Look at its teeth.")], optional: untouched("gold") }),
  unknown("a2-rainbows", 2, 4, "A Jelly Made of Rainbows", say("scout", "It's every colour at once!", { when: "a comb jelly rippling with colour along its rows" }), shown("its colours fading into the dark behind them")),
  unknown("a2-trick", 2, 5, "Agnes's Trick", say("guide", "When something's after me, I throw a cloud of light at it and swim the other way. Do you want to learn?"), shown("a cloud of light fading behind them")),
  fight("a2-viper", 2, 7, "Viperfish", say("scout", "It's got a light on its back and needles for teeth."), say("scout", "Why is everything down here all teeth?")),
  unknown("a2-left", 2, 7, "The Slow One", say("rank", "They didn't wait for me. They never wait for anyone.", { when: "one squid of the pack, alone, too cold to keep up" }), shown("the squid watching them go")),
  { ...hard("a2-giant", 2, 8, "The Long Arms", say("guide", "She didn't leave you alone. Your lights are too bright."), shown("the long arms pulling back into the dark, the great eye closing"), { optional: everyone("card") }), follows: "a2-mid" },
  fight("a2-swallower", 2, 8, "Swallower", say("guide", "Don't let that little black one near you. It swallows things bigger than itself."), say("mate", "I'm keeping away from the little ones from now on."), {
    lines: [say("mate", "How much bigger?"), say("guide", "You.")],
  }),
];

// ---- Act 3, the Bottom ------------------------------------------------------------------------------------------

const act3: Scene[] = [
  // The seam's second half. It sets the act up: he is there first, and he holds it.
  {
    key: "a3-open", act: 3, day: 0, slot: "cutscene", title: "On the Plain", fight: false,
    names: { people: ["villain"] }, states: ["boss-3.holds"],
    lines: [
      say("mate", "Carmine got there first.", { when: "Agnes rising back into the dark; far off on the plain the whale lies on the bottom, and a ring of red and white flashes moves round it" }),
      say("player", "Then we'll have to move him."),
    ],
  },
  // The crowd waits on a low white ridge. The ridge is the fourth hint, drawn: it reads as rock until the midpoint.
  {
    key: "a3-call", act: 3, day: 0.5, slot: "call", title: "The First Ones There", fight: false,
    meets: meet(["first-there", "first-there"]), states: ["boss-3.holds"],
    drawn: [{ what: "the crowd waits on a long, low white ridge with red tufts growing on it", hint: { cover: "it looks like a ridge of rock on the plain" } }],
    lines: [
      say("first-there", "We were here first, all of us. Then the squid came down, and now nobody gets near it.", { when: "a crowd of the bottom's scavengers waiting at a distance from the whale, watching the ring" }),
      say("player", "He can't hold it for ever."),
      say("first-there", "You go and tell him that."),
      shown("the gang sets off across the silt toward the whale"),
    ],
  },
  { key: "a3-first-slime", act: 3, day: 1, slot: "cold-open", group: "a3-first", title: "Hagfish", fight: true,
    opening: say("scout", "What is that smell?", { when: "hagfish tying themselves in knots, slime clouding the water" }), lines: [say("mate", "Don't touch them. They're all slime.")],
    close: shown("the gang shaking slime off their fins") },
  { key: "a3-first-shells", act: 3, day: 1, slot: "cold-open", group: "a3-first", title: "Shell and Legs", fight: true,
    opening: say("mate", "It's all shell and legs.", { when: "giant pale isopods crawling over the silt" }), close: say("scout", "I don't want to see its underneath again.") },
  { key: "a3-first-frozen", act: 3, day: 1, slot: "cold-open", group: "a3-first", title: "Frozen Squid", fight: true,
    opening: say("rank", "Carmine says nobody comes near."), close: shown("the squid sinking slowly to the silt behind them") },
  // The elder's line is the fifth hint: he is teasing Bosun about being slow.
  {
    key: "a3-den", act: 3, day: 1.5, slot: "office", title: "By the Chimney", fight: false,
    lines: [
      say("elder", "Told you I'd get here.", { when: "a black chimney breathing warm, shimmering water; the gang warming itself; he comes out of the snow" }),
      say("mate", "You're not at the whale yet."),
      say("elder", "It isn't going anywhere.", { hint: { cover: "he is answering Bosun, who has teased him for being slow" } }),
    ],
  },
  // The turn. The white ridge is the backbone of a whale that came down long ago: nothing says so, and the picture does.
  {
    key: "a3-mid", act: 3, day: 6, slot: "midpoint", title: "Like the Reef", fight: false,
    objects: ["bones"], states: ["turn.garden"],
    drawn: [{ what: "the white ridge is a great backbone and a row of ribs, grown over like a reef: worms like red flowers, pale mats glowing lime, crabs, snails and small fish, all feeding in peace", hint: { cover: null } }],
    opening: say("mate", "It's like the reef. It's like being home.", { when: "the long white ridge again, close to: the gang swims in under an arch of it, among red worms like flowers and small things feeding" }),
    lines: [
      say("scout", "These are ribs. Maren, we're swimming through ribs."),
      say("player", "One came down here before ours, a long time ago. Look how many it's feeding."),
    ],
    close: say("player", "Carmine can't keep this. Nobody could."),
  },
  // Row 11, the last dens. He is winning when she gets there: the ring holds, and his pack is eating.
  {
    key: "a3-late", act: 3, day: 11, slot: "late", title: "Round the Whale",
    states: ["boss-3.holds", "boss-3.harm", "boss-3.cold"],
    opening: say("villain", "You came all this way to watch my pack eat, cousin?", { when: "the squid ring round the whale, pale and tight; Carmine in the middle, on the whale's back" }),
    lines: [
      say("player", "There's enough here for the whole bottom, Carmine, and for my eggs."),
      say("villain", "Lay them in the mud. Something will find them soon enough."),
      say("mate", "Half your pack can hardly swim."),
      say("villain", "They go when I say they go."),
    ],
    close: shown("one squid in the ring sinking slowly to the silt, and none of the others looking at it"),
  },
  // Whoever this run brought stands on her side as the fight opens, drawn as themselves.
  {
    key: "a3-boss", act: 3, day: 12, slot: "boss", title: "Carmine", fight: true,
    states: ["end.left"],
    opening: say("villain", "It's mine. All of it. Every bone."),
    lines: [say("player", "You can't even keep your pack.")],
    close: say("villain", "Come back! Nobody goes until I say!", { when: "the pack breaking away upward in a cloud of red and white, leaving him alone on the silt" }),
  },
  // Three pictures. The last has no words.
  {
    key: "a3-end", act: 3, day: 13, slot: "ending", title: "Somewhere Soft", fight: false,
    states: ["end.laid"],
    lines: [
      say("elder", "Well. Now I'm hungry.", { when: "the first picture: Carmine alone on the silt, snow settling on him; out of the snow, very slowly, comes Hollis" }),
      say("mate", "I'll keep the crabs off them.", { when: "the second picture: Maren in the shelter of the whale's jaw, her eggs hung from the bone in pale strings; Bosun on guard, Whisk beside him; the crowd feeding all round" }),
      say("player", "I know you will."),
    ],
  },

  // ---- the pool, and one Treasure stop ----
  fight("a3-rattails", 3, 2, "Rattails", say("scout", "They're all head.", { when: "big-headed fish with long thin tails, nosing the silt" }), shown("the rattails going back to the silt")),
  unknown("a3-lake", 3, 2, "The Lake on the Bottom", say("scout", "There's a lake. At the bottom of the sea.", { when: "a lake lying on the sea floor, its surface shining, mussels crowded round its rim, still shapes at its edge" }), shown("the lake behind them"), {
    lines: [say("mate", "Don't go in. Look what's at the edge.")],
  }),
  fight("a3-isopods", 3, 3, "Isopods", say("mate", "These ones are all shell."), shown("the isopods crawling off into the snow"), { optional: untouched("gold") }),
  hard("a3-unfed", 3, 4, "The One That Hasn't Eaten", say("first-there", "That one hasn't eaten since before I hatched, and it isn't fussy."), shown("the great isopod trundling after the gang, toward the whale"), { optional: everyone("card") }),
  unknown("a3-warm", 3, 4, "The Warm Water", say("scout", "It's warm! Why is it warm?", { when: "a field of black chimneys breathing warm, shimmering water, pale shrimp crowding round them" }), shown("the shimmer behind them")),
  unknown("a3-walkers", 3, 5, "Sea Pigs", say("scout", "They've got legs!", { when: "pale fat creatures walking across the silt on little legs" }), say("walker", "We're going to the whale. Everybody's going."), {
    meets: meet(["walker", "walker"]), lines: [say("walker", "Of course we've got legs. How else would we walk?")],
  }),
  hard("a3-spider", 3, 5, "Long Legs", say("mate", "Nothing should have legs that long.", { when: "a sea spider as wide as Bosun is long, picking its way across the silt" }), shown("the spider walking away on its long legs")),
  fight("a3-wavers", 3, 7, "Hairy Crabs", say("scout", "Are they waving at us?", { when: "pale crabs with hairy arms, waving them slowly over a chimney" }), shown("the crabs waving over the chimney again"), { lines: [say("mate", "They're not waving.")] }),
  fight("a3-flashes", 3, 8, "The Pack, Freezing", say("rank", "Is it far back to the top? Carmine won't say."), say("rank", "I'm not going back to him.", { when: "the others go; one stays behind with the gang" }), { optional: everyone("heal") }),
];

/**
 * The whole run goes down after the whale: its shape lies at the foot of every page, so every scene carries it.
 * The bones of the midpoint are an older one, which no line calls by the
 * hook's word.
 */
const withGoal = (s: Scene): Scene => ({ ...s, names: { ...s.names, objects: [...new Set([...(s.names?.objects ?? []), "goal"])] } });

export const story: Bible = {
  game: "pelagic",
  spine: {
    villain: "villain",
    bosses: [
      { act: 1, boss: "boss-1", scene: "a1-boss", why: ["boss-1.tie", "boss-1.harm", "boss-1.way"] },
      { act: 2, boss: "boss-2", scene: "a2-boss", why: ["boss-2.tie", "boss-2.harm", "boss-2.way"] },
      // The last boss is the villain himself.
      { act: 3, boss: "villain", scene: "a3-boss", why: ["boss-3.holds", "villain.bit", "boss-3.harm"] },
    ],
    must: ["hook.fall", "hook.want", "villain.whole", "villain.bit", "cost.arm", "boss-3.holds", "boss-3.cold", "turn.garden", "end.left", "end.laid"],
    // A hunt for a prize turns into a garden. Teased once in Act 1, twice in Act 2 and twice in Act 3 before it
    // lands, each time with its plain reading in the same scene.
    turn: { fact: "turn.garden", scene: "a3-mid" },
  },
  cast,
  facts,
  scenes: [...act1, ...act2, ...act3].map(withGoal),
  // Rule 9's table waits for the graphics lane: no person or kind has a picture yet.
  pictures: [],
  // The order between acts. The heal's share is the tuning's; the story asks for full on Regular and near-full on
  // Hard. The safe place is the top of the depth's page, where the call plays before any stop is chosen.
  seams: [
    { from: 1, to: 2, steps: [{ kind: "boss-close", scene: "a1-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a1-close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Two: The Sparks" }, { kind: "opening", scene: "a2-open" }, { kind: "safe", place: "the top of the depth's page, where the call plays before any stop is chosen" }, { kind: "case", scene: "a2-first-lamp" }] },
    { from: 2, to: 3, steps: [{ kind: "boss-close", scene: "a2-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a2-close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Three: The Bottom" }, { kind: "opening", scene: "a3-open" }, { kind: "safe", place: "the top of the depth's page, where the call plays before any stop is chosen" }, { kind: "case", scene: "a3-first-slime" }] },
  ],
  // The whale carries the hook from the first picture to the last. Her eggs are why; they are felt once, in his threat.
  objects: [
    { id: "goal", name: "the whale", hook: ["whale"], held: { "1-2": "nobody: it is still sinking, its shape below the foot of the page", "2-3": "Carmine's pack, in a ring round it on the bottom", end: "nobody: it lies on the bottom and feeds everything that comes" } },
    { id: "clutch", name: "Maren's eggs", held: { "1-2": "Maren, who has not laid them yet", "2-3": "Maren, who has not laid them yet", end: "the whale's jaw, hung from the bone, with Maren beside them" } },
    { id: "bones", name: "the old bones", held: { end: "the bottom, grown over, where they have lain a long time" } },
  ],
  // Who comes to the whale. Carmine drove everyone off it; whoever this run helped on the way down comes back in
  // behind her at the last fight. No cap worth the name and no floor: a run that helped nobody meets him with the
  // bottom's crowd alone. Each is drawn as itself, never as a count.
  collectible: {
    act: 3,
    kinds: ["crowd", "freed", "sparks", "deserter", "hungry", "walkers"],
    fixed: { kind: "crowd", scene: "a3-call", name: "the first ones there" },
    cap: 5,
    floor: 0,
    promised: [1, 6],
    carried: [
      { scene: "a1-net", kind: "freed", name: "the fish from the net" },
      { scene: "a1-swarm", kind: "sparks", name: "the firefly squid" },
      { scene: "a2-left", kind: "deserter", name: "the squid left behind" },
    ],
    finds: [
      { scene: "a3-flashes", kind: "deserter", name: "the squid left behind", elite: false },
      { scene: "a3-unfed", kind: "hungry", name: "the one that hasn't eaten", elite: true },
      { scene: "a3-walkers", kind: "walkers", name: "the sea pigs", elite: false },
    ],
  },
  // No line gives a year, an age or a count of years.
  chronology: null,
  limits: { cutsceneWords: 50 },
  method: {
    "2": { taken: true },
    "3": { taken: true },
    "4": { taken: true },
    "5": { taken: true },
    "6": { taken: true },
    "7": { taken: true },
    "8": { taken: true },
    "10": { taken: true },
    "11": { taken: true },
    "12": { taken: true },
  },
  strings: [
    // The cleaners' one line, the same at every Shop.
    { path: "shop/line", text: "Next! Open wide.", story: true },
    // The page's key, the game's own plain words for the kinds of stop.
    { path: "page/key/fight", text: "Fight", story: false },
    { path: "page/key/hard-fight", text: "Hard fight", story: false },
    { path: "page/key/unknown", text: "Unknown", story: false },
    { path: "page/key/treasure", text: "Treasure", story: false },
    { path: "page/key/shop", text: "Shop", story: false },
    { path: "page/key/rest", text: "Rest", story: false },
    { path: "page/key/boss", text: "Boss", story: false },
    // What a fight's mark shows, in plain words for the key.
    { path: "page/mark/flashes", text: "Carmine's pack", story: false },
    { path: "page/mark/threads", text: "Stingers", story: false },
    { path: "page/mark/teeth", text: "Long teeth", story: false },
    { path: "page/mark/lure", text: "Hunters with lights", story: false },
    { path: "page/mark/jaws", text: "Big mouths", story: false },
    { path: "page/mark/slime", text: "Scavengers", story: false },
    { path: "page/mark/legs", text: "Shell and legs", story: false },
    { path: "page/mark/eye", text: "The giant", story: false },
  ],
};

/**
 * What a pool scene or a cold open is on the page, and for a fight the family its mark shows. `none` is a
 * fight with no stop of its own: a way of an Unknown starts it at once, where the Unknown stands (`Way.fights`).
 */
export type Family = "flashes" | "threads" | "teeth" | "lure" | "jaws" | "slime" | "legs" | "eye";
export type PageStop = { readonly stop: "fight" | "hard-fight" | "unknown" | "none"; readonly family?: Family };

export const chart: Readonly<Record<string, PageStop>> = {
  "a1-first-stragglers": { stop: "fight", family: "flashes" },
  "a1-first-threads": { stop: "fight", family: "threads" },
  "a1-first-fangs": { stop: "fight", family: "teeth" },
  "a1-flashes": { stop: "fight", family: "flashes" },
  "a1-jellies": { stop: "fight", family: "threads" },
  "a1-lanterns": { stop: "unknown" },
  "a1-barracudinas": { stop: "fight", family: "teeth" },
  "a1-gannets": { stop: "fight", family: "teeth" },
  "a1-net": { stop: "unknown" },
  "a1-long": { stop: "hard-fight", family: "threads" },
  "a1-hatchets": { stop: "unknown" },
  "a1-shark": { stop: "hard-fight", family: "teeth" },
  "a1-tiger": { stop: "fight", family: "teeth" },
  "a1-thresher": { stop: "hard-fight", family: "teeth" },
  "a1-humpback": { stop: "hard-fight", family: "eye" },
  "a1-boat": { stop: "unknown" },
  "a1-eel": { stop: "none", family: "teeth" },
  "a1-flashes-again": { stop: "fight", family: "flashes" },
  "a1-swarm": { stop: "unknown" },
  "a1-cloud": { stop: "fight", family: "threads" },
  "a1-mackerel": { stop: "fight", family: "teeth" },
  "a1-biggest": { stop: "hard-fight", family: "flashes" },
  "a2-first-lamp": { stop: "fight", family: "lure" },
  "a2-first-teeth": { stop: "fight", family: "jaws" },
  "a2-first-cold": { stop: "fight", family: "flashes" },
  "a2-gulper": { stop: "fight", family: "jaws" },
  "a2-snow": { stop: "unknown" },
  "a2-dragon": { stop: "fight", family: "lure" },
  "a2-flashes": { stop: "fight", family: "flashes" },
  "a2-fangtooth": { stop: "hard-fight", family: "jaws" },
  "a2-rainbows": { stop: "unknown" },
  "a2-red": { stop: "hard-fight", family: "lure" },
  "a2-trick": { stop: "unknown" },
  "a2-viper": { stop: "fight", family: "lure" },
  "a2-left": { stop: "unknown" },
  "a2-giant": { stop: "hard-fight", family: "eye" },
  "a2-swallower": { stop: "fight", family: "jaws" },
  "a3-first-slime": { stop: "fight", family: "slime" },
  "a3-first-shells": { stop: "fight", family: "legs" },
  "a3-first-frozen": { stop: "fight", family: "flashes" },
  "a3-rattails": { stop: "fight", family: "slime" },
  "a3-lake": { stop: "unknown" },
  "a3-isopods": { stop: "fight", family: "legs" },
  "a3-unfed": { stop: "hard-fight", family: "legs" },
  "a3-warm": { stop: "unknown" },
  "a3-walkers": { stop: "unknown" },
  "a3-spider": { stop: "hard-fight", family: "legs" },
  "a3-wavers": { stop: "fight", family: "legs" },
  "a3-flashes": { stop: "fight", family: "flashes" },
};

/**
 * One way out of an Unknown, or one thing to take at the den: the words on it, what it costs and what it
 * gives. Amounts are the tuning's.
 *
 * - Every Unknown has two or three ways, none of them does nothing, and a card comes only for a card given up or at the
 *   cleaners' price.
 * - A way is dealt only if it can be taken on arrival. A price in catch, a follower or a trick may not be payable, and
 *   a tip may have no row below or its fight may be spent. So every Unknown holds two ways that can always be taken:
 *   their price is nothing, health or a fight at once. It never arrives with one way.
 * - `brings` is the kit piece the way puts in the kit.
 * - `tip` is the hard fight the way puts on the page: on the row right below the Unknown, on a way down from it, taken
 *   next or lost. That fight stands nowhere else and one way tips it. On the act's last row of stops no tip is dealt.
 * - `fights` is the fight the way starts at once, where the Unknown stands. It is never a stop (`chart`: `none`).
 */
export type Way = { readonly label: string; readonly costs: string; readonly gives: string; readonly brings?: string; readonly tip?: string; readonly fights?: string };

export const choices: Readonly<Record<string, readonly Way[]>> = {
  "a1-den": [
    { label: "Take the glass bottle", costs: "nothing", gives: "a keepsake" },
    { label: "Take the smooth stone", costs: "nothing", gives: "a keepsake" },
    { label: "Take the sharp shell", costs: "a little health: she cuts herself on it", gives: "a better keepsake" },
  ],
  "a1-lanterns": [
    { label: "Lead them a while", costs: "catch, at the cleaners' price", gives: "pick one of three Glow followers" },
    { label: "Eat a few", costs: "nothing", gives: "a little healing" },
    { label: "Catch some for later", costs: "nothing", gives: "some catch" },
  ],
  "a1-net": [
    { label: "Cut them free", costs: "a little health", gives: "they will come to the whale", brings: "freed" },
    { label: "Take what's in it", costs: "nothing", gives: "some catch" },
  ],
  "a1-hatchets": [
    { label: "Learn their trick", costs: "a little health", gives: "one card improved" },
    { label: "Leave a slow one with the school", costs: "a little catch", gives: "one card out of the deck" },
    { label: "Hunt a few", costs: "a little health: they are hard to see", gives: "some catch" },
  ],
  "a1-boat": [
    { label: "Search the hold", costs: "a hard fight at once: the eel that lives there", gives: "a keepsake", fights: "a1-eel" },
    { label: "Pick the hull clean", costs: "nothing", gives: "some catch" },
  ],
  "a1-swarm": [
    { label: "Hide them in the gang", costs: "a little health, when the pack comes by looking", gives: "they will come to the whale", brings: "sparks" },
    { label: "Ask where his biggest is", costs: "a little catch", gives: "they say where Carmine's biggest squid is waiting", tip: "a1-biggest" },
    { label: "Swim with them a while", costs: "a little health: the pack is hunting them", gives: "some catch: they show you where to feed" },
  ],
  "a2-snow": [
    { label: "Eat your fill", costs: "nothing", gives: "a little healing" },
    { label: "Follow the thickest fall", costs: "nothing", gives: "it leads to where something hunts the snow-eaters", tip: "a2-red" },
    { label: "Gather some up", costs: "nothing", gives: "some catch" },
  ],
  "a2-rainbows": [
    { label: "Leave one, take one", costs: "one follower, who stays in its light", gives: "pick one of three Glow followers" },
    { label: "Take a comb of its light", costs: "a little health: it is sticky", gives: "a keepsake" },
    { label: "Learn its colours", costs: "a little health", gives: "one card improved" },
  ],
  "a2-trick": [
    { label: "Learn it", costs: "a little health", gives: "one card improved" },
    { label: "Swap tricks", costs: "one of Maren's own tricks", gives: "pick one of three Drift tricks" },
    { label: "Keep watch while she eats", costs: "a little health: something comes sniffing round", gives: "a keepsake she found" },
  ],
  "a2-left": [
    { label: "Feed him", costs: "some catch", gives: "he will come to the whale", brings: "deserter" },
    { label: "Take what he's carrying", costs: "nothing", gives: "some catch" },
    { label: "Huddle up with him", costs: "nothing", gives: "a little healing" },
  ],
  "a3-lake": [
    { label: "Reach in for something shiny", costs: "some health", gives: "a keepsake" },
    { label: "Feed at the mussels round it", costs: "nothing", gives: "some catch" },
  ],
  "a3-warm": [
    { label: "Warm up", costs: "nothing", gives: "a little healing" },
    { label: "Catch a few shrimp", costs: "nothing", gives: "some catch" },
    { label: "Leave one, take one", costs: "one follower, who stays in the warm", gives: "pick one of three Heat followers" },
  ],
  "a3-walkers": [
    { label: "Feed where they're feeding", costs: "nothing", gives: "some catch" },
    { label: "Leave one, take one", costs: "one follower, who walks on with the herd", gives: "pick one of three Drift followers" },
    { label: "Ride along a while", costs: "nothing", gives: "a little healing" },
  ],
};
