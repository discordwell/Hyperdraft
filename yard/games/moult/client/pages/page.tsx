// What every page between fights is made of: the binding round it, the leaf, a heading, and the few buttons there are.
// Everything on them is sized in `--u`, a pixel of a window of 1728 by 934, so a page keeps its shape on any
// other and on a phone held sideways.

import type { CSSProperties, ReactNode } from "react";
import { useRef } from "react";
import type { Observation } from "../../../../packages/core/src/index.ts";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { ActionKey, Legal, ViewProps } from "../../../../packages/shell/src/game.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import type { Model, Shape } from "../engine.tsx";
import { standIn } from "../stage/outline.ts";
import { Border } from "../book/Border.tsx";
import { Field } from "../book/Field.tsx";
import type { FieldOf } from "../book/Field.tsx";
import { Painting } from "../book/Painting.tsx";
import { GROUNDS, ON_FOOT } from "../book/pictures.ts";
import { Miniature, fieldOf } from "../book/Leaf.tsx";
import { PICTURES } from "../stage/pictures.ts";
import { Binding } from "./binding.tsx";
import type { Stands } from "./figures.tsx";
import { frameOf, wholeOf } from "./frame.ts";
import type { Room } from "./figures.tsx";
import { Figures } from "./figures.tsx";
import { useGoes, useJars, usePearls } from "./goes.tsx";
import { Bodies } from "./killed.tsx";
import { moreOf } from "./more.ts";
import { useTrade } from "./trade.ts";
import { PAINTED, PLATES, SHAPES } from "./pictures.ts";

export type Props = ViewProps<Shape>;
type Box = Props["box"];
type Act = Legal<Shape>["action"];

/** The page's observation: the one presented (a step's first, until a cut). */
export const pageObs = (m: Model): Observation | null => m.shown ?? m.obs;
/** A pixel of a window of 1728 by 934, of the window whether or not `box` is its leaf alone. */
export const unitOf = (box: Box): number => { const { w, h } = wholeOf(box).size; return Math.min(w / 1728, h / 934); };
export const onPhone = (box: Box): boolean => box.form === "phone";
/** The key of the first legal action that answers. */
export const keyOf = (legal: readonly Legal<Shape>[], is: (a: Act) => boolean): ActionKey | null => legal.find((l) => is(l.action))?.key ?? null;
/** The variable every size on a page is reckoned in. */
export const sized = (box: Box): CSSProperties => ({ ["--u" as string]: `${unitOf(box)}px` });
/** The room of a page: the leaf it is laid out in. */
export const roomOf = (box: Box): Box["size"] => box.size;

/** A beast's picture as it stands, or the outline of the animal where none is painted yet. */
export function figureOf(foe: string): string {
  const id = `foe/${foe.replaceAll("_", "-")}`;
  return (PICTURES[`${id}/rest`] ?? PICTURES[id])?.url ?? standIn(`${id}/rest`).canvas.toDataURL();
}

/** Words for a control that shows a picture alone: they are on the page to be read out, and not to be seen. */
export const Said = (props: { readonly children: ReactNode }): ReactNode => <span className="m-said">{props.children}</span>;

export const actNow = (m: Model): number => pageObs(m)?.run.act ?? 1;
/** The relics she has, by their ids. */
export const relicsOf = (m: Model): readonly string[] => pageObs(m)?.run.relics.map((r) => r.relic) ?? [];
/** A picture a page has, by its key. */
export const pictureOf = (key: string): string | undefined => PLATES[key];

type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** How wide the frame of whoever stands alone is for its height. */
export const STAGE = 1.5;
/** A frame round a picture `shape` times as wide as it is high, as large as `room` holds and in the middle of it. */
export const hugged = (room: Rect, shape: number, edge: number): Rect => {
  const h = Math.min(room.h, (room.w - 2 * edge) / shape + 2 * edge), w = (h - 2 * edge) * shape + 2 * edge;
  return { x: room.x + (room.w - w) / 2, y: room.y + (room.h - h) / 2, w, h };
};
/** Motion is off: what would move is at once as it ends. */
export const useStill = (): boolean => levelOf(useSnap().shell.settings.motion) === "off";

