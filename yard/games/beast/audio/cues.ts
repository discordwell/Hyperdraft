// Beast's cue table (DESIGN 7.6; L47): for every event kind of the engine, the sounds it plays, a silence chosen, or
// "picked" where the code below picks one sound by the event's values. Then the hooks the shell reads through the
// client's `audio` (packages/shell/src/game.ts `GameAudio`): a sound for the two beats no event voices, and a bed for
// each page and where the run stands.
//
// The split is the story's (LN12 (4)): horror is the place and the things in it, comedy is how the Beast sees them. So
// the beds are the floors' own air, and the Beast's own sounds are a show's: a clown's horn for his scare, a crowd for
// his Hype, an air horn when he spends it, a drumroll for a dare and a sad trombone for a lost one, a notification bell
// for every thing he cages. What the things do is horror: a strip light that stutters as one comes in, a lunge, a string
// stab when one is frightened past its nerve.
//
// The table is typed over the engine's own kinds and the cage's and the dare's own events, so a kind or an event added
// there fails the typecheck here until it has a sound or a silence. Every sound is a patch in patches.ts, typed over
// `BeastSound`. This file is pure: the client imports it, and the report reads it through table.ts.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { Beat, BedAt, PageKind, SoundAsk, Touch, Touched } from "../../../packages/shell/src/game.ts";
import { RISEN } from "../content/act3/index.ts";
import { fromTheDoor } from "../content/hard.ts";
import { game } from "../content/index.ts";
import { CORNERED, COUNTED, PREFIX, STARSTRUCK, thingId } from "../content/keys.ts";
import type { DareEvent } from "../mechanics/dare/index.ts";
import { signIn } from "../mechanics/cage/foes/forecast.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import type { CageEvent, SignKind, GateWay } from "../mechanics/types.ts";
import { CAGE, DARE } from "../mechanics/types.ts";
import type { AfterHeard, ScriptHeard } from "../client/shape.tsx";
import type { Move } from "../client/turns.ts";
import { SPRINGS } from "../client/unlocks.ts";
import type { BedId } from "./beds.ts";
import { type Refuses, refusedBy } from "../client/skin/no.ts";
import { FRY_SOUNDS } from "./fry.ts";
import { SCPS_SOUNDS } from "./scps.ts";
import { KIND_ENTERS, KIND_LANDS } from "./kinds.ts";

/** Every sound the game plays, each a synthesized patch (patches.ts). `ui.` sounds are on the interface's bus. */
export const SOUNDS = [
  // The hand
  "card.draw", "card.play", "card.discard", "card.shuffle", "card.spent", "card.lift", "card.over", "card.back",
  // SCP-106 behind a card of it, and the card that goes down with him and comes back
  "rot.comes", "rot.takes", "rot.gives",
  // His scare, and what it does to a thing
  "beast.leaps", "beast.honk", "fright.land", "fright.panic", "thing.runs", "thing.flees", "thing.calms", "thing.found", "thing.prized", "thing.winds", "thing.lunge",
  // What a card of his is heard as, where it is a sound of its own (`NOSE`, `CARD_SOUND`): a nose squeezed, a rope that holds, two who change places, a flash lamp, a front door's bell and its keys
  "nose.honk", "rope.creaks", "swap.pop", "photo.flash", "house.won",
  // It comes for him, by the kind of body it has (`COMES_SOUND`)
  "comes.paws", "comes.flock", "comes.stone", "comes.person",
  // and two bosses' own (`BOSS_FIRST`, `BOSS_LUNGES`): the flap of SCP-2006's sheet, SCP-3199's long dry legs
  "comes.rug", "comes.legs",
  // It walks into the room, and its blow lands on him, by the same (kinds.ts)
  ...KIND_ENTERS, ...KIND_LANDS,
  // The small fry, each with a voice of its own (fry.ts)
  ...FRY_SOUNDS,
  // Fourteen more numbers, the same (scps.ts)
  ...SCPS_SOUNDS,
  "status.cornered", "status.star", "status.counted", "status.other",
  // The cage's bars
  "cage.rattle", "bars.shiver", "bars.up", "bars.rod", "bars.down", "bars.taken", "bars.broken", "bars.cut",
  // A chain off SCP-2317
  "chain.falls",
  // The Doorman shut in for good: the seven locks of his chains, and his furnace
  "fall.locks", "fall.fire",
  // The fire in that furnace: a card catches, and what he throws goes over to him and breaks open on him
  "fire.opens", "fire.stoked", "fire.catches", "fire.throws", "prize.opens", "sheet.off",
  // A boss gathers itself for the blow to come, each with what it strikes with (`WINDS_SOUND`)
  "gate.winds", "switch.winds",
  // An act's boss shut in: what he is made of, as it goes down with him
  "fall.photograph", "fall.ears", "fall.sheet", "fall.cameras", "fall.shell",
  // SCP-1471 shut in: his camera goes off, and on again
  "film.off", "film.on",
  // SCP-1471: a step as the room gives it back, the same step close by, it right behind him, and its blow
  "follows.room", "follows.step", "follows.behind", "follows.strikes", "follows.message",
  // SCP-939: its ears going round for him, it going down and off the floor, and all four feet back on it
  "hunts.listens", "hunts.leaps", "hunts.lands",
  // The door, and a thing caged
  "door.shut", "door.quake", "door.boss", "door.held", "door.burst", "door.locked", "door.opens", "door.latch", "gate.knocks", "gate.unlocks", "gate.changes", "line.door", "room.takes",
  // After the Doorman (client/after.tsx): the front door's two leaves go to and meet, and the one lamp goes red
  "front.goes", "front.meets", "lamp.red",
  "price.counts", "cell.sits", "cell.head", "lens.lands", "lens.knock",
  // The show: Hype, the noise, and the trophies that change them
  "hype.up", "hype.spent", "show.power", "show.megaphone", "megaphone.blast", "show.louder", "show.bullhorn", "show.hush",
  "show.confetti", "show.popper", "show.muffled", "crowd.wild", "ring.light", "coat.palms", "coat.opens", "coat.reached", "lock.clinks",
  // Prize money and dares
  "cash.register", "cash.double", "coins.in", "coins.out", "dare.drumroll", "dare.won", "dare.lost", "dare.snaps", "dare.forfeit", "dare.mat",
  // His body
  "hit.beast", "hit.blocked", "blow.deep", "floor.thud", "block.breaks", "block.up", "heal",
  // The run
  "thing.arrive", "thing.arrive.boss", "fight.start", "fight.won", "card.gain", "card.remove", "card.better",
  "trophy.take", "trophy.wake", "day.chalk", "act.up", "run.won", "run.lost",
  // What is done at a stop, asked for by its own beats (client/stops.ts)
  "vend.coin", "vend.coil", "vend.drops", "chute.shuts", "read.line", "bar.peels", "bar.snaps", "locker.opens", "locker.shuts", "locker.bars", "plan.walks", "plan.lands",
  // A fight won, into the lens (client/last-door.ts `WON_SOUND`), and what stands over his video's last picture: he goes past it
  "won.rail", "won.jabs", "won.wipes", "won.lands", "tape.skips",
  // SCP-3125's room: a limb of it comes down, strikes him and lets go at the end; the room gives way; the second fight opens (client/last-opens.ts); and Ruth comes in
  "limb.comes", "limb.strikes", "limb.gone", "place.gives", "field.shivers", "field.turns", "beast.mode", "ruth.comes", "ruth.sits", "screen.corner", "screen.wakes",
  // How one page becomes the next
  "turn.swing", "turn.shutter", "turn.lights", "turn.opens", "turn.falls", "turn.shuts", "turn.stops", "lamps.out", "lamps.contact", "tape.long", "tape.short", "tape.winds", "tape.halts",
  // The last room's lines: a word of his and of hers, the terminal's window, its keys and hers
  "line.his", "line.hers", "term.opens", "term.shuts", "term.types", "term.keys", "term.enter", "term.sends",
  // The interface
  "ui.full", "ui.dud", "ui.press", "ui.over",
  // The two who refuse (client/skin/no.ts)
  "him.no", "vend.back",
] as const;
export type BeastSound = (typeof SOUNDS)[number];

