// What UNDO says it takes back: the action's own name (@yard/protocol `spokenName`), told as done. "Buy Kickflip for 50"
// is "Kickflip bought". An action named in some other way is said by its name.

import type { Action, Observation } from "@yard/core";
import { cardLabel } from "@yard/core";

const DONE: readonly (readonly [RegExp, string])[] = [
  [/^Buy (.+) for .+$/, "$1 bought"],
  [/^Take (.+)$/, "$1 taken"],
  [/^Remove (.+?)(?: for \S+)?$/, "$1 removed"],
  [/^Upgrade (.+)$/, "$1 upgraded"],
  [/^Make a second (.+)$/, "$1 copied"],
  [/^Let (.+) go$/, "$1 let go"],
  [/^Leave behind: (.+?)(?:, for .+)?$/, "$1 left behind"],
  [/^Skip the card(?: for .+)?$/, "card skipped"],
  [/^Leave the shop$/, "shop left"],
  [/^Finish studying$/, "study ended"],
  [/^Play (.+)$/, "$1 played"],
  [/^Follow (.+)$/, "$1 followed"],
];

/** `key`, an action of kind `t` named `said`, as what UNDO takes back, `before` the page it was chosen on. */
export function takenBack(before: Observation, t: Action["t"], key: string, said: string): string {
  if (t === "endTurn" && before.screen.view === "encounter") return `the end of turn ${before.screen.turn}`;
  if (before.screen.view === "board") {
    const { caller, door } = before.screen;
    // Whoever calls or stands at the door has his page for what it costs: here, what was chosen.
    const way = caller?.ways.find((w) => w.key === key);
    if (way !== undefined) return `${caller!.name}: ${way.label}`;
    if (door?.key === key) return `${door.relic?.name ?? (door.card === undefined ? door.gets : cardLabel(door.card))} bought`;
  }
  const is = DONE.find(([name]) => name.test(said));
  return is === undefined ? said : said.replace(is[0], is[1]);
}
