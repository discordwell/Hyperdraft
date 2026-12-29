// What the wiki tells a player beside the rules: how to play, ways to win, what beginners get wrong, and what helps
// against each foe (as asked, 2026-12-24: "If it provides gameplay hints I think that's actually good."). Every line
// follows from a rule, named behind it by its id (mechanics/course/index.ts, mechanics/noise/index.ts) or found in the
// foe's own `more` (mechanics/course/foes/), or from a count, given behind it. A rule that changes takes its line with it.
//
// The counts are of runs a machine played on Hard, on builds of 22 and 23 December 2026: under the ways 202 of the strongest
// player's, 93 won; under the mistakes 30 of its own and 30 of a player with a person's habits, from the same starts. A count
// says what stood in the decks that won, not what won them.

import type { How } from "../../../packages/wiki/src/entries.ts";
import type { Hints } from "../../../packages/wiki/src/hints.ts";
import { game } from "../content/index.ts";
import { OPENING, PARTNERS } from "../content/seeds.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import { FIGHT_HEALS, said } from "./run.ts";

const own = (...keys: readonly string[]): readonly string[] => keys.map((k) => `delve_${k}`);
/** The noise that wakes what sleeps beside a seam of Act 1. */
const WAKES = NOISE_TUNING.wakesAt[0]! * NOISE_TUNING.mark;

/** How it is played, step by step, each with what it speaks of beside it. The first page of the wiki (entries.ts). */
export const HOW: How = {
  turn: [
    // course.order; mechanics/course/foes
    { head: "Look what is coming", text: "The signs over a foe say what it does after your Work: whom it hits, and for how much.", shows: ["e:delve_wolf", "glyph:hit"] },
    // course.width, course.draw, course.found-draw, course.hand-stays
    { head: "Lay cards on the blocks", text: "A card costs nothing but room. You have four blocks in Act 1, five in Act 2 and six in Act 3, and you draw at least two cards more than that. What you don't lay goes to the discard pile.", shows: ["c:delve_pick", "c:delve_mattock"] },
    // course.work-order, course.next
    { head: "Press Work", text: "The cards activate once, from left to right, so a card that makes others stronger goes left of them. Then the foes act. The page shows before you press what it will leave of you and of each foe.", shows: ["glyph:work"] },
    // course.guard-first, course.wall-flat; wiki/terms.ts Guard
    { head: "Stop the hits", text: "A hit meets your Guard first, then the wall nearest the foes, then you. Guard is gone as your next turn starts, and a wall stays until it breaks.", shows: ["c:delve_brace", "glyph:guard"] },
    // course.stands
    { head: "Build what stays", text: "A wall, a light or a Cairn stays on its block and works again each turn. It keeps the block too, so each one leaves you less room for hits.", shows: ["c:delve_wall", "c:delve_lamp"] },
    // course.face
    { head: "Dig on the last block", text: "Lay a card that digs there, and it digs ore instead of hitting.", shows: ["c:delve_pick", "glyph:ore"] },
  ],
  hard: [
    // noise.heard, noise.bill
    { head: "Ore is loud", text: "Each ore you dig makes a noise, and enough noise wakes one more foe.", shows: ["glyph:noise"] },
    // light.fell, light.salt, light.hall
    { head: "The dark", text: "In the dark a foe hides its next move, or hits you harder. One light is enough for all of them.", shows: ["glyph:dark"] },
    // run.healing
    { head: "Wounds stay", text: `What you lose in a fight you carry on with. A fight won gives back ${FIGHT_HEALS}.`, shows: ["glyph:health"] },
  ],
  run: [
    // course.forge
    { head: "The forge", text: "After a fight the ore you dug raises your cards.", shows: ["glyph:forge"] },
    // run.map
    { head: "The map", text: `You choose the way, a stop at a time, over ${said(game.content.map?.rows ?? 0)} rows.`, shows: ["glyph:signpost"] },
    // run.boss
    { head: "Three acts", text: "Each ends in a boss. After a boss you heal, and with the third one beaten you have won.", shows: ["glyph:boss"] },
  ],
};

