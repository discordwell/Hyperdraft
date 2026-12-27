// The story as data: who is in it, what every run must see, each act's scenes, what is said in them, and an Unknown's
// ways. The story checks (packages/lint/src/story) read it; docs/yard/pelagic/story/synthesis.md
// says why.
//
// Every key names a role, never the title, the hook or a person's name, so a name changes in one place: people are roles
// (`player`, `villain`, `mate`, `scout`, `elder`, `guide`, `boss-1`), facts are the part they play (`hook.fall`,
// `boss-1.tie`, `turn.garden`), and scenes are act and slot.
//
// The story is seen, and hardly said (the owner, 2026-12-23: "There are a lot of words and they just mean nothing";
// "Roguelikes are usually better with a story that is invisible if you have to have one"). A line stands here only where a
// page says it, and a page says it only where it tells something true which cannot be seen: on the run's introduction
// (client/intro.ts), why Maren goes down, who else wants the whale and why she is hunted; on the page of a hunt's reward (`close`,
// client/said.tsx), that what was beaten comes to the whale with her. Every other scene is the outline alone: the reasons
// of what stands on the page, which nobody gives. An Unknown says its title and its ways.
//
// A scene's `states` is what its picture or its talk makes plain. A way in or out with no words is one its picture
// carries: its `when` says what the picture shows.
//
// A scene's `day` is its row on the page of the slope: 0 the top of the depth, 1 the first fight, 1.5 the den where the
// gang stops, 6 the place every way crosses, 11 the last dens before the boss, 12 the boss. A pool scene's row is the
// first it can stand on, and a run can deal it on any later row, so a piece says nothing that a later row makes untrue.
// Two kinds of piece are not dealt by themselves: a tipped fight stands only on the row right below the Unknown whose tip
// puts it there, and the eel is fought at once where *A Sunken Boat* stands, when its hold is searched. A hunt that
// content/keys.ts `FIGHTS` does not hold yet is one of docs/yard/pelagic/anew/hunts-more.md, and on no page until it does.
//
// No line gives a year, an age or a count of years, so the story keeps no chronology.

import type { Bible, Line, Scene, Speaker } from "../../../packages/lint/src/story/types.ts";

const say = (by: Speaker, text: string): Line => ({ by, text });
/** A way in or out that the picture carries, with no words. */
const shown = (when: string): Line => ({ by: "narrator", text: "", when });
const meet = (...people: readonly (readonly [string, Speaker])[]) => people.map(([person, by]) => ({ person, by }));

/** A hunt. On the page it is a Fight. */
const fight = (key: string, act: number, day: number, title: string, more: Partial<Scene> = {}): Scene => ({
  key, act, day, title, slot: "pool", opening: shown("the hunter, as its page opens"), close: shown("what it leaves"), fight: true, ...more,
});
/** On the page it is a Hard fight. */
const hard = (key: string, act: number, day: number, title: string, more: Partial<Scene> = {}): Scene => ({
  ...fight(key, act, day, title, more), slot: "elite",
});
/** One of the three an act can begin with. */
const first = (key: string, act: number, title: string, more: Partial<Scene> = {}): Scene => ({ ...fight(key, act, 1, title, more), slot: "cold-open", group: `a${act}-first` });
/**
 * A pool piece with nobody to fight. On the page it is an Unknown: its two or three ways are in `choices`, and
 * two of them can always be taken.
 */
const unknown = (key: string, act: number, day: number, title: string, more: Partial<Scene> = {}): Scene => ({
  key, act, day, title, slot: "pool", opening: shown("its picture"), close: shown("the way she took"), fight: false, ...more,
});

// ---- The cast ---------------------------------------------------------------------------------------------------

