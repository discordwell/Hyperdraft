// The run's own train between fights (engine.tsx `trainOf`) as the pages draw it: each carriage's car, the Devil's bills nailed on
// in red, and where each rider sits. One reading of it, for the strip over the chart, the stops, the shop, an act's title and the
// phone's row.

import type { RiderKey } from "../content/riders.ts";
import { hasOwnCar } from "./art.tsx";
import type { LtObs, RunTrain, Won } from "./shape.tsx";
import { ART } from "./shape.tsx";

/** One of his bills of sale: its picture's name. */
export const BILL = "bill";

/** Where a rider sits: on the cowcatcher, the tender or the caboose for those whose own lines say so, else on a carriage's roof. */
const SEATS: Readonly<Partial<Record<RiderKey, "front" | "tender" | "back">>> = { cow_on_the_line: "front", old_milkers: "tender", ezra: "back" };
export type Seat = "front" | "tender" | "back" | number;
export type Seated = { readonly key: RiderKey; readonly seat: Seat };

/** How tall each stands beside the engine, whose height is 1 (Daisy's is 0.31). */
export const RIDER_TALL: Readonly<Record<RiderKey, number>> = { mabel: 0.36, old_milkers: 0.32, cow_on_the_line: 0.42, night_shift: 0.36, ezra: 0.46, nell: 0.23, lookout: 0.52, lamplighter: 0.44, top_pen: 0.36 };

/** Where a rider sits off the carriages: her x from the engine's front and how high her feet are, as shares of its length and its height. */
export const OFF_CARS: Readonly<Record<"front" | "tender", { readonly x: number; readonly up: number }>> = { front: { x: 0.035, up: 0.2 }, tender: { x: 0.88, up: 0.6 } };
/** How deep a rider's hooves stand in what she stands on, as a share of its height: a car's top is its chimney's or its load's. */
export const SUNK = 0.1;
/** Where a bill is nailed on a carriage: how far left of its middle, as a share of its length, and how high its foot and how tall it is, as shares of the engine's height. */
export const NAILED = { left: 0.1, up: 0.2, tall: 0.36 } as const;

/** The train a page draws: a car's art for each carriage, the carriages (from 1) with a bill on them, and who sits where. */
export type DrawnTrain = { readonly cars: readonly string[]; readonly bills: readonly number[]; readonly seated: readonly Seated[] };

export function drawnTrain(t: RunTrain): DrawnTrain {
  const n = Math.max(1, t.cars.length);
  let next = 0;
  return {
    cars: t.cars.map(({ kind }) => (kind === null || !hasOwnCar(kind) ? ART.empty : ART.car(kind))),
    bills: t.cars.flatMap((c, i) => (c.billed ? [i + 1] : [])),
    seated: t.riders.map((key) => ({ key, seat: SEATS[key] ?? (next++ % n) + 1 })),
  };
}

/**
 * The same train while it fights: its carriages stand bare until a card is coupled on, so a bill is nailed to the ones
 * whose card has one (`coupled`: each carriage's card, by its uid), and whoever sat on a carriage's roof sits on the
 * caboose's, since the roofs are where the cards stand and the foes climb aboard.
 */
export function trainInFight(o: LtObs, coupled: readonly { readonly flatcar: number; readonly card: number | null }[]): Pick<DrawnTrain, "bills" | "seated"> {
  return {
    bills: coupled.flatMap((c) => (c.card !== null && o.billed?.includes(c.card) === true ? [c.flatcar] : [])),
    seated: trainNow(o).seated.map((s) => (typeof s.seat === "number" ? { ...s, seat: "back" } : s)),
  };
}

/** The run's train as it stands now; three bare carriages where the page knows of none. */
export function trainNow(o: LtObs | null): DrawnTrain {
  return o?.road === undefined ? { cars: [ART.empty, ART.empty, ART.empty], bills: [], seated: [] } : drawnTrain(o.road.train);
}

/**
 * The train that won the fight, while the page says what it paid. Regression (a player's run, 2026-12-23): the carriages
 * the run rides with most often stood there, and the gun that had just won was not among them.
 */
export function trainWon(o: LtObs | null, won: Won | null | undefined): DrawnTrain {
  return won?.train === undefined || o?.road === undefined ? trainNow(o) : drawnTrain({ ...o.road.train, cars: won.train });
}
