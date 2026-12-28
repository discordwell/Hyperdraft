// What the story's pictures do, once each, as they come up. The opening's: a door falls to and its lock hangs still; he
// goes out at that door and she reaches after him; he walks up and they bow; the King's back cracks. Then Pask with his
// cart, he with what he bought of each beast she killed, the keys of Hasp, the King's back and his side door, the King out
// of his shell, she at the door, and she gone off. A picture is cut into pieces where it lies (`cut`, in its own measure,
// 2000 wide and as high as it is for that), each piece moves, and at its end every one lies as it is painted. One that a
// leaf turns to begins as the leaf bares it. Where a piece bends about the line it is cut along (a skew about `pin`), it
// stays joined to what it is cut from. A picture painted anew needs its corners measured again.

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
  /** A picture of the fight (stage/leaves.ts) laid here, `w` wide, with its upper left corner at `at`; `turned`: it faces the other way. */
  readonly lays?: { readonly of: string; readonly at: At; readonly w: number; readonly turned?: true };
};
/** `same`: it is the same place as the picture before, so only who is in it changes. */
/** `heard`: what strikes when, ms after the picture comes up: for the sounds. */
export type Act = { readonly heard: readonly (readonly [ms: number, what: "door" | "lock" | "step" | "reach" | "bow" | "crack" | "stone" | "cart"])[]; readonly same?: true; /** The painted picture it is made out of, where it is no painting of its own: something is taken out of that, and what lay in the fight is laid in. It stays in its pieces. */ readonly on?: string; /** What all of it does together. */ readonly all?: Pick<Part, "pin" | "does">; readonly under: readonly Part[]; readonly parts: readonly Part[] };

