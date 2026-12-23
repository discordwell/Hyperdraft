// Which beast is heard as what: what it is when it is struck, how its blows come, what its moves sound like, and how it
// goes down. A beast nobody has written here is a small dry one.

import type { SoundName } from "./table.ts";

export type Foe = {
  /** What a blow finds. */
  readonly on: "on.dome" | "on.thin" | "on.flesh" | "on.plates" | "on.chalk" | "on.held";
  /** Over 1 is smaller and higher. */
  readonly size: number;
  readonly voice: SoundName;
  /** Its blow, and those of its moves that land otherwise. */
  readonly hit: SoundName;
  readonly hits: Readonly<Record<string, SoundName>>;
  /** What is heard as it begins a move. */
  readonly moves?: Readonly<Record<string, SoundName>>;
  /** What is heard as its own rule does something (mechanics/beasts.ts, by the event's name). */
  readonly says?: Readonly<Record<string, SoundName>>;
  readonly falls: "falls.small" | "falls.big" | "falls.boss";
  /** A man with nothing on: what strikes him makes hardly a sound, and nothing is played over it. */
  readonly bare?: true;
  /** One man through many shells: his own events say what he does as one breaks and the next comes, and nothing else does. */
  readonly oneMan?: true;
};

const small = { on: "on.thin", size: 1, voice: "pismire.voice", hit: "bite", hits: {}, falls: "falls.small" } as const satisfies Foe;
const sexton: Foe = { on: "on.dome", size: 1.12, voice: "sexton.voice", hit: "bite", hits: {}, moves: { digs: "digs", buries: "digs" }, says: { grubs: "grub" }, falls: "falls.small" };

const queue = { voice: "queue.voice", hit: "pole", hits: {}, moves: { steps: "queue.voice" }, says: { movesUp: "squire.dresses" }, falls: "falls.small" } as const satisfies Omit<Foe, "on" | "size">;

const lord = { on: "on.flesh", size: 0.9, voice: "louse.voice", hit: "bite", hits: {}, falls: "falls.big" } as const satisfies Foe;
const dowager = { on: "on.plates", voice: "dowager.voice", hit: "dowager.stick", hits: { skirts: "dowager.skirts" }, moves: { draws_up: "dowager.voice" }, says: { climbsOut: "dowager.climbs" }, falls: "falls.big" } as const satisfies Omit<Foe, "size">;
const lever = { on: "on.flesh", size: 0.95, voice: "levers.voice", hit: "levers.legs", hits: { pulls: "levers.kneels" }, falls: "falls.small" } as const satisfies Foe;
/** He falls out of the last and runs for the next. */
const LOY = { on: "on.plates", says: { shellBroken: "loy.runs", pullsOn: "loy.gets_in", sheds: "moult.quick" }, falls: "falls.big", oneMan: true } as const satisfies Partial<Foe>;

