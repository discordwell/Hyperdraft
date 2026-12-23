// When things happen inside one moment of the fight: how long somebody draws back, when he hits, when it is over. The rules say each
// moment's length by it (beam.ts `say`), the board moves by it (moves.ts) and the sounds fall by it (../client/sound.ts), so that a blow is
// seen and heard at one time. All in ms at Normal; a faster setting makes all of it shorter and leaves nothing out.

import type { Ev } from "./beam.ts";

export type When = {
  /** The draw-back is over and it begins. */
  readonly wind: number;
  /** The contact. */
  readonly at: number;
  /** For one who goes over the end: he is on the floor. Else the contact again. */
  readonly land: number;
  /** All of it. */
  readonly ms: number;
};

/** Each slide after the first in a row comes quicker. */
const quick = (chain: number): number => Math.max(0.58, 1 - 0.14 * chain);
/** How far down the lid one is, 0 to 1, at a share of the slide: hardly at first, then faster and faster. */
export const falls = (u: number): number => u ** 2.1;
/** The share of the slide at which he passes the `i`th of `far` places. */
export const passes = (i: number, far: number): number => (i / far) ** (1 / 2.1);
/** A weight nobody holds presses one rung down at a time, and this is when the first and each next one does. */
export const PRESS = { first: 420, each: 170, most: 6 } as const;
/** Whoever hung from an end lets go of it so long after the weights began to count: when the last rung has burst. */
export const letsGo = (ev: Extract<Ev, { t: "weigh" }>): number => ((most) => (most === 0 ? 90 : PRESS.first + PRESS.each * (most - 1) + 320))(Math.min(PRESS.most, Math.max(...ev.short)));
/** With the last of them gone, nobody wants it put down any more, and they put it down: from when to when. Her end comes to the floor a little after his. */
export const setsDown = (ev: Ev | null): { readonly from: number; readonly to: number } | null => ((ev?.t !== "go" && ev?.t !== "lift") || ev.last !== true ? null : ev.t === "go" ? { from: 1080, to: 1600 } : { from: 1600, to: 2120 });
export const HERS_LATER = 90;
/** And then, so long after the end he carried has touched the floor: he straightens up and is glad, he throws his arms up, and he sits down against the piano. */
export const GLAD = { from: 150, cheers: 660, rests: 1560, ms: 2150 } as const;
/** How much later each of several goes home. */
export const GO_EACH = 130;

export function when(ev: Ev | null): When {
  const plain = (wind: number, at: number, ms: number): When => ({ wind, at, land: at, ms });
  if (ev === null) return plain(0, 0, 0);
  switch (ev.t) {
    case "slide": {
      const q = quick(ev.chain);
      const wind = Math.round(120 * q), at = wind + Math.round((ev.far === 0 ? 60 : 90 + 180 * Math.sqrt(ev.far)) * q);
      const land = ev.off === undefined ? at : at + Math.round(330 * Math.max(0.75, q));
      return { wind, at, land, ms: land + (ev.off !== undefined ? 260 : ev.hit !== undefined ? 210 + 12 * ev.far : 150) };
    }
    case "tip": {
      if (ev.sink === true) return plain(110, 280, 2000);
      const far = Math.max(Math.abs(ev.to[0] - ev.from[0]), Math.abs(ev.to[1] - ev.from[1]));
      return far === 0 ? plain(40, 90, 160) : plain(70, 170 + 34 * far, 260 + 34 * far);
    }
    case "weigh": {
      const most = Math.min(PRESS.most, Math.max(...ev.short));
      return most === 0 ? plain(60, 140, 280) : plain(PRESS.first - 120, PRESS.first, PRESS.first + PRESS.each * (most - 1) + 760);
    }
    case "act":
      switch (ev.does) {
        case "on": return plain(110, 370, 520);
        case "hang": return plain(100, 260, 440);
        case "tug": return ev.far > 0 ? plain(460, 580, 900) : plain(80, 200, 520);
        case "put": return plain(120, 380, 980);
        // The rope is round it at `wind`, and tight at `at`.
        case "tie": return plain(200, 520, 1120);
        case "settle": return plain(110, 210, 460);
        case "walk": return ev.far === 0 ? plain(60, 120, 260) : plain(50, 50 + 150 * ev.far, 130 + 150 * ev.far);
        case "run": return ev.far === 0 ? plain(60, 120, 260) : plain(90, 90 + 68 * ev.far, 210 + 68 * ev.far);
        case "jump": return plain(140, 460, 700);
      }
      break;
    case "lift":
      switch (ev.does) {
        // Its doors are shut at `wind`, it goes at `at`, and is out of sight at `land`.
        case "goes": return { wind: 420, at: 560, land: 1360, ms: ev.last === true ? 2120 + GLAD.ms : 1560 };
        // It is there at `at`, and its doors are open at `land`.
        case "comes": return { wind: 120, at: 820, land: 1080, ms: 1300 };
        case "rises": return plain(100, 560, 720);
        case "opens": return plain(180, 420, 760);
      }
      break;
    case "go": return ev.last === true ? plain(420, 420, 1600 + GLAD.ms) : plain(160, 160, 620 + GO_EACH * (ev.uids.length - 1));
    case "tell": return ev.music === true ? plain(60, 180, 620) : plain(60, 140, 480);
    case "crack": return plain(60, 140, 420);
    // It goes at `wind`, is over the end at `at`, and on the floor at `land`.
    case "cake": return { wind: 140, at: 600, land: 940, ms: 1360 };
    case "thing": return plain(80, 240, 620);
    case "stay": return plain(0, 230, 360);
  }
  return plain(0, 0, 160);
}
