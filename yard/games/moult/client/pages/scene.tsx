// The story as it is told: a leaf with one picture over the most of it, and its line or two under the picture. The opening
// is told so, and what comes between the acts and at the end of a run. Between the acts it is told in her book, a leaf for
// each picture (leaf.ts): her margin and the book's edge are those of the map it lies over.

import type { CSSProperties, ReactNode, SyntheticEvent } from "react";
import { useEffect, useRef, useState } from "react";
import type { IntroDrawn, IntroLine } from "../../../../packages/shell/src/game.ts";
import { introLine } from "../../../../packages/shell/src/game.ts";
import type { FieldOf } from "../book/Field.tsx";
import type { Props } from "./page.tsx";
import { frameOf, leafOf } from "./frame.ts";
import { Picture, hugged, onPhone, pictureOf, sized, unitOf } from "./page.tsx";
import { Acted, paintedAs } from "./acted.tsx";
import { usePace } from "./goes.tsx";
import { SHAPES } from "./pictures.ts";
import { PASSES } from "./times.ts";
import { Trumpet } from "./trumpet.tsx";

/** How long the opening has been up before a press goes on from it, in ms: a stranger's second press on Start took its first picture away before it was read; a key held down went through all four. From one picture to the next, and in a run, a press is only kept from counting twice. */
const STANDS_MS = 450, AGAIN_MS = 180;
/** The words come in over the picture, and are there within half a second of it (the lead, 2026-12-23); the way on is there from the start. */
const WORDS_CSS = "@keyframes m-words { from { opacity: 0; } to { opacity: 1; } } .m-told [data-region=scene] > div { animation: m-words .25s .2s both; }";

/** The field a picture of the story stands on, where it is not the gold of Hanger Wood; and where it has somebody in it beside her who could be the one that says a line, where the lines of each begin, of its width: under whoever says them, or so far before that a line has its room. */
const STORY: Readonly<Record<string, { readonly field?: FieldOf; readonly her?: number; readonly them?: number }>> = {
  "scene/sold-stag": { them: 0.255 }, "scene/sold-wallfish": { them: 0.28 }, "scene/sold-hornet": { them: 0.232 }, "scene/sold-dor": { them: 0.28 }, "scene/sold-forty-legs": { them: 0.28 },
  "scene/loy-stag": { them: 0.38 }, "scene/loy-wallfish": { them: 0.36 }, "scene/loy-hornet": { them: 0.34 }, "scene/loy-dor": { them: 0.32 }, "scene/loy-forty-legs": { them: 0.32 },
  "scene/hasp": { field: "blue", her: 0.2, them: 0.2 },
  "scene/loy-nine": { field: "blue", them: 0.32 }, "scene/loy-upholsterer": { field: "blue", them: 0.32 }, "scene/loy-porter": { field: "blue", them: 0.32 }, "scene/loy-robber": { field: "blue", them: 0.4 }, "scene/loy-victualler": { field: "blue", them: 0.4 },
  "scene/acres": { field: "dark" }, "scene/door": { field: "dark" }, "scene/king-out": { field: "dark", them: 0.36, her: 0.42 }, "scene/king-alone": { field: "dark" }, "scene/minds-alone": { field: "dark" },
  "scene/gone-off": { field: "blue" },
};

type Sheet = { readonly of: string; readonly drawn: ReactNode };
/** A picture in its frame. One in another frame than the last, since it is another part of the land, comes on from the right, and the last goes off before it. */
function Passing(props: Sheet): ReactNode {
  const pace = usePace(), last = useRef<Sheet>(props), [gone, setGone] = useState<Sheet | null>(null);
  if (last.current.of !== props.of && pace > 0) setGone(last.current);
  last.current = props;
  useEffect(() => {
    if (gone === null) return;
    const t = setTimeout(() => setGone(null), PASSES.ms * pace);
    return () => clearTimeout(t);
  }, [gone]);
  return [...(gone === null ? [] : [gone]), props].map((s) => <div key={s.of} className="m-sheet" style={gone === null ? undefined : { animation: `${s === gone ? "m-goes-off" : "m-comes-on"} ${PASSES.ms * pace}ms cubic-bezier(.45,.05,.3,1) both` }}>{s.drawn}</div>);
}

