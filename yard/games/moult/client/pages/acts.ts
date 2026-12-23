// What the opening's four pictures do, once each, as they come up: a door falls to and its lock hangs still; he goes out
// at that door and she reaches after him; he walks up and they bow; the King's back cracks. A picture is cut into pieces
// where it lies (`cut`, in its own measure, 2000 wide by 667), each piece moves, and at its end every one lies as it is
// painted. Where a piece bends about the line it is cut along (a skew about `pin`), it stays joined to what it is cut from.
// A picture painted anew needs its corners measured again.

export type At = readonly [x: number, y: number];
export type Part = {
  readonly cut?: readonly At[];
  /** What the picture is without while its parts are away, where that is not what they are cut to: whoever stands clear of the rest is taken out by a box. */
  readonly hole?: readonly At[];
  /** Another place of the same picture, laid here: what lies behind a piece while it is away. It is so far to the right of here, and so far down. */
  readonly from?: At;
  readonly pin?: At;
  /** After so long, for so long: from one to the next, and the last is always as it is painted. A length in it is in `u`, the picture's own measure. */
  readonly does?: { readonly after: number; readonly ms: number; readonly ease?: string; /** Over and over, there and back. */ readonly over?: true; readonly frames: readonly (string | readonly [at: number, how: string])[] };
  /** Nothing of its parts is seen outside of this. */
  readonly within?: readonly At[];
  /** It lies over the picture and goes, from the top down, in this time. */
  readonly bares?: { readonly after: number; readonly ms: number };
  readonly parts?: readonly Part[];
};
/** `same`: it is the same place as the picture before, so only who is in it changes. */
/** `heard`: what strikes when, ms after the picture comes up: for the sounds. */
export type Act = { readonly heard: readonly (readonly [ms: number, what: "door" | "lock" | "step" | "reach" | "bow" | "crack" | "stone"])[]; readonly same?: true; /** What all of it does together. */ readonly all?: Pick<Part, "pin" | "does">; readonly under: readonly Part[]; readonly parts: readonly Part[] };