export type Bus = "effects" | "ui";
export const busOf = (id: BeastSound): Bus => (id.startsWith("ui.") ? "ui" : "effects");

export type CueOf = readonly BeastSound[] | "silent" | "picked";

/**
 * The cue of every engine event kind. A list is what the kind always plays; "picked" is `soundOf` below; "silent" is a
 * choice, with its reason beside it.
 */
export const CUES: { readonly [K in GameEvent["e"]]: CueOf } = {
  cardMoved: "picked",
  shuffled: ["card.shuffle"],
  cardGained: ["card.gain"],
  // Asked for by its beat (client/beats.tsx), for a stop has its own: the machine's chute shuts on it (client/stops.ts).
  cardRemoved: "silent",
  // By its beat too: in a Rest room Ruth reads him its page, and stamps it (story 12).
  cardUpgraded: "silent",
  handFull: ["ui.full"],
  hit: "picked",
  hp: "picked",
  block: "picked",
  status: "picked",
  mech: "picked",
  arrived: "picked",
  defeated: "picked",
  // Nobody of this game gets up again.
  stoodUp: "silent",
  keptOut: "silent",
  moved: "silent",
  favor: "silent",
  answered: "silent",
  encounterStarted: "picked",
  // By its beat (client/beats.tsx `wonBeats`): a lost fight ends the run, and the run's end is heard.
  encounterEnded: "silent",
  runEnded: "picked",
  gold: "picked",
  // By its beat: heard as it is in the bar.
  relic: "silent",
  triggered: ["trophy.wake"],
  // A new day on the floor's plan: he chalks it.
  day: ["day.chalk"],
  // The run goes up a floor an act (story 5.2): the lift arrives.
  actStarted: ["act.up"],
  // The act's closing pictures play over its bed, and the next act's start is heard.
  actEnded: "silent",
  // The ending's own bed plays.
  ending: "silent",
  // The story says there is no kit (story 7.4): the pack emits no piece.
  piece: "silent",
  // Each thing that comes in is heard as it arrives.
  waveIn: "silent",
  // Shown every turn on every thing: what it does is heard when it does it.
  intent: "silent",
  // The turn's draws are heard.
  turnStarted: "silent",
  // The narration's line: its event is heard, not its words.
  told: "silent",
  // A story flag: nothing a player sees happen.
  flag: "silent",
  // The cage has no energy, no drink and no spending limit.
  energy: "silent",
  drunk: "silent",
  spendLimit: "silent",
  // The first game's case and lead board: a map run of this game emits none of them.
  paired: "silent",
  marked: "silent",
  spent: "silent",
  countsTwice: "silent",
  sleepsOn: "silent",
  pinned: "silent",
  pinPaid: "silent",
  hunch: "silent",
  floor: "silent",
  matched: "silent",
  late: "silent",
  placed: "silent",
  unplaced: "silent",
  symbolsLost: "silent",
  held: "silent",
  stepFilled: "silent",
  rewritten: "silent",
  beatOpened: "silent",
  stepWorked: "silent",
  meter: "silent",
  meterFull: "silent",
  pieceRefused: "silent",
  leadArrived: "silent",
  leadGone: "silent",
  relicWorn: "silent",
};

