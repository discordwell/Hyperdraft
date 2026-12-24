// Who stands on a run's last page: after a loss whoever felled her, over her where she lies, and after a win she herself,
// large and glad, both in the bodies and the place of the fight. That page has the fight's own stage (art.tsx
// `stage.pages`), so the last picture of the fight goes over into it; and out of a save it stands so at once.

import type { Committed, DesignBox, Point, Rect, StageFigure, StageScene } from "../../../packages/shell/src/game.ts";
import type { PageKind } from "../../../packages/shell/src/page.ts";
import { game } from "../content/index.ts";
import { LIFTS, look } from "./art.tsx";
import { topOf } from "./bodies.ts";
import { overHer } from "./counted.ts";
import { KERB_H, PHONE_KERB_H } from "./kerb.tsx";
import { overPictures } from "./over.tsx";
import type { FightLayout, FightPlace, LaidFoe, Model, Shape, SkateObs } from "./shape.tsx";
import { FIG, PLATE, heroArt, pageObs, placeOfFight } from "./shape.tsx";
import { godsHeld, groundOf, laidIn, layoutAt, sceneOf, weightOf } from "./table.tsx";

/** The fight a run ended in: its place, everyone who has a place in its layout, and on a lost run who stands over her. Kept in the save, since the last page's observation holds no fight. */
export type Stood = { readonly place: FightPlace; readonly foes: readonly LaidFoe[]; readonly by: number | null };

/** That of a step that ends the run, else null. */
export function stoodOf(step: Pick<Committed<Shape>, "before" | "after" | "shown">): Stood | null {
  const b = step.before.screen, a = step.after.screen;
  if (b.view !== "encounter" || a.view !== "over") return null;
  const { place, foes } = laidIn(b);
  return { place, foes, by: a.result === "won" ? null : ((overHer(step)?.uid as number | undefined) ?? null) };
}

/** Read back from a save: null for one that names a place or a foe the game no longer has. */
export function stoodRead(raw: unknown): Stood | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { place, foes, by } = raw as Partial<Record<keyof Stood, unknown>>;
  if (typeof place !== "string" || !(place in PLATE) || !Array.isArray(foes) || !(by === null || typeof by === "number")) return null;
  const known = foes.every((f: Partial<LaidFoe> | null) => typeof f?.uid === "number" && typeof f.enemy === "string" && f.enemy in game.content.enemies);
  return known ? { place: place as FightPlace, foes: foes as readonly LaidFoe[], by } : null;
}

/** The part of a last page they stand in, in shares of the page: the middle of them across, and how high they may come. The rest is the words'. */
type Stand = { readonly x: number; readonly tall: number; /** No nearer than so many times what the fight has them at. */ readonly most: number };
const STANDS = { lost: { x: 0.33, tall: 0.7, most: 2 }, won: { x: 0.28, tall: 0.6, most: 3 }, deals: { x: 0.165, tall: 0.54, most: 3 } } as const satisfies Record<string, Stand>;
export type Ending = keyof typeof STANDS;

/** Their feet are so far over the kerb, a share of the page's height. */
const OVER_KERB = 0.035;
/** How long the picture takes to come nearer to them from where the fight left it, ms at Normal. */
export const COMES_NEARER = 900;

/** Where he stands who felled her, at her feet, in the fight's own px: as near to her as he comes to strike. */
function standsOver(l: FightLayout, by: number): { readonly feet: Point; readonly height: number } | null {
  const his = l.foes.find((f) => f.uid === by), { hero } = l;
  if (his === undefined) return null;
  return { height: his.height, feet: { x: Math.min(his.feet.x, hero.feet.x + hero.height * 0.45 + his.height * 0.3), y: hero.feet.y } };
}

/** Everything the last page is laid out by: who stands where in the fight's px, and the part of the fight's picture that fills the page. */
export type Laid = { readonly l: FightLayout; readonly place: FightPlace; readonly hero: { readonly feet: Point; readonly height: number }; readonly him: { readonly uid: number; readonly enemy: string; readonly feet: Point; readonly height: number } | null; readonly part: Rect };

