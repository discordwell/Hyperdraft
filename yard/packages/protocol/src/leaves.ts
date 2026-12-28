// What an end of the turn leaves when the player next acts (core mechanic.ts `TurnLeaves`), as the page has it and in words:
// under the ends a fight lists (tell.ts), and beneath what `try` says of one.

import type { HealthLeft, TurnLeaves } from "@yard/core";
import type { Calls, Foe, Leaves, Left } from "./page.ts";
import { only, some } from "./only.ts";

const left = ({ hp, orLess }: HealthLeft): Left => only<Left>({ health: hp, orLess });

/** `foes`: those on the page, whose names it takes. */
export const leavesOf = (l: TurnLeaves, foes: readonly Foe[]): Leaves =>
  only<Leaves>({
    you: only<Leaves["you"]>({ ...left(l.you), falls: l.you.falls, unknown: l.you.unknown, onTheWay: l.you.onTheWay }),
    foes: l.foes.map((f) => only<Leaves["foes"][number]>({ id: f.uid, name: foes.find((x) => x.id === f.uid)?.name ?? f.comes ?? "", ...left(f), falls: f.falls, comes: f.comes === undefined ? undefined : true })),
    won: l.won ? true : undefined,
    also: some(l.also ?? []),
    opens: l.opens,
  });

const health = (x: Left): string => `${x.health}${x.orLess === true ? " or less" : ""}`;

/**
 * "By the time you next act: you have 79 health, Doctor Sulfur has 9." Of the foes, those whose health is another then than it is now. `opens`: with
 * what the next turn starts with. A win heals before you act again, so there it is "After this turn", as the page has it. What becomes of
 * your health on the way stands right after it. Regression (2026-12-26): behind the foes, "On the way it reaches 0" was read of the last of them.
 */
export function leavesTold({ you, foes, won, also, opens }: Leaves, now: readonly Foe[], calls: Calls, more: boolean): string[] {
  const told = foes.flatMap((f) => {
    if (f.falls !== undefined) return [`${f.name} ${{ before: "falls before it acts", after: "falls after it acts", leaves: "is gone", spared: "is spared and goes with you" }[f.falls]}`];
    return f.comes !== true && f.orLess !== true && now.find((x) => x.id === f.id)?.health?.now === f.health ? [] : [`${f.name} has ${health(f)}`];
  });
  const yours = you.falls === true ? "you fall" : you.unknown === true ? `you can't tell your ${calls.health}, for what one of them does is hidden` : `you have ${you.health} ${calls.health}${you.orLess === true ? " or less" : ""}`;
  const parts = you.onTheWay === undefined ? [`${[yours, ...told].join(", ")}.`] : [`${yours}.`, you.onTheWay, ...(told.length === 0 ? [] : [`${told.join(", ")}.`])];
  return [
    [`${won === true ? "After this turn" : "By the time you next act"}: ${parts.join(" ")}`, ...(won === true ? ["That wins the fight."] : []), ...(also ?? [])].join(" "),
    ...(more && opens !== undefined ? [opens] : []),
  ];
}
