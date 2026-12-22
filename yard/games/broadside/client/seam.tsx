// Between the roads: three pictures in a row, a line each, one after another. The first press shows them all, the next
// one drives on. The hull that was mended stands beside the way out.

import type { CSSProperties } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { type Panel, SEAMS } from "../content/seams.ts";
import { VOICE_NAMES } from "../content/voices.ts";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { actName } from "./engine.ts";
import { Go, Page, type Props, isPhone } from "./parts.tsx";
import { Face } from "./people.tsx";
import { Picture } from "./pictures.tsx";
import { roadOf, still } from "./stop.tsx";
import type { Facts, Mouth } from "./stops/stage.js";
import { takePictures } from "./stops/stage.js";

/** Time to look at a picture and read its line before the next one comes. */
const reading = (says: string): number => 1500 + says.length * 45;

/** How many of the pictures are up. A press while some are missing brings them all, and does nothing else. */
export function useTurns(panels: readonly Panel[], drawn: number): readonly [number, boolean] {
  const [up, setUp] = useState(still() ? panels.length : 1);
  const all = up >= panels.length;
  useEffect(() => {
    if (all || drawn < up) return;
    const timer = setTimeout(() => setUp(up + 1), reading(panels[up - 1]?.says ?? ""));
    return () => clearTimeout(timer);
  }, [up, all, drawn >= up]);
  useEffect(() => {
    if (all) return;
    const press = (e: Event): void => {
      if (e instanceof KeyboardEvent ? ![" ", "Enter", "ArrowRight", "e", "E"].includes(e.key) : (e.target as Element).closest("header, .bs-undo, [role=dialog]") !== null) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      setUp(panels.length);
    };
    addEventListener("click", press, true);
    addEventListener("keydown", press, true);
    return () => { removeEventListener("click", press, true); removeEventListener("keydown", press, true); };
  }, [all]);
  return [up, all];
}

function Said({ panel, mouth, phone }: { readonly panel: Panel; readonly mouth: Mouth | null; readonly phone: boolean }) {
  const at = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState({ left: 0, tail: "" });
  useLayoutEffect(() => {
    if (mouth === null || at.current === null) return;
    const w = at.current.offsetWidth, W = at.current.parentElement?.offsetWidth ?? w, edge = phone ? 7 : 14, y = at.current.offsetTop + at.current.offsetHeight - 3;
    const left = Math.min(Math.max(mouth.x - w * 0.4, edge), W - w - edge), x = Math.min(Math.max(mouth.x, left + 26), left + w - 26);
    const far = Math.hypot(mouth.x - x, mouth.y - y) || 1, k = Math.min(1 - 8 / far, 130 / far);
    setPlace({ left, tail: mouth.y > y + 12 ? `M${x - 10} ${y}L${x + (mouth.x - x) * k} ${y + (mouth.y - y) * k}L${x + 10} ${y}` : "" });
  }, [mouth]);
  return (
    <>
      <svg aria-hidden="true"><path d={place.tail} /></svg>
      <div ref={at} className="sm-said" style={{ left: place.left }}>
        {!phone && panel.who !== "other" && <Face who={panel.who} size={46} />}
        <p><b>{panel.name ?? VOICE_NAMES[panel.who as keyof typeof VOICE_NAMES]}</b><span>{panel.says}</span></p>
      </div>
    </>
  );
}

/** The pictures in a row, each drawn once into its canvas, the first one first. */
export function Panels(props: { readonly box: DesignBox; readonly panels: readonly Panel[]; readonly up: number; readonly facts?: Facts; readonly onDrawn: (n: number) => void }) {
  const { box, panels, up } = props;
  const row = useRef<HTMLDivElement>(null);
  const [mouths, setMouths] = useState<readonly Mouth[]>([]);
  const key = panels.map((p) => p.scene).join();
  useEffect(() => {
    if (row.current === null) return;
    const canvases = [...row.current.querySelectorAll("canvas")];
    setMouths([]);
    return takePictures(panels.map((p, i) => ({ id: p.scene, canvas: canvases[i] as HTMLCanvasElement, w: canvases[i]?.offsetWidth ?? 1, h: canvases[i]?.offsetHeight ?? 1 })), {
      phone: isPhone(box), facts: props.facts ?? {}, onTaken: (i, mouth) => { setMouths((was) => [...was, mouth]); props.onDrawn(i + 1); },
    });
  }, [key, isPhone(box)]);
  return (
    <div className="sm-row" ref={row} style={{ "--n": panels.length } as CSSProperties}>
      {panels.map((p, i) => (
        <figure key={p.scene} className="sm-panel" data-up={i < up && i < mouths.length}>
          <canvas />
          {i < mouths.length && <Said panel={p} mouth={mouths[i] ?? null} phone={isPhone(box)} />}
        </figure>
      ))}
    </div>
  );
}