/**
 * A module's sound table: every event the module declares must have its entry, and an entry for an event the module no
 * longer declares is no type error, so the stage that renames or drops one (A3, A4, in the gameplay lane, which holds
 * this file) is not stopped by this table. An event it adds is: its sound, or null, is written here.
 */
type ModuleSounds<E extends string, S> = { readonly [K in E]: S } & { readonly [ev: string]: S };

/**
 * The cage's own events (mechanics/types.ts `CageEvent`). A null is heard through another event: a thing that comes in
 * mid-fight is the engine's `arrived` as well.
 */
const CAGE_SOUND: ModuleSounds<CageEvent, BeastSound | null> = {
  ran: "thing.runs",
  // A thing's own rule at work, each kind by what it does (`SIGN_SOUND`); this one for a sign that says no kind.
  sign: "status.other",
  // Heard as the door hits, 0.3 s on, on the cue its cell falls shut by (`slam`). It was heard as he set off for the door
  // (2026-12-22).
  shut: null,
  held: "door.held",
  burst: "door.burst",
  locked: "door.locked",
  calmed: "thing.calms",
  cut: "bars.cut",
  arrived: null,
  found: "thing.found",
  prized: "thing.prized",
  // Heard by its beat (client/beats.tsx `frightBeats`), once for a scare, as its Fright is.
  panicked: null,
  barsUp: "bars.up",
  barsDown: "bars.down",
  hypeUp: "hype.up",
  hypeSpent: "hype.spent",
  power: "show.power",
  megaphone: "show.megaphone",
  louder: "show.louder",
  // Heard as the cell is carried off with them (client/door.tsx `CellGoes`): it was heard on the click (2026-12-23).
  taken: null,
  // A4 r3 (the integrator; LN704): a thing getting out breaks bars with its hit, where a burst took every bar at once.
  breaks: "bars.broken",
  // A4 r3 (cage/field.ts): the antimemetic field takes a card from his hand, heard as a discard.
  field: "card.discard",
  // The deals' (cage/deals.ts): the cards that come back are heard as they are dealt, and one gone for good as it is played.
  back: null,
  gone: null,
  // The ones asleep in the cage, up at once.
  woken: "thing.found",
  // He stays behind as the others go, and is off as the cage bursts, which is heard.
  sitsDown: "thing.calms",
  sitsOut: null,
  worksTwice: null,
  passedOver: null,
  awaits: null,
  // What the cells pay is heard behind the win, by its beats (client/beats.tsx `PAYS`).
  paid: null,
  paidRungs: null,
  // A card word that did nothing: a dud.
  idle: "ui.dud",
  // The trophies that gain Hype are the crowd as any Hype is; the ones that change the noise each have their own.
  tinHype: "hype.up",
  pleaserHype: "hype.up",
  ringHype: "ring.light",
  wildHype: "crowd.wild",
  bullhorn: "show.bullhorn",
  indoor: "show.hush",
  confetti: "show.confetti",
  popper: "show.popper",
  earplugs: "show.muffled",
  megaphoneHit: "megaphone.blast",
  spareKey: "coat.palms",
  // A4 r1 (the fixer): a room's optional step done is the crowd's cheer; what it pays is heard as its own event (a heal,
  // prize money, a card to pick).
  step: "crowd.wild",
  // A4 r3 (the act-three author; mechanics/cage/gate.ts): the Doorman's keys are heard in his cell as it stands, and its
  // door as he comes out (client/beats.tsx, `soundOf`); going into SCP-3125's room, the script's lines and its limbs
  // fading are heard as their own beats (the arrival, the captions).
  unlocked: "gate.changes",
  // SCP-3125's second fight (2026-12-25; mechanics/cage/gate.ts, beast-mode.ts). The cards drawn in place of those taken are
  // heard as they are dealt, and Ruth as she runs in; one stunned as a prize's thing is.
  fieldUp: "thing.arrive.boss",
  fieldGone: null,
  beastMode: "show.power",
  replaced: null,
  stunned: "thing.prized",
  // Every lamp of his name at once, and then the crowd (client/beats.tsx).
  offAir: "lamps.out",
  ruthComes: null,
  terminalWakes: null,
  // SCP-035 loses its move as it falls off somebody, as a prize's thing does; SCP-096 looked at comes at him.
  fell: "thing.prized",
  faced: "thing.lunge",
  entered: null,
  // Each line of the script is heard as it is drawn (client/script-stage.tsx), and those the replay waits for on their beats (`lineSound`).
  script: null,
  derealized: null,
  // The Hard tuning (2026-12-22): the Doorman's door swinging back on him; the Fright it and a cell give him is heard as
  // Fright landing.
  swung: "door.held",
  allOne: null,
  // 2026-12-22: a door that opens in his coat is a small latch far in, and one he reaches through the corridor behind it.
  keyHung: "coat.opens",
  keyTurned: "coat.reached",
};

