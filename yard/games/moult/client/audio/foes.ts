// Which beast is heard as what: what it is when it is struck, how its blows come, what its moves sound like, and how it
// goes down. A beast nobody has written here is a small dry one.

import type { SoundName } from "./table.ts";

type On = "on.dome" | "on.thin" | "on.flesh" | "on.plates" | "on.chalk" | "on.held" | "on.slack" | "on.tight" | "on.cloth" | "on.jelly" | "on.brass";
/** What each is made of: what comes off it when it is struck, and what is heard as it draws back to strike (around.ts). */
export const STUFF = {
  "on.dome": { off: "chitin", sets: "sets.legs" }, "on.thin": { off: "chitin", sets: "sets.legs" }, "on.plates": { off: "slate", sets: "sets.plates" }, "on.held": { off: "slate", sets: "sets.plates" }, "on.chalk": { off: "chalk", sets: "sets.plates" },
  "on.flesh": { off: "wet", sets: "sets.soft" }, "on.jelly": { off: "wet", sets: "sets.soft" }, "on.slack": { off: "wet", sets: "sets.legs" }, "on.tight": { off: "wet", sets: "sets.soft" }, "on.cloth": { off: "cloth", sets: "sets.cloth" }, "on.brass": { off: "brass", sets: "sets.plates" },
} as const satisfies Readonly<Record<On, { readonly off: string; readonly sets: SoundName }>>;
/** How one goes down, and how far into the sound it meets the ground, ms: cues.ts lays that on the stage's own landing. */
export const FALLS = {
  "falls.small": 110, "falls.big": 170, "falls.boss": 980,
  "down.man": 360, "down.sits": 120, "down.wet": 20, "down.thin": 270, "down.light": 90, "down.floor": 120,
  "chinch.bursts": 20, "claw.falls": 20, "watch.falls": 580, "nine.falls": 720, "robber.falls": 1020, "cook.falls": 480,
  "door.falls": 280, "gun.falls": 360, "barber.falls": 920, "tongue.falls": 580, "dowager.falls": 440, "levers.falls": 900,
} as const satisfies Partial<Record<SoundName, number>>;
export type Fall = keyof typeof FALLS;
/** The great ones: nothing else is played while they are. */
export const GREAT: ReadonlySet<Fall> = new Set<Fall>(["falls.boss", "nine.falls", "robber.falls", "cook.falls", "tongue.falls", "dowager.falls", "levers.falls"]);

export type Foe = {
  /** What a blow finds; and while it shows such a move. */
  readonly on: On;
  readonly onAs?: Readonly<Record<string, On>>;
  /** Over 1 is smaller and higher. */
  readonly size: number;
  readonly voice: SoundName;
  /** What is heard as it comes in, where that is not its voice. */
  readonly comes?: SoundName;
  /** Its blow, and those of its moves that land otherwise. */
  readonly hit: SoundName;
  readonly hits: Readonly<Record<string, SoundName | readonly [but: SoundName, last: SoundName]>>;
  /** What is heard as it begins a move. */
  readonly moves?: Readonly<Record<string, SoundName>>;
  /** What is heard as its own rule does something (mechanics/beasts.ts, by the event's name). */
  readonly says?: Readonly<Record<string, SoundName>>;
  readonly falls: Fall;
  /** What is heard where it goes down and is up again as something else, all in one; and as it walks out. */
  readonly rises?: SoundName;
  readonly goes?: SoundName;
  /** A man with nothing on: what strikes him makes hardly a sound, and nothing is played over it. */
  readonly bare?: true;
  /** One man through many shells: his own events say what he does as one breaks and the next comes, and nothing else does. */
  readonly oneMan?: true;
};

const small = { on: "on.thin", size: 1, voice: "pismire.voice", hit: "bite", hits: {}, falls: "falls.small" } as const satisfies Foe;
const sexton: Foe = { on: "on.dome", size: 1.12, voice: "sexton.voice", hit: "bite", hits: {}, moves: { digs: "digs", buries: "digs" }, says: { grubs: "grub" }, falls: "falls.small" };

const queue = { voice: "queue.voice", hits: {}, moves: { steps: "queue.voice" }, says: { movesUp: "squire.dresses" }, falls: "down.floor" } as const satisfies Omit<Foe, "on" | "size" | "hit">;

