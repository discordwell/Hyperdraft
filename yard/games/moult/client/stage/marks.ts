// The marks of the beasts' own rules (mechanics/beasts.ts `WORDS`), one for each, by the rule's id: drawn under the beast
// beside its statuses (table.tsx `traitChips`). Cut as the game's other glyphs are (glyphs.tsx): solid, in a 24-unit box.

import type { GlyphSet } from "../../../../packages/shell/src/game.ts";

const cut = (...d: string[]): string => `<path d="${d.join("")}" fill="currentColor" fill-rule="evenodd"/>`;
const line = (d: string, w = 2.2): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linejoin="miter" stroke-linecap="butt"/>`;

export const TRAIT_MARKS: GlyphSet = {
  // A beetle on its back, legs up.
  topples: { svg: cut("M2 13H22C22 18.4 17.8 22 12 22C6.2 22 2 18.4 2 13Z") + line("M6 11.6L3.6 7L6 3M12 11.6V2.6M18 11.6L20.4 7L18 3"), title: "Comes in hard" },
  // Jaws set wide, a hair between them.
  springs: { svg: cut("M10.6 21.6L1.6 12.4L3.4 4.4L6.4 11.4L10.6 15.8ZM13.4 21.6L22.4 12.4L20.6 4.4L17.6 11.4L13.4 15.8Z") + line("M12 14V2", 1.6), title: "Trigger hairs" },
  // Three husks in a heap.
  bodies: { svg: cut("M12 2.4C15.2 2.4 17 4.4 17 6.8S15.2 11.2 12 11.2S7 9.2 7 6.8S8.8 2.4 12 2.4ZM6.4 12.8C9.4 12.8 11.2 14.8 11.2 17.2S9.4 21.6 6.4 21.6S1.6 19.6 1.6 17.2S3.4 12.8 6.4 12.8ZM17.6 12.8C20.6 12.8 22.4 14.8 22.4 17.2S20.6 21.6 17.6 21.6S12.8 19.6 12.8 17.2S14.6 12.8 17.6 12.8Z"), title: "Carries its dead" },
  // A belly on the boil.
  heats: { svg: cut("M3 13H21C21 18.4 17.4 22 12 22S3 18.4 3 13Z") + line("M7 11C5.2 8.6 8.8 6.6 7 3M12 11C10.2 8.6 13.8 5.6 12 2M17 11C15.2 8.6 18.8 6.6 17 3"), title: "Boils" },
  // A mound, and the spade in it.
  buries: { svg: cut("M1.6 22C3.6 16.6 7 14.4 10.6 14.2V8H7.4V5.4H10.6V2H13.4V5.4H16.6V8H13.4V14.2C17 14.4 20.4 16.6 22.4 22Z"), title: "Buries the dead" },
  // Six legs and a hold.
  stays: { svg: cut("M12 5C15 5 16.6 8 16.6 12.4S15 21 12 21S7.4 16.8 7.4 12.4S9 5 12 5Z") + line("M7.6 9L3 6V2.6M7 13H1.6M7.6 17L3 20V22.6M16.4 9L21 6V2.6M17 13H22.4M16.4 17L21 20V22.6"), title: "Stays on" },
  // One down, two up.
  smells: { svg: cut("M3 17.4H21V21H3Z") + line("M7.4 15.6V8.6L4 4M7.4 8.6L10.4 4M16.6 15.6V8.6L13.6 4M16.6 8.6L20 4"), title: "One nest" },
  // A long face through a plate.
  reaches: { svg: cut("M1.4 9.8H9V14.2H1.4ZM15 9.8H17.4L22.8 12L17.4 14.2H15ZM10.4 2H13.6V22H10.4Z"), title: "Long in the face" },
  // Somebody small in a big shell.
  dresses: { svg: line("M12 2.4C17 2.6 20.8 6 21 11C21.2 16 17.6 20 12 21.8C6.4 20 2.8 16 3 11C3.2 6 7 2.6 12 2.4Z") + cut("M12 7A2.8 2.8 0 1 1 11.99 7ZM7.8 17C8 14.6 9.6 13.4 12 13.4S16 14.6 16.2 17L12 19Z"), title: "Wants a shell" },
  // Steps down to the middle.
  pit: { svg: cut("M1.4 3H7V8H10.2V13H13.8V8H17V3H22.6V6H20V11H16.8V16H13.6V21H10.4V16H7.2V11H4V6H1.4Z"), title: "The pit" },
  // A shell off in two halves.
  halves: { svg: cut("M12 1.6C17 1.6 20.8 5 21 9.6L18.4 8.4L15.4 10.4L12 8.4L8.6 10.4L5.6 8.4L3 9.6C3.2 5 7 1.6 12 1.6ZM3 14.4L5.6 13.2L8.6 15.2L12 13.2L15.4 15.2L18.4 13.2L21 14.4C20.8 19 17 22.4 12 22.4S3.2 19 3 14.4Z"), title: "Casts in halves" },
  // One road in, two out.
  either: { svg: cut("M10.4 22.4V15L4.6 9.2V12.4H1.8V3.6H10.6V6.4H7.4L12 11L16.6 6.4H13.4V3.6H22.2V12.4H19.4V9.2L13.6 15V22.4Z"), title: "Two blows" },
  // Up on the horns, and the way down.
  throws: { svg: cut("M12 13L16.4 7.6H13.6V1.6H10.4V7.6H7.6Z") + line("M2.6 8C2.6 15 6 19.4 12 21C18 19.4 21.4 15 21.4 8M6.6 17.6L3 18.6M17.4 17.6L21 18.6"), title: "The fall" },
  // A tongue with teeth.
  rasps: { svg: cut("M2 6H22V9.6L19.5 14L17 9.6L14.5 14L12 9.6L9.5 14L7 9.6L4.5 14L2 9.6ZM2 17.4H22V20.4H2Z"), title: "Wants lime" },
  // A round door shut.
  lid: { svg: cut("M12 1.8A10.2 10.2 0 1 1 11.99 1.8ZM12 5A7 7 0 1 0 12.01 5Z") + line("M12 7.6A4.4 4.4 0 1 1 8.4 14.6M12 10.4A1.8 1.8 0 1 1 11.99 10.4", 1.9), title: "Shuts its door" },
  // A limb, and where it came off.
  limbs: { svg: cut("M2.6 11L4.8 6.8L12 3.4L13.6 6.4L6.6 12ZM16.4 9.4L19.2 8.4L22 22.6L18.4 19.2Z") + line("M12.4 12.4L20 2", 2), title: "Takes limbs" },
  // Sand run down.
  drags: { svg: cut("M3.4 1.4H20.6V4.4H3.4ZM3.4 19.6H20.6V22.6H3.4ZM9 7.4H15L12 11.2ZM12 13.4L16.4 18.4H7.6Z") + line("M5.8 4V6.4C5.8 9.6 10.4 10.4 10.4 12S5.8 14.4 5.8 17.6V20M18.2 4V6.4C18.2 9.6 13.6 10.4 13.6 12S18.2 14.4 18.2 17.6V20", 1.8), title: "Dragging on" },
};