const cast: Bible["cast"] = [
  { id: "player", name: "Maren", role: "detective", want: "her young to hatch with food all round them", fear: "the gang being eaten for following her" },
  { id: "mate", name: "Bosun", role: "ally", want: "to see Maren safe, and then to go home to the shelf", fear: "the dark" },
  // Away: held by the canyon's boss from there until her fight closes.
  { id: "scout", name: "Whisk", role: "ally", want: "to be the first to see everything", fear: "teeth, all of them", away: [{ from: "a2-late", back: "a2-boss" }] },
  { id: "elder", name: "Old Hollis", role: "recurring", want: "to eat, eventually; he is never in a hurry", fear: "nothing he will admit to" },
  { id: "villain", name: "Carmine", role: "villain", want: "the whole whale for his pack, so that it is the biggest in the sea", fear: "being slow in front of his pack", gone: "a3-end" },
  // She turns back at the canyon's foot: the bottom is too cold for her.
  { id: "guide", name: "Agnes", role: "recurring", want: "to be left alone to eat what falls", fear: "everything that hunts", gone: "a2-close" },
  { id: "boss-1", name: "Broadbill", role: "boss", want: "something easier to catch than squid", fear: "nothing in the blue", gone: "a1-close" },
  { id: "boss-2", name: "Auntie Glim", role: "boss", want: "everything that comes to her light", fear: "the cold, and an empty mouth", gone: "a2-close" },
  // Minor speakers, each with no name of their own.
  { id: "rank", name: "a squid of the pack", role: "minor", want: "to keep up, because the pack eats the ones who fall behind" },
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
  // The run's introduction, with a1-call: a screen at each picture (content/index.ts `introScreens`), in the text game too.
  {
    key: "a1-intro", act: 1, day: 0, slot: "intro", title: "The Whale Goes Down", fight: false,
    meets: meet(["scout", "player"], ["elder", "mate"], ["mate", "elder"], ["player", "mate"]),
    objects: ["goal", "clutch"], states: ["hook.fall", "hook.want"],
    lines: [
      { ...say("player", "Whisk, Bosun, that whale is dead. It's going all the way to the bottom."), when: "the first picture: the shelf's edge, and a whale sinking past it" },
      { ...say("elder", "One of those feeds the bottom for years."), when: "the second picture: shapes rising toward the whale from all over the blue, and close by a huge grey shark, very slow" },
      say("player", "Then that's where I'm laying my eggs."),
    ],
  },
  {
    key: "a1-call", act: 1, day: 0.5, slot: "call", title: "Hundreds of Them", fight: false,
    meets: meet(["villain", "mate"], ["rank", "mate"]), states: ["villain.whole"],
    lines: [{ ...say("villain", "That whale is for my pack. Follow us down, and I'll set every hunter in the sea on you."), when: "the third picture: squid all round the gang, hundreds of them, flashing red and white, the biggest close" }],
  },
  first("a1-first-stragglers", 1, "Stragglers"),
  first("a1-first-threads", 1, "A Curtain of Threads"),
  first("a1-first-fangs", 1, "A Mouthful of Fangs"),
  // Where the gang stops after the first fight: one of three things the den's last owner left (`choices`).
  { key: "a1-den", act: 1, day: 1.5, slot: "office", title: "Somebody Lived Here", fight: false },
  // Every way crosses here. The picture ties the villain to the boss before anyone names the boss.
  { key: "a1-mid", act: 1, day: 6, slot: "midpoint", title: "Everything's Going Up", fight: false,
    opening: shown("dusk far above: a storm of small living lights rising past the gang; far below, Carmine flashing red at a swordfish"), close: shown("the rise gone by") },
  // Row 11 is a row of dens, so no pool piece is dealt on it: the scene takes its day.
  {
    key: "a1-late", act: 1, day: 11, slot: "late", title: "Where the Light Runs Out",
    meets: meet(["boss-1", "elder"]), states: ["boss-1.harm", "boss-1.way"],
    opening: shown("above, the last thin blue; below, dark. A swordfish circles at the edge of the light, right across the way down. Bosun's tail is torn"),
    close: shown("Broadbill turning for another pass"),
  },
  // The picture Act 2 begins on leaves him stuck by the sword in the rock above them.
  {
    key: "a1-boss", act: 1, day: 12, slot: "boss", title: "Broadbill", fight: true, states: ["boss-1.tie"],
    opening: shown("Broadbill between the gang and the dark"), close: shown("Broadbill going down past the last ledge"),
  },
  { key: "a1-close", act: 1, day: 13, slot: "cutscene", title: "The Last Ledge", fight: false, names: { people: ["boss-1"] } },

  // ---- the pool
  unknown("a1-lanterns", 1, 2, "Lanternfish"),
  fight("a1-barracudinas", 1, 3, "I Counted Six"),
  fight("a1-gannets", 1, 3, "From Above"),
  unknown("a1-net", 1, 3, "The Ghost Net"),
  hard("a1-long", 1, 4, "The Long One"),
  unknown("a1-hatchets", 1, 4, "Hatchetfish"),
  fight("a1-tiger", 1, 5, "It Eats Anything"),
  hard("a1-thresher", 1, 6, "Mind the Tail"),
  hard("a1-humpback", 1, 7, "The Closing Ring"),
  hard("a1-shark", 1, 5, "Blue Shark"),
  unknown("a1-boat", 1, 5, "A Sunken Boat"),
  // What comes out when the hold is searched: a hard fight at once, where the boat stands. It is never a stop.
  { ...hard("a1-eel", 1, 5, "The Eel in the Hold"), slot: "follow-up", follows: "a1-boat" },
  unknown("a1-swarm", 1, 7, "Firefly Squid", { meets: meet(["swarm", "swarm"]) }),
  // Tipped by the firefly squid: it stands only on the row right below them.
  { ...hard("a1-biggest", 1, 8, "Carmine's Biggest"), slot: "follow-up", follows: "a1-swarm" },
  fight("a1-mackerel", 1, 8, "From Underneath"),
];

