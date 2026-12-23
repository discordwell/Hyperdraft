import type { Action, CardUid, EnemyUid, ExampleAction, ExampleSetup } from "@yard/core";
import { examplePayload } from "@yard/core";

/** An example's action as a core action: deck labels are uids 1..n in the listed order; enemy labels map to arrival order. */
export function exampleAction(setup: ExampleSetup, a: ExampleAction): Action {
  const card = (label: string): CardUid => {
    const i = setup.deck.findIndex((d) => d.label === label);
    if (i < 0) throw new Error(`unknown card label ${label}`);
    return (i + 1) as CardUid;
  };
  const enemy = (label: string): EnemyUid => {
    const n = setup.enemies[label];
    if (n === undefined) throw new Error(`unknown enemy label ${label}`);
    return n as EnemyUid;
  };
  switch (a.do) {
    case "play":
      return { t: "play", card: card(a.card), target: a.target === null ? null : enemy(a.target) };
    case "endTurn":
      return { t: "endTurn", payload: examplePayload(a, card) };
    case "scry":
      return { t: "scryPlace", window: a.keep.map(card) };
  }
}