/** What is heard of the last room's lines (client/script-stage.tsx). */
export const SCRIPT_SOUND: Readonly<Record<ScriptHeard, BeastSound>> = { opens: "term.opens", shuts: "term.shuts", his: "line.his", hers: "line.hers", types: "term.types", keys: "term.keys", enter: "term.enter", sends: "term.sends" };

/** What is heard in the scene after the Doorman as it is seen (client/after.tsx). */
export const AFTER_SOUND: Readonly<Record<AfterHeard, BeastSound>> = { doorsGo: "front.goes", doorsMeet: "front.meets", redLamp: "lamp.red" };

/**
 * What a thing does by a rule of its own (mechanics/types.ts `FoeSign`), as it does it. Every one of them was running feet,
 * a thing that only wound up for its next turn too (2026-12-23).
 */
const SIGN_SOUND: Readonly<Record<SignKind, BeastSound>> = {
  // On its feet: out of the cage, into it, or in front of another.
  slips: "thing.runs", letOut: "thing.runs", stepsOver: "thing.runs", pulled: "scps.claw", stepsOut: "thing.runs", walksOut: "thing.runs", wearsDoor: "scps.hinges",
  follows: "thing.runs", walksIn: "thing.runs", stepsIn: "thing.runs", shutsDoor: "thing.runs",
  // It gathers itself: for a blow to come, or for good.
  winds: "thing.winds", windsLong: "thing.winds", swells: "thing.winds", harder: "thing.winds", copies: "thing.winds",
  // It goes for him.
  rams: "thing.lunge", strikes: "follows.strikes", snaps: "comes.stone", cuts: "scps.fine", barks: "thing.lunge",
  // More Fright than it can hold, or gone from it.
  overflows: "fright.panic", caught: "fright.panic", forgets: "scps.bows",
  // The cards it takes, hands back and changes.
  takes: "card.discard", drops: "card.discard", leaves: "card.discard", handsBack: "card.draw", givesBack: "card.draw", misses: "card.back",
  doubles: "card.shuffle", refines: "status.star", wrecks: "card.spent", feeds: "fire.catches", halves: "bars.cut",
  // The bars and the cells.
  noBars: "scps.smash", burns: "scps.lock", leans: "bars.broken",
  // SCP-2317: a chain off it, and what the bars could not hold (2026-12-24).
  chainOff: "chain.falls", breaksIn: "thing.lunge", throws: "lock.clinks",
  // The noise, eaten.
  eatsInside: "show.hush", eatsOutside: "show.hush",
  // SCP-106: behind another card of the hand, and down into the wall with one.
  comesUp: "rot.comes", sinks: "rot.takes",
  tomorrow: "scps.puddle",
  // A small mark, made.
  sits: "status.other", types: "scps.thunder", rolls: "status.other", caps: "status.other",
  // SCP-3199's egg, set down and opened: `EGG` below has the whole of each.
  lays: "lens.lands", hatches: "dare.snaps",
  learns: "status.other", ticks: "status.other", blots: "status.other", fills: "status.other",
  // The small fry's rules, each in its own voice (fry.ts; 2026-12-24).
  pops: "fry.scream", eatsBar: "fry.shutters", sorry: "fry.plush", topples: "fry.pins", eatsMoney: "fry.jar", coughsUp: "fry.jar",
  politely: "fry.coo", explodes: "fry.whoomp", shoots: "fry.wasps", brings: "fry.gulls", overIt: "fry.cat", strips: "fry.driver",
  // Blank paper held up to SCP-2303 (scps.ts).
  blanks: "scps.paper",
  // SCP-3097 is off after what he threw, and back (2026-12-24).
  fetches: "scps.fetches",
  butts: "scps.smash",
};

/**
 * What the door sounds like as it hits, as big as the slam is drawn (client/skin/foe-bodies.ts `slamOf`): 0 for a door on
 * one thing, 1 on five or more. The door itself falls lower the more it shuts on, and from two things up the floor
 * under it is heard too, louder with each (the coordinator, 2026-12-22: the slam climbs in sound as it does in size).
 */
export function slam(force: number): readonly (SoundAsk & { readonly sound: BeastSound })[] {
  const door = { sound: "door.shut", rate: 1 - 0.2 * force, dip: 3 + 6 * force } as const;
  return force === 0 ? [door] : [door, { sound: "door.quake", rate: 1.15 - 0.3 * force, gain: 10 * (force - 1) }];
}

/** The door that wins a boss's fight (client/last-door.ts; 2026-12-23, as asked): a slam of its own, the lowest in the game, and the music ends with it. */
export const BOSS_SLAM: readonly (SoundAsk & { readonly sound: BeastSound })[] = [{ sound: "door.boss", dip: 30 }];

/**
 * What an act's boss goes down with behind that door, by its enemy id (2026-12-24, as asked: "what he is made of goes down
 * with him"): under the slam and never over it, and over before he turns to his camera. `down`: heard from the moment its
 * figure goes down (client/skin/foe-bodies.ts `GOES_DOWN`). SCP-1471 does not go down: it is only there while he films, and
 * his camera is heard as it goes `off` and `on` again (client/last-door.ts `offAir`).
 */
