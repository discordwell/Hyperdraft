// A line no reader has read: the reader stage answered every line of a game's route, then a line was put in before the
// last one. The changed line and every line after it on the route (what precedes them changed) have no verdict, and
// the gate must fail them without calling a reader.

import type { Plant } from "../../checks/types.ts";
import { plantedRoute, readBy, told } from "./base.ts";

const plant: Plant = {
  id: "words.cold-read-unread",
  rows: ["B5.21-words"],
  what: "a line put in after the reader stage ran, before the route's last line, with no answer on file for either",
  async make(game, ctx) {
    const first = told("first", "Two fellas went up an hour ago. Said they were her cousins.");
    const last = told("last", "Came back down without her, the both of them.");
    const { ctx: planted, g } = await plantedRoute(ctx, plant.id, [first, last]);
    const read = await readBy(planted, g);
    const added = told("added", "I told them she was out. They went up anyway.");
    const lines = g.route.lines;
    return { game, ctx: { ...read, words: { ...g, route: { ...g.route, lines: [...lines.slice(0, -1), added, lines.at(-1)!] } } } };
  },
};

export default plant;
