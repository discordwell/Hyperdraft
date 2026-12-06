// The glyph set of the "glyphs" design (yard/notes/design-v2/ui-glyphs.md): every symbol the combat screen draws,
// on a 24 by 24 grid, as SVG markup in currentColor. The mocks draw each one twice, a charcoal copy offset down and
// right under the coloured one (the pulp cover's dark offset). One table feeds the mocks, the sheet and the doc.
//
// meaning: "rule" when the difference from its neighbours changes what happens; "flavour" when it only says who or how.
// tip: the tooltip, a title (1 to 3 words) and one line; {n} is the number on the chip.

const F = (d) => `<path fill="currentColor" fill-rule="evenodd" d="${d}"/>`;
const S = (d, w = 2.6) => `<path fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
const C = (cx, cy, r) => `<circle fill="currentColor" cx="${cx}" cy="${cy}" r="${r}"/>`;

/** n-point star polygon around (12, 12). */
function star(n, ro, ri, rot = -90) {
  const pts = [];
  for (let i = 0; i < 2 * n; i++) {
    const r = i % 2 === 0 ? ro : ri;
    const a = ((rot + (180 / n) * i) * Math.PI) / 180;
    pts.push(`${(12 + r * Math.cos(a)).toFixed(2)} ${(12 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join(" L")} Z`;
}

export const GLYPHS = {
  // ---- What an enemy does to you: the weapon is flavour, the number and its riders are the rule.
  fist: {
    group: "harm", meaning: "flavour",
    svg: F("M5.8 3.8h12.4c1.4 0 2.6 1.2 2.6 2.6v8.4c0 1.4-1.2 2.6-2.6 2.6H5.8c-1.4 0-2.6-1.2-2.6-2.6V6.4c0-1.4 1.2-2.6 2.6-2.6z M7.5 3.6h1.3v6.8H7.5z M11.9 3.6h1.3v6.8h-1.3z M16.3 3.6h1.3v6.8h-1.3z M4.4 11.3h10.6v1.4H4.4z M13.6 12.6h1.4v2.8h-1.4z") + F("M7.4 18.4h9.6v3.8H7.4z"),
    brief: "A fist seen from the front, knuckles up: four fingers, the thumb across them, a wrist. A punch.",
    tip: ["Punch", "{n} damage to you, before your Block."],
  },
  teeth: {
    group: "harm", meaning: "flavour",
    svg: F("M2 3.6h20v4.2h-2.2l-1.8 7.4-1.8-7.4h-8.4l-1.8 7.4-1.8-7.4H2z") + F("M2 20.4h20v-3.6h-6.6l-1.4-4-1.4 4h-1.2l-1.4-4-1.4 4H2z"),
    brief: "An upper jaw with two long fangs and a lower jaw with two short ones closing between them: a bite.",
    tip: ["Bite", "{n} damage to you, before your Block."],
  },
  blade: {
    group: "harm", meaning: "flavour",
    svg: `<g transform="rotate(-32 12 12)">` + F("M1 13l4-3h9v4.6H6c-2.4 0-4-.7-5-1.6z") + F("M14 7.6h2v9.4h-2z") + F("M16 10.2h5.6c1 0 1.6.8 1.6 2v.4c0 1.2-.6 1.8-1.6 1.8H16z") + `</g>`,
    brief: "A straight razor opened point-down-left: a long wedge blade, a crossbar, a short grip up-right.",
    tip: ["Blade", "{n} damage to you, before your Block."],
  },
  blunt: {
    group: "harm", meaning: "flavour",
    svg: F("M2.4 18.4L15.8 5c1-1 2.6-1 3.6 0s1 2.6 0 3.6L6 22c-1 1-2.6 1-3.6 0s-1-2.6 0-3.6z") + F("M15.6 2.6h2.6v2.6h-2.6z") + F("M1 10.4l3.6-1 .5 1.6-3.6 1z M4.6 5.4l1.8-3 1.4.8-1.8 3z"),
    brief: "A nightstick swung down-left with two short whack marks behind it: clubs, bottles, poles and hooks.",
    tip: ["Club", "{n} damage to you, before your Block."],
  },
  bullet: {
    group: "harm", meaning: "flavour",
    svg: F("M2.5 12c0-2.6 2.6-4.4 6-4.4h2.6v8.8H8.5c-3.4 0-6-1.8-6-4.4z") + F("M12.2 7.6h7.4v8.8h-7.4z") + F("M20.6 6.6h1.8v10.8h-1.8z"),
    brief: "A cartridge flying left: round nose, straight case, a rim. Act 2's guns; drawn now so the set is whole.",
    tip: ["Shot", "{n} damage to you, before your Block."],
  },
  fire: {
    group: "harm", meaning: "rule",
    svg: F("M12 1.8c1.6 4.2 6.4 6.4 6.4 12.6 0 4.4-2.8 7.6-6.4 7.6s-6.4-3.2-6.4-7.2c0-3 1.8-5 3.2-6.2 0 2.4 1 3.8 2.4 4.2-.4-3.8.4-7.4.8-11z M12 13.2c1.6 2 2.8 3.2 2.8 4.8 0 1.6-1.2 2.6-2.8 2.6s-2.8-1-2.8-2.6c0-1.4 1.4-2.6 2.8-4.8z"),
    brief: "A flame with a hollow core. Damage from the room, not an attack: no status changes it.",
    tip: ["Fire", "{n} damage to you from the room. Your Block stops it; no status changes it."],
  },
  water: {
    group: "harm", meaning: "rule",
    svg: F("M2 8.6c2.6-2.6 5.2-2.6 7.8 0s5.2 2.6 7.8 0c1.6-1.6 3.2-2 4.4-1.6v3.4c-1.2-.2-2.4.4-3.6 1.6-3.2 3.2-6.6 3.2-9.8 0-1.8-1.8-4.2-1.8-6.6.4z M2 16c2.6-2.6 5.2-2.6 7.8 0s5.2 2.6 7.8 0c1.6-1.6 3.2-2 4.4-1.6v3.4c-1.2-.2-2.4.4-3.6 1.6-3.2 3.2-6.6 3.2-9.8 0-1.8-1.8-4.2-1.8-6.6.4z"),
    brief: "Two rolling wave bands. Cold water: damage from the room, not an attack.",
    tip: ["Cold water", "{n} damage to you from the room. Your Block stops it; no status changes it."],
  },

  // ---- Statuses (rule 78) and the two things that sit with them (Block, Drunk).
  block: {
    group: "status", meaning: "rule",
    svg: F("M12 1.6l8.8 3.2v6.4c0 5.2-3.6 8.8-8.8 11.2-5.2-2.4-8.8-6-8.8-11.2V4.8z"),
    brief: "A heater shield, plain. Block soaks damage first and is gone when its owner's turn starts.",
    tip: ["Block {n}", "Stops the next {n} damage. Gone when its owner's turn starts."],
  },
  grit: {
    group: "status", meaning: "rule",
    svg: F("M1.6 6.8c0-.8.6-1.4 1.4-1.4h2.4c.8 0 1.4.6 1.4 1.4v10.4c0 .8-.6 1.4-1.4 1.4H3c-.8 0-1.4-.6-1.4-1.4z M6.8 8.6c0-.6.5-1.2 1.2-1.2h.8c.6 0 1.2.5 1.2 1.2v6.8c0 .6-.5 1.2-1.2 1.2H8c-.6 0-1.2-.5-1.2-1.2z M17.4 6.8c0-.8.6-1.4 1.4-1.4h2.4c.8 0 1.4.6 1.4 1.4v10.4c0 .8-.6 1.4-1.4 1.4h-2.4c-.8 0-1.4-.6-1.4-1.4z M14 8.6c0-.6.5-1.2 1.2-1.2h.8c.6 0 1.2.5 1.2 1.2v6.8c0 .6-.5 1.2-1.2 1.2h-.8c-.6 0-1.2-.5-1.2-1.2z M10 10.6h4v2.8h-4z"),
    brief: "A dumbbell, two plates a side: strength. More on every hit; it never looks like a fist, so it never reads as a punch.",
    tip: ["Grit {n}", "+{n} damage on each hit of its attacks. Lasts the whole fight."],
  },
  exposed: {
    group: "status", meaning: "rule",
    svg: F("M12 1.8a10.2 10.2 0 1 0 .01 0z M12 4.8a7.2 7.2 0 1 1-.01 0z M12 7.8a4.2 4.2 0 1 0 .01 0z"),
    brief: "A bullseye: a ring and a solid centre. The one who wears it is easy to hit.",
    tip: ["Exposed {n}", "Takes 50% more from attacks. Drops by 1 at the end of its side's turn."],
  },
  shaken: {
    group: "status", meaning: "rule",
    svg: S("M2.6 8.4l2.6-2.6 2.6 2.6 2.6-2.6 2.6 2.6 2.6-2.6 2.6 2.6 2.6-2.6 M2.6 15.2l2.6-2.6 2.6 2.6 2.6-2.6 2.6 2.6 2.6-2.6 2.6 2.6 2.6-2.6", 2.8) + F("M9.6 18.6h4.8v3H9.6z"),
    brief: "Two jagged tremor lines over a short bar: the hands shake, the punches land soft.",
    tip: ["Shaken {n}", "Deals 25% less with attacks. Drops by 1 at the end of its side's turn."],
  },
  bleeding: {
    group: "status", meaning: "rule",
    svg: F("M12 2.4c2.6 4.6 6.6 8 6.6 12.6 0 3.6-3 6.6-6.6 6.6s-6.6-3-6.6-6.6c0-4.6 4-8 6.6-12.6z M9 15.2c0-1.6.7-2.8 1.6-3.8l.7.6c-.7.9-1 2-1 3.2z"),
    brief: "A blood drop with a highlight. Its count is the HP lost as the owner's turn starts, then it drops by 1.",
    tip: ["Bleeding {n}", "Loses {n} HP as its turn starts, then Bleeding drops by 1. Block does not stop it."],
  },
  drunk: {
    group: "status", meaning: "rule",
    svg: F("M4.6 2.6h14.8l-1.8 18.8H6.4z M6.8 4.8h10.4l-.5 5.4H7.3z") + F("M9 12.2h3.2v3.2H9z"),
    brief: "A tumbler with whisky in its lower half and one ice cube. The count is drinks, and it drops by 1 each turn.",
    tip: ["Drunk {n}", "Drinks in you. Drops by 1 as your turn starts. Past 2, your next turn pays the bill."],
  },
  miss: {
    group: "status", meaning: "rule",
    svg: S("M3.6 19c1.6-7.6 7.4-12.4 15-12.6", 2.4) + F("M17.4 2.6l5 4-5.2 3.6z") + F("M6.4 4.4h1.6v4H6.4z M2.6 8.6l3.2 2.2-.9 1.3-3.2-2.2z"),
    brief: "A swing that goes wide: a curved arrow off to the upper right with two motion ticks, nothing hit.",
    tip: ["Swing wide {n}%", "Each Attack card you draw next turn misses on this chance. The card shows it."],
  },
  dead: {
    group: "status", meaning: "rule",
    svg: F("M12 2a10 10 0 1 0 .01 0z M12 5a7 7 0 1 1-.01 0z") + F("M5.6 16.4L16.4 5.6l2 2L7.6 18.4z"),
    brief: "A symbol socket struck through: this card's symbols count for nothing this turn.",
    tip: ["Dead symbols {n}%", "Each card you draw next turn loses its symbols on this chance. The card shows it."],
  },

  // ---- What an enemy does that is not damage.
  arrive: {
    group: "board", meaning: "rule",
    svg: F("M13 1.6h9.4v20.8H13z M15.2 3.8h5v18.6h-5z") + F("M1.6 12l6.4-5.6v3.6h9.4v4H8v3.6z"),
    brief: "An open doorway at the right with an arrow coming out of it to the left: someone comes in.",
    tip: ["Arrives", "{n} more come in at the end of the enemy turn."],
  },
  flee: {
    group: "board", meaning: "rule",
    svg: F("M13 1.6h9.4v20.8H13z M15.2 3.8h5v18.6h-5z") + F("M19.6 12l-6.4 5.6V14H3.8v-4h9.4V6.4z"),
    brief: "The same doorway with the arrow going into it: someone leaves the fight.",
    tip: ["Leaves", "Walks out. Gone from the fight; counts as defeated."],
  },
  junk: {
    group: "board", meaning: "rule",
    svg: F("M5 2h11l3 3v17H5z M7.2 4.2h8.2v15.6H7.2z") + F("M9 7.6l4.4 3-2.4 1.8 4 4.2-5-3.4 2.2-1.8z"),
    brief: "A card with a crack through it: a Junk card goes into your piles.",
    tip: ["Junk", "Puts a Junk card into your discard pile. It cannot be played or spent."],
  },
  advance: {
    group: "case", meaning: "rule",
    svg: F("M1.8 7.6h6.4v8.8H1.8z M3.6 9.4h2.8v5.2H3.6z") + F("M9.4 7.6h6.4v8.8H9.4z") + F("M17.2 6.4l5 5.6-5 5.6v-3.4l2-2.2-2-2.2z"),
    brief: "Two boxes, the second filled, and a chevron: one more box of a rival's meter.",
    tip: ["Advance", "Fills {n} box of the rival's meter. When it is full, its result happens."],
  },
  rewrite: {
    group: "case", meaning: "rule",
    svg: F("M3 21l1.2-5L15.6 4.6c.8-.8 2.2-.8 3 0l.8.8c.8.8.8 2.2 0 3L8 19.8z M14.4 6.8l2.8 2.8-.9.9-2.8-2.8z"),
    brief: "A pencil writing down-left: a step of the case is rewritten.",
    tip: ["Rewrite", "Step {n} becomes a different step. Progress on it stays."],
  },
  hesitate: {
    group: "board", meaning: "rule",
    svg: F("M6.6 4.6h3.8v14.8H6.6z M13.6 4.6h3.8v14.8h-3.8z"),
    brief: "Two pause bars: does nothing this turn.",
    tip: ["Hesitates", "Does nothing this turn."],
  },

  // ---- The case.
  ko: {
    group: "case", meaning: "rule",
    svg: F(star(9, 11.6, 6.4)),
    brief: "A nine-point knockout burst. A head crop sits on it: that one must go down. On hat pips: all of them.",
    tip: ["Defeat", "Fills when nobody it names is left standing."],
  },
  survive: {
    group: "case", meaning: "rule",
    svg: F("M5 1.8h14v2.4h-1.6c0 4-3 6.4-4.2 7.8 1.2 1.4 4.2 3.8 4.2 7.8H19v2.4H5v-2.4h1.6c0-4 3-6.4 4.2-7.8-1.2-1.4-4.2-3.8-4.2-7.8H5z M8.8 4.2h6.4c-.1 2.6-1.8 4.4-3.2 5.6-1.4-1.2-3.1-3-3.2-5.6z"),
    brief: "An hourglass, sand in the lower bulb. Counts enemy turns you have stood through, up to the step's size.",
    tip: ["Hold out", "Fills after {n} enemy turns with this step current."],
  },
  closed: {
    group: "case", meaning: "rule",
    svg: F("M1.8 5.4h7.4l2 2.2h11v13H1.8z M4 10h16v8.4H4z") + S("M7.6 14.2l2.6 2.4 5.4-5", 2.2),
    brief: "A case file folder with a tick: where every lane of the case ends. The encounter ends when it is reached.",
    tip: ["Case closed", "When every lane is done, the encounter ends at once."],
  },
  check: {
    group: "case", meaning: "rule",
    svg: S("M4 12.6l5.4 5.6L20.4 6.4", 3.4),
    brief: "A heavy tick, stamped on a filled step.",
    tip: ["Done", "This step is filled."],
  },
  first: {
    group: "case", meaning: "rule",
    svg: F("M4 1.8h16v2.6H4z") + F("M12 5.6l7 7.4h-4.4v8.6H9.4V13H5z"),
    brief: "An arrow up to a bar: this turn's symbols go to the optional step first.",
    tip: ["Optional first", "This turn's symbols fill the optional step before the case. Key O."],
  },

  // ---- Rewards and things that touch you.
  heart: {
    group: "you", meaning: "rule",
    svg: F("M12 21.2C7 17.4 2.4 13.8 2.4 8.8c0-3 2.4-5.4 5.2-5.4 1.9 0 3.5 1 4.4 2.6.9-1.6 2.5-2.6 4.4-2.6 2.8 0 5.2 2.4 5.2 5.4 0 5-4.6 8.6-9.6 12.4z"),
    brief: "A plain heart: your HP. With a minus, HP you will lose; with a plus, HP you get back.",
    tip: ["HP", "Your health. At 0 the run ends."],
  },
  coin: {
    group: "you", meaning: "rule",
    svg: F("M12 2a10 10 0 1 0 .01 0z M12 4.6a7.4 7.4 0 1 1-.01 0z") + F("M10.6 7h2.8v10h-2.8z"),
    brief: "A coin with a ring and a bar: gold.",
    tip: ["Gold", "+{n} gold when this fills."],
  },
  clue: {
    group: "you", meaning: "rule",
    svg: F("M5 4h14v17.4H5z M7.6 8.6h8.8v1.5H7.6z M7.6 12h8.8v1.5H7.6z M7.6 15.4h5.6v1.5H7.6z") + C(12, 4, 2.6),
    brief: "A note pinned up: something the story remembers (a flag).",
    tip: ["Clue", "The story remembers this. It changes a later lead or case."],
  },
  card: {
    group: "you", meaning: "rule",
    svg: F("M5.4 2.4h13.2v19.2H5.4z M7.6 4.6h8.8v14.8H7.6z") + F("M10 9.6h4v4.8h-4z"),
    brief: "A card face, a diamond pip in the middle: a card for you (draw, keep).",
    tip: ["Card", "+{n} card."],
  },
  both: {
    group: "you", meaning: "rule",
    svg: F("M2 5.4l8.4 6.6L2 18.6z") + F("M17 3.4l5.4 6h-3.4v11.2h-4V9.4h-3.4z"),
    brief: "A play triangle beside the spend arrow: the card is played and spent (the Both keyword).",
    tip: ["Both", "Your next card is played and spent: its symbols go on the case too."],
  },
  next: {
    group: "you", meaning: "rule",
    svg: F("M3.4 5.6L10 12l-6.6 6.4v-3.8L6.2 12 3.4 9.4z M12.4 5.6L19 12l-6.6 6.4v-3.8L15.2 12l-2.8-2.6z"),
    brief: "A double chevron, worn as a corner badge: this happens on your next turn.",
    tip: ["Next turn", "Happens as your next turn starts."],
  },

  // ---- The table.
  deck: {
    group: "table", meaning: "rule",
    svg: F("M8 2h12v16H8z") + F("M4 6h12v16H4z M6 8h8v12H6z"),
    brief: "Two cards stacked, the front one hollow: your draw pile.",
    tip: ["Draw pile", "{n} cards, order unknown except your window. Key D."],
  },
  discard: {
    group: "table", meaning: "rule",
    svg: F("M3.6 8.2l9.8-5 5.6 11-9.8 5z") + F("M8 9.8h12v12H8z M10 11.8h8v8h-8z"),
    brief: "Two cards fanned, one tipped over: your discard pile.",
    tip: ["Discard pile", "{n} cards. Key X."],
  },
  eye: {
    group: "table", meaning: "rule",
    svg: F("M1.4 12C4.4 6.6 8 4.8 12 4.8S19.6 6.6 22.6 12C19.6 17.4 16 19.2 12 19.2S4.4 17.4 1.4 12z M12 7.6a4.4 4.4 0 1 0 .01 0z") + C(12, 12, 2.2),
    brief: "An open eye: cards on top of your draw pile you have already seen (the window).",
    tip: ["Window", "The next {n} cards you will draw, in order."],
  },
  spend: {
    group: "table", meaning: "rule",
    svg: F("M4.6 9.4h14.8v12.2H4.6z M6.8 11.6h10.4v7.8H6.8z") + F("M12 1.6l5.4 5.4h-3.6v4.6h-3.6V7H6.6z"),
    brief: "An open card slot with an arrow rising out of it: what you spend goes up to the case.",
    tip: ["Spend", "At the end of your turn, cards here go on the case for their symbols."],
  },
  undo: {
    group: "table", meaning: "rule",
    svg: S("M9 8h6.4c3.2 0 5.6 2.6 5.6 5.6s-2.4 5.6-5.6 5.6H7.4", 2.8) + F("M2.6 8L9 3v10z"),
    brief: "An arrow curling back to the left.",
    tip: ["Undo", "Take back your last action. Key Z."],
  },
  link: {
    group: "table", meaning: "rule",
    svg: `<g fill="none" stroke="currentColor" stroke-width="2.6"><rect x="1.8" y="8.2" width="11.4" height="7.6" rx="3.8"/><rect x="10.8" y="8.2" width="11.4" height="7.6" rx="3.8"/></g>`,
    brief: "Two chain links side by side: this card is Paired with the card next to it in your hand.",
    tip: ["Paired", "This card shares a symbol with a neighbour in your hand, so its Paired text applies."],
  },
};

/** The hat pip of a "Defeat all" tile and of "up to N": one per enemy that counts. */
export const HAT = F("M3 15.6c2.4-1.4 5.4-2 9-2s6.6.6 9 2v2.2c-2.4-1-5.4-1.4-9-1.4s-6.6.4-9 1.4z M7 14.2l.8-6c.2-1.6 2-2.6 4.2-2.6s4 1 4.2 2.6l.8 6c-1.6-.4-3.2-.6-5-.6s-3.4.2-5 .6z");

/** The case symbols, as the client draws them today (shared/theme/glyphs.ts `solid`), so the cards and the band agree. */
export const SYMBOLS = {
  boot: F("M5.5 2H13v9.1l5.7 2.3c1.7.7 2.8 1.9 2.8 3.4V18H5.5z M4 19.6h18.5V22H4z"),
  lens: F("M9.5 1.8a7.7 7.7 0 1 0 0 15.4a7.7 7.7 0 1 0 0-15.4z M9.5 4.6a4.9 4.9 0 1 1 0 9.8a4.9 4.9 0 1 1 0-9.8z M14.4 16.4l2-2l6.3 6.3l-2 2z"),
  lips: F("M1.5 11.4C4.2 7.9 6.8 6.4 9.3 7.2c1.2.4 2 1.1 2.7 1.8c.7-.7 1.5-1.4 2.7-1.8c2.5-.8 5.1.7 7.8 4.2c-4-.9-7-.6-10.5.2c-3.5-.8-6.5-1.1-10.5-.2z M1.5 12.7c4-.6 7-.2 10.5.4c3.5-.6 6.5-1 10.5-.4c-2.6 4.6-6.6 6.3-10.5 6.3s-7.9-1.7-10.5-6.3z"),
  key: F("M6 7.2a4.8 4.8 0 1 0 0 9.6a4.8 4.8 0 1 0 0-9.6z M6 9.9a2.1 2.1 0 1 1 0 4.2a2.1 2.1 0 1 1 0-4.2z M11.1 10.6H23v2.8H11.1z M16.4 13.4h2.3v4.4h-2.3z M20.4 13.4H23v3.1h-2.6z"),
  book: F("M11.1 6.4C8.9 4.8 5.6 4.2 1.5 4.9v14.4c4.1-.6 7.4 0 9.6 1.5z M12.9 6.4c2.2-1.6 5.5-2.2 9.6-1.5v14.4c-4.1-.6-7.4 0-9.6 1.5z"),
  wild: F("M12 3.2L20.8 12L12 20.8L3.2 12z M12 7.6L7.6 12L12 16.4L16.4 12z M10.9 0h2.2v2.4h-2.2z M10.9 21.6h2.2V24h-2.2z M0 10.9h2.4v2.2H0z M21.6 10.9H24v2.2h-2.4z"),
};

/** skin-b.ts's palette, by its own names (yard/packages/client/src/shared/theme/skin-b.ts). */
export const PAL = {
  RED: "#D2312B", YELLOW: "#F2D03C", CREAM: "#F3ECDA", PAPER: "#F6F1E3", CHARCOAL: "#26272B", INK: "#1D1A19",
  SLATE: "#3E5268", SLATE_DARK: "#253140", DEEP_RED: "#7E2420", GREY: "#8A8D90", GREEN: "#3D6B45",
};
