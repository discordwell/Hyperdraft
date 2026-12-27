// The pictures of what comes next on the road, fetched while the map is up, so that each is on its page as the page is
// there: what its stops have beside their words, and the story.

import { EVENTS } from "../../content/events.ts";
import { game } from "../../content/index.ts";
import { brokeFlag } from "../../content/story.ts";
import { soon } from "../stage/ahead.ts";
import { filesOf } from "./acted.tsx";
import { pictureOf } from "./page.tsx";
import { madeOf } from "./where.tsx";

/** What is told on the rest of this act's road and after its boss. */
function told(act: number, boss: string): readonly string[] {
  const { acts, map } = game.content, last = acts[act - 1]?.ending ?? [];
  const ways = (map?.scenes ?? []).filter((s) => (s.act as number) === act + 1 || ((s.act as number) === act && s.row > 0)).flatMap((s) => s.panels);
  return [...ways, ...last].flatMap((slot) => {
    // Of what is told by who the boss was, only what is told of this one.
    return slot.filter((v) => v.when.every((w) => w.cond !== "flag" || !w.flag.startsWith(brokeFlag("")) || w.flag === brokeFlag(boss))).map((v) => v.panel);
  });
}

export function fetchRoad(act: number, boss: string): void {
  const events = EVENTS.filter((e) => e.act === act).flatMap((e) => madeOf(e.id)), page = (names: readonly string[]) => names.map(pictureOf);
  soon([...new Set([...events, ...page(["page/rest-1", "page/shop-1", "page/chest-1", "page/chest-shut"]), ...told(act, boss).flatMap(filesOf)])]);
}