// ---- Act 2, the Sparks ------------------------------------------------------------------------------------------

const act2: Scene[] = [
  // It sets the act up: the only way down, and the light sitting in it, which nobody may name before she is met.
  {
    key: "a2-open", act: 2, day: 0, slot: "cutscene", title: "Lights All the Way Down", fight: false, states: ["boss-2.way"],
  },
  { key: "a2-call", act: 2, day: 0.5, slot: "call", title: "A Cloak in the Dark", fight: false, meets: meet(["guide", "guide"]), states: ["villain.bit"] },
  first("a2-first-lamp", 2, "A Little Lamp"),
  first("a2-first-teeth", 2, "Teeth That Don't Fit"),
  first("a2-first-cold", 2, "Cold Squid"),
  { key: "a2-den", act: 2, day: 1.5, slot: "office", title: "Where the Snow Piles", fight: false, meets: meet(["guide", "elder"]) },
  { key: "a2-mid", act: 2, day: 6, slot: "midpoint", title: "A Great Eye", fight: false,
    opening: shown("beside the gang an eye opens in the dark, bigger than Bosun, and behind it a long pale shape"), close: shown("the eye closing, and one long arm sliding away into the dark") },
  // Row 11, the last dens: Whisk is in her mouth from here to the end of her fight, and no pool piece is dealt after it.
  {
    key: "a2-late", act: 2, day: 11, slot: "late", title: "The Canyon's Mouth",
    meets: meet(["boss-2", "guide"]), states: ["boss-2.tie", "boss-2.harm", "boss-2.way"],
    opening: shown("the slope opens into a canyon going down out of sight; in its mouth hangs one soft, warm light"),
    close: shown("Whisk's tail sticking out of the jaws of the anglerfish the light belongs to"),
  },
  // The harm that stays: she gets him out, and it costs her an arm. Every picture after this one draws her with seven.
  // Her light is what Act 2 began on, so its going out ends the act.
  {
    key: "a2-boss", act: 2, day: 12, slot: "boss", title: "Auntie Glim", fight: true, states: ["cost.arm"],
    opening: shown("her light, and the dark round it"), close: shown("her light gone out"),
  },
  { key: "a2-close", act: 2, day: 13, slot: "cutscene", title: "Out of the Canyon", fight: false, names: { people: ["boss-2"] } },

  // ---- the pool
  // A hint at the turn, drawn: red specks among the flakes, the young of the worms that grow on old bones.
  unknown("a2-snow", 2, 2, "Thick Snow", {
    drawn: [{ what: "red specks drift down among the flakes", hint: { cover: "it is all food, falling" } }],
  }),
  // Tipped by the thick snow: it stands only on the row right below it.
  { ...hard("a2-red", 2, 3, "A Red Light"), slot: "follow-up", follows: "a2-snow" },
  hard("a2-fangtooth", 2, 4, "Fangtooth"),
  unknown("a2-rainbows", 2, 4, "A Jelly Made of Rainbows"),
  unknown("a2-trick", 2, 5, "Agnes's Trick"),
  unknown("a2-left", 2, 7, "The Slow One"),
  { ...hard("a2-giant", 2, 8, "The Long Arms"), follows: "a2-mid" },
  // Still to come (hunts-more.md).
  fight("a2-seal", 2, 2, "Don't Wake It"),
  fight("a2-oarfish", 2, 2, "A Sea Serpent"),
  fight("a2-cookies", 2, 3, "Round Holes"),
  fight("a2-blackfish", 2, 3, "One Long Run"),
  hard("a2-swallower", 2, 8, "How Much Bigger?"),
  hard("a2-phronima", 2, 5, "Somebody's Inside"),
];

