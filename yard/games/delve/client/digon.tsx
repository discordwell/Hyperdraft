// Dig on, on the page after a fight won (2026-12-22; mechanics/course/digon.ts): one control that shows all of its price
// before the press. At its left the face as blocks, those she has dug on here gone; then the ore it gives; then the boss's
// own head and who waits with him, the health that one has by now, and what this dig adds to it. Its words are a tooltip.
// A press is seen (`Swing`): the pick comes down on the block, its ore flies up to the pack, and what it woke runs off
// into the dark.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { DIG_ON, digOnOreWords } from "../mechanics/course/digon.ts";
import { timesWord } from "../mechanics/course/words.ts";
import { oneOf } from "../mechanics/noise/index.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import { COURSE } from "../mechanics/types.ts";
import { metalInk } from "./bar.tsx";
import { figureAspect, look } from "./art.tsx";
import type { OpenFace } from "./shape.tsx";
import { INK } from "./skin.tsx";
import { BossHead, WaitFigure } from "./waits.tsx";

/** Its key among the page's legal actions. */
export const DIG_ON_KEY = `mech:${COURSE}:${DIG_ON}`;

/** What a press does, in words: the ore, who waits for it and when he comes in, and how often more she may. */
export function digOnWords(f: OpenFace): string {
  if (f.left === 0) return "This face is dug out.";
  const { who, was } = f.more;
  const goes = was === null ? `Its noise wakes ${oneOf(who.name)} with ${who.hp} health, which waits with ${f.boss} and steps in front of him on turn ${NOISE_TUNING.waitTurn}.` : `The ${was.name} waiting with ${f.boss} comes with ${who.hp} health, not ${was.hp}.`;
  return `Take ${digOnOreWords(f)}. ${goes} You can do this ${timesWord(f.left)}${f.made > 0 ? " more" : ""} here.`;
}

/** The swing's parts, each in slow moves of the shell's (320 ms) from the press: when it starts, and how long it takes. */
const over = (from: number, long: number): string => `calc(var(--t-slow) * ${long}) calc(var(--t-slow) * ${from})`;
const SWING_CSS = `
@keyframes delve-dig-pick{0%{opacity:0;transform:rotate(-75deg)}18%{opacity:1;transform:rotate(-95deg)}50%{opacity:1;transform:rotate(8deg)}66%{opacity:1;transform:rotate(-10deg)}80%{opacity:1;transform:rotate(-6deg)}100%{opacity:0;transform:rotate(-6deg)}}
@keyframes delve-dig-block{0%,99%{opacity:1}100%{opacity:0}}
@keyframes delve-dig-chip{0%{opacity:1;transform:none}100%{opacity:0;transform:translate(var(--cx),var(--cy)) rotate(200deg)}}
@keyframes delve-dig-ore{0%{opacity:0;transform:scale(.4)}12%{opacity:1;transform:translate(0,-60%) scale(1.25)}30%{opacity:1;transform:translate(0,-75%) scale(1.25)}92%{opacity:1}100%{opacity:0;transform:translate(var(--ox),var(--oy)) scale(.8)}}
@keyframes delve-dig-dark{0%{opacity:0}30%,78%{opacity:1}100%{opacity:0}}
@keyframes delve-dig-goes{0%{opacity:0;transform:none;filter:brightness(1.1)}10%{opacity:1}30%{transform:translate(calc(var(--gx) * .3),-26%)}45%{transform:translate(calc(var(--gx) * .5),0)}62%{transform:translate(calc(var(--gx) * .7),-18%);filter:brightness(.7)}100%{opacity:0;transform:translate(var(--gx),0) scale(.9);filter:brightness(0)}}
@keyframes delve-dig-grows{0%,60%{transform:none}80%{transform:scale(1.16)}100%{transform:none}}`;

/** Where the chips of a broken block fly, in its own widths. */
const CHIPS = [[-1.6, -1.5], [-0.7, -2.2], [0.8, -2], [1.7, -1.2], [1.4, 0.9]] as const;

/**
 * One dig on as it is seen, over the control and touching nothing: the pick down on block `n`, its chips, the ore up to
 * the pack's count on the bar, and what the noise woke running off to the side with room, into the dark.
 */
