// Whoever falls last lies where he fell until the page after the fight has him (as asked, 2026-12-24: "no field that stands
// empty for 0.6 s and then has them lying there again"). The last blow throws him to where that page lays him (slabs.tsx),
// so neither he nor the ground under him changes as it turns, and what the fight pays comes out of him there (won.tsx `usePay`).

import type { DesignBox, Rect, StageScene } from "../../../packages/shell/src/game.ts";
import { TEXT_MORE } from "../../../packages/shell/src/theme/text.ts";
import { lessonOf } from "../content/lesson.ts";
import { look } from "./art.tsx";
import { boardScene } from "./next-board.ts";
import { phonePlacesWon } from "./phone/views.tsx";
import type { CourseScene, LiesAt } from "./plan.ts";
import { foeFigure, type DelveObs, type Model } from "./shape.tsx";
import { hangsOf } from "./skin/rock.ts";
import { unitOf } from "./skin/rooms.ts";
import { encounterOf, sceneOf, type FightLayout } from "./table.tsx";
import { edgeOf, fellOn } from "./slabs.tsx";
import { placesWon, rewardParts } from "./views.tsx";

/** Whether the step whose replay a page shows wins its fight and goes to the page after it. */
const wins = (m: Model): boolean => m.shown?.inner.screen.view === "encounter" && m.obs?.inner.screen.view === "reward";

const places = new WeakMap<DelveObs, { readonly of: string; readonly lies: LiesAt | null }>();
/** Where he lies on the page after the fight, in the Work that wins it; null in any other, and where nobody lies there: a board of the lesson has no such page. */
export function liesAfter(m: Model, box: DesignBox): LiesAt | null {
  if (!wins(m) || lessonOf(m.obs!.inner.run) !== null) return null;
  const o = m.obs!, there: Model = { ...m, shown: null }, fell = fellOn(there), of = `${box.form}:${box.size.w}:${box.size.h}:${m.shell.settings.text}`, had = places.get(o);
  if (fell === null) return null;
  if (had?.of === of) return had.lies;
  const p = box.form === "phone" ? phonePlacesWon(there, o, box.size) : placesWon(box.size, fell, rewardParts(there), o.face !== undefined, TEXT_MORE[there.shell.settings.text]);
  const lies = p.lies.tall === 0 ? null : { ...p.lies, art: look.figureArt(fell.enemy), edge: edgeOf(p) };
  places.set(o, { of, lies });
  return lies;
}

/**
 * The fight's stage, and on it where the last to fall will lie: over the cards of the row, which stand before him. On a phone, whose
 * page has him lower than that, he falls onto the row. Regression (2026-12-24): he lay over it, and went down 50 px as the page turned.
 */
export function stageOf(m: Model, box: DesignBox): StageScene | null {
  const scene = sceneOf(m, box) as CourseScene | null;
  if (scene !== null && lessonOf(m.obs!.inner.run) !== null) return boardScene(scene, m, box, wins(m));
  const lies = scene === null ? null : liesAfter(m, box);
  return scene === null || lies === null ? scene : ({ ...scene, lies: { ...lies, x: lies.x - scene.rect.x, y: box.form === "phone" ? lies.y - scene.rect.y : Math.min(lies.y - scene.rect.y, scene.row - unitOf(scene.rect)) } } as CourseScene);
}

/** So much of his height he lies over the line his feet stood on, at most: his legs, and his shadow. */
const LEGS = 0.2;
/** How many texels of the ground under the stage are painted: as far down as he lies, with what of him hangs over the edge, under the cards of the row. It ended over the row's marks, and on a phone cut him off at the back (seen on film, 2026-12-24). */
export function underRows(stage: Rect, lies: LiesAt): number {
  const unit = unitOf(stage), tall = Math.round(lies.tall / unit);
  return Math.ceil((lies.y - stage.y - stage.h) / unit + Math.max(tall * LEGS, hangsOf({ ...lies, tall })));
}

/** The page's own part of him as the fight is won: the picture of the ground under the stage, over which he lies (skin/theatre.tsx draws him there), on a phone over the cards of the row too, onto which he falls, and where the pay comes out of him, or up from where he stood if he left. */
export function LastFell({ m, box, l }: { readonly m: Model; readonly box: DesignBox; readonly l: FightLayout }) {
  if (!wins(m)) return null;
  const unit = unitOf(l.stage), top = l.stage.y + l.stage.h, w = Math.ceil(l.stage.w / unit), lies = liesAfter(m, box), h = lies === null ? 0 : underRows(l.stage, lies);
  const fell = fellOn({ ...m, shown: null }), line = encounterOf(m.shown!.inner)?.enemies, he = fell === null ? line?.at(-1) : line?.find((e) => e.enemy === fell.enemy), stood = l.figures.find((f) => he !== undefined && f.id === foeFigure(he.uid as unknown as number));
  const at = lies ?? (stood === undefined ? null : { ...stood.feet, tall: stood.height });
  return (
    <>
      {h > 0 && <canvas data-under-stage="" aria-hidden="true" width={w} height={h} style={{ position: "absolute", left: l.stage.x, top, width: w * unit, height: h * unit, imageRendering: "pixelated", pointerEvents: "none", ...(box.form === "phone" ? { zIndex: 6 } : {}) }} />}
      {at !== null && <span data-fell={fell?.enemy ?? "nobody"} aria-hidden="true" style={{ position: "absolute", left: at.x - GOLD / 2, top: at.y - at.tall * FROM - GOLD / 2, width: GOLD, height: GOLD, pointerEvents: "none" }} />}
    </>
  );
}
/** The pay comes out of the middle of him as he lies, so much of his height over the ground, as large as its mark on her plate. */
const FROM = 0.22, GOLD = 20;
