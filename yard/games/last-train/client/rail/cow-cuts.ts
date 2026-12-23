// The herd's own painting cut into cows (char.herd.idle: a pied one, a tan one and an old grey one, each standing before the
// next), so what rides the train is drawn by the hand that drew Daisy. Each is cut along its painted line; what the next
// cow hid of it, its rump and its tail, is drawn on in the colours beside it. Two more are the same cows in another coat.
// All of it lies in one sheet, made once a stage and drawn from by every cow (cows.ts). Lengths are px of the painting.

import { Texture } from "pixi.js";
import { DRAW } from "../skin.tsx";

/** A path in the painting: from its first point, a line to each pair, a curve to each six. */
type Path = readonly (readonly number[])[];
type Cut = {
  /** The part of the painting that is this cow. */
  readonly of: Path;
  /** What was hidden of it: its rump, drawn under the cut, and patches on it, in the painting's colour at a point. */
  readonly rump?: Path;
  readonly coat?: readonly [number, number];
  readonly patches?: readonly { readonly at: Path; readonly like: readonly [number, number] }[];
  /** Where the cream tail is hung, how much of its size, and how it is turned. */
  readonly tail?: readonly [x: number, y: number, k: number, turn: number];
  /** The painting's x at the cow's middle. */
  readonly mid: number;
  /** The joint its head turns at, and where its tail begins. */
  readonly neck: readonly [number, number];
  readonly dock: number;
};

/** The painting's size, and the ground its cows stand on. */
const HERD = { w: 771, h: 369 } as const;
export const FOOT = 361;
/** A cow's height, hoof to hair. */
export const TALL = 352;
/** A cow's cell in the sheet, its middle this far from the left. */
export const CELL = { w: 470, h: 384, mid: 196, top: -6 } as const;
/** The sheet's px to one of the painting's: a cow is never drawn half its painted size. */
const K = 0.5;

/** The line between the pied cow and the tan one before her, and between the tan one and the grey. */
const TAN_EDGE: Path = [[216, 0], [216, 60], [188, 74], [176, 86], [174, 97], [180, 108], [192, 119], [207, 120], [238, 139], [240, 148], [234, 166], [234, 180], [252, 216], [254, 230], [266, 246], [269, 262], [268, 280], [275, 298], [274, 318], [268, 332], [268, 341], [257, 357], [257, 369]];
const GREY_EDGE: Path = [[404, 0], [404, 66], [372, 82], [352, 92], [349, 106], [357, 118], [362, 128], [382, 130], [410, 153], [422, 160], [424, 176], [419, 190], [420, 202], [434, 222], [440, 236], [445, 246], [447, 268], [446, 284], [450, 296], [449, 320], [446, 336], [441, 349], [438, 369]];
/** An edge a little to the left, clear of the line painted on it, which would be left on the cow as a seam. */
const inside = (edge: Path): Path => edge.map(([x, y]) => [x! - 5, y!]);
const CREAM_TAIL: Path = [[523, 92], [560, 90], [600, 66], [652, 72], [680, 80], [680, 106], [648, 112], [600, 120], [556, 111], [523, 104]];

