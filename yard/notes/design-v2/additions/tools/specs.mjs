// The additions' mock screens: the four drawings ui-v2 lacked (ruling 6; audit 2.1), each in a state shaped like the
// observation, with numbers from the reference states (packages/client/src/shared/hooks/reference.ts) or the content.

const C = {
  jab: { name: "Jab", cost: 1, type: "attack", text: "Deal 6 damage.", symbols: ["boot"], art: "jab" },
  rye: { name: "Shot of Rye", cost: 0, type: "skill", text: "Gain 1 energy. Drink.", symbols: ["lips"], art: "shot_of_rye" },
  casefile: { name: "Case File", cost: 1, type: "skill", text: "Draw 2 cards.", symbols: ["lens", "book"], art: "case_file" },
  duck: { name: "Duck", cost: 1, type: "skill", text: "Gain 5 Block.", symbols: ["key"], art: "duck" },
  sweet: { name: "Sweet Talk", cost: 1, type: "skill", text: "Apply 2 Shaken.", symbols: ["lips"], art: "sweet_talk" },
  snoop: { name: "Snoop", cost: 1, type: "skill", text: "Scry 3. Draw 1 card.", symbols: ["lens"], art: "snoop" },
  haymaker: { name: "Haymaker", cost: 2, type: "attack", text: "Deal 16 damage.", symbols: ["boot"], art: "haymaker" },
  cheap: { name: "Cheap Shot", cost: 1, type: "attack", text: "Deal 5 damage. Apply 2 Bleeding.", symbols: ["boot", "wild"], art: "cheap_shot" },
  gumshoe: { name: "Gumshoe", cost: 1, type: "skill", text: "Draw 1 card.", symbols: ["lens", "key"], art: "gumshoe" },
  knuckle: { name: "Knuckle Up", cost: 1, type: "skill", text: "Gain 2 Grit.", symbols: ["boot"], art: "knuckle_up" },
  dcross: { name: "Double Cross", cost: 1, type: "attack", text: "Deal 8 damage. Paired: deal 8 damage again.", symbols: ["boot", "key"], art: "double_cross" },
  index: { name: "Index Cards", cost: 1, type: "skill", text: "Gain 5 Block. Spent: gain 2 Block.", symbols: ["boot", "lips", "book"], art: "index_cards" },
};
const card = (id, extra = {}) => ({ ...C[id], ...extra });
const hit = (how, perHit, extra = {}) => ({ k: "hit", how, hits: 1, perHit, ...extra });

const ROOM = "bg.case.somebodys_been_in_her_room";
const roomBeats = (b1, b2) => [
  { state: b1, steps: [
    { key: "who_sent_you", name: "WHO SENT YOU", accepts: ["lips", "boot"], count: 1, placed: 0 },
    { key: "the_loose_floorboard", name: "THE LOOSE FLOORBOARD", accepts: ["lens", "book"], count: 2, placed: 0 },
  ] },
  { state: b2.state, steps: [{ key: "down_the_stairs", name: "DOWN THE STAIRS", accepts: ["boot", "key"], count: 3, placed: b2.placed || 0 }] },
];

