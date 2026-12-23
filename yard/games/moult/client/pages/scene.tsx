// The story as it is told: one picture the size of the window, and its line or two on a printed plate at the left, where
// the painter leaves the picture bare. The opening is told so, and what comes between the acts and at the end of a run.
// A picture that is not painted yet is the wood, and in the opening her in it.

import type { ReactNode, SyntheticEvent } from "react";
import { useEffect, useRef } from "react";
import type { IntroDrawn, IntroLine } from "../../../../packages/shell/src/game.ts";
import { introLine } from "../../../../packages/shell/src/game.ts";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { PICTURES } from "../stage/pictures.ts";
import type { Props } from "./page.tsx";
import { Her, sized } from "./page.tsx";
import { PLATES } from "./pictures.ts";

/** How long a picture has been up before a press goes on from it, in ms. A stranger's second press on Start took the opening's first picture away before it was read; a key held down went through all four. */
const STANDS_MS = 450;

function Told(props: { readonly box: Props["box"]; readonly picture: string | null; readonly lines: readonly IntroLine[]; readonly her?: boolean; readonly children: ReactNode }) {
  const painted = props.picture === null ? undefined : PLATES[props.picture];
  const first = props.lines[0];
  const came = useRef(0);
  useEffect(() => { came.current = performance.now(); }, [props.picture, first === undefined ? "" : introLine(first).text]);
  const drop = (e: SyntheticEvent): void => { e.preventDefault(); e.stopPropagation(); };
  return (
    <div className="m-page m-told" onClickCapture={(e) => { if (performance.now() - came.current < STANDS_MS) drop(e); }} onKeyDownCapture={(e) => { if (e.repeat) drop(e); }} data-form={props.box.form} data-her={painted === undefined && props.her === true ? "" : undefined} style={sized(props.box)}>
      <img key={props.picture} className="m-ground" src={painted ?? PICTURES["ground/hanger-wood"]?.url} alt="" draggable={false} />
      {painted === undefined && props.her === true && <Her />}
      <div className="m-plate" data-region="scene">
        {props.lines.map(introLine).map((l, i) => (
          <p key={i} data-words="story">{l.by !== null && <b>{l.by}</b>}{l.text}</p>
        ))}
        <nav>{props.children}</nav>
      </div>
    </div>
  );
}

const Dots = (props: { readonly at: number; readonly of: number }): ReactNode => <span className="m-dots" aria-hidden="true">{Array.from({ length: props.of }, (_, i) => <i key={i} data-on={i === props.at ? "" : undefined} />)}</span>;

/** The opening: the shell's own controls (app/Intro.tsx), on our page. */
export const drawOpening = (one: boolean) => ({ screen, box, skip, dots, go }: IntroDrawn): ReactNode => (
  <Told box={box} picture={screen.picture} lines={screen.lines} her>
    {!one && skip}
    {!one && dots}
    {go}
  </Told>
);

export type Shown = { readonly picture: string | null; readonly lines: readonly { readonly by: string | null; readonly text: string }[] };

/** One picture of a scene the run plays, over the page it left; a press anywhere goes on. */
export function Scene(props: { readonly box: Props["box"]; readonly shown: Shown; readonly at: number; readonly of: number; readonly onGo: () => void }) {
  const { shown, at, of, onGo } = props;
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => go.current?.focus({ preventScroll: true }), [at]);
  return (
    <div data-region="scene-over" onClick={onGo} style={{ position: "absolute", inset: 0 }}>
      <Told box={props.box} picture={shown.picture} lines={shown.lines.map((l) => (l.by === null ? l.text : { by: l.by, text: l.text }))}>
        {of > 1 && <Dots at={at} of={of} />}
        <TipButton buttonRef={go} focusOpens={false} words={{ title: "Continue", line: at < of - 1 ? "On to the next picture." : "Back to the game." }} data-control="scene-continue" data-move-on="scene" onClick={(e) => (e.stopPropagation(), onGo())}>
          Continue
        </TipButton>
      </Told>
    </div>
  );
}
