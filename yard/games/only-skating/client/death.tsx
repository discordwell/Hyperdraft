// The painting of how she died, on the last page of a lost run. The fight's last picture is still there as the page comes; then
// the painting comes down over all of it, stands long enough to be looked at, and draws back to the left as a print, and the
// page's words come beside it. What is at the page's foot lies over it all the time, so nobody waits for anything: a press
// anywhere, or a key, lays the print where it goes. Out of a save, and with motion off, it lies there at once.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import type { DesignBox, SoundAsk } from "../../../packages/shell/src/game.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { FIGHTS } from "../content/keys.ts";
import { art } from "./art.tsx";
import { paintedBy } from "./deaths.ts";
import { kerbH } from "./kerb.tsx";
import { CURVE } from "./pace.ts";
import type { SkateObs } from "./shape.tsx";
import { COSTS } from "./skin/palette.ts";

/** ms: the fight's last picture, the painting's coming down, how long it stands, and its way back. */
const AFTER = 800, DOWN = 130, STANDS = 2600, BACK = 420;
const ALL = AFTER + DOWN + STANDS + BACK;
/** The words come as it gets there. */
export const WORDS_COME = ALL - 160;
/** As it comes down. */
export const deathSounds: readonly SoundAsk[] = [{ sound: "land.hit.4", after: AFTER, real: true, dip: 8 }];

/** A print is 3 by 2 in a white edge, with room to write on below it, and lies a little askew: where, in shares of the page over the kerb. */
const LIES = { desk: { x: 0.022, wide: 0.555, edge: 9, foot: 36, turned: -1.3, text: 20 }, phone: { x: 0.03, wide: 0.515, edge: 5, foot: 25, turned: -1, text: 14 } } as const;
/** Over the whole page less of its height is seen than is painted: so much of that is cut from its top, the rest from its foot, which is only ground. */
const FROM_TOP = 0.28;

/**
 * A page comes once its pictures are there, so on a slow line she lay there for seconds before the painting came (the public page, 1 January
 * 2027). It is fetched as soon as it may be wanted: from the first turn at a hard fight and a boss's, else when she is down to two fifths.
 */
export function useDeathNear(o: SkateObs | null): void {
  const enc = o?.screen.view === "encounter" ? o.screen : null, near = o !== null && enc !== null && ((FIGHTS[enc.case.id.replace(/_/g, "-")]?.tier ?? "normal") !== "normal" || o.run.hp * 5 <= o.run.maxHp * 2);
  const by = near ? paintedBy(enc.enemies.filter((e) => e.hp > 0).map((e) => String(e.enemy))).join() : "";
  useEffect(() => {
    for (const key of by === "" ? [] : by.split(",")) new Image().src = art.picture(key)!;
  }, [by]);
}

export function Death(props: { readonly picture: string; readonly box: DesignBox; /** The page has come out of the fight just now, and things may move. */ readonly comes: boolean; readonly onThere: () => void; readonly says: string; /** What is written on its edge, and opens more (album.tsx). */ readonly edge: ReactNode }): ReactNode {
  const { size } = props.box, form = props.box.form === "phone" ? "phone" : "desk", lies = LIES[form], page = size.h - kerbH(props.box);
  const w = Math.round(size.w * lies.wide), seen = { w: w - 2 * lies.edge, h: Math.round(((w - 2 * lies.edge) * 2) / 3) }, h = lies.edge + seen.h + lies.foot, x = Math.round(size.w * lies.x), y = Math.max(Math.round((page - h) * (form === "phone" ? 0.62 : 0.56)), 4);
  const [there, setThere] = useState(!props.comes);
  useEffect(() => {
    if (there) return props.onThere();
    const lay = (): void => setThere(true), t = setTimeout(lay, ALL);
    window.addEventListener("keydown", lay, { once: true });
    return () => (clearTimeout(t), window.removeEventListener("keydown", lay));
  }, [there]);
  // Large, the painting covers the page from side to side, and the white round it is out of sight.
  const k = Math.max(size.w / seen.w, page / seen.h) * 1.004, over = seen.h * k - page, dx = size.w / 2 - (x + w / 2), dy = (seen.h * k) / 2 - over * FROM_TOP - (y + h / 2) - k * (lies.edge + seen.h / 2 - h / 2);
  const large = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${k.toFixed(4)})`, small = `rotate(${lies.turned}deg)`, at = (ms: number): string => `${((100 * ms) / ALL).toFixed(2)}%`;
  const frames = `@keyframes death-comes{0%,${at(AFTER)}{opacity:0;transform:${large.replace(/scale\(([\d.]+)\)/, (_, n: string) => `scale(${(Number(n) * 1.14).toFixed(4)})`)};animation-timing-function:${CURVE.fall}}${at(AFTER + 1)}{opacity:1}${at(AFTER + DOWN)}{opacity:1;transform:${large}}${at(ALL - BACK)}{transform:${large};animation-timing-function:${CURVE.ride}}100%{transform:${small}}}@keyframes death-dark{0%,${at(AFTER + DOWN)}{opacity:0;animation-timing-function:step-end}100%{opacity:1}}`;
  const print: CSSProperties = { position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", padding: `${lies.edge}px ${lies.edge}px 0`, background: COSTS.bone, color: COSTS.ink, transform: small, boxShadow: "0 6px 26px #000c, 0 1px 2px #000", ...(there ? {} : { animation: `death-comes ${ALL}ms linear both` }) };
  return (
    <div data-region="death" onPointerDown={() => setThere(true)} style={{ position: "absolute", left: 0, top: 0, width: size.w, height: page, overflow: "hidden", ...(there ? { pointerEvents: "none" } : {}) }}>
      {!there && <style>{frames}</style>}
      {/* Whoever stood over her in the fight's last picture doesn't look out from behind the print. */}
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: "rgb(7 10 16 / .9)", ...(there ? {} : { animation: `death-dark ${ALL}ms linear both` }) }} />
      <div style={print}>
        <span role="img" aria-label={props.says} style={{ display: "block" }}><Art artKey={props.picture} w={seen.w} h={seen.h} fit="cover" /></span>
        <div style={{ height: lies.foot, display: "flex", alignItems: "center", justifyContent: "flex-end", fontSize: asText(lies.text), lineHeight: 1, pointerEvents: "auto" }}>{props.edge}</div>
      </div>
    </div>
  );
}