export const SCREENS = [
  // 1. The aim preview: the blow kills the last one standing, and the next wave comes in at once (rule 180).
  {
    id: "a1-aim-next",
    run: { day: 1, gold: 99, deck: 10 },
    stage: { place: { plate: ROOM, mirror: false, raining: false }, waiting: [] },
    augie: { at: 0.40, pose: "lips", hp: 70, max: 70, block: 0, statuses: [] },
    enemies: [{ kind: "ragpicker", hp: 6, max: 14, intent: [hit("hook", 5)] }],
    scene: [{ at: [0.86, 0.30], parts: [{ k: "arrive", heads: ["ragpicker"], count: 1 }] }],
    beats: roomBeats("open", { state: "locked" }),
    incoming: { total: 5, after: 5 },
    aim: { card: 3, target: 0, damage: 6, then: "next", comes: [{ kind: "ragpicker", count: 1 }] },
    tip: { on: "aimtag", g: "arrive", title: "KILLS HIM · 1 RAGPICKER COMES IN", line: "The room is clear, so the next wave comes in at once.", side: "right" },
    table: { energy: [2, 3], draw: 5, discard: 1, spendLimit: 2, hand: [card("rye"), card("casefile"), card("duck"), card("jab")] },
  },
  // The same blow when beating him passes the case: the last wave is in and he is the last one standing (rule 181).
  {
    id: "a2-aim-passed",
    run: { day: 1, gold: 99, deck: 10 },
    stage: { place: { plate: ROOM, mirror: false, raining: false } },
    augie: { at: 0.12, pose: "force", hp: 52, max: 70, block: 0, statuses: [] },
    enemies: [{ kind: "mugger", hp: 6, max: 26, statuses: [{ k: "grit", n: 2 }], intent: [hit("club", 5)] }],
    scene: [],
    beats: roomBeats("done", { state: "open", placed: 2 }),
    fightThrough: { open: true, standing: 1 },
    incoming: { total: 5, after: 5 },
    aim: { card: 0, target: 0, damage: 6, then: "passed", comes: [] },
    tip: { on: "aimtag", g: "folder", title: "KILLS HIM · THE CASE IS PASSED", line: "Beating everyone here closes the case. Nothing extra for it.", side: "right" },
    table: { energy: [3, 3], draw: 3, discard: 4, spendLimit: 2, hand: [card("jab"), card("duck"), card("snoop"), card("sweet"), card("casefile")] },
  },
  // An elite's last wave comes again each time the room is cleared (rule 182): the loop on the door.
  {
    id: "a3-aim-again",
    run: { day: 10, gold: 140, deck: 14 },
    stage: { place: { plate: "bg.case.twelve_dollars_and_a_watch", mirror: false, raining: false } },
    augie: { at: 0.26, pose: "lips", hp: 38, max: 70, block: 0, statuses: [{ k: "grit", n: 2 }] },
    enemies: [{ kind: "goon", hp: 5, max: 14, statuses: [{ k: "bleeding", n: 1 }], intent: [hit("fist", 2, { applies: [{ status: "exposed", stacks: 2 }] })] }],
    scene: [],
    beats: [
      { state: "done", steps: [{ key: "through_the_payday_crowd", accepts: ["lens", "key"], count: 3 }] },
      { state: "open", steps: [
        { key: "defeat_the_peacoat", name: "DEFEAT THE PEACOAT", defeat: "peacoat", done: true },
        { key: "who_paid_him", name: "WHO PAID HIM", accepts: ["boot", "lips"], count: 3, placed: 2 },
      ] },
    ],
    fightThrough: null,
    incoming: { total: 2, after: 2 },
    aim: { card: 1, target: 0, damage: 8, then: "again", comes: [{ kind: "goon", count: 2 }] },
    tip: { on: "aimtag", g: "again", title: "KILLS HIM · 2 GOONS COME IN AGAIN", line: "His shipmates come back each time the room is cleared.", side: "right" },
    table: { energy: [3, 3], draw: 2, discard: 7, spendLimit: 2, hand: [card("duck"), card("jab"), card("sweet"), card("snoop")] },
  },
  // 2. The two-way step (rule 37, narrowed): the Ragman's Cart's "The good coat", Defeat the Ragpicker or 3 of lips or book.
  {
    id: "b-two-way",
    run: { day: 6, gold: 118, deck: 12 },
    stage: { place: { plate: "bg.case.the_ragmans_cart_act1", mirror: false, raining: false } },
    augie: { at: 0.26, pose: "lips", hp: 58, max: 70, block: 0, statuses: [] },
    enemies: [
      { kind: "ragpicker", hp: 9, max: 14, intent: [hit("hook", 5)] },
      { kind: "yard_bull", hp: 30, max: 30, intent: [{ k: "block", n: 8 }] },
    ],
    scene: [],
    beats: [
      { state: "done", steps: [{ key: "which_cart", accepts: ["lens", "book"], count: 2 }] },
      { state: "open", steps: [{ key: "the_good_coat", name: "THE GOOD COAT", ways: [{ defeat: "ragpicker" }, { accepts: ["lips", "book"], count: 3, placed: 1 }] }] },
    ],
    fightThrough: null,
    incoming: { total: 5, after: 5 },
    tip: { on: "two-way", g: "or", title: "THE GOOD COAT · EITHER WAY", line: "Defeat the Ragpicker, or 3 of lips or book: whichever comes first.", below: true },
    table: { energy: [3, 3], draw: 4, discard: 3, spendLimit: 2, hand: [card("jab"), card("sweet"), card("casefile"), card("duck"), card("haymaker")] },
  },
  // 3. The rival's meter (rule 60): Sorkin's runner reaching the Ragman, 3 boxes, his Advance shown as a ghost box.
  {
    id: "c-rival-meter",
    run: { day: 7, gold: 124, deck: 12 },
    stage: { place: { plate: "bg.case.sorkin_writes_everything_down", mirror: false, raining: false } },
    augie: { at: 0.30, pose: "book", hp: 61, max: 70, block: 0, statuses: [] },
    enemies: [
      { kind: "ragpicker", hp: 14, max: 14, intent: [hit("hook", 5)] },
      { kind: "pickpocket", hp: 14, max: 14, intent: [{ k: "advance", n: 1 }] },
    ],
    scene: [],
    beats: [
      { state: "done", steps: [{ key: "past_the_denial", accepts: ["lips", "book"], count: 1 }] },
      { state: "open", steps: [{ key: "twenty_eight_years_of_tickets", name: "28 YEARS OF TICKETS", accepts: ["book"], count: 2, placed: 0 }] },
      { state: "locked", steps: [{ key: "the_silver_buyer", accepts: ["lens", "book"], count: 2 }] },
    ],
    // The result as the observation can give it once screen-core-asks.md 1 lands: its parts (a story flag: the clue glyph).
    meter: { rival: "pickpocket", filled: 1, size: 3, ghost: 1, result: "clue" },
    fightThrough: null,
    incoming: { total: 5, after: 5 },
    tip: { on: "meter", g: "meter", title: "THE RUNNER REACHES THE RAGMAN · 1 OF 3", line: "Full: the Ragman is warned. Beat the runner and it stops.", below: true },
    table: { energy: [3, 3], draw: 5, discard: 2, spendLimit: 2, hand: [card("jab"), card("casefile"), card("duck"), card("snoop"), card("rye")] },
  },
  // 4. A cast enemy's face (rule 146): the Ledger Cage's Debtors wear faces this run met, a disc at the plate's left.
  {
    id: "d-cast-faces",
    run: { day: 12, gold: 99, deck: 18 },
    stage: { place: { plate: "bg.case.the_ledger_cage", mirror: false, raining: false } },
    augie: { at: 0.22, pose: "lips", hp: 58, max: 70, block: 0, statuses: [] },
    enemies: [
      { kind: "mugger", cast: "june", hp: 8, max: 8, intent: [hit("fist", 3)] },
      { kind: "mugger", cast: "leon", hp: 8, max: 8, intent: [hit("fist", 3)] },
      { kind: "ragman", hp: 140, max: 140, intent: [{ k: "arrive", heads: ["mugger"], count: 0, none: true }] },
    ],
    scene: [],
    beats: [
      { state: "open", steps: [{ key: "read_the_debts", name: "READ THE DEBTS", accepts: ["lips", "book"], count: 3, placed: 1, onFill: [{ g: "flee", head: "mugger" }, { g: "swap", head: "ragman" }] }] },
      { state: "locked", steps: [{ key: "the_wire_cage", accepts: ["key", "boot"], count: 3 }] },
      { state: "locked", steps: [{ key: "defeat_the_ragman", defeat: "ragman" }, { key: "dots_page", accepts: ["lens", "book"], count: 3 }] },
      { state: "locked", steps: [{ key: "out_the_rag_chute", accepts: ["boot", "key"], count: 3 }] },
    ],
    fightThrough: null,
    incoming: { total: 6, after: 6 },
    tip: { on: "cast:0", title: "JUNE LACEY · DEBTOR 1", line: "8 of 8. Click for its pattern.", below: true },
    table: { energy: [3, 3], draw: 13, discard: 0, spendLimit: 2, hand: [card("knuckle"), card("dcross"), card("dcross"), card("index"), card("sweet")] },
  },
];
