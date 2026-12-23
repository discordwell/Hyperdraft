// What lives in the office by itself while he looks at it, each in its own time: smoke over the chimneys and the rain at
// the window, the desk lamp dimming a hair, whoever stands behind the door's glass shifting from one foot to the other,
// and the telephone shaking in its rings. Nothing of it is there where motion is off, and nothing of it takes a press.

import type { CSSProperties, ReactNode } from "react";
import { noirCity } from "@yard/content-noir";
import { usePace } from "../../shared/app/pace.ts";
import type { ShareBox } from "../../shared/assets/catalog.ts";
import type { Rect } from "../../shared/layout/screens.ts";
import { Art } from "../../shared/ui/Art.tsx";

const pct = (v: number) => `${v * 100}%`;

/** A chimney that smokes: its pot in the view, how far a puff rises and is blown before it is gone (all shares of the view), and how long that takes. */
type Chimney = { readonly at: readonly [x: number, y: number]; readonly rise: number; readonly wind: number; readonly s: number };

/**
 * What moves in each view from the window, in shares of its painting: the smoke painted on it already, which flows where it
 * stands; the chimneys that smoke besides; and whether it rains.
 */
const VIEWS: Readonly<Record<string, { readonly flows: readonly ShareBox[]; readonly chimneys: readonly Chimney[]; readonly smoke: string; readonly rain?: true }>> = {
  "office/window.1": {
    flows: [
      [0.15, 0, 0.2, 0.143],
      [0.62, 0.09, 0.18, 0.187],
    ],
    chimneys: [
      { at: [0.2, 0.135], rise: 0.2, wind: 0.16, s: 9.4 },
      { at: [0.67, 0.262], rise: 0.27, wind: 0.13, s: 12.1 },
    ],
    smoke: "rgb(52 98 90)",
  },
  "office/window.2": { flows: [], chimneys: [{ at: [0.35, 0.095], rise: 0.12, wind: 0.2, s: 8.3 }, { at: [0.58, 0.02], rise: 0.1, wind: 0.2, s: 11.6 }], smoke: "rgb(120 140 160)", rain: true },
  "office/window.3": { flows: [], chimneys: [{ at: [0.165, 0.065], rise: 0.12, wind: 0.13, s: 10.2 }, { at: [0.92, 0.245], rise: 0.24, wind: -0.1, s: 12.7 }], smoke: "rgb(176 120 160)" },
  "office/window.3.lamps": { flows: [], chimneys: [{ at: [0.4, 0.345], rise: 0.26, wind: 0.08, s: 9.7 }, { at: [0.54, 0.26], rise: 0.22, wind: 0.1, s: 12.9 }], smoke: "rgb(150 108 140)" },
};
/** The views' width over their height, as painted. */
const VIEW_ASPECT = 550 / 834;
/** How many puffs of a chimney are in the air at once. */
const PUFFS = 5;

/** The painted smoke of one chimney, flowing: two copies of it in turn, each rising a little as it comes and goes. */
function Flow(props: { readonly view: string; readonly act: number; readonly box: ShareBox }) {
  const [x, y, w, h] = props.box;
  const whole: CSSProperties = { left: pct(-x / w), top: pct(-y / h), width: pct(1 / w), height: pct(1 / h) };
  return (
    <span className="alive-flow" style={{ left: pct(x), top: pct(y), width: pct(w), height: pct(h) }}>
      {[0, 1].map((i) => (
        <span key={i} style={{ ...whole, ["--nth" as string]: i }}>
          <Art assetKey={props.view} act={props.act} fit="fill" />
        </span>
      ))}
    </span>
  );
}

/** Where rain falls in a strip of the view, by share: scattered, and the same each time. */
const DROPS = Array.from({ length: 34 }, (_, i) => ({ x: (i * 61.8) % 100, y: (i * 38.2 + (i % 5) * 7) % 100, long: 5 + ((i * 7) % 6) }));

function Rain() {
  return (
    <span className="alive-rain">
      {[0, 1].map((i) => (
        <svg key={i} viewBox="0 0 100 200" preserveAspectRatio="none" style={{ ["--nth" as string]: i }}>
          <path d={DROPS.filter((_, k) => k % 2 === i).flatMap((d) => [d.y, d.y + 100].map((y) => `M${d.x.toFixed(1)} ${y.toFixed(1)} v${d.long}`)).join(" ")} />
        </svg>
      ))}
    </span>
  );
}

