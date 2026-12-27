// The words set on a painting (set-words.ts), drawn over it in its own pixels: one SVG the size of the painting, laid
// over the picture as the picture is fitted, so the words scale with it at every window size. A line wider than its
// blank in the face the browser drew is shrunk to fit, once the faces have loaded, so no word leaves its paper.

import { useLayoutEffect, useRef } from "react";
import { HAND_FACE, INK, printed } from "../shared/theme/hand.ts";
import type { PictureWords, Run, WordBlock } from "./set-words.ts";
import { SET_WORDS, wordsOf } from "./set-words.ts";

/** Shrinks each line wider than its blank, about where it is anchored, so it fits. */
function fitLines(svg: SVGSVGElement): void {
  for (const t of svg.querySelectorAll<SVGTextElement>("text[data-fit]")) {
    t.removeAttribute("transform");
    const w = t.getBBox().width;
    const max = Number(t.dataset["fit"]);
    if (w <= max || w === 0) continue;
    const x = Number(t.getAttribute("x"));
    const y = Number(t.getAttribute("y"));
    t.setAttribute("transform", `translate(${x} ${y}) scale(${(max / w).toFixed(4)}) translate(${-x} ${-y})`);
  }
}

function RunSpan(props: { readonly run: Run; readonly b: WordBlock }) {
  const r = props.run;
  const hand = !printed(r.ink);
  return (
    <tspan data-set-word={r.text.trim()} data-ink={r.ink} fill={INK[r.ink]} fontSize={r.size ?? (hand ? props.b.hand : props.b.print)} style={{ fontFamily: hand ? HAND_FACE : "var(--font-display)", letterSpacing: hand || r.text.startsWith("_") ? undefined : "0.04em" }}>
      {r.text}
    </tspan>
  );
}

/**
 * `set` drawn over its painting: `id` names it for the checks (`data-set-words`), `fit` is how the picture under it is
 * fitted. Each block may carry a name of its own (`data-<attr>` on its group: the Ledger's masthead and headline).
 */
export function WordsOn(props: { readonly set: PictureWords; readonly id: string; readonly fit: "cover" | "fill"; readonly names?: readonly (string | null)[]; readonly attr?: string }) {
  const set = props.set;
  const ref = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const svg = ref.current;
    if (svg === null) return;
    const fit = () => {
      if (svg.isConnected) fitLines(svg);
    };
    fit();
    // The hand face loads when first drawn: fit again once it has.
    const fonts = document.fonts;
    void fonts.ready.then(fit);
    fonts.addEventListener("loadingdone", fit);
    return () => fonts.removeEventListener("loadingdone", fit);
  }, [props.id]);
  const [W, H] = set.size;
  return (
    <svg
      ref={ref}
      data-set-words={props.id}
      // Counted apart from the screen's words, as story v3 7 counts a cutscene without its set words. The counter
      // (hooks/words.ts, a guarded file) has no kind for words on a picture yet, so they count as a card's rules text
      // does, apart and beside the count, until a harness stage gives them their own (2026-12-08).
      data-words="rules"
      role="img"
      aria-label={wordsOf(set)}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio={props.fit === "cover" ? "xMidYMid slice" : "none"}
      // Drawn from their outlines, not at a size of the screen's own: a found picture comes up out of the case's folder
      // from small (hub/Close.tsx), and Chromium kept its words at the size they had there, three times too large and off
      // the page, so the paybook's two stamps stood empty (a cold reader, 2026-12-27). Pages with story lines hid it: they
      // are laid out again as the lines are typed.
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "hidden", textRendering: "geometricPrecision" }}
    >
      {/* A stand-in for what the painting lacks, under the words set on it (set-words.ts `drawn`). */}
      {set.drawn !== undefined && <g data-stand-in={props.id} dangerouslySetInnerHTML={{ __html: set.drawn }} />}
      {set.blocks.map((b, i) => {
        const [x, y, w, h] = b.box;
        const name = props.names?.[i] ?? null;
        return (
          <g key={i} data-word-block={i} {...(name !== null && props.attr !== undefined ? { [`data-${props.attr}`]: name } : {})} transform={b.turn === undefined ? undefined : `rotate(${b.turn} ${x + w / 2} ${y + h / 2})`}>
            <rect data-word-box="true" x={x} y={y} width={w} height={h} fill="none" visibility="hidden" />
            {b.lines.map((line, k) => {
              const ty = y + (h * (k + 0.5)) / b.lines.length;
              const tx = b.align === "middle" ? x + w / 2 : x;
              return (
                <text key={k} data-fit={w} x={tx} y={ty} textAnchor={b.align} dominantBaseline="central" style={{ whiteSpace: "pre" }}>
                  {line.map((r, j) => (
                    <RunSpan key={j} run={r} b={b} />
                  ))}
                </text>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * The words set on `picture` (a key of SET_WORDS: the painting's art key, or its art key and the one place it carries
 * them, `office/prop/tag@act2-day5`), over it; nothing for a picture with none. `fit` is how the picture under it is
 * fitted.
 */
export function SetWords(props: { readonly picture: string; readonly fit: "cover" | "fill" }) {
  const set = SET_WORDS[props.picture];
  if (set === undefined) return null;
  return <WordsOn set={set} id={props.picture} fit={props.fit} />;
}
