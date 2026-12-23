/// <reference path="../play.d.ts" />
// The game's own two players, for the harness: a state of a run in, the next key out.
// `looks` fights three turns ahead and takes what lies there, like a newcomer. `knows` fights the same and builds one of the plans of play/grid/players/plans.mjs.
import { fight, run } from "../content/index.ts";
import { says } from "../play/grid/players/captain.mjs";
import { player } from "../play/grid/players/who.mjs";
import type { Run } from "../play/run/road.mjs";
import { sailor } from "../play/run/sailor.mjs";

/** A whole turn or a whole stop is thought out at once and given key by key. */
const pilot = (plan: string) => (_seed: number) => {
  const sails = sailor(run, fight, plan);
  const plays = player("looks");
  let keys: string[] = [];
  return (s: Run): string => {
    if (keys.length === 0) keys = s.place === "fight" && s.fight !== null ? (fight.CAPTAIN_OF[s.fighting ?? ""] ? [...says(fight, s.fight)] : [...plays(s.fight), "end"]) : [...sails.keys(s)];
    return keys.shift()!;
  };
};
export const pilots = { looks: pilot("any"), knows: pilot("knows") };
