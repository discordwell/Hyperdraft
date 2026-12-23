// The pictures of the story that comes next, fetched while the map is up, so that each is on its page as the page is there.

import { game } from "../../content/index.ts";
import { brokeFlag } from "../../content/story.ts";
import { imageOf } from "../stage/fetched.ts";
import { pictureOf } from "./page.tsx";

/** What is told on the rest of this act's road and after its boss. */
function told(act: number, boss: string): readonly string[] {
  const { acts, map } = game.content, last = acts[act - 1]?.ending ?? [];
  const ways = (map?.scenes ?? []).filter((s) => (s.act as number) === act + 1 || ((s.act as number) === act && s.row > 0)).flatMap((s) => s.panels);
  return [...ways, ...last].flatMap((slot) => {
    const his = slot.filter((v) => v.when.some((w) => w.cond === "flag" && w.flag === brokeFlag(boss)));
    return (his.length > 0 ? his : slot).map((v) => v.panel);
  });
}

export function fetchStory(act: number, boss: string): void {
  for (const panel of new Set(told(act, boss))) {
    const url = pictureOf(panel);
    if (url !== undefined) void imageOf(url).decode().catch(() => undefined);
  }
}
