// Who stands on a run's last page: after a loss whoever felled her, over her where she lies, and after a win she herself,
// large and glad, both in the bodies and the place of the fight. That page has the fight's own stage (art.tsx
// `stage.pages`), so the last picture of the fight goes over into it; and out of a save it stands so at once.

import type { Committed, DesignBox, Point, Rect, StageFigure, StageScene } from "../../../packages/shell/src/game.ts";
import type { PageKind } from "../../../packages/shell/src/page.ts";
import { game } from "../content/index.ts";
import { foe as foeId } from "../content/keys.ts";
import { BUILT, LIFTS, look } from "./art.tsx";
import { topOf } from "./bodies.ts";
import { overHer } from "./counted.ts";
import { KERB_H, PHONE_KERB_H } from "./kerb.tsx";
import type { LastPicture } from "./last.tsx";
import { leftStanding } from "./last.tsx";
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

/** The part of a last page they stand in, in shares of the page: the middle of them across, how wide they may be together, and how high they may come. The rest is the words'. */
type Stand = { readonly x: number; readonly wide: number; readonly tall: number; /** No nearer than so many times what the fight has them at. */ readonly most: number };
/** `apart`: a run lost to one who stands where he stood, across the place from her: the picture has the whole page, and the words are over her. */
const STANDS = {
  lost: { x: 0.32, wide: 0.56, tall: 0.72, most: 2.2 },
  apart: { x: 0.5, wide: 0.94, tall: 0.8, most: 1.5 },
  won: { x: 0.28, wide: 0.5, tall: 0.6, most: 3 },
  deals: { x: 0.165, wide: 0.3, tall: 0.54, most: 3 },
} as const satisfies Record<string, Stand>;
export type Ending = Exclude<keyof typeof STANDS, "apart">;

/** Their feet are so far over the kerb, a share of the page's height. */
const OVER_KERB = 0.035;
/** How long the picture takes to come nearer to them from where the fight left it, ms. */
export const COMES_NEARER = 900;
/** What of the page each of them takes, in their own heights from where their feet stand: she lies on her back behind it, or stands on it. */
const TAKES = { lies: [1.6, 0.3], stands: [0.55, 0.55] } as const;
/** Whoever stands over her has his middle so far from where she stood, a share of his height, as the fight's last picture has him (the shell's stage/director.ts `STANDS_OVER`). */
const OVER_HER = 0.3;
/** With so much of the page between them he stands apart from her. */
const APART = 0.2;

type Standing = { readonly feet: Point; readonly height: number };
/** Everything the last page is laid out by: who stands where in the fight's px, and the part of the fight's picture that fills the page. */
export type Laid = {
  readonly l: FightLayout;
  readonly place: FightPlace;
  readonly hero: Standing;
  readonly him: (Standing & { readonly uid: number; readonly enemy: string; /** Over her, or in the place he had. */ readonly over: boolean }) | null;
  readonly part: Rect;
  readonly apart: boolean;
  /** The fight's last picture, where this page comes straight out of it. */
  readonly last: LastPicture | null;
};

