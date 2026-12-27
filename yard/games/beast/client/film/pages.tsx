// The painted pages of the story, told as a film (2026-12-25): the painting fills the window and the camera goes slowly into
// it (film.ts, shots.ts), what is said stands under it as a film's words do and comes as it is said, and one picture comes in
// over the one before. Two pages of one painting are one shot, whose camera goes on. With motion off the paintings stand still
// and all words are there at once.
//
// What goes on from a page (CONTINUE, SKIP, two ways) is of whoever draws this, and so is what happens in a picture.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { hasCome } from "../../../../packages/shell/src/art/coming.ts";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import type { Said } from "../../../../packages/shell/src/ui/Caption.tsx";
import { struck } from "../../../../packages/shell/src/ui/struck-out.tsx";
import { deepOf, paintingOf, tinyOf } from "../art.tsx";
import { useMoves } from "../door.tsx";
import type { Film, Still } from "./film.ts";
import { filmOn } from "./film.ts";
import { PAINTED, eyeAt, isRed, saidAt, shakeAt, shotOf, shownBy } from "./shots.ts";
import { SparksOn } from "./sparks.ts";

/** One page: its painting by its art key, what is said on it, and whether whoever says it stands beside the picture and not in it: the words come from its edge. */
export type FilmPage = { readonly picture: string; readonly lines: readonly Said[]; readonly beside?: true };
/** What happens in a picture `at` ms into its page; at once where nothing moves. */
export type Moment = { readonly at: number; readonly do: () => void };

/** How long a picture takes to come in over the one before it, ms, where its shot says nothing else (`Shot.comes`). */
const COMES = 650;
/** How long a page's words wait for its painting, to come with the film as they are said; past that they all stand there, and the film begins when the painting is here. */
const WAITS = 350;
/** How long the camera takes up to the heads, as something comes to stand under the words. */
const LIFTS = 900;

/** A line in the pieces it is said in: its sentences, and the breath after a "..." or a ";". */
export const piecesOf = (text: string): readonly string[] => text.split(/(?<=[.!?;])\s+/);

/** Has a film ready for a painting, where there is one; false where it could not be had. */
async function fetched(film: Film, picture: string): Promise<boolean> {
  const painting = paintingOf(picture);
  return painting === null || film.load(picture, painting, deepOf(picture)).then(() => true, () => false);
}

const SHEET = `
@keyframes film-says { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@keyframes film-beside { from { opacity: 0; transform: translateX(-46px); } to { opacity: 1; transform: none; } }
`;

