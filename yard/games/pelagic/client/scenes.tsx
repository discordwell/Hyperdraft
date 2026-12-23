// A picture of the story over the whole window (skin/story/), and across its foot a strip with its words and what goes on
// from it: a screen of the run's introduction (intro.ts) and the ending. The picture an act begins on (views.tsx `Begun`)
// says nothing, so its button stands alone in the corner. On a desk the strip is a plate over the picture's foot, as an Unknown's words stand on one; on a phone it is a
// band from side to side, so no button stands on the picture. A picture keeps what matters in it clear of both
// (skin/story/frame.ts).

import type { CSSProperties, ReactNode } from "react";
import { memo, useEffect, useMemo, useState } from "react";
import type { DesignBox, IntroDrawn, MotionLevel } from "../../../packages/shell/src/game.ts";
import { introLine } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { svgUrl } from "../../../packages/shell/src/art/seed.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import { STORY } from "./later.tsx";
import { read } from "./ready.ts";

/** How long one picture takes to sink into the next, by motion level; a cut at off. */
const SINK_MS: Readonly<Record<MotionLevel, number>> = { off: 0, light: 520, lively: 640 };

/** The strip at its widest, and how far it stands from the window's edges, on a desk. */
const STRIP_W = 1240;
const STRIP_EDGE = 24;

/** One picture goes up past her as the next comes up from below; each a little nearer than at rest while it moves, so that no edge of it is seen (turns.ts has the same between pages). */
const DRESS = `
@keyframes pelagic-sinks-in { from { opacity: 0; transform: translateY(9%) scale(1.2); } 45% { opacity: 1; } }
@keyframes pelagic-sinks-out { to { opacity: 0; transform: translateY(-9%) scale(1.2); } }
@keyframes pelagic-said { from { opacity: 0; transform: translateY(10px); } }
[data-scene-lines=""] > div > * { animation: pelagic-said 260ms ease-out both; animation-delay: var(--said); }
[data-strip] :is([data-move-on="intro"], [data-move-on="scene"], [data-move-on="title"]) { background: var(--hot); color: var(--on-hot); border-color: var(--hot); }
body:has([data-strip] [data-control="rules"]) [data-region="page-rules"] { display: none; }
`;

const idOf = (picture: string): string => picture.slice(picture.indexOf("/") + 1);
/** The pictures the page holds ready, so that none of a scene's parts comes a moment after the others. */
const ready = new Map<string, readonly HTMLImageElement[]>();
/** Has the browser draw a picture of the story before the page turns to it. */
function readyFor(picture: string): void {
  const id = idOf(picture);
  const it = STORY.now().it;
  if (it === null || ready.has(id)) return;
  const html = it.storyAlive(id);
  if (html === null) return;
  // Two are enough: the one on the glass and the one after it.
  for (const old of [...ready.keys()].slice(0, -1)) ready.delete(old);
  ready.set(id, read(it.picturesIn(html)));
}
/** Holds `picture` ready from now on, once what draws it is here. Null: nothing. */
export function useReady(picture: string | null): void {
  const { it } = useLater(STORY);
  useEffect(() => {
    if (picture !== null && it !== null) readyFor(picture);
  }, [picture, it]);
}

/**
 * A picture of the story over the whole of its place, alive where it has parts that move (skin/story/, skin/alive.ts) and
 * the page moves. `high`: how much of what a place of another shape cuts off the picture is cut at its top, 0 to 1.
 */
const Picture = memo(function Picture(props: { readonly picture: string; readonly w: number; readonly h: number; readonly high: number; readonly still: boolean }) {
  const { picture, w, h, high } = props;
  const { it } = useLater(STORY);
  const frozen = typeof document !== "undefined" && document.documentElement.dataset["frozen"] !== undefined;
  const html = props.still || frozen || it === null ? null : it.storyAlive(idOf(picture));
  if (it === null || html === null) return <Art artKey={picture} w={w} h={h} />;
  const f = it.storyFrame;
  const k = Math.max(w / f.w, h / f.h);
  const place: CSSProperties = { position: "absolute", left: 0, top: 0, width: f.w, height: f.h, transformOrigin: "0 0", transform: `translate(${(w - f.w * k) / 2}px, ${(h - f.h * k) * high}px) scale(${k})` };
  return <div data-art={picture} data-art-status="drawn" aria-hidden="true" style={place} dangerouslySetInnerHTML={{ __html: html }} />;
});