/** What a page that ended so shows of the last fight. */
export function laidEnd(m: Pick<Model, "obs" | "shown" | "stood" | "ends">, ending: Ending, box: DesignBox): Laid {
  const stood = m.stood ?? null, act = pageObs(m)?.run.act ?? 1, place = stood?.place ?? placeOfFight(act, ""), l = layoutAt(box, stood?.foes ?? [], place), { w: W, h: H } = box.size, { hero } = l;
  const last = ending === "lost" && m.ends?.how === "lost" ? leftStanding() : null;
  const at = l.foes.find((f) => (last?.him == null ? f.uid === stood?.by : FIG.foe(f.uid) === last.him.who)), enemy = stood?.foes.find((f) => f.uid === at?.uid)?.enemy;
  const him = at === undefined || enemy === undefined ? null : { uid: at.uid, enemy, height: at.height, ...cameTo(at, hero, enemy, last) };
  const lies = ending === "lost", [back, fore] = TAKES[lies ? "lies" : "stands"], from = hero.feet.x - back * hero.height;
  const to = Math.max(hero.feet.x + fore * hero.height, him === null ? 0 : him.feet.x + TAKES.stands[1] * him.height);
  const apart = him !== null && him.feet.x - TAKES.stands[0] * him.height - hero.feet.x > W * APART;
  // He may stand lower than she, on the floor before what she rode on.
  const low = Math.max(hero.feet.y, him?.feet.y ?? 0), top = Math.min(hero.feet.y - hero.height * (lies ? 0.6 : 1), him === null ? low : him.feet.y - him.height * (topOf(look.figureArt(him.enemy)) ?? 1));
  const { x, wide, tall, most } = STANDS[apart ? "apart" : ending], k = Math.max(1, Math.min(most, (H * tall) / (low - top), (W * wide) / (to - from))), w = W / k, h = H / k;
  const foot = H - (box.form === "phone" ? PHONE_KERB_H : KERB_H) - H * OVER_KERB;
  // Never past the picture's edge.
  return { l, place, hero, him, apart, last, part: { x: Math.min(W - w, Math.max(0, (from + to) / 2 - x * w)), y: Math.max(0, low - foot / k), w, h } };
}

/** Where he stands who felled her: where the fight's last picture has him, or as that would have him: over her, but for one that has no legs. */
function cameTo(his: Standing, hero: Standing, enemy: string, last: LastPicture | null): { readonly feet: Point; readonly over: boolean } {
  const { y } = his.feet, stays = { feet: his.feet, over: false };
  if (last !== null) {
    const x = last.him === null ? his.feet.x : hero.feet.x + ((last.him.feet.x - last.her.feet.x) * hero.height) / last.her.height;
    return Math.abs(x - his.feet.x) < 1 ? stays : { feet: { x, y }, over: true };
  }
  return BUILT.has(look.figureArt(enemy)) ? stays : { feet: { x: Math.min(his.feet.x, hero.feet.x + OVER_HER * his.height), y }, over: true };
}

/** How the last page stands: after a win on Hard the boards Wheels lays out take most of it (ui/Again.tsx `useEndingOffer`). */
export const endingAs = (o: SkateObs): Ending => (o.screen.view === "over" && o.screen.result === "lost" ? "lost" : o.run.difficulty === "hard" ? "deals" : "won");

/** The stage of the last page. While the story's pictures lie over it nobody stands there yet: she comes in as they go. */
export function endScene(m: Model, box: DesignBox): StageScene | null {
  const o = pageObs(m);
  if (o?.screen.view !== "over") return null;
  const ending = endingAs(o), { l, place, hero, him, part, last } = laidEnd(m, ending, box), { stage } = l;
  const local = (p: Point): Point => ({ x: p.x - stage.x, y: p.y - stage.y });
  const lost = ending === "lost", art = heroArt(godsHeld(o.gods)), playing = m.scene < overPictures(m).length;
  const her: StageFigure = { id: lost ? FIG.hero : FIG.won, art, faces: "right", feet: local(hero.feet), height: hero.height, weight: "small", kind: "fighter", dark: false, mood: lost ? { down: 1 } : { glad: 1 }, ...(LIFTS[art] === undefined ? {} : { lifts: LIFTS[art] }) };
  const his = him === null ? null : ({ id: FIG.foe(him.uid), art: look.figureArt(him.enemy), faces: "left", feet: local(him.feet), height: him.height, weight: weightOf(him.enemy), kind: "fighter", dark: false, ...(him.over ? { over: true } : {}), ...(him.enemy === VELVET ? { mood: { cold: 1 } } : {}) } satisfies StageFigure);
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
    ...(playing ? {} : { shot: { part, who: figures.map((f) => f.id), stands: true, over: last === null ? 0 : COMES_NEARER } }),
  };
}

/** Whose breath is seen, as in her fight. */
const VELVET: string = foeId("velvet");

/** The scene of each page the stage stands on (laid.tsx `Views.stage`). */
export const stageScene = (m: Model, box: DesignBox, page: PageKind = "fight"): StageScene | null => (page === "ending" ? endScene(m, box) : sceneOf(m, box));
