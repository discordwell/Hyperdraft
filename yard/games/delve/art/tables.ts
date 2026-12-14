// Delve's art tables: what `pnpm art:catalog --game delve --plan` counts and `pnpm art:build --game delve` lays out
// (tools/art/catalog.ts and finals.ts read this module through the game's manifest). The kept style, `voxel`, is built,
// not painted (yard/games/delve/style/packet-voxel.md): every picture here is rendered from a model or a scene in
// `built/voxel/`, and the words are what a paint-over would hold to (the packet, section 12), never a prompt sent.
//
// Ids are the content's for the foes (`delve_<key>`), the story's for the people (`smith`, `trader`, `surveyor`), and
// `player` for Wren, whose finals are `char.player.<pose>` (client/art.tsx `HERO_ART`). A person stands as one figure
// (`char.<id>.idle`, in `cast`) and has one face (`bust.<id>`, in `people`, rendered from that same figure's head), so
// no person has two figure files. A figure's look is its silhouette, as the packet's section 5 gives it, never a count
// of cubes. No height is stated: each figure's height is its model's, beside Wren's idle (build.ts), so every voxel
// in the cast is one size.

import type { GameArt } from "../../../tools/art/catalog.ts";

const LEFT = "three-quarter view facing screen-left";
const RIGHT = "three-quarter view facing screen-right";