const lord = { on: "on.jelly", size: 0.9, voice: "louse.voice", hit: "louse.hooks", hits: {}, falls: "down.wet" } as const satisfies Foe;
const dowager = { on: "on.plates", voice: "dowager.voice", hit: "dowager.stick", hits: { skirts: "dowager.skirts" }, moves: { draws_up: "dowager.voice" }, says: { eatsShell: "cast.eaten" }, rises: "dowager.climbs", falls: "dowager.falls" } as const satisfies Omit<Foe, "size">;
const lever = { on: "on.cloth", size: 0.95, voice: "levers.voice", hit: "levers.legs", hits: { pulls: "levers.kneels" }, falls: "down.floor" } as const satisfies Foe;
/** He falls out of the last and runs for the next. */
const LOY = { on: "on.plates", says: { shellBroken: "loy.runs", pullsOn: "loy.gets_in", sheds: "moult.quick" }, falls: "down.floor", oneMan: true } as const satisfies Partial<Foe>;
/** The shell he fell out of comes down, whatever he is in by then. */
const LOY_FALLS = { hits: { tumbles: ["shell.part", "shell.down"], tumbles_king: ["king.shell_part", "king.shell_down"] }, moves: { tumbles: "shell.leans", tumbles_king: "king.shell_leans" } } as const;

