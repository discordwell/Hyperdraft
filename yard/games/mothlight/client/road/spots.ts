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
  /** The answers that take that flame, and leave the picture without it. */
  readonly out?: readonly string[];
  /** Who gets the lantern's light, by the answer that gives it away; it only goes out in any other. */
  readonly takes?: Readonly<Record<string, Spot>>;
};

const water = (x: number, y: number) => ({ x, y, into: "water" as const });

export const SPOTS: Readonly<Record<string, Spots>> = {
  // Glass Harbour
  falselight: { gives: water(330, 806), from: { x: 628, y: 430 }, flame: { x: 486, y: 196 }, out: ["take"] },
  window: { gives: water(800, 800), from: { x: 452, y: 392 }, flame: { x: 484, y: 436 }, out: ["candle"] },
  gap: { gives: water(476, 800), from: { x: 540, y: 600 } },
  fire: { gives: { x: 520, y: 640, into: "fire" }, from: { x: 520, y: 560 } },
  cat: { gives: water(430, 806), from: { x: 590, y: 404 } },
  net: { gives: water(410, 806), from: { x: 520, y: 560 } },
  // The Drowned Choir
  loft: { gives: water(330, 822), from: { x: 640, y: 590 } },
  oil: { gives: water(330, 806), from: { x: 566, y: 470 }, flame: { x: 292, y: 418 }, takes: { sell: { x: 566, y: 470 } } },
  hermit: { gives: water(420, 836), from: { x: 420, y: 610 } },
  burnt: { gives: water(290, 836), burns: { x: 560, y: 690, into: "fire" }, from: { x: 602, y: 610 } },
  moths: { gives: water(520, 824), from: { x: 560, y: 340 }, takes: { give: { x: 560, y: 330 } } },
  rope: { gives: water(420, 800), from: { x: 560, y: 700 }, takes: { tie: { x: 560, y: 560 } } },
  // Midnight Sound
  shark: { gives: water(400, 836), burns: { x: 236, y: 716, into: "mouth" }, from: { x: 250, y: 712 } },
  keeper: { gives: { x: 860, y: 806, into: "stone" }, from: { x: 732, y: 566 }, flame: { x: 732, y: 566 }, out: ["take"], takes: { give: { x: 500, y: 560 } } },
  slack: { gives: water(700, 560), from: { x: 540, y: 720 } },
  voice: { gives: water(600, 570), from: { x: 560, y: 700 } },
  wake: { gives: water(480, 806), from: { x: 742, y: 738 }, flame: { x: 690, y: 356 } },
  names: { gives: { x: 612, y: 640, into: "stone" }, burns: { x: 828, y: 220, into: "stone" }, from: { x: 612, y: 230 } },
  wreck: { gives: water(300, 820), from: { x: 676, y: 652 } },
};
/** A choice with nothing said of it here: open water at the left. */
export const PLAIN: Spots = { gives: water(400, 806), from: { x: 540, y: 560 } };
