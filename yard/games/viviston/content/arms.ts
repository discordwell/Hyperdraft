// Kinds of arm: five plain ones to begin with, and one of three after each of the first two bosses.

import type { Arm } from "../rules/types.ts";

export const ARMS = {
  plain: { looks: "arm" },
  davit: { boss: 1, looks: "hook" },
  shyOne: { boss: 1, looks: "eye" },
  nightWatch: { boss: 1, looks: "lamp" },
  backDoor: { boss: 2, looks: "maw" },
  redArm: { boss: 2, looks: "heart" },
  crane: { boss: 2, looks: "mast" },
} as const satisfies Record<string, Arm>;