const box = (x0: number, y0: number, x1: number, y1: number): readonly At[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const goes = (x: number, y = 0): string => `translate(${x}u, ${y}u)`;
const OUT = "cubic-bezier(.2,.7,.3,1)", TO = "cubic-bezier(.5,0,.8,.5)";

/** A walk of `n` steps: his legs pass one another as often, and he rises on each. */
const steps = (n: number, together: string): readonly (readonly [number, string])[] => Array.from({ length: 2 * n + 1 }, (_, i) => [i / (2 * n), i % 2 === (2 * n) % 2 ? "none" : together] as const);

/** The door as the first picture has it, with its straps over the post; the lock is a piece of it. */
const SHUT: readonly At[] = [[929, 74], [1130, 74], [1130, 286], [1141, 286], [1141, 322], [1130, 322], [1130, 621], [929, 621], [929, 517], [922, 517], [922, 480], [929, 480], [929, 177], [921, 177], [921, 145], [929, 145]];
const LOCK: readonly At[] = [[1041, 312], [1060, 302], [1078, 302], [1098, 314], [1104, 334], [1112, 342], [1112, 402], [1102, 410], [1042, 410], [1031, 402], [1031, 342], [1040, 334]];
/** The door as the second has it, ajar, with the key in it. */
const AJAR: readonly At[] = [[931, 101], [1112, 58], [1133, 62], [1133, 330], [1160, 328], [1166, 306], [1200, 304], [1222, 330], [1222, 352], [1200, 376], [1166, 374], [1160, 354], [1133, 354], [1133, 643], [1108, 643], [931, 620], [931, 520], [924, 520], [924, 484], [931, 484], [931, 182], [924, 182], [924, 150], [931, 150]];

export const ACTS: Readonly<Record<string, Act>> = {
  // The door falls to, and the lock swings on its ring until it hangs.
  "scene/open-1": {
    heard: [[420, "door"], [430, "lock"]],
    under: [{ cut: box(1128, 284, 1143, 324), from: [0, 60] }],
    parts: [{
      hole: SHUT, pin: [931, 347], does: { after: 160, ms: 260, ease: TO, frames: ["perspective(1500u) rotateY(-62deg)", "none"] },
      parts: [
        { cut: LOCK, from: [-88, 0] },
        { cut: SHUT.concat([[929, 74]], LOCK, [LOCK[0]!]) },
        { cut: LOCK, pin: [1069, 316], does: { after: 160, ms: 760, ease: "ease-in-out", frames: [[0, "rotate(0deg)"], [0.3, "rotate(-16deg)"], [0.5, "rotate(15deg)"], [0.68, "rotate(-8deg)"], [0.84, "rotate(4deg)"], [1, "none"]] } },
      ],
    }],
  },
  // It opens, he walks out of it in her shell, and she throws herself forward and reaches after him.
  "scene/open-2": {
    heard: [[60, "lock"], [150, "door"], [350, "step"], [470, "reach"], [590, "step"], [830, "step"]],
    same: true,
    under: [{ cut: box(1040, 40, 1134, 76), from: [-130, 0] }, { cut: box(929, 618, 1136, 648), from: [-228, 0] }],
    parts: [
      // What is left of his soles on the edge of the floor.
      { cut: box(1470, 616, 1532, 631), from: [-95, 0] }, { cut: box(1530, 616, 1564, 631), from: [-130, 0] }, { cut: box(1738, 616, 1802, 631), from: [122, 0] },
      {
        hole: [[288, 521], [288, 480], [320, 110], [747, 110], [747, 200], [903, 200], [903, 370], [747, 370], [712, 521]], pin: [600, 521], does: { after: 330, ms: 430, ease: OUT, frames: ["skewX(9deg)", [0.7, "skewX(-1.5deg)"], "none"] },
        parts: [
          { cut: [[288, 521], [288, 480], [320, 110], [747, 110], [747, 370], [712, 521]] },
          { cut: box(745, 200, 903, 370), pin: [745, 300], does: { after: 330, ms: 430, ease: OUT, frames: ["skewY(42deg) scaleX(.8)", [0.7, "skewY(-6deg) scaleX(1.03)"], "none"] } },
        ],
      },
      {
        hole: box(1436, 60, 1864, 621), within: box(935, 0, 2000, 667),
        parts: [{
          does: { after: 110, ms: 720, ease: "cubic-bezier(.3,.2,.5,1)", frames: [goes(-720), "none"] },
          parts: [{
            does: { after: 110, ms: 720, ease: "ease-in-out", frames: steps(3, goes(0, -7)) },
            parts: [
              { cut: [[1525, 450], [1548, 480], [1575, 494], [1600, 494], [1580, 540], [1566, 618], [1440, 618], [1440, 540], [1500, 450]], pin: [1590, 440], does: { after: 110, ms: 720, ease: "ease-in-out", frames: steps(3, "rotate(-30deg)") } },
              { cut: [[1640, 438], [1740, 438], [1860, 560], [1860, 618], [1720, 618], [1690, 540]], pin: [1690, 440], does: { after: 110, ms: 720, ease: "ease-in-out", frames: steps(3, "skewX(-31deg)") } },
              { cut: [[1490, 60], [1850, 60], [1850, 410], [1740, 410], [1740, 441], [1636, 441], [1636, 494], [1575, 494], [1548, 480], [1525, 452], [1490, 400]] },
            ],
          }],
        }],
      },
      { cut: AJAR, pin: [932, 340], does: { after: 60, ms: 700, ease: "ease-in-out", frames: ["perspective(1500u) rotateY(10deg)", [0.34, "perspective(1500u) rotateY(-56deg)"], "none"] } },
    ],
  },
  // He walks up; one after another they go down before him.
  "scene/open-3": {
    heard: [[380, "step"], [440, "bow"], [520, "bow"], [600, "bow"], [700, "step"]],
    under: [{ cut: box(632, 601, 702, 622), from: [137, 0] }, { cut: box(904, 600, 964, 622), from: [-131, 0] }, { cut: box(962, 600, 1015, 612), from: [-190, 0] }],
    parts: [
      {
        hole: [[600, 80], [1018, 80], [1018, 601], [1014, 601], [1014, 611], [964, 611], [964, 622], [904, 622], [904, 601], [702, 601], [702, 622], [632, 622], [632, 601], [600, 601]],
        does: { after: 60, ms: 640, ease: OUT, frames: [goes(-250), "none"] },
        parts: [{
          does: { after: 60, ms: 640, ease: "ease-in-out", frames: steps(2, goes(0, -7)) },
          parts: [
            { cut: [[688, 450], [715, 470], [740, 482], [772, 491], [800, 494], [760, 540], [700, 601], [705, 621], [668, 621], [652, 616], [638, 601], [605, 601], [605, 540], [660, 450]], pin: [775, 390], does: { after: 60, ms: 640, ease: "ease-in-out", frames: steps(2, "rotate(-24deg)") } },
            { cut: [[858, 494], [940, 494], [1015, 560], [1015, 590], [984, 598], [960, 616], [945, 621], [922, 621], [910, 615], [908, 601], [895, 601], [858, 540]], pin: [895, 496], does: { after: 60, ms: 640, ease: "ease-in-out", frames: steps(2, "skewX(-35deg)") } },
            { cut: [[645, 90], [1012, 90], [1012, 432], [940, 432], [940, 497], [880, 497], [858, 508], [840, 508], [826, 480], [800, 494], [772, 491], [740, 482], [715, 470], [688, 452], [645, 390]] },
          ],
        }],
      },
      { cut: [[1130, 160], [1380, 160], [1400, 240], [1432, 330], [1432, 441], [1130, 441]], pin: [1300, 440], does: { after: 380, ms: 300, ease: OUT, frames: ["skewX(-13deg)", [0.75, "skewX(1.5deg)"], "none"] } },
      { cut: [[1432, 160], [1735, 160], [1735, 431], [1446, 431], [1434, 330]], pin: [1600, 430], does: { after: 460, ms: 300, ease: OUT, frames: ["skewX(-13deg)", [0.75, "skewX(1.5deg)"], "none"] } },
      { cut: [[1690, 155], [1804, 155], [1804, 296], [1784, 304], [1690, 300]], pin: [1803, 250], does: { after: 540, ms: 300, ease: OUT, frames: ["skewY(17deg)", [0.75, "skewY(-2deg)"], "none"] } },
    ],
  },
  // He draws a breath, and the crack runs on down his back; his feelers start, and the stone swings on the builders' crane.
  "scene/open-4": {
    heard: [[330, "crack"], [600, "stone"]],
    all: { pin: [1000, 640], does: { after: 300, ms: 900, ease: "ease-in-out", frames: [[0, "none"], [0.4, "scaleY(1.016)"], [1, "none"]] } },
    under: [{ cut: [[917, 316], [951, 316], [953, 402], [914, 402]], from: [33, 0] }],
    parts: [
      { cut: [[866, 207], [927, 207], [927, 222], [900, 264], [880, 264], [880, 257], [864, 257], [864, 279], [841, 279], [838, 250], [850, 236], [850, 222]], from: [-150, 55], bares: { after: 330, ms: 340 } },
      { cut: [[917, 316], [951, 316], [953, 402], [914, 402]], pin: [933, 316], does: { after: 420, ms: 1000, ease: "ease-in-out", frames: [[0, "none"], [0.2, "rotate(9deg)"], [0.45, "rotate(-7deg)"], [0.68, "rotate(4deg)"], [0.86, "rotate(-2deg)"], [1, "none"]] } },
      { cut: [[1612, 406], [1700, 416], [1800, 440], [1900, 450], [1998, 520], [1998, 612], [1946, 640], [1928, 634], [1880, 590], [1830, 552], [1740, 512], [1680, 500], [1612, 474]], pin: [1613, 440], does: { after: 380, ms: 700, ease: "ease-out", frames: [[0, "none"], [0.28, "skewY(-9deg)"], [0.6, "skewY(3deg)"], [1, "none"]] } },
    ],
  },
};

/** How long a picture is at it, ms at normal speed. */
export const lasts = (act: Act): number => {
  const end = (p: Part): number => Math.max(...[p.does, p.bares].map((d) => (d === undefined ? 0 : d.after + d.ms)), ...(p.parts ?? []).map(end));
  return Math.max(...act.parts.map(end), end(act.all ?? {}));
};