export function FilmPages(props: {
  readonly box: DesignBox;
  readonly pages: readonly FilmPage[];
  readonly n: number;
  /** A press on the picture; absent: whoever draws this hears it itself. */
  readonly onPress?: () => void;
  /** What stands under the words: nothing on most pages. The camera goes up as it comes, so that the heads stand over it. */
  readonly under?: ReactNode;
  /** The controls at the picture's foot: at the left, and at the right. */
  readonly aside?: ReactNode;
  readonly go?: ReactNode;
  /** Laid in the middle of the picture, whose film waits as long as it is there. */
  readonly holds?: ReactNode;
  readonly moments?: readonly Moment[];
}) {
  const { box, pages, under } = props, { size } = box, phone = box.form === "phone";
  const n = Math.min(pages.length - 1, Math.max(0, props.n)), page = pages[n]!, shot = shotOf(page.picture);
  const moves = useMoves(), store = useStore(), lifts = under != null, held = props.holds != null;
  const canvas = useRef<HTMLCanvasElement>(null), over = useRef<HTMLCanvasElement>(null), film = useRef<Film | null>(null);
  /** This page and no other, for one who shows them one by one, each in a list of its own (intro.tsx). */
  const said = `${n} ${page.picture} ${page.lines.map((l) => l.text).join(" ")}`;
  /** When the shot that stands began, and the one before it with how far that was, on the page's clock. */
  const began = useRef<{ readonly picture: string | null; readonly at: number; readonly was: { readonly picture: string; readonly ms: number } | null }>({ picture: null, at: 0, was: null });
  const now = useRef({ size, held, lifts, moments: props.moments ?? [] });
  now.current = { size, held, lifts, moments: props.moments ?? [] };
  const lifted = useRef<number | null>(null);
  /** The page whose film runs, and the one whose painting came too late for its words to wait. Drawn before the script no film comes, and they are said by the sheet alone; and as the script takes over the page they are on, they stay. */
  const [runs, setRuns] = useState<string | null>(typeof document === "undefined" ? said : null), [late, setLate] = useState<string | null>(typeof document !== "undefined" && document.querySelector("[data-early]") !== null ? said : null);
  /** Which painting has come whole: it stands under the film, and where none draws. Regression (a slow line, 2026-12-27): it waited for the film with its painting here, and until the script came, eleven seconds, the opening was a blur without a word. */
  const [whole, setWhole] = useState<string | null>(() => { const url = paintingOf(page.picture); return url !== null && hasCome(url) ? page.picture : null; });

  // Every painting of it is asked for at once, this one first; until one is here its blurred copy stands there.
  useLayoutEffect(() => {
    if (!moves || canvas.current === null) return;
    const made = filmOn(canvas.current);
    film.current = made;
    if (made === null) return;
    void (async () => {
      for (const picture of new Set([...pages.slice(n), ...pages.slice(0, n)].map((p) => p.picture))) await fetched(made, picture);
    })();
    return () => {
      film.current = null;
      made.end();
    };
  }, [moves]);

  useLayoutEffect(() => {
    let start = store.clock.now();
    const asked = start, was = began.current;
    let waited = false;
    if (was.picture !== page.picture) began.current = { picture: page.picture, at: start, was: was.picture === null ? null : { picture: was.picture, ms: start - was.at } };
    lifted.current = null;
    if (film.current !== null) void fetched(film.current, page.picture);
    let on = true, told = 0, stood = !moves;
    const sparks = new SparksOn(shot);
    store.clock.loop(() => {
      if (!on) return false;
      const { size, held, lifts, moments } = now.current;
      if (!stood) {
        const f = film.current;
        if (held || (f !== null && !f.ready(page.picture))) {
          if (!held && store.clock.now() - asked >= WAITS) {
            setLate(said);
            // The one before is gone, and what comes comes in over the blurred copy of itself.
            f?.draw([]);
            if (over.current !== null) over.current.style.visibility = "hidden";
            began.current = { ...began.current, was: null };
          }
          return true;
        }
        stood = true;
        waited = store.clock.now() - asked >= WAITS;
        start = store.clock.now();
        began.current = { ...began.current, at: start };
        setRuns(said);
      }
      const at = store.clock.now(), ms = at - start;
      while (told < moments.length && ms >= (moves ? moments[told]!.at : Math.min(300, moments[told]!.at))) moments[told++]!.do();
      if (lifts) lifted.current ??= at;
      const f = film.current, c = canvas.current;
      if (f !== null && c !== null) {
        // As fine as the paintings are and no finer.
        const dots = Math.min(globalThis.devicePixelRatio ?? 1, Math.max(1, PAINTED.w / size.w) * 1.15, 2);
        f.size(Math.round(size.w * dots), Math.round(size.h * dots));
        if (f.ready(page.picture)) {
          const { was } = began.current, shotMs = at - began.current.at, takes = shot.comes ?? COMES;
          const k = takes === 0 ? 1 : Math.min(1, shotMs / takes), first = was === null;
          const stills: Still[] = [];
          if (was !== null && k < 1 && f.ready(was.picture)) stills.push({ shot: shotOf(was.picture), ms: was.ms + shotMs, red: isRed(was.picture, was.ms), dim: 1 - 0.5 * k });
          const eye = eyeAt(shot, shotMs), [dx, dy] = shakeAt(page.picture, shotMs), to = lifted.current === null ? 0 : Math.min(1, (at - lifted.current) / LIFTS), up = to * to * (3 - 2 * to);
          stills.push({ shot, ms: shotMs, eye: { ...eye, at: [eye.at[0] + dx, eye.at[1] * (1 - up) + dy] }, red: isRed(page.picture, shotMs), alpha: first && !waited ? 1 : k, dim: first && !waited ? 0.35 + 0.65 * k : 1 });
          f.draw(stills);
          if (over.current !== null) sparks.draw(over.current, size, shotMs, eye);
        } else f.draw([]);
      }
      return moves || told < now.current.moments.length;
    });
    return () => {
      on = false;
    };
  }, [said, moves]);

  // With motion off and where no film draws, the painting itself, laid as the camera would leave it; and until it is whole, by
  // either way, a copy of it that came with the code, blurred. Regression (the lead on a slow line, 2026-12-25): ten seconds of
  // black without a word, and then half a painting.
  const eye = moves ? eyeAt(shot, 0) : (shot.still ?? shot.to), still = shownBy(lifts ? { ...eye, at: [eye.at[0], 0] } : eye, size), url = paintingOf(page.picture), tiny = tinyOf(page.picture);
  const laid: CSSProperties = { position: "absolute", left: (-still.x / still.w) * size.w, top: (-still.y / still.h) * size.h, width: size.w / still.w, height: size.h / still.h, maxWidth: "none" };
  const px = phone ? 17 : Math.round(Math.min(34, size.w / 54)), at = moves && !lifts ? saidAt(shot, page.lines.map((l) => piecesOf(l.text))) : null;
  const foot = (where: CSSProperties, what: ReactNode): ReactNode => lifts || held || what == null ? null : <div style={{ position: "absolute", bottom: 0, display: "flex", alignItems: "center", gap: phone ? 8 : 14, ...where }}>{what}</div>;
  return (
    // A press on the picture leaves the keys where they are.
    <div data-region="scene-over" onMouseDown={(e) => e.preventDefault()} onClick={props.onPress} style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#05080b", color: "#f6f1e6", cursor: lifts ? "default" : "pointer" }}>
      <style>{SHEET}</style>
      <div data-region="scene" style={{ position: "absolute", inset: 0 }}>
        <div data-region="scene-picture" data-picture={page.picture} style={{ position: "absolute", inset: 0 }}>
          {tiny !== null && <img key={`tiny ${page.picture}`} src={tiny} alt="" aria-hidden="true" draggable={false} style={{ ...laid, filter: `blur(${Math.round(size.w / 90)}px)${held ? " brightness(.35)" : ""}` }} />}
          {/* Always on the page, seen or not: what is fetched ahead stands back for a picture the page itself waits for (the shell's ahead.ts). In a box that is not seen until it is whole, so that the page's turn waits for it neither (coming.ts `forLater`): time stood still for the words too, for seconds. */}
          {url !== null && (
            <div key={page.picture} style={{ position: "absolute", inset: 0, opacity: whole === page.picture ? 1 : 0, transition: "opacity 240ms" }}>
              <img ref={(el) => void (el?.complete && el.naturalWidth > 0 && setWhole(page.picture))} onLoad={() => setWhole(page.picture)} src={url} alt="" draggable={false} data-art={page.picture} style={{ ...laid, ...(held ? { filter: "brightness(.35)" } : {}) }} />
            </div>
          )}
          {moves && <canvas ref={canvas} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />}
          {moves && <canvas ref={over} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", mixBlendMode: "screen" }} />}
          <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: lifts ? "62%" : page.lines.length === 0 ? 0 : page.lines.length > 1 ? "46%" : "36%", background: `linear-gradient(to top, rgba(3,6,9,.92) 0, rgba(3,6,9,${lifts ? 0.8 : 0.62}) 34%, rgba(3,6,9,${lifts ? 0.36 : 0.2}) 70%, rgba(3,6,9,0) 100%)`, transition: moves ? "height .6s" : "none" }} />
        </div>
        <div style={{ position: "absolute", left: phone ? 14 : 40, right: phone ? 14 : 40, bottom: phone ? 10 : 30, display: "flex", flexDirection: "column", gap: phone ? 8 : 20 }}>
          <Lines key={`${said} ${late === said}`} waits={moves && runs !== said && late !== said} page={page} at={late === said ? null : at} px={px} room={phone ? (props.aside == null ? 104 : 156) : 190} />
          {under}
          {foot({ left: 0 }, props.aside)}
          {foot({ right: 0 }, props.go)}
        </div>
        {props.holds}
      </div>
    </div>
  );
}

