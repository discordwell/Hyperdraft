// Stand-in people: who may come aboard, and what they do for her.

import type { Hook, Person } from "../rules/types.ts";
import type { Moment } from "./numbers.ts";
import type { AnyUse } from "./verbs.ts";

type P = Omit<Person<AnyUse>, "when"> & { readonly when?: readonly Hook<AnyUse, Moment>[] };

export const PEOPLE = {
  butcher: { tier: "plain", looks: "maw", always: [{ v: "eats", by: 0.6 }] },
  breaker: { tier: "plain", looks: "claw", always: [{ v: "strips", n: 1 }] },
  surveyor: { tier: "plain", looks: "eye", always: [{ v: "shown", n: 1 }] },
  nurse: { tier: "plain", looks: "gland", always: [{ v: "heals", by: 0.5 }] },
  haggler: { tier: "plain", looks: "nerve", always: [{ v: "prices", n: -1 }] },
  gardener: { tier: "plain", looks: "lung", always: [{ v: "grows", n: 1 }] },
  stevedore: { tier: "plain", looks: "arm", always: [{ v: "lifts", n: 2 }] },
  gunner: { tier: "plain", looks: "battery", always: [{ v: "harder", n: 1 }] },
  mason: { tier: "plain", looks: "plate", always: [{ v: "tougher", n: 2 }] },
  teacher: { tier: "plain", looks: "nerve", always: [{ v: "draws", n: 1 }] },
  cook: { tier: "plain", looks: "gland", when: [{ on: "fightWon", does: [{ v: "heal", n: 4 }] }] },
  priest: { tier: "plain", looks: "mast", when: [{ on: "hardWon", does: [{ v: "bloodMax", n: 5 }] }] },
  sexton: { tier: "plain", looks: "rib", when: [{ on: "wentHome", does: [{ v: "heal", n: 15 }] }] },
  welder: { tier: "plain", looks: "gun", when: [{ on: "grafted", does: [{ v: "heal", n: 4 }] }] },
  gleaner: { tier: "plain", looks: "tendril", when: [{ on: "eaten", every: 2, does: [{ v: "containers", n: 1 }] }] },
  tanner: { tier: "plain", looks: "plate", when: [{ on: "stripped", does: [{ v: "heal", n: 4 }] }] },
  midwife: { tier: "plain", looks: "lung", when: [{ on: "furthered", does: [{ v: "bloodMax", n: 4 }] }] },
  purser: { tier: "plain", looks: "rib", when: [{ on: "port", does: [{ v: "containers", n: 2 }] }] },
  sleeper: { tier: "plain", looks: "sail", when: [{ on: "quiet", does: [{ v: "heal", n: 10 }] }] },
  lamplighter: { tier: "plain", looks: "eye", when: [{ on: "day", every: 8, does: [{ v: "lights", n: 1 }] }] },
  pilot: { tier: "plain", looks: "mast", when: [{ on: "stop", does: [{ v: "heal", n: 1 }] }] },
  listener: { tier: "plain", looks: "mast", when: [{ on: "signal", does: [{ v: "heal", n: 8 }] }] },
  bosun: { tier: "plain", looks: "arm", when: [{ on: "fightBegun", does: [{ v: "guard", n: 8 }] }] },
  harpooner: { tier: "plain", looks: "spine", when: [{ on: "fightBegun", does: [{ v: "grip" }] }] },
  stoker: { tier: "plain", looks: "engine", when: [{ on: "turnBegun", every: 3, does: [{ v: "hand", n: 1 }] }] },
  widow: { tier: "plain", looks: "gland", when: [{ on: "turnBegun", does: [{ v: "guard", n: 2 }] }] },
  carpenter: { tier: "plain", looks: "rib", when: [{ on: "gained", does: [{ v: "racks", n: 3 }] }] },
  twins: { tier: "plain", looks: "tendril", when: [{ on: "actBegun", does: [{ v: "person" }] }] },
  stowaway: { tier: "signal", looks: "eye", when: [{ on: "gained", does: [{ v: "heal", n: 10 }] }] },
} as const satisfies Record<string, P>;
