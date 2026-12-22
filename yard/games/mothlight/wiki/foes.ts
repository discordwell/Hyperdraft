// The pages of the foes whose next move hangs on what you do (../mechanics/foes.ts: `answers`, `cornered`, `asleep`,
// `dial`). No order of moves holds for one, so its page says its rule in its own words, with the moves the rule names,
// in place of the order the wiki reads from a pattern (packages/wiki/src/own.ts `OwnPart.place`).

import type { ActionId, EnemyDef } from "../../../packages/core/src/index.ts";
import { actionText, withVoice } from "../../../packages/core/src/index.ts";
import { hardMove } from "../../../packages/wiki/src/behaviour.ts";
import type { OwnPart } from "../../../packages/wiki/src/own.ts";
import { moveDoes } from "../../../packages/wiki/src/said.ts";
import { game } from "../content/index.ts";
import type { Room, Trait } from "../mechanics/foes.ts";

const nth = (i: number): string => ["first", "second", "third", "fourth"][i]!;

/** The lines on a foe's moves, or none for one whose moves go round in order whatever you do. */
function movesOf(foe: EnemyDef): string[] {
  const traits = (foe.mech?.["foes"] as unknown as readonly Trait[] | undefined) ?? [];
  if (foe.pattern.then.kind !== "cycle") return [];
  const { order } = foe.pattern.then;
  const move = (id: ActionId) => foe.pattern.actions.find((a) => a.id === id)!;
  const name = (id: ActionId): string => move(id).name;
  /** What moves do, a line each: each said once, though two turns may share it. */
  const does = (ids: readonly ActionId[]): string[] => [...new Set(ids.map((id) => {
    const m = move(id);
    const hard = hardMove(game, m)?.intent ?? null;
    return `${m.name}: ${moveDoes(m.name, actionText(withVoice({ game, combat: null }, "it"), m, "enemy"))}.${hard === null ? "" : ` On Hard: ${moveDoes(m.name, hard)}.`}`;
  }))];
  const names = order.map(name);
  const round = `${names.join(", then ")}, then round again`;
  for (const t of traits) {
    if (t.is === "answers") {
      return [
        "The last card you played this turn chooses its move, and the move over its head changes as you play.",
        ...order.map((id, i) => `On its ${nth(i)} turn: ${name(t.attack[id]!)} if that card was an attack, ${name(id)} if it was not, or if you played none.`),
        "Then round again.",
        ...does([...order, ...order.map((id) => t.attack[id]!)]),
      ];
    }
    if (t.is === "cornered") {
      return [
        `Above half its health its moves go in order: ${round}.`,
        ...does(order),
        "At half its health or less it keeps the same order, and each blow lands twice:",
        ...does(order.map((id) => t.twice[id]!)),
      ];
    }
    if (t.is === "asleep") {
      return [
        `${name(t.action)}: sleeps and does nothing. A hit wakes it, and so does a turn that starts with no other foe left. Bleeding doesn't.`,
        "Woken in your turn, it moves as that turn ends.",
        `Its turns count while it sleeps: ${names.map((n, i) => `${n} on its ${nth(i)}${i === 0 ? " turn" : ""}`).join(", ")}, then round again.`,
        ...does(order),
      ];
    }
    if (t.is === "dial") {
      return [
        `Its moves stand in a ring: ${round}.`,
        `Your first turn starts on ${names[0]}, your next on ${names[1]}, and so on round the ring.`,
        "Each card you play turns it to the next move in the ring. It makes the one it shows when you end your turn.",
        ...does(order),
      ];
    }
  }
  return [];
}

export function enemyParts(id: string): readonly OwnPart[] {
  const foe = (game.content.enemies as Readonly<Record<string, EnemyDef | undefined>>)[id];
  const lines = foe === undefined ? [] : movesOf(foe);
  const dark = (alone: boolean) => Object.values(game.content.cases).find((c) => c.mech?.["foes"] !== undefined && c.enemies.some((e) => e.enemy === id) && (c.enemies.length === 1) === alone)?.mech!["foes"] as Room | undefined;
  const [one, more] = [dark(true)?.dark, dark(false)?.dark];
  const starts = one === undefined || more === undefined ? `it starts with ${one ?? more} Flame.` : `it starts with ${more} Flame, or ${one} where no other foe stands with it.`;
  return [
    ...(lines.length === 0 ? [] : [{ title: "What it does", lines, place: "moves" } as const]),
    ...(one === undefined && more === undefined ? [] : [{ title: "In the dark", lines: [`While your lantern is dark, ${starts}`] }]),
  ];
}
