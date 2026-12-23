// The title and the new-run page: the shell's own words and controls (packages/shell/src/app/Title.tsx, NewRun.tsx) at the
// left, and behind them the whole page wide Scuff on her board under the city's bells, drawn by the look's own code as
// the fights are (skin/cover.tsx). One picture for both, so she rides on from the one page to the other. The city's plate
// and her own final stand under it until it comes (skin/site.tsx), and for a browser with no 3D.

import type { CSSProperties } from "react";
import { NewRun } from "../../../packages/shell/src/app/NewRun.tsx";
import { Title } from "../../../packages/shell/src/app/Title.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { unavailable } from "../../../packages/shell/src/cinema/available.ts";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import type { Shape } from "./shape.tsx";
import { ART, PLATE } from "./shape.tsx";
import { CoverPicture } from "./skin/site.tsx";

/** By the page's form: the share of the page at its left the words have, and where she rides in the rest. */
const LAID = {
  desk: { words: 0.44, at: { x: 0.72, wheels: 0.87, tall: 0.54 } },
  phone: { words: 0.62, at: { x: 0.8, wheels: 0.92, tall: 0.62 } },
} as const;

/** The title is a cover's, not a page's heading: its size on the desk, in the shell's own step for it. */
const COVER_TYPE = { "--fs-title": "78px" } as CSSProperties;

/** With the saved run won, a new run comes first: CONTINUE, which only opens that run's ending again, stands under it. */
const NEW_FIRST = `[data-run-over] [data-control="new-run"] { order: -1; }`;

export function Cover(props: ViewProps<Shape>) {
  const store = useStore();
  const { shell } = useSnap();
  const { w, h } = props.box.size;
  const { words, at } = LAID[props.box.form ?? "desk"];
  const tall = Math.round(h * at.tall);
  // A run in the slot that a new one would not give up has ended, and only a won one is offered then.
  const over = shell.screen === "title" && shell.save.kind === "ok" && store.givesUp() === null;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", ...COVER_TYPE }}>
      <div aria-hidden="true" data-region="cover-picture" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <Art artKey={PLATE.home} w={w} h={h} fit="cover" />
        <div style={{ position: "absolute", left: Math.round(w * at.x - tall / 2), top: Math.round(h * at.wheels) - tall, width: tall, height: tall }}>
          <Art artKey={`char/${ART.hero}/idle`} w={tall} h={tall} fit="contain" />
        </div>
        {!unavailable() && <CoverPicture still={store.clock.frozen() || levelOf(shell.settings.motion) === "off"} at={at} clock={store.clock} />}
        {/* The page's own dark under the words, gone by the time it reaches her. */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, var(--back) 8%, transparent 58%)", opacity: 0.88 }} />
      </div>
      {over && <style>{NEW_FIRST}</style>}
      <div {...(over ? { "data-run-over": "" } : {})} style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${words * 100}%` }}>{shell.screen === "newRun" ? <NewRun /> : <Title />}</div>
    </div>
  );
}
