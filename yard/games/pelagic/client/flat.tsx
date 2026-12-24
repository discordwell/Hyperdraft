import type { Drawn } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { subjectOf } from "../skin/cast.ts";
import { homeOf } from "../skin/figures.ts";
import { portrait, profile } from "../skin/profile.ts";
import { figureOf } from "../skin/roster.ts";
import { coast, floor, sea, svg } from "../skin/sea.ts";
import { LIES, herLies } from "../skin/her-lies.ts";
import { HIGH, slope, wideFor } from "../skin/slope.ts";
import { sceneOf } from "../skin/scenes/index.ts";
import { placeArt } from "../skin/map/places.ts";
import { frame as scene } from "../skin/story/frame.ts";
import { stopArt } from "../skin/stops/index.ts";
import { storyArt } from "../skin/story/index.ts";
import { treasure } from "../skin/treasures.ts";
import { frame } from "../skin/unknowns/frame.ts";
import { asSheIs } from "../skin/unknowns/kit.ts";
import { unknownArt } from "../skin/unknowns/index.ts";
import { coloursOf } from "./cards.tsx";
import { SHOTS } from "./later.tsx";
import { DEPTH_OF_ACT } from "./shape.tsx";

const cardWindows = new Map<string, string>();
/** A card's picture, made once: it is asked for at each size a page shows it in, and is the same in all of them. Null while what it is drawn with is still to come (later.tsx `SHOTS`). */
export function cardWindow(id: string): string | null {
  const colours = coloursOf(id);
  const made = cardWindows.get(id) ?? sceneOf(id, colours) ?? SHOTS.now().it?.windowArt(id, colours) ?? null;
  if (made !== null) cardWindows.set(id, made);
  return made;
}

/** The pictures of these cards that are not made yet, each to be made; false from one that is still to come. */
export const cardWindowsLeft = (ids: readonly string[] = Object.keys(game.content.cards)): readonly (() => boolean)[] => ids.filter((id) => !cardWindows.has(id)).map((id) => () => cardWindow(id) !== null || SHOTS.now().lost);

const plain = (): string => sea("blue") + floor("blue");

/** `~` and a number after a place's key: how much of her arms is without strength there (skin/arms.ts `lostOf`). */
export function drawing(whole: string): Drawn {
  const [key = whole, lost] = whole.split("~");
  if (lost !== undefined) {
    const of = asSheIs(Number(lost), () => drawing(key));
    return size => asSheIs(Number(lost), () => of(size));
  }
  if (/^bg[./]/.test(key)) return size => svg(size, 1600, 800, coast(key));
  const id = key.slice(key.indexOf("/") + 1);
  if (key.startsWith("card/") && Object.hasOwn(game.content.cards, id)) {
    return size => svg(size, 1600, 800, cardWindow(id) ?? plain());
  }
  if (key.startsWith("relic/") && Object.hasOwn(game.content.relics, id)) {
    return size => svg(size, 100, 100, treasure(id), "xMidYMid meet");
  }
  const told = key.startsWith("panel/") ? storyArt(id) : undefined;
  if (told !== undefined) return size => svg(size, scene.w, scene.h, told, "xMidYMid slice");
  const met = key.startsWith("met/") ? unknownArt(id) : undefined;
  if (met !== undefined) return size => svg(size, frame.w, frame.h, met, "xMinYMid slice");
  const place = key.startsWith("stop/") ? stopArt(id) : undefined;
  if (place !== undefined) {
    return size => {
      const { w, h, body } = place(size);
      return svg(size, w, h, body, "xMidYMid slice");
    };
  }
  const at = key.startsWith("place/") ? placeArt(id) : undefined;
  if (at !== undefined) return () => at;
  const map = /^map\/act([123])(?:_(.+))?$/.exec(key);
  if (map) {
    const n = Number(map[1]);
    return size => {
      const wide = wideFor(size.w, size.h);
      return svg(size, wide, HIGH, slope(n, DEPTH_OF_ACT[n]!, map[2], wide));
    };
  }
  const fell = /^her\/fell_([123])$/.exec(key);
  if (fell) return size => svg(size, LIES.w, LIES.h, herLies(DEPTH_OF_ACT[Number(fell[1])]!), "xMidYMid meet");
  // A foe by its id and one of hers by its card, for who knows no figure's name (the wiki's pages; a lost run's, ended.tsx).
  const figure = /^(enemy|among)\//.test(key) ? subjectOf(figureOf("foe", id)) : key.startsWith("crew/") ? subjectOf(figureOf("follower", id)) : key.includes("/") ? null : subjectOf(key);
  if (figure) {
    const { id, flip } = figure;
    const act = homeOf(id);
    return size => {
      const art = profile(id, act, true);
      const height = Math.min(size.h, size.w * art.h / art.w);
      const among = key.startsWith("among/");
      const body = portrait(id, act, size.w / 2, among ? size.h / 2 : size.h - height / 2, size.w, size.h, flip, 0, undefined, true);
      return svg(size, size.w, size.h, body, among ? "xMidYMid meet" : "xMidYMax meet");
    };
  }
  return size => svg(size, 1600, 800, plain());
}