// ---- Act 3, the Bottom ------------------------------------------------------------------------------------------

const act3: Scene[] = [
  // It sets the act up: he is there first, and he holds it.
  {
    key: "a3-open", act: 3, day: 0, slot: "cutscene", title: "On the Plain", fight: false,
    names: { people: ["villain"] }, states: ["boss-3.holds"],
  },
  // The crowd waits on a low white ridge: a hint, drawn. It reads as rock until the midpoint.
  {
    key: "a3-call", act: 3, day: 0.5, slot: "call", title: "The First Ones There", fight: false, states: ["boss-3.holds"],
    drawn: [{ what: "the crowd waits on a long, low white ridge with red tufts growing on it", hint: { cover: "it looks like a ridge of rock on the plain" } }],
  },
  first("a3-first-slime", 3, "Hagfish"),
  first("a3-first-shells", 3, "Shell and Legs"),
  // One of them stays behind, and comes to the whale on her side (mechanics/fall/run.ts `KIT_FINDS`).
  first("a3-first-frozen", 3, "Frozen Squid", { close: say("rank", "I'm not going back to Carmine. I'll fight him with you.") }),
  { key: "a3-den", act: 3, day: 1.5, slot: "office", title: "By the Chimney", fight: false },
  // The turn. The white ridge is the backbone of a whale that came down long ago: nothing says so, and the picture does.
  {
    key: "a3-mid", act: 3, day: 6, slot: "midpoint", title: "Like the Reef", fight: false,
    objects: ["bones"], states: ["turn.garden"],
    drawn: [{ what: "the white ridge is a great backbone and a row of ribs, grown over like a reef: worms like red flowers, pale mats glowing lime, crabs, snails and small fish, all feeding in peace", hint: { cover: null } }],
    opening: shown("the long white ridge again, close to: the gang swims in under an arch of it"), close: shown("the ribs behind them"),
  },
  // Row 11, the last dens. He is winning when she gets there: the ring holds, and his pack is eating.
  {
    key: "a3-late", act: 3, day: 11, slot: "late", title: "Round the Whale", states: ["boss-3.holds", "boss-3.harm", "boss-3.cold"],
    opening: shown("the squid ring round the whale, pale and tight; Carmine in the middle, on the whale's back"),
    close: shown("one squid in the ring sinking slowly to the silt, and none of the others looking at it"),
  },
  // Whoever this run brought stands on her side as the fight opens, drawn as themselves. The run ends with it, so there is
  // no reward: its close is the picture of the won run.
  {
    key: "a3-boss", act: 3, day: 12, slot: "boss", title: "Carmine", fight: true, states: ["end.left"],
    opening: shown("Carmine on the whale"), close: shown("Carmine lying by the whale, his pack leaving without him, and Old Hollis on his way to him"),
  },
  // Maren in the shelter of the whale's jaw, her eggs hung from the bone in pale strings; Bosun on guard.
  {
    key: "a3-end", act: 3, day: 13, slot: "ending", title: "Somewhere Soft", fight: false, states: ["end.laid"],
  },

  // ---- the pool
  unknown("a3-lake", 3, 2, "The Lake on the Bottom"),
  // It comes to the whale with them (mechanics/fall/run.ts `KIT_FINDS`).
  hard("a3-unfed", 3, 4, "The One That Hasn't Eaten", { close: say("player", "It's coming with us. It can eat Carmine.") }),
  unknown("a3-warm", 3, 4, "The Warm Water"),
  unknown("a3-walkers", 3, 5, "Sea Pigs", { meets: meet(["walker", "walker"]) }),
  hard("a3-spider", 3, 5, "Long Legs"),
  // Still to come (hunts-more.md).
  fight("a3-rattails", 3, 2, "They Can Smell It"),
  fight("a3-lizardfish", 3, 3, "Something in the Mud"),
  fight("a3-wavers", 3, 7, "They're Not Waving"),
  fight("a3-carrier", 3, 3, "It's Carrying Something"),
  hard("a3-brisinga", 3, 5, "Eleven Arms"),
  hard("a3-goosebeak", 3, 8, "One Breath"),
  hard("a3-phantom", 3, 8, "Four Ribbons"),
];

