// The mock screens, each a game state shaped like encounter-v2.md section 5's observation.
// Numbers follow rules 47, 65 and 154 and the Act 1 content; each is checked in ui-v2.md section 6.

const C = {
  jab: { name: "Jab", cost: 1, type: "attack", text: "Deal 6 damage.", symbols: ["boot"], art: "jab" },
  rye: { name: "Shot of Rye", cost: 0, type: "skill", text: "Gain 1 energy. Drink.", symbols: ["lips"], art: "shot_of_rye" },
  casefile: { name: "Case File", cost: 1, type: "skill", text: "Draw 2 cards.", symbols: ["lens", "book"], art: "case_file" },
  duck: { name: "Duck", cost: 1, type: "skill", text: "Gain 5 Block.", symbols: ["key"], art: "duck" },
  sweet: { name: "Sweet Talk", cost: 1, type: "skill", text: "Apply 2 Shaken.", symbols: ["lips"], art: "sweet_talk" },
  snoop: { name: "Snoop", cost: 1, type: "skill", text: "Scry 3. Draw 1 card.", symbols: ["lens"], art: "snoop" },
  guhs: { name: "Get Under His Skin", cost: 1, type: "skill", text: "Apply 2 Exposed and 1 Shaken.", symbols: ["lips"], art: "get_under_his_skin" },
  cheap: { name: "Cheap Shot", cost: 1, type: "attack", text: "Deal 5 damage. Apply 2 Bleeding.", symbols: ["boot", "wild"], art: "cheap_shot", paired: true },
  mutual: { name: "Mutual Friend", cost: 1, type: "skill", text: "Apply 1 Exposed, 1 Shaken and 1 Bleeding.", symbols: ["book"], art: "mutual_friend", paired: true },
  knuckle: { name: "Knuckle Up+", cost: 1, type: "skill", text: "Gain 3 Grit. Exhaust.", symbols: ["boot"], art: "knuckle_up", paired: true },
  dcross: { name: "Double Cross+", cost: 1, type: "attack", text: "Deal 10 damage. Paired: deal 10 damage again.", symbols: ["boot", "key"], art: "double_cross", paired: true },
  index: { name: "Index Cards", cost: 1, type: "skill", text: "Gain 6 Block. Spent: gain 2 Block.", symbols: ["boot", "lips", "book"], art: "index_cards", paired: true },
  xref: { name: "Cross-Reference", cost: 1, type: "skill", text: "Draw 2 cards.", symbols: ["lens", "key", "book"], art: "cross_reference", paired: true },
  haymaker: { name: "Haymaker", cost: 2, type: "attack", text: "Deal 16 damage.", symbols: ["boot"], art: "haymaker" },
  roughup: { name: "Rough Up", cost: 2, type: "attack", text: "Deal 9 damage. Apply 1 Exposed.", symbols: ["boot"], art: "rough_up" },
};
const card = (id, extra = {}) => ({ ...C[id], ...extra });

const ROOM = "bg.case.somebodys_been_in_her_room";
const CELLAR = "bg.case.wine_cellar";
const OFFICE = "bg.case.big_sals_back_office";
const bed = [[0.165, 0.648], [0.42, 0.642], [0.725, 0.615], [0.725, 0.9], [0.165, 0.9]];
const barrels = [[0, 0.5], [0.07, 0.475], [0.15, 0.49], [0.215, 0.53], [0.215, 0.9], [0, 0.9]];
const desk = [[0.255, 0.593], [0.725, 0.593], [0.725, 0.9], [0.255, 0.9]];
const roomWindow = [[0.842, 0.13], [0.955, 0.13], [0.955, 0.375], [0.842, 0.375]];
const landlady = { who: "landlady", name: "The landlady", img: "bust.ida", x: 0.262, y: 0.478, h: 0.2 };
const bridget = { who: "bridget", name: "Bridget", img: "bust.bridget", x: 0.085, y: 0.345, h: 0.2 };

const hit = (how, perHit, extra = {}) => ({ k: "hit", how, hits: 1, perHit, ...extra });
const rat = (hp = 5) => ({ kind: "sewer_rat", hp, max: 5, intent: [hit("bite", 2)] });

