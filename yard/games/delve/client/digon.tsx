// Dig on, on the page after a fight won (2026-12-22; mechanics/course/digon.ts): one control that shows all of its price
// before the press. At its left the face as blocks, those she has dug on here gone; then the ore it gives; then who goes
// ahead for it, as he would stand with the act's boss, his health going up where he waits already. Its words are a tooltip.

import type { CSSProperties } from "react";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { DIG_ON, digOnOreWords } from "../mechanics/course/digon.ts";
import { timesWord } from "../mechanics/course/words.ts";
import { oneOf } from "../mechanics/noise/index.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import { COURSE } from "../mechanics/types.ts";
import { metalInk } from "./bar.tsx";
import type { OpenFace } from "./shape.tsx";
import { WaitFigure } from "./waits.tsx";

/** Its key among the page's legal actions. */
export const DIG_ON_KEY = `mech:${COURSE}:${DIG_ON}`;

/** What a press does, in words: the ore, who waits for it and when he comes in, and how often more she may. */
export function digOnWords(f: OpenFace): string {
  if (f.left === 0) return "This face is dug out.";
  const { who, was } = f.more;
  const goes = was === null ? `Its noise wakes ${oneOf(who.name)} with ${who.hp} health, which waits with ${f.boss} and steps in front of him on turn ${NOISE_TUNING.waitTurn}.` : `The ${was.name} waiting with ${f.boss} comes with ${who.hp} health, not ${was.hp}.`;
  return `Take ${digOnOreWords(f)}. ${goes} You can do this ${timesWord(f.left)}${f.made > 0 ? " more" : ""} here.`;
}

/**
 * The control, `h` tall: `k` its key while it is open. `tight`, on a phone's column (150 px): smaller words, and the boss's
 * sign over the figure instead of before it.
 */
export function DigOnButton(props: { readonly face: OpenFace; readonly k: ActionKey | null; readonly h: number; readonly tight?: boolean; readonly style?: CSSProperties }) {
  const { face: f, h } = props;
  const tight = props.tight === true;
  const words = digOnWords(f);
  const tip = useTip({ title: "Dig on", line: words });
  const ink = metalInk(f.metal);
  const fill = ink === undefined ? {} : ({ "--ore-fill": ink, "--ore-vein": "var(--game-ink-paper)" } as CSSProperties);
  const pip = Math.round(h * 0.17);
  const { who, was } = f.more;
  const boss = <Glyph name="boss" size={Math.round(h * (tight ? 0.32 : 0.4))} />;
  return (
    <ActionButton
      actionKey={f.left > 0 ? props.k : null}
      tip={tip}
      reason={words}
      attrs={{ "data-dig-on": String(f.left), "data-dig-ore": String(f.ore) }}
      style={{ display: "inline-flex", alignItems: "center", justifyContent: tight ? "space-between" : "center", gap: tight ? 4 : Math.round(h * 0.2), height: h, minHeight: h, padding: `0 ${tight ? 7 : 10}px`, whiteSpace: "nowrap", ...(tight ? { letterSpacing: "normal" } : {}), ...fill, ...props.style }}
    >
      <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: Math.round(h * 0.09) }}>
        <span className="display" style={{ fontSize: tight ? 13 : Math.round(h * 0.32), lineHeight: 1 }}>
          Dig on
        </span>
        <span aria-hidden="true" style={{ display: "inline-flex", gap: 3 }}>
          {Array.from({ length: f.made + f.left }, (_, i) => (
            <span key={i} data-face-block={i < f.made ? "dug" : "stands"} style={{ width: pip, height: pip, boxSizing: "border-box", border: "1px solid var(--ink)", background: i < f.made ? "transparent" : (ink ?? "var(--paper)") }} />
          ))}
        </span>
      </span>
      {f.left > 0 && (
        <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 2, ...(tight ? { alignSelf: "flex-start", marginTop: 7 } : {}), fontSize: tight ? 15 : Math.round(h * 0.4), lineHeight: 1 }}>
          <Glyph name="ore" size={tight ? 17 : Math.round(h * 0.42)} />
          {`+${f.ore}`}
        </span>
      )}
      <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
        {!tight && boss}
        {/* Nobody waits yet: one more comes. */}
        {was === null && (
          <span className="display" style={{ fontSize: tight ? 15 : Math.round(h * 0.4), lineHeight: 1 }}>
            +
          </span>
        )}
        <span style={{ position: "relative", display: "inline-flex" }}>
          <WaitFigure who={was ?? who} to={f.left > 0 && was !== null ? who.hp : null} h={Math.round(h * (tight ? 0.74 : 0.86))} />
          {tight && <span style={{ position: "absolute", right: -2, top: -5, display: "flex" }}>{boss}</span>}
        </span>
      </span>
    </ActionButton>
  );
}
