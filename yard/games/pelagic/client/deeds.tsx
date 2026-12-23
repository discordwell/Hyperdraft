// What this fight pays beside the win, by the catch it joins: for each deed what earns it, drawn, and its +10. Regression (a
// stranger's whole run, 2026-12-23): under the net stood "+0" and "+10" in small letters, he asked in ten fights "ten of what?",
// and learned in the fourth that Bosun and Whisk had to stand there. A picture of what it asks is lit while it is so. By the
// orders as they stand (board.ts `deeds`) what this turn would lose is tipped over and in the colour of loss before END TURN;
// what is lost for good sinks out of her plate, and its row is gone. As the fight is won, those done go up into the net.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { MotionLevel } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { TERM } from "../content/term-ids.ts";
import type { FallView } from "../mechanics/fall/observe.ts";
import { TOGETHER } from "../mechanics/fall/run.ts";
import { DEED_NAME } from "../mechanics/fall/words.ts";
import { LOSS } from "./board/skin-paint.ts";
import { ART, FIG, THING } from "./shape.tsx";

type Deed = FallView["deeds"][number];

/** How tall one deed's row is under the net, in px. */
export const DEED_ROW = 28;
/** Lost for good: only what touched her cannot be made good again. */
const lost = (d: Deed): boolean => d.deed === "untouched" && !d.now;

const CSS = `
[data-deed][data-moves] [data-deed-has="true"] { animation: deed-has 420ms cubic-bezier(.3,1.5,.5,1); }
@keyframes deed-has { from { scale: .5; } 55% { scale: 1.35; } }
[data-won] [data-deed] { transition: opacity .3s linear .3s; opacity: 0; }
[data-won] [data-deed][data-moves][data-done] { transition: none; opacity: 1; animation: deed-paid calc(.42s * var(--pace, 1)) cubic-bezier(.5,0,.8,.6) calc(.5s * var(--pace, 1)) both; }
@keyframes deed-paid { 25% { translate: 0 4px; } to { translate: -14px var(--up); scale: .3; opacity: 0; } }
`;

/** Each thing it asks for, as itself and small: what is not so is its shape alone, pale, as an empty place is. */
function Asks(props: { readonly it: Deed; readonly tall: number; readonly tips: boolean }) {
  const { it, tall } = props;
  const one = (i: number, picture: ReactNode, style: CSSProperties): ReactNode => (
    <span key={i} data-deed-has={it.has[i]} style={{ position: "absolute", lineHeight: 0, ...style, ...(it.has[i] === true ? {} : { filter: "brightness(0) invert(1)", opacity: 0.34 }) }}>{picture}</span>
  );
  const box = (wide: number): CSSProperties => ({ position: "relative", flex: "none", width: wide, height: tall, ...(props.tips ? { rotate: "32deg" } : {}) });
  if (it.deed === "untouched") return <span style={box(tall)}>{one(0, <Glyph name="health" size={tall - 2} />, { left: 1, top: 1 })}</span>;
  // A crowd is a small school, two behind the one that leads it.
  if (it.deed === "crowd") return <span style={box(Math.round(tall * 1.7))}>{it.has.map((_, i) => one(i, <Art artKey={ART.crew("fry")} w={tall * 1.05} h={tall * 0.5} fit="contain" />, { left: tall * (i === 1 ? 0.65 : 0), top: tall * 0.27 * i - 1 + tall * 0.02 }))}</span>;
  const w = tall * 1.32;
  return <span style={box(Math.round(w + tall * 0.95))}>{TOGETHER.map((key, i) => one(i, <Art artKey={ART.crew(key)} w={w} h={tall} fit="contain" />, { left: i * tall * 0.95, top: i * 1.5 - 1 }))}</span>;
}

/** One deed: what earns it, and what it pays. */
function Row(props: { readonly it: Deed; /** Whether it is done as this turn would leave it. */ readonly then: boolean; readonly moves: boolean; /** Its row, from the top. */ readonly i: number }) {
  const { it, then } = props;
  const goes = it.now && !then;
  const tip = useTip({ title: DEED_NAME[it.deed], line: `${it.pays} catch more if, as you win, ${it.says}.${goes ? " This turn loses it." : ""}` }, { page: THING.term(TERM.deeds) });
  const on = goes ? LOSS : then ? "var(--game-glow)" : "var(--line)";
  return (
    <span {...tip} role="img" aria-label={`${DEED_NAME[it.deed]}: ${it.pays} catch more, ${it.now ? "so now" : "not now"}`} data-deed={it.deed} {...(props.moves ? { "data-moves": "" } : {})} {...(it.now ? { "data-done": "" } : {})} style={{ ["--up" as string]: `${-40 - props.i * DEED_ROW}px`, display: "flex", alignItems: "center", justifyContent: "center", gap: 2, boxSizing: "border-box", pointerEvents: "auto", background: "var(--ink)", borderRadius: 9, border: `2px solid ${on}`, height: DEED_ROW - 2, padding: "0 4px 0 2px", fontSize: 16 }}>
      <Asks it={it} tall={21} tips={goes} />
      <span style={{ fontFamily: "var(--font-display)", lineHeight: 1, color: goes ? LOSS : then ? "var(--game-glow)" : "var(--paper)", opacity: goes || then ? 1 : 0.75 }}>+{it.pays}</span>
    </span>
  );
}

