// Grammar helpers for rendered text (wiki-and-executable-rules R1).
// Unit: operations and text (U2).

import { notImplemented } from "../todo.ts";

/** "1 card", "2 cards". */
export function plural(n: number, one: string, many: string): string {
  return notImplemented("plural");
}

/** "a", "a and b", "a, b and c". */
export function andList(items: readonly string[]): string {
  return notImplemented("andList");
}

/** "a", "a or b", "a, b or c". */
export function orList(items: readonly string[]): string {
  return notImplemented("orList");
}

/** "once", "twice", "3 times". */
export function times(n: number): string {
  return notImplemented("times");
}

/** Upper-cases the first letter and ends with a period: "deal 6 damage" -> "Deal 6 damage." */
export function sentence(clause: string): string {
  return notImplemented("sentence");
}
