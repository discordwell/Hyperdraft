// A night ends in the office: it lies in the dark but for the desk lamp's pool; the lamp goes out, grey comes up at the
// window, and the light over the room after it. Then the day begins as every day does (Office.tsx `NEW_DAY`). It takes
// no press, and a press anywhere ends it.

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { usePace } from "../../shared/app/pace.ts";
import type { Rect } from "../../shared/layout/screens.ts";
import { FIRST_LIGHT, LAMPLIGHT, NIGHT } from "../../shared/theme/weather.ts";
import { useHold } from "./parts.tsx";

/** In ms at Normal: how long it takes from the office's first frame, and when in it there is light enough for the day's leaf to be torn. */
export const DAWN = { lasts: 840, leaf: 400 } as const;

/** `pic` the office's painting, `window` the window's glass in it. */
export function Dawn(props: { readonly pic: Rect; readonly window: Rect }) {
  const pace = usePace();
  const [day, setDay] = useState(false);
  useHold(day ? null : DAWN.lasts * pace, () => setDay(true));
  useEffect(() => {
    const press = () => setDay(true);
    window.addEventListener("pointerdown", press, true);
    window.addEventListener("keydown", press, true);
    return () => {
      window.removeEventListener("pointerdown", press, true);
      window.removeEventListener("keydown", press, true);
    };
  }, []);
  if (day || pace === 0) return null;
  const { pic, window: w } = props;
  const [l, t, r, b] = [(w.x / pic.w) * 100, (w.y / pic.h) * 100, ((w.x + w.w) / pic.w) * 100, ((w.y + w.h) / pic.h) * 100].map((v) => `${v}%`);
  const room = { clipPath: `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${l} ${t}, ${l} ${b}, ${r} ${b}, ${r} ${t}, ${l} ${t})` };
  return (
    <span className="dawn" data-dawn="true" aria-hidden="true" style={{ ["--dawn" as string]: `${DAWN.lasts}ms`, ["--night" as string]: NIGHT, ["--lamplight" as string]: LAMPLIGHT, ["--first-light" as string]: FIRST_LIGHT } as CSSProperties}>
      <span className="dawn-room" style={room} />
      <span className="dawn-pool" style={room} />
      <span className="dawn-lamp" />
      <span className="dawn-glass" style={{ left: w.x, top: w.y, width: w.w, height: w.h }} />
      <span className="dawn-grey" style={{ left: w.x, top: w.y, width: w.w, height: w.h }} />
    </span>
  );
}
