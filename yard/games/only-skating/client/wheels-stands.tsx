// Wheels as she stands on a page between the fights, her cart behind her: over the run's first parts (sellers.tsx), at the
// Shop (views.tsx, phone/pages.tsx) and with the boards after a run won on Hard (end.tsx). Each page has a picture of her in
// its own light (art/painted/pages.py), and she answers there by a second one laid over the first: her fist goes up as
// Scuff gets something, her hand sinks at a price that cannot be paid. Nobody waits for that, and with motion off she stands.

import type { CSSProperties, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { quiet } from "../../../packages/shell/src/art/coming.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art, Picture } from "../../../packages/shell/src/ui/Art.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../bible/story.ts";

/** Who she is, when she is pointed at. */
const WHEELS = { id: "mentor", name: story.cast.find((c) => c.id === "mentor")?.name ?? "Wheels", who: "She runs the cart." } as const;

/** Whose light she stands in. */
export type WheelsPage = "home" | "shop" | "won";
export type WheelsMood = "glad" | "worried";
/** Which way she answers on each page. The first parts go to the next page as one is taken: nobody would see it there. */
const ANSWERS: Readonly<Record<WheelsPage, readonly WheelsMood[]>> = { home: [], shop: ["glad", "worried"], won: ["glad"] };
export const wheelsArt = (page: WheelsPage, mood: WheelsMood | null = null): string => `person/wheels/${page}${mood === null ? "" : `-${mood}`}`;

/**
 * Her canvas, the same for every picture of her (art/painted/pages.py), in heights of hers, soles to crown: how
 * wide and how high it is, how far her soles stand over its foot, where her cart stands her shadow, and how far from its
 * left edge she herself is (from its right on a page she comes to from the left, `won`).
 */
const CANVAS = { wide: 2.6 / 1.8, high: 2.2 / 1.8, foot: 0.2 / 1.8, mid: 0.88 / 1.8 } as const;
/** How broad she is with her cart, and how far of that is to the left of her soles' middle, in heights of hers. */
export const WHEELS_BROAD = { all: 1.22, left: 0.37 } as const;

const laid = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" } as const;

/** How long she keeps an answer up, ms. */
const ANSWER = 1500;
/** What she answers now, and what has her answer: `says(mood, long)` for so many ms, or with null until it is said again. */
export function useWheelsMood(): readonly [WheelsMood | null, (mood: WheelsMood, long?: number | null) => void] {
  const [mood, setMood] = useState<WheelsMood | null>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const says = useCallback((it: WheelsMood, long: number | null = ANSWER) => {
    clearTimeout(timer.current);
    setMood(it);
    if (long !== null) timer.current = setTimeout(() => setMood(null), long);
  }, []);
  return [mood, says];
}

/** Up out of her knees as she answers, from the soles. */
const STARTS = "@keyframes wheels-starts { 0% { scale: 1.012 .975 } 45% { scale: .996 1.008 } 100% { scale: 1 1 } }";

/** Her and her cart, `tall` from her soles to her crown, her soles on the foot of a box as broad as both; named when pointed at, never a control. `turned`: the other way round, and her light with her. */
export function WheelsStands(props: { readonly page: WheelsPage; readonly tall: number; readonly mood?: WheelsMood | null; readonly turned?: boolean; /** So far from her hand's end she lets a finger through to what she reaches over, px. */ readonly reaches?: number; readonly style?: CSSProperties }): ReactNode {
  const { page, tall, reaches = 0 } = props, store = useStore(), { motion } = useSnap().shell.settings;
  const w = tall * CANVAS.wide, h = tall * CANVAS.high, left = tall * (page === "won" ? WHEELS_BROAD.all - WHEELS_BROAD.left - (CANVAS.wide - CANVAS.mid) : WHEELS_BROAD.left - CANVAS.mid);
  const still = levelOf(motion) === "off" || store.clock.frozen();
  // Her answers are asked for once the page stands whole with her in it: beside her on a slow line they made her twice as late. One is given once its picture is here.
  const [stands, setStands] = useState(false), [here, setHere] = useState<readonly WheelsMood[]>([]);
  const asked = still ? null : (props.mood ?? null), mood = asked !== null && here.includes(asked) ? asked : null;
  const tip = useTip({ title: WHEELS.name, line: WHEELS.who }, { focusable: false });
  useEffect(() => {
    let stays = true;
    const t = setTimeout(() => void quiet().then(() => stays && setStands(true)), 400);
    return () => {
      stays = false;
      clearTimeout(t);
    };
  }, []);
  // Under her as she comes, and gone once she is there: two half clear ones let the page through. One picture is there the
  // moment the other is gone, with a small start of hers: while one faded over the other she had three arms.
  // Regression (seen by somebody new after a purchase, 2026-12-24).
  const over = (shown: boolean): CSSProperties => ({ ...laid, opacity: shown ? 1 : 0 });
  return (
    <div {...(reaches === 0 ? tip : {})} data-person={WHEELS.id} data-wheels={page} data-mood={mood ?? undefined} style={{ position: "relative", flex: "none", width: tall * WHEELS_BROAD.all, height: tall, pointerEvents: reaches === 0 ? "auto" : "none", ...(props.turned === true ? { transform: "scaleX(-1)" } : {}), ...props.style }}>
      {reaches > 0 && <span {...tip} style={{ position: "absolute", inset: 0, left: reaches, pointerEvents: "auto" }} />}
      <style>{STARTS}</style>
      <span aria-hidden="true" style={{ position: "absolute", left, bottom: -tall * CANVAS.foot, width: w, height: h, isolation: "isolate", pointerEvents: "none", transformOrigin: `50% ${100 * (1 - CANVAS.foot / CANVAS.high)}%`, ...(mood === null ? {} : { animation: "wheels-starts calc(var(--way, 200ms) * .9) ease-out" }) }}>
        <Art artKey={wheelsArt(page)} w={w} h={h} fit="contain" style={over(mood === null)} />
        {stands && !still && ANSWERS[page].map((it) => {
          const url = store.game.art.picture(wheelsArt(page, it));
          return url === null ? null : <Picture key={it} url={url} style={over(mood === it)} onHere={() => setHere((was) => [...was, it])} />;
        })}
      </span>
    </div>
  );
}