function Swing(props: { readonly n: number; readonly h: number; readonly metal: number; readonly ink: string; readonly who: string }) {
  const { h, n } = props;
  const ref = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState<{ readonly x: number; readonly y: number; readonly b: number; readonly fx: number; readonly ox: number; readonly oy: number; readonly gx: number } | null>(null);
  useLayoutEffect(() => {
    const host = ref.current?.parentElement ?? null;
    const block = host?.querySelectorAll("[data-face-block]")[n - 1];
    const figure = host?.querySelector("[data-waits-for]");
    if (host === null || block === undefined || figure === null || figure === undefined) return;
    const [r, b, f] = [host.getBoundingClientRect(), block.getBoundingClientRect(), figure.getBoundingClientRect()];
    // The page's own scale on the screen, so everything here is in its pixels.
    const k = host.offsetWidth === 0 ? 1 : r.width / host.offsetWidth;
    const count = document.querySelector(`[data-ore="${props.metal}"]`)?.getBoundingClientRect() ?? r;
    const right = innerWidth - r.right > 200 * k;
    setAt({ x: (b.left - r.left) / k, y: (b.top - r.top) / k, b: b.width / k, fx: (f.left - r.left) / k, ox: (count.left - b.left) / k, oy: (count.top - b.top) / k, gx: right ? (r.right - f.left) / k + h * 2 : (r.left - f.left) / k - h * 2.4 });
  }, []);
  const art = look.figureArt(props.who);
  const w = Math.round(Math.min(h * 1.15, h * figureAspect(art)));
  const pick = Math.round(h * 1.15);
  return (
    <span ref={ref} data-dig-swing={n} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-flight)" }}>
      <style>{SWING_CSS}</style>
      {at !== null && (
        <>
          <span style={{ position: "absolute", left: at.fx + at.gx + w / 2 - h * 0.8, top: -h * 0.05, width: h * 1.6, height: h * 1.1, borderRadius: "50% 50% 0 0 / 70% 70% 0 0", background: INK.soot, boxShadow: `0 0 ${Math.round(h * 0.2)}px ${INK.soot}`, opacity: 0, animation: `delve-dig-dark ${over(1, 3.4)} linear` }} />
          <span style={{ position: "absolute", left: at.fx, top: 0, opacity: 0, "--gx": `${at.gx}px`, animation: `delve-dig-goes ${over(0.9, 2.8)} linear` } as CSSProperties}>
            <span style={{ display: "block", ...(at.gx > 0 ? { transform: "scaleX(-1)" } : {}) }}>
              <Art artKey={art} w={w} h={h} fit="contain" />
            </span>
          </span>
          <span style={{ position: "absolute", left: at.x, top: at.y, width: at.b, height: at.b, boxSizing: "border-box", background: props.ink, border: "1px solid var(--ink)", opacity: 0, animation: `delve-dig-block ${over(0, 0.75)} linear` }} />
          {CHIPS.map(([cx, cy], i) => (
            <span key={i} style={{ position: "absolute", left: at.x + at.b * 0.3, top: at.y + at.b * 0.3, width: at.b * 0.42, height: at.b * 0.42, background: props.ink, border: "1px solid var(--ink)", opacity: 0, "--cx": `${cx * at.b}px`, "--cy": `${cy * at.b}px`, animation: `delve-dig-chip ${over(0.75, 1.1)} ease-out` } as CSSProperties} />
          ))}
          <span style={{ position: "absolute", left: at.x + at.b / 2 - h * 0.25, top: at.y + at.b / 2 - h * 0.25, opacity: 0, "--ox": `${at.ox}px`, "--oy": `${at.oy}px`, animation: `delve-dig-ore ${over(0.75, 2.4)} ease-in` } as CSSProperties}>
            <Glyph name="ore" size={Math.round(h * 0.5)} />
          </span>
          {/* Its head's point on the block, turning about the hand that holds it, down and to the left. */}
          <svg width={pick} height={pick} viewBox="0 0 24 24" style={{ position: "absolute", left: at.x + at.b / 2 - pick * 0.92, top: at.y + at.b / 2 - pick * 0.5, transformOrigin: "12% 96%", opacity: 0, animation: `delve-dig-pick ${over(0, 1.5)} ease-in`, overflow: "visible" }}>
            {[{ ink: INK.key, more: 1.8 }, { ink: null, more: 0 }].map(({ ink, more }) => (
              <g key={more} fill="none" strokeLinecap="butt">
                <path d="M3 23L15 6" stroke={ink ?? INK.wood} strokeWidth={2.6 + more} />
                <path d="M5.5 3.5C12 .8 19 3.4 22 12" stroke={ink ?? INK.paper} strokeWidth={3.4 + more} />
              </g>
            ))}
          </svg>
        </>
      )}
    </span>
  );
}

/** The dig on that has just been pressed here, by its number, or null: none yet, or the page keeps still. */
function useSwing(made: number): number | null {
  const { motion, speed } = useSnap().shell.settings;
  const opened = useRef(made);
  return made > opened.current && speed !== "instant" && levelOf(motion) !== "off" ? made : null;
}