export function SeamPage(props: Props) {
  const { box, model } = props;
  const page = model.obs?.page;
  const act = model.obs?.act ?? 1;
  const panels = SEAMS[act] ?? [];
  const [drawn, setDrawn] = useState(0);
  const [up, all] = useTurns(panels, drawn);
  if (page === undefined || !("at" in page) || page.at !== "seam") return null;
  return (
    <Page {...props} at="seam" behind={<div className="st-under" data-road={roadOf(act + 1)} />} corner={<Go actionKey="on" quiet={!all}>{actName(act + 1)}</Go>}>
      <Panels box={box} panels={panels} up={up} onDrawn={setDrawn} />
      {page.mends > 0 && <b className="sm-mend"><Picture name="hammer" size={isPhone(box) ? 24 : 38} />+{page.mends}<small>hull</small></b>}
    </Page>
  );
}

export const SEAM_CSS = `
.bs[data-page="seam"] .bs-main, .bs[data-page="end"] .bs-main { position: static; }
.sm-row { position: absolute; left: 43px; right: 43px; top: calc(var(--bar) + 22px); bottom: 118px; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 38px; }
.sm-panel { position: relative; margin: 0; border-radius: 10px; overflow: hidden; background: #fffdf4; box-shadow: 0 0 0 8px #fffdf4, 0 0 0 11px #22104a, 0 9px 0 9px #1a0c3a40; opacity: 0; translate: 0 26px; rotate: .8deg; transition: opacity .24s, translate .34s cubic-bezier(.2, 1.4, .5, 1), rotate .34s; }
.sm-panel[data-up="true"] { opacity: 1; translate: 0 0; rotate: 0deg; }
.sm-panel canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.sm-panel > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.sm-panel > svg path { fill: #fffdf4; stroke: #22104a; stroke-width: 2.5; stroke-linejoin: round; }
.sm-said { position: absolute; top: 14px; width: max-content; max-width: calc(100% - 28px); display: flex; align-items: center; gap: 12px; padding: 9px 18px 11px 11px; color: #22104a; background: #fffdf4; border-radius: 15px; box-shadow: 0 0 0 2.5px #22104a; }
.sm-said::after { content: ""; position: absolute; inset: 0; border-radius: 15px; background: #fffdf4; z-index: -1; }
.sm-said .bv-face { flex: none; animation: none; box-shadow: 0 0 0 2px #22104a; border-radius: 50%; }
.sm-said p { display: grid; gap: 1px; padding-left: 5px; font-size: 21px; line-height: 1.18; text-wrap: balance; }
.sm-said b { font: 700 15px/1.1 var(--font-display); color: #6a4fb0; }
.bs .sm-mend { position: absolute; left: 32px; bottom: 28px; display: flex; align-items: center; gap: 9px; padding: 8px 18px 9px 13px; border-radius: 12px; font: 700 32px/1 var(--font-display); color: #0a8a55; background: #fffdf4; box-shadow: 0 0 0 2.5px #22104a; }
.bs .sm-mend small { font: 500 17px/1 var(--font-body); color: #4b3d6e; }
.bs[data-form="phone"] .sm-row { left: 14px; right: 14px; top: calc(var(--bar) + 10px); bottom: 66px; gap: 18px; }
.bs[data-form="phone"] .sm-panel { border-radius: 6px; box-shadow: 0 0 0 4px #fffdf4, 0 0 0 6px #22104a, 0 5px 0 5px #1a0c3a40; }
.bs[data-form="phone"] .sm-said { top: 7px; max-width: calc(100% - 14px); padding: 4px 11px 6px 7px; border-radius: 10px; box-shadow: 0 0 0 2px #22104a; }
.bs[data-form="phone"] .sm-said p { font-size: 13.5px; line-height: 1.14; gap: 0; }
.bs[data-form="phone"] .sm-said b { font-size: 11px; }
.bs[data-form="phone"] .sm-mend { left: 12px; bottom: 12px; font-size: 20px; padding: 6px 12px 7px 8px; gap: 6px; border-radius: 9px; }
.bs[data-form="phone"] .sm-mend small { font-size: 13px; }
@media (prefers-reduced-motion: reduce) { .sm-panel { transition: none; } }
`;
