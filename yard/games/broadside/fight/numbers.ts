// The numbers of the road that belong to no card and no driver. Lengths are in spaces, angles in degrees.

export const K = {
  /** The rim, an ellipse: a ship that reaches it is swept along it. */
  A: 12, B: 6.8,
  /** How far a side reaches, and how near is door to door. */
  REACH: 4, CLOSE: 1.3,
  /** The horns stand this far before and behind the middle of the ship. */
  HALF: 0.9,
  /** Half the ship's width, for touching, and its size, for being hit. */
  ME: 0.5, BODY: 0.7,
  FRONT: 8,
  /** The small horns both sides carry without a card. */
  SMALL: 2,
  /** The slowest and the fastest drive, and how much one may differ from the last. */
  SLOW: 4, TOP: 8, CHANGE: 2,
  /** What a card gives at the wheel. */
  THRUST: 2, TURN: 35,
  /** The most a drive bends: this, less 5 for each space of it. */
  HELM: 90, LEAST: 20, KEEL: 50,
  /** What crashing into a ship costs you, what two ships that crash take each, and what a driver that follows you takes for each space it had left. */
  RECOIL: 6, CRASH: 6, SLAM: 2,
  /** The examiner's item: how near the middle of a parking spot you must end, and how near a line; half the way between two cones, and half a line. */
  SPOT: 1.6, SHORT: 1, CONES: 1.2, LINE: 2,
  /** Where it is painted: between these shares of the road's length and width from its middle. */
  ITEM: { x: [-0.1, 0.5], y: [-0.5, 0.5] },
  /** How much drivers mind the item's place when they aim; the place you would drift to counts 2. */
  WATCH: 5,
  /** From this turn on drivers hit 1 harder each turn. */
  LONG: 10,
  /** From one part of a long ship to the next. */
  LINK: 2.15,
  /** How much harder a driver is hit that aims at you. */
  AIMS: 2,
  /** The width of what lies on the road behind you. */
  WAKE: 0.7,
} as const;
