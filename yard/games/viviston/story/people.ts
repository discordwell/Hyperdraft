// Thirty-one people, each somebody one would know again. Twenty-nine have a rule
// (content/people.ts) and can come aboard; Doreen Akintola and Nasrin Vahidi have none yet. A player reads what stands here: the name and
// `was`, their trade in six words at most, which by itself explains what they do in the rules (asked for so, 2026-12-23; the whole reason
// is in REASONS.md). How they look is said in people-looks.ts, for whoever paints them. `great` are the four who come only from a boss or a
// signal.

export type Person = {
  readonly name: string
  readonly was: string
  readonly from: "hard" | "boss" | "signal" | "anywhere"
  readonly great?: true
}

export const PEOPLE = {
  // Locked up in the hard ships.
  tam: { name: "Tam Ferrier", was: "charged dock engines with her arms", from: "hard" },
  pim: { name: "Jane Novak", was: "freighter captain, threw her cargo at pirates", from: "hard" },
  ulla: { name: "Ulla Brandt", was: "moored ships with her own arms", from: "hard" },
  keepDry: { name: "Orrek", was: "carried containers, two at a time", from: "hard" },
  // Asked for so by the owner, 2026-12-27: that she is a Bitaxi is read at once, and her name is one as they have them (Poy Ty Ruy). She was "The Sixtieth".
  sixtieth: { name: "Koy Ra Tey", was: "a Bitaxi, told ships when to strike", from: "hard" },
  lunt: { name: "Miss Lunt", was: "heard where a hull was thin", from: "anywhere" },
  bashir: { name: "Bashir Noor", was: "lit dark districts with his hands", from: "hard" },
  colin: { name: "Colin", was: "grew green skin for burn wards", from: "hard" },
  esperanza: { name: "Esperanza Quiroga", was: "midwife, who also delivered arms", from: "boss" },

  // The great ones.
  bernadette: { name: "Bernadette Sloan", was: "rigger, lifted whole ships by herself", from: "hard", great: true },
  // The name: asked for so by the owner, 2026-12-23.
  obuya: { name: "Doctor Weight", was: "the surgeon who grew you", from: "boss", great: true },
  usher: { name: "Low Fever", was: "Court officer who runs too warm", from: "signal", great: true },
  wilf: { name: "Wilf Okafor", was: "left you and came back", from: "signal", great: true },
  claire: { name: "Claire", was: "princess of the Court, came as cargo", from: "signal" },

  // In escape pods and at docks.
  maud: { name: "Maud", was: "rented out arms, let none idle", from: "anywhere" },
  doreen: { name: "Doreen Akintola", was: "purser on the moon run", from: "anywhere" },
  szabo: { name: "Ferenc Szabo", was: "cooked wrecks for food and iron", from: "anywhere" },
  petty: { name: "Graham Petty", was: "assessed wounds for insurers", from: "anywhere" },
  luis: { name: "Luis Marte", was: "wrestler, got up after every fall", from: "hard" },
  agnieszka: { name: "Agnieszka Dudek", was: "night nurse, held every wound herself", from: "anywhere" },
  abernathys: { name: "The Abernathys", was: "family of six, salvaged drifting cargo", from: "anywhere" },
  nasrin: { name: "Nasrin Vahidi", was: "collected debts for banks", from: "anywhere" },
  ngaire: { name: "Ngaire Tautari", was: "netted loose cargo into one bundle", from: "anywhere" },
  lucian: { name: "Lucian Abbey", was: "forged cargo marks on scrap iron", from: "anywhere" },
  ifeoma: { name: "Admiral Ifeoma", was: "retired, ships still wait for her", from: "anywhere" },
  fatoumata: { name: "Samira Haddad", was: "barkeeper, found hands for a cut", from: "anywhere" },
  warden: { name: "Fourth Gate", was: "a living gate at the Court", from: "hard" },
  sunny: { name: "Sunny Ramaswamy", was: "bookmaker, bets that you are slow", from: "anywhere" },
  junho: { name: "Jun-ho Baek", was: "circus catcher, never missed a throw", from: "anywhere" },
  wiebke: { name: "Wiebke Harms", was: "butcher, split every wreck in two", from: "anywhere" },
  norm: { name: "Norm", was: "shoved ships around in dry dock", from: "anywhere" },

  // Asked for so by the owner, 2026-12-27: more people, so that a run meets others than the last one.
  oksana: { name: "Oksana Bilyk", was: "bottom of a nineteen-person human pyramid", from: "anywhere" },
  achille: { name: "Achille Fontenot", was: "taught ballroom dancing for sixty years", from: "anywhere" },
  dot: { name: "Dot Kowalski", was: "knocked ships down with other ships", from: "anywhere" },
  tariq: { name: "Tariq Benali", was: "juggler, nine things in the air", from: "anywhere" },
  gwen: { name: "Gwen Pritchard", was: "union steward, called out whole harbors", from: "anywhere" },
  kostas: { name: "Kostas Vellis", was: "smuggled weapons into the dark city", from: "anywhere" },
  buzz: { name: "Buzz Halloran", was: "sports announcer, now on Rebel Radio", from: "anywhere" },
  haroldIris: { name: "Harold and Iris", was: "married forty years, share one body", from: "anywhere" },
  verity: { name: "Verity Cole", was: "lawyer, sued whole fleets for damages", from: "anywhere" },
  ambrose: { name: "Ambrose Toller", was: "mushroom farmer, grew them on himself", from: "anywhere" },
  breshka: { name: "Breshka", was: "boarded ships for Talok, never paid", from: "anywhere" },
  moira: { name: "Moira Finch", was: "inspected pipes from the inside", from: "anywhere" },
} as const satisfies Record<string, Person>

export type PersonId = keyof typeof PEOPLE