const FOES: Readonly<Record<string, Foe>> = {
  // ---- Hanger Wood ----
  watchman: { on: "on.dome", size: 1, voice: "dor.voice", hit: "shove", hits: { charge: "charge" }, moves: { wings: "dor.opens", charge: "dor.comes" }, says: { lies: "dor.lies", topples: "dor.lies" }, falls: "falls.big" },
  trapjaw: { on: "on.thin", size: 0.94, voice: "jaw.cock", hit: "jaw.shut", hits: { stings: "stab" }, falls: "falls.small" },
  corpse_carrier: { on: "on.thin", size: 1.1, voice: "husks", hit: "stab", hits: {}, moves: { sticks: "husks" }, says: { bodyOff: "husk.off" }, falls: "falls.small" },
  bombardier: { on: "on.dome", size: 1.2, voice: "belly", hit: "spray", hits: { lunge: "shove" }, moves: { refills: "belly" }, falls: "falls.small" },
  sexton,
  sexton_hen: { ...sexton, size: 1.2 },
  grub: { on: "on.jelly", size: 1.35, voice: "grub", hit: "bite", hits: {}, falls: "falls.small" },
  ked: { ...small, size: 1.3, voice: "ked.voice", hits: { drinks: "ked.drinks" }, moves: { drinks: "ked.drinks" }, says: { staysOn: "ked.drinks" } },
  pismire: { ...small, size: 1.18 },
  snail_hunter: { on: "on.dome", size: 1.15, voice: "squeak", hit: "bite", hits: { reaches: "reaches" }, moves: { squeaks: "squeak" }, falls: "falls.small" },
  squire: { on: "on.flesh", size: 1, voice: "squire.voice", hit: "pole", hits: {}, says: { dresses: "squire.dresses" }, falls: "falls.small" },
  antlion: { on: "on.flesh", size: 0.86, voice: "sand.runs", hit: "sand.flung", hits: { jaws: "antlion.jaws" }, says: { climbs: "sand.runs" }, falls: "falls.big" },
  slater: { on: "on.plates", size: 0.9, voice: "slater.voice", hit: "slater.leans", hits: {}, moves: { grows: "slater.grows" }, says: { halfCast: "moult.quick" }, falls: "falls.big" },
  annis: { on: "on.plates", size: 1, voice: "annis.voice", hit: "blow.crusher", hits: { wedge: "wedge", mallet: "mallet", pulls: "prised", cutter: "blow.nip", cutter2: "blow.nip", kicks: "blow.body" }, moves: { mallet: "annis.voice", waits: "annis.voice" }, falls: "falls.big" },
  stag: { on: "on.dome", size: 0.72, voice: "stag.voice", hit: "charge", hits: { throws: "stag.throws", tosses: "cast.breaks", lands: "she.falls" }, moves: { under: "stag.under" }, falls: "falls.boss" },
  wallfish: { on: "on.chalk", size: 0.8, voice: "snail.voice", hit: "slater.leans", hits: { rasps: "snail.rasps", dart: "snail.dart", rolls: "slater.leans" }, moves: { draws: "snail.draws" }, says: { shuts: "snail.shuts", opens: "snail.draws" }, falls: "falls.boss" },
  forty_legs: { on: "on.plates", size: 0.9, voice: "legs.voice", hit: "legs.taps", hits: {}, moves: { sheds: "moult.quick" }, says: { legsOff: "limb.pinch" }, falls: "falls.boss" },
  hornet: { on: "on.dome", size: 0.95, voice: "hornet.voice", hit: "bite", hits: { sting: "hornet.stings" }, moves: { circles: "hornet.circles", carries: "hornet.circles" }, says: { takesLimb: "limb.pinch" }, falls: "falls.boss" },
  dor: { on: "on.dome", size: 0.78, voice: "dor.voice", hit: "charge", hits: { over: "slater.leans" }, moves: { rolls: "slater.leans" }, says: { ballOnIt: "slater.leans" }, falls: "falls.boss" },

  // ---- Hasp ----
  victuallers_man: { on: "on.cloth", size: 1, voice: "man.voice", comes: "man.walks", hit: "man.cuts", hits: { opens: "mallet" }, moves: { sharpens: "man.sharpens" }, says: { stops: "man.voice" }, falls: "down.man" },
  sabre_wasp: { on: "on.thin", size: 0.9, voice: "wasp.voice", hit: "stab", hits: { buffets: "wasp.buffets", drill: "wasp.drills" }, moves: { feels: "wasp.feels" }, says: { lays: "grub" }, falls: "down.thin" },
  chinch: { on: "on.slack", onAs: { full: "on.tight" }, size: 1.05, voice: "chinch.voice", hit: "chinch.bites", hits: {}, says: { drinks: "chinch.drinks" }, falls: "chinch.bursts" },
  dubber: { on: "on.cloth", size: 1.1, voice: "dubber.voice", hit: "bodkin", hits: {}, moves: { undoes: "dubber.voice" }, says: { undoes: "strap.goes" }, falls: "down.man" },
  spitter: { on: "on.dome", size: 1.15, voice: "spitter.voice", hit: "bite", hits: { spit: "spitter.spits" }, moves: { walks_up: "spitter.voice" }, says: { glues: "glued" }, falls: "down.light" },
  long_legs: { on: "on.thin", size: 1.25, voice: "legs.voice", hit: "legs.taps", hits: { hook: "legs.hooks" }, moves: { line: "legs.line" }, says: { whirls: "legs.whirls" }, falls: "down.thin" },
  blackbeetle: { on: "on.dome", size: 1.1, voice: "beetle.voice", hit: "bite", hits: { kicks: "shove", blunders: "shove" }, moves: { feelers: "beetle.feelers", kicks: "beetle.voice", blunders: "beetle.voice" }, rises: "beetle.head", goes: "beetle.voice", falls: "down.light" },
  chucker_out: { on: "on.plates", size: 0.9, voice: "claw.voice", hit: "claw.boots", hits: { claw: "claw.shut", lunge: "blow.nip" }, moves: { waves: "claw.voice" }, says: { sham: "claw.sham", real: "claw.real" }, falls: "claw.falls" },
  earwig: { on: "on.dome", size: 0.92, voice: "earwig.cleans", hit: "pincers", hits: {}, moves: { cleans: "earwig.cleans" }, says: { roused: "earwig.roused", hatch: "eggs.hatch" }, falls: "down.floor" },
  earwig_young: { ...small, size: 1.4, voice: "young.voice", falls: "down.light" },
  thumb_splitter: { on: "on.plates", size: 0.95, voice: "splitter.voice", hit: "splitter.fist", hits: {}, moves: { folds: "splitter.folds" }, falls: "down.floor" },
  queue_1: { on: "on.plates", size: 0.86, ...queue, hit: "queue.mace" }, queue_2: { on: "on.plates", size: 0.96, ...queue, hit: "queue.blade" }, queue_3: { on: "on.plates", size: 1.08, ...queue, hit: "pole" }, queue_4: { on: "on.flesh", size: 1.1, ...queue, hit: "queue.fists", falls: "down.man" },
  death_watch: { on: "on.dome", size: 0.9, voice: "watch.knocks", hit: "watch.butts", hits: { plaster: "watch.plaster" }, moves: { listens: "watch.listens" }, says: { ceiling: "ceiling" }, falls: "watch.falls" },
  number_nine: { on: "on.dome", size: 0.78, voice: "nine.voice", hit: "nine.comes", hits: { drags: "nine.drags", fangs: "nine.fangs" }, moves: { shut: "nine.shuts", lunge: "nine.opens" }, falls: "nine.falls" },
  robber: { on: "on.plates", size: 0.72, voice: "robber.voice", hit: "robber.pinches", hits: { drops: "robber.lands" }, moves: { climbs: "robber.climbs" }, says: { robbed: "robber.takes", drops: "robber.drops" }, falls: "robber.falls" },
  porter: { on: "on.plates", size: 0.85, voice: "slater.voice", hit: "blow.nip", hits: { sets: "mallet", backs: "slater.leans" }, says: { loosens: "strap.goes" }, falls: "falls.boss" },
  upholsterer: { on: "on.dome", size: 1.05, voice: "wasp.voice", hit: "man.cuts", hits: { folds: "wasp.buffets", tacks: "stab", lunge: "stab" }, says: { misfit: "limb.pinch", names: "wasp.feels" }, falls: "falls.boss" },
  victualler: { on: "on.cloth", size: 0.8, voice: "cook.voice", hit: "cook.ladle", hits: { cleaver: "cook.cleaver", skewers: "cook.skewers", eats: "cook.eats", lunge: "cook.skewers" }, moves: { eats: "cook.opens" }, says: { rakes: "cook.rakes", cools: "cook.cools" }, falls: "cook.falls" },

  // ---- the King ----
  vinegaroon: { on: "on.dome", size: 0.9, voice: "vinegaroon.voice", hit: "vinegaroon.claws", hits: { sprays: "vinegaroon.burns" }, moves: { lifts: "vinegaroon.voice", sprays: "vinegaroon.sprays" }, says: { squirts: "vinegaroon.squirts" }, falls: "down.floor" },
  seam_louse: { on: "on.jelly", size: 1.1, voice: "louse.voice", hit: "louse.hooks", hits: {}, says: { drinksDeep: "louse.drinks" }, falls: "down.wet" },
  courser: { on: "on.thin", size: 1, voice: "courser.voice", hit: "courser.bites", hits: {}, moves: { looks: "courser.voice", runs: "courser.voice", runs_on: "courser.voice" }, says: { seen: "courser.seen" }, falls: "down.light" },
  doorhead: { on: "on.held", size: 0.9, voice: "door.voice", hit: "door.butts", hits: {}, moves: { shut: "door.shuts" }, falls: "door.falls" },
  master_gunner: { on: "on.brass", size: 0.95, voice: "gun.loads", hit: "gun.fires", hits: {}, moves: { loads: "gun.loads" }, falls: "gun.falls" },
  barber_surgeon: { on: "on.thin", size: 1.1, voice: "barber.voice", hit: "barber.razor", hits: {}, says: { trims: "barber.trims", sews: "barber.sews", seam: "barber.seam" }, falls: "barber.falls" },
  taster: { on: "on.cloth", size: 1, voice: "taster.voice", hit: "taster.fork", hits: {}, moves: { wipes: "taster.voice", whets: "taster.voice" }, says: { tasted: "taster.ate" }, falls: "down.sits" },
  headsman: { on: "on.thin", size: 0.95, voice: "headsman.voice", hit: "headsman.strikes", hits: { holds: "headsman.holds" }, moves: { sways: "headsman.voice", spares: "headsman.voice" }, says: { cutsOther: "headsman.takes" }, falls: "down.floor" },
  petitioner: { on: "on.jelly", size: 1, voice: "petitioner.voice", hit: "louse.drinks", hits: {}, says: { fastens: "petitioner.fastens", waves: "petitioner.voice" }, falls: "down.wet" },
  sir_aubrey: { on: "on.brass", size: 0.92, voice: "aubrey.voice", hit: "sword", hits: {}, says: { fans: "aubrey.fans", sits: "aubrey.voice" }, falls: "down.floor" },
  sac: { on: "on.jelly", size: 0.85, voice: "sac.voice", hit: "louse.drinks", hits: {}, says: { takesRoot: "petitioner.fastens", bursts: "chinch.bursts" }, falls: "down.wet" },
  bet_hannaway: { on: "on.cloth", size: 0.95, voice: "boxer.voice", hit: "boxer.dabs", hits: { slaps: "boxer.slaps" }, moves: { covers: "boxer.voice" }, says: { tears: "boxer.tears", bare: "boxer.voice" }, falls: "down.sits" },
  stinger: { on: "on.jelly", size: 1.25, voice: "sac.voice", hit: "boxer.dabs", hits: {}, falls: "down.wet" },
  lord_left: { ...lord, says: { pours: "sours" } }, lord_right: { ...lord, size: 0.98 }, lord_nape: { ...lord, size: 0.84, says: { mends: "louse.drinks" } },
  kings_leg: { on: "on.held", size: 0.7, voice: "king.bends", hit: "king.scratches", hits: {}, moves: { comes: "king.bends" }, says: { scrapes: "king.scratches" }, goes: "king.bends", falls: "down.floor" },
  kings_tongue: { on: "on.flesh", size: 0.7, voice: "tongue.orders", hit: "tongue.licks", hits: { feet: "levers.legs", feet_g: ["levers.legs", "guards.strike"], licks_g: ["tongue.licks", "guards.strike"], laps_g: ["tongue.licks", "guards.strike"], swells_g: "guards.strike", lunge_g: ["tongue.licks", "guards.strike"] }, moves: { swells: "tongue.swells", swells_g: "tongue.swells" }, falls: "tongue.falls" },
  dowager_1: { ...dowager, size: 1 }, dowager_2: { ...dowager, size: 0.84 }, dowager_3: { ...dowager, size: 0.7 },
  dowager_empty_1: { on: "on.held", size: 0.95, voice: "cast.stands", hit: "shove", hits: {}, falls: "down.floor" }, dowager_empty_2: { on: "on.held", size: 0.8, voice: "cast.stands", hit: "shove", hits: {}, falls: "down.floor" },
  king_at_nineteen: { on: "on.held", size: 0.75, voice: "levers.voice", hit: "levers.claw", hits: {}, goes: "levers.falls", falls: "levers.falls" },
  lord_claw: { ...lever, hit: "levers.claw", moves: { lifts: "levers.voice", kneels: "levers.kneels" } }, lord_legs: { ...lever, hit: "levers.legs" }, lord_head: { ...lever, hit: "levers.bites", says: { visor: "door.shuts" } },

  // ---- Perkin Loy, in what he has to hand ----
  loy_king: { ...LOY, size: 0.62, voice: "loy.hauls", hit: "levers.legs", hits: { arm: "loy.arm" }, moves: { lifts: "loy.hauls", ropes: "loy.hauls" } },
  loy_her: { ...LOY, size: 0.95, voice: "loy.gets_in", hit: "blow.cut", hits: { ...LOY_FALLS.hits, crusher: "blow.crusher" }, moves: LOY_FALLS.moves },
  loy_you: { ...LOY, size: 0.95, voice: "loy.gets_in", hit: "blow.cut", hits: {} },
  loy_squire: { ...LOY, on: "on.cloth", size: 1, voice: "loy.gets_in", hit: "pole", hits: {} },
  loy_dressed: { ...LOY, size: 0.95, voice: "loy.gets_in", hit: "blow.cut", hits: { all: "blow.crusher" } },
  loy_cast: { ...LOY, on: "on.held", size: 1, voice: "loy.gets_in", hit: "pole", hits: {} },
  loy_open: {
    ...LOY, falls: "down.man", on: "on.flesh", size: 1.1, voice: "loy.runs", hit: "blow.body",
    hits: { ...LOY_FALLS.hits, takes_cast: "pole" }, moves: { ...LOY_FALLS.moves, runs: "loy.runs" },
  },
  loy: { ...LOY, says: { ...LOY.says, left: "loy.leaves" }, on: "on.flesh", size: 1, voice: "loy.sits", hit: "loy.hit", hits: {}, moves: { sits: "loy.sits" }, bare: true },
};

/** In the shell of a boss she broke he sounds as it did, and goes as he does. */
const worn = (id: string): Foe | undefined => { const boss = id.startsWith("loy_") ? FOES[id.slice(4)] : undefined; return boss === undefined ? undefined : { ...boss, says: { ...boss.says, ...LOY.says }, falls: LOY.falls, oneMan: true }; };
export const foeOf = (id: string | null): Foe => (id === null ? small : (FOES[id] ?? worn(id) ?? small));
/** The beasts that have a line of their own here. */
export const KNOWN: ReadonlySet<string> = new Set(Object.keys(FOES));
