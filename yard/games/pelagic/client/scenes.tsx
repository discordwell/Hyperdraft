// A picture of the story over the whole window (skin/story/), and across its foot a strip with its words and what goes on
// from it: a screen of the run's introduction (intro.ts) and the ending. The picture an act begins on (views.tsx `Begun`)
// says nothing, so its button stands alone in the corner. On a desk the strip is a plate over the picture's foot, as an Unknown's words stand on one; on a phone it is a
// band from side to side, so no button stands on the picture. A picture keeps what matters in it clear of both
// (skin/story/frame.ts).

import type { ReactNode } from "react";
import type { DesignBox, IntroDrawn, MotionLevel } from "../../../packages/shell/src/game.ts";
import { introLine } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";

/** How long a picture takes to come up, by motion level; none at off. */
const IN_MS: Readonly<Record<MotionLevel, number>> = { off: 0, light: 260, lively: 520 };

/** The strip at its widest, and how far it stands from the window's edges, on a desk. */
const STRIP_W = 1240;
const STRIP_EDGE = 24;

const DRESS = `
@keyframes pelagic-scene { from { opacity: 0; } }
[data-strip] :is([data-move-on="intro"], [data-move-on="scene"], [data-move-on="title"]) { background: var(--hot); color: var(--on-hot); border-color: var(--hot); }
body:has([data-strip] [data-control="rules"]) [data-region="page-rules"] { display: none; }
`;

/**
 * The page: `picture` by its art key, named `region` for what reads it; `left` and `right`, what stands at the strip's
 * ends, their feet on one line from page to page whatever is said between them. A strip with the Rules control on it has
 * it in place of the page's own (packages/shell/src/ui/RunBar.tsx `PageRules`), which would stand on the picture.
 */
export function ScenePage(props: { readonly picture: string; readonly region: string; readonly box: DesignBox; readonly level: MotionLevel; readonly left?: ReactNode; readonly right: ReactNode; readonly children?: ReactNode }) {
  const phone = props.box.form === "phone";
  const { w, h } = props.box.size;
  const ms = IN_MS[props.level];
  const wide = Math.min(STRIP_W, w - 2 * STRIP_EDGE);
  const bare = props.children === undefined;
  const strip = bare
    ? { right: phone ? PHONE.edge : STRIP_EDGE, bottom: phone ? PHONE.gap : STRIP_EDGE }
    : phone
    ? { left: 0, right: 0, bottom: 0, gap: PHONE.gap, padding: `${PHONE.gap}px ${PHONE.edge}px`, borderWidth: "var(--stroke) 0 0", borderRadius: 0 }
    : { left: (w - wide) / 2, width: wide, bottom: STRIP_EDGE, gap: 24, padding: "16px 20px" };
  return (
    <>
      <style>{DRESS}</style>
      <div data-region={props.region} style={{ position: "absolute", inset: 0, overflow: "hidden", background: "var(--ground)" }}>
        <div key={props.picture} style={{ width: "100%", height: "100%", ...(ms > 0 ? { animation: `pelagic-scene ${ms}ms ease-out both` } : {}) }}>
          {/* Over a phone's band the picture stands a little higher: of a won run's Maren it covered the feet. */}
          <Art artKey={props.picture} w={w} h={h} {...(phone && !bare ? { style: { objectPosition: "center 80%" } } : {})} />
        </div>
      </div>
      <div data-strip="" className={bare ? undefined : "plate"} style={{ position: "absolute", display: "grid", gridTemplateColumns: bare ? "auto" : "1fr minmax(0, auto) 1fr", alignItems: "end", ...strip }}>
        {!bare && (
          <div className="row" style={{ flexWrap: "nowrap" }}>
            {props.left}
          </div>
        )}
        {props.children}
        <div className="row" style={{ flexWrap: "nowrap", justifyContent: "flex-end" }}>
          {props.right}
        </div>
      </div>
    </>
  );
}

/** What is said in a picture: each speaker's name, and beside it the line, one line under another. */
function Lines(props: { readonly lines: readonly Said[]; readonly phone: boolean }) {
  return (
    <div data-scene-lines="" style={{ alignSelf: "center", display: "grid", gridTemplateColumns: "auto auto", alignItems: "baseline", columnGap: props.phone ? 8 : 14, rowGap: props.phone ? 1 : 5, fontSize: props.phone ? "var(--fs-md)" : 24, lineHeight: 1.3 }}>
      {props.lines.map((l, i) => (
        <div key={i} style={{ display: "contents" }}>
          {l.by !== null && (
            <span data-words="screen" data-intro-by="" className="display" style={{ fontSize: props.phone ? "var(--fs-xs)" : "var(--fs-md)", opacity: 0.85, textAlign: "right" }}>
              {l.by}
            </span>
          )}
          <p data-words="story" style={{ margin: 0, textWrap: "balance", ...(l.by === null ? { gridColumn: "1 / -1", textAlign: "center" } : {}) }}>
            {l.text}
          </p>
        </div>
      ))}
    </div>
  );
}

/** A screen of the run's introduction (packages/shell/src/game.ts `Intro.draw`). */
export function introPage({ screen, box, level, skip, dots, go }: IntroDrawn): ReactNode {
  return (
    <ScenePage picture={screen.picture} region="intro-picture" box={box} level={level} left={skip} right={<div className="col" style={{ alignItems: "center", gap: 8 }}>{dots}{go}</div>}>
      <Lines lines={screen.lines.map(introLine)} phone={box.form === "phone"} />
    </ScenePage>
  );
}