/** A picture of the story by itself, still, over the whole of its place: here as soon as the story's part of the script is, long before the game's other pictures. */
export function StoryStill(props: { readonly picture: string }) {
  const { it } = useLater(STORY);
  const body = it?.storyArt(idOf(props.picture));
  const src = useMemo(() => (it === null || body === undefined ? null : svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${it.storyFrame.w} ${it.storyFrame.h}" width="${it.storyFrame.w}" height="${it.storyFrame.h}">${body}</svg>`)), [it, body]);
  return src === null ? null : <img alt="" draggable={false} src={src} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />;
}

/** The strip across a page's foot: its words, and at its ends `left` and `right`, their feet on one line. With no words, `right` alone in the corner. */
function Strip(props: { readonly box: DesignBox; readonly left?: ReactNode; readonly right: ReactNode; readonly children?: ReactNode }) {
  const phone = props.box.form === "phone";
  const { w } = props.box.size;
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

/**
 * The page: `picture` by its art key (and the `next`, held ready behind it), named `region` for what reads it; `left` and `right`, what stands at the strip's
 * ends, their feet on one line from page to page whatever is said between them; no strip with nothing on its right. A strip with the Rules control on it has
 * it in place of the page's own (packages/shell/src/ui/RunBar.tsx `PageRules`), which would stand on the picture.
 */
export function ScenePage(props: { readonly picture: string; readonly next?: string | undefined; readonly region: string; readonly box: DesignBox; readonly level: MotionLevel; readonly left?: ReactNode; readonly right?: ReactNode; readonly children?: ReactNode }) {
  const phone = props.box.form === "phone";
  const { w, h } = props.box.size;
  const ms = SINK_MS[props.level];
  useReady(props.next ?? null);
  // The picture before this one, till it has gone by.
  const [turn, setTurn] = useState<{ readonly now: string; readonly was: string | null }>({ now: props.picture, was: null });
  if (turn.now !== props.picture) setTurn({ now: props.picture, was: ms > 0 ? turn.now : null });
  return (
    <>
      <div data-region={props.region} style={{ position: "absolute", inset: 0, overflow: "hidden", background: "var(--ground)" }}>
        {[turn.was, turn.now].map((picture) =>
          picture === null ? null : (
            <div
              key={picture}
              data-scene={picture === turn.now ? "now" : "was"}
              onAnimationEnd={(e) => e.target === e.currentTarget && setTurn((t) => ({ ...t, was: null }))}
              style={{ position: "absolute", inset: 0, ...(turn.was === null ? {} : { animation: `pelagic-sinks-${picture === turn.now ? "in" : "out"} ${ms}ms cubic-bezier(.22,.7,.3,1) both` }) }}
            >
              {/* Over a phone's band the picture stands a little higher: of a won run's Maren it covered the feet. */}
              <Picture picture={picture} w={w} h={h} high={phone && props.children !== undefined ? 0.8 : 0.5} still={props.level === "off"} />
            </div>
          ),
        )}
      </div>
      {props.right !== undefined && (
        <Strip box={props.box} left={props.left} right={props.right}>
          {props.children}
        </Strip>
      )}
    </>
  );
}

/** How long after one line the next is said. */
const SAID_MS = 420;

/** What is said in a picture: each speaker's name, and beside it the line, one line under another. */
function Lines(props: { readonly lines: readonly Said[]; readonly phone: boolean; readonly still: boolean }) {
  return (
    <div data-scene-lines={props.still ? "still" : ""} style={{ alignSelf: "center", display: "grid", gridTemplateColumns: "auto auto", alignItems: "baseline", columnGap: props.phone ? 8 : 14, rowGap: props.phone ? 1 : 5, fontSize: props.phone ? "var(--fs-md)" : 24, lineHeight: 1.3 }}>
      {props.lines.map((l, i) => (
        <div key={i} style={{ display: "contents", ["--said" as string]: `${120 + i * SAID_MS}ms` }}>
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

/** A screen of the run's introduction (packages/shell/src/game.ts `Intro.draw`), of `pictures` in their order. */
export const introPage = (pictures: readonly string[]) => function IntroPage({ screen, box, level, skip, dots, go }: IntroDrawn): ReactNode {
  return (
    <ScenePage picture={screen.picture} next={pictures[pictures.indexOf(screen.picture) + 1]} region="intro-picture" box={box} level={level} left={skip} right={<div className="col" style={{ alignItems: "center", gap: 8 }}>{dots}{go}</div>}>
      <Lines key={screen.picture} lines={screen.lines.map(introLine)} phone={box.form === "phone"} still={level === "off"} />
    </ScenePage>
  );
}