export const hints: Hints = {
  play: HOW.turn.map((s) => `${s.head}. ${s.text}`),

  // Drive Home and its Cairns are left out: none of the strongest player's runs held that deck, so no whole win speaks for it.
  ways: [
    {
      // course.fold-strike. 49 of 109 decks with it won; of 50 won ones 45 held Rampart, 20 Swinging Gate, 17 Mason's Ladder. All before the Gate sent foes back (24 December).
      name: "Walls, with Ring Wall",
      lines: ["Keep other walls standing beside Ring Wall. Each wall more adds more than the one before it.", "Lay your cards between two walls: the wall on the right gains health, and the wall on the left hits the front foe."],
      cards: own("fold", "rampart", "turf", "hurdle", "gatepost"),
      relics: own("masonplumb", "crook"),
    },
    {
      // The card (content/pool/lamplight.ts), course.stands. 55 of 106 won; of 55 won ones 36 held Glowworm Jar, 27 Dazzle, 27 the Sun-Stone, 19 Lamp in the Eyes. All before it raised the next card (24 December).
      name: "Lights, with Light the Room",
      lines: ["Light the Room is a light itself, and raises the next card from the start. With three lights lit it raises every card after it, and with four by much more.", "Lamp in the Eyes hits harder for each light. Dazzle hits every lit foe."],
      cards: own("lightroom", "lamp", "glowworm", "moonstone", "ineyes", "dazzle"),
      relics: own("sunstone", "everlit"),
    },
    {
      // wiki/terms.ts Cracks. With Fault Line 25 of 38 won, with Crack It Open 18 of 39.
      name: "Cracks",
      lines: ["As its turn starts a foe loses 1 health for each of its Cracks. Guard doesn't stop that, and Cracks never wear off, so crack foes early and keep adding.", "Crack It Open doubles all the Cracks a foe has, so lay it last. Fault Line hands a fallen foe's Cracks to the next one."],
      cards: own("faultline", "featherplug", "wedge", "scoring", "split"),
      relics: own("wedgebag", "splitting", "frostwedge"),
    },
    {
      // course.temper-row. 10 of 20 won; of 13 won ones 10 held Muffle, 8 Hone, 7 Rock Drill. Its numbers were changed on 23 December, after most of these.
      name: "Tools, with Temper",
      lines: ["Lay Temper early and as far left as you can. Every tool to its right gains levels, and more of them each turn it has stood.", "That counts for a tool that digs on the last block too."],
      cards: own("temper", "drill", "hone", "muffle", "hammer"),
      relics: own("coldchisel", "masongloves"),
    },
    {
      // wiki/questions.ts on Burst the Vein, noise.heard. 10 of 30 won, the fewest of the five.
      name: "Ore, with Burst the Vein",
      lines: ["Dig a lot in one Work and lay Burst the Vein in the same row: it hits every foe for all of that ore, and half of the ore goes up in the blast.", "Follow the Vein and Strip the Seam dig from any block. All this is loud, so be ready for the foe that wakes."],
      cards: own("burst", "auger", "follow", "gad", "motherlode", "tailings"),
      relics: own("strap", "bottomless"),
    },
  ],

  mistakes: [
    // course.dig-on, noise.waits. Both strangers of 23 December did: one fed the wolf from 16 health to 131.
    "You press Dig On without looking at who waits with the boss. Each press gives him health for every noise of that fight, or wakes one where nobody waits. He joins the boss's fight.",
    // noise.heard, noise.bill. Somebody woke in 122 of 131 fights of Act 1, on the first Work or the second.
    `You dig and don't count the noise. In Act 1 one more foe wakes at ${WAKES} noise, and one Pick digs 2 ore. Look at the count first, and stop short of that if you don't want him.`,
    // 85 of 100 health lost was lost in a turn without any Guard, by both players: 3670 of 4325 and 3330 of 3927.
    "You lay no Guard at all. Most of the health a run loses goes in turns without any. When the page says you will lose more than you can spare, give a block to Guard.",
    // light.fell. A stranger's worst blow of the run came from there.
    "You forget the foes behind the first one. In Act 1 they stand in the dark and hide what they will do, but they hit you all the same. Once a light is set you see it.",
    // course.snaps. The Great Tor's snap got through 18 times of 20.
    "You hit a foe that snaps back while no wall stands. Lay a wall left of your hits and it won't snap. Only the Den Mother snaps past walls.",
    // foes/stone.ts. A stranger: "my best card was gone".
    "You hit the Risen Stone with your best card. The first card you lay that hits it each turn sticks in it and does nothing, so let a weak one go first. At three stuck cards it breaks apart and dies.",
    // run.rest. The strongest player slept at 38 health on average, and raised a card at 69.
    "You sleep at a Rest when you are hardly hurt. Raise a card there for free, or burn one you don't want to draw again.",
    // run.trader. A stranger ended with 273 gold and had walked past two Stalls.
    "You keep your gold. A Stall sells keepsakes and cards that no fight gives, and takes a card you don't want out of your deck.",
    // course.behind. The second Work costs the most health there: 7.6 of 14.3 a fight in Act 2, 5.8 of 11.9 in Act 3.
    "You trust your walls in Acts 2 and 3 on Hard. Where there is a hole behind you, half of each blow comes out of it from your second turn on, and walls don't stop that half. Keep Guard for it.",
    // Every pair got at least 9 of 12 runs past Act 1; of the runs lost, 10 of 18 and 18 of 30 ended in Act 2.
    "You build on your first two cards alone. They carry you through Act 1, but most lost runs end in Act 2. Take Guard, walls and a light before you go down. Set a Prop helps every deck: you have one block and one card more for the rest of the fight.",
  ],

  // What each does is in its file's `says` and `more`; the snaps, Batter and the dark are the course's rules.
  helps: {
    // ---- Act 1
    delve_wolf: "Have a wall standing before you hit it, or fell it with one card. Then it can't snap back.",
    delve_pebble: "Keep a wall on the block it marks. The wall takes the whole Roll, even if it breaks.",
    delve_noonman: "It hits harder for each ore it has dug. Fell it early and its ore is yours, or dig the seam empty before it can.",
    delve_bear: "Each noise you make is one more blow. Dig on the turn it roars, when it hits nobody.",
    delve_stone: "Hit it with a weak card first each turn, because that one sticks. What stands on your blocks hits it freely.",
    delve_delver: "Don't spend hits on it while it is under the ground. Lay a card on the cracked block, not a wall, and have Guard: its blow goes past walls.",
    delve_gnawer: "It pulls down what has stood longest. Set something cheap before your good wall, and it takes that first.",
    delve_dam: "She snaps back at every hit, past walls. Use one large hit, not many small ones, and lay Guard left of it. Cracks draw no snap.",
    delve_thaw: "Every block that hits it is frozen next turn, so hit it from few blocks. Walls, Guard and Cracks freeze nothing.",
    delve_ringstone: "The stone you hit goes to the back. Use hits on every foe, which move none, or cards that hit the last foe: that one stays where it is.",
    delve_tor: "Set a wall before your first hit, or it snaps back at each one. When it is about to Batter, lay Guard: that blow breaks walls twice as fast.",
    delve_adder: "Its neck, over your last block, bites past your walls. Lay your hardest cards there, or have Guard for that bite. Leave no block empty: each piece that falls is one bite less.",
    // foes/badger.ts: he strikes before he digs in; a hit wakes him, or noise once it adds up to the mark, and he comes up past her walls that same turn.
    delve_badger: "He strikes before he digs in, so have a wall at each notch too. Asleep he strikes nobody, and any hit, or 3 noise in all, brings him up past your walls that same turn. That blow is weaker the longer he has slept, but he heals each turn: with Guard and heavy hits in hand wake him now, without them let him sleep a turn.",
    // ---- Act 2
    delve_eel: "On the turn it will Shock, leave a block empty in the middle. The Shock hits you for each block in your longest unbroken stretch, and in The Flooded Stair on Hard it goes past your walls.",
    delve_shell: "Lay your strongest hit first, as only that one gets in. Each other card that hits it makes its next blow weaker. Alone in its room on Hard it lets nothing in on the turns of its Spines, so keep the strong hit for the turn after. With the Lake Eel beside it, one hit goes into the shell and the others into the Eel.",
    delve_crawler: "Lay your hits under it, or use cards that hit every foe. Fell it before it gets to block 1, or it drops on you. In Glow Moss on Hard only the wall it hangs over meets its blow, so build where it will hang next.",
    delve_watch: "Leave the block in his lamplight empty, or lay Guard left of it. Walls don't stop his spear.",
    delve_serpent: "One card can take only one coil, so lay several middling hits, not one huge one. Cracks run through every coil.",
    delve_hod: "Leave no block empty, or he drops a stone there. A card that digs breaks a stone and still works. In The Low Gallery on Hard, fell him before the Great Digger comes up, or the blocks left of its hole fill with stones.",
    delve_climber: "Hit it at least once in every Work, or it grabs you past your walls. Cracks don't count as a hit. Where it rides the Shell-Beast, hit it before you fell what it sits on.",
    delve_foreman: "Lay exactly as many cards as he calls. A card that digs can make up his number and never takes you over it. On Hard your walls stop none of his blows once you are off it.",
    delve_geode: "Lay what digs on the left and your biggest hit on the right. Several small hits open it too: each knocks one ore out, which takes more of its health than an ore you dig. Spend those first and keep the big one for last. Guard meets all it does; your walls meet only its Snap, and that batters them.",
    delve_maren: "Set walls on the left, because everything moves one block right each turn and falls off the end. Lay a card on a step to break it. Dig, and his Break gets weaker. On Hard every blow after his first is 6 harder, so do not let him stand long.",
    delve_toad: "Behind a good wall you can let the gas grow. Walls and Cairns are safe in it, so build there. Then lay Guard first, and the card that sets off the gas after it: no wall stops the blast. On Hard no wall stops its breath either, and the gas goes off by itself on turn three, so have Guard for turns two and three.",
    // ---- Acts 2 and 3
    delve_household: "Lay Guard left of his pick. What raises your cards raises the pick too, so lay that right of it.",
    delve_hornblower: "Make a noise in every Work. One ore is enough, and he calls nobody. In his own fight on Hard the Watch before him strikes on turn one, so lay Guard beside the dig.",
    // ---- Act 3
    delve_tender: "Fell him first, as he gets each fallen foe up again once. Or fell them all in one Work, and nobody gets up.",
    delve_tender2: "Fell him first, as he gets each fallen foe up again once, on Hard at once. What falls after him stays down.",
    delve_hungry: "Leave a light for it to eat, and keep one for the next to come in. With none its blow is twice as hard, and all it ate is lit again when it falls.",
    delve_hound: "It bites as your Work reaches its block. Lay Guard left of that block, or fell it with the cards left of it. Before it comes to block 1, fell it or leave a wall standing there.",
    delve_toll: "He takes the best card left in your hand, so lay your good cards and leave a weak one. Fell him and they all come back.",
    delve_thief: "Put your strength into one large card each turn: that shakes a light out of his sack. The fewer lights he holds, the less often his Snatch hits. On Hard leave a small light lit too: with none he takes your thickest wall.",
    delve_bearer: "Under his shield a card can only dig. Dig there, and lay your hits on the other half.",
    delve_delver2: "It comes up under your biggest wall. Lay Guard left of that wall, and your hits right of it: they reach it in the same Work. On Hard stones fall on every block left of that hole while a Hod-carrier stands. Fell him, or leave nothing standing: then it comes up under block 2, and Guard laid on that block is in time.",
    delve_hallminer: "Fell the one who carries something. Your card and your block come back, and he falls onto the King and hurts him.",
    delve_stowe: "Keep your tallest wall on the block he has broken: his next blow comes up there, and your Guard doesn't meet it. Be quick, as that blow grows. Lay what must land on the left, because his men step onto the right. At each notch of his health he strikes back at the card that brought him there, so lay Guard left of your big hits.",
    delve_kinghouse: "Keep a wall with more health than its step on one of the two blocks in its shadow. It falls over, and next turn only the other foot kicks. On Hard its left foot comes down on turn one already: have a wall or Guard for that in your first Work. Lay the card that knocks a piece off the house under one of its feet, with Guard to its left: the piece stands there and holds that foot.",
    // The words of the Great Blow as asked, 2026-12-25.
    delve_kinggold: "Hit him with small cards first. Each takes its hit off his number, so he strikes softer and the next hit gets in whole. The Great Blow, on turn three, passes your walls: by then have small hits for his number, or Guard. At each notch of his health he strikes back at the card that brought him there, so lay Guard left of your big hits.",
  },

  // The first morning's own, each with what it may come with.
  pairs: Object.fromEntries(OPENING.map((k) => [`delve_${k}`, { cards: own(...PARTNERS[k]!.map((p) => p.card)) }])),
};