const ALL_OF_IT = { fit: "contain", at: "50% 100%" } as const;
type Over = (room: Room) => ReactNode;
type Shows = { readonly picture?: string | undefined; readonly figures?: readonly Stands[]; readonly field: FieldOf; /** What they stand on, where a painter has made it. */ readonly ground?: string | null };
/**
 * A picture in its frame: a painted one, or whoever is there, on a field; what is not painted yet as its bare drawing on
 * the vellum, in the same border. `k`: how large the frame is painted.
 */
export function Picture(props: Shows & { readonly at: Rect; readonly k: number; /** The room left over their heads and beside them. */ readonly clear: number; /** Shown whole, its frame as wide as it is, in the middle of the room. */ readonly whole?: boolean; /** All of a painted one is seen and it stands at the foot of its frame: on its own ground, or, `laid`, on the act's. */ readonly foot?: "own" | "laid" | undefined; /** What happens over it, in the room it has. */ readonly over?: Over; /** What stands there in place of a painted picture's own sheet, `w` px wide. */ readonly acted?: ((url: string, w: number) => ReactNode) | undefined; /** How they stand in the room there is, where it is not side by side. */ readonly stand?: (of: readonly Stands[], room: Room) => ReactNode; /** A place put together out of a ground and who stands on it, in place of a picture (where.tsx). */ readonly placed?: Over | undefined }) {
  const { picture, figures = [], k, field, ground = null } = props;
  const url = picture === undefined ? undefined : pictureOf(picture), drawings = figures.some((f) => f.drawn) ? figures.flatMap((f) => (f.drawn ? [f] : f.pen === undefined ? [] : [{ ...f, url: f.pen }])) : [], drawn = url !== undefined ? !PAINTED.has(picture!) : drawings.length > 0;
  const there = drawn ? drawings : figures, floor = ground === null ? undefined : GROUNDS[ground];
  if (url === undefined && props.placed === undefined && there.length === 0) return null;
  const at = props.whole === true && (drawn || url !== undefined) ? hugged(props.at, (picture === undefined ? undefined : SHAPES[picture]) ?? STAGE, 24 * k - 1) : props.at, inside: Room = { w: at.w - 2 * (24 * k - 1), h: at.h - 2 * (24 * k - 1) };
  return (
    <div className="b-miniature m-beside" data-drawn={drawn ? "" : undefined} aria-hidden="true" style={{ left: at.x, top: at.y, width: at.w, height: at.h, ["--in" as string]: `${24 * k - 1}px` }}>
      {!drawn && <Field of={field} small={k < 0.6} />}
      {url !== undefined && !drawn && props.acted !== undefined ? props.acted(url, at.w - 2 * (24 * k - 1)) : url !== undefined ? <>{props.foot === "laid" && <div className="b-floor" data-field={field} />}<Painting className="m-picture" of={picture} url={url} lies={props.foot === undefined ? ON_FOOT : ALL_OF_IT} /></> : drawn ? null : props.placed !== undefined ? props.placed(inside) : floor === undefined ? <div className="b-floor" data-field={field} /> : <Painting className="b-ground" url={floor} lies={ON_FOOT} />}
      {url === undefined && props.placed === undefined && <div className="m-there">{(props.stand ?? ((of, room) => <Figures of={of} room={room} />))(there, { w: at.w - 60 * k - props.clear, h: at.h - 34 * k - props.clear })}</div>}
      {props.over?.(inside)}
      <Border k={k} of={field} />
    </div>
  );
}