function Told(props: { /** The window. */ readonly box: Props["box"]; /** It lies on the leaf of her book, whose margin and edge are seen round it, and not over all of it. */ readonly bound?: boolean; readonly stands: number; readonly picture: string | null; readonly lines: readonly IntroLine[]; /** No picture of this story has a word. */ readonly wordless?: boolean; /** The picture after this one. */ readonly next?: string | null | undefined; readonly children: ReactNode }) {
  const { picture, lines, bound = false } = props, { w, h } = props.box.size, leaf = bound ? frameOf(props.box).leaf : { x: 0, y: 0, w, h }, box = bound ? leafOf(props.box) : props.box;
  const story = STORY[picture ?? ""] ?? {}, { field = "gold" } = story, painted = paintedAs(picture ?? ""), shape = SHAPES[painted] ?? 1, phone = onPhone(box), u = phone ? 1 : unitOf(box), edge = (phone ? 8 : 26) * u;
  const said = lines.map(introLine);
  // Her own lines have no name over them, unless somebody stands there with her who could be the one that says it.
  const placed = said.length > 0 && (story.her ?? story.them) !== undefined, both = placed || said.some((l) => l.by !== null);
  const from = useRef(0), first = useRef(true);
  useEffect(() => { from.current = performance.now() + (first.current ? props.stands : AGAIN_MS); first.current = false; }, [picture, said[0]?.text]);
  const drop = (e: SyntheticEvent): void => { e.preventDefault(); e.stopPropagation(); };
  // Without words the picture has the page to itself, and only the way on lies on it, in the corner. That is so of a whole story or not at all: neither the picture nor the way on moves from one to the next.
  const bare = props.wordless === true;
  const at = { x: edge, y: edge, w: box.size.w - 2 * edge, h: box.size.h - 2 * edge - (phone ? (bare ? 60 : 92) : bare ? 112 : 236) * u };
  const k = phone ? 0.5 : 1, rim = 24 * k - 1, frame = hugged(at, shape, rim);
  // With somebody else in the picture each line begins under whoever says it. (The lead, 2026-12-23: "You" was read as the innkeeper's.)
  const under = (by: "her" | "them"): CSSProperties | undefined => (placed ? { marginLeft: frame.x + rim + (story[by] ?? 0) * (frame.w - 2 * rim) - (phone ? 20 : 96 * u) } : undefined);
  return (
    <div className="m-page m-told" onClickCapture={(e) => { if (performance.now() < from.current) drop(e); }} onKeyDownCapture={(e) => { if (e.repeat) drop(e); }} data-form={box.form} data-bound={bound ? "" : undefined} style={{ ...sized(box), clipPath: bound ? `inset(${leaf.y}px ${w - leaf.x - leaf.w}px ${h - leaf.y - leaf.h}px ${leaf.x}px)` : undefined }}>
      <style>{WORDS_CSS}</style>
      <div style={{ position: "absolute", left: leaf.x, top: leaf.y, width: leaf.w, height: leaf.h }}>
      {/* One painted picture after another on the same field keeps the frame, and changes what is in it. */}
      <Passing of={`${shape} ${field}`} drawn={<Picture acted={picture === null ? undefined : (url, w) => <Acted of={picture} url={url} w={w} next={props.next} />} picture={picture === null ? undefined : painted} field={field} at={at} k={k} clear={(phone ? 16 : 90) * u} whole />} />
      <div className="m-plate" data-region="scene" data-bare={bare ? "" : undefined} data-placed={placed ? "" : undefined}>
        {said.length > 0 && <div key={`${picture} ${said[0]!.text}`}>{said.map((l, i) => (
          <p key={i} data-words="story" data-by={l.by === null ? "her" : "them"} style={under(l.by === null ? "her" : "them")}>{both && <b>{l.by ?? "You"}</b>}{l.text}</p>
        ))}</div>}
        <nav><Trumpet />{props.children}</nav>
      </div>
      </div>
    </div>
  );
}

const Dots = (props: { readonly at: number; readonly of: number }): ReactNode => <span className="m-dots" aria-hidden="true">{Array.from({ length: props.of }, (_, i) => <i key={i} data-on={i === props.at ? "" : undefined} />)}</span>;

/** The opening: the shell's own controls (app/Intro.tsx), on our page. */
export const drawOpening = (one: boolean, pictures: readonly (string | null)[]) => ({ screen, box, skip, dots, go, stood }: IntroDrawn): ReactNode => (
  <Told box={box} stands={stood === true ? 0 : STANDS_MS} picture={screen.picture} lines={screen.lines} next={pictures[pictures.indexOf(screen.picture) + 1]}>
    {!one && skip}
    {!one && dots}
    {go}
  </Told>
);

export type Shown = { readonly picture: string | null; readonly lines: readonly { readonly by: string | null; readonly text: string }[] };

/** Whether there is anything to see or to read. */
export const tells = ({ picture, lines }: Shown): boolean => lines.length > 0 || pictureOf(paintedAs(picture ?? "")) !== undefined;

/** One picture after another of a story the run tells, over the page it left, each on a leaf of its own; a press anywhere turns it, and one on Skip leaves the rest. */
export function Scene(props: { readonly box: Props["box"]; readonly bound: boolean; readonly pictures: readonly Shown[]; readonly at: number; readonly onGo: () => void; readonly onSkip: () => void }) {
  const { pictures, at, onGo, onSkip } = props, shown = pictures[at]!, of = pictures.length;
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => go.current?.focus({ preventScroll: true }), [at]);
  return (
    <div data-region="scene-over" onClick={onGo} style={{ position: "absolute", inset: 0 }}>
      <Told key={at} box={props.box} bound={props.bound} stands={AGAIN_MS} picture={shown.picture} next={pictures[at + 1]?.picture} wordless={pictures.every((p) => p.lines.length === 0)} lines={shown.lines.map((l) => (l.by === null ? l.text : { by: l.by, text: l.text }))}>
        {/* On the last picture Skip keeps its place, unseen, so that nothing beside it moves. */}
        {of > 1 && (
          <span style={at < of - 1 ? { display: "contents" } : { visibility: "hidden" }}>
            <button type="button" data-control="scene-skip" data-move-on="scene-skip" onClick={(e) => (e.stopPropagation(), onSkip())}>Skip</button>
          </span>
        )}
        {of > 1 && <Dots at={at} of={of} />}
        <button type="button" ref={go} data-control="scene-continue" data-move-on="scene" onClick={(e) => (e.stopPropagation(), onGo())}>
          Continue
        </button>
      </Told>
    </div>
  );
}
