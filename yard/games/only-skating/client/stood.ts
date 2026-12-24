// Who stands on a run's last page: after a loss whoever felled her, over her where she lies, and after a win she herself,
// large and glad, both in the bodies and the place of the fight. That page has the fight's own stage (art.tsx
// `stage.pages`), so the last picture of the fight goes over into it; and out of a save it stands so at once.

import type { DesignBox, Point, Rect, StageFigure, StageScene } from "../../../packages/shell/src/game.ts";
import type { PageKind } from "../../../packages/shell/src/page.ts";
import { foe as foeId } from "../content/keys.ts";
import { LIFTS, look } from "./art.tsx";
import { topOf, whoseBody } from "./bodies.ts";
import { kerbH } from "./kerb.tsx";
import type { LastPicture } from "./last.tsx";
import { leftStanding } from "./last.tsx";
import { overPictures } from "./over.tsx";
import type { FightLayout, FightPlace, Model, SkateObs } from "./shape.tsx";
import { FIG, PLATE, heroArt, pageObs, placeOfFight } from "./shape.tsx";
import { godsHeld, groundOf, layoutAt, sceneOf, spanOf, weightOf } from "./table.tsx";

/** The part of a last page they stand in, in shares of the page: the middle of them across, how wide they may be together, and how high they may come. The rest is the words'. */
type Stand = { readonly x: number; readonly wide: number; readonly tall: number; /** No nearer than so many times what the fight has them at: a phone's fight has them smaller. */ readonly most: { readonly desk: number; readonly phone: number } };
/** `beside`: a run lost to one who stayed across the place from her: she lies at his foot there, and the words are over her. */
const STANDS = {
  lost: { x: 0.32, wide: 0.56, tall: 0.72, most: { desk: 2.2, phone: 3.9 } },
  beside: { x: 0.68, wide: 0.6, tall: 0.78, most: { desk: 2.2, phone: 3.9 } },
  won: { x: 0.28, wide: 0.5, tall: 0.57, most: { desk: 3, phone: 5.5 } },
  deals: { x: 0.165, wide: 0.3, tall: 0.54, most: { desk: 3, phone: 5.5 } },
} as const satisfies Record<string, Stand>;
export type Ending = Exclude<keyof typeof STANDS, "beside">;

/** Their feet are so far over the kerb, a share of the page's height. */
const OVER_KERB = 0.035;
/** How long the picture takes to come nearer to them from where the fight left it, ms. */
export const COMES_NEARER = 900;
/** What of the page each of them takes, in their own heights from where their feet are: she lies on her back behind them, or stands on them. */
const TAKES = { lies: [1.15, 0.05], stands: [0.55, 0.55] } as const;
/** Whoever stands over her has his middle so far from her feet, a share of his height, as the fight's last picture has him (the shell's stage/director.ts `STANDS_OVER`). */
const OVER_HER = 0.3;
/** So much is left free beside him, a share of his height. */
const BY_HIM = 0.06;
/** With so much between them, in his own heights, he stayed across the place from her: on a phone everybody is smaller and the page is not. */
const APART = 1;
/** She lies so far from the side of one who has no legs, a share of her height. */
const OFF_HIM = 0.08;

type Standing = { readonly feet: Point; readonly height: number };
/** Everything the last page is laid out by: who is where in the fight's px, and the part of the fight's picture that fills the page. */
export type Laid = {
  readonly l: FightLayout;
  readonly place: FightPlace;
  readonly her: Standing;
  readonly him: (Standing & { readonly uid: number; readonly enemy: string; readonly drawn?: string; /** Over her, or in the place he had. */ readonly over: boolean }) | null;
  readonly part: Rect;
  /** He stayed where he stood, and she lies there with him, not where she fell. */
  readonly beside: boolean;
  /** The fight's last picture, where this page goes on from it. */
  readonly last: LastPicture | null;
};