/** All of them on a phone, on a plate beside the net: each one's picture, and what they pay together. */
function Few(props: { readonly deeds: readonly Deed[]; readonly then: readonly boolean[] }) {
  const { deeds, then } = props;
  const pays = (done: readonly boolean[]): number => deeds.reduce((n, d, i) => n + (done[i] === true ? d.pays : 0), 0);
  const [now, by] = [pays(deeds.map((d) => d.now)), pays(then)];
  const tip = useTip({ title: "Deeds", line: `${deeds[0]!.pays} catch more for each of these that is so as you win:\n${deeds.map((d) => `${DEED_NAME[d.deed]}: ${d.says}.`).join("\n")}` }, { page: THING.term(TERM.deeds) });
  return (
    <span {...tip} role="img" aria-label={`Deeds: ${now} catch more`} style={{ display: "block", height: PHONE.tap }}>
      <span style={{ display: "flex", alignItems: "center", gap: 4, height: 22, padding: "0 6px 0 5px", background: "var(--ink)", borderRadius: "0 0 9px 9px" }}>
        {deeds.map((d, i) => (lost(d) ? null : <Asks key={d.deed} it={d} tall={15} tips={d.now && then[i] === false} />))}
        <span style={{ fontSize: 15, color: by < now ? LOSS : by > 0 ? "var(--game-glow)" : undefined, opacity: by > 0 || by < now ? 1 : 0.7 }}>+{by}</span>
      </span>
    </span>
  );
}

/** A deed lost for good as it is seen to be: its mark and what it paid sink out of her plate. */
function sinksFrom(it: Deed): void {
  const plate = document.querySelector(`[data-plate-of="${FIG.hero}"]`);
  if (plate === null || typeof plate.animate !== "function") return;
  const r = plate.getBoundingClientRect();
  const el = document.createElement("span");
  el.setAttribute("aria-hidden", "true");
  el.setAttribute("data-fx", "deed-lost");
  el.className = "display";
  const mark = document.querySelector('[data-tied] [data-glyph="catch"], [data-glyph="catch"]')?.cloneNode(true);
  if (mark !== undefined) el.append(mark);
  el.append(`+${it.pays}`);
  el.style.cssText = `position:fixed;left:${r.x + r.width * 0.3}px;top:${r.y + r.height}px;display:flex;align-items:center;gap:4px;font-size:24px;line-height:1;color:${LOSS};-webkit-text-stroke:4px var(--ink);paint-order:stroke fill;pointer-events:none;z-index:900`;
  document.body.append(el);
  void el.animate([{ transform: "translateY(-14px)", opacity: 0 }, { offset: 0.15, transform: "none", opacity: 1 }, { offset: 0.6, opacity: 1 }, { transform: "translate(-14px, 92px) rotate(-14deg)", opacity: 0 }], { duration: 1500, easing: "cubic-bezier(.4,.1,.7,.8)", fill: "both" }).finished.then(() => el.remove(), () => el.remove());
}

/** The fight's deeds: a row for each under the net, or on a phone one beside another. `then`: each as this turn would leave it. */
export function Deeds(props: { readonly deeds: readonly Deed[]; readonly then: readonly boolean[] | null; readonly phone: boolean; readonly level: MotionLevel }) {
  const { deeds, then, phone, level } = props;
  const gone = deeds.filter(lost).map((d) => d.deed).join();
  const was = useRef(gone);
  useLayoutEffect(() => {
    const before = was.current;
    was.current = gone;
    if (level !== "off") for (const d of deeds) if (lost(d) && !before.split(",").includes(d.deed)) sinksFrom(d);
  }, [gone]);
  const by = deeds.map((d, i) => then?.[i] ?? d.now);
  return (
    <span data-region="deeds" style={{ display: "flex", flexDirection: "column", gap: 2, alignItems: "flex-start" }}>
      <style>{CSS}</style>
      {phone ? <Few deeds={deeds} then={by} /> : deeds.map((d, i) => (lost(d) ? null : <Row key={d.deed} i={i} it={d} then={by[i]!} moves={level !== "off"} />))}
    </span>
  );
}