export const BOSS_FALLS: Readonly<Record<string, readonly { readonly sound: BeastSound; readonly as: "down" | "off" | "on" }[]>> = {
  [thingId("grey")]: [{ sound: "fall.photograph", as: "down" }], [`${PREFIX}scp_939`]: [{ sound: "fall.ears", as: "down" }], [`${PREFIX}scp_2006`]: [{ sound: "fall.sheet", as: "down" }],
  [`${PREFIX}a2_director`]: [{ sound: "fall.cameras", as: "down" }], [`${PREFIX}a2_scp_3199`]: [{ sound: "fall.shell", as: "down" }],
  [`${PREFIX}a2_scp_1471`]: [{ sound: "film.off", as: "off" }, { sound: "film.on", as: "on" }],
};

/** The door that shuts the Doorman in for good (client/unlocks.ts `HIS_STILL`; 2026-12-24, as asked: "the loudest and the stillest of all"): a boss's, lower, with the floor and every bar of the cage under it. */
export const HIS_SLAM: readonly (SoundAsk & { readonly sound: BeastSound })[] = [{ sound: "door.boss", rate: 0.88, gain: 2, dip: 30 }, { sound: "door.quake", rate: 0.8, gain: -2, after: 40 }];
/** What goes with him, by the way he fought (2026-12-24, as asked), under that slam: his guests run once it is over (client/beats.tsx), his seven locks spring open, or his furnace falls shut and goes out. */
export const HIS_FALLS: Readonly<Record<GateWay, readonly (SoundAsk & { readonly sound: BeastSound })[]>> = { queue: [], chains: [{ sound: "fall.locks", after: SPRINGS.after }], fire: [{ sound: "fall.fire" }] };

/**
 * What a boss winds up a blow with, by its enemy id, in place of the notches of `thing.winds` (2026-12-24, as asked): the
 * Doorman draws his door open, or rakes his fire with the furnace behind him; O5 has the shutters'
 * switch in her hand.
 */
export const WINDS_SOUND: Readonly<Record<string, SoundAsk & { readonly sound: BeastSound }>> = {
  [`${PREFIX}a2_director`]: { sound: "switch.winds" },
  [`${PREFIX}a3_gate_two`]: { sound: "gate.winds" }, [`${PREFIX}a3_gate_chains`]: { sound: "gate.winds" }, [`${PREFIX}a3_gate_fire`]: { sound: "fire.stoked" },
};

/** The Doorman's furnace (client/furnace.tsx; 2026-12-24, as asked): the roar as its door swings open, and one short rush as a card burns. */
export const FURNACE = { opens: { sound: "fire.opens" }, burns: { sound: "fire.catches" } } as const satisfies Readonly<Record<string, SoundAsk & { readonly sound: BeastSound }>>;

/** How soon after the attack begins its blow lands: `FIRE_LEAD` ms, and with a card to burn first, that much more. */
export const FIRE_LEAD = 220;
const FIRE_FEEDS = 390;
/** When in its patch the fire breaks open on him, ms. */
export const FIRE_LANDS = 270;
/**
 * The Doorman's blow with the furnace behind him (2026-12-24, as asked: "one hears fire"): the latch of his door, for it is he who
 * strikes, and then the fire going over, heard to land on the blow itself. `big`: how big a fire (client/skin/fire-now.ts
 * `bigFire`), the lower and louder; `feeds`: a card burns first.
 */
export function fireThrown(big: number, feeds: boolean): readonly (SoundAsk & { readonly sound: BeastSound })[] {
  const goes = setsOut("fire.throws", big), lands = FIRE_LEAD + (feeds ? FIRE_FEEDS : 0);
  return [{ sound: "door.latch", rate: goes.rate!, gain: goes.gain! - 2 }, { ...goes, after: Math.max(0, Math.round(lands - FIRE_LANDS / goes.rate!)) }];
}

/**
 * A step of SCP-1471, heard from where it stands with `steps` still to go (2026-12-24, as asked: "nearer and drier each
 * time, the last one right behind him"): the room gives each back alike, and the foot itself comes through it louder every
 * time, as the music sinks deeper under each. With the last there is no room left: the foot alone, then its breath.
 */
export function follows(steps: number): readonly (SoundAsk & { readonly sound: BeastSound })[] {
  const dip = 20 - 2 * steps;
  if (steps <= 1) return [{ sound: "follows.step", dip, dipFor: 1100 }, { sound: "follows.behind", after: 260 }];
  return [{ sound: "follows.room", gain: 0.5 * (1 - steps), dip, dipFor: 450 }, { sound: "follows.step", gain: 3 * (1 - steps) }];
}

/**
 * What a boss who walks in is heard by before the floor gives under him, by its enemy id (2026-12-24, as asked: each its own,
 * under half a second): SCP-939's claws, the sheet of SCP-2006, O5's soles, one message on somebody's phone for SCP-1471,
 * SCP-3199's long dry legs and the Doorman's knock. Five of them came in with one and the same sound, SCP-3199 with none.
 */