const CUTS: readonly Cut[] = [
  {
    of: [[0, 0], ...inside(TAN_EDGE), [0, 369]],
    rump: [[168, 87], [196, 92, 232, 88, 262, 96], [292, 104, 309, 132, 308, 166], [307, 196, 298, 214, 294, 240], [291, 258, 299, 268, 297, 284], [294, 300, 288, 312, 291, 328], [292, 338, 288, 340, 292, 352], [293, 360, 288, 361, 280, 361], [246, 361], [252, 300], [240, 262], [190, 266]],
    coat: [205, 170],
    patches: [
      { at: [[205, 120], [236, 104, 280, 104, 300, 140], [306, 172, 286, 190, 262, 200], [238, 206, 222, 176, 214, 150]], like: [212, 134] },
      { at: [[234, 192], [262, 196, 276, 214, 268, 232], [254, 246, 236, 240, 226, 226]], like: [242, 210] },
      { at: [[262, 341], [291, 341], [293, 361], [252, 361]], like: [240, 352] },
    ],
    tail: [293, 121, 0.92, 0.1],
    mid: 184,
    neck: [150, 150],
    dock: 306,
  },
  {
    of: [[230, 0], [404, 0], ...inside(GREY_EDGE.slice(1)), [252, 369], [252, 357], [262, 342], [264, 332], [270, 318], [271, 298], [264, 282], [265, 262], [262, 247], [250, 231], [248, 217], [231, 182], [230, 166], [236, 148], [234, 142], [206, 123], [190, 122], [177, 111], [171, 98], [172, 85], [186, 70], [215, 56], [230, 44]],
    rump: [[332, 98], [362, 100, 408, 98, 440, 108], [470, 118, 486, 146, 484, 180], [482, 206, 472, 226, 469, 246], [466, 262, 473, 272, 470, 288], [466, 304, 461, 314, 464, 330], [466, 340, 461, 342, 466, 353], [467, 361, 462, 362, 454, 362], [424, 362], [430, 300], [416, 262], [360, 262]],
    coat: [392, 178],
    patches: [{ at: [[436, 343], [464, 343], [467, 362], [426, 362]], like: [436, 352] }],
    tail: [469, 133, 0.84, 0.16],
    mid: 360,
    neck: [318, 164],
    dock: 482,
  },
  {
    of: [[408, 0], [771, 0], [771, 369], [440, 369], [443, 349], [449, 336], [452, 320], [453, 298], [449, 284], [450, 268], [448, 246], [443, 236], [437, 222], [423, 202], [422, 190], [427, 176], [424, 160], [411, 150], [384, 127], [363, 125], [360, 117], [352, 106], [354, 92], [372, 79], [408, 62]],
    mid: 548,
    neck: [494, 176],
    dock: 656,
  },
];
/** What lies in the grey cow's cut and is not hers: the cream tail, and the tan one's own. */
const NOT_GREY: readonly Path[] = [CREAM_TAIL, [[481, 107], [535, 107], [533, 137], [512, 131], [494, 124], [484, 124]]];

/** The coats: a cut, and the ink it is seen through. */
const COATS: readonly { readonly cut: number; readonly through?: string }[] = [{ cut: 0 }, { cut: 1 }, { cut: 2 }, { cut: 1, through: DRAW.muzzle }, { cut: 0, through: DRAW.wash }];

export type CowKind = { readonly u: number; readonly v: number; readonly neck: readonly [number, number]; readonly dock: number };
export type CowSheet = {
  readonly texture: Texture;
  /** Each coat's cell: its corner in the sheet, and its joints in px of the cell. */
  readonly kinds: readonly CowKind[];
  /** A cell's size as a share of the sheet. */
  readonly cell: { readonly u: number; readonly v: number };
  destroy(): void;
};

function trace(g: CanvasRenderingContext2D, p: Path): void {
  g.beginPath();
  p.forEach((s, i) => {
    if (s.length === 6) g.bezierCurveTo(s[0]!, s[1]!, s[2]!, s[3]!, s[4]!, s[5]!);
    else if (i === 0) g.moveTo(s[0]!, s[1]!);
    else g.lineTo(s[0]!, s[1]!);
  });
  g.closePath();
}

const canvas = (w: number, h: number): HTMLCanvasElement => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

/** One cow alone, `k` px to one of the painting's, in her cell. */
function cow(herd: HTMLCanvasElement, cut: Cut, tone: (x: number, y: number) => string, k: number): HTMLCanvasElement {
  const c = canvas(CELL.w * k, CELL.h * k);
  const g = c.getContext("2d")!;
  g.setTransform(k, 0, 0, k, (CELL.mid - cut.mid) * k, -CELL.top * k);
  g.lineJoin = "round";
  if (cut.tail !== undefined) {
    const [x, y, size, turn] = cut.tail;
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.scale(size, size);
    g.translate(-523, -98);
    trace(g, CREAM_TAIL);
    g.clip();
    g.drawImage(herd, 0, 0, HERD.w, HERD.h);
    g.restore();
  }
  if (cut.rump !== undefined && cut.coat !== undefined) {
    g.save();
    trace(g, cut.rump);
    g.strokeStyle = DRAW.line;
    g.lineWidth = 11;
    g.stroke();
    g.fillStyle = tone(...cut.coat);
    g.fill();
    g.clip();
    for (const p of cut.patches ?? []) {
      g.fillStyle = tone(...p.like);
      trace(g, p.at);
      g.fill();
    }
    g.restore();
  }
  g.save();
  trace(g, cut.of);
  g.clip();
  g.drawImage(herd, 0, 0, HERD.w, HERD.h);
  if (cut.tail === undefined) {
    g.globalCompositeOperation = "destination-out";
    for (const p of NOT_GREY) {
      trace(g, p);
      g.fill();
    }
  }
  g.restore();
  return c;
}

