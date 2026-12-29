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

/** He is off his feet so long after it took him: at once where a hand threw him or the lid went, and with no wait at all where somebody ran into him or he was slipping already. */
const GOES = { first: 60, next: 24 } as const;
/** Whoever was run into goes in the very instant of it: the moment of the blow is over this soon, and the one who struck rings on in the next (moves.ts). */
export const STRUCK_MS = 50;
/** A crate of ours hits whoever stands beside it as it comes down (beam.ts `put`): the moment in which it falls is over when it lands. */
export const CRATE = { lands: 230, ms: 240 } as const;
/** All of the cake's fall, which the next moment does not cut. */
export const CAKE_MS = 1360;
/** Each slide after the first in a row comes quicker. */
const quick = (chain: number): number => Math.max(0.58, 1 - 0.14 * chain);
/** How far down the lid one is, 0 to 1, at a share of the slide: hardly at first, then faster and faster. */
export const falls = (u: number): number => u ** 2.1;
/** The share of the slide at which he passes the `i`th of `far` places. A slide of no place passes none. */
export const passes = (i: number, far: number): number => (far <= 0 ? 0 : (i / far) ** (1 / 2.1));
/** A weight nobody holds presses one rung down at a time, and this is when the first and each next one does. */
export const PRESS = { first: 420, each: 170, most: 6 } as const;
/** With the last of them gone, nobody wants it put down any more, and they put it down: from when to when. Her end comes to the floor a little after his. */
export const setsDown = (ev: Ev | null): { readonly from: number; readonly to: number } | null => ((ev?.t !== "go" && ev?.t !== "lift") || ev.last !== true ? null : ev.t === "go" ? { from: 1010, to: 1480 } : { from: 1600, to: 2120 });
export const HERS_LATER = 90;
/** And then, so long after the end he carried has touched the floor: he straightens up and is glad, he throws his arms up, and he sits down against the piano. */
export const GLAD = { from: 120, cheers: 520, rests: 1240, ms: 1700 } as const;
/** The lift's last trip: its load is too much for it. It goes as ever and jams at `at`, its lamp goes out by `dark`; and when the piano is down (`setsDown`), so long after that the man underneath
 * comes along, hangs his sign on it, and turns round. */
export const JAMS = { at: 980, dark: 1420, he: { comes: 40, hangs: 620, sign: 860, turns: 1200 } } as const;
/** The cage with its last square lit, from when the piano is down: from when to when they roll it in, when its gates are shut, and when its lamps are out. */
export const ROLLS = { from: 90, to: 950, shuts: 1150, dark: 1290 } as const;
/** Coming to a landing: the piano is in its place at `there`; the first of who gets on is on it at `first`, each other so long after the one before, `hop` after he left the floor; and by `floor` whoever waits beside it is there too. `cage`: from when to when that is hauled up. */
export const COMES = { there: 640, first: 600, each: 200, hop: 330, floor: 780, cage: { from: 60, to: 760 } } as const;
export const isOnAt = (i: number): number => COMES.first + COMES.each * i;
/** Whoever gets on at the other end than the one he stands at walks there first, on the floor under the piano. */
export const ROUND_MS = 620;
/** How much later each of several goes home. */
export const GO_EACH = 130;