export const BOSS_FIRST: Readonly<Record<string, SoundAsk & { readonly sound: BeastSound }>> = {
  [`${PREFIX}scp_939`]: { sound: "comes.paws", gain: 1 },
  [`${PREFIX}scp_2006`]: { sound: "comes.rug", gain: -1 },
  [`${PREFIX}a2_director`]: { sound: "comes.person", rate: 0.9, gain: -1 },
  [`${PREFIX}a2_scp_1471`]: { sound: "follows.message", gain: 2 },
  [`${PREFIX}a2_scp_3199`]: { sound: "comes.legs" },
  [`${PREFIX}a3_gate_one`]: { sound: "gate.knocks", gain: -3 },
};
/** The common arrival, so many ms after that. SCP-1471's is the quietest of all: it is only an app on somebody's phone (2026-12-24, as asked). */
export const bossStands = (id: string): SoundAsk & { readonly sound: BeastSound } => ({ sound: "thing.arrive.boss", after: 330, ...(id === `${PREFIX}a2_scp_1471` ? { gain: -6 } : {}) });

/**
 * What a boss sets out for a blow with, by its enemy id, over the lunge every one of them had alone (2026-12-24, as asked:
 * "each body's own sound before the common one"): a lamp's contact for the Grey Man, the flap of SCP-2006's sheet as it
 * leaps, O5's soles, SCP-3199's beak and the latch of the Doorman's door. SCP-939 and SCP-1471 have whole blows of their own.
 */
export const BOSS_LUNGES: Readonly<Record<string, SoundAsk & { readonly sound: BeastSound; readonly rate: number; readonly gain: number }>> = {
  [thingId("grey")]: { sound: "lamps.contact", rate: 1, gain: 0 },
  [`${PREFIX}scp_2006`]: { sound: "comes.rug", rate: 1.45, gain: -1.5 },
  [`${PREFIX}a2_director`]: { sound: "comes.person", rate: 1.8, gain: -3 },
  [`${PREFIX}a2_scp_3199`]: { sound: "lens.knock", rate: 2, gain: 4 },
  ...Object.fromEntries(["one", "two", "chains"].map((form) => [`${PREFIX}a3_gate_${form}`, { sound: "door.latch", rate: 1, gain: -1.5 }] as const)),
};
/** The setting out for a blow, whoever's: the heavier the blow to come (`force`, client/beats.tsx `blowForce`), the lower and louder. */
export const setsOut = (sound: BeastSound, force: number): SoundAsk & { readonly sound: BeastSound } => ({ sound, rate: 1.12 - 0.3 * force, gain: 4 * (force - 1) });
/** A boss's: his own sound at once, and the lunge behind it and under it. Null for one who has none. */
export function bossLunge(id: string, force: number): readonly (SoundAsk & { readonly sound: BeastSound })[] | null {
  const own = BOSS_LUNGES[id], common = setsOut("thing.lunge", force);
  return own === undefined ? null : [{ ...own, rate: own.rate * common.rate!, gain: own.gain + common.gain! }, { ...common, after: 50, gain: common.gain! - 3 }];
}
/**
 * SCP-3199's egg, ms from the start of its act (client/skin/foe-acts.ts): wet on the floor and its shell set down after it,
 * as the squat ends; and then two taps of a beak from inside, and it cracks. It fell as a bag out of the vending machine and
 * opened as a chocolate bar (2026-12-24).
 */
export const EGG: Readonly<Record<"lays" | "hatches", readonly (SoundAsk & { readonly sound: BeastSound })[]>> = {
  lays: [{ sound: "lens.lands", after: 240, rate: 0.8, gain: 6 }, { sound: "lens.knock", after: 300, rate: 0.8 }],
  hatches: [{ sound: "lens.knock", rate: 1.7, gain: 3 }, { sound: "lens.knock", after: 140, rate: 1.9, gain: 5 }, { sound: "dare.snaps", after: 300, rate: 1.7, gain: -1.5 }],
};
/** The Doorman throws a lock of its chains, ms from the start of his act (client/skin/lock-throw.ts `THROW`): it is off the rail, it is thrown, and once it has hit him it falls on the floor. */
export const LOCK_THROWN: readonly (SoundAsk & { readonly sound: BeastSound })[] = [{ sound: "lock.clinks", after: 290, rate: 0.6, gain: 5 }, { sound: "thing.lunge", after: 540, rate: 1.3, gain: -4 }, { sound: "bars.up", after: 1180, rate: 0.75, gain: 1 }];
/** SCP-2317 goes at the cage it hung in: a lunge lower than anybody's, and then the bars (2026-12-24). */
export const BREAKS_IN = { sound: "thing.lunge", rate: 0.6, gain: 2 } as const satisfies SoundAsk & { readonly sound: BeastSound };

/** Its blow (2026-12-24, as asked: the heaviest it has, and silence right after it): the music is gone from the moment its arms come down until it has long been far away again. */
export const FOLLOWS_STRIKES = { sound: "follows.strikes", dip: 40, dipFor: 2400 } as const satisfies SoundAsk & { readonly sound: BeastSound };

/** From this much of a blow (client/beats.tsx `blowForce`) the room under it is heard too: 9 and more. */
const RINGS = 0.4;

/**
 * What a blow that gets through sounds like, his scare or theirs on him, by how much it takes (`force`: client/beats.tsx
 * `blowForce`, by which it is drawn): the larger it is, the lower and louder it falls, and a heavy one has the room under
 * it ring on. Every one was the same take, 3 as 30 (2026-12-23).
 */
export function struck(sound: "hit.beast" | "fright.land", force: number): readonly (SoundAsk & { readonly sound: BeastSound })[] {
  const own = { sound, rate: 1.15 - 0.35 * force, gain: 4 * (force - 1) } as const;
  return force < RINGS ? [own] : [own, { sound: "blow.deep", rate: 1.2 - 0.35 * force, gain: 12 * (force - 1) }];
}