// Somebody's Been in Her Room: beat 1 (two steps together), beat 2 (the stairs)
const roomBeats = (b1, b2) => [
  { state: b1, steps: [
    { key: "who_sent_you", name: "WHO SENT YOU", accepts: ["lips", "boot"], count: 1, placed: 0 },
    { key: "the_loose_floorboard", name: "THE LOOSE FLOORBOARD", accepts: ["lens", "book"], count: 2, placed: 0 },
  ] },
  { state: b2.state, steps: [{ key: "down_the_stairs", name: "DOWN THE STAIRS", accepts: ["boot", "key"], count: 3, placed: b2.placed || 0 }] },
];
const cellarBeats = (calmState = "open") => [
  { state: calmState, steps: [{ key: "calm_her", name: "CALM HER", accepts: ["lips"], count: 1, placed: 0 }] },
  { state: "locked", steps: [{ key: "find_the_bottle", name: "FIND THE BOTTLE", accepts: ["lens", "book"], count: 3 }] },
  { state: "locked", steps: [{ key: "the_locked_door", name: "THE LOCKED DOOR", accepts: ["key"], count: 2 }] },
  { state: "locked", steps: [{ key: "get_her_out", name: "GET HER OUT", accepts: ["boot", "lips"], count: 1 }] },
];

export const SCREENS = [
  {
    id: "1-same-moment", caption: "same",
    run: { day: 1, gold: 99, deck: 10 },
    stage: { place: { plate: ROOM, mirror: false, raining: false }, people: [landlady], occluders: [bed],
      waiting: [{ enemy: "ragpicker", x: 0.885, lift: 0.27, scale: 0.72, dark: true, clip: roomWindow }] },
    augie: { at: 0.40, pose: "lips", hp: 70, max: 70, block: 0, statuses: [] },
    enemies: [{ kind: "ragpicker", hp: 14, max: 14, intent: [hit("hook", 5)] }],
    scene: [{ at: [0.785, 0.30], parts: [{ k: "arrive", heads: ["ragpicker"], count: 1 }] }],
    beats: roomBeats("open", { state: "locked" }),
    fightThrough: { open: false, standing: 1 },
    incoming: { total: 5, after: 5 },
    table: { energy: [3, 3], draw: 5, discard: 0, spendLimit: 2, hand: [card("jab"), card("rye"), card("casefile"), card("duck"), card("jab")] },
  },
  {
    id: "2-cellar-turn-1", caption: "cellar",
    run: { day: 3, gold: 112, deck: 11 },
    stage: { place: { plate: CELLAR, mirror: false, raining: false }, people: [bridget], occluders: [barrels] },
    line: { who: "bridget", says: "It locks behind you, mister.", at: [0.04, 0.335] },
    augie: { at: 0.19, pose: "lips", face: "left", hp: 70, max: 70, block: 0, statuses: [] },
    enemies: [rat(), rat(), rat()],
    scene: [{ at: [0.915, 0.47], parts: [{ k: "arrive", heads: ["sewer_rat"], count: 1 }] }],
    beats: cellarBeats(),
    fightThrough: { open: false, standing: 3 },
    incoming: { total: 6, after: 6 },
    table: { energy: [3, 3], draw: 6, discard: 0, spendLimit: 2, hand: [card("jab"), card("roughup"), card("rye"), card("snoop"), card("casefile")] },
  },
  {
    id: "3a-they-are-coming", caption: "tell",
    run: { day: 1, gold: 99, deck: 10 },
    stage: { place: { plate: ROOM, mirror: false, raining: false },
      waiting: [
        { enemy: "ragpicker", x: 0.872, lift: 0.27, scale: 0.72, dark: true, clip: roomWindow },
        { enemy: "mugger", x: 0.94, lift: 0.30, scale: 0.72, dark: true, clip: roomWindow },
      ] },
    augie: { at: 0.13, pose: "boot", hp: 63, max: 70, block: 0, statuses: [] },
    enemies: [
      { kind: "ragpicker", hp: 2, max: 14, intent: [{ k: "junk", n: 1 }] },
      { kind: "ragpicker", hp: 14, max: 14, intent: [hit("hook", 5)] },
    ],
    scene: [{ at: [0.77, 0.30], parts: [{ k: "arrive", heads: ["ragpicker", "mugger"], count: 2 }] }],
    beats: roomBeats("done", { state: "open", placed: 1 }),
    fightThrough: { open: false, standing: 2 },
    incoming: { total: 5, after: 5 },
    table: { energy: [3, 3], draw: 2, discard: 6, spendLimit: 2, hand: [card("duck"), card("jab"), card("snoop"), card("sweet"), card("casefile")] },
  },
  {
    id: "3b-they-are-in", caption: "in",
    run: { day: 1, gold: 99, deck: 10 },
    stage: { place: { plate: ROOM, mirror: false, raining: false } },
    augie: { at: 0.13, pose: "boot", hp: 58, max: 70, block: 0, statuses: [] },
    enemies: [
      { kind: "ragpicker", hp: 14, max: 14, intent: [{ k: "junk", n: 1 }] },
      { kind: "ragpicker", hp: 14, max: 14, intent: [hit("hook", 5)] },
      { kind: "mugger", hp: 16, max: 16, intent: [{ k: "grit", n: 1 }] },
    ],
    scene: [],
    beats: roomBeats("done", { state: "open", placed: 2 }),
    fightThrough: { open: true, standing: 3 },
    incoming: { total: 5, after: 5 },
    table: { energy: [3, 3], draw: 7, discard: 1, spendLimit: 2, hand: [card("jab"), card("rye"), card("casefile"), card("duck"), card("jab")] },
  },
  {
    id: "4-elite-mid-fight", caption: "elite",
    run: { day: 10, gold: 140, deck: 14 },
    stage: { place: { plate: "bg.district.flats", mirror: false, raining: false } },
    augie: { at: 0.26, pose: "lips", hp: 47, max: 70, block: 8, statuses: [{ k: "grit", n: 1 }, { k: "drunk", n: 3, miss: 20, dead: 0 }] },
    enemies: [
      { kind: "pickpocket", hp: 5, max: 14, statuses: [{ k: "bleeding", n: 2 }], intent: [hit("fist", 4)] },
      { kind: "goon", hp: 9, max: 14, statuses: [{ k: "exposed", n: 2 }], intent: [hit("fist", 2, { applies: [{ status: "exposed", stacks: 2 }] })] },
      { kind: "peacoat", hp: 29, max: 42, statuses: [{ k: "grit", n: 2 }, { k: "shaken", n: 1 }], intent: [hit("fist", 10, { hits: 2, bythen: "exposed" })] },
    ],
    scene: [],
    beats: [
      { state: "done", steps: [{ key: "through_the_payday_crowd", name: "THROUGH THE PAYDAY CROWD", accepts: ["lens", "key"], count: 3 }] },
      { state: "open", steps: [
        { key: "defeat_the_peacoat", name: "DEFEAT THE PEACOAT", defeat: "peacoat" },
        { key: "who_paid_him", name: "WHO PAID HIM", accepts: ["boot", "lips"], count: 3, placed: 1 },
      ] },
    ],
    fightThrough: null,
    incoming: { total: 26, after: 18 },
    table: { energy: [1, 3], draw: 4, discard: 6, spendLimit: 2, hand: [card("jab"), card("haymaker"), card("duck"), card("guhs"), card("snoop")] },
  },
];