export function when(ev: Ev | null): When {
  const plain = (wind: number, at: number, ms: number): When => ({ wind, at, land: at, ms });
  if (ev === null) return plain(0, 0, 0);
  switch (ev.t) {
    case "slide": {
      const q = quick(ev.chain);
      const wind = ev.chain === 0 ? GOES.first : GOES.next, at = wind + Math.round((ev.far === 0 ? 60 : 90 + 180 * Math.sqrt(ev.far)) * q);
      const land = ev.off === undefined ? at : at + Math.round(330 * Math.max(0.75, q));
      return { wind, at, land, ms: land + (ev.off !== undefined ? 260 : ev.hit !== undefined ? STRUCK_MS : 150) };
    }
    case "tip": {
      if (ev.sink === true) return plain(110, 400, 2120);
      const far = Math.max(Math.abs(ev.to[0] - ev.from[0]), Math.abs(ev.to[1] - ev.from[1]));
      return far === 0 ? plain(40, 90, 160) : plain(70, 170 + 34 * far, 260 + 34 * far);
    }
    case "weigh": {
      const most = Math.min(PRESS.most, Math.max(...ev.short));
      return most === 0 ? plain(60, 140, 280) : plain(PRESS.first - 120, PRESS.first, PRESS.first + PRESS.each * (most - 1) + 760);
    }
    case "act":
      switch (ev.does) {
        case "on": return ((n) => plain(n + 110, n + 370, n + 520))(ev.far > 0 ? ROUND_MS : 0);
        case "hang": return plain(100, 260, 440);
        case "put": return plain(120, 380, 980);
        case "settle": return plain(110, 210, 460);
        case "walk": return ev.far === 0 ? plain(60, 120, 260) : plain(50, 50 + 150 * ev.far, 130 + 150 * ev.far);
        case "run": return ev.far === 0 ? plain(60, 120, 260) : plain(90, 90 + 68 * ev.far, 210 + 68 * ev.far);
        case "jump": return plain(140, 460, 700);
        case "out": return plain(90, 470, 640);
      }
      break;
    case "lift":
      switch (ev.does) {
        // Its doors are shut at `wind`, it goes at `at`, and is out of sight at `land`.
        case "goes": return { wind: 420, at: 560, land: 1360, ms: ev.last === true ? 2120 + GLAD.ms : 1560 };
        // It is there at `at`, and its doors are open at `land`.
        case "comes": return { wind: 120, at: 820, land: 1080, ms: 1300 };
        case "opens": return plain(180, 420, 760);
      }
      break;
    // They are under it at `at`, and take what it weighs; and they walk out again.
    case "helps": return ev.carries[0] + ev.carries[1] > 0 ? plain(40, 430, 900) : plain(20, 360, 400);
    case "comes": return plain(80, 200, 460);
    // The lift comes as it always does, beside them; and the hand as the last of them comes down.
    case "arrives": return ((last) => ({ ...(ev.lift ? { wind: 120, at: 820, land: 1080 } : { wind: 0, at: last, land: last }), ms: Math.max(last - 40, ev.lift ? 1100 : 0) }))(ev.on.length === 0 ? COMES.there : isOnAt(ev.on.length - 1));
    case "go": return ev.last === true ? plain(420, 420, 1480 + GLAD.ms) : plain(160, 160, 620 + GO_EACH * (ev.uids.length - 1));
    // A crate that crashes is heard as it lands, and the next one comes soon; and who goes with him has seen him go.
    case "tell": return ev.crash !== undefined ? plain(20, 90, 330) : ev.after !== undefined ? plain(120, 300, 640) : ev.music === true ? plain(60, 180, 620) : plain(60, 140, 480);
    // His door is heard before he comes out of it.
    case "next": return plain(0, 120, 260);
    // He is hit still, at `wind`, and sits up at `at`.
    case "wakes": return plain(60, 170, 560);
    case "round": return plain(80, 420, 760);
    case "crack": return plain(60, 140, 420);
    // The lid opens under him at `wind`, he is gone in it at `at`, and lies among the strings with his legs up at `land`.
    case "in": return { wind: 170, at: 430, land: 520, ms: 900 };
    // The hammer is drawn back till `wind`, and is on him at `at`. In a row of keys each is as quick as the one before.
    case "strike": return plain(130, 215, 560);
    // It goes at `wind`, is over the end at `at`, and on the floor at `land`; whoever can't hold on goes as soon as it is over the end, and does not wait for it to land (`CAKE_MS`).
    case "cake": return { wind: 140, at: 600, land: 940, ms: 620 };
    case "thing": return plain(80, 240, 620);
    case "stay": return plain(0, CRATE.lands, CRATE.ms);
  }
  return plain(0, 0, 160);
}
