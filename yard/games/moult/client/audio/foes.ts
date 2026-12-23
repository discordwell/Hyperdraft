// Which beast is heard as what: what it is when it is struck, how its blows come, what its moves sound like, and how it
// goes down. A beast nobody has written here is a small dry one.

import type { SoundName } from "./table.ts";

export type Foe = {
  /** What a blow finds. */
  readonly on: "on.dome" | "on.thin" | "on.flesh" | "on.plates" | "on.chalk";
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
};

const small = { on: "on.thin", size: 1, voice: "pismire.voice", hit: "bite", hits: {}, falls: "falls.small" } as const satisfies Foe;
const sexton: Foe = { on: "on.dome", size: 1.12, voice: "sexton.voice", hit: "bite", hits: {}, moves: { digs: "digs", buries: "digs" }, says: { grubs: "grub" }, falls: "falls.small" };

const queue = { voice: "queue.voice", hit: "pole", hits: {}, moves: { steps: "queue.voice" }, says: { movesUp: "squire.dresses" }, falls: "falls.small" } as const satisfies Omit<Foe, "on" | "size">;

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
};

export const foeOf = (id: string | null): Foe => (id === null ? small : (FOES[id] ?? small));
/** The beasts that have a line of their own here. */
export const KNOWN: ReadonlySet<string> = new Set(Object.keys(FOES));