/** The view from the window, `view` its painting, in its box behind the office. */
export function WindowView(props: { readonly view: string; readonly act: number; readonly rect: Rect }) {
  const { view, act, rect } = props;
  const pace = usePace();
  const alive = pace === 0 ? undefined : VIEWS[view];
  const h = rect.w / VIEW_ASPECT;
  return (
    <span className="hub-pic" style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h, overflow: "hidden" }} data-window={act} data-window-view={view}>
      <Art assetKey={view} act={act} fit="cover" />
      {alive !== undefined && (
        // The painting's own box: it covers the window from side to side, and is cut above and below.
        <span className="alive-view" aria-hidden="true" style={{ top: (rect.h - h) / 2, height: h }}>
          {alive.flows.map((box) => (
            <Flow key={box.join()} view={view} act={act} box={box} />
          ))}
          {alive.chimneys.flatMap((c, k) =>
            Array.from({ length: PUFFS }, (_, i) => (
              <i
                key={`${k}.${i}`}
                className="alive-puff"
                style={{
                  left: pct(c.at[0]),
                  top: pct(c.at[1]),
                  // A puff's size, and no two alike.
                  width: rect.w * (0.13 + ((i * 3 + k) % 4) * 0.02),
                  background: `radial-gradient(closest-side, ${alive.smoke} 0%, color-mix(in srgb, ${alive.smoke} 55%, transparent) 45%, transparent 100%)`,
                  ["--x" as string]: `${rect.w * (c.wind + ((i * 2 + k) % 3) * 0.02)}px`,
                  ["--y" as string]: `${-h * c.rise}px`,
                  animationDuration: `${c.s}s`,
                  animationDelay: `${-(c.s * (i + k * 0.37)) / PUFFS}s`,
                }}
              />
            )),
          )}
          {alive.rain === true && <Rain />}
        </span>
      )}
    </span>
  );
}

/** The desk lamp: its light dims a hair and comes back, and now and then winks twice. */
export function LampBreath(props: { readonly act: number }) {
  return usePace() === 0 ? null : <span className="alive-lamp" data-night={props.act > 1 ? "true" : undefined} aria-hidden="true" />;
}

/** Whoever stands behind the door's glass: his weight goes from one foot to the other, and he stands on it a while. */
export function Shifting(props: { readonly children: ReactNode }) {
  return usePace() === 0 ? <>{props.children}</> : <span className="alive-shift">{props.children}</span>;
}