/** What is said on a page, as a film has it under its picture: who says it over each line, and each piece of it as it is said. From beside the picture it stands at its edge and comes in from there. */
function Lines(props: { /** The film has not begun: they are there to be read out, and not seen. */ readonly waits: boolean; readonly page: FilmPage; readonly at: readonly (readonly number[])[] | null; readonly px: number; readonly room: number }) {
  const { page, at, px, room } = props, beside = page.beside === true;
  const comes = (ms: number | undefined, name = "film-says"): CSSProperties => (ms === undefined ? {} : { animation: `${name} 420ms ease-out ${ms}ms both` });
  return (
    <div data-scene-lines="" style={{ opacity: props.waits ? 0 : undefined, display: "flex", justifyContent: beside ? "flex-start" : "center", padding: beside ? `0 ${room}px 0 0` : `0 ${room}px` }}>
      <div style={{ display: "flex", flexDirection: "column", gap: px * 0.35, maxWidth: px * 44, ...(beside ? comes(at?.[0]?.[0], "film-beside") : {}) }}>
        {page.lines.map((l, i) => (
          <p key={i} style={{ margin: 0, fontSize: px, lineHeight: 1.28, textWrap: "balance", textShadow: "0 2px 3px #000, 0 0 16px #000" } as CSSProperties}>
            {/* Whoever says two lines one after the other is named once. */}
            {l.by !== null && l.by !== page.lines[i - 1]?.by && (
              <span data-words="screen" className="display" style={{ display: "block", fontSize: px * 0.74, lineHeight: 1.2, color: "#ffc774", ...comes(at?.[i]?.[0]) }}>
                {struck(l.by)}
              </span>
            )}
            {piecesOf(l.text).map((x, j, all) => (
              <span key={j} data-words="story" style={comes(at?.[i]?.[j])}>
                {struck(x)}
                {j < all.length - 1 ? " " : ""}
              </span>
            ))}
          </p>
        ))}
      </div>
    </div>
  );
}
