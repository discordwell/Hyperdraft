// Which ship is drawn. Three are being made behind the same calls: `../ship/` and `../ship-astra/` in three dimensions,
// `../ship-painted/` from paintings. THE ONE LINE TO CHANGE IS THE LAST: every page draws her through `<Her>`
// (her-layer.tsx), which is given { deck, people, arms, containers, racks, wounds, size, view } and nothing else.

import type { Ship } from "../ship/index.ts";

export type { Origin, Part, Ship, View as ViewArgs } from "../ship/index.ts";
export type MakeShip = (host: HTMLElement, opts: { readonly quality?: "low" | "high"; readonly still?: boolean; /** Only the containers and arms that are named. */ readonly bare?: boolean }) => Ship;
export { KINDS, createShip } from "../ship/index.ts";
