// A hand and what it holds are one to whoever plays, and no word on the board is cut.

import { expect, test } from "vitest";
import { effect, taken } from "../client/fight/drag.ts";
import { UNDER, whole } from "../client/fight/ink.ts";
import { rules } from "../client/fight/rules.ts";
import type { Fight, Hand, Move } from "../client/fight/seam.ts";
import { moveOf } from "../client/fight/seam.ts";
import { PARTS } from "../content/cards.ts";
import { keys } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { K, board } from "./board.ts";

const moves = (s: State): Move[] => keys(K, s).flatMap((k) => moveOf(k) ?? []);
const pull = (s: State, id: string, to: string | null): string | undefined => taken(s as unknown as Fight, moves(s), id).moves.find((m) => m.to === to)?.key;
const does = (s: State, key: string): string => { const f = s as unknown as Fight, it = rules.tries(f, key); return effect(moveOf(key) as Move, f, it, rules.ends(it.state), rules); };

test("a hand that holds a container, brought to a ship, throws it, as the container does", () => {
  const s = board({ hand: ["sling", "palm"], foes: ["picket"], crates: 1, on: { a0: "c0" } });
  expect(pull(s, "a0", "f1")).toMatch(/^throw:c0:f1/);
  expect(pull(s, "c0", "f1")).toBe(pull(s, "a0", "f1"));
  expect(does(s, pull(s, "a0", "f1") as string)).toMatch(/^Throw: 36 to \d+$/);
  // Its own place is where it lets go, and the only one.
  expect(taken(s as unknown as Fight, moves(s), "a0").moves.filter((m) => m.verb === "drop").map((m) => m.to)).toEqual([null]);
  expect(does(s, "drop:a0")).toBe("Lets go");
});

test("an empty hand does what it does itself", () => {
  const s = board({ hand: ["palm"], foes: ["picket"] }), it = taken(s as unknown as Fight, moves(s), "a0");
  expect(it.id).toBe("a0");
  expect(it.moves.every((m) => m.who === "a0")).toBe(true);
  expect(does(s, "grab:a0:f1")).toMatch(/^Holds: 3 of \d+$/);
});

test("the words under a hand are whole sentences, for every part grown every way, with seven hands", () => {
  const wide = (1728 * 0.62) / 7 - 12, lines = (text: string, px: number): string[] => {
    const out: string[] = [];
    let line = "";
    for (const w of text.split(" ")) { const more = line === "" ? w : `${line} ${w}`; if (more.length * px * 0.52 > wide && line !== "") { out.push(line); line = w; } else line = more; }
    return [...out, line];
  };
  for (const id of Object.keys(PARTS)) for (const way of [null, "own", "metal", "both"] as const) {
    const text = rules.words({} as Fight, { card: id, way } as unknown as Hand), it = whole(text, UNDER, lines), shown = it.lines.join(" ");
    if (shown === text) continue;
    const some = shown.slice(0, -2);
    expect(shown.endsWith(" …"), `${id} ${way}: ${shown}`).toBe(true);
    expect(text.startsWith(some) && /[.!?]$/.test(some), `${id} ${way}: ${shown}`).toBe(true);
  }
});
