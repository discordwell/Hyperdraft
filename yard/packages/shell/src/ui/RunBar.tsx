// The run bar's frame (SPEC §4.2): a strip across the top of a page that holds the game's items (each a glyph and its
// number with its words in a tooltip: `BarItem`), the variant a run plays when it is not the default, the drawers' and
// the settings' buttons, and a line when the browser will not keep the save. What the bar shows is the game's view's;
// the frame is the shell's (screen R4, 2026-12-05: words on the bar were six of every page's words at rest).

import type { CSSProperties, ReactNode } from "react";
import { useSnap, useStore } from "../app/context.tsx";
import { BUILD_COMMIT } from "../app/variant.ts";
import { SETTINGS_DRAWER } from "../app/store.ts";
import { Glyph } from "./Glyph.tsx";
import type { TipWords } from "./Tip.tsx";
import { useTip } from "./Tip.tsx";

/**
 * A glyph and its number on the bar, its words a tooltip; a button when it opens something. `valueOf` names the
 * engine's field the number shows (page.ts `data-value-of`), so the screen checks hold it to the engine's.
 */
export function BarItem(props: { readonly glyph: string; readonly n?: number | string | undefined; readonly tip: TipWords; readonly label: string; readonly onClick?: (() => void) | undefined; readonly valueOf?: string | undefined; readonly control?: string | undefined }) {
  const tip = useTip(props.tip);
  const body = (
    <>
      <Glyph name={props.glyph} size={18} />
      {props.n !== undefined && <span data-value-of={props.valueOf}>{props.n}</span>}
    </>
  );
  const style: CSSProperties = { display: "inline-flex", alignItems: "center", gap: 5 };
  if (props.onClick === undefined)
    return (
      <span {...tip} role="img" aria-label={props.label} style={style}>
        {body}
      </span>
    );
  return (
    <button type="button" {...tip} data-control={props.control} aria-label={props.label} onClick={props.onClick} style={{ ...style, minHeight: 0, height: "100%", padding: "0 8px", fontSize: "var(--fs-md)", border: "none" }}>
      {body}
    </button>
  );
}

/** The settings' button, a glyph with its words a tooltip like every other control (ask T7-settings-tip). */
function SettingsButton(props: { readonly onClick: () => void }) {
  const tip = useTip({ title: "Settings", line: "Replay speed, motion, names and recording runs." });
  return (
    <button type="button" {...tip} data-control="settings" style={{ minHeight: 0, height: "100%", padding: "0 8px", fontSize: "var(--fs-md)", border: "none" }} onClick={props.onClick} aria-label="Settings">
      ≡
    </button>
  );
}

/** The variant the run plays, when it is not the game's default (BUILD.md V1; BRIEF 5.11): a mark, its title the tooltip's. */
function VariantMark(props: { readonly name: string | null }) {
  const store = useStore();
  const v = props.name === null ? undefined : store.game.engine.variants.find((x) => x.name === props.name);
  const tip = useTip({ title: v?.title ?? "", line: `A tuning of the game.${BUILD_COMMIT === null ? "" : ` Build ${BUILD_COMMIT}.`}` });
  if (v === undefined || v.isDefault) return null;
  return (
    <span {...tip} data-variant={v.name} role="img" aria-label={v.title} className="display" style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap" }}>
      {v.title.toUpperCase()}
    </span>
  );
}

/**
 * The bar: `left` and `right` are the game's items; `variant` the run's variant (null: the default or none). The
 * settings' button is always the last thing on it.
 */
export function RunBar(props: { readonly left?: ReactNode; readonly right?: ReactNode; readonly variant?: string | null; readonly style?: CSSProperties }) {
  const store = useStore();
  const snap = useSnap();
  return (
    <div data-region="run-bar" className="ink display" style={{ display: "flex", alignItems: "center", gap: 14, padding: "0 12px", borderBottom: "var(--stroke-hair) solid var(--line)", ...props.style }}>
      {props.left}
      <VariantMark name={props.variant ?? null} />
      <span style={{ flex: 1 }} />
      {props.right}
      <SettingsButton onClick={() => store.send({ kind: "drawer", open: SETTINGS_DRAWER })} />
      {snap.shell.saveError !== null && <span className="small">Not saving: this browser blocked storage.</span>}
    </div>
  );
}