/**
 * The whole run goes down after the whale: its shape lies at the foot of every page, so every scene carries it.
 * The bones of the midpoint are an older one, which no line calls by the
 * hook's word.
 */
const withGoal = (s: Scene): Scene => ({ ...s, names: { ...s.names, objects: [...new Set([...(s.names?.objects ?? []), "goal"])] } });

/** The story of a run that meets each act's first boss. */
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
    kinds: ["crowd", "freed", "sparks", "deserter", "frozen", "hungry", "walkers"],
    fixed: { kind: "crowd", scene: "a3-call", name: "the first ones there" },
    cap: 6,
    floor: 0,
    promised: [1, 7],
    carried: [
      { scene: "a1-net", kind: "freed", name: "the fish from the net" },
      { scene: "a1-swarm", kind: "sparks", name: "the firefly squid" },
      { scene: "a2-left", kind: "deserter", name: "the squid left behind" },
    ],
    finds: [
      { scene: "a3-first-frozen", kind: "frozen", name: "the frozen squid", elite: false },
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
    "5": { taken: false, because: "The owner, 2026-12-23: a page says only what is true and cannot be seen, so most of the gang never speaks." },
    "6": { taken: true },
    "7": { taken: true },
    "8": { taken: true },
    "10": { taken: true },
    "11": { taken: true },
    "12": { taken: true },
  },
  strings: [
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

// ---- An act's other boss -------------------------------------------------------------------------------------------

/**
 * What a run dealt an act's other boss has in place of the first one's, by the key of its fight (content/keys.ts `FIGHTS`):
 * who it is, the facts and the scenes that name it or show it, and nothing else. It stands where the first one does: `boss-1`
 * and `boss-2` are the parts they play, and every scene before it, and the way it is paid for by Carmine, hold for both.
 */
type Second = {
  readonly boss: string;
  readonly is: Partial<Bible["cast"][number]>;
  readonly facts: Readonly<Record<string, string>>;
  readonly scenes: Readonly<Record<string, Partial<Scene>>>;
};

const SECONDS: Readonly<Record<string, Second>> = {
  "boss-1b": {
    boss: "boss-1",
    is: { name: "Gloves", want: "a clean meal that is easier than squid", fear: "his own blood in the water with his pack about" },
    facts: {
      "boss-1.tie": "Carmine told Gloves the gang is easier to catch than squid.",
      "boss-1.harm": "Gloves has bitten Bosun's tail.",
      "boss-1.way": "Gloves is circling across the way down.",
    },
    scenes: {
      "a1-mid": { opening: shown("dusk far above: a storm of small living lights rising past the gang; far below, Carmine flashing red at a shark with long white-tipped fins") },
      "a1-late": {
        opening: shown("above, the last thin blue; below, dark. A big slow shark with white-tipped fins circles at the edge of the light, right across the way down, three thin grey ones behind him. Bosun's tail is torn"),
        close: shown("Gloves turning for another pass"),
      },
      // The picture Act 2 begins on leaves him in the red water above them, his own pack round him.
      "a1-boss": { title: "Gloves", opening: shown("Gloves between the gang and the dark, his pack behind him"), close: shown("Gloves in red water, his own pack round him") },
    },
  },
  "boss-1c": {
    boss: "boss-1",
    is: { name: "Bull Sea Lion", want: "whatever somebody else is saving for later", fear: "empty jaws" },
    facts: {
      "boss-1.tie": "Carmine told the Bull Sea Lion that the gang carries good things.",
      "boss-1.harm": "The Bull Sea Lion has bitten Bosun's tail.",
      "boss-1.way": "The Bull Sea Lion is swimming to and fro across the way down.",
    },
    scenes: {
      "a1-mid": { opening: shown("dusk far above: a storm of small living lights rising past the gang; far below, Carmine flashing red at a big brown sea lion") },
      "a1-late": {
        opening: shown("above, the last thin blue; below, dark. A big brown sea lion swims to and fro at the edge of the light, right across the way down. Bosun's tail is torn"),
        close: shown("the Bull Sea Lion turning for another pass"),
      },
      "a1-boss": { title: "The Bull Sea Lion", opening: shown("the Bull Sea Lion between the gang and the dark"), close: shown("the Bull Sea Lion on his back over the canyon, the last of his air going up from him") },
    },
  },
  "boss-1d": {
    boss: "boss-1",
    is: { name: "Man o' War", want: "whatever drifts into its strings", fear: "one of the four of it coming off" },
    facts: {
      "boss-1.tie": "Carmine told the Man o' War that the gang swims right under it.",
      "boss-1.harm": "The Man o' War has stung Bosun's tail.",
      "boss-1.way": "The Man o' War hangs its strings across the way down.",
    },
    scenes: {
      "a1-mid": { opening: shown("dusk far above: a storm of small living lights rising past the gang; far above them, Carmine flashing red under a pink sail") },
      "a1-late": {
        opening: shown("above, the last thin blue with a pink sail on it; below, dark. Long blue strings hang from the sail right across the way down. Bosun's tail is stung"),
        close: shown("the strings of the Man o' War drawing up for another pass"),
      },
      "a1-boss": { title: "The Man o' War", opening: shown("the Man o' War over the gang, its strings between them and the dark"), close: shown("the Man o' War come apart into its four parts over the canyon") },
    },
  },
  "boss-2b": {
    boss: "boss-2",
    is: { name: "Mother Holdfast", want: "somebody to hold, and never to let go", fear: "empty arms" },
    facts: {
      "boss-2.way": "The slope narrows to one canyon, the only way down, and something warm and yellow sits in its mouth.",
      "boss-2.tie": "Carmine promised Mother Holdfast somebody for every arm if she sat in the canyon.",
      "boss-2.harm": "Mother Holdfast has Whisk in one of her arms.",
      "cost.arm": "Maren loses an arm getting Whisk out of Mother Holdfast's arms, and has seven for the rest of the run.",
    },
    scenes: {
      "a2-late": {
        opening: shown("the slope opens into a canyon going down out of sight; in its mouth sits something round, soft and warm yellow"),
        close: shown("Whisk's tail sticking out of the arms of the octopus the yellow belongs to"),
      },
      // The arm Maren leaves is in her grip as she goes down, and what is yellow is a jelly she carries: it drifts off.
      "a2-boss": { title: "Mother Holdfast", opening: shown("her, the yellow jelly in her arms, and the dark round them"), close: shown("her curled round the arm Maren left her, and the yellow jelly drifting off") },
    },
  },
  "boss-2c": {
    boss: "boss-2",
    is: { name: "The Flasher", want: "to see everybody before anybody sees her", fear: "daylight" },
    facts: {
      "boss-2.way": "The slope narrows to one canyon, the only way down, and in its mouth two lights go on and off.",
      "boss-2.tie": "Carmine promised the Flasher the first pick of the gang if she sat in the canyon.",
      "boss-2.harm": "The Flasher has blinded Whisk, and holds him behind her lamps.",
      "cost.arm": "Maren loses an arm getting Whisk away from the Flasher, and has seven for the rest of the run.",
    },
    scenes: {
      "a2-late": {
        opening: shown("the slope opens into a canyon going down out of sight; in its mouth two lights as big as lemons flash, and are gone"),
        close: shown("in the next flash, Whisk's tail behind the arms of the squid the lights belong to"),
      },
      "a2-boss": { title: "The Flasher", opening: shown("her, both lamps open, and the dark round them"), close: shown("her lamps shut, her arms round the one Maren left her") },
    },
  },
  "boss-2d": {
    boss: "boss-2",
    is: { name: "The Fire Body", want: "to go on eating what drifts into it", fear: "nothing: it has no head to be afraid with" },
    facts: {
      "boss-2.way": "The slope narrows to one canyon, the only way down, and a glowing tube as long as a bus lies across it.",
      "boss-2.tie": "Carmine towed the Fire Body into the canyon, because nothing gets past it.",
      "boss-2.harm": "The Fire Body has sucked Whisk in, and he cannot get out against the current.",
      "cost.arm": "Maren loses an arm getting Whisk out of the Fire Body, and has seven for the rest of the run.",
    },
    scenes: {
      "a2-late": {
        opening: shown("the slope opens into a canyon going down out of sight; across it lies a tube that glows, and a wave of light runs from one end of it to the other"),
        close: shown("Whisk going into its open end tail first, and the light closing round him"),
      },
      "a2-boss": { title: "The Fire Body", opening: shown("its open mouth from before it, ring behind ring of light, and Whisk small at the bottom"), close: shown("the two halves dark on the canyon floor, and between them the arm Maren left there") },
    },
  },
};

/** The fights that are an act's other boss in the story. */
export const SECOND_BOSSES: readonly string[] = Object.keys(SECONDS);

/** The story of a run that meets these bosses, by their fights' keys. An act none is named of has its first. */
export function storyOf(bosses: readonly string[]): Bible {
  const met = bosses.flatMap((b) => SECONDS[b] ?? []);
  if (met.length === 0) return story;
  const says = Object.assign({}, ...met.map((m) => m.facts)) as Second["facts"];
  const differs = Object.assign({}, ...met.map((m) => m.scenes)) as Second["scenes"];
  return {
    ...story,
    cast: cast.map((p) => ({ ...p, ...met.find((m) => m.boss === p.id)?.is })),
    facts: facts.map((f) => ({ ...f, says: says[f.id] ?? f.says })),
    scenes: story.scenes.map((s) => ({ ...s, ...differs[s.key] })),
  };
}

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
  "a1-swarm": { stop: "unknown" },
  "a1-mackerel": { stop: "fight", family: "teeth" },
  "a1-biggest": { stop: "hard-fight", family: "flashes" },
  "a2-first-lamp": { stop: "fight", family: "lure" },
  "a2-first-teeth": { stop: "fight", family: "jaws" },
  "a2-first-cold": { stop: "fight", family: "flashes" },
  "a2-snow": { stop: "unknown" },
  "a2-fangtooth": { stop: "hard-fight", family: "jaws" },
  "a2-rainbows": { stop: "unknown" },
  "a2-red": { stop: "hard-fight", family: "lure" },
  "a2-trick": { stop: "unknown" },
  "a2-left": { stop: "unknown" },
  "a2-giant": { stop: "hard-fight", family: "eye" },
  "a2-swallower": { stop: "hard-fight", family: "jaws" },
  "a2-seal": { stop: "fight", family: "eye" },
  "a2-oarfish": { stop: "fight", family: "eye" },
  "a2-cookies": { stop: "fight", family: "teeth" },
  "a2-blackfish": { stop: "fight", family: "teeth" },
  "a2-phronima": { stop: "hard-fight", family: "slime" },
  "a3-first-slime": { stop: "fight", family: "slime" },
  "a3-first-shells": { stop: "fight", family: "legs" },
  "a3-first-frozen": { stop: "fight", family: "flashes" },
  "a3-rattails": { stop: "fight", family: "slime" },
  "a3-lake": { stop: "unknown" },
  "a3-unfed": { stop: "hard-fight", family: "legs" },
  "a3-warm": { stop: "unknown" },
  "a3-walkers": { stop: "unknown" },
  "a3-spider": { stop: "hard-fight", family: "legs" },
  "a3-wavers": { stop: "fight", family: "legs" },
  "a3-lizardfish": { stop: "fight", family: "teeth" },
  "a3-carrier": { stop: "fight", family: "legs" },
  "a3-brisinga": { stop: "hard-fight", family: "legs" },
  "a3-goosebeak": { stop: "hard-fight", family: "eye" },
  "a3-phantom": { stop: "hard-fight", family: "threads" },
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
    { label: "Cut them free", costs: "a little health", gives: "they will fight beside you against Carmine", brings: "freed" },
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
    { label: "Hide them in the gang", costs: "a little health, when the pack comes by looking", gives: "they will fight beside you against Carmine", brings: "sparks" },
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
    { label: "Feed him", costs: "some catch", gives: "he will fight beside you against Carmine", brings: "deserter" },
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
