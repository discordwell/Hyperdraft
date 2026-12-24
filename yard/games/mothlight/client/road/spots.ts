// Where in each picture of the dark water a deed is done, in the picture's own px (1728 by 898): where what is given goes
// and what it goes into, and where what is got comes from. A phone shows the picture from 50 down to 848.

export type Spot = { readonly x: number; readonly y: number };
/** What takes a thing: it goes under, it burns, it lies where it was put, or something eats it. */
export type Into = "water" | "fire" | "stone" | "mouth";
export type Spots = {
  /** Where health and gold go. */
  readonly gives: Spot & { readonly into: Into };
  /** Where a card goes, if not there as well. */
  readonly burns?: Spot & { readonly into: Into };
  /** Where gold, cards and finds come from. */
  readonly from: Spot;
  /** The flame there is to take. */
  readonly flame?: Spot;
  /** The answers that take that flame, or what else stands in the picture, and leave it without. */
  readonly out?: readonly string[];
  /** Where that stands, where it is no light: the rest of the picture stays as it is. */
  readonly within?: Spot & { readonly r: number };
  /** What of the picture is seen on its way to Pip as it is taken from there (skin/deeds.ts). */
  readonly off?: "feather";
  /** Who gets the lantern's light, by the answer that gives it away; it only goes out in any other. */
  readonly takes?: Readonly<Record<string, Spot>>;
};

const water = (x: number, y: number) => ({ x, y, into: "water" as const });

export const SPOTS: Readonly<Record<string, Spots>> = {
  // Glass Harbour
  falselight: { gives: water(470, 716), from: { x: 630, y: 232 }, flame: { x: 600, y: 192 }, out: ["take"] },
  window: { gives: water(800, 800), from: { x: 452, y: 392 }, flame: { x: 484, y: 436 }, out: ["candle"] },
  gap: { gives: water(476, 800), from: { x: 540, y: 600 } },
  fire: { gives: { x: 508, y: 756, into: "fire" }, from: { x: 500, y: 690 } },
  cat: { gives: water(430, 806), from: { x: 590, y: 404 }, out: ["back"], within: { x: 586, y: 388, r: 120 }, off: "feather" },
  net: { gives: water(300, 744), from: { x: 520, y: 826 } },
  // The Drowned Choir
  loft: { gives: water(330, 822), from: { x: 640, y: 590 } },
  oil: { gives: water(252, 640), from: { x: 540, y: 354 }, flame: { x: 554, y: 445 }, takes: { sell: { x: 554, y: 445 } } },
  hermit: { gives: water(424, 686), from: { x: 738, y: 330 }, out: ["spare"], within: { x: 482, y: 546, r: 150 } },
  burnt: { gives: { x: 270, y: 730, into: "fire" }, from: { x: 544, y: 690 }, out: ["dig"], within: { x: 544, y: 690, r: 330 } },
  moths: { gives: water(520, 824), from: { x: 560, y: 340 }, takes: { give: { x: 560, y: 330 } } },
  rope: { gives: water(420, 800), from: { x: 560, y: 700 }, takes: { tie: { x: 560, y: 560 } } },
  // Midnight Sound
  shark: { gives: water(236, 196), burns: { x: 338, y: 296, into: "mouth" }, from: { x: 338, y: 296 } },
  keeper: { gives: { x: 860, y: 806, into: "stone" }, from: { x: 732, y: 566 }, flame: { x: 732, y: 566 }, out: ["take"], takes: { give: { x: 500, y: 560 } } },
  slack: { gives: water(700, 560), from: { x: 540, y: 720 } },
  voice: { gives: water(600, 570), from: { x: 560, y: 700 } },
  wake: { gives: water(480, 806), from: { x: 742, y: 738 }, flame: { x: 690, y: 356 } },
  names: { gives: { x: 612, y: 640, into: "stone" }, burns: { x: 828, y: 220, into: "stone" }, from: { x: 612, y: 230 } },
  wreck: { gives: water(300, 820), from: { x: 676, y: 652 }, out: ["gold"], within: { x: 676, y: 658, r: 64 } },
};
/** A choice with nothing said of it here: open water at the left. */
export const PLAIN: Spots = { gives: water(400, 806), from: { x: 540, y: 560 } };