/**
 * What a card is heard as as it lands, where it is no plain scare (2026-12-24, as asked: "each card is heard for what it is
 * and could be named with closed eyes"). Tug of War's rope is hauled taut, creaks and gives a little; Switcheroo's two
 * change places with one pop; Group Photo's old camera goes off; and You Won a House! rings at its door and hands over the keys.
 */
export const CARD_SOUND: Readonly<Record<string, SoundAsk & { readonly sound: BeastSound }>> = {
  [kindId("tug_of_war")]: { sound: "rope.creaks" },
  [kindId("switcheroo")]: { sound: "swap.pop" },
  [kindId("group_photo")]: { sound: "photo.flash" },
  [kindId("house")]: { sound: "house.won" },
};
/** And the horn of his scare, where the card has another: Got Your Nose! squeezes the thing's own, and only then does it take Fright (ms). */
export const CARD_HORN: Readonly<Record<string, { readonly horn: SoundAsk & { readonly sound: BeastSound }; readonly then: number }>> = {
  [kindId("got_your_nose")]: { horn: { sound: "nose.honk" }, then: 90 },
};

/**
 * What a thing is heard as when it comes for him, by its kind of body (client/skin/foe-bodies.ts): with his eyes shut he
 * knows who it is (asked for so, 2026-12-23: "claws scratch, soles squeak"). One that only
 * stands on two feet growls (`thing.lunge`).
 */
export const COMES_SOUND: Readonly<Record<string, BeastSound>> = {
  paws: "comes.paws", flock: "comes.flock", stone: "comes.stone", trained: "comes.person",
};

/** What one the Doorman lets in is heard as when it is there, by its enemy id, whatever its body is moved as (2026-12-26): a man's soles, and the fire catching as a piece of it climbs out. */
export const OWN_ENTERS: Readonly<Record<string, BeastSound>> = { [`${PREFIX}a3_celebrant`]: "enters.person", [`${PREFIX}a3_scp_457`]: "fire.catches" };

/** The dare's own events (mechanics/dare `DareEvent`): a lost dare is the trombone, whether its forfeit is now or owed. */
const DARE_SOUND: ModuleSounds<DareEvent, BeastSound> = {
  taken: "dare.drumroll",
  won: "dare.won",
  // The bars a won dare keeps for the next fight.
  ahead: "bars.up",
  lost: "dare.lost",
  owed: "dare.lost",
  // Its sign snaps; the bonk is heard as the loss lands on him (client/beats.tsx).
  forfeit: "dare.snaps",
  mat: "dare.mat",
};

/** The pack's bosses, by enemy id. The client adds what it draws beyond the pack (its fixture's later bosses). */
export const PACK_BOSSES: ReadonlySet<string> = new Set(Object.values(game.content.enemies).filter((e) => e.role === "boss").map((e) => e.id as string));

/**
 * What comes in the last fight by a move of its own, by its id: into SCP-3125's room (client/skin/room-acts.ts; their going
 * is a beat's, client/beats.tsx), the Doorman's second form out of its cell, the door of the room, which opens, and the way
 * through it, which he goes before what is in there is seen.
 */
const ROOM_SOUND: Readonly<Record<string, BeastSound>> = { beast_a3_spider: "limb.comes", beast_a3_terminal: "ruth.comes", ...Object.fromEntries(Object.values(RISEN).map((x) => [x, "gate.unlocks" as const])), beast_a3_scp_3125: "room.takes" };

/** A status put on: Cornered, Starstruck and the Counting Man's count each have their own; any other is a stamp. */
export function statusSound(status: string): BeastSound {
  if (status === CORNERED) return "status.cornered";
  if (status === STARSTRUCK) return "status.star";
  if (status === COUNTED) return "status.counted";
  return "status.other";
}

const own = (table: Readonly<Record<string, BeastSound | null>>, ev: string): BeastSound | null => (Object.hasOwn(table, ev) ? (table[ev] ?? null) : null);

/** The Grey Man and his fight. */
const HIM = thingId("grey"), HIS_CASE = `${PREFIX}boss`;
/** Of SCP-3199 only its eggs come in during a fight, and each is heard as it is laid (client/beats.tsx, which has its own coming in too). */
const LAID = `${PREFIX}a2_scp_3199`;

/**
 * The sound an engine event plays, or null for none. `bosses`: the enemy ids whose arrival is a boss's. Never throws: an
 * event this table does not know (a module's event added after it) plays nothing.
 */
