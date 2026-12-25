// An act's seam (the G2 architect, 2026-12-17; story 8, "the seams"; content `ActDef.closing`, `ActDef.opening`, rule
// 186): the act's closing and the next act's opening, told by the step that ends an act (core run/days.ts `endDay`:
// `actEnded`, then `actStarted`, each with its pictures chosen by the run's flags). The core keeps neither on the state
// (ask G2-seam-state), so the slice keeps the step's (`seamOf`, slice.tsx `onStep`) and the page draws its pictures over
// the page the step came to, before the row's scenes (views.tsx `scenesNow`), each in the window with its lines, as a
// row's scene is drawn (the shell's ScenePanel). A frame opened on that step's state keeps the same seam by `seamAt`.
//
// Each line is named by who says it, as a row's scene names it (views.tsx `scenePictures`): a line the content marks as
// narration carries its speaker's name too, with a capital, so his own lines are his.
//
// The unit run, 2026-12-17.
//
// A scene between acts plays by itself the first time this browser comes to it, and from then on the act's end goes
// straight on; THE STORY on the title holds those seen, in the story's order (as asked, 2026-12-23). Seen is gone
// through: one the page was closed on comes again. The run's ending is no part of it, nor what is said in a room.

import type { CaseId, EndingPanel, EndingSlot, Game, RunState } from "../../../packages/core/src/index.ts";
import { panelsOf } from "../../../packages/core/src/index.ts";
import type { Block, IntroScreen, Log } from "../../../packages/shell/src/game.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { BEFORE_LAST } from "../content/act3/index.ts";
import { game } from "../content/index.ts";
import { gameAt } from "./acts.ts";
import type { BeastEvent, BeastObs, Seam } from "./shape.tsx";

const capital = (s: string): string => (s === "" ? s : s[0]!.toUpperCase() + s.slice(1));

/** A cutscene's picture as the page draws a scene's: its picture, and its lines by who says them. */
export const pictureOf = (p: EndingPanel): ScenePicture => ({ picture: p.panel, lines: p.lines.map((l) => ({ by: l.narrated === true ? capital(l.name) : l.name, text: l.says })) });

/**
 * The seam of an act that ended and the act that began, its closing's pictures then its opening's, or null where neither
 * has a picture (nothing to draw).
 */
function seamFrom(ended: number, began: number, name: string, closing: readonly EndingPanel[], opening: readonly EndingPanel[]): Seam | null {
  const panels = [...closing, ...opening];
  return panels.length === 0 ? null : { ended, began, name, closing: closing.length, pictures: panels.map(pictureOf) };
}

/**
 * The act a seam's picture `n` (from 0) belongs to: the act that ended through its closing's pictures, then the act
 * that began. The bar names it as the video's chapter while the picture stands over the page.
 */
export const seamActAt = (seam: Seam, n: number): number => (n < seam.closing ? seam.ended : seam.began);

type Ended = Extract<BeastEvent, { readonly e: "actEnded" }>;
type Started = Extract<BeastEvent, { readonly e: "actStarted" }>;

/** The seam a step's log tells (its `actEnded` and `actStarted` events, in order), or null for a step that ends no act. */
export function seamOf(shown: Log<BeastEvent> | readonly (BeastEvent | Block<BeastEvent>)[]): Seam | null {
  let ended: Ended | null = null;
  let started: Started | null = null;
  const walk = (xs: readonly (BeastEvent | Block<BeastEvent>)[]): void => {
    for (const x of xs) {
      if ("children" in x) walk(x.children);
      else if (x.e === "actEnded" && ended === null) ended = x;
      else if (x.e === "actStarted" && started === null) started = x;
    }
  };
  walk(shown);
  // Narrowed by hand: TypeScript does not follow the assignments inside the closure.
  const e = ended as Ended | null;
  const s = started as Started | null;
  if (e === null && s === null) return null;
  return seamFrom(e?.act ?? s!.act - 1, s?.act ?? e!.act + 1, s?.name ?? "", e?.panels ?? [], s?.panels ?? []);
}

/**
 * The seam that began the act `o` is in, as the step that ended the act before it told it: that act's closing and this
 * act's opening (acts.ts `gameAt`). Null in the first act and once the act's first row is behind him (the run's day is
 * the plan's row plus one). For a frame opened on the step's state (shape.tsx `SEAM_TAG`, Msg `seamAt`). `g`: the game
 * the run is on.
 */
export function seamAt(o: BeastObs | null, g = gameAt(o)): Seam | null {
  if (o === null || o.run.day > 1) return null;
  const acts = g.content.acts;
  const i = acts.findIndex((a) => a.act === o.run.act);
  if (i <= 0) return null;
  const ended = acts[i - 1]!;
  const began = acts[i]!;
  // Only the run's flags and kit are read between fights (core run/flags.ts `runCondition`); the view holds both.
  const run = { flags: o.run.flags, kit: o.run.kit ?? [] } as unknown as RunState;
  const panels = (slots: readonly EndingSlot[] | undefined): EndingPanel[] => panelsOf(g, run, slots ?? []);
  return seamFrom(ended.act, began.act, began.name, panels(ended.closing), panels(began.opening));
}

/**
 * The act the bar's chapter names while a seam's picture stands over the page (the slice's `scene` counts the pictures
 * gone on from), or undefined once the seam is gone through or where none is: the page's own act then.
 */