/**
 * The control, `h` tall: `k` its key while it is open. `tight`, on a phone's column (150 px): smaller words,
 * and the health on a chip at the heads' feet.
 */
export function DigOnButton(props: { readonly face: OpenFace; readonly k: ActionKey | null; readonly h: number; readonly tight?: boolean; readonly style?: CSSProperties }) {
  const { face: f, h } = props;
  const tight = props.tight === true;
  const words = digOnWords(f);
  const tip = useTip({ title: "Dig on", line: words });
  const ink = metalInk(f.metal);
  const fill = ink === undefined ? {} : ({ "--ore-fill": ink, "--ore-vein": "var(--game-ink-paper)" } as CSSProperties);
  const pip = Math.round(h * 0.24);
  const swing = useSwing(f.made);
  const { who, was } = f.more;
  // 2026-12-22, asked for: the boss's own small head with what he has gained so far, and what this dig adds, a sign and a number.
  // The health stands on his side of the button: beside the ore it read as hers.
  const adds = who.hp - (was?.hp ?? 0);
  const px = tight ? 15 : Math.round(h * 0.4);
  const ore = (
    <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: px, lineHeight: 1 }}>
      <Glyph name="ore" size={px + 2} />
      {`+${f.ore}`}
    </span>
  );
  const heads = (
    <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "center" }}>
      <BossHead foe={f.foe} h={Math.round(h * (tight ? 0.52 : 0.8))} />
      <span key={swing} data-waits-for={f.boss} style={{ position: "relative", display: "inline-flex", marginLeft: Math.round(h * -0.16), ...(swing === null ? {} : { animation: `delve-dig-grows ${over(0, 4)}` }) }}>
        <WaitFigure who={who} bare h={Math.round(h * (tight ? 0.5 : 0.72))} />
      </span>
    </span>
  );
  const tally = (
    <span aria-hidden="true" data-wait-gained={was?.hp ?? 0} data-dig-adds={f.left > 0 ? adds : undefined} className="display" style={{ display: "inline-flex", alignItems: "center", gap: tight ? 2 : 3, fontSize: tight ? 12.5 : px, lineHeight: 1 }}>
      <Glyph name="health" size={tight ? 12 : px} />
      {was !== null && <span>{was.hp}</span>}
      {f.left > 0 && <span style={{ color: INK.hot }}>{`+${adds}`}</span>}
    </span>
  );
  return (
    <span style={{ position: "relative", display: "inline-flex", height: h, ...props.style }}>
      <ActionButton
        actionKey={f.left > 0 ? props.k : null}
        tip={tip}
        reason={words}
        attrs={{ "data-dig-on": String(f.left), "data-dig-ore": String(f.ore) }}
        style={{ display: "inline-flex", alignItems: "center", justifyContent: tight ? "space-between" : "center", gap: tight ? 4 : Math.round(h * 0.2), height: h, minHeight: h, padding: `0 ${tight ? 7 : 10}px`, whiteSpace: "nowrap", ...(tight ? { width: "100%", letterSpacing: "normal" } : {}), ...fill }}
      >
        <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: Math.round(h * 0.07) }}>
          <span className="display" style={{ fontSize: tight ? 13 : Math.round(h * 0.32), lineHeight: 1 }}>
            Dig on
          </span>
          <span aria-hidden="true" style={{ display: "inline-flex", gap: 3 }}>
            {Array.from({ length: f.made + f.left }, (_, i) => (
              <span key={i} data-face-block={i < f.made ? "dug" : "stands"} style={{ width: pip, height: pip, boxSizing: "border-box", border: "1px solid var(--ink)", background: i < f.made ? "transparent" : (ink ?? "var(--paper)") }} />
            ))}
          </span>
        </span>
        {tight ? (
          <span style={{ position: "relative", flex: "1 1 auto", height: h - 8 }}>
            {f.left > 0 && <span style={{ position: "absolute", left: 0, top: 2, display: "flex" }}>{ore}</span>}
            <span style={{ position: "absolute", right: 0, top: 0, display: "flex" }}>{heads}</span>
            <span style={{ position: "absolute", right: -3, bottom: -1, display: "flex", padding: "1px 4px", background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke-hair) solid var(--ink)", borderRadius: 4 }}>{tally}</span>
          </span>
        ) : (
          <>
            {f.left > 0 && ore}
            <span style={{ display: "inline-flex", alignItems: "center", gap: Math.round(h * 0.1) }}>
              {heads}
              {tally}
            </span>
          </>
        )}
      </ActionButton>
      {swing !== null && <Swing key={swing} n={swing} h={h} metal={f.metal} ink={ink ?? "var(--paper)"} who={f.wait.kind} />}
    </span>
  );
}
