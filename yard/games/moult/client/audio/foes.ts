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
};

export const foeOf = (id: string | null): Foe => (id === null ? small : (FOES[id] ?? small));
/** The beasts that have a line of their own here. */
export const KNOWN: ReadonlySet<string> = new Set(Object.keys(FOES));
