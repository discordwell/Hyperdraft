// The mock screens of the "glyphs" design. M1 to M4 are the asked-for moments; the four "redraw-*" mocks redraw the
// other four of today's photographed moments (shots/skin-b/B-encounter-big-sal, -boss, -rain, -crowded) in the same
// game state, so the word count compares like with like. Numbers come from the engine where today's screen showed
// them (tools/today-observations.json); the rest are worked by rule 65 and noted where they are set.

const C = {
  jab: (o = {}) => ({ id: "jab", name: "Jab", cost: 1, type: "attack", symbols: ["boot"], text: `Deal ${o.dmg ?? 6} damage.`, ...o }),
  duck: (o = {}) => ({ id: "duck", name: "Duck", cost: 1, type: "skill", symbols: ["key"], text: "Gain 5 Block.", ...o }),
  snoop: (o = {}) => ({ id: "snoop", name: "Snoop", cost: 1, type: "skill", symbols: ["lens"], text: "Scry 3. Draw 1 card.", ...o }),
  sweet: (o = {}) => ({ id: "sweet_talk", name: "Sweet Talk", cost: 1, type: "skill", symbols: ["lips"], text: "Apply 2 Shaken.", ...o }),
  rye: (o = {}) => ({ id: "shot_of_rye", name: "Shot of Rye", cost: 0, type: "skill", symbols: ["lips"], text: "Gain 1 energy. Drink.", ...o }),
  file: (o = {}) => ({ id: "case_file", name: "Case File", cost: 1, type: "skill", symbols: ["lens", "book"], text: "Draw 2 cards.", ...o }),
  skin: (o = {}) => ({ id: "get_under_his_skin", name: "Get Under His Skin", cost: 1, type: "skill", symbols: ["lips"], text: "Apply 2 Exposed and 1 Shaken.", ...o }),
  cheap: (o = {}) => ({ id: "cheap_shot", name: "Cheap Shot", cost: 1, type: "attack", symbols: ["boot", "wild"], text: "Deal 5 damage. Apply 2 Bleeding.", ...o }),
  friend: (o = {}) => ({ id: "mutual_friend", name: "Mutual Friend", cost: 1, type: "skill", symbols: ["book"], rarity: "uncommon", text: "Apply 1 Exposed, 1 Shaken and 1 Bleeding.", ...o }),
};

const lane = (...tiles) => ({ lanes: [tiles] });

