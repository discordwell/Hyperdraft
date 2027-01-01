// Every way she has died, as far as this browser has seen: a wall of prints, the ones still to come dark. It opens from the
// count on the white edge of a lost run's print (death.tsx), and a press on one of them shows it large. What makes somebody
// walk up to the Town Clock on purpose.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { Death } from "./deaths.ts";
import { DEATHS, deathKey, deathSays } from "./deaths.ts";
import { useEscape } from "./escape.ts";
import { COSTS } from "./skin/palette.ts";

const KEY = "yard.only-skating.died";
function readDied(): readonly Death[] {
  try {
    const x: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(x) ? DEATHS.filter((d) => x.includes(d)) : [];
  } catch {
    return [];
  }
}
/** The ways this browser has seen, this run's among them from now on. */
export function useDied(now: Death | null): readonly Death[] {
  const [died, setDied] = useState(readDied);
  useEffect(() => {
    if (now === null || died.includes(now)) return;
    const all = [...died, now];
    setDied(all);
    try {
      localStorage.setItem(KEY, JSON.stringify(all));
    } catch {
      // No storage: the wall has this run's alone.
    }
  }, [now]);
  return died;
}
export const ALBUM = "Ways you've died";

/** So many prints in a row, and what is between them, px. */
const WALL = { desk: { row: 7, gap: 14, at: 44, edge: 5 }, phone: { row: 9, gap: 6, at: 16, edge: 2 } } as const;

export function Album(props: { readonly box: DesignBox; readonly died: readonly Death[]; /** This run's, which is marked. */ readonly now: Death | null; readonly onShut: () => void }): ReactNode {
  const { w, h } = props.box.size, form = props.box.form === "phone" ? "phone" : "desk", z = WALL[form], [large, setLarge] = useState<Death | null>(null);
  const shut = (): void => (large === null ? props.onShut() : setLarge(null));
  useEscape(true, shut);
  const wide = Math.floor((w - 2 * z.at - (z.row - 1) * z.gap) / z.row), print = (on: boolean): CSSProperties => ({ width: wide, height: Math.round((wide * 2) / 3), padding: 0, boxSizing: "border-box", border: `${z.edge}px solid ${on ? COSTS.bone : "#252b36"}`, background: "#11151c", borderRadius: 0, overflow: "hidden", display: "grid", placeItems: "center", color: "#3a4352", fontSize: Math.round(wide * 0.3), lineHeight: 1 });
  const big = Math.min(w * 0.94, (h * 0.94 * 3) / 2);
  return (
    <div data-region="album" role="dialog" aria-label={ALBUM} onClick={shut} style={{ position: "absolute", inset: 0, zIndex: "var(--z-dialog)", background: "rgb(7 10 16 / .97)", color: COSTS.bone, display: "flex", flexDirection: "column", justifyContent: "center", gap: form === "phone" ? 8 : 20, padding: `0 ${z.at}px`, boxSizing: "border-box", cursor: "pointer" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
        <h1 className="display" style={{ margin: 0, fontSize: form === "phone" ? 30 : 60, lineHeight: 1 }}>{ALBUM}</h1>
        <span style={{ fontSize: asText(form === "phone" ? 16 : 24) }}>{props.died.length} of {DEATHS.length}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${z.row}, ${wide}px)`, gap: z.gap }}>
        {DEATHS.map((d) =>
          props.died.includes(d) ? (
            <UiButton key={d} control={`died-${d}`} label={deathSays(d) ?? "Look at it"} onClick={(e) => (e.stopPropagation(), setLarge(d))} style={{ ...print(true), ...(d === props.now ? { outline: `${z.edge}px solid #e02c42` } : {}) }}>
              <Art artKey={deathKey(d)} w={wide - 2 * z.edge} h={Math.round((wide * 2) / 3) - 2 * z.edge} fit="cover" />
            </UiButton>
          ) : (
            <span key={d} aria-label="Not yet" className="display" style={print(false)}>?</span>
          ),
        )}
      </div>
      {large !== null && (
        <div onClick={(e) => (e.stopPropagation(), setLarge(null))} style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", background: "rgb(7 10 16 / .92)" }}>
          <div style={{ width: Math.round(big), height: Math.round((big * 2) / 3), boxSizing: "content-box", border: `${z.edge * 2}px solid ${COSTS.bone}`, background: "#11151c", overflow: "hidden" }}><Art artKey={deathKey(large)} w={Math.round(big)} h={Math.round((big * 2) / 3)} fit="cover" /></div>
        </div>
      )}
    </div>
  );
}