/** The telephone's outline on the painted office, in shares of the painting, and the same a little wider, for what stands behind it. */
const PHONE = "polygon(polygon(67.43% 54.28%, 66.91% 54.56%, 66.35% 55%, 66.01% 55.89%, 65.76% 56.61%, 65.83% 57.50%, 66.15% 58.33%, 66.67% 58.89%, 67.22% 59.06%, 67.40% 59.78%, 67.05% 60.39%, 66.77% 60.89%, 66.22% 60.78%, 66.08% 59.94%, 65.62% 59.94%, 65.10% 60.17%, 64.72% 60.94%, 64.58% 61.83%, 64.48% 62.72%, 64.41% 63.56%, 64.27% 64.44%, 64.10% 65.28%, 63.89% 66.11%, 63.68% 66.94%, 63.44% 67.83%, 63.30% 68.67%, 63.33% 69.56%, 63.44% 70.28%, 63.54% 71.17%, 64.06% 71.83%, 64.62% 72.17%, 65% 72.61%, 65% 73.50%, 65.45% 74.22%, 66.01% 74.61%, 66.56% 74.89%, 67.12% 75%, 67.67% 75.06%, 68.23% 75.06%, 68.78% 75.06%, 69.34% 75%, 69.90% 74.83%, 70.45% 74.61%, 71.01% 74.44%, 71.49% 74.11%, 72.05% 74.11%, 72.53% 73.83%, 72.88% 73.50%, 72.50% 73.22%, 71.94% 73%, 71.53% 72.39%, 70.97% 72.33%, 70.62% 71.72%, 70.07% 71.17%, 69.51% 70.78%, 69.13% 70.06%, 69.10% 69.17%, 68.72% 68.44%, 68.72% 67.56%, 68.72% 66.67%, 68.72% 65.78%, 68.72% 64.89%, 68.68% 64%, 68.68% 63.11%, 68.68% 62.22%, 68.68% 61.33%, 68.78% 60.56%, 68.58% 59.83%, 68.47% 59%, 68.72% 58.28%, 69.24% 58%, 69.41% 57.11%, 69.41% 56.22%, 69.20% 55.33%, 68.72% 54.72%, 68.16% 54.78%, 67.64% 54.33%))";
const PHONE_BACK = "polygon(polygon(67.29% 54.06%, 66.74% 54.33%, 66.15% 54.89%, 65.80% 55.78%, 65.62% 56.61%, 65.66% 57.56%, 65.94% 58.50%, 66.49% 59.11%, 67.08% 59.28%, 67.08% 59.94%, 66.84% 60.67%, 66.25% 60.44%, 66.08% 59.56%, 65.56% 59.61%, 65% 59.89%, 64.62% 60.67%, 64.44% 61.61%, 64.34% 62.56%, 64.27% 63.44%, 64.13% 64.39%, 63.92% 65.28%, 63.65% 66.11%, 63.47% 67.06%, 63.23% 68%, 63.16% 68.89%, 63.16% 69.83%, 63.30% 70.61%, 63.47% 71.56%, 64.06% 72.22%, 64.58% 72.61%, 64.86% 73.17%, 65.03% 74.06%, 65.59% 74.67%, 66.18% 74.94%, 66.77% 75.17%, 67.36% 75.28%, 67.95% 75.33%, 68.54% 75.28%, 69.13% 75.28%, 69.72% 75.17%, 70.31% 74.94%, 70.90% 74.78%, 71.42% 74.44%, 72.01% 74.33%, 72.53% 74.06%, 72.88% 73.67%, 72.71% 73%, 72.12% 72.78%, 71.67% 72.17%, 71.08% 72.11%, 70.69% 71.39%, 70.10% 70.89%, 69.51% 70.39%, 69.27% 69.56%, 69.03% 68.67%, 68.85% 67.83%, 68.85% 66.89%, 68.85% 65.94%, 68.82% 65%, 68.82% 64.06%, 68.82% 63.11%, 68.82% 62.17%, 68.82% 61.22%, 68.96% 60.39%, 68.72% 59.61%, 68.65% 58.72%, 69.20% 58.50%, 69.55% 57.61%, 69.55% 56.67%, 69.51% 55.72%, 69.17% 54.78%, 68.61% 54.50%, 68.06% 54.28%, 67.47% 54.06%))";
/** The piece of the painting that is drawn again for it. */
const PHONE_BOX: ShareBox = [0.62, 0.525, 0.12, 0.24];

/** The painted telephone shaking on the desk while it rings, `ring` counted from 1: it is cut from the painting, and the wall and the desk close in behind its edges. */
export function ShakingPhone(props: { readonly ring: number; readonly act: number }) {
  if (usePace() === 0 || props.ring === 0) return null;
  const [x, y, w, h] = PHONE_BOX;
  const whole: CSSProperties = { position: "absolute", left: pct(-x / w), top: pct(-y / h), width: pct(1 / w), height: pct(1 / h) };
  const piece: CSSProperties = { position: "absolute", inset: 0 };
  const painting = <Art assetKey={noirCity.office.picture} act={props.act} fit="fill" />;
  return (
    <span key={props.ring} className="alive-phone" data-shaking-phone="true" aria-hidden="true" style={{ left: pct(x), top: pct(y), width: pct(w), height: pct(h) }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        {/* The bright wall and desk grow over the black telephone's edges by what it moves. */}
        <filter id="alive-phone-back" x="0" y="0" width="1" height="1">
          <feMorphology operator="dilate" radius="7" />
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
      </svg>
      <span style={{ ...whole, clipPath: PHONE_BACK }}>
        <span style={{ position: "absolute", left: pct(x), top: pct(y), width: pct(w), height: pct(h), overflow: "hidden", filter: "url(#alive-phone-back)" }}>
          <span style={whole}>{painting}</span>
        </span>
      </span>
      <span className="alive-phone-swing" style={piece}>
        <span style={{ ...whole, clipPath: PHONE }}>{painting}</span>
      </span>
    </span>
  );
}