/** The picture of a page of the road, beside its words. `from`: where it begins, in `--u`; on a phone in px, and `null` for not at all. */
export function Beside(props: Pick<Shows, "picture" | "figures" | "ground"> & { readonly box: Box; readonly act: number; readonly from: number; readonly fromPhone: number | null; /** On a phone, px left free under it for the way on. */ readonly under?: number; /** How wide its frame is for its height. A picture that is wider stands at the foot of it on the act's ground, with the bare field over it. */ readonly shape?: number; readonly over?: Over | undefined; readonly acted?: (url: string, w: number) => ReactNode; readonly stand?: (of: readonly Stands[], room: Room) => ReactNode; readonly placed?: Over }) {
  const { box, act } = props, phone = onPhone(box), u = phone ? 1 : unitOf(box), from = phone ? props.fromPhone : props.from, room = roomOf(box);
  if (from === null) return null;
  const y = (phone ? 6 : 22) * u, k = phone ? 0.5 : 0.8, wide = box.size.w - from * u - (phone ? 8 : 26) * u, tall = room.h - y - (phone ? 8 + (props.under ?? 0) : 26) * u;
  const { shape } = props, edge = 24 * k - 1, h = shape === undefined ? tall : Math.min(tall, (wide - 2 * edge) / shape + 2 * edge);
  const w = shape === undefined ? wide : (h - 2 * edge) * shape + 2 * edge, x = from * u + wide - w;
  return <Picture picture={props.picture} figures={props.figures ?? []} field={fieldIn(act)} at={{ x, y, w, h }} k={k} clear={(phone ? 10 : 50) * u} foot={shape === undefined || props.picture === undefined ? undefined : SHAPES[props.picture]! > shape + 0.03 ? "laid" : "own"} {...(props.over === undefined ? {} : { over: props.over })} {...(props.stand === undefined ? {} : { stand: props.stand, ground: props.ground ?? null })} acted={props.acted} placed={props.placed} />;
}
/** What an act's miniatures are painted on. */
export const fieldIn = (act: number): FieldOf => (act === 1 ? "gold" : act === 2 ? "blue" : "dark");

/** The fight's own miniature, low over the page that follows it: they lie there, and she goes on. */
function Frieze(props: { readonly ground: string; readonly fell: readonly string[]; readonly box: Box }) {
  const u = unitOf(props.box), h = FRIEZE * u, her = pictureOf("page/her"), w = props.box.size.w;
  return (
    <div className="m-frieze" aria-hidden="true" style={{ height: h }}>
      <Miniature ground={props.ground} field={fieldOf(props.ground)} x={20 * u} y={2} w={w - 40 * u} h={h - 2} k={0.8} along />
      {props.fell.length > 0 && <Bodies foes={props.fell} room={{ w: 0.42 * w, h: 122 * u }} most={HERS * 1.6 * u} small />}
      {her !== undefined && <img src={her} alt="" draggable={false} style={{ height: HERS * u }} />}
    </div>
  );
}
/** How high it stands, and she in it, in `--u`. */
export const FRIEZE = 178, HERS = 118;

/** A page of the book, `box` its leaf. `ground`: the ground of the fight it follows, as a frieze along its head, and whoever `fell` on it. */
export function Page(props: Pick<Props, "box" | "model" | "send"> & { readonly region: string; readonly ground?: string | undefined; readonly fell?: readonly string[]; readonly className?: string; /** She sleeps, and it gets dark. */ readonly asleep?: boolean; readonly children: ReactNode }) {
  const { leaf } = frameOf(wholeOf(props.box)), page = useRef<HTMLDivElement>(null), goes = useGoes(page, props.model), there = useTrade(page, props.model) || goes;
  const { paid } = moreOf(pageObs(props.model));
  usePearls(page, paid?.gold ?? 0);
  useJars(page, paid?.jars.length ?? 0);
  return (
    <div ref={page} className="m-page" data-form={props.box.form} style={sized(props.box)}>
      <Binding box={props.box} model={there ? { ...props.model, shown: props.model.obs } : props.model} send={props.send} map={props.region === "run"} asleep={props.asleep === true} />
      <main data-region={props.region} className={props.className} style={{ position: "absolute", left: leaf.x, top: leaf.y, width: leaf.w, height: leaf.h }}>
        {props.ground !== undefined && !onPhone(props.box) && <Frieze ground={props.ground} fell={props.fell ?? []} box={props.box} />}
        {props.children}
      </main>
      {props.asleep === true && <div className="m-dusk" aria-hidden="true" />}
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
