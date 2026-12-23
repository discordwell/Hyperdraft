// The story as it is told: a leaf with one picture over the most of it, and its line or two under the picture. The opening
// is told so, and what comes between the acts and at the end of a run. What stands in for a picture that is not painted yet: where.tsx.

import type { ReactNode, SyntheticEvent } from "react";
import { useEffect, useRef, useState } from "react";
import type { IntroDrawn, IntroLine } from "../../../../packages/shell/src/game.ts";
import { introLine } from "../../../../packages/shell/src/game.ts";
import { fieldOf } from "../book/Leaf.tsx";
import type { Props } from "./page.tsx";
import { Picture, onPhone, pictureOf, sized, unitOf } from "./page.tsx";
import { Acted } from "./acted.tsx";
import { usePace } from "./goes.tsx";
import { PAINTED, SHAPES } from "./pictures.ts";
import { PASSES } from "./times.ts";
import { Placed, SCENES } from "./where.tsx";

/** How long a page of the story has been up before a press goes on from it, in ms: a stranger's second press on Start took the opening's first picture away before it was read; a key held down went through all four. From one picture to the next a press is only kept from counting twice. */
const STANDS_MS = 450, AGAIN_MS = 180;
/** The words come in over the picture, and are there within half a second of it (the lead, 2026-12-23); the way on is there from the start. */
const WORDS_CSS = "@keyframes m-words { from { opacity: 0; } to { opacity: 1; } } .m-told [data-region=scene] > div { animation: m-words .25s .2s both; }";

const nameOf = (picture: string | null): string => (picture ?? "").replace(/^scene\//, "");
/** On which side of the picture she is, where somebody stands there with her who could be the one that says a line. */
const sideOf = (picture: string, done: boolean): "left" | "right" | undefined => (/^(sold-|hasp$|king-out$)/.test(nameOf(picture)) ? (done && HER_RIGHT.has(picture) ? "right" : "left") : undefined);

/** The painter's own pictures in which she stands to the right of whoever speaks with her. */
const HER_RIGHT: ReadonlySet<string> = new Set(["scene/king-out"]);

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

function Told(props: { readonly box: Props["box"]; readonly picture: string | null; readonly lines: readonly IntroLine[]; /** No picture of this story has a word. */ readonly wordless?: boolean; /** The picture after this one. */ readonly next?: string | null | undefined; readonly children: ReactNode }) {
  const { box, picture, lines } = props;
  const done = picture !== null && PAINTED.has(picture), stand = done ? undefined : SCENES[nameOf(picture)], phone = onPhone(box), u = phone ? 1 : unitOf(box), edge = (phone ? 8 : 26) * u;
  const said = lines.map(introLine);
  // Her own lines have no name over them, unless somebody stands there with her who could be the one that says it.
  const two = said.length === 0 ? undefined : sideOf(picture ?? "", done), both = two !== undefined || said.some((l) => l.by !== null);
  const from = useRef(0), first = useRef(true);
  useEffect(() => { from.current = performance.now() + (first.current ? STANDS_MS : AGAIN_MS); first.current = false; }, [picture, said[0]?.text]);
  const drop = (e: SyntheticEvent): void => { e.preventDefault(); e.stopPropagation(); };
  // Without words the picture has the page to itself, and only the way on lies on it, in the corner. That is so of a whole story or not at all: neither the picture nor the way on moves from one to the next.
  const bare = props.wordless === true;
  const at = { x: edge, y: edge, w: box.size.w - 2 * edge, h: box.size.h - 2 * edge - (phone ? (bare ? 60 : 92) : bare ? 112 : 236) * u };
  // With somebody else in the picture each line stands under whoever says it: she is on the left of them. (The lead, 2026-12-23: "You" was read as the innkeeper's.)
  const field = fieldOf(SCENES[nameOf(picture)]?.ground ?? null);
  return (
    <div className="m-page m-told" onClickCapture={(e) => { if (performance.now() < from.current) drop(e); }} onKeyDownCapture={(e) => { if (e.repeat) drop(e); }} data-form={box.form} style={sized(box)}>
      <style>{WORDS_CSS}</style>
      {/* One painted picture after another on the same field keeps the frame, and changes what is in it. */}
      <Passing of={done ? `painted ${SHAPES[picture]} ${field}` : (picture ?? "")} drawn={<Picture acted={picture === null ? undefined : (url, w) => <Acted of={picture} url={url} w={w} next={pictureOf(props.next ?? "")} />} picture={picture ?? undefined} field={field} at={at} {...(stand === undefined ? {} : { placed: (room) => <Placed of={stand} room={room} rim={phone ? 0.7 : 1.4} /> })} k={phone ? 0.5 : 1} clear={(phone ? 16 : 90) * u} whole />} />
      <div className="m-plate" data-region="scene" data-bare={bare ? "" : undefined} data-two={two}>
        {said.length > 0 && <div key={`${picture} ${said[0]!.text}`}>{said.map((l, i) => (
          <p key={i} data-words="story" data-by={l.by === null ? "her" : "them"}>{both && <b>{l.by ?? "You"}</b>}{l.text}</p>
        ))}</div>}
        <nav>{props.children}</nav>
      </div>
    </div>
  );
}

const Dots = (props: { readonly at: number; readonly of: number }): ReactNode => <span className="m-dots" aria-hidden="true">{Array.from({ length: props.of }, (_, i) => <i key={i} data-on={i === props.at ? "" : undefined} />)}</span>;

/** The opening: the shell's own controls (app/Intro.tsx), on our page. */
export const drawOpening = (one: boolean, pictures: readonly (string | null)[]) => ({ screen, box, skip, dots, go }: IntroDrawn): ReactNode => (
  <Told box={box} picture={screen.picture} lines={screen.lines} next={pictures[pictures.indexOf(screen.picture) + 1]}>
    {!one && skip}
    {!one && dots}
    {go}
  </Told>
);

export type Shown = { readonly picture: string | null; readonly lines: readonly { readonly by: string | null; readonly text: string }[] };

/** Whether there is anything to see or to read. */
export const tells = ({ picture, lines }: Shown): boolean => lines.length > 0 || pictureOf(picture ?? "") !== undefined || SCENES[nameOf(picture)] !== undefined;

/** One picture after another of a story the run tells, over the page it left; a press anywhere goes on, and one on Skip leaves the rest. */
export function Scene(props: { readonly box: Props["box"]; readonly pictures: readonly Shown[]; readonly at: number; readonly onGo: () => void; readonly onSkip: () => void }) {
  const { pictures, at, onGo, onSkip } = props, shown = pictures[at]!, of = pictures.length;
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => go.current?.focus({ preventScroll: true }), [at]);
  return (
    <div data-region="scene-over" onClick={onGo} style={{ position: "absolute", inset: 0 }}>
      <Told box={props.box} picture={shown.picture} next={pictures[at + 1]?.picture} wordless={pictures.every((p) => p.lines.length === 0)} lines={shown.lines.map((l) => (l.by === null ? l.text : { by: l.by, text: l.text }))}>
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