const box = (x0: number, y0: number, x1: number, y1: number): readonly At[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const goes = (x: number, y = 0): string => `translate(${x}u, ${y}u)`;
const OUT = "cubic-bezier(.2,.7,.3,1)", TO = "cubic-bezier(.5,0,.8,.5)";

/** A walk of `n` steps: his legs pass one another as often, and he rises on each. */
const steps = (n: number, together: string): readonly (readonly [number, string])[] => Array.from({ length: 2 * n + 1 }, (_, i) => [i / (2 * n), i % 2 === (2 * n) % 2 ? "none" : together] as const);

/** Back, and over, and still: how a thing comes to hang after it was swung. */
const settles = (how: (by: number) => string): readonly (readonly [number, string])[] => [[0, how(1)], [0.42, how(-0.5)], [0.7, how(0.22)], [1, "none"]];
/** The flag on his tower: `at` is where it is nailed, and it blows to the side its cut lies on. */
const flag = (cut: readonly At[], pin: At, after = 200): Part => ({ cut, pin, does: { after, ms: 1300, ease: "ease-in-out", frames: [[0, "none"], [0.22, "skewY(-8deg) scaleX(.95)"], [0.5, "skewY(6deg)"], [0.76, "skewY(-2.5deg)"], [1, "none"]] } });

/** One loop with others taken out of it. */
const less = (cut: readonly At[], ...out: readonly (readonly At[])[]): readonly At[] => out.reduce((all, o) => [...all, cut[0]!, ...o, o[0]!], [...cut, cut[0]!]);
/** A wheel's eight spokes, to the inside of its rim: the rim is the same all round and stays. */
const spokes = ([x, y]: At, r: number): readonly At[] => Array.from({ length: 8 }, (_, i) => i * 45).flatMap((a) => ([[r, a - 10], [r, a + 10], [24, a + 22.5]] as const).map(([d, b]): At => [x + d * Math.cos((b * Math.PI) / 180), y + d * Math.sin((b * Math.PI) / 180)]));
/** Pask's cart comes up behind him with what he has bought on it, and he looks up at it and writes it down. */
type Cart = {
  /** Its edge towards him, from the top down to the ground. */
  readonly tail: readonly At[];
  /** The middles of its wheels, how far their spokes reach and how far it is round one, and how far down they stand. */
  readonly wheels: readonly [At, At];
  readonly spoke: number;
  readonly foot: number;
  /** Its side, from so high to so low, which is seen between the spokes; and how far from each wheel it is whole. */
  readonly side: readonly [number, number, number, number];
  /** The ground's top as far as it goes with the cart, and a clear stretch of it. */
  readonly ground: readonly [y: number, clear: number];
  readonly legs: At;
  readonly pask: readonly At[];
  readonly head: readonly At[];
  /** As much of his head as is away when it is up: what is left under his chin is his neck. */
  readonly brow: readonly At[];
  readonly neck: At;
  /** What lies on it in place of what is painted there, which is within `out`. */
  readonly load?: { readonly out: readonly At[]; readonly lies: Part };
};
const ROLLS = 108, ROLLED = { after: 320, ms: 760 } as const;
const cart = (c: Cart): Act => {
  const [y, clear] = c.ground, [one, two] = c.wheels, foot = ([x]: At): readonly At[] => (c.foot > y ? [[x - 44, y], [x - 44, c.foot], [x + 44, c.foot], [x + 44, y]] : []);
  const all: readonly At[] = [...c.tail, ...foot(one), ...foot(two), [1972, y], [1972, y - 60], [2000, y - 60], [2000, 150]], stars = [spokes(one, c.spoke), spokes(two, c.spoke)];
  const behind = ([x]: At, dx: number): Part => ({ cut: box(x - c.spoke, c.side[0], x + c.spoke, c.side[1]), from: [dx, 0] }), legs = box(c.legs[0], c.legs[1], 1972, y);
  const ground = (x: number, w: number): Part => ({ cut: box(x, y - 12, x + w, y), from: [clear - x, 0] });
  return {
    heard: [[ROLLED.after + 40, "cart"], [ROLLED.after + 220, "step"], [ROLLED.after + 470, "step"], [ROLLED.after + 720, "step"]],
    under: [ground(1972 - ROLLS - 8, ROLLS + 8), ...(c.foot > y ? [one, two].map(([x], i): Part => ({ cut: box(x - 44, y, x + 44, c.foot), from: [i === 0 ? 93 : -98, 0] })) : [])],
    parts: [
      {
        hole: all, does: { ...ROLLED, ease: "cubic-bezier(.3,.2,.4,1)", frames: [goes(-ROLLS), [0.86, goes(4)], "none"] },
        parts: [
          behind(one, c.side[2]), behind(two, c.side[3]), ground(c.legs[0], 40), ground(1932, 40),
          ...(c.load === undefined ? [] : [c.load.lies]),
          { cut: less(all, ...stars, legs, ...(c.load === undefined ? [] : [c.load.out])) },
          ...stars.map((cut, i): Part => ({ cut, pin: c.wheels[i]!, does: { ...ROLLED, ease: "cubic-bezier(.3,.2,.4,1)", frames: ["rotate(-90deg)", [0.86, "rotate(4deg)"], "none"] } })),
          { cut: legs, pin: [1700, c.legs[1]], does: { ...ROLLED, ease: "ease-in-out", frames: steps(3, "skewX(-9deg)") } },
        ],
      },
      {
        hole: c.brow,
        parts: [{ cut: less(c.pask, c.brow) }, { cut: c.head, pin: c.neck, does: { after: ROLLED.after, ms: 1100, ease: "ease-in-out", frames: ["rotate(-9deg)", [0.6, "rotate(-9deg)"], [0.88, "rotate(1.5deg)"], "none"] } }],
      },
    ],
  };
};

/** The Wallfish's cart; and the same with the shell off it and another beast on it, behind its side and what is knotted there. */
const WALLFISH: Cart = {
  tail: [[812, 150], [812, 470], [768, 484], [768, 602], [810, 606], [810, 663]], wheels: [[891, 598], [1233, 597]], spoke: 45, foot: 663, side: [545, 597, 110, -110], ground: [663, 1000], legs: [1392, 582],
  pask: [[620, 170], [730, 170], [730, 270], [812, 285], [796, 380], [764, 480], [764, 600], [762, 663], [580, 663], [555, 560], [560, 250]],
  head: [[618, 172], [722, 172], [722, 235], [712, 266], [700, 278], [672, 276], [650, 264], [632, 248], [618, 236]], brow: [[618, 172], [722, 172], [722, 235], [716, 252], [660, 254], [632, 244], [618, 236]], neck: [648, 260],
};
const ITS_SHELL: readonly At[] = [[822, 255], [1242, 255], [1242, 498], [1214, 503], [1176, 503], [1176, 511], [1040, 511], [1040, 503], [1004, 503], [1004, 511], [898, 511], [898, 503], [861, 503], [861, 511], [828, 511], [820, 500]];
const carted = (of: string, at: At, w: number): Act => ({ ...cart({ ...WALLFISH, load: { out: ITS_SHELL, lies: { lays: { of, at, w } } } }), on: "scene/sold-wallfish" });

/** He has come out of her shell, which stands behind him, and looks at the next one: what lay there at the end of the fight, where the Ninth's door is painted. */
const DOOR: readonly At[] = [[893, 40], [1600, 40], [1600, 650], [893, 650]];
const triedOn = (of: string, at: At, w: number): Act => ({
  heard: [[770, "step"]], on: "scene/loy-nine",
  // The ground under the door, out of a clear stretch of it.
  under: Array.from({ length: 10 }, (_, i): Part => ({ cut: box(893 + 71 * i, 570, Math.min(1602, 965 + 71 * i), 650), from: [776 - 893 - 71 * i, 0] })),
  parts: [
    { hole: DOOR, parts: [{ lays: { of, at, w } }] },
    { cut: [[640, 120], [780, 120], [780, 592], [640, 592]], pin: [710, 590], does: { after: 580, ms: 640, ease: "ease-in-out", frames: ["skewX(-4deg)", [0.5, "skewX(4deg)"], "none"] } },
    flag(box(1605, 34, 1833, 146), [1834, 80], 480),
  ],
});

/** The King out of his shell. In the picture somebody in hers goes out past him: that one is taken out, and `who` goes there. */
const kingOut = (who: readonly Part[]): Pick<Act, "on" | "under" | "parts"> => ({
  on: "scene/king-out",
  under: [{ cut: box(870, 586, 937, 598), from: [67, 0] }, { cut: box(1036, 586, 1108, 598), from: [-72, 0] }],
  parts: [
    { cut: [[1100, 255], [1614, 255], [1614, 594], [1130, 594], [1112, 550], [1100, 540]], pin: [1360, 596], does: { after: 580, ms: 1500, ease: "ease-in-out", frames: [[0, "none"], [0.4, "scale(1.006, 1.035)"], [1, "none"]] } },
    { hole: [[870, 250], [1098, 250], [1098, 548], [1108, 552], [1108, 598], [1036, 598], [1036, 590], [937, 590], [937, 598], [870, 598]], parts: who },
  ],
});

/** He in the lid's chair, down to its rim. */
const SITS: readonly At[] = [[958, 130], [1072, 130], [1072, 226], [1050, 236], [1056, 250], [1064, 290], [1070, 326], [1098, 344], [1116, 372], [1060, 383], [1000, 383], [938, 374], [940, 312], [950, 272], [980, 242], [980, 226], [958, 206]];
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

  // ---- into Hasp: what Pask bought, and he with what he bought ----
  "scene/sold-stag": cart({
    tail: [[780, 150], [780, 430], [747, 440], [747, 565], [788, 570], [788, 641]], wheels: [[868, 567], [1285, 567]], spoke: 53, foot: 641, side: [496, 551, 145, -145], ground: [641, 965], legs: [1385, 545],
    pask: [[590, 110], [700, 110], [700, 235], [775, 245], [752, 350], [744, 440], [744, 540], [735, 641], [540, 641], [505, 530], [505, 200]],
    head: [[588, 116], [694, 116], [694, 180], [688, 214], [672, 228], [640, 226], [620, 216], [602, 198], [590, 180]], brow: [[588, 116], [694, 116], [694, 180], [690, 206], [640, 208], [606, 196], [590, 180]], neck: [622, 214],
  }),
  "scene/sold-wallfish": cart(WALLFISH),
  "scene/sold-dor": carted("foe/dor/dead", [832, 212], 402),
  "scene/sold-forty-legs": carted("foe/forty-legs/dead", [816, 254], 424),
  "scene/sold-hornet": cart({
    tail: [[672, 150], [672, 480], [645, 492], [645, 580], [672, 590], [672, 661]], wheels: [[754.5, 597], [1129, 597]], spoke: 52, foot: 669, side: [530, 581, 130, -130], ground: [661, 860], legs: [1330, 583],
    pask: [[500, 220], [610, 220], [610, 320], [670, 335], [650, 420], [641, 480], [641, 661], [480, 661], [464, 560], [464, 300]],
    head: [[508, 226], [600, 226], [602, 280], [594, 308], [574, 322], [548, 318], [528, 300], [508, 292]], brow: [[508, 226], [600, 226], [602, 280], [597, 300], [560, 304], [528, 297], [508, 292]], neck: [544, 306],
  }),
  // He tips it by the horn, and its wing case comes up.
  "scene/loy-stag": {
    heard: [[260, "reach"], [420, "door"]],
    under: [],
    parts: [
      { cut: [[1358, 366], [1360, 350], [1382, 320], [1420, 291], [1470, 267], [1540, 250], [1600, 249], [1652, 261], [1688, 291], [1694, 309], [1676, 313], [1620, 339], [1560, 363], [1516, 384], [1470, 386], [1400, 396], [1385, 380]], pin: [1385, 380], does: { after: 260, ms: 620, ease: OUT, frames: [[0, "rotate(21deg)"], [0.62, "rotate(-5deg)"], [1, "none"]] } },
      { cut: [[758, 246], [755, 150], [800, 145], [862, 150], [868, 200], [850, 220], [845, 250], [825, 262], [800, 268], [790, 270], [765, 252]], pin: [780, 262], does: { after: 200, ms: 520, ease: "ease-in-out", frames: ["rotate(-11deg)", [0.75, "rotate(2deg)"], "none"] } },
      flag(box(1630, 122, 1869, 196), [1870, 158]),
    ],
  },
  // He puts his head in to see how much room there is.
  "scene/loy-wallfish": {
    heard: [[300, "reach"], [640, "reach"]],
    under: [],
    parts: [
      { cut: [[655, 578], [640, 500], [650, 330], [690, 180], [790, 110], [920, 70], [1040, 70], [1040, 180], [1060, 200], [1100, 192], [1124, 200], [1106, 212], [1080, 240], [1068, 262], [1052, 300], [1000, 325], [960, 400], [960, 578]], pin: [800, 578], does: { after: 240, ms: 620, ease: OUT, frames: ["skewX(8deg)", [0.68, "skewX(-1.6deg)"], "none"] } },
      flag(box(1804, 38, 1985, 138), [1803, 85]),
    ],
  },
  // He holds the wings up to himself, and they swing.
  "scene/loy-hornet": {
    heard: [[200, "reach"], [560, "reach"]],
    under: [],
    parts: [
      { cut: [[962, 262], [974, 252], [1006, 252], [1026, 300], [1040, 350], [1048, 400], [1054, 450], [1062, 560], [1054, 572], [1044, 580], [1040, 640], [1000, 661], [976, 661], [944, 550], [936, 470], [938, 400], [944, 350], [952, 300]], pin: [987, 240], does: { after: 160, ms: 1200, ease: "ease-in-out", frames: settles((by) => `rotate(${-15 * by}deg)`) } },
      { cut: [[556, 236], [570, 230], [584, 240], [588, 290], [582, 360], [578, 430], [572, 486], [560, 490], [530, 546], [500, 584], [474, 588], [424, 661], [396, 661], [390, 630], [394, 580], [408, 520], [428, 450], [450, 386], [488, 285], [520, 280], [540, 262]], pin: [572, 212], does: { after: 160, ms: 1300, ease: "ease-in-out", frames: settles((by) => `rotate(${11 * by}deg)`) } },
      { cut: [[740, 100], [742, 60], [780, 30], [830, 40], [856, 70], [842, 95], [835, 130], [815, 147], [806, 156], [794, 160], [776, 152], [752, 136], [755, 118]], pin: [775, 148], does: { after: 260, ms: 560, ease: "ease-in-out", frames: ["rotate(-13deg)", [0.75, "rotate(2deg)"], "none"] } },
      flag(box(1640, 48, 1858, 150), [1858, 90]),
    ],
  },
  // Of what has no painting of its own: her shell on a stand, he beside it, and the next one before him.
  "scene/loy-dor": triedOn("foe/dor/dead", [930, 163], 590),
  "scene/loy-forty-legs": triedOn("foe/forty-legs/dead", [905, 196], 670),
  "scene/loy-nine": triedOn("foe/number-nine/dead", [900, 70], 600),
  "scene/loy-upholsterer": triedOn("foe/upholsterer/dead", [920, 230], 650),
  "scene/loy-porter": triedOn("foe/porter/dead", [890, 260], 700),
  // The shell he had made into a chair with a lid: it comes up, and he sits up in it.
  "scene/loy-robber": {
    heard: [[560, "door"], [860, "lock"]],
    under: [{ cut: box(800, 58, 990, 136), from: [190, 0] }, ...[938, 982, 1026].map((x): Part => ({ cut: box(x, 310, x + 46, 390), from: [896 - x, 0] })), { cut: [[1068, 334], [1116, 334], [1116, 366], [1068, 376]], from: [-190, -12] }],
    parts: [
      {
        hole: SITS, within: [[900, 60], [1180, 60], [1150, 350], [1114, 372], [1060, 383], [1000, 383], [942, 374], [860, 356]],
        parts: [{ cut: SITS, does: { after: 640, ms: 460, ease: OUT, frames: [goes(0, 250), "none"] } }],
      },
      { cut: [[768, 385], [756, 330], [756, 230], [776, 180], [794, 154], [814, 133], [842, 115], [884, 95], [932, 83], [966, 88], [982, 108], [960, 140], [945, 185], [940, 215], [905, 250], [893, 316], [850, 320], [825, 332], [821, 352], [825, 375]], pin: [822, 356], does: { after: 520, ms: 600, ease: OUT, frames: ["rotate(58deg)", [0.62, "rotate(-5deg)"], "none"] } },
      flag(box(1701, 140, 1935, 222), [1700, 180], 480),
    ],
  },
  // His head comes up out of the beast's collar.
  "scene/loy-victualler": {
    heard: [[540, "reach"], [800, "step"]],
    under: [{ cut: [[1032, 181], [1080, 181], [1079, 190], [1066, 196], [1050, 193], [1036, 186]], from: [-711, 25] }],
    parts: [
      {
        hole: [[995, 40], [1130, 40], [1130, 172], [1082, 172], [1078, 190], [1070, 196], [1050, 192], [1036, 184], [1030, 172], [995, 150]], within: [[950, 0], [1180, 0], [1180, 198], [1097, 198], [1084, 182], [1078, 190], [1070, 196], [1050, 192], [1036, 184], [1028, 175], [1008, 196], [950, 200]],
        parts: [{ cut: [[995, 40], [1130, 40], [1130, 172], [1082, 172], [1078, 190], [1070, 196], [1050, 192], [1036, 184], [1030, 172], [995, 150]], does: { after: 500, ms: 560, ease: OUT, frames: [goes(0, 150), [0.7, goes(0, -7)], "none"] } }],
      },
      flag(box(1767, 22, 1985, 126), [1766, 75], 480),
    ],
  },
  // She holds the key out, and the rest of them swing at her belt.
  "scene/hasp": {
    heard: [[260, "reach"], [420, "lock"]],
    under: [{ cut: box(1842, 388, 1900, 432), from: [-50, 60] }, { cut: box(1828, 430, 1902, 512), from: [-44, 66] }],
    parts: [
      { cut: [[1684, 288], [1778, 284], [1778, 312], [1800, 328], [1814, 322], [1824, 350], [1816, 364], [1800, 370], [1760, 358], [1735, 348], [1684, 332]], pin: [1808, 346], does: { after: 260, ms: 560, ease: OUT, frames: ["rotate(-40deg)", [0.68, "rotate(5deg)"], "none"] } },
      { cut: [[1864, 390], [1880, 390], [1898, 408], [1897, 430], [1903, 484], [1896, 492], [1874, 511], [1848, 501], [1828, 474], [1842, 432], [1846, 404]], pin: [1872, 388], does: { after: 300, ms: 1100, ease: "ease-in-out", frames: settles((by) => `rotate(${11 * by}deg)`) } },
    ],
  },

  // ---- to the King ----
  // She walks in at the edge of the leaf, and his feelers turn.
  "scene/acres": {
    heard: [[260, "step"], [450, "step"], [640, "step"]],
    under: [{ cut: box(46, 636, 112, 666), from: [68, 0] }, { cut: box(190, 632, 252, 666), from: [-64, 0] }],
    parts: [
      {
        hole: [[40, 350], [300, 350], [300, 572], [206, 574], [209, 605], [214, 629], [252, 628], [252, 666], [190, 666], [190, 632], [112, 632], [112, 666], [46, 666], [40, 560]], does: { after: 60, ms: 720, ease: "cubic-bezier(.3,.3,.4,1)", frames: [goes(-310), "none"] },
        parts: [{
          does: { after: 60, ms: 720, ease: "ease-in-out", frames: steps(3, goes(0, -5)) },
          parts: [
            { cut: [[84, 560], [128, 594], [112, 610], [88, 640], [98, 650], [109, 658], [107, 665], [72, 663], [48, 651], [48, 640], [66, 600]], pin: [115, 540], does: { after: 60, ms: 720, ease: "ease-in-out", frames: steps(3, "rotate(-30deg)") } },
            { cut: [[156, 580], [206, 565], [212, 630], [226, 637], [236, 632], [252, 632], [250, 640], [236, 655], [213, 661], [194, 664], [192, 640], [160, 602]], pin: [180, 550], does: { after: 60, ms: 720, ease: "ease-in-out", frames: steps(3, "rotate(26deg)") } },
            { cut: [[40, 350], [300, 350], [300, 572], [206, 572], [204, 568], [160, 588], [140, 574], [128, 596], [108, 608], [84, 580], [40, 560]] },
          ],
        }],
      },
      { cut: [[1702, 456], [1760, 456], [1850, 480], [1920, 510], [1985, 600], [1960, 606], [1945, 640], [1934, 640], [1900, 582], [1820, 542], [1740, 512], [1702, 478]], pin: [1703, 462], does: { after: 420, ms: 1000, ease: "ease-in-out", frames: [[0, "none"], [0.3, "skewY(-8deg)"], [0.62, "skewY(3deg)"], [1, "none"]] } },
    ],
  },
  // The last bar comes off, and the door stands open by a hand.
  "scene/door": {
    heard: [[500, "stone"], [690, "lock"], [780, "door"]],
    under: [],
    parts: [
      { cut: [[1130, 536], [1484, 536], [1484, 578], [1452, 578], [1452, 577], [1160, 577], [1160, 580], [1130, 578]], pin: [1300, 560], does: { after: 320, ms: 420, ease: "linear", frames: [[0, "translate(0u, -150u) rotate(-7deg)"], [0.5, "translate(0u, 0u) rotate(1.5deg)"], [0.72, "translate(0u, -13u) rotate(-1deg)"], [1, "none"]] } },
      {
        hole: [[1597, 655], [1597, 210], [1640, 135], [1690, 104], [1740, 93], [1790, 100], [1826, 140], [1844, 200], [1844, 655], [1822, 660]], within: [[1597, 662], [1597, 210], [1640, 135], [1690, 104], [1740, 93], [1800, 96], [1850, 140], [1880, 200], [1890, 260], [1890, 652], [1845, 652], [1822, 662]],
        parts: [{ cut: [[1597, 655], [1597, 210], [1640, 135], [1690, 104], [1740, 93], [1790, 100], [1826, 140], [1844, 200], [1844, 655], [1822, 660]], pin: [1597, 652], does: { after: 700, ms: 520, ease: OUT, frames: ["scaleX(1.2)", [0.8, "scaleX(1)"], [0.9, "scaleX(1.012)"], "none"] } }],
      },
    ],
  },
  // He goes out in his shirt, as she let him go; and what was in the great shell breathes. If she did not, there is nobody.
  "scene/king-out": {
    heard: [[480, "step"], [710, "step"], [940, "step"]],
    ...kingOut([{
      does: { after: 340, ms: 720, ease: "cubic-bezier(.3,.3,.4,1)", frames: [goes(-190), "none"] },
      parts: [{ does: { after: 340, ms: 720, ease: "ease-in-out", frames: steps(3, goes(0, -5)) }, parts: [{ lays: { of: "foe/loy/walks", at: [918, 277], w: 148, turned: true } }] }],
    }]),
  },
  "scene/king-alone": { heard: [], ...kingOut([]) },
  // She minds the door, and there is nobody to come. She breathes.
  "scene/minds-alone": {
    heard: [],
    under: [],
    parts: [{
      hole: [[0, 0]], pin: [950, 392], does: { after: 500, ms: 2200, ease: "ease-in-out", frames: [[0, "none"], [0.42, "scaleY(1.022)"], [1, "none"]] },
      parts: [{ cut: [[790, 302], [794, 284], [820, 248], [838, 234], [850, 214], [885, 206], [904, 212], [897, 190], [900, 172], [914, 135], [930, 122], [975, 110], [1002, 120], [1030, 140], [1040, 160], [1041, 200], [1035, 230], [1027, 243], [1050, 258], [1062, 285], [1060, 330], [1062, 362], [1040, 385], [1030, 392], [930, 392], [768, 392], [780, 355], [790, 330]] }],
    }],
  },
  // She goes by, and they draw back and say it.
  "scene/gone-off": {
    heard: [[190, "step"], [440, "step"], [690, "step"]],
    under: [{ cut: box(352, 662, 411, 686), from: [200, 0] }, { cut: box(411, 662, 470, 686), from: [141, 0] }, { cut: box(782, 662, 845, 686), from: [-231, 0] }, { cut: box(845, 662, 880, 674), from: [-290, 0] }],
    parts: [
      {
        hole: [[340, 10], [900, 10], [900, 667], [880, 674], [845, 674], [845, 686], [782, 686], [782, 667], [470, 667], [470, 686], [352, 686], [352, 667], [340, 667]], does: { after: 60, ms: 760, ease: "cubic-bezier(.3,.3,.4,1)", frames: [goes(-300), "none"] },
        parts: [{
          does: { after: 60, ms: 760, ease: "ease-in-out", frames: steps(3, goes(0, -7)) },
          parts: [
            { cut: [[448, 478], [462, 490], [490, 508], [520, 520], [552, 527], [540, 545], [500, 575], [470, 600], [438, 625], [436, 648], [462, 663], [467, 674], [456, 684], [424, 685], [400, 680], [380, 665], [354, 652], [352, 638], [376, 610], [400, 560], [420, 505]], pin: [560, 440], does: { after: 60, ms: 760, ease: "ease-in-out", frames: steps(3, "rotate(-26deg)") } },
            { cut: [[745, 506], [806, 488], [816, 590], [835, 624], [872, 624], [894, 632], [894, 643], [866, 669], [842, 678], [820, 677], [812, 685], [790, 686], [784, 676], [780, 650], [750, 606], [732, 598], [712, 580], [728, 566], [738, 545], [742, 520]], pin: [740, 450], does: { after: 60, ms: 760, ease: "ease-in-out", frames: steps(3, "rotate(24deg)") } },
            { cut: [[340, 10], [900, 10], [900, 486], [806, 488], [745, 506], [742, 520], [738, 545], [728, 566], [712, 580], [690, 588], [610, 588], [604, 530], [552, 527], [520, 520], [490, 508], [462, 490], [448, 478], [340, 440]] },
          ],
        }],
      },
      ...([
        [240, 1160, [[1012, 110], [1252, 110], [1252, 205], [1328, 250], [1342, 300], [1345, 345], [1340, 420], [1354, 590], [1346, 608], [1262, 640], [1272, 684], [1040, 684], [1040, 640], [1012, 612]]],
        [330, 1480, [[1347, 140], [1480, 140], [1566, 250], [1616, 350], [1628, 590], [1572, 684], [1390, 684], [1380, 600], [1376, 560], [1400, 400], [1362, 382], [1346, 300]]],
        [420, 1780, [[1650, 4], [1830, 4], [1830, 190], [1902, 310], [1884, 372], [1892, 684], [1655, 684], [1650, 640], [1705, 560], [1678, 470], [1678, 250], [1650, 170]]],
      ] as const).map(([after, x, cut]): Part => ({ cut, pin: [x, 684], does: { after, ms: 520, ease: "ease-in-out", frames: ["skewX(4.5deg)", [0.72, "skewX(-1deg)"], "none"] } })),
    ],
  },
};

/** How long a picture is at it, ms at normal speed. */
export const lasts = (act: Act): number => {
  const end = (p: Part): number => Math.max(...[p.does, p.bares].map((d) => (d === undefined ? 0 : d.after + d.ms)), ...(p.parts ?? []).map(end));
  return Math.max(...act.parts.map(end), end(act.all ?? {}));
};