/** What a page that ended so shows of the last fight. */
export function laidEnd(m: Pick<Model, "obs" | "shown" | "stood" | "ends">, ending: Ending, box: DesignBox): Laid {
  const stood = m.stood ?? null, act = pageObs(m)?.run.act ?? 1, place = stood?.place ?? placeOfFight(act, ""), l = layoutAt(box, stood?.foes ?? [], place), { w: W, h: H } = box.size, { hero } = l;
  // Who struck the blow that was seen to end her, before whom the run's last step has for it.
  const struck = m.ends?.how === "lost" ? m.ends.by : stood?.by == null ? null : FIG.foe(stood.by), seen = ending === "lost" ? leftStanding(struck) : null;
  const at = l.foes.find((f) => (seen?.him == null ? f.uid === stood?.by : FIG.foe(f.uid) === seen.him.who)), laid = stood?.foes.find((f) => f.uid === at?.uid), enemy = laid?.enemy;
  // Where the last blow threw her: how far, the stage says.
  const fell: Standing = { feet: { x: hero.feet.x + (seen?.her.thrown ?? 0) * hero.height, y: hero.feet.y }, height: hero.height };
  const him = at === undefined || enemy === undefined ? null : { uid: at.uid, enemy, ...(laid?.drawn === undefined ? {} : { drawn: laid.drawn }), height: at.height, ...cameTo(at, fell, enemy, seen) };
  const beside = him !== null && him.feet.x - fell.feet.x > him.height * APART;
  const her: Standing = beside ? { ...fell, feet: { x: him.feet.x - (hasLegs(him.enemy) ? OVER_HER * him.height : reachOf(him.enemy).left * him.height + OFF_HIM * fell.height), y: him.feet.y } } : fell;
  const lies = ending === "lost", [back, fore] = TAKES[lies ? "lies" : "stands"], from = her.feet.x - back * her.height;
  const to = Math.max(her.feet.x + fore * her.height, him === null ? 0 : him.feet.x + (reachOf(him.enemy).right + BY_HIM) * him.height);
  // He may stand lower than she, on the floor before what she rode on.
  const low = Math.max(her.feet.y, him?.feet.y ?? 0), top = Math.min(her.feet.y - her.height * (lies ? 0.6 : 1), him === null ? low : him.feet.y - him.height * (topOf(look.figureArt(him.enemy)) ?? 1));
  const { x, wide, tall, most } = STANDS[beside ? "beside" : ending], k = Math.max(1, Math.min(most[box.form ?? "desk"], (H * tall) / (low - top), (W * wide) / (to - from))), w = W / k, h = H / k;
  const foot = H - kerbH(box) - H * OVER_KERB;
  // Never past the picture's edge.
  return { l, place, her, him, beside, last: beside ? null : seen, part: { x: Math.min(W - w, Math.max(0, (from + to) / 2 - x * w)), y: Math.max(0, low - foot / k), w, h } };
}

const reachOf = (enemy: string): ReturnType<typeof spanOf> => spanOf(look.figureArt(enemy));
/** Whether he goes on legs, so that he comes to stand over her: one whose body is out of a file does. */
const hasLegs = (enemy: string): boolean => whoseBody(look.figureArt(enemy)) !== null;

/** Where he stands who felled her: over her where his steps end, or where nothing of them is known, and he has legs, as they would; else where he stood. */
function cameTo(his: Standing, fell: Standing, enemy: string, seen: LastPicture | null): { readonly feet: Point; readonly over: boolean } {
  const { y } = his.feet;
  if (seen?.him?.over === true) return { feet: { x: fell.feet.x + ((seen.him.feet.x - seen.her.feet.x) * fell.height) / seen.her.height, y }, over: true };
  return (seen === null || seen.him !== null) && hasLegs(enemy) ? { feet: { x: Math.min(his.feet.x, fell.feet.x + OVER_HER * his.height), y }, over: true } : { feet: his.feet, over: false };
}

/** How the last page stands: after a win on Hard the boards Wheels lays out take most of it (ui/Again.tsx `useEndingOffer`). */
export const endingAs = (o: SkateObs): Ending => (o.screen.view === "over" && o.screen.result === "lost" ? "lost" : o.run.difficulty === "hard" ? "deals" : "won");

/** The stage of the last page. While the story's pictures lie over it nobody stands there yet: she comes in as they go. She is another figure there wherever she is not as the fight left her: that one goes, and she is there. */
export function endScene(m: Model, box: DesignBox): StageScene | null {
  const o = pageObs(m);
  if (o?.screen.view !== "over") return null;
  const ending = endingAs(o), { l, place, her: at, him, beside, part, last } = laidEnd(m, ending, box), { stage } = l;
  const local = (p: Point): Point => ({ x: p.x - stage.x, y: p.y - stage.y });
  const lost = ending === "lost", art = heroArt(godsHeld(o.gods)), playing = m.scene < overPictures(m).length;
  // Where she went on from the fight's last picture she keeps her place: the blow that threw her off it is the stage's own.
  const her: StageFigure = { id: !lost || beside ? FIG.last : FIG.hero, art, faces: "right", feet: local(last === null ? at.feet : l.hero.feet), height: at.height, weight: "small", kind: "fighter", dark: false, mood: lost ? { down: 1 } : { glad: 1 }, ...(LIFTS[art] === undefined ? {} : { lifts: LIFTS[art] }) };
  const his = him === null ? null : ({ id: FIG.foe(him.uid), art: look.figureArt(him.drawn ?? him.enemy), faces: "left", feet: local(him.feet), height: him.height, weight: weightOf(him.enemy), kind: "fighter", dark: false, ...(him.over ? { over: true } : {}), ...(him.enemy === VELVET ? { mood: { cold: 1 } } : {}) } satisfies StageFigure);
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
