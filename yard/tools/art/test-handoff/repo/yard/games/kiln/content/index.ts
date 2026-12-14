// The fixture game's content: only the parts the art handoff reads (README.md). The test copies this folder and edits
// this file's ids to make a later handoff.

const attack = (amount: number) => ({ op: "damage", amount, times: 1, target: { sel: "player" } });

export const game = {
  rules: {},
  words: { relic: "keepsake" },
  content: {
    name: "kiln",
    enemies: {
      ash_wraith: { id: "ash_wraith", name: "Ash Wraith", acts: [1], role: "regular", hp: 12, pattern: { actions: [{ name: "Smother", effect: [attack(4)] }] }, triggers: [] },
      slag_king: { id: "slag_king", name: "The Slag King", acts: [1], role: "boss", hp: 60, pattern: { actions: [{ name: "Pour", effect: [attack(9)] }] }, triggers: [] },
    },
    people: { aunt: { id: "aunt", name: "Aunt Mo" } },
    cards: {
      tongs: { id: "tongs", name: "Tongs" },
      glaze: { id: "glaze", name: "Glaze Pot" },
      bellows: { id: "bellows", name: "Bellows" },
    },
    relics: { kiln_brick: { id: "kiln_brick", name: "Kiln Brick" } },
    cases: {
      c1: { id: "c1", name: "The Yard", act: 1, place: { plate: "bg/case/c1" } },
      c2: { id: "c2", name: "The Slag Pit", act: 1, place: { plate: "bg/case/c2" }, beats: [{ steps: [], panel: "panel.collapse" }] },
    },
    leads: {},
    flags: {},
    acts: [{ act: 1, name: "The Yard", closing: [[{ when: [], panel: "panel.dawn", says: [] }]] }],
    starterDeck: ["tongs"],
    intro: { who: "a potter", doing: "firing the kiln", screens: [{ picture: "panel/intro_one", lines: ["The kiln went cold."] }] },
  },
};
