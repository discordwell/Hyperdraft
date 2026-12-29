// What stands beside the title once a run has been won (the owner's agent, 2026-12-28: "from then on the title shows
// Saturday, 11:40, he asleep and the strivers mowing … Whoever won on Regular sees the street with one lawn mown. No word
// about it anywhere"). The two pictures of drawn/, each with one thing changed.
import { paint } from "./drawn/index.js";
import { blank } from "./drawn/pose.js";
import { First, Last } from "./drawn/scene.js";
import { soft } from "./drawn/soft.js";

/** Won on Hard: the last picture, and he has fallen asleep in it. She looks on at what he did not see the end of. */
class Asleep extends Last {
  constructor() {
    super({ strivers: MOWS });
    const { a } = this, draw = a.draw.bind(a);
    a.draw = (who, c) => draw(who, this.sleeps(c));
    this.redraw = () => a.draw(this.doug, this.lies);
  }
  sleeps(c) {
    this.lies ??= c;
    const face = blank().face, breath = this.breath ? 1 : 0;
    Object.assign(this.lies, { headPitch: 17 + breath, headRoll: -12, face: { ...face, laugh: 0, lid: 0, brow: 0.1, browA: -0.7, mouth: { l: 0.9, r: 1.1, w: 0.9 } } });
    for (const s of this.lies.sh) s.up = breath * 0.8;
    return this.lies;
  }
  tick(dt) {
    // She smiles and does not laugh: the second half of what the two do, over and over.
    if (this.t % 7.2 < 3.4) this.t += 3.4 - (this.t % 7.2);
    super.tick(dt);
    this.since = (this.since ?? 0) + dt;
    const breath = this.since % 4 < 1.7;
    if (breath !== this.breath) (this.breath = breath), this.redraw();
  }
}
/** Who mows then, the last first: whom everybody has met. */
const MOWS = ["rival", "fund", "vest", "hand", "consultant"];

/** Won on Regular: the first morning again, and his own grass is as short as the rest. */
class Mown extends First {
  constructor() {
    super();
    const { P } = this.out, rect = P.rect.bind(P);
    P.rect = (x, y, w, h, colour) => (w <= 3 && GRASS.has(colour) ? undefined : rect(x, y, w, h, colour));
  }
}
/** His grass and what flowers in it: nothing else that moves out there is so thin and has these. */
const GRASS = new Set(["#5d8050", "#7a9c5c", "#527248", "#e8c33e", "#f4dc74", "#e8e6da", "#c9c6b8", "#6f8f52"]);

const RUNS = new WeakMap(), STEP = 1 / 12;
/** As `drawScene` of drawn/: call it with a growing `t`. */
export function drawWon(canvas, on, { w, h, t }) {
  let s = RUNS.get(canvas);
  if (s?.on !== on) RUNS.set(canvas, (s = { on, scene: on === "hard" ? new Asleep() : new Mown(), t: t - STEP, sheet: soft(w, h) }));
  if (s.sheet.width !== w || s.sheet.height !== h) s.sheet = soft(w, h);
  else if (t - s.t < STEP - 0.004 && s.drawn) return false;
  s.scene.tick(Math.min(0.25, Math.max(STEP, t - s.t)));
  s.t = t, s.drawn = true;
  s.scene.paint(s.sheet, w, h);
  paint(canvas, { w, h, data: s.sheet.data });
  return true;
}