export const MOCKS = [
  // ---- M1: an ordinary case on its first turn. The Shell Game (content-noir act1/street.ts), day 3.
  {
    name: "M1-ordinary-case-turn1",
    title: "The Shell Game, turn 1",
    bg: "bg.case.shell_game_act1.webp",
    run: { day: 3, gold: 112, deck: 11 },
    steps: lane(
      { state: "now", sym: ["lens", "key"], n: 2, onFill: [{ k: "flee", kind: "pickpocket" }] },
      { state: "wait", or: [{ ko: "all", hats: 2 }, { sym: ["lips", "key"], n: 3 }] },
    ),
    augie: { hp: 64, max: 70, incoming: { total: 4, afterBlock: 4 } },
    enemies: [
      { kind: "pickpocket", x: 0.62, hp: 14, max: 14, intent: [{ k: "hit", w: "fist", n: 4 }] },
      { kind: "mugger", x: 0.77, hp: 26, max: 26, intent: [{ k: "self", parts: [["grit", "+1"]] }] },
    ],
    hand: [C.jab(), C.snoop(), C.duck(), C.sweet(), C.rye()],
    energy: [3, 3],
    piles: [6, 0],
    end: { fills: 0, hp: 4 },
    tips: [{ x: 0.19, y: 0.05, title: "1 · Watch his hands", line: "2 of lens or key. When it fills, the Pickpocket walks off.", more: "Then 2 · The muscle: knock them both down, or 3 of lips or key." }],
  },

  // ---- M2: an elite mid-fight. Twelve Dollars and a Watch, turn 3: the Peacoat came down beside two Pickpockets.
  // Staged with ruling 11's default (act1-rulings.md): the Defeat goal is open beside the symbol steps, so the band
  // has two lanes that close the case together. Numbers by rule 65: Two Swings (7 + Grit 2) x 1.5 (you are Exposed by
  // then: 2 now, 1 after your turn) x 0.75 (he is Shaken 1) = 10.125, so 10 a hit; the first Pickpocket's Jostle
  // 4 x 1.5 x 0.75 = 4.5, so 4. Incoming 24; your Block 8 takes the Jostle and 4 of the first swing: 16 gets through.
  // Drunk 3 under the third drinking design (BRIEF 5.3): next turn's draw rolls 20% to miss and 0% dead symbols;
  // this turn's hand was drawn at Drunk 4 (20/20): the Jab came up missing, the Duck with dead symbols.
  {
    name: "M2-elite-mid-fight",
    title: "Twelve Dollars and a Watch, turn 3",
    bg: "bg.district.flats.webp",
    run: { day: 6, gold: 140, deck: 14 },
    bandRows: 2,
    steps: {
      lanes: [
        [{ state: "done", survive: 1, placed: 1 }, { state: "now", sym: ["lens", "key"], n: 3, placed: 1 }, { state: "wait", sym: ["boot", "lips"], n: 3 }],
        [{ state: "now", ko: "peacoat" }],
      ],
    },
    augie: { hp: 47, max: 70, block: 8, statuses: [["exposed", 2], ["grit", 1]], drunk: 3, bill: [["miss", 20], ["dead", 0]], incoming: { total: 24, afterBlock: 16 } },
    enemies: [
      { kind: "pickpocket", x: 0.6, hp: 9, max: 14, statuses: [["shaken", 2], ["bleeding", 2]], intent: [{ k: "hit", w: "fist", n: 4 }] },
      { kind: "pickpocket", x: 0.745, hp: 14, max: 14, intent: [{ k: "self", parts: [["block", 6]] }] },
      { kind: "peacoat", x: 0.9, hp: 41, max: 52, statuses: [["grit", 2], ["shaken", 1]], intent: [{ k: "hit", w: "fist", n: 10, hits: 2 }] },
    ],
    hand: [
      C.jab({ dmg: 7, paired: true, misses: true }),
      { id: "haymaker", name: "Haymaker", cost: 2, type: "attack", symbols: ["boot"], text: "Deal 16 damage.", paired: true, dim: true },
      C.duck({ dead: true }),
      C.skin({ paired: true }),
      { id: "bathtub_gin", name: "Bathtub Gin", cost: 0, type: "skill", symbols: ["wild"], rarity: "uncommon", text: "Gain 3 energy. Drink 2. Exhaust.", paired: true },
    ],
    energy: [1, 3],
    piles: [4, 6],
    end: { fills: 0, hp: 16 },
    tips: [{ x: 0.545, y: 0.035, title: "Two Swings · 2 × 10", line: "Two hits of 10, 20 in all. Each: 7, +2 his Grit, ×1.5 you are Exposed, ×0.75 he is Shaken.", more: "Your Block 8 takes the Pickpocket's 4 and 4 of the first swing." }],
  },

  // ---- M3: a bystander in the picture and someone about to arrive. Down in the Wine Cellar, turn 2: Bridget behind
  // the barrels (BRIEF 1.4's terrified maid), two more rats at the head of the stairs. Rule 65: the first rat is
  // Shaken 1 (Sweet Talk last turn, 2 then 1), so its Bite is 2 x 0.75 = 1.5, so 1; 1 + 2 + 2 = 5, all into Block 5.
  {
    name: "M3-bystander-arrival",
    title: "Down in the Wine Cellar, turn 2",
    bg: "bg.case.wine_cellar.webp",
    run: { day: 4, gold: 120, deck: 12 },
    steps: lane(
      { state: "now", sym: ["lips"], n: 1 },
      { state: "wait", sym: ["lens", "book"], n: 2 },
      { state: "wait", sym: ["key"], n: 2 },
      { state: "wait", sym: ["boot", "lips"], n: 1 },
    ),
    bystanders: [{ bust: "bridget", x: 0.058, y: 0.388, size: 150, cover: [0.057, 0.68, 0.069, 0.176], goal: { sym: ["lips"], n: 1, caption: "Calm her" } }],
    arriving: [{ kind: "sewer_rat", x: 0.5, scale: 0.6, lift: 262 }, { kind: "sewer_rat", x: 0.575, scale: 0.6, lift: 250 }],
    scene: { x: 0.537, y: 0.255, parts: [{ k: "arrive", kind: "sewer_rat", n: 2 }] },
    augie: { hp: 62, max: 70, block: 5, drunk: 1, incoming: { total: 5, afterBlock: 0 } },
    enemies: [
      { kind: "sewer_rat", x: 0.665, hp: 3, max: 5, statuses: [["shaken", 1]], intent: [{ k: "hit", w: "teeth", n: 1 }] },
      { kind: "sewer_rat", x: 0.795, hp: 5, max: 5, intent: [{ k: "hit", w: "teeth", n: 2 }] },
      { kind: "sewer_rat", x: 0.925, hp: 5, max: 5, intent: [{ k: "hit", w: "teeth", n: 2 }] },
    ],
    hand: [C.jab(), C.sweet(), C.snoop(), C.file()],
    energy: [3, 3],
    piles: [5, 3],
    end: { fills: 0, blocked: true },
    tips: [{ x: 0.27, y: 0.215, x1024: 0.25, y1024: 0.4, title: "Bridget", line: "The Ashworths' maid. In the room, not in the fight: nothing targets her and nothing hits her.", more: "Step 1 · Calm her · 1 of lips" }],
  },

  // ---- M4: the same moment as today's B-encounter-1440x900.png (seed 1's cold open, turn 1), for a side by side.
  {
    name: "M4-same-as-today",
    title: "Somebody's Been in Her Room, turn 1",
    sideBySide: true,
    todayWords: 87,
    bg: "bg.case.somebodys_been_in_her_room.webp",
    run: { day: 1, gold: 99, deck: 10 },
    steps: lane(
      { state: "now", sym: ["lips"], n: 1 },
      { state: "wait", sym: ["lens", "book"], n: 2 },
      { state: "wait", or: [{ ko: "all", hats: 1 }, { sym: ["boot", "key"], n: 3 }] },
    ),
    augie: { hp: 70, max: 70, incoming: { total: 5, afterBlock: 5 } },
    enemies: [{ kind: "ragpicker", x: 0.62, hp: 14, max: 14, intent: [{ k: "hit", w: "blunt", n: 5 }] }],
    arriving: [{ kind: "ragpicker", x: 0.8, scale: 0.9, lift: 14 }],
    scene: { x: 0.8, y: 0.385, parts: [{ k: "arrive", kind: "ragpicker", n: 1 }] },
    hand: [C.jab(), C.rye(), C.file(), C.duck(), C.jab()],
    energy: [3, 3],
    piles: [5, 0],
    end: { fills: 0, hp: 5 },
  },

  // ---- The other four of today's photographed moments (the "redraw-" mocks), redrawn in the same state (for the word count).
  {
    name: "redraw-big-sal",
    title: "Big Sal's Back Office, turn 2",
    bg: "bg.case.big_sals_back_office.webp",
    run: { day: 3, gold: 99, deck: 5 },
    steps: lane({ state: "now", sym: ["lips", "key"], n: 3 }, { state: "wait", ko: "big_sal" }, { state: "wait", sym: ["lens", "book"], n: 3 }),
    augie: { hp: 61, max: 70, statuses: [["exposed", 2]], incoming: { total: 8, afterBlock: 8 } },
    enemies: [
      { kind: "big_sal", x: 0.62, hp: 56, max: 56, intent: [{ k: "arrive", kind: "goon", n: 1, upTo: 2, onBoard: 2, inert: true }] },
      { kind: "goon", x: 0.77, hp: 4, max: 14, statuses: [["exposed", 2], ["shaken", 1], ["bleeding", 2]], intent: [{ k: "hit", w: "fist", n: 5 }] },
      { kind: "goon", x: 0.92, hp: 14, max: 14, intent: [{ k: "hit", w: "fist", n: 3, riders: [["exposed", 2]] }] },
    ],
    hand: [C.skin(), C.jab(), C.duck({ paired: true }), C.cheap({ paired: true }), C.friend({ paired: true })],
    energy: [3, 3],
    piles: [0, 0],
    end: { fills: 0, hp: 8, statuses: [["exposed", 2]] },
  },
  {
    name: "redraw-boss",
    title: "The Ledger Cage, turn 1",
    bg: "bg.case.the_ledger_cage.webp",
    run: { day: 12, gold: 99, deck: 10 },
    steps: lane(
      { state: "now", sym: ["boot", "key"], n: 3 },
      { state: "wait", sym: ["lips", "book"], n: 3, onFill: [{ k: "flee", kind: "debtor", all: true }, { k: "rewrite", kind: "ragman" }] },
      { state: "wait", ko: "ragman" },
      { state: "wait", sym: ["lens", "book"], n: 3 },
      { state: "wait", sym: ["boot", "key"], n: 3 },
    ),
    augie: { hp: 30, max: 70, statuses: [["grit", 1]], incoming: { total: 3, afterBlock: 3, more: true } },
    enemies: [
      { kind: "debtor", x: 0.62, hp: 8, max: 8, intent: [{ k: "hit", w: "fist", n: 3 }] },
      { kind: "ragman", x: 0.77, hp: 110, max: 110, intent: [{ k: "arrive", kind: "debtor", n: 1 }] },
    ],
    hand: [
      { id: "knuckle_up", name: "Knuckle Up", plus: true, cost: 1, type: "skill", symbols: ["boot"], rarity: "uncommon", text: "Gain 3 Grit. Exhaust.", paired: true },
      { id: "double_cross", name: "Double Cross", plus: true, cost: 1, type: "attack", symbols: ["boot", "key"], rarity: "uncommon", text: "Deal 10 damage. Paired: deal 10 damage again.", paired: true },
      { id: "double_cross", name: "Double Cross", plus: true, cost: 1, type: "attack", symbols: ["boot", "key"], rarity: "uncommon", text: "Deal 10 damage. Paired: deal 10 damage again.", paired: true },
      { id: "index_cards", name: "Index Cards", cost: 1, type: "skill", symbols: ["boot", "lips", "book"], text: "Gain 6 Block. Spent: gain 2 Block.", paired: true },
      { id: "cross_reference", name: "Cross-Reference", cost: 1, type: "skill", symbols: ["lens", "key", "book"], text: "Draw 2 cards.", paired: true },
    ],
    energy: [3, 3],
    piles: [5, 0],
    end: { fills: 0, hp: 3, more: true },
  },
  {
    name: "redraw-rain",
    title: "A Truck Off Pier Nine, turn 1",
    bg: "bg.case.a_truck_off_pier_nine_act1.webp",
    rain: true,
    run: { day: 1, gold: 99, deck: 5 },
    steps: lane({ state: "now", sym: ["boot", "key"], n: 2 }, { state: "wait", sym: ["lens", "lips"], n: 2 }, { state: "wait", sym: ["boot", "book"], n: 2 }),
    optional: { sym: ["book"], n: 1, reward: "coin", amount: 10 },
    augie: { hp: 70, max: 70, incoming: { total: 4, afterBlock: 4 } },
    enemies: [],
    scene: { x: 0.46, y: 0.47, parts: [{ k: "harm", el: "water", n: 4 }] },
    hand: [C.jab(), C.duck(), C.snoop(), C.jab(), C.file()],
    energy: [3, 3],
    piles: [0, 0],
    end: { fills: 0, hp: 4 },
  },
  {
    name: "redraw-crowded",
    title: "Down in the Wine Cellar, turn 3",
    bg: "bg.case.wine_cellar.webp",
    run: { day: 1, gold: 99, deck: 10 },
    steps: lane({ state: "now", sym: ["lips"], n: 1 }, { state: "wait", sym: ["lens", "book"], n: 2 }, { state: "wait", sym: ["key"], n: 2 }, { state: "wait", sym: ["boot", "lips"], n: 1 }),
    bystanders: [{ bust: "bridget", x: 0.058, y: 0.388, size: 150, cover: [0.057, 0.68, 0.069, 0.176], goal: { sym: ["lips"], n: 1, caption: "Calm her" } }],
    augie: { hp: 56, max: 70, incoming: { total: 12, afterBlock: 12 } },
    enemies: [0.44, 0.538, 0.636, 0.734, 0.832, 0.93].map((x) => ({ kind: "sewer_rat", x, hp: 5, max: 5, intent: [{ k: "hit", w: "teeth", n: 2 }] })),
    hand: [C.jab(), C.sweet(), C.snoop(), C.rye(), C.duck()],
    energy: [3, 3],
    piles: [5, 0],
    end: { fills: 0, hp: 12 },
  },
];
