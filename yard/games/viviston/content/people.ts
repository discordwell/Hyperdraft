// Who may come aboard. They are the story's (story/people.ts); what each does for her stands in until the real rules come.

import type { Hook, Person } from "../rules/types.ts";
import type { PersonId } from "../story/people.ts";
import type { Moment } from "./numbers.ts";
import type { AnyUse } from "./verbs.ts";

type P = Omit<Person<AnyUse>, "when"> & { readonly when?: readonly Hook<AnyUse, Moment>[] };

export const PEOPLE = {
  // Locked up in the hard ships and the bosses.
  tam: { tier: "ship", looks: "maw", when: [{ on: "fightBegun", does: [{ v: "sweep", n: 3 }] }] },
  pim: { tier: "ship", looks: "arm", always: [{ v: "harder", n: 1 }] },
  ulla: { tier: "ship", looks: "claw", when: [{ on: "fightBegun", does: [{ v: "grip" }] }] },
  keepDry: { tier: "ship", looks: "rib", when: [{ on: "gained", does: [{ v: "racks", n: 3 }] }] },
  sixtieth: { tier: "ship", looks: "arm", when: [{ on: "fightBegun", does: [{ v: "guard", n: 8 }] }] },
  lunt: { tier: "ship", looks: "eye", always: [{ v: "draws", n: 1 }] },
  bashir: { tier: "ship", looks: "eye", when: [{ on: "day", every: 8, does: [{ v: "lights", n: 1 }] }] },
  colin: { tier: "ship", looks: "gland", when: [{ on: "fightWon", does: [{ v: "heal", n: 4 }] }] },
  esperanza: { tier: "ship", looks: "lung", always: [{ v: "grows", n: 1 }] },
  bernadette: { tier: "ship", looks: "arm", always: [{ v: "lifts", n: 3 }] },
  obuya: { tier: "ship", looks: "spine", when: [{ on: "furthered", does: [{ v: "bloodMax", n: 4 }] }] },
  // Only a signal brings them.
  usher: { tier: "signal", looks: "plate", when: [{ on: "wentHome", does: [{ v: "heal", n: 15 }] }] },
  wilf: { tier: "signal", looks: "eye", when: [{ on: "actBegun", does: [{ v: "heal", n: 20 }] }] },
  maud: { tier: "signal", looks: "rib", when: [{ on: "turnBegun", every: 3, does: [{ v: "hand", n: 1 }] }] },
  // In lifeboats and ports.
  doreen: { tier: "plain", looks: "rib", when: [{ on: "port", does: [{ v: "containers", n: 2 }] }] },
  szabo: { tier: "plain", looks: "gland", when: [{ on: "stop", does: [{ v: "heal", n: 1 }] }] },
  petty: { tier: "plain", looks: "nerve", when: [{ on: "quiet", does: [{ v: "heal", n: 10 }] }] },
  luis: { tier: "plain", looks: "plate", when: [{ on: "gained", does: [{ v: "bloodMax", n: 10 }] }] },
  agnieszka: { tier: "plain", looks: "arm", always: [{ v: "heals", by: 0.5 }] },
  abernathys: { tier: "plain", looks: "sail", always: [{ v: "shown", n: 1 }] },
  nasrin: { tier: "plain", looks: "arm", always: [{ v: "strips", n: 1 }] },
  ngaire: { tier: "plain", looks: "tendril", always: [{ v: "tougher", n: 2 }] },
  lucian: { tier: "plain", looks: "nerve", always: [{ v: "prices", n: -1 }] },
  ifeoma: { tier: "plain", looks: "eye", when: [{ on: "hardWon", does: [{ v: "bloodMax", n: 5 }] }] },
  fatoumata: { tier: "plain", looks: "gland", when: [{ on: "gained", does: [{ v: "racks", n: 2 }] }] },
  warden: { tier: "plain", looks: "plate", when: [{ on: "turnBegun", does: [{ v: "guard", n: 2 }] }] },
  sunny: { tier: "plain", looks: "eye", when: [{ on: "fightWon", every: 4, does: [{ v: "containers", n: 1 }] }] },
  junho: { tier: "plain", looks: "arm", when: [{ on: "turnBegun", every: 2, does: [{ v: "guard", n: 4 }] }] },
  wiebke: { tier: "plain", looks: "claw", always: [{ v: "eats", by: 0.6 }] },
  norm: { tier: "plain", looks: "engine", when: [{ on: "stripped", does: [{ v: "heal", n: 4 }] }] },
} as const satisfies Record<PersonId, P>;
