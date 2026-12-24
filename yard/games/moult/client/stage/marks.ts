// The marks of the beasts' own rules and of what stands on each now (mechanics/beasts.ts `WORDS` and `marks`, by its id), and of
// what waits on her (waits.ts): drawn under a figure beside its statuses (table.tsx `traitChips`). Cut as the game's other
// glyphs are (glyphs.tsx): solid, in a 24-unit box, to be read at 20 px. Two share one only where they do the same.
// tools/outlines.mjs --check goes over every foe of every act for one that has none.

import type { GlyphSet } from "../../../../packages/shell/src/game.ts";

const cut = (...d: string[]): string => `<path d="${d.join("")}" fill="currentColor" fill-rule="evenodd"/>`;
const line = (d: string, w = 2.2): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linejoin="miter" stroke-linecap="butt"/>`;

/** A round thing, its middle and how far it goes. */
const round = (x: number, y: number, r: number): string => `M${x} ${y - r}A${r} ${r} 0 1 1 ${x - 0.01} ${y - r}Z`;
/** A lobster's claw, shut on nothing. */
const CLAW = "M6 22.4C3 18 2.6 12 5 7.6C6.6 4.6 9 2.4 12.4 1.6C11.6 4.6 11.4 7.4 12.6 10.4L15 8.4C14.6 5.8 15.6 3.8 17.6 2.2C20.6 5.4 21.4 10 19.6 14.4C18.4 17.6 16 20 13.6 22.4Z";
const DROP = "M12 2C16.4 8 19 10.8 19 14.8A7 7 0 0 1 5 14.8C5 10.8 7.6 8 12 2Z";
const TAIL = "M15.4 15.4C19 12.6 20.6 8 18.6 2M9.6 21.8C10 17.8 12.6 15 16.2 15C19.8 15 22 17.8 22.4 21.8Z";
const ARCH = "M3.6 22.6V11.4C3.6 6 7.4 2.6 12 2.6S20.4 6 20.4 11.4V22.6";
const BUBBLE = "M1.8 3H22.2V16H12.6L7 22V16H1.8Z", SHOUT = "M10.8 5H13.2V10.4H10.8ZM10.8 11.8H13.2V14H10.8Z";
/** A shell on its end at the right, and the arrow that goes to it. */
const EGG = "M18 3.6C21 4.8 22.4 8 22.4 12S21 19.2 18 20.4C15 19.2 13.6 16 13.6 12S15 4.8 18 3.6Z", TO = "M1.4 10.2H6.4V6.8L11.8 12L6.4 17.2V13.8H1.4Z";

const RULES: GlyphSet = {
  // Sand that has run down: what comes to every foe as a fight goes on.
  drags: { svg: cut("M3.4 1.4H20.6V4.4H3.4ZM3.4 19.6H20.6V22.6H3.4ZM5.6 5.6H18.4L13.4 12L18.4 18.4H5.6L10.6 12Z"), title: "A long fight" },
  // A beetle that runs against a wall.
  topples: { svg: cut("M18.4 1.4H22.6V22.6H18.4Z", "M2 15.4C1.4 11.8 5 8.2 9.4 7.2C13.4 6.4 16.4 7.8 16.8 10.4C17.2 13.4 13.6 16.4 9 17.4C5.2 18.2 2.4 17.6 2 15.4Z") + line("M5.8 16.6L4.4 21.6M9.8 16.4L10.4 21.6M13.6 14.6L16 19.4"), title: "Comes in hard" },
  // Jaws set wide, a hair between them.
  springs: { svg: cut("M10.6 21.6L1.6 12.4L3.4 4.4L6.4 11.4L10.6 15.8ZM13.4 21.6L22.4 12.4L20.6 4.4L17.6 11.4L13.4 15.8Z") + line("M12 14V2", 1.6), title: "Trigger hairs" },
  // Three husks in a heap.
  bodies: { svg: cut("M12 2.4C15.2 2.4 17 4.4 17 6.8S15.2 11.2 12 11.2S7 9.2 7 6.8S8.8 2.4 12 2.4ZM6.4 12.8C9.4 12.8 11.2 14.8 11.2 17.2S9.4 21.6 6.4 21.6S1.6 19.6 1.6 17.2S3.4 12.8 6.4 12.8ZM17.6 12.8C20.6 12.8 22.4 14.8 22.4 17.2S20.6 21.6 17.6 21.6S12.8 19.6 12.8 17.2S14.6 12.8 17.6 12.8Z"), title: "Carries its dead" },
  // A belly on the boil.
  heats: { svg: cut("M3 13H21C21 18.4 17.4 22 12 22S3 18.4 3 13Z") + line("M7 11C5.2 8.6 8.8 6.6 7 3M12 11C10.2 8.6 13.8 5.6 12 2M17 11C15.2 8.6 18.8 6.6 17 3"), title: "Boils" },
  // A piece of leaf, cut to its size.
  measures: { svg: cut("M12 1.4C17.6 3 21 7.4 21 12.4S17.6 21.6 12 22.8C6.4 21.6 3 17.4 3 12.4S6.4 3 12 1.4Z") + `<path d="M12 4.6V20M12 10.4L16.6 7M12 10.4L7.4 7M12 15.6L17.2 12M12 15.6L6.8 12" fill="none" stroke="#fff" stroke-width="1.6"/>`, title: "Shell she wants" },
  // A hook with a ring hung on it.
  carries: { svg: line("M12 1.6V8.4M12 8.4C16.4 8.4 17 13.6 12.6 13.8C10.4 13.8 9.2 12.6 9 11", 2.4) + `<path d="M12.4 12.2A5.2 5.2 0 1 1 12.39 12.2Z" fill="none" stroke="currentColor" stroke-width="2.6"/>`, title: "Your relics" },
  // Four rings of a long body, and the legs of each.
  pairs: { svg: cut([4, 9.4, 14.8, 20.2].map((x) => round(x, 12, 3.2)).join("")) + line([4, 9.4, 14.8, 20.2].map((x) => `M${x} 9.6L${x - 2} 6L${x - 0.4} 1.4M${x} 14.4L${x - 2} 18L${x - 0.4} 22.6`).join(""), 1.8), title: "Its legs" },
  // A great ball with straw in it.
  ball: { svg: cut(round(12, 12, 10.4)) + `<path d="M5.6 8.4C8 6.6 10.6 6.6 13 8.4M14.6 14.4C17 14.4 19 13 20 10.8M6.4 15.4C8.6 17.6 11.4 18.4 14 18.4" fill="none" stroke="#fff" stroke-width="1.7"/>`, title: "The ball" },
  // A mound, and the spade in it.
  buries: { svg: cut("M1.6 22C3.6 16.6 7 14.4 10.6 14.2V8H7.4V5.4H10.6V2H13.4V5.4H16.6V8H13.4V14.2C17 14.4 20.4 16.6 22.4 22Z"), title: "Buries the dead" },
  // Six legs and a hold.
  stays: { svg: cut("M12 5C15 5 16.6 8 16.6 12.4S15 21 12 21S7.4 16.8 7.4 12.4S9 5 12 5Z") + line("M7.6 9L3 6V2.6M7 13H1.6M7.6 17L3 20V22.6M16.4 9L21 6V2.6M17 13H22.4M16.4 17L21 20V22.6"), title: "Stays on" },
  // One down, two up.
  smells: { svg: cut("M3 17.4H21V21H3Z") + line("M7.4 15.6V8.6L4 4M7.4 8.6L10.4 4M16.6 15.6V8.6L13.6 4M16.6 8.6L20 4"), title: "One nest" },
  // A long face through a plate.
  reaches: { svg: cut("M1.4 9.8H9V14.2H1.4ZM15 9.8H17.4L22.8 12L17.4 14.2H15ZM10.4 2H13.6V22H10.4Z"), title: "Narrow head" },
  // Somebody small in a big shell.
  dresses: { svg: line("M12 2.4C17 2.6 20.8 6 21 11C21.2 16 17.6 20 12 21.8C6.4 20 2.8 16 3 11C3.2 6 7 2.6 12 2.4Z") + cut("M12 7A2.8 2.8 0 1 1 11.99 7ZM7.8 17C8 14.6 9.6 13.4 12 13.4S16 14.6 16.2 17L12 19Z"), title: "Wants a shell" },
  // Steps down to the middle.
  pit: { svg: cut("M1.4 3H7V8H10.2V13H13.8V8H17V3H22.6V6H20V11H16.8V16H13.6V21H10.4V16H7.2V11H4V6H1.4Z"), title: "The pit" },
  // A shell off in two halves.
  halves: { svg: cut("M12 1.6C17 1.6 20.8 5 21 9.6L18.4 8.4L15.4 10.4L12 8.4L8.6 10.4L5.6 8.4L3 9.6C3.2 5 7 1.6 12 1.6ZM3 14.4L5.6 13.2L8.6 15.2L12 13.2L15.4 15.2L18.4 13.2L21 14.4C20.8 19 17 22.4 12 22.4S3.2 19 3 14.4Z"), title: "Sheds in halves" },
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
  // Feelers up.
  smells_moult: { svg: cut("M10.6 22.6L9.4 14.8L11.8 14.2L13.2 22.6ZM8.6 13.4L2 10.4L3.2 7.8L10 11.6ZM9.6 11L5.4 4.4L7.8 2.8L11.6 10.2ZM12 10L11.6 1.6L14.4 1.4L14.2 10ZM14.8 10.8L17.8 3L20.4 4.2L16 11.8Z"), title: "Smells a moult" },
  // Jaws to on a limb's end.
  nips: { svg: cut("M1.4 3.4C8.6 3 13.6 5.8 15 11.2H11.4C10 8.4 6.6 7.6 1.4 8ZM1.4 20.6C8.6 21 13.6 18.2 15 12.8H11.4C10 15.6 6.6 16.4 1.4 16ZM17 8.6L22.6 5V19L17 15.4Z"), title: "Takes a limb" },

  // The Hasp. A drill through a plate, and what it leaves.
  lays: { svg: cut("M9.8 1H14.2L12.8 14.4H11.2ZM1.4 6.4H8.4V10.4H1.4ZM15.6 6.4H22.6V10.4H15.6Z") + line("M16.4 17.2C15.4 15.4 8 15 7.6 19C7.4 22 12 22.4 13.4 20.2", 2.8), title: "Feels for a way in" },
  // A flat thing, and a drop over it.
  gorges: { svg: cut("M12 1.4C14.8 5.2 16.2 7 16.2 9.2A4.2 4.2 0 0 1 7.8 9.2C7.8 7 9.2 5.2 12 1.4ZM1.4 18.6C5 15.2 19 15.2 22.6 18.6C19 22 5 22 1.4 18.6Z"), title: "Flat until it drinks" },
  // A buckle, and the strap out of it.
  undoes: { svg: cut("M1.4 5H10.6V19H1.4ZM4.2 7.8V16.2H7.8V7.8ZM12.6 8.8H19.6L23 12L19.6 15.2H12.6ZM15.6 11V13H17.6V11Z") + line("M2.6 12H11.4", 2), title: "Undoes your straps" },
  // A card, and what holds it down.
  glues: { svg: cut("M5 1.6H19V12.4H5ZM3 14.2H21V19A1.7 1.7 0 0 1 17.6 19V17.6H14V21A1.7 1.7 0 0 1 10.6 21V17.6H6.4V18.8A1.7 1.7 0 0 1 3 18.8Z"), title: "Spits glue" },
  // Round and round.
  dodges: { svg: cut("M1.6 2.4H21V5.4H1.6ZM5.4 7.6H22.6V10.6H5.4ZM6.4 12.8H17.4V15.8H6.4ZM10.4 18H16.4V21H10.4Z"), title: "Whirls" },
  // The body, and the head off it.
  walks: { svg: cut(`M7.6 9.4L16.4 8C17.6 14 16 22.4 12 22.4S6.6 15 7.6 9.4Z${round(17.6, 3.6, 2.8)}`) + line("M7.8 12L3 9V5.4M7.2 15.4H1.6M8 18.8L3.4 21.4M16.4 12L21 10V6.8M16.8 15.4H22.4M16 18.8L20.6 21.4"), title: "Goes on without its head" },
  // Half of it there.
  sham: { svg: line(CLAW, 1.9) + cut("M6 22.4C3 18 2.6 12 5 7.6C6.6 4.6 9 2.4 12.4 1.6C11.6 4.6 11.4 7.4 12.6 10.4L10.8 22.4Z"), title: "One big claw" },
  // Bent over three eggs.
  broods: { svg: line("M2.8 18.6C2.8 8.4 6.6 3.4 12 3.4S21.2 8.4 21.2 18.6", 3) + cut(round(12, 12.2, 2.9) + round(8.4, 18.8, 2.9) + round(15.6, 18.8, 2.9)), title: "Minds its eggs" },
  // A fist, and what comes after it.
  bangs: { svg: cut("M1.4 6.4H5.8V17.6H1.4ZM6.8 5.6H12.4V8.4H6.8ZM6.8 9.2H13V12H6.8ZM6.8 12.8H12.8V15.4H6.8ZM6.8 16.2H11.8V18.6H6.8ZM14.4 8L20.8 1.8L17.2 9.8ZM15.6 10.8L23.2 12L15.6 13.4ZM14.4 16L17.2 14.4L20.8 22.2Z"), title: "Fist, then bang" },
  // By size.
  queues: { svg: cut(`${round(5, 4.4, 2.8)}M1.4 8.4H8.6V22H1.4Z${round(13.2, 9.8, 2.2)}M10.4 13H16V22H10.4Z${round(20.2, 14.6, 1.7)}M17.8 17.2H22.6V22H17.8Z`), title: "They queue" },
  // The ceiling.
  knocks: { svg: cut("M1.4 1.4H22.6V5.4H16L14 7.4L11.4 5.4H1.4ZM3.6 8.8L9 7.8L10 13.2L4.6 14.2ZM14.4 9.4L20.2 11L18.6 16.8L12.8 15.2ZM7 16.4L12 17.8L10.6 22.8L5.6 21.4Z"), title: "Answers knocks" },
  // A door to.
  door: { svg: cut(`M3 1.4H21V22.6H18.4V4H5.6V22.6H3ZM7.2 5.6H16.8V22.6H7.2ZM14.2 12.4A1.5 1.5 0 1 0 14.21 12.4Z`), title: "Behind a door" },
  // A card between two claws.
  robs: { svg: cut("M11 1.2C4.6 1.6 0.8 6.6 2.4 14.4L5.2 13.6C4.4 8.6 6.2 5.6 11 5.2ZM13 1.2C19.4 1.6 23.2 6.6 21.6 14.4L18.8 13.6C19.6 8.6 17.8 5.6 13 5.2ZM7.4 8.4H16.6V22.6H7.4Z"), title: "Robs you" },
  // The copper, and the fire under it.
  cooks: { svg: cut("M1.8 4H22.2V6.8H1.8ZM3.8 8.2H20.2V11.4C20.2 14.4 17 15.6 12 15.6S3.8 14.4 3.8 11.4ZM6.4 17C8.8 18.4 9.4 21 8 23H5.2C4 21 6.6 19.6 6.4 17ZM11.8 17C14.2 18.4 14.8 21 13.4 23H10.6C9.4 21 12 19.6 11.8 17ZM17.2 17C19.6 18.4 20.2 21 18.8 23H16C14.8 21 17.4 19.6 17.2 17Z"), title: "Cooks you" },

  // An arm drawn back, and the card that hangs on it by a thread.
  hair: { svg: cut("M8.6 1.6H15.4V9.6H13.4V22.4H1.6V18.6H9.6V9.6H8.6ZM17.6 13.6H23V22.4H17.6Z") + line("M15.4 5L20.4 13.6", 1.5), title: "Hair trigger" },

  // The King. What eats a plate.
  sours: { svg: cut("M7.6 1.8C9.6 4.8 10.6 6.2 10.6 7.9A3 3 0 0 1 4.6 7.9C4.6 6.2 5.6 4.8 7.6 1.8ZM16.4 1.8C18.4 4.8 19.4 6.2 19.4 7.9A3 3 0 0 1 13.4 7.9C13.4 6.2 14.4 4.8 16.4 1.8ZM1.8 13.4H4.6A3 3 0 0 0 10.6 13.4H13.4A3 3 0 0 0 19.4 13.4H22.2V21.8H1.8Z"), title: "Sours your shell" },
  // Struck, and what its tail sends out.
  squirts: { svg: line("M16.4 21.6C21.4 16.4 23 9 19.4 2", 2.6) + cut("M14.2 16.6L10.7 18.1L11.7 21.8L8.4 19.9L6.1 23.0L5.5 19.3L1.7 19.5L4.2 16.6L1.7 13.7L5.5 13.9L6.1 10.2L8.4 13.3L11.7 11.4L10.7 15.1ZM12.4 2.6C13.8 5 14.4 5.8 14.4 7A2.2 2.2 0 0 1 10 7C10 5.8 11 5 12.4 2.6ZM5 1.4C6.4 3.8 7 4.6 7 5.8A2.2 2.2 0 0 1 2.6 5.8C2.6 4.6 3.6 3.8 5 1.4Z"), title: "Sprays when hit" },
  // A drop, and what drinks it.
  drinks: { svg: cut("M9.8 5C14 10.4 16.6 13 16.6 16.2A6.8 6.4 0 0 1 3 16.2C3 13 5.6 10.4 9.8 5ZM20.8 0.8L23.2 2.8L11.4 17.4L9 15.4Z"), title: "Drinks" },
  // An eye, and then on.
  courses: { svg: cut("M1.4 7.6C5 2.8 8.4 1.2 12 1.2S19 2.8 22.6 7.6C19 12.4 15.6 14 12 14S5 12.4 1.4 7.6ZM12 4.2A3.4 3.4 0 1 0 12.01 4.2ZM2.6 17.4H14.6V14.8L22 19.2L14.6 23.4V21H2.6Z"), title: "Has to stop to see" },
  // A head in a doorway.
  doors: { svg: line(ARCH, 2.6) + cut(round(12, 14.4, 6)), title: "Is the door" },
  // A barrel on a rest, and the ball.
  loads: { svg: cut(`M9.4 4.6H22.6V13.4H9.4ZM5.8 3.2H8.2V14.8H5.8Z${round(2.8, 9, 2.1)}M14.6 14.8H17.8L22 22.8H18.8L16.2 17.8L13.6 22.8H10.4Z`), title: "Loads" },
  // A match, lit.
  lit: { svg: cut("M12 1.2C15.4 4.8 17 7 17 9.6A5 5 0 0 1 7 9.6C7 7 8.6 4.8 12 1.2ZM12 7.4C10.8 8.8 10.2 9.4 10.2 10.4A1.8 1.8 0 0 0 13.8 10.4C13.8 9.4 13.2 8.8 12 7.4ZM10.4 15.6H13.6V22.8H10.4Z"), title: "Fires, alive or dead" },
  // Shears.
  barbers: { svg: line("M7.6 15.6L18 1.6M16.4 15.6L6 1.6", 2.8) + line("M6 15.8A3 3 0 1 1 5.99 15.8ZM18 15.8A3 3 0 1 1 17.99 15.8Z", 2.3), title: "Trims you" },
  // A needle, and the thread out of it.
  sews: { svg: cut("M18.6 1.2L22.8 5.4L1.6 22.4ZM18.4 3.9A1.5 1.5 0 1 0 18.41 3.9Z") + line("M20 5.4C23.4 9.6 14.6 11.6 17.6 15.6S20 22 11.6 21.4", 1.9), title: "Sews you up" },
  // A fork.
  tastes: { svg: cut("M6 1.4H8.4V8H10.8V1.4H13.2V8H15.6V1.4H18V9.6C18 12 16.2 13.2 13.8 13.6V22.6H10.2V13.6C7.8 13.2 6 12 6 9.6Z"), title: "Tastes everything first" },
  // An axe.
  heads: { svg: cut("M10 1.4H13V22.6H10ZM14.4 3.6C17.6 4.2 20.2 3.2 22.2 1.4C23.2 6.2 22.8 11.2 21 15.2C19.2 12.4 17.4 11.4 14.4 11.4ZM5.4 4.2H8.6V10.8H5.4Z"), title: "Cuts the worst hurt" },
  // A thick shell, and what has got hold of it.
  begs: { svg: line("M11 2.2C15.6 2.6 19 6 19 11S15.6 19.6 11 20C6.4 19.6 3 16 3 11S6.4 2.6 11 2.2Z", 2.2) + cut("M16.4 10C19.4 10 21.2 12.6 21.2 16S19.4 22 16.4 22S11.6 19.4 11.6 16S13.4 10 16.4 10Z") + line("M12.4 13L8.6 11.4M12 17.4L8.2 18M20.4 13L23 10.6M20.8 18L23.2 20.4", 1.8), title: "Fastens on you" },
  // A plate before a bag.
  minds: { svg: line("M6.6 1.8C1.6 8 1.6 16 6.6 22.2", 3.4) + cut("M13.8 7.4L11.8 2.4H19.6L17.6 7.4C21 9.6 22.8 12.6 22.8 16C22.8 20.2 20 22.2 15.8 22.2S8.8 20.2 8.8 16C8.8 12.6 10.4 9.6 13.8 7.4Z"), title: "Minds the Sac" },
  // A bag that puts down roots.
  roots: { svg: cut("M12 1.2C16.4 1.2 19 3.6 19 6.8S16.4 12 12 12S5 10 5 6.8S7.6 1.2 12 1.2Z") + line("M12 11V22.8M8.8 11C8.4 15.4 3.2 14.6 2.8 21.6M15.2 11C15.6 15.4 20.8 14.6 21.2 21.6M12 15.6L8.2 21.8M12 15.6L15.8 21.8", 2), title: "Needs a body" },
  // Two of them, on their stalks, stinging arms up.
  pair: { svg: [6, 18].map((x) => cut(`M${x - 2.6} 12.6H${x + 2.6}L${x + 3.4} 22H${x - 3.4}Z`) + line(`M${x} 11.4V3M${x - 1.6} 11.4L${x - 2.6} 4M${x + 1.6} 11.4L${x + 2.6} 4M${x - 2.6} 11.6L${x - 5} 7M${x + 2.6} 11.6L${x + 5} 7`, 1.6)).join(""), title: "A Stinger in each fist" },
  // A great foot, down.
  scratches: { svg: cut("M11.6 1.2H20V16H2C2 12.6 6 11.4 11.6 10.6ZM1.4 18.4H22.6V22H1.4Z"), title: "The King scratches" },
  // A mouth, and the tongue out of it.
  orders: { svg: cut("M1.6 7.4C5.6 3.6 9 2.8 12 4.4C15 2.8 18.4 3.6 22.4 7.4C21.2 9.8 19.6 11.4 17.8 12.4V9.4H6.2V12.4C4.4 11.4 2.8 9.8 1.6 7.4ZM7.8 11H11.2V17H12.8V11H16.2V17.6C16.2 20.8 14.6 22.6 12 22.6S7.8 20.8 7.8 17.6Z"), title: "Gives orders" },
  // Somebody larger, up out of it.
  climbsOut: { svg: cut(`${round(12, 4.6, 3.4)}M5.6 15.4C5.6 11 8 9.2 12 9.2S18.4 11 18.4 15.4V16.4H5.6ZM1.4 12.8L5.2 18H18.8L22.6 12.8V22.6H1.4Z`), title: "Climbs out" },
  // Three in one coat of plate.
  suit: { svg: cut("M2.6 2.4H8.4C9 4.8 10.2 6 12 6S15 4.8 15.6 2.4H21.4L20.6 12C20 17 17 20.6 12 23C7 20.6 4 17 3.4 12ZM8.2 8.6A2 2 0 1 0 8.21 8.6ZM15.8 8.6A2 2 0 1 0 15.81 8.6ZM12 14.4A2 2 0 1 0 12.01 14.4Z"), title: "The suit" },
  // Three handles.
  levers: { svg: cut(`M1.6 18.8H22.4V22.4H1.6Z${round(7, 4, 2.6)}${round(13.6, 4, 2.6)}${round(20.2, 4, 2.6)}`) + line("M4 19.4L7 5M10.6 19.4L13.6 5M17.2 19.4L20.2 5", 2.2), title: "Three levers" },

  // Perkin Loy. A small man under a great shell.
  wears: { svg: cut(`M2 7.6C3.2 3.4 7 1.2 12 1.2S20.8 3.4 22 7.6C16 6 8 6 2 7.6ZM1.4 9.4C8 7.6 16 7.6 22.6 9.4L21.8 13.4C16 11.8 8 11.8 2.2 13.4Z${round(12, 15.8, 2.4)}M7 23C7.2 20.2 9 19 12 19S16.8 20.2 17 23Z`), title: "Perkin Loy" },
  // Off he goes.
  runs: { svg: cut(round(15.6, 3.8, 2.7)) + line("M13.8 7.4L10.4 14L15.4 17L13.6 23M10.8 13.6L7.6 18.4L1.8 18.2M13.4 8.6L17.4 12.6L21.8 10.8M13.6 8L7.6 7.8L5 12", 2.6), title: "In the open" },
  // Two alike.
  copies: { svg: cut(`${round(6.3, 6, 3.3)}M1 21C1 14.4 3 10.8 6.3 10.8S11.6 14.4 11.6 21Z${round(17.7, 6, 3.3)}M12.4 21C12.4 14.4 14.4 10.8 17.7 10.8S23 14.4 23 21Z`), title: "Does what you do" },
  // A break, and the stitches over it.
  follows: { svg: cut("M1.4 5.4L10 2.4L14.4 7.2L9.6 8.4L12.2 19L6 19.6ZM11.4 9.6L19.6 7.8L22.8 20.6L14.6 22.4Z"), title: "Card for card" },
  // A hand held out, and the shell that goes into it.
  offers: { svg: cut("M12 1.2C16 1.2 18.8 4 19 8.4L16.6 7.4L14.2 9L12 7.4L9.8 9L7.4 7.4L5 8.4C5.2 4 8 1.2 12 1.2ZM1.4 13.4H7.4L10 15.4H15.4C17 15.4 17 18 15.4 18H11V19H16.4L21 14.6C22.6 13.6 24 15.4 22.8 16.8L17.4 22.6H1.4Z"), title: "Your squire" },
  // A point, in at the one place where her shell is open.
  knows: { svg: line("M9.6 2.6C5 4 2.8 7.8 2.8 12.2C2.8 16.4 6 20 11.4 21.8C17 20 20.2 16.4 20.2 12.2C20.2 7.8 18 4 13.4 2.6", 2) + cut("M21.8 2.2L12.8 13.8L11.2 9.6L10.4 14.8L9 18.2L12.4 16.8L17.6 16L13.4 14.4L22.8 3.2Z"), title: "Knows you" },
  // Sand that has still to run down.
  inTurns: { svg: cut("M3.4 1.4H20.6V4.4H3.4ZM3.4 19.6H20.6V22.6H3.4ZM5.6 5.6H18.4L13.4 12L18.4 18.4H5.6L10.6 12ZM12 13.2L15 17H9Z"), title: "Turns until it comes" },
  mended: { svg: cut("M3 2.4H11L9 8.4L11.6 14L9.6 21.6H3ZM14 2.4H21V21.6H12.6L14.6 14L12 8.4Z") + line("M7 5.6H17.4M7 11.4H17.4M7 17.6H17.4", 1.7), title: "Mended on the left" },
};
/** What stands on one of them now, where it is not its rule's own number (`marks` of a rule). */
const STATES: GlyphSet = {
  // A blade on the stone.
  edge: { svg: cut("M1.4 13L14.6 2.4L22.6 1.4C22.4 6.6 19.4 10.4 14.4 12.4L6.6 15.4ZM2 18H22V22H2Z"), title: "Sharpened" },
  // Nothing under it to hit.
  flat: { svg: cut("M3 3.4H21V6.4H3ZM1.4 12C5 8.4 19 8.4 22.6 12C19 15.6 5 15.6 1.4 12ZM3 17.6H21V20.6H3Z"), title: "Flat" },
  full: { svg: cut(`M9.4 0.8H14.6V3.6H9.4Z${round(12, 13.4, 8.4)}M12 7.8C9.6 11.2 8.4 12.8 8.4 14.8A3.6 3.6 0 0 0 15.6 14.8C15.6 12.8 14.4 11.2 12 7.8Z`) + line("M5 8L1.4 5M4 13H0.6M5 18.6L1.8 21.6M19 8L22.6 5M20 13H23.4M19 18.6L22.2 21.6", 1.9), title: "Full" },
  // Down, and in.
  lands: { svg: cut("M9.8 1.2H14.2V8.4H18.2L12 15L5.8 8.4H9.8ZM1.6 22.6C2 16.8 4 14 6.8 13.2L12 18.6L17.2 13.2C20 14 22 16.8 22.4 22.6Z"), title: "Next hit lands" },
  shamClaw: { svg: line(CLAW, 1.9), title: "A sham" },
  realClaw: { svg: cut(CLAW), title: "Real" },
  // Four, and the stroke through them.
  counted: { svg: line("M4.4 3.4V20.6M9.4 3.4V20.6M14.4 3.4V20.6M19.4 3.4V20.6M0.8 17.4L23.2 6.6", 2.4), title: "Cards counted" },
  dry: { svg: cut(`${DROP}M3.6 23.4L1.2 21.4L20.2 2.6L22.6 4.6Z`), title: "Hit" },
  thirsty: { svg: line(DROP, 2.3), title: "Not hit yet" },
  // Its tail up, and nothing out of it yet; and what has come out at the root of it.
  unhit: { svg: line(TAIL, 2.2), title: "Has not sprayed" },
  sprayed: { svg: line("M15.4 16C19 12.6 20.6 8 18.6 2", 2.4) + cut("M9.4 22.8C9.8 18 12.4 14.6 16.2 14.6C20 14.6 22.6 18 22.8 22.8ZM10.6 6.2C11.8 8.2 12.4 9 12.4 10A2 2 0 0 1 8.4 10C8.4 9 9.2 8.2 10.6 6.2ZM4 3C5.2 5 5.8 5.8 5.8 6.8A2 2 0 0 1 1.8 6.8C1.8 5.8 2.8 5 4 3ZM4.2 12.2C5.4 14.2 6 15 6 16A2 2 0 0 1 2 16C2 15 3 14.2 4.2 12.2Z"), title: "Has sprayed" },
  // The tail up, and a shell under it.
  tailUp: { svg: `<g transform="translate(-9 0) scale(.9)">${line(TAIL, 2.2)}</g>` + cut("M17.8 9.4C21 9.8 23.2 12.4 23.2 16S21 22.6 17.8 23C14.6 22.6 12.4 19.6 12.4 16S14.6 9.8 17.8 9.4ZM17.8 12C16.8 13.6 15.8 14.8 15.8 16.4A2 2 0 0 0 19.8 16.4C19.8 14.8 18.8 13.6 17.8 12Z"), title: "Its tail is up" },
  sees: { svg: cut("M0.8 12C4.6 6 8.2 3.6 12 3.6S19.4 6 23.2 12C19.4 18 15.8 20.4 12 20.4S4.6 18 0.8 12ZM12 7.4A4.6 4.6 0 1 0 12.01 7.4ZM12 9.8A2.2 2.2 0 1 1 11.99 9.8Z"), title: "Sees you" },
  shutDoor: { svg: cut("M3.2 22.6V11.4C3.2 5.8 7.2 1.8 12 1.8S20.8 5.8 20.8 11.4V22.6ZM12 8.4A2.6 2.6 0 0 0 10.8 13.3L10 18H14L13.2 13.3A2.6 2.6 0 0 0 12 8.4Z"), title: "Shut" },
  openDoor: { svg: line(ARCH, 2.6) + cut("M12 7.4L17.2 13.4H14V22.6H10V13.4H6.8Z"), title: "Open" },
  // A blow of theirs that her Shell does not stop, and one that no standing cast takes.
  past: { svg: cut("M9.4 1.4H14V8H9.4ZM9.4 16H14V22.6H9.4ZM1 10.4H16V6.6L23 12L16 17.4V13.6H1Z"), title: "Past your Shell" },
  over: { svg: cut("M1 4H15V0.8L22.8 5.8L15 10.8V7.4H1ZM10.6 12.8C7.6 13.8 6 16 6 18.2S7.6 22 10.6 22.8L9.8 18.2ZM13.4 12.8L14.2 18.2L13.4 22.8C16.4 22 18 20.4 18 18.2S16.4 13.8 13.4 12.8Z"), title: "Over the old shell" },
  // The bag, gone off.
  bursts: { svg: cut("M10.8 20.4L3.4 12.5C1.2 9.9 1.7 5.9 4.6 4.1C6.9 2.7 9.4 3.2 11 5.3L8.8 9.8L12.4 12.8Z", "M13.6 20L20.6 12.5C22.8 9.9 22.3 5.9 19.4 4.1C17.1 2.7 14.7 3.1 13.1 5.1L11.6 9L15.2 12Z"), title: "Bursts" },
  // A card bitten; a card whole.
  hungry: { svg: cut("M4 1.6H10.8C10.4 4 12 5.8 14 5.6C13.8 7.8 15.6 9.4 17.4 9C17.6 10.6 18.6 11.4 20 11.4V22.4H4Z"), title: "Tastes the next card" },
  fed: { svg: cut("M4 1.6H20V22.4H4ZM6.6 12.4L10.8 17L17.6 8.6L15.4 6.8L10.6 12.8L8.6 10.6Z"), title: "Has had its taste" },
  // The bowl, and a bone picked clean.
  sated: { svg: cut(`M3 13H21C21 18.4 17.4 22 12 22S3 18.4 3 13Z${round(4.8, 6.6, 1.9)}${round(6, 10, 1.9)}${round(18, 2.8, 1.9)}${round(19.4, 6.2, 1.9)}`) + line("M5.6 8.2L18.6 4.6", 2.4), title: "Has eaten" },
  // A hand held up.
  late: { svg: cut("M6 12.6V5.4H8.4V11H9.4V3H11.8V11H12.8V3.6H15.2V11H16.2V6H18.6V15C18.6 19.4 15.8 22 12.2 22C9 22 7.2 20.4 5.8 17.6L2.4 12L4.6 10.4Z"), title: "Kept waiting" },
  // A shell, and the thread down its back.
  sewn: { svg: line("M12 2.2C17 2.6 20.6 6.4 20.6 12S17 21.4 12 21.8C7 21.4 3.4 17.6 3.4 12S7 2.6 12 2.2Z", 2.2) + line("M8.4 5.2L15.6 8.4L8.4 11.6L15.6 14.8L8.4 18", 2.2), title: "Sewn shut" },
  // Clasped round.
  fast: { svg: cut("M10 1.2H14V22.8H10Z") + line("M8.4 5.2H3.4V10.8H8.4M15.6 5.2H20.6V10.8H15.6M8.4 13.4H3.4V19H8.4M15.6 13.4H20.6V19H15.6", 2.4), title: "On you" },
  inYou: { svg: cut(`${round(12, 4, 3)}M4 8.4H20V22.6H4ZM12 10.4A2.6 2.6 0 1 0 12.01 10.4ZM11.2 16.6V21H12.8V16.6ZM8.8 15L6.4 19.4L8 20.2L10.2 16.2ZM15.2 15L17.6 19.4L16 20.2L13.8 16.2Z`), title: "In you" },
  // Two fists, nothing in them.
  bare: { svg: cut("M1.2 12.8H10.8V18.8H1.2ZM1.2 6H3.2V11.6H1.2ZM3.9 5.2H5.8V11.6H3.9ZM6.5 5.2H8.4V11.6H6.5ZM9.1 6H10.8V11.6H9.1ZM13.2 12.8H22.8V18.8H13.2ZM13.2 6H14.9V11.6H13.2ZM15.6 5.2H17.5V11.6H15.6ZM18.2 5.2H20.1V11.6H18.2ZM20.8 6H22.8V11.6H20.8Z"), title: "Bare hands" },
  // Where it comes down.
  leg: { svg: line("M12 4A8 8 0 1 1 11.99 4ZM12 0.8V7M12 17V23.2M0.8 12H7M17 12H23.2", 2.2) + cut(round(12, 12, 2)), title: "Where it comes down" },
  order: { svg: cut(BUBBLE + SHOUT), title: "Its order" },
  orderStill: { svg: line("M2.8 4H21.2V15H12.2L8 19.6V15H2.8Z", 2) + cut("M7 8.4H17V10.8H7Z"), title: "Its last order" },
  knees: { svg: cut(round(9.8, 4, 3)) + line("M9.8 8V15.2H17.6V22.8M9.8 14.4L7 21.2H1.4", 3.2), title: "On its knees" },
  // The same, split where she got out of it.
  toCast: { svg: cut("M0.8 10.4H4.4V7.4L9 12L4.4 16.6V13.6H0.8ZM15 2.6L14 7.4L16 11.4L13.8 15.6L15.6 21.4C11.8 19.6 10.2 16 10.2 12S11.6 4.4 15 2.6ZM18.6 2.6C22 4.4 23.4 8 23.4 12S21.8 19.6 18 21.4L16.6 16L18.8 11.4L16.8 7Z"), title: "Runs for your old shell" },
  toNext: { svg: cut(TO + EGG), title: "Runs for the next shell" },
  shellsLeft: { svg: cut([3.9, 12, 20.1].map((x) => `M${x} 5C${x + 2.6} 6.2 ${x + 3.8} 9 ${x + 3.8} 12S${x + 2.6} 17.8 ${x} 19C${x - 2.6} 17.8 ${x - 3.8} 15 ${x - 3.8} 12S${x - 2.6} 6.2 ${x} 5Z`).join("")), title: "Shells still to come" },
  // The one side of it.
  half: { svg: line("M12 3.2A8.8 8.8 0 1 1 11.99 3.2Z", 2.2) + cut("M12 2.2A9.8 9.8 0 0 0 12 21.8Z"), title: "First hit" },
  // The quarter it keeps.
  strikesFirst: { svg: line("M12 2.2C16.6 2.6 20 6.4 20 12S16.6 21.4 12 21.8C7.4 21.4 4 17.6 4 12S7.4 2.6 12 2.2Z", 2) + cut("M4.6 16H19.4C18 19.6 15.4 21.6 12 21.8C8.6 21.6 6 19.6 4.6 16ZM0.8 14H23.2V16.2H0.8Z"), title: "Strikes before it breaks" },
  // What she has done to it (mechanics/moult.ts): it is inside the cast; it strikes itself; it stands before her.
  shutIn: { svg: line("M12 2.2C17 2.6 20.6 6.4 20.6 12S17 21.4 12 21.8C7 21.4 3.4 17.6 3.4 12S7 2.6 12 2.2ZM8 4V20M12 2.4V21.6M16 4V20", 2), title: "Shut in" },
  turned: { svg: line("M5 22.4V10.6C5 6 8 3.4 11.6 3.4S18.2 6 18.2 10.6V13", 3.4) + cut("M12.8 12.2H23.6L18.2 20.4Z"), title: "Between its own legs" },
  inFront: { svg: cut(`${round(8.4, 7, 3.6)}M1.8 22.4C1.8 15.6 4.4 12 8.4 12S15 15.6 15 22.4Z`) + line("M14.2 3.4A3.2 3.2 0 1 1 14.6 9.4M16 12.6C19.8 12.8 21.8 16 21.8 22.4", 2.2), title: "Held in front" },
};
/** What waits on her (waits.ts). */
const WAITS: GlyphSet = {
  // Two stones put by, and the shell they make.
  wEyes: { svg: cut("M7 2.4A4.8 4.8 0 1 1 6.99 2.4ZM17 2.4A4.8 4.8 0 1 1 16.99 2.4ZM7 5.4A1.8 1.8 0 1 0 7.01 5.4ZM17 5.4A1.8 1.8 0 1 0 17.01 5.4ZM10.6 13.6H13.4V16.4H16.2V19.2H13.4V22H10.6V19.2H7.8V16.4H10.6Z"), title: "Put by for the next moult" },
  // Her shell off, and a cell of energy out of it; a blow that slides past, and what it adds.
  wWind: { svg: cut("M8.4 1.6C12.6 1.6 15 4.4 15 8.2L8.4 12.4L1.8 8.2C1.8 4.4 4.2 1.6 8.4 1.6Z", "M15.4 9.4L22.2 13.2V19.4L15.4 23.2L8.6 19.4V13.2ZM15.4 12.2L11 14.6V18L15.4 20.4L19.8 18V14.6Z"), title: "Get My Wind Back" },
  wMissed: { svg: cut("M1.6 3.4H12.4V6H1.6ZM4.2 8H14.4V10.6H4.2ZM15 1.2L22.6 7L15 12.8L17 7Z", "M10.8 14H13.6V16.8H16.4V19.6H13.6V22.4H10.8V19.6H8V16.8H10.8Z"), title: "Missed Me" },
  // One blow and its fellow.
  wAgain: { svg: cut("M3 3L12.4 12L3 21V15.8L6.8 12L3 8.2ZM11.6 3L21 12L11.6 21V15.8L15.4 12L11.6 8.2Z"), title: "And again" },
  wTwice: { svg: cut("M5.4 2L10.6 7.2L7.8 21.6H3L5.6 9ZM15.4 2L20.6 7.2L17.8 21.6H13L15.6 9Z"), title: "More hits" },
  wBetter: { svg: cut("M3 20L10.4 12.6L13.2 15.4L5.8 22.8ZM12 11L14.8 13.8L21.8 8.6L20.2 2.2L15.6 4.2Z") + line("M9 9.4L16.4 16.8", 1.8), title: "A limb instead" },
  wRope: { svg: line("M4 4C10 4 4 12 10 12S14 20 20 20M9 4C15 4 9 12 15 12S15 4 20 4M4 20C8 20 8 16 9 14", 2.2), title: "Tied to the old shell" },
  wBed: { svg: cut("M1.4 4.4H4.4V13.4H22.6V21H19.6V17.8H4.4V21H1.4Z", "M6 8H12.8V12H6Z"), title: "Camp Bed" },
  wBoundless: { svg: line("M12 12C9.6 7.6 3 7 3 12S9.6 16.4 12 12S21 7 21 12S14.4 16.4 12 12Z", 2.8), title: "No end to it" },
  wNext: { svg: cut("M3 3H9V6H6V18H9V21H3ZM10.4 9.8H15.4V6L21.6 12L15.4 18V14.2H10.4Z"), title: "Still to come" },
  wDue: { svg: cut("M12 1.8L22.6 21H1.4ZM10.8 8V15H13.2V8ZM10.8 16.6V19H13.2V16.6Z"), title: "Waited long enough" },
  wOwed: { svg: line("M12 3A9 9 0 1 1 11.99 3Z", 2.4) + cut("M10.8 7H13.2V11.6L16.6 13.8L15.4 15.8L10.8 13Z"), title: "It can wait" },
  wChin: { svg: cut("M12 1.6L20.6 4.6V11C20.6 16.4 17.4 20.4 12 22.8C6.6 20.4 3.4 16.4 3.4 11V4.6ZM12 4.4L6 6.4V11C6 15 8.2 17.8 12 20Z") + line("M2 22L22 2", 2), title: "Chin out" },
  wTight: { svg: cut("M1.6 9.8H6V6.4L11 12L6 17.6V14.2H1.6ZM22.4 9.8H18V6.4L13 12L18 17.6V14.2H22.4Z"), title: "Too tight" },
  wHeld: { svg: cut("M5 2.4H19V10.6C19 14 16.6 16 13.4 16.2V21.6H10.6V16.2C7.4 16 5 14 5 10.6ZM8 5.2V10.6C8 12.4 9.6 13.4 12 13.4S16 12.4 16 10.6V5.2Z"), title: "Held on to" },
};

/** The same thing done or standing, by another name: the state is its rule's own number. */
const SAME: Readonly<Record<string, string>> = {
  bodiesLeft: "bodies", ballTo: "ball", pairsLeft: "pairs", named: "measures", toNext: "carries", loosens: "carries", grave: "buries", ways: "either", on: "stays", headless: "walks", eggs: "broods", count: "knocks", took: "robs", red: "cooks", loaded: "loads", next: "wNext", again: "wTwice", both: "wAgain", rested: "late", keeps: "strikesFirst", primed: "lit", atFirst: "hair", worst: "heads", handed: "offers", sewnOn: "barbers",
};
const ALL: GlyphSet = { ...RULES, ...STATES, ...WAITS };
/** Each mark there is, once (tools/outlines.mjs --marks). */
export const MARKED: readonly string[] = Object.keys(ALL);
export const TRAIT_MARKS: GlyphSet = { ...ALL, ...Object.fromEntries(Object.entries(SAME).map(([id, of]) => [id, ALL[of]!])) };
