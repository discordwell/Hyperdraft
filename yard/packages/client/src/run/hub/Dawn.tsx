// A night ends in the office: it lies in the dark but for the desk lamp's pool; the lamp goes out, grey comes up at the
// window, and the light over the room after it. Then the day begins as every day does (Office.tsx `NEW_DAY`). It takes
// no press, and a press anywhere ends it.

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { sound } from "../../audio/door.ts";
import { usePace } from "../../shared/app/pace.ts";
import type { Rect } from "../../shared/layout/screens.ts";
import { FIRST_LIGHT, LAMPLIGHT, NIGHT } from "../../shared/theme/weather.ts";
import { useHold } from "./parts.tsx";

/** In ms at Normal: how long it takes from the office's first frame, when in it the lamp goes out (style.ts `dawn-lamp`), and when there is light enough for the day's leaf to be torn. */
export const DAWN = { lasts: 840, lamp: 200, leaf: 400 } as const;

/** Whether the night still ends: from the office's first frame, where he comes to it out of a night. */
export function useDawn(night: boolean): boolean {
  const pace = usePace();
  const [ends, setEnds] = useState(night);
  useHold(ends ? DAWN.lasts * pace : null, () => setEnds(false));
  useEffect(() => {
    if (!ends) return;
    const press = () => setEnds(false);
    window.addEventListener("pointerdown", press, true);
    window.addEventListener("keydown", press, true);
    return () => {
      window.removeEventListener("pointerdown", press, true);
      window.removeEventListener("keydown", press, true);
    };
  }, [ends]);
  return ends && pace !== 0;
}

const LIGHTS = { "--dawn": `${DAWN.lasts}ms`, "--night": NIGHT, "--lamplight": LAMPLIGHT, "--first-light": FIRST_LIGHT } as CSSProperties;
const at = (r: Rect): CSSProperties => ({ left: r.x, top: r.y, width: r.w, height: r.h });

/** The first of the day in the window's glass (`window`), behind the painted bars. */
export function FirstLight(props: { readonly window: Rect }) {
  return (
    <span className="dawn" aria-hidden="true" style={LIGHTS}>
      <span className="dawn-grey" style={at(props.window)} />
    </span>
  );
}

/** The dark over the office's painting (`pic`), its lamp, and the dark in the window, which goes first. */
export function Dawn(props: { readonly pic: Rect; readonly window: Rect }) {
  const { pic, window: w } = props;
  const pace = usePace();
  useHold(DAWN.lamp * pace, () => sound("lampOff"));
  const [l, t, r, b] = [w.x / pic.w, w.y / pic.h, (w.x + w.w) / pic.w, (w.y + w.h) / pic.h].map((v) => `${v * 100}%`);
  const room = { clipPath: `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${l} ${t}, ${l} ${b}, ${r} ${b}, ${r} ${t}, ${l} ${t})` };
  return (
    <span className="dawn" data-dawn="true" aria-hidden="true" style={LIGHTS}>
      <span className="dawn-room" style={room} />
      <span className="dawn-pool" style={room} />
      <span className="dawn-lamp" />
      <span className="dawn-glass" style={at(w)} />
    </span>
  );
}
