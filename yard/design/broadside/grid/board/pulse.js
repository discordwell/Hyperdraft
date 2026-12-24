// pulse.js: when the next picture is drawn, and how much time goes by in it. On a card that keeps up, every picture of the screen is one, as ever. A machine without a card needs a second or more for each:
// there the clock goes on by itself, so a turn lasts as long as it does anywhere and is shown in fewer pictures; and while nobody does anything and nothing goes on but clouds, the picture that stands there mostly stays.
export const STEP = 0.1, SLOW = 0.2 // seconds: the most that goes by in one step, and what a picture has to need for a machine to be a slow one
const MOST = 1.5, CALM = 3, IDLE = 5 // seconds: the most that one picture jumps over, and how long after the last stir it is quiet; and in the quiet a picture is drawn after so many times what it needs

export function pulse() {
  let last = null, cost = 0, stirred = 0, fresh = true, left = false; const went = [] // left: a picture was left out since the last one
  return {
    /** Something was pressed, pointed at or changed: the next picture is drawn at once */
    stir() { fresh = true },
    /** t: the page's clock in milliseconds. goes: something is going on. Returns the seconds of each step up to the picture that is drawn now; none: the one that stands there stays */
    steps(t, goes) {
      last ??= t; const d = (t - last) / 1000; if (goes || fresh) stirred = t
      if (cost > SLOW && t - stirred > CALM * 1000 && d < cost * IDLE) { left = true; return [] }
      if (!left) { went.push(d); if (went.length > 5) went.shift(); cost = [...went].sort((a, b) => a - b)[went.length >> 1] } // the middle one of five: a picture that was late once does not make a slow machine
      const all = Math.min(d, cost > SLOW && !left ? MOST : STEP) /* what is begun after a quiet while begins now, and not when the last picture was drawn */, n = Math.max(1, Math.ceil(all / STEP - 1e-9)); last = t; fresh = left = false
      return Array(n).fill(all / n)
    },
  }
}
