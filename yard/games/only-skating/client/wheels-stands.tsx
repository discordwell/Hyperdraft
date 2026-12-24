// Wheels as she stands on a page between the fights, her cart behind her: over the run's first parts (sellers.tsx), at the
// Shop (views.tsx, phone/pages.tsx) and with the boards after a run won on Hard (end.tsx). Each page has a picture of her in
// its own light (skin/render/wheels.ts), and she answers there by a second one laid over the first: her fist goes up as
// Scuff gets something, her hand sinks at a price that cannot be paid. Nobody waits for that, and with motion off she stands.

import type { CSSProperties, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { hasCome } from "../../../packages/shell/src/art/coming.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art, Picture } from "../../../packages/shell/src/ui/Art.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../bible/story.ts";

/** Who she is, when she is pointed at. */
const WHEELS = { id: "mentor", name: story.cast.find((c) => c.id === "mentor")?.name ?? "Wheels", who: "She runs the cart." } as const;

/** Whose light she stands in. */
export type WheelsPage = "home" | "shop" | "won";
export type WheelsMood = "glad" | "worried";
/** Which way she answers on each page. */
const ANSWERS: Readonly<Record<WheelsPage, readonly WheelsMood[]>> = { home: ["glad"], shop: ["glad", "worried"], won: ["glad"] };
export const wheelsArt = (page: WheelsPage, mood: WheelsMood | null = null): string => `person/wheels/${page}${mood === null ? "" : `-${mood}`}`;

/**
 * Her canvas, the same for every picture of her (skin/render/wheels-page.ts `FRAME`), in heights of hers, soles to crown: how
 * wide and how high it is, how far her soles stand over its foot, where her cart stands her shadow, and how far from its
 * left edge she herself is (from its right on a page she comes to from the left, `won`).
 */
const CANVAS = { wide: 2.6 / 1.8, high: 2.2 / 1.8, foot: 0.2 / 1.8, mid: 0.88 / 1.8 } as const;
/** How broad she is with her cart, and how far of that is to the left of her soles' middle, in heights of hers. */
export const WHEELS_BROAD = { all: 1.22, left: 0.37 } as const;

/** How long she keeps an answer up, ms. */
const ANSWER = 1500;
/** What she answers now, and what has her answer: `says(mood, on)` for as long as `on` stands and then for a moment. */
export function useWheelsMood(): readonly [WheelsMood | null, (mood: WheelsMood, holds?: boolean) => void] {
  const [mood, setMood] = useState<WheelsMood | null>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const says = useCallback((it: WheelsMood, holds = false) => {
    clearTimeout(timer.current);
    setMood(it);
    if (!holds) timer.current = setTimeout(() => setMood(null), ANSWER);
  }, []);
  return [mood, says];
}

/** Her and her cart, `tall` from her soles to her crown, her soles on the foot of a box as broad as both; named when pointed at, never a control. `turned`: the other way round, and her light with her. */
export function WheelsStands(props: { readonly page: WheelsPage; readonly tall: number; readonly mood?: WheelsMood | null; readonly turned?: boolean; readonly style?: CSSProperties }): ReactNode {
  const { page, tall } = props, store = useStore(), { motion } = useSnap().shell.settings;
  const w = tall * CANVAS.wide, h = tall * CANVAS.high, left = tall * (page === "won" ? WHEELS_BROAD.all - WHEELS_BROAD.left - (CANVAS.wide - CANVAS.mid) : WHEELS_BROAD.left - CANVAS.mid);
  const still = levelOf(motion) === "off" || store.clock.frozen(), urlOf = (it: WheelsMood) => store.game.art.picture(wheelsArt(page, it));
  // One whose picture is not here yet is no answer.
  const asked = still ? null : (props.mood ?? null), mood = asked !== null && hasCome(urlOf(asked) ?? "") ? asked : null;
  const tip = useTip({ title: WHEELS.name, line: WHEELS.who }, { focusable: false });
  // Her answers are asked for once the page stands with her in it.
  const [stands, setStands] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setStands(true), 400);
    return () => clearTimeout(t);
  }, []);
  const over = (shown: boolean) => ({ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", opacity: shown ? 1 : 0, transition: "opacity var(--way, 200ms) linear" }) as const;
  return (
    <div {...tip} data-person={WHEELS.id} data-wheels={page} data-mood={mood ?? undefined} style={{ position: "relative", flex: "none", width: tall * WHEELS_BROAD.all, height: tall, pointerEvents: "auto", ...(props.turned === true ? { transform: "scaleX(-1)" } : {}), ...props.style }}>
      <span aria-hidden="true" style={{ position: "absolute", left, bottom: -tall * CANVAS.foot, width: w, height: h, pointerEvents: "none" }}>
        <Art artKey={wheelsArt(page)} w={w} h={h} fit="contain" style={over(mood === null)} />
        {stands && !still && ANSWERS[page].map((it) => {
          const url = urlOf(it);
          return url === null ? null : <Picture key={it} url={url} style={over(mood === it)} />;
        })}
      </span>
    </div>
  );
}
