import type { Drawn } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { subjectOf } from "../skin/cast.ts";
import { homeOf } from "../skin/figures.ts";
import { portrait, profile } from "../skin/profile.ts";
import { figureOf } from "../skin/roster.ts";
import { coast, floor, intro, sea, slope, svg } from "../skin/sea.ts";
import { treasure } from "../skin/treasures.ts";
import { frame } from "../skin/unknowns/frame.ts";
import { unknownArt } from "../skin/unknowns/index.ts";
import { windowArt } from "../skin/windows.ts";
import { coloursOf } from "./cards.tsx";
import { DEPTH_OF_ACT } from "./shape.tsx";

export function drawing(key: string): Drawn {
  if (/^bg[./]/.test(key)) return size => svg(size, 1600, 800, coast(key));
  const id = key.slice(key.indexOf("/") + 1);
  if (key.startsWith("card/") && Object.hasOwn(game.content.cards, id)) {
    return size => svg(size, 1600, 800, windowArt(id, coloursOf(id)));
  }
  if (key.startsWith("relic/") && Object.hasOwn(game.content.relics, id)) {
    return size => svg(size, 100, 100, treasure(id), "xMidYMid meet");
  }
  const panel = /^panel\/intro_([123])$/.exec(key);
  if (panel) return size => svg(size, 1600, 1000, intro(Number(panel[1])), "xMidYMid slice");
  const met = key.startsWith("met/") ? unknownArt(id) : undefined;
  if (met !== undefined) return size => svg(size, frame.w, frame.h, met, "xMinYMid slice");
  const map = /^map\/act([123])$/.exec(key);
  if (map) {
    const n = Number(map[1]);
    return size => svg(size, 1024, 1400, slope(n, DEPTH_OF_ACT[n]!));
  }
  // A foe by its id, for who knows no figure's name (the wiki's pages).
  const figure = key.startsWith("enemy/") ? subjectOf(figureOf("foe", id)) : key.includes("/") ? null : subjectOf(key);
  if (figure) {
    const { id, flip } = figure;
    const act = homeOf(id);
    return size => {
      const art = profile(id, act, true);
      const height = Math.min(size.h, size.w * art.h / art.w);
      const body = portrait(id, act, size.w / 2, size.h - height / 2, size.w, size.h, flip, 0, undefined, true);
      return svg(size, size.w, size.h, body, "xMidYMax meet");
    };
  }
  return size => svg(size, 1600, 800, sea("blue") + floor("blue"));
}
