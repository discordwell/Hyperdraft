// What every page between fights is made of: the bar, the ground under it, a heading, and the few buttons there are.
// Everything on them is sized in `--u`, a pixel of a window of 1728 by 934, so a page keeps its shape on any
// other and on a phone held sideways.

import type { CSSProperties, ReactNode } from "react";
import type { Observation } from "../../../../packages/core/src/index.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { ActionKey, Legal, ViewProps } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import type { Model, Shape } from "../engine.tsx";
import { standIn } from "../stage/outline.ts";
import { PICTURES } from "../stage/pictures.ts";
import { BAR_H } from "../table.tsx";
import { Bar } from "./bar.tsx";
import { PLATES } from "./pictures.ts";

export type Props = ViewProps<Shape>;
type Box = Props["box"];
type Act = Legal<Shape>["action"];

/** The page's observation: the one presented (a step's first, until a cut). */
export const pageObs = (m: Model): Observation | null => m.shown ?? m.obs;
export const unitOf = (box: Box): number => Math.min(box.size.w / 1728, box.size.h / 934);
export const onPhone = (box: Box): boolean => box.form === "phone";
/** The key of the first legal action that answers. */
export const keyOf = (legal: readonly Legal<Shape>[], is: (a: Act) => boolean): ActionKey | null => legal.find((l) => is(l.action))?.key ?? null;
/** The variable every size on a page is reckoned in. */
export const sized = (box: Box): CSSProperties => ({ ["--u" as string]: `${unitOf(box)}px` });
/** The room under the bar. */
export const roomOf = (box: Box): { readonly w: number; readonly h: number; readonly top: number } => {
  const top = onPhone(box) ? Math.max(BAR_H, 44) : BAR_H;
  return { w: box.size.w, h: box.size.h - top, top };
};

/** A beast's picture as it stands, or the outline of the animal where none is painted yet. */
export function figureOf(foe: string): string {
  const id = `foe/${foe.replaceAll("_", "-")}`;
  return (PICTURES[`${id}/rest`] ?? PICTURES[id])?.url ?? standIn(`${id}/rest`).canvas.toDataURL();
}

/** She stands there, on her own hard shadow. */
export function Her() {
  const her = PICTURES["hero/idle"]?.url;
  if (her === undefined) return null;
  return (
    <div className="m-her" aria-hidden="true">
      <img className="m-shade" src={her} alt="" draggable={false} />
      <img src={her} alt="" draggable={false} />
    </div>
  );
}

/** Words for a control that shows a picture alone: they are on the page to be read out, and not to be seen. */
export const Said = (props: { readonly children: ReactNode }): ReactNode => <span className="m-said">{props.children}</span>;

/** The ground of an act under a page that has no picture of its own; paper where the act's is not painted yet either. */
const GROUND: Readonly<Record<number, string>> = { 1: "ground/hanger-wood", 2: "ground/hasp-street", 3: "ground/king-stairs" };
/** A page's picture in this act, and the first act's until it is painted. */
export const inAct = (page: string, m: Model): readonly string[] => [`page/${page}-${pageObs(m)?.run.act ?? 1}`, `page/${page}-1`];

/** A page under the bar. `picture`: the page's own grounds, painted for the whole window, the first of them there is; until one is there, the act's. */
export function Page(props: Pick<Props, "box" | "model" | "send"> & { readonly region: string; readonly picture?: string | readonly string[] | undefined; /** Nothing where the picture is not painted yet, not the act's ground. */ readonly bare?: boolean; readonly className?: string; readonly children: ReactNode }) {
  const room = roomOf(props.box);
  const own = [props.picture ?? []].flat().find((k) => PLATES[k] !== undefined);
  const picture = own !== undefined ? PLATES[own] : props.picture === undefined || props.bare === true ? undefined : PICTURES[GROUND[pageObs(props.model)?.run.act ?? 1] ?? ""]?.url;
  return (
    <div className="m-page" data-form={props.box.form} style={sized(props.box)}>
      {picture !== undefined && <img className="m-ground" data-of={own} src={picture} alt="" draggable={false} />}
      <Bar box={props.box} model={props.model} send={props.send} />
      <main data-region={props.region} className={props.className} style={{ position: "absolute", left: 0, right: 0, top: room.top, bottom: 0 }}>
        {props.children}
      </main>
    </div>
  );
}

export function Heading(props: { readonly children: ReactNode; readonly line?: ReactNode }) {
  return (
    <header className="m-head">
      <h1>{props.children}</h1>
      {props.line !== undefined && <p>{props.line}</p>}
    </header>
  );
}

/** A way on in words alone: skip, leave, be done. */
export function Way(props: { readonly k: ActionKey; readonly on: string; readonly children: string; readonly main?: boolean }) {
  return (
    <ActionButton actionKey={props.k} moveOn={props.on} className={props.main === true ? "m-way m-main" : "m-way"}>
      <span data-action-label={props.k}>{props.children}</span>
    </ActionButton>
  );
}

/** What the engine calls an action, for a page that has no words of its own for it. */
export function useNameOf(): (k: ActionKey) => string {
  const store = useStore();
  return (k) => store.nameOf(k) ?? k;
}
