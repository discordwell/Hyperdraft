// Act 3's tuned numbers (Her Mark 5: health a fifth more, fdf47a13c; hits a quarter more, 26053ac6d). The independent
// check (2026-12-12) planted each one back and five hits and eight health numbers stayed green: no test held them. Each
// was read on the reference's Hard runs (yard/notes/her-mark-5-changes.tsv); a change to one is a tuning change, read
// again before it lands.

import { describe, expect, it } from "vitest";
import type { Effect, EnemyDef } from "@yard/core";
import { noir } from "../src/index.ts";

const enemy = (id: string): EnemyDef => noir.content.enemies[id as keyof typeof noir.content.enemies]!;

/** The attack an action of an enemy's pattern makes: its number and how many times. */
function hitOf(id: string, action: string): readonly [number, number] {
  const a = enemy(id).pattern.actions.find((x) => x.id === action);
  if (a === undefined) throw new Error(`${id} has no action ${action}`);
  const at = (a.effect as Effect).find((op) => op.op === "attack");
  if (at === undefined || at.op !== "attack") throw new Error(`${id}'s ${action} makes no attack`);
  return [at.amount as number, at.times as number];
}

describe("Act 3's enemies hold the numbers the tuning wave set", () => {
  it.each([
    ["lamplighter", 41], ["masked_guest", 38], ["usher", 46], ["chorister", 48], ["hollow_man", 96],
    ["guest_from_below", 31], ["pale_crawler", 50], ["vail", 120], ["penhallow", 144],
  ] as const)("%s has %i health (a fifth more)", (id, hp) => {
    expect(enemy(id).hp).toBe(hp);
  });

  it.each([
    ["lamplighter", "brass_pole", 11, 1], ["usher", "show_you_out", 11, 1], ["chorister", "hymnal", 11, 1], ["hollow_man", "reaches", 15, 1],
    ["guest_from_below", "strikes", 9, 1], ["pale_crawler", "bite_and_bleed", 15, 1], ["graves", "carving_knife", 18, 1], ["vail", "crescendo", 8, 3],
    ["penhallow", "strike_through", 21, 1],
  ] as const)("%s's %s hits %i, %i time(s) (a quarter harder)", (id, action, n, times) => {
    expect(hitOf(id, action)).toEqual([n, times]);
  });
});