export const art: GameArt = {
  world: "an original world of small cubes: a green valley, the caves under it and a king's country under a sky of stone",
  game: "a block-world deckbuilding game about digging down to stop a king under the ground",
  cast: {
    player: {
      name: "Wren",
      kind: "Wren, a small young woman who digs",
      noun: "woman",
      look: "Small, with a round head under a mop of dark indigo hair, a mustard work coat, a rose scarf with one tail, a sea-green pack with a pale bedroll, dark blue trousers and boots, a stone pick with a pale ash handle",
      hero: true,
      facing: "right",
      poses: {
        idle: `the pick held up across her body, its head by her shoulder, ${RIGHT}`,
        attack: `the wind-up: the pick high over her shoulder, the weight on the back foot, ${RIGHT}`,
        contact: `the blow landing: arms out level, the pick's blade down in front of her at a foe's chest, ${RIGHT}`,
        hit: `knocked back, the face a wince, the pick flung up, ${RIGHT}`,
        recover: `halfway back to rest, the pick coming down to guard, ${RIGHT}`,
        defeat: `down on her knees, sat back, the head bowed, the pick across her lap, ${RIGHT}`,
        empty: `nothing in her hands, one hand up against the morning, looking up the valley, ${RIGHT}`,
      },
    },
    smith: {
      name: "Keld",
      kind: "Keld, an old woman, a smith",
      noun: "woman",
      look: "Broad and stout, a plum dress with the sleeves rolled, a teal leather apron, grey hair in a bun, a hammer through her belt",
      facing: "left",
      poses: { idle: `standing at ease, the hammer in her belt, ${LEFT}` },
    },
    trader: {
      name: "Tansy",
      kind: "Tansy, a tall woman, a trader on the road",
      noun: "woman",
      look: "Tall and lean, brown skin, a wide-brimmed hat of pale lilac straw, a long azure coat to her boots with a rose sash, a tall peddler's pack hung with pots and a rolled blanket, a lampstone lantern on a pole",
      facing: "left",
      poses: { idle: `standing upright, the lantern's pole held at her side, ${LEFT}` },
    },
    surveyor: {
      name: "Marl",
      kind: "Marl, a small old man who has dug under the meadow for fifty years",
      noun: "man",
      look: "Small and stooped, a bald dome with a white fringe and a long white moustache, round spectacles, a long jade coat patched in paler cloth, a measuring rod banded white and rose under one arm, an old lamp held out",
      facing: "left",
      poses: { idle: `stooped, his lamp held out in front of him, ${LEFT}` },
    },
    delve_wolf: {
      name: "Starving Wolf",
      kind: "a starving wolf",
      look: "Lean and long-legged with its ribs showing, lilac with a darker violet mane, frost along its back, pale lit eyes",
    },
    delve_stone: {
      name: "Risen Stone",
      kind: "a standing stone got up to walk",
      noun: "stone",
      look: "A tall stepped slab of slate-blue rock on two short legs, a smaller slab askew for a head with one pale lit eye in a crack, frost on its top, moss in its seams, fists of stone",
    },
    delve_noonman: {
      name: "Digger",
      kind: "a digger, a pale stooped thing that digs toward houses",
      noun: "digger",
      look: "Stooped and pale lilac, long in the arm, a hood of dark violet hair, eyes shut in a pale face, a stone pick on a dark haft",
      poses: { contact: `the pick's blow landing, the blade down at a foe's chest, ${LEFT}` },
    },
    delve_bear: {
      name: "Woken Bear",
      kind: "a bear woken in its cave",
      look: "Heavy and humped at the shoulder, slate-blue with a paler chest and muzzle, small dark ears, frost in its coat, pale lit eyes and claws",
    },
    delve_thaw: {
      name: "The Thaw",
      kind: "a beast thawing out of the cave's ice",
      noun: "beast",
      look: "A long low beast with a deep teal hide and a pale sea-green ruff, its hind half frozen in a block of pale blue ice with melt running down it, a ridge of white-blue ice shards along its back, ice claws and teeth, pale lit eyes",
    },
    delve_tor: {
      name: "The Great Tor",
      kind: "the Great Tor, a crag of the hill that walks",
      noun: "crag",
      look: "Slate-blue stone in stepped blocks, a pale peak on its crown, green turf and a flower over its shoulders, teal moss in its lee, two pale gold lit eyes under a heavy brow ledge, a glowing rose crack down its middle, short forelimbs ending in fists of stone",
      poses: { contact: `both fists brought down on a foe in front of it, ${LEFT}` },
    },
    delve_eel: {
      name: "Lake Eel",
      kind: "an eel as long as a person, out of the lake",
      noun: "eel",
      look: "Its tail coiled on the ground and its front half reared up in a curve, violet along the back with a pale lilac belly, a rose fin down its neck, a long snout with a hinged jaw of fangs, pale lit eyes",
    },
    delve_shell: {
      name: "Coiled Shell-Beast",
      kind: "a beast that lives in a spiral shell as big as a cart",
      noun: "shell-beast",
      look: "A pale spiral shell standing on its edge, banded violet, with pale spines along its ridge; in its mouth a soft azure thing with two snapping violet pincers and two lit eyes on stalks",
    },
    delve_crawler: {
      name: "Crawler",
      kind: "a pale crawler of the caves",
      noun: "crawler",
      look: "Low and wide, three pale rose shell segments on six legs, small sea-green lit eyes on feelers, a tuft of glowing green moss on its back",
    },
    delve_watch: {
      name: "Stair Watch",
      kind: "one of the Mason's watch on the stair",
      noun: "watchman",
      look: "Stocky, of the Mason's own mauve stone, the King's gold eyes under a broad iron helm, a rose tabard marked with a violet stair-block, iron on its shoulders, a cut stair-block for a shield, a hooked pike with a lamp hung from the hook",
    },
    delve_serpent: {
      name: "Lake Serpent",
      kind: "the serpent from under the lake",
      noun: "serpent",
      look: "Much bigger than the eels: its body arches out of the ground in two humps behind it and rears high in front, a strong rose hide with a pale belly, a violet frill with white tips fanned round a long horned head, pale lit eyes, a jaw of fangs",
    },
    delve_maren: {
      name: "The Mason",
      kind: "the Mason, the King's builder, huge and stooped",
      noun: "mason",
      look: "A hunched back of mauve stone, forearms like boulders that hang to his knees, a small head sunk forward between his shoulders with the King's gold eyes under a heavy brow, a square folded mason's cap, an apron of the King's green, a hod of cut violet stair-blocks on his back, a long iron bar with a blade at its end",
      poses: { contact: `the bar thrust out level at a foe's chest, the body lunging after it, ${LEFT}` },
    },
    delve_household: {
      name: "King's Miner",
      kind: "one of the King's miners",
      noun: "figure",
      look: "Tall and narrow, dark violet-grey stone, a hood and a sash of moss green, a pale mask with two pale gold lit eyes, a stone maul on a dark haft",
      poses: { contact: `the maul brought down in front of it, the body bent into the blow, ${LEFT}` },
    },
    delve_tender: {
      name: "Mender",
      kind: "one of the King's menders",
      noun: "mender",
      look: "Squat and broad, slate-blue stone, a smock and a pointed hood of the King's green, the King's gold eyes over a long nose, a heavy hammer, long iron tongs, a bucket of glowing mortar on its back",
    },
    delve_tender2: {
      name: "Mender",
      kind: "the elder of the King's menders",
      noun: "mender",
      look: "The menders' squat stone body and green smock, a tall rose hood, iron on its shoulders, a yoke of two buckets of glowing mortar on its back, a bluesilver hammer with a broad head, long iron tongs",
    },
    delve_hungry: {
      name: "Lamp-eater",
      kind: "a thing that eats light",
      noun: "thing",
      look: "Tall, thin and hunched, deep teal, arms so long its hands drag on the ground, a big round head pushed forward with two huge pale eyes and a mouth from cheek to cheek, the lights it has eaten glowing through its ribs",
    },
    delve_stowe: {
      name: "The King",
      kind: "the King under the ground",
      noun: "king",
      look: "The largest figure: a long moss-green mantle to the ground with shoulders broader than its skirt, a slate-blue stone face under a heavy brow with two pale gold lit eyes, a white beard to his belt with lilac roots grown through it, a crown of rough gold ore set with raw rose and white stones",
      poses: { contact: `his arm swung down at a foe, the fist like a boulder, ${LEFT}` },
    },
  },
  people: {
    smith: { who: "Keld, an old woman, a smith", look: "Her figure's own head: grey hair in a bun, a round face, the plum dress's collar", act: 1 },
    trader: { who: "Tansy, a woman, a trader", look: "Her figure's own head: brown skin, dark hair, the wide lilac straw hat with its rose band", act: 1 },
    surveyor: { who: "Marl, an old man, a surveyor", look: "His figure's own head: bald with a white fringe, a long white moustache, round spectacles", act: 1 },
  },
  // Each place's plate, painted ahead of the content's one plate a fight (`bg/case/<fight>`), which waits for the acts'
  // art stage (G3) as a variant of its place's plate.
  places: {
    "bg/meadow/night": { act: 1, scene: "The Long Meadow at night under a round moon: green turf on violet soil on blue stone, trees of round leaf, a lampstone on its post, the floor at the foot" },
    "bg/caves/stair": { act: 2, scene: "The King's Stair: a cave of teal stone with a blue far wall, glow moss, a still lake, and the King's violet stair winding up through it" },
    "bg/oldcountry/hall": { act: 3, scene: "The Old Country: violet paving, orchid walls and doors, rose ore standing out of the floor, a sky of indigo stone with ore for stars and the valley's roots hanging through" },
    "bg/home/day": { act: 1, scene: "The house by day: a stone front and a door in the foot of a green hill, a lampstone by it, the larder built beside, Keld's forge and anvil at the door" },
    "bg/run/section": { act: 1, scene: "The act's layer of ground lifted out and cut open: the meadow on top, two rows of violet soil, two of blue stone, the caves' teal at the foot, the dug tunnels lamp-lit" },
  },
  panels: {
    intro_meadow: { act: 1, scene: "Morning in the valley: Wren with nothing in her hands, looking up at the hill with a crag standing in the hole on its top" },
    intro_dusk: { act: 1, scene: "Dusk in the same valley: the tree Wren felled, her door in the foot of the hill with a lampstone lit beside it, the crag still in the hole" },
    intro_night: { act: 1, scene: "Night: the crag has got up off the hilltop, the King climbs out of the hole after it, wolves come down the hill toward Wren at her door" },
    rubble: { act: 1, scene: "Act 1's close, the morning after: the Great Tor come apart into blocks on the hilltop, the hole it stood in open down into the dark, Wren and Marl with his lamp at its rim" },
    the_door: { act: 2, scene: "Act 2's close: the door open at the foot of the stair, and the Old Country under it" },
    the_last_block: { act: 3, scene: "The ending, morning at home: the last course on the house's roof with Wren standing on it, Keld, Marl and Tansy at the door below" },
  },
};
