// For whoever lays the balloons: with `?layout=1` in the address each of them can be dragged on the page, its tail by the
// red dot at its end, its longest line by the blue one; beside the page stands what a letterer would mend, and what to
// write into the page's file. On the game's own small server (`alone/serve.mjs`) SAVE writes it there.

import type { PointerEvent, ReactNode } from "react";
import { useState } from "react";
import { createPortal } from "react-dom";
import { boxOf, lay } from "./draw.ts";
import { odd } from "./odd.ts";
import { type Balloon, PAGE, type Page, type Point } from "./page.ts";

const ON = typeof location !== "undefined" && new URLSearchParams(location.search).has("layout");
export type Laying = { readonly on: boolean; readonly pages: readonly Page[]; readonly set: (page: string, panel: string, i: number, to: Partial<Balloon>) => void };

export function useLaid(given: readonly Page[]): Laying {
  const [edits, edit] = useState<Readonly<Record<string, Partial<Balloon>>>>({});
  if (!ON) return { on: false, pages: given, set: () => undefined };
  const pages = given.map((page): Page => ({ ...page, panels: page.panels.map((p) => (p.says === undefined ? p : { ...p, says: p.says.map((b, i) => ({ ...b, ...edits[`${page.id}/${p.id}/${i}`] })) })) }));
  return { on: true, pages, set: (page, panel, i, to) => edit((all) => ({ ...all, [`${page}/${panel}/${i}`]: { ...all[`${page}/${panel}/${i}`], ...to } })) };
}

const near = (p: Point): string => `[${Math.round(p[0])}, ${Math.round(p[1])}]`;
/** The numbers of a balloon as they stand in the page's file. */
const written = (b: Balloon): string => [`at: ${near(b.at)}`, ...(b.to === undefined ? [] : [`to: [${b.to.map(near).join(", ")}]`]), ...(b.wide === undefined ? [] : [`wide: ${Math.round(b.wide)}`])].join(", ");

export function Lay({ page, laid }: { readonly page: Page; readonly laid: Laying }): ReactNode {
  const [said, say] = useState("");
  const drag = (e: PointerEvent<SVGElement>, moves: (dx: number, dy: number) => Partial<Balloon>, panel: string, i: number): void => {
    e.stopPropagation(); e.preventDefault();
    const it = e.currentTarget, svg = it.ownerSVGElement!, k = PAGE.w / svg.getBoundingClientRect().width, x = e.clientX, y = e.clientY;
    it.setPointerCapture(e.pointerId);
    const on = (m: globalThis.PointerEvent): void => laid.set(page.id, panel, i, moves((m.clientX - x) * k, (m.clientY - y) * k)), off = (): void => { it.removeEventListener("pointermove", on); it.removeEventListener("pointerup", off); };
    it.addEventListener("pointermove", on); it.addEventListener("pointerup", off);
  };
  const all = page.panels.flatMap((p) => (p.says ?? []).map((b, i) => ({ p, b, i }))), lines = all.map(({ p, b, i }) => ({ panel: p.id, i, line: written(b) }));
  const save = async (): Promise<void> => { try { const r = await fetch("./__lay", { method: "POST", body: JSON.stringify({ page: page.id, lines: lines.map((l) => l.line) }) }); say(await r.text()); } catch { say("No server here that can write."); } };
  return (
    <>
      <svg className="hf-lay" viewBox={`0 0 ${PAGE.w} ${PAGE.h}`}>
        {all.map(({ p, b, i }) => { const l = lay(b), [x, y, w, h] = boxOf(l); return (
          <g key={`${p.id}${i}`}>
            <rect x={x} y={y} width={w} height={h} rx="8" onPointerDown={(e) => drag(e, (dx, dy) => ({ at: [b.at[0] + dx, b.at[1] + dy] }), p.id, i)} />
            {(b.to ?? []).map((t, k) => <circle key={k} cx={t[0]} cy={t[1]} r="11" onPointerDown={(e) => drag(e, (dx, dy) => ({ to: b.to!.map((o, j) => (j === k ? [o[0] + dx, o[1] + dy] : o)) }), p.id, i)} />)}
            <circle data-is="wide" cx={x + w} cy={y + h / 2} r="10" onPointerDown={(e) => drag(e, (dx) => ({ wide: Math.max(60, (b.wide ?? w - 40) + 2 * dx) }), p.id, i)} />
          </g>); })}
      </svg>
      {createPortal(<div className="hf-lay-says" style={{ position: "fixed" }} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => void navigator.clipboard.writeText(lines.map((l) => `${l.panel}: ${l.line}`).join("\n")).then(() => say("Copied."))}>Copy</button><button type="button" onClick={() => void save()}>Save</button> {said}
        {odd(page).map((o) => <p key={o}>{o}</p>)}
        <pre>{lines.map((l) => `${l.panel}: ${l.line}`).join("\n")}</pre>
      </div>, document.querySelector(".hf-album") ?? document.body)}
    </>
  );
}