const FOES: Readonly<Record<string, Foe>> = {
  // ---- Hanger Wood ----
  watchman: { on: "on.dome", size: 1, voice: "dor.voice", hit: "shove", hits: { charge: "charge" }, moves: { wings: "dor.opens", charge: "dor.comes" }, says: { lies: "dor.lies", topples: "dor.lies" }, falls: "falls.big" },
  trapjaw: { on: "on.thin", size: 0.94, voice: "jaw.cock", hit: "jaw.shut", hits: { stings: "stab" }, says: { springs: "jaw.shut" }, falls: "falls.small" },
  corpse_carrier: { on: "on.thin", size: 1.1, voice: "husks", hit: "stab", hits: {}, moves: { sticks: "husks" }, says: { bodyOff: "husk.off" }, falls: "falls.small" },
  bombardier: { on: "on.dome", size: 1.2, voice: "belly", hit: "spray", hits: { lunge: "shove" }, moves: { refills: "belly" }, falls: "falls.small" },
  sexton,
  sexton_hen: { ...sexton, size: 1.2 },
  grub: { on: "on.flesh", size: 1.35, voice: "grub", hit: "bite", hits: {}, falls: "falls.small" },
  ked: { ...small, size: 1.3, voice: "ked.voice", hits: { drinks: "ked.drinks" }, moves: { drinks: "ked.drinks" }, says: { staysOn: "ked.drinks" } },
  pismire: { ...small, size: 1.18 },
  snail_hunter: { on: "on.dome", size: 1.15, voice: "squeak", hit: "bite", hits: { reaches: "reaches" }, moves: { squeaks: "squeak" }, falls: "falls.small" },
  squire: { on: "on.flesh", size: 1, voice: "squire.voice", hit: "pole", hits: {}, says: { dresses: "squire.dresses" }, falls: "falls.small" },
  antlion: { on: "on.flesh", size: 0.86, voice: "sand.runs", hit: "sand.flung", hits: { jaws: "antlion.jaws" }, says: { climbs: "sand.runs" }, falls: "falls.big" },
  slater: { on: "on.plates", size: 0.9, voice: "slater.voice", hit: "slater.leans", hits: {}, moves: { grows: "slater.grows" }, says: { halfCast: "moult.quick" }, falls: "falls.big" },
  annis: { on: "on.plates", size: 1, voice: "annis.voice", hit: "blow.crusher", hits: { wedge: "wedge", mallet: "mallet", pulls: "prised", cutter: "blow.nip", cutter2: "blow.nip", kicks: "blow.body" }, moves: { mallet: "annis.voice", waits: "annis.voice" }, falls: "falls.big" },
  stag: { on: "on.dome", size: 0.72, voice: "stag.voice", hit: "charge", hits: { throws: "stag.throws", lands: "she.falls" }, moves: { under: "stag.under" }, falls: "falls.boss" },
  wallfish: { on: "on.chalk", size: 0.8, voice: "snail.voice", hit: "slater.leans", hits: { rasps: "snail.rasps", dart: "snail.dart", rolls: "slater.leans" }, moves: { draws: "snail.draws" }, says: { shuts: "snail.shuts", opens: "snail.draws" }, falls: "falls.boss" },
  hornet: { on: "on.dome", size: 0.95, voice: "hornet.voice", hit: "bite", hits: { sting: "hornet.stings" }, moves: { circles: "hornet.circles", carries: "hornet.circles" }, says: { takesLimb: "limb.pinch" }, falls: "falls.boss" },

  // ---- Hasp ----
  victuallers_man: { on: "on.flesh", size: 1, voice: "man.voice", hit: "stab", hits: { opens: "mallet" }, moves: { sharpens: "man.sharpens" }, falls: "falls.small" },
  sabre_wasp: { on: "on.thin", size: 0.9, voice: "wasp.voice", hit: "stab", hits: { buffets: "shove", drill: "wasp.drills" }, moves: { feels: "wasp.feels" }, says: { lays: "grub" }, falls: "falls.big" },
  chinch: { on: "on.thin", size: 1.05, voice: "chinch.voice", hit: "bite", hits: {}, says: { drinks: "chinch.drinks" }, falls: "falls.small" },
  dubber: { on: "on.flesh", size: 1.1, voice: "dubber.voice", hit: "bodkin", hits: {}, moves: { undoes: "dubber.voice" }, says: { undoes: "strap.goes" }, falls: "falls.small" },
  spitter: { on: "on.dome", size: 1.15, voice: "spitter.voice", hit: "bite", hits: { spit: "spitter.spits" }, moves: { walks_up: "spitter.voice" }, says: { glues: "glued" }, falls: "falls.small" },
  long_legs: { on: "on.thin", size: 1.25, voice: "legs.voice", hit: "pole", hits: { hook: "stab" }, moves: { line: "legs.line" }, says: { whirls: "legs.whirls" }, falls: "falls.small" },
  blackbeetle: { on: "on.dome", size: 1.1, voice: "beetle.voice", hit: "bite", hits: { kicks: "shove", blunders: "shove" }, moves: { feelers: "beetle.feelers", kicks: "beetle.voice", blunders: "beetle.voice" }, says: { headless: "beetle.head" }, falls: "falls.small" },
  chucker_out: { on: "on.plates", size: 0.9, voice: "claw.voice", hit: "shove", hits: { claw: "claw.shut", lunge: "blow.nip" }, moves: { waves: "claw.voice" }, says: { sham: "claw.sham", real: "claw.real" }, falls: "falls.big" },
  earwig: { on: "on.dome", size: 0.92, voice: "earwig.cleans", hit: "pincers", hits: {}, moves: { cleans: "earwig.cleans" }, says: { roused: "earwig.roused", hatch: "eggs.hatch" }, falls: "falls.big" },
  earwig_young: { ...small, size: 1.4 },
  thumb_splitter: { on: "on.plates", size: 0.95, voice: "splitter.voice", hit: "splitter.fist", hits: {}, moves: { folds: "splitter.folds" }, says: { breaks: "shell.breaks" }, falls: "falls.big" },
  queue_1: { on: "on.plates", size: 0.86, ...queue }, queue_2: { on: "on.plates", size: 0.96, ...queue }, queue_3: { on: "on.plates", size: 1.08, ...queue }, queue_4: { on: "on.flesh", size: 1.1, ...queue, hit: "shove" },
  death_watch: { on: "on.dome", size: 0.9, voice: "watch.knocks", hit: "charge", hits: { plaster: "watch.plaster" }, moves: { listens: "watch.listens" }, says: { ceiling: "ceiling" }, falls: "falls.big" },
  number_nine: { on: "on.dome", size: 0.78, voice: "nine.voice", hit: "nine.comes", hits: { drags: "nine.drags", fangs: "nine.fangs" }, moves: { shut: "nine.shuts" }, falls: "falls.boss" },
  robber: { on: "on.plates", size: 0.72, voice: "robber.voice", hit: "robber.pinches", hits: { drops: "robber.lands" }, moves: { climbs: "robber.climbs" }, says: { robbed: "robber.takes", drops: "robber.drops" }, falls: "falls.boss" },
  victualler: { on: "on.flesh", size: 0.8, voice: "cook.voice", hit: "cook.ladle", hits: { cleaver: "cook.cleaver", skewers: "stab", eats: "cook.eats", lunge: "stab" }, says: { rakes: "cook.rakes", cools: "cook.cools" }, falls: "falls.boss" },

  // ---- the King ----
  vinegaroon: { on: "on.dome", size: 0.9, voice: "vinegaroon.voice", hit: "blow.body", hits: { sprays: "vinegaroon.sprays" }, moves: { lifts: "vinegaroon.voice" }, says: { sours: "sours" }, falls: "falls.big" },
  seam_louse: { on: "on.flesh", size: 1.1, voice: "louse.voice", hit: "bite", hits: {}, says: { drinksDeep: "louse.drinks" }, falls: "falls.small" },
  courser: { on: "on.thin", size: 1, voice: "courser.voice", hit: "courser.bites", hits: {}, moves: { looks: "courser.voice", runs: "courser.voice", runs_on: "courser.voice" }, says: { seen: "courser.seen" }, falls: "falls.small" },
  doorhead: { on: "on.held", size: 0.9, voice: "door.voice", hit: "door.butts", hits: {}, moves: { shut: "door.shuts" }, falls: "falls.big" },
  master_gunner: { on: "on.plates", size: 0.95, voice: "gun.loads", hit: "gun.fires", hits: {}, moves: { loads: "gun.loads" }, falls: "falls.big" },
  barber_surgeon: { on: "on.thin", size: 1.1, voice: "barber.voice", hit: "barber.razor", hits: {}, says: { trims: "barber.trims" }, falls: "falls.small" },
  taster: { on: "on.flesh", size: 1, voice: "taster.voice", hit: "taster.fork", hits: {}, says: { tasted: "taster.ate", mends: "taster.voice" }, falls: "falls.small" },
  headsman: { on: "on.thin", size: 0.95, voice: "headsman.voice", hit: "headsman.strikes", hits: { holds: "bite" }, moves: { sways: "headsman.voice" }, says: { head: "headsman.takes" }, falls: "falls.big" },
  petitioner: { on: "on.flesh", size: 1, voice: "petitioner.voice", hit: "louse.drinks", hits: {}, says: { fastens: "petitioner.fastens", waves: "petitioner.voice" }, falls: "falls.small" },
  sir_aubrey: { on: "on.plates", size: 0.92, voice: "aubrey.voice", hit: "sword", hits: {}, says: { fans: "aubrey.fans", sits: "aubrey.voice" }, falls: "falls.big" },
  sac: { on: "on.flesh", size: 0.85, voice: "sac.voice", hit: "louse.drinks", hits: {}, says: { takesRoot: "petitioner.fastens" }, falls: "falls.small" },
  bet_hannaway: { on: "on.flesh", size: 0.95, voice: "boxer.voice", hit: "boxer.dabs", hits: { slaps: "shove" }, moves: { covers: "boxer.voice" }, says: { tears: "boxer.tears" }, falls: "falls.big" },
  stinger: { on: "on.flesh", size: 1.25, voice: "sac.voice", hit: "boxer.dabs", hits: {}, falls: "falls.small" },
  lord_left: { ...lord, says: { pours: "sours" } }, lord_right: { ...lord, size: 0.98 }, lord_nape: { ...lord, size: 0.84, says: { mends: "louse.drinks" } },
  kings_leg: { on: "on.held", size: 0.7, voice: "levers.voice", hit: "king.scratches", hits: {}, says: { scrapes: "king.scratches" }, falls: "falls.small" },
  kings_tongue: { on: "on.flesh", size: 0.7, voice: "tongue.orders", hit: "tongue.licks", hits: { feet: "levers.legs", feet_g: "guards", licks_g: "guards", laps_g: "guards", swells_g: "guards", lunge_g: "guards" }, moves: { swells: "tongue.swells" }, says: { disobeys: "guards" }, falls: "falls.boss" },
  dowager_1: { ...dowager, size: 1 }, dowager_2: { ...dowager, size: 0.84 }, dowager_3: { ...dowager, size: 0.7, falls: "falls.boss" },
  dowager_empty_1: { on: "on.held", size: 0.95, voice: "cast.stands", hit: "shove", hits: {}, falls: "falls.big" }, dowager_empty_2: { on: "on.held", size: 0.8, voice: "cast.stands", hit: "shove", hits: {}, falls: "falls.big" },
  king_at_nineteen: { on: "on.held", size: 0.75, voice: "levers.voice", hit: "levers.claw", hits: {}, falls: "falls.big" },
  lord_claw: { ...lever, hit: "levers.claw", moves: { lifts: "levers.voice", kneels: "levers.kneels" } }, lord_legs: { ...lever, hit: "levers.legs" }, lord_head: { ...lever, hit: "bite", says: { visor: "door.shuts" } },

  // ---- Perkin Loy, in what he has to hand ----
  loy_king: { ...LOY, size: 0.62, voice: "loy.hauls", hit: "levers.legs", hits: { arm: "loy.arm" }, moves: { lifts: "loy.hauls" } },
  loy_her: { ...LOY, size: 0.95, voice: "loy.gets_in", hit: "blow.cut", hits: { crusher: "blow.crusher" } },
  loy_cast: { ...LOY, on: "on.held", size: 1, voice: "loy.gets_in", hit: "pole", hits: {} },
  loy_open: { ...LOY, on: "on.flesh", size: 1.1, voice: "loy.runs", hit: "blow.body", hits: {} },
  loy: { ...LOY, says: { ...LOY.says, left: "loy.leaves" }, on: "on.flesh", size: 1, voice: "loy.sits", hit: "loy.hit", hits: {}, moves: { sits: "loy.sits" }, bare: true },
};

/** In the shell of a boss she broke he sounds as it did, and goes as he does. */
const worn = (id: string): Foe | undefined => { const boss = id.startsWith("loy_") ? FOES[id.slice(4)] : undefined; return boss === undefined ? undefined : { ...boss, says: { ...boss.says, ...LOY.says }, falls: LOY.falls, oneMan: true }; };
export const foeOf = (id: string | null): Foe => (id === null ? small : (FOES[id] ?? worn(id) ?? small));
/** The beasts that have a line of their own here. */
export const KNOWN: ReadonlySet<string> = new Set(Object.keys(FOES));