export function soundOf(e: GameEvent, bosses: ReadonlySet<string> = PACK_BOSSES): BeastSound | null {
  const cue = CUES[e.e];
  if (cue === undefined || cue === "silent") return null;
  if (cue !== "picked") return cue[0] ?? null;
  switch (e.e) {
    case "cardMoved":
      if (e.to === "hand" && e.from !== "hand") return "card.draw";
      if (e.from === "hand" && e.to === "resolving") return "card.play";
      if (e.to === "exhausted") return "card.spent";
      if (e.from === "hand" && e.to === "discard") return "card.discard";
      return null;
    case "hit": {
      if (e.target.unit !== "player") return "fright.land";
      const through = e.amount - (e.taken ?? 0) - e.absorbed;
      return e.amount > 0 && through <= 0 ? "hit.blocked" : "hit.beast";
    }
    case "hp":
      // A thing's Fright (LN36) is heard by its beat (client/beats.tsx `frightBeats`), which knows whose blow it is and how
      // large: once for a scare, not again for the noise after it. His own losses are heard
      // through what took them (a hit, a held door, a forfeit); a thing's nerve given back through the burst or the calm.
      if (e.unit.unit === "enemy") return null;
      return e.cause === "heal" && e.delta > 0 ? "heal" : null;
    case "block":
      return e.unit.unit === "player" && e.delta > 0 ? "block.up" : null;
    case "status":
      return e.delta > 0 ? statusSound(e.status) : null;
    case "mech":
      if (e.by === CAGE) {
        const sign = signIn(e);
        return sign === null ? own(CAGE_SOUND, e.ev) : SIGN_SOUND[sign.kind];
      }
      if (e.by === DARE) return own(DARE_SOUND, e.ev);
      return null;
    case "arrived":
      if (e.def === HIM || e.def === LAID) return null;
      // Anybody else is heard by its beat (client/beats.tsx `entersBeats`), which knows its kind and how many came before it.
      return own(ROOM_SOUND, e.def as string) ?? (bosses.has(e.def) ? "thing.arrive.boss" : fromTheDoor(e.from) ? "door.opens" : null);
    case "defeated":
      // A caged thing rings the bell: one more subscribed (style packet 2's bell).
      return e.caged === true ? "cell.head" : null;
    // The Grey Man's begins in the dark: it, and his coming in, are heard as the lamps are (client/beats.tsx `roomComes`).
    case "encounterStarted":
      return (e.case as string) === HIS_CASE ? null : "fight.start";
    case "runEnded":
      return e.result === "won" ? "run.won" : "run.lost";
    case "gold":
      // By its beat (client/beats.tsx `PAYS`): behind the till, where a fight paid it, and as the machine takes his coin.
      return null;
    default:
      return null;
  }
}

/**
 * The sound of a beat, for the cues no event voices (the shell plays a beat's sound only where the cue's event names
 * none): his leap as a play's scare starts (his horn is on its contact, client/beats.tsx), and a thing's lunge as its move starts. `hero` is the
 * client's figure for him (client/shape.tsx `HERO`).
 */
export function beatSoundOf(hero: string): (b: Beat) => BeastSound | null {
  return (b) => (b.beat === "attack" ? (b.who === hero ? "beast.leaps" : "thing.lunge") : null);
}

/**
 * The player's own hand on a page (packages/shell/src/game.ts `GameAudio.touch`; 2026-12-23): a card under the pointer
 * ("a soft tick", as asked: client/audio.ts `POINTED`), and anything else that takes a press or a thing in the room, softer
 * still (as asked: "a soft tick; the foe looks at the pointer"); a card up off the table and back in its place, a control
 * pressed, and one that takes no press now. What a press then does has its own cues.
 */
export function touchSound(what: Touch, kind: Touched["kind"], id = ""): BeastSound | null {
  if (what === "refused") return NO_SOUND[refusedBy(kind, id)];
  if (what === "over") return kind === "card" ? "card.over" : "ui.over";
  // SKIP over a won fight's picture is a video's: the tape is wound past it (2026-12-23).
  if (kind === "control") return what === "press" ? (/^(skipCard|leaveRelic)$/.test(id) ? "tape.skips" : "ui.press") : null;
  return what === "lift" ? "card.lift" : what === "press" ? "ui.press" : "card.back";
}

/** The machine gives his coin back, and he shuts his mouth: one No for each, and no other (2026-12-23, as asked). */
export const NO_SOUND: Readonly<Record<Refuses, BeastSound>> = { machine: "vend.back", him: "him.no" };

/** What is heard as one page becomes the next, by what the camera does (client/turns.ts; 2026-12-23). */
export const TURN_SOUND: Readonly<Record<Exclude<Move, "leaf">, SoundAsk & { readonly sound: BeastSound }>> = {
  swing: { sound: "turn.swing" },
  back: { sound: "turn.swing", rate: 0.92 },
  shutter: { sound: "turn.shutter" },
  lights: { sound: "turn.lights" },
  // The video is paused (as asked, 2026-12-23: "the hall's hum is cut off as a paused video is"; client/audio.ts `hush`).
  freezes: { sound: "turn.stops" },
  opens: { sound: "turn.opens" },
  falls: { sound: "turn.falls" },
  shuts: { sound: "turn.shuts" },
};

// ---- the beds ------------------------------------------------------------------------------------------------------

/** The act whose boss is the last fight, at the front gate (story 3, LN196): three floors, going up. */
export const LAST_ACT = 3;

const ACT_BED: Readonly<Record<number, BedId>> = { 1: "deep-cells", 2: "offices", 3: "yard" };

/**
 * The bed a page plays: his cell's on the title, a new run and a rest; the ending's on the ending; the bosses' in a
 * boss's fight, and the gate's in the last; every other page of a run its floor's.
 */
export function bedFor(page: PageKind, at: BedAt): BedId {
  if (page === "title" || page === "newRun" || page === "rest") return "cell";
  if (page === "ending") return "ending";
  if (page === "fight" && at.boss) return at.act === LAST_ACT ? "gate" : "boss";
  return (at.act === null ? undefined : ACT_BED[at.act]) ?? "cell";
}
