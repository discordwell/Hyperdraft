// What an end of the turn leaves as Daisy next acts, in this game's words: the page's own reading of it (forecast.ts
// `turnAhead`), for core's contract (`EndTurnPayloads.leaves`) and so for whoever plays by the text. The page's tooltips
// take their sentences from here.

import type { EncSim, EnemyId, EnemyUid, HealthLeft, RelicId, TurnLeaves } from "../../../../packages/core/src/index.ts";
import type { CarWork, Left } from "./forecast.ts";
import { turnAhead } from "./forecast.ts";
import { namerOf } from "./payload.ts";

/** When a carriage works, by the moment of the reading. */
const WHEN: Readonly<Record<CarWork["when"], string>> = { laid: "As you end the turn", highball: "With the Highball", end: "At the end of your turn", burnUp: "As it burns up", foes: "As the foes act", pass: "As your next turn starts" };

/** What one activation does: "12 to Doctor Sulfur, 11 Block"; nothing for one that does nothing. */
function doesOf(w: CarWork, foe: (uid: number) => string): string {
  const to = new Map<number, number>();
  for (const d of w.deals) to.set(d.foe, (to.get(d.foe) ?? 0) + d.n);
  return [
    ...[...to].map(([uid, n]) => `${n} to ${foe(uid)}`),
    ...(w.heat > 0 ? [`${w.heat} Heat`] : []),
    ...(w.block > 0 ? [`${w.block} Block`] : []),
    ...(w.draws > 0 ? [w.draws === 1 ? "a card" : `${w.draws} cards`] : []),
    ...(w.energy > 0 ? [`${w.energy} energy`] : []),
  ].join(", ");
}

/**
 * One carriage's working in words, for its tooltip: each time it activates, and what that does; twice in one pass (a
 * carriage alight, a Cowbell's) is one sentence. Regression (played, 2026-12-22): "Next turn's pass: 3 to Slag Ladle.
 * Next turn's pass: 4 to Slag Ladle." read as the next turn and the one after it.
 */
export function workLine(cars: readonly CarWork[], card: number, foe: (uid: number) => string): string {
  const said = cars.filter((w) => w.card === card).flatMap((w) => {
    const does = doesOf(w, foe);
    return does === "" ? [] : [{ when: `${WHEN[w.when]}${w.line === true ? ", its Play line" : ""}`, does }];
  });
  return said.map((x, i) => (said[i - 1]?.when === x.when ? `, then ${x.does}` : `${i === 0 ? "\n" : ". "}${x.when}: ${x.does}`)).join("") + (said.length === 0 ? "" : ".");
}

/** Her health reaches 0 on the way, and she stands up again by a fitting or by Death's favour. */
export const standsSaid = (by: string, n: number): string => `On the way it reaches 0, and ${by} makes it ${n}.`;

/** The carriages Drag holds from the next turn's pass, by their numbers. */
export const dragSaid = (cs: readonly number[]): string => `${cs.length === 1 ? `Your back carriage, no. ${cs[0]}, sits` : `Your back ${cs.length} carriages, no. ${cs.slice(0, -1).join(", ")} and ${cs.at(-1)}, sit`} out until you Highball.`;
/** The cards that come back to the hand before the next draw. */
export const backSaid = (n: number): string => (n === 1 ? "1 card back in your hand" : `${n} cards back in your hand`);

/** What the train does as the next turn starts, each carriage by its card's name in the order they work. */
function opensWith(cars: readonly CarWork[], card: (uid: number) => string, foe: (uid: number) => string): string | undefined {
  const said = cars.filter((w) => w.when === "pass").flatMap((w) => ((does) => (does === "" ? [] : [`${card(w.card)} ${does}`]))(doesOf(w, foe)));
  return said.length === 0 ? undefined : `${WHEN.pass}: ${said.join("; ")}.`;
}

const left = ({ n, sure }: Left): HealthLeft => ({ hp: n, ...(sure ? {} : { orLess: true as const }) });

/** `named`: a foe on the board as the screens name it. */
export function leavesOf(es: EncSim, payload: string, named: (uid: number) => string): TurnLeaves | null {
  const a = turnAhead(es.game, es.state, payload);
  if (a === null) return null;
  const { daisy, arrives } = a, kind = (key: string): string => es.game.content.enemies[key as EnemyId]!.name;
  const came = new Map(arrives.map((x) => [x.foe, kind(x.key)]));
  const opens = opensWith(a.cars, namerOf(es), (uid) => came.get(uid) ?? named(uid));
  return {
    you: { ...left(daisy), ...(daisy.falls ? { falls: true } : {}), ...(daisy.unseen ? { unknown: true } : {}), ...(daisy.stands === null || daisy.falls || !daisy.sure ? {} : { onTheWay: standsSaid(es.game.content.relics[daisy.stands.by as RelicId]?.name ?? "Death", daisy.stands.n) }) },
    foes: [
      ...Object.entries(a.foes).map(([uid, f]) => ({ uid: Number(uid) as EnemyUid, ...left(f), ...(f.falls === null ? {} : { falls: f.falls }) })),
      ...arrives.map((x) => ({ uid: x.foe as EnemyUid, comes: kind(x.key), ...left({ n: x.hp, sure: x.sure }), ...(x.falls === null ? {} : { falls: x.falls }) })),
    ],
    won: a.won,
    also: [
      // Held back already, a carriage says so itself (view.ts): this is of the Drag that comes in the foes' turn.
      ...(a.won || a.sitsOut.length === 0 || !a.acts.some((x) => x.drag > 0) ? [] : [dragSaid(a.sitsOut)]),
      ...(a.won || a.next.back === 0 ? [] : [`${backSaid(a.next.back)}.`]),
    ],
    ...(opens === undefined ? {} : { opens }),
  };
}