export function chapterAct(m: { readonly seam?: Seam | null; readonly scene: number }): number | undefined {
  const seam = m.seam ?? null;
  return seam === null || m.scene >= seam.pictures.length ? undefined : seamActAt(seam, m.scene);
}

/**
 * `hp`, his health, as the bar has it: what the heal between the acts gives him is in it once that heal's own page comes,
 * after the seam's pictures (2026-12-24, as asked: nothing of it "under the picture before it").
 */
export function chapterHp(m: { readonly seam?: Seam | null; readonly scene: number; readonly rest: { readonly heal: number; readonly by: unknown } | null; readonly obs: Pick<BeastObs, "run"> | null }, hp: number): number {
  return chapterAct(m) === undefined || m.rest?.by !== "acts" || m.obs === null ? hp : Math.min(hp, m.obs.run.hp - m.rest.heal);
}

/** The pages before one of SCP-3125's two fights (`Local.before`). */
export const beforePictures = (fight: CaseId | null | undefined, g: Game = game): readonly ScenePicture[] => (fight == null ? [] : panelsOf(g, { flags: [], kit: [] } as unknown as RunState, BEFORE_LAST[fight] ?? []).map(pictureOf));

/** A seam's pictures, in order, each with its lines by who says them, as the page draws a scene's. */
export function seamPictures(seam: Seam | null | undefined): readonly ScenePicture[] {
  return seam?.pictures ?? [];
}

/** An act's opening and closing by id, as the bible names them. */
const opens = (act: number): string => `a${act}-open`;
const closes = (act: number): string => `a${act}-close`;
/**
 * The closings of an act that shut in another boss than its first (`SHUT_IN` of its content), each by the picture it opens
 * on, which is its id, with the flags it plays by. Regression (all nine bosses beaten one after another, 2026-12-24): all
 * of an act's closings were seen as one, so whoever had seen one boss shut in never saw the page of another.
 */
const othersClose = (g: Game, act: number) =>
  (g.content.acts.find((a) => a.act === act)?.closing?.[0] ?? []).flatMap(({ when, panel }) => (when.length === 0 ? [] : [{ id: panel.replace("scene/", ""), panel, flags: when.flatMap((c) => (c.cond === "flag" && c.set ? [c.flag] : [])) }]));
/** The closing a seam plays, by id. */
const closeOf = (seam: Seam): string => othersClose(game, seam.ended).find((x) => x.panel === seam.pictures[0]?.picture)?.id ?? closes(seam.ended);

/** The scenes of the seam's pictures, by id. */
const seamScenes = (seam: Seam | null): readonly string[] =>
  seam === null ? [] : [...(seam.closing > 0 ? [closeOf(seam)] : []), ...(seam.pictures.length > seam.closing ? [opens(seam.began)] : [])];

/** A seam without the scenes `seen` holds, or null where none is left. */
export function unseen(seam: Seam | null, seen: readonly string[] = []): Seam | null {
  if (seam === null || !seamScenes(seam).some((id) => seen.includes(id))) return seam;
  const closing = seen.includes(closeOf(seam)) ? [] : seam.pictures.slice(0, seam.closing);
  const opening = seen.includes(opens(seam.began)) ? [] : seam.pictures.slice(seam.closing);
  return closing.length + opening.length === 0 ? null : { ...seam, closing: closing.length, pictures: [...closing, ...opening] };
}

/** The scenes of the row the run has come to (core `MapView.scenes`), but those `seen` holds and those with nothing to show in this run. */
export const rowScenes = (o: Pick<BeastObs, "run"> | null, seen: readonly string[] = []) => (o?.run.map?.scenes ?? []).filter((x) => x.panels.length > 0 && !seen.includes(x.id));

/** What plays between acts now, `seam` first: how many pictures, and the scenes they are of. */
export function playing(seam: Seam | null, o: BeastObs | null, seen: readonly string[] = []): { readonly pictures: number; readonly ids: readonly string[] } {
  const rows = rowScenes(o, seen);
  return { pictures: seamPictures(seam).length + rows.reduce((n, x) => n + x.panels.length, 0), ids: [...seamScenes(seam), ...rows.map((x) => x.id)] };
}

/**
 * Every scene between acts in the story's order, as a run with none of its flags set is told it: an act's opening, its
 * rows', its closing, and after that its closing with each other boss shut in.
 */
export function between(g: Game): readonly { readonly id: string; readonly pictures: readonly ScenePicture[] }[] {
  const scene = (id: string, slots: readonly EndingSlot[] | undefined, flags: readonly string[] = []) => ({ id, pictures: panelsOf(g, { flags, kit: [] } as unknown as RunState, slots ?? []).map(pictureOf) });
  const rows = g.content.map?.scenes ?? [];
  return g.content.acts
    .flatMap((a) => [scene(opens(a.act), a.opening), ...rows.filter((r) => r.act === a.act).map((r) => scene(r.id, r.panels)), scene(closes(a.act), a.closing), ...othersClose(g, a.act).map((x) => scene(x.id, a.closing, x.flags))])
    .filter((x) => x.pictures.length > 0);
}

/** The scenes between acts seen on this device, as THE STORY's screens after the introduction's (the shell's `GameClient.storySince`). */
export const storySince = (seen: readonly string[] = [], g: Game = game): readonly IntroScreen[] =>
  between(g)
    .filter((x) => seen.includes(x.id))
    .flatMap((x) => x.pictures.flatMap((p) => (p.picture === null ? [] : [{ picture: p.picture, lines: p.lines.map((l) => (l.by === null ? l.text : { by: l.by, text: l.text })) }])));
