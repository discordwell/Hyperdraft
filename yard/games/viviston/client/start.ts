// Her as she sets out, for the pages that stand outside a run: the title, and the first of the two last pictures.

import { book } from "../content/game.ts";
import type { CardInDeck } from "../rules/types.ts";
import type { Body } from "./her.ts";

const { start } = book.numbers;
export const ARM_KIND = "plain";
/** `other`: the parts that another way of setting out gives her besides (content/starts.ts). */
export const startBody = (other: readonly string[] = []): Body => ({
  deck: [...book.starter, ...other].map((id, i): CardInDeck => ({ uid: `s${i}`, id, level: 0, way: null, from: "start" })),
  people: [], arms: Array.from({ length: start.arms }, () => ARM_KIND), containers: start.containers, racks: start.racks,
});
export const STARTER_BODY = startBody();