/** What a page that ended so shows of `o`'s last fight. */
export function laidEnd(o: SkateObs, stood: Stood | null, ending: Ending, box: DesignBox): Laid {
  const place = stood?.place ?? placeOfFight(o.run.act, ""), l = layoutAt(box, stood?.foes ?? [], place), { w: W, h: H } = box.size;
  const foe = stood?.foes.find((f) => f.uid === stood.by), at = foe === undefined ? null : standsOver(l, foe.uid), hero = l.hero;
  const him = foe === undefined || at === null ? null : { uid: foe.uid, enemy: foe.enemy, ...at };
  const { x, tall, most } = STANDS[ending], crown = him === null ? hero.height : him.height * (topOf(look.figureArt(him.enemy)) ?? 1);
  const k = Math.min(most, (H * tall) / (ending === "lost" ? Math.max(crown, hero.height) : hero.height));
  const mid = him === null ? hero.feet.x : (hero.feet.x - hero.height * 0.6 + him.feet.x + him.height * 0.35) / 2;
  const foot = H - (box.form === "phone" ? PHONE_KERB_H : KERB_H) - H * OVER_KERB, w = W / k, h = H / k;
  // Never past the picture's edge, above her or to her left.
  return { l, place, hero, him, part: { x: Math.max(0, mid - x * w), y: Math.max(0, hero.feet.y - l.stage.y - foot / k), w, h } };
}

/** How the last page stands: after a win on Hard the boards Wheels lays out take most of it (ui/Again.tsx `useEndingOffer`). */
export const endingAs = (o: SkateObs): Ending => (o.screen.view === "over" && o.screen.result === "lost" ? "lost" : o.run.difficulty === "hard" ? "deals" : "won");

/** The stage of the last page. While the story's pictures lie over it nobody stands there yet: she comes in as they go. */
export function endScene(m: Model, box: DesignBox): StageScene | null {
  const o = pageObs(m);
  if (o?.screen.view !== "over") return null;
  const ending = endingAs(o), { l, place, hero, him, part } = laidEnd(o, m.stood ?? null, ending, box), { stage } = l;
  const local = (p: Point): Point => ({ x: p.x - stage.x, y: p.y - stage.y });
  const lost = ending === "lost", art = heroArt(godsHeld(o.gods)), playing = m.scene < overPictures(m).length;
  const her: StageFigure = { id: lost ? FIG.hero : FIG.won, art, faces: "right", feet: local(hero.feet), height: hero.height, weight: "small", kind: "fighter", dark: false, mood: lost ? { down: 1 } : { glad: 1 }, ...(LIFTS[art] === undefined ? {} : { lifts: LIFTS[art] }) };
  const his = him === null ? null : ({ id: FIG.foe(him.uid), art: look.figureArt(him.enemy), faces: "left", feet: local(him.feet), height: him.height, weight: weightOf(him.enemy), kind: "fighter", dark: false } satisfies StageFigure);
  const figures = playing ? [] : his === null ? [her] : [her, his];
  return {
    rect: stage,
    backdrop: PLATE[place],
    figures,
    acting: null,
    bandTop: null,
    below: Math.max(0, box.size.h - stage.y - stage.h),
    ground: groundOf(l, place),
    ...(lost ? { quiet: { alive: figures.map((f) => f.id) } } : {}),
    ...(playing ? {} : { shot: { part, who: figures.map((f) => f.id), stands: true, over: lost ? COMES_NEARER : 0 } }),
  };
}

/** The scene of each page the stage stands on (laid.tsx `Views.stage`). */
export const stageScene = (m: Model, box: DesignBox, page: PageKind = "fight"): StageScene | null => (page === "ending" ? endScene(m, box) : sceneOf(m, box));
