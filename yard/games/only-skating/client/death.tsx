// The painting of how she died, on the last page of a lost run. The fight's last picture is still there as the page comes; then
// the painting comes down over all of it, stands long enough to be looked at, and draws back to the left as a print, and the
// page's words come beside it. What is at the page's foot lies over it all the time, so nobody waits for anything: a press
// anywhere, or a key, lays the print where it goes. Out of a save, and with motion off, it lies there at once.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import type { DesignBox, SoundAsk } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { kerbH } from "./kerb.tsx";
import { CURVE } from "./pace.ts";
import { COSTS } from "./skin/palette.ts";

/** ms: the fight's last picture, the painting's coming down, how long it stands, and its way back. */
const AFTER = 800, DOWN = 130, STANDS = 2600, BACK = 420;
const ALL = AFTER + DOWN + STANDS + BACK;
/** The words come as it gets there. */
export const WORDS_COME = ALL - 160;
/** As it comes down. */
export const deathSounds: readonly SoundAsk[] = [{ sound: "land.hit.4", after: AFTER, real: true, dip: 8 }];

/** A print is 3 by 2 in a white edge, and lies a little askew: where, in shares of the page over the kerb. */
const LIES = { desk: { x: 0.022, wide: 0.555, edge: 9, turned: -1.3 }, phone: { x: 0.03, wide: 0.535, edge: 5, turned: -1 } } as const;
/** Over the whole page less of its height is seen than is painted: so much of that is cut from its top, the rest from its foot, which is only ground. */
const FROM_TOP = 0.28;

export function Death(props: { readonly picture: string; readonly box: DesignBox; /** The page has come out of the fight just now, and things may move. */ readonly comes: boolean; readonly onThere: () => void; readonly says: string }): ReactNode {
  const { size } = props.box, form = props.box.form === "phone" ? "phone" : "desk", lies = LIES[form], page = size.h - kerbH(props.box);
  const w = Math.round(size.w * lies.wide), h = Math.round((w * 2) / 3), x = Math.round(size.w * lies.x), y = Math.max(Math.round((page - h) * (form === "phone" ? 0.62 : 0.56)), 4);
  const [there, setThere] = useState(!props.comes);
  useEffect(() => {
    if (there) return props.onThere();
    const lay = (): void => setThere(true), t = setTimeout(lay, ALL);
    window.addEventListener("keydown", lay, { once: true });
    return () => (clearTimeout(t), window.removeEventListener("keydown", lay));
  }, [there]);
  // Large, it covers the page from side to side, and its white edge is out of sight.
  const k = Math.max(size.w / (w - 2 * lies.edge), page / (h - 2 * lies.edge)) * 1.004, over = h * k - page, dx = size.w / 2 - (x + w / 2), dy = (h * k) / 2 - over * FROM_TOP - (y + h / 2);
  const large = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${k.toFixed(4)})`, small = `rotate(${lies.turned}deg)`, at = (ms: number): string => `${((100 * ms) / ALL).toFixed(2)}%`;
  const frames = `@keyframes death-comes{0%,${at(AFTER)}{opacity:0;transform:${large.replace(/scale\(([\d.]+)\)/, (_, n: string) => `scale(${(Number(n) * 1.14).toFixed(4)})`)};animation-timing-function:${CURVE.fall}}${at(AFTER + 1)}{opacity:1}${at(AFTER + DOWN)}{opacity:1;transform:${large}}${at(ALL - BACK)}{transform:${large};animation-timing-function:${CURVE.ride}}100%{transform:${small}}}@keyframes death-dark{0%,${at(AFTER + DOWN)}{opacity:0;animation-timing-function:step-end}100%{opacity:1}}`;
  const print: CSSProperties = { position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", padding: lies.edge, background: COSTS.bone, transform: small, boxShadow: "0 6px 26px #000c, 0 1px 2px #000", ...(there ? {} : { animation: `death-comes ${ALL}ms linear both` }) };
  return (
    <div data-region="death" onPointerDown={() => setThere(true)} style={{ position: "absolute", left: 0, top: 0, width: size.w, height: page, overflow: "hidden", ...(there ? { pointerEvents: "none" } : {}) }}>
      {!there && <style>{frames}</style>}
      {/* Whoever stood over her in the fight's last picture doesn't look out from behind the print. */}
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: "rgb(7 10 16 / .9)", ...(there ? {} : { animation: `death-dark ${ALL}ms linear both` }) }} />
      <div role="img" aria-label={props.says} style={print}>
        <Art artKey={props.picture} w={w - 2 * lies.edge} h={h - 2 * lies.edge} fit="cover" />
      </div>
    </div>
  );
}