const elite = SCREENS[4];
SCREENS.push(
  { ...elite, id: "5a-tooltip-intent", caption: "tip-intent",
    tip: { on: "intent:2", g: "fist", title: "TWO SWINGS · 2×10", line: "Two hits of 10, 20 in all, each before your Block.", why: "7, his Grit +2, ×1.5 as the Goon's Grab leaves you Exposed first, ×0.75 as he is Shaken.", side: "left", top: true } },
  { ...elite, id: "5b-tooltip-status", caption: "tip-status",
    tip: { on: "status:1:exposed", g: "exposed", title: "EXPOSED 2", line: "Takes 50% more from attacks. Drops by 1 at the end of its turn.", below: true } },
  {
    id: "6-five-drinks", caption: "drinks",
    run: { day: 4, gold: 120, deck: 13 },
    stage: { place: { plate: OFFICE, mirror: false, raining: false }, occluders: [desk],
      waiting: [{ enemy: "big_sal", x: 0.50, lift: 0.085, scale: 0.85 }] },
    augie: { at: 0.24, pose: "lips", hp: 51, max: 70, block: 0, statuses: [{ k: "drunk", n: 5, miss: 40, dead: 20 }] },
    enemies: [
      { kind: "goon", hp: 14, max: 14, intent: [hit("fist", 5)] },
      { kind: "goon", hp: 14, max: 14, intent: [hit("fist", 2, { applies: [{ status: "exposed", stacks: 2 }] })] },
    ],
    xs: null,
    scene: [],
    beats: [
      { state: "open", steps: [{ key: "talk_terms", name: "TALK TERMS", accepts: ["lips", "key"], count: 2, placed: 0, onFill: [{ g: "arrive", head: "big_sal" }] }] },
      { state: "locked", steps: [
        { key: "defeat_big_sal", name: "DEFEAT BIG SAL", defeat: "big_sal" },
        { key: "the_ledger", name: "THE LEDGER", accepts: ["lens", "book"], count: 4 },
      ] },
    ],
    fightThrough: null,
    incoming: { total: 7, after: 7 },
    tip: { on: "status:augie:drunk", g: "drunk", title: "DRUNK 5", line: "As your next turn starts, each Attack you draw misses on 40% and each card loses its symbols on 20%. Then one drink wears off.", why: "At 10 he refuses another drink.", dy: 34 },
    table: { energy: [3, 3], draw: 6, discard: 2, spendLimit: 2, hand: [card("jab", { miss: true }), card("duck", { dead: true }), card("sweet"), card("casefile"), card("rye")] },
  },
  {
    id: "7a-padlock-beat-1", caption: "beat1",
    run: { day: 5, gold: 131, deck: 13 },
    stage: { place: { plate: "bg.district.narrows", mirror: true, raining: false } },
    augie: { at: 0.40, pose: "key", hp: 60, max: 70, block: 0, statuses: [] },
    enemies: [rat(), rat()],
    scene: [{ at: [0.965, 0.70], parts: [{ k: "arrive", heads: ["sewer_rat"], count: 1 }] }],
    beats: [
      { state: "open", steps: [{ key: "the_new_padlock", name: "THE NEW PADLOCK", accepts: ["key"], count: 2, placed: 0, ghost: 1 }] },
      { state: "locked", steps: [{ key: "the_crates", name: "THE CRATES", accepts: ["lens", "book"], count: 2 }] },
      { state: "locked", steps: [{ key: "the_bill_of_lading", name: "THE BILL OF LADING", accepts: ["book", "lips"], count: 2 }] },
    ],
    fightThrough: { open: false, standing: 2 },
    incoming: { total: 4, after: 4 },
    table: { energy: [3, 3], draw: 5, discard: 0, spendLimit: 2, staged: [{ art: "duck", symbols: ["key"] }], hand: [card("jab"), card("snoop"), card("casefile"), card("sweet")] },
  },
  {
    id: "7b-warehouse-beat-2", caption: "beat2",
    run: { day: 5, gold: 131, deck: 13 },
    stage: { place: { plate: "bg.case.the_gray_homburg", mirror: false, raining: false } },
    augie: { at: 0.34, pose: "lens", hp: 56, max: 70, block: 0, statuses: [] },
    enemies: [rat(3), rat(), rat()],
    scene: [{ at: [0.965, 0.70], parts: [{ k: "arrive", heads: ["sewer_rat"], count: 1 }] }],
    beats: [
      { state: "done", steps: [{ key: "the_new_padlock", name: "THE NEW PADLOCK", accepts: ["key"], count: 2 }] },
      { state: "open", steps: [{ key: "the_crates", name: "THE CRATES", accepts: ["lens", "book"], count: 2, placed: 0, ghost: 2 }] },
      { state: "locked", steps: [{ key: "the_bill_of_lading", name: "THE BILL OF LADING", accepts: ["book", "lips"], count: 2 }] },
    ],
    fightThrough: { open: false, standing: 3 },
    incoming: { total: 6, after: 6 },
    table: { energy: [3, 3], draw: 3, discard: 5, spendLimit: 2, staged: [{ art: "case_file", symbols: ["lens", "book"] }], hand: [card("jab"), card("duck"), card("snoop"), card("rye")] },
  },
  // today's other four photographed moments, drawn the same way for the word count
  {
    id: "r-big-sal", caption: "count",
    run: { day: 4, gold: 99, deck: 5 },
    stage: { place: { plate: OFFICE, mirror: true, raining: false } },
    augie: { at: 0.30, pose: "book", hp: 61, max: 70, block: 0, statuses: [{ k: "exposed", n: 2 }] },
    enemies: [
      { kind: "big_sal", hp: 56, max: 56, intent: [{ k: "arrive", heads: ["goon"], count: 0, none: true }] },
      { kind: "goon", hp: 4, max: 14, statuses: [{ k: "exposed", n: 2 }, { k: "shaken", n: 1 }, { k: "bleeding", n: 2 }], intent: [hit("fist", 5)] },
      { kind: "goon", hp: 14, max: 14, intent: [hit("fist", 3, { applies: [{ status: "exposed", stacks: 2 }] })] },
    ],
    scene: [],
    beats: [
      { state: "done", steps: [{ key: "talk_terms", accepts: ["lips", "key"], count: 2 }] },
      { state: "open", steps: [
        { key: "defeat_big_sal", name: "DEFEAT BIG SAL", defeat: "big_sal" },
        { key: "the_ledger", name: "THE LEDGER", accepts: ["lens", "book"], count: 4 },
      ] },
    ],
    fightThrough: null,
    incoming: { total: 8, after: 8 },
    table: { energy: [3, 3], draw: 0, discard: 0, spendLimit: 2, hand: [card("guhs"), card("jab"), card("duck", { paired: true }), card("cheap"), card("mutual")] },
  },
  {
    id: "r-boss", caption: "count",
    run: { day: 12, gold: 99, deck: 10 },
    stage: { place: { plate: "bg.case.the_ledger_cage", mirror: false, raining: false } },
    augie: { at: 0.22, pose: "lips", hp: 30, max: 70, block: 0, statuses: [{ k: "grit", n: 1 }] },
    enemies: [
      { kind: "mugger", hp: 8, max: 8, intent: [hit("fist", 3)] },
      { kind: "ragman", hp: 110, max: 110, intent: [{ k: "arrive", heads: ["mugger"], count: 1 }] },
    ],
    scene: [],
    beats: [
      { state: "open", steps: [{ key: "read_the_debts", name: "READ THE DEBTS", accepts: ["lips", "book"], count: 3, onFill: [{ g: "flee", head: "mugger" }, { g: "swap", head: "ragman" }] }] },
      { state: "locked", steps: [{ key: "the_wire_cage", accepts: ["key", "boot"], count: 3 }] },
      { state: "locked", steps: [{ key: "defeat_the_ragman", defeat: "ragman" }, { key: "dots_page", accepts: ["lens", "book"], count: 3 }] },
      { state: "locked", steps: [{ key: "out_the_rag_chute", accepts: ["boot", "key"], count: 3 }] },
    ],
    fightThrough: null,
    incoming: { total: 3, after: 3 },
    table: { energy: [3, 3], draw: 5, discard: 0, spendLimit: 2, hand: [card("knuckle"), card("dcross"), card("dcross"), card("index"), card("xref")] },
  },
  {
    id: "r-rain", caption: "count",
    run: { day: 1, gold: 99, deck: 5 },
    stage: { place: { plate: "bg.case.a_truck_off_pier_nine_act1", mirror: false, raining: true } },
    augie: { at: 0.30, pose: "boot", hp: 70, max: 70, block: 0, statuses: [] },
    enemies: [],
    scene: [{ at: [0.56, 0.47], parts: [{ k: "room", how: "water", n: 3 }] }],
    beats: [
      { state: "open", steps: [{ key: "the_cab_door", name: "THE CAB DOOR", accepts: ["boot", "key"], count: 2 }] },
      { state: "locked", steps: [{ key: "the_drivers_belt", accepts: ["lens", "lips"], count: 2 }] },
      { state: "locked", steps: [{ key: "up_the_ladder", accepts: ["boot", "book"], count: 2 }] },
    ],
    optional: { accepts: ["book"], count: 1, gold: 10 },
    fightThrough: null,
    incoming: { total: 3, after: 3 },
    table: { energy: [3, 3], draw: 0, discard: 0, spendLimit: 2, hand: [card("jab"), card("duck"), card("snoop"), card("jab"), card("casefile")] },
  },
  {
    id: "r-crowded", caption: "count",
    run: { day: 1, gold: 99, deck: 10 },
    stage: { place: { plate: CELLAR, mirror: false, raining: false }, people: [bridget], occluders: [barrels] },
    augie: { at: 0.19, pose: "lips", face: "left", hp: 56, max: 70, block: 0, statuses: [] },
    enemies: [rat(), rat(), rat(), rat(), rat(), rat()],
    scene: [{ at: [0.94, 0.36], parts: [{ k: "arrive", heads: ["sewer_rat"], count: 0, none: true }] }],
    beats: cellarBeats(),
    fightThrough: { open: false, standing: 6 },
    incoming: { total: 12, after: 12 },
    table: { energy: [3, 3], draw: 5, discard: 0, spendLimit: 2, hand: [card("jab"), card("sweet"), card("snoop"), card("rye"), card("duck")] },
  },
);