/** A drawing's shape in one ink. */
function shape(of: HTMLCanvasElement, ink: string): HTMLCanvasElement {
  const c = canvas(of.width, of.height);
  const g = c.getContext("2d")!;
  g.drawImage(of, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = ink;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

/** The sheet, from the herd's picture as the stage loads it; a stand-in for the picture makes every cow the same. */
export function cowSheet(herd: HTMLCanvasElement): CowSheet {
  const real = Math.abs(herd.width / herd.height - HERD.w / HERD.h) < 0.05;
  const cols = 3;
  const rows = Math.ceil(COATS.length / cols);
  const w = CELL.w * K;
  const h = CELL.h * K;
  const sheet = canvas(w * cols, h * rows);
  const g = sheet.getContext("2d")!;
  const read = canvas(HERD.w, HERD.h).getContext("2d", { willReadFrequently: true })!;
  read.drawImage(herd, 0, 0, HERD.w, HERD.h);
  const tone = (x: number, y: number): string => {
    const d = read.getImageData(x, y, 1, 1).data;
    return `#${[d[0]!, d[1]!, d[2]!].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  };
  COATS.forEach((coat, i) => {
    const cut = CUTS[coat.cut]!;
    let one: HTMLCanvasElement;
    if (real) one = cow(herd, cut, tone, K);
    else {
      one = canvas(w, h);
      const k = (TALL * K) / herd.height;
      one.getContext("2d")!.drawImage(herd, CELL.mid * K - (herd.width * k) / 2, (FOOT - CELL.top - TALL) * K, herd.width * k, herd.height * k);
    }
    if (coat.through !== undefined) {
      const c = one.getContext("2d")!;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "multiply";
      c.drawImage(shape(one, coat.through), 0, 0);
    }
    const x = (i % cols) * w;
    const y = Math.floor(i / cols) * h;
    // A cow is drawn a few times smaller than she is painted: her line is made heavier for it, and the pale rim every
    // figure of the stage has (actors.ts `keyline`) goes round that.
    for (const [ink, r, alpha] of [[DRAW.steel, 5.5, 0.55], [DRAW.line, 2.4, 1]] as const) {
      const s = shape(one, ink);
      g.globalAlpha = alpha;
      const ring = canvas(w, h);
      const rg = ring.getContext("2d")!;
      for (let a = 0; a < 16; a++) rg.drawImage(s, r * Math.cos((a * Math.PI) / 8), r * Math.sin((a * Math.PI) / 8));
      g.drawImage(ring, x, y);
    }
    g.globalAlpha = 1;
    g.drawImage(one, x, y);
  });
  const texture = Texture.from(sheet);
  texture.source.autoGenerateMipmaps = true;
  texture.source.style.scaleMode = "linear";
  // Cows are painted large and shown below half size, so use the nearest
  // complete mip level instead of blending two washed-out outlines.
  texture.source.style.mipmapFilter = "nearest";
  return {
    texture,
    kinds: COATS.map(({ cut }, i) => {
      const c = CUTS[cut]!;
      const dx = CELL.mid - c.mid;
      return { u: (i % cols) / cols, v: Math.floor(i / cols) / rows, neck: [c.neck[0] + dx, c.neck[1] - CELL.top], dock: c.dock + dx };
    }),
    cell: { u: 1 / cols, v: 1 / rows },
    destroy: () => texture.destroy(true),
  };
}
