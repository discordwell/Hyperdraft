// The things of the places, small: what a fight's sentence folds into (docs/yard/only-skating/signs.md). Each is the thing
// its place has on the stage (mechanics/line/spots*.ts `thing`), as an SVG body in a 24-unit box, drawn flat like the
// client's other glyphs: one shape in the current colour, holes where the dark shows, no ink of its own. So a sign is
// paper while it waits and wakes in the colour the ring on the stage wakes in. Two inks are not the current colour, as
// everywhere in the game: the red of a sign that forbids, and her own verdigris on her health.

import { icons } from "./flat.ts";
import { SIGN_RED } from "./palette.ts";

const F = (d: string): string => `<path fill-rule="evenodd" d="${d}" fill="currentColor"/>`;
const P = (d: string, w = 2, ink = "currentColor"): string => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const O = (x: number, y: number, r: number, w = 2.2, ink = "currentColor"): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${ink}" stroke-width="${w}"/>`;
const E = (x: number, y: number, rx: number, ry: number, w = 2): string => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;
const D = (x: number, y: number, r: number): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`;
/** A piece drawn round its own middle, set down at a point, turned and sized. */
const T = (piece: string, x: number, y: number, turn = 0, k = 1): string => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${piece}</g>`;

/** A skateboard side-on, as the client's glyphs have it. */
const board = (y: number): string => P(`M4 ${y - 1.5}q1 1.5 3 1.5h10q2 0 3-1.5`, 2.2) + D(8, y + 2.6, 1.8) + D(16, y + 2.6, 1.8);
const helmet = F("M-5 .8a5 5 0 0 1 10 0Z") + P("M-6.4 1.9h12.8", 2.1);
const bell = F("M12 2a1.9 1.9 0 0 1 1.9 1.9v.6c3.2.9 5 3.6 5 7.200v3.900l2.100 2.800H3l2.100-2.800v-3.900c0-3.600 1.800-6.300 5-7.200v-.6A1.900 1.900 0 0 1 12 2Z") + D(12, 20.700, 2.100);
const pot = F("M-5-2.300h10v3.600a2.200 2.200 0 0 1-2.200 2.200h-5.600a2.200 2.200 0 0 1-2.200-2.200Z") + P("M-6-3.100h12", 1.500) + P("M-5.400-.900q-2.300.2-2 2.200M5.400-.900q2.300.2 2 2.200", 1.300);
const stone = F("M-1.700-1.700h3.400v3.400h-3.400Z");


/** The rim of the Huntsman's net, in the 24-unit box, thrown wide and hanging between its corners; and its cords. */
export const NET_RIM = "M2.500 2.500Q12 5.500 21.500 2.500Q18.500 12 21.500 21.500Q12 18.500 2.500 21.500Q5.500 12 2.500 2.500";
const NET_CORDS = "M2.500 2.500Q12 6.500 21.500 2.500Q17.500 12 21.500 21.500Q12 17.500 2.500 21.500Q6.500 12 2.500 2.500M8.700 4.500Q10.200 12 8.700 19.500M15.300 4.500Q13.800 12 15.300 19.500M4.500 8.700Q12 10.200 19.500 8.700M4.500 15.300Q12 13.800 19.500 15.300";

/** Every thing by the name its place gives it. */
export const THINGS = {
  // ---- Act 1 ----
  /** The back two's helmets, going down the stair without them. */
  helmets: F("M1 23V12.500h5v3.700h5v3.700h5V23Z") + T(helmet, 9.800, 7.600, 14) + T(helmet, 18.300, 14.800, 38, 0.800),
  /** A Wright's barrow, heaped with wheels. */
  pram: O(7.600, 6.900, 2.900, 2.200) + O(13.700, 6.900, 2.900, 2.200) + D(10.700, 2.700, 1.900) + F("M2.600 11h15.200l-2.600 6.600H6.400Z") + P("M16.800 12.300L23 10.700", 2.200) + P("M14.300 17.600l1.700 4.600", 2.200) + O(5.600, 19.900, 2.600, 2.200),
  bell,
  /** The press gang's doors, and the Pay Wagon's, open. */
  doors: P("M2.500 2.400h19", 2.200) + F("M3 4.200l6.400 2.400v14L3 23ZM4.800 8.200v4.600l2.800.7V9.200Z") + F("M21 4.200l-6.400 2.400v14L21 23ZM19.200 8.200v4.600l-2.800.7V9.200Z"),
  /** The Gatehouse Clock's dial, with its one hand. */
  hour: F("M12 1a11 11 0 1 0 0 22a11 11 0 1 0 0-22ZM12 3.200a8.800 8.800 0 1 1 0 17.600a8.800 8.800 0 1 1 0-17.600Z") + P("M12 4.800v1.400M12 17.800v1.400M4.800 12h1.400M17.800 12h1.400", 1.700) + D(12, 12, 2.300) + F("M10.660 11.330L13.340 12.670L16.100 7.150L17.440 7.820L16.800 3.900L13.150 5.670L14.440 6.320Z"),
  /** The Giant's two hammers, each on its own side. */
  hammers: F("M1 3h9v6.500H1ZM14 3h9v6.500h-9Z") + P("M5.500 9.500L8.200 21.500M18.500 9.500L15.800 21.500", 2.300),
  /** A stair seen from its foot. */
  steps: F("M9 3.600h6v2.800H9ZM7.300 8.100h9.400v2.800H7.300ZM5.600 12.600h12.800v2.800H5.600ZM3.900 17.100h16.200v3.200H3.900Z"),
  /** Three flights, each higher. */
  flight: F("M1.5 21.500v-5.500h7V10.500h7V4.500h7v17Z"),
  wheels: P("M2.500 3h19", 2.200) + P("M7 3.400v5M17 3.400v7.600", 1.600) + O(7, 12.500, 3.700, 2.400) + D(7, 12.500, 1.200) + O(17, 15.800, 4.300, 2.600) + D(17, 15.800, 1.300),
  /** The great wheel on the work table: rim, hub and six spokes. With half of them out, as it stands there, two were the hands of the Gatehouse Clock's dial (`hour`). */
  wheel: O(12, 12, 9.300, 3) + D(12, 12, 3.200) + P("M4 12h16M8 5.070L16 18.930M16 5.070L8 18.930", 2),
  poster: F("M4.500 2h15v20h-15ZM12 4.800a3.300 3.300 0 1 0 0 6.600a3.300 3.300 0 1 0 0-6.600ZM6.900 16.600c.3-3 2.500-4.200 5.100-4.200s4.800 1.200 5.100 4.200ZM7 18.200h10v1.800H7Z"),
  /** A bell off its yoke, on its way down. */
  "great-bell": T(bell, 2.400, 4.600, 0, 0.800) + P("M12 1v2.600", 1.900) + P("M4.200 2.500v5.500M19.800 2.500v5.500", 1.900) + P("M1.600 22.400l2-1.600M22.400 22.400l-2-1.600", 1.800),
  windows: F("M4 2h16v17.200H4ZM6.200 4.200v5.400h4.700V4.200ZM13.100 4.200v5.400h4.700V4.200ZM6.200 11.700v5.300h4.700v-5.300ZM13.100 11.700v5.300h4.700v-5.300Z") + F("M2.400 20.300h19.200v2.200H2.400Z"),
  scales: P("M12 3v17.500M7.500 21.500h9M3.800 5l16.400 2.600", 2.100) + P("M4.300 5.600L1.900 12.400M4.300 5.600l2.400 6.800M19.700 8L17.300 15M19.700 8l2.400 7", 1.300) + F("M.8 12.200h7a3.500 3.500 0 0 1-7 0ZM16.200 14.800h7a3.500 3.500 0 0 1-7 0Z"),
  tram: F("M7 4.700h10a2.600 2.600 0 0 1 2.600 2.600v9.900a2.200 2.200 0 0 1-2.200 2.200H6.600a2.200 2.200 0 0 1-2.200-2.200V7.300A2.600 2.600 0 0 1 7 4.700ZM6.800 7.500v5h10.400v-5ZM12 14.300a1.700 1.700 0 1 0 0 3.400a1.700 1.700 0 1 0 0-3.400Z") + P("M8.500 1.500h7M12 1.700v2.800", 1.800) + P("M7.400 20.400l-2 2.400M16.600 20.400l2 2.400", 2),
  /** Her board, and her board in the marble under it. */
  reflection: board(7) + P("M1.500 12.500h21", 1.500) + `<g transform="matrix(1 0 0 -1 0 25)" opacity=".5">${board(7)}</g>`,
  /** A knob screwed on a ledge so that nobody can grind it, and one that has come off. */
  stopper: F("M1.500 16.800h21v5h-21Z") + F("M3.600 13h3.600v3.800H3.600ZM10 13h3.600v3.800H10Z") + T(F("M-2.100-2.100h4.200v4.200h-4.200Z"), 18.600, 6.600, 28) + P("M12.600 10.400l2.200-1.500M12 7l2.700-.4", 1.600),
  /** A man of stone with no head, and the head at his foot. */
  statue: F("M4.600 18h12.800v4.600H4.600Z") + T(F("M-3.300-7.400h6.600l3.200 1.200-1 5.400-2.300-.4.1 1.700 1.300 7.300h-3L0 2.800l-1.600 5h-3L-3.300.5l.1-1.700-2.300.4-1-5.400Z") + F("M-1.300-9.600h2.600v2.600h-2.600Z"), 10.800, 10, -8) + D(20.300, 20.200, 2.400),
  /** The broken end of a bridge's wall, its stones going down. */
  parapet: F("M1 21.500V6.500h4v3.200h3.200V6.500h4v4l2.600 2.300-1.700 2.700 2.100 2.500-1.400 3.500Z") + T(stone, 18.400, 11.200, 18) + T(stone, 20.800, 16.600, 50, 0.900) + T(stone, 17.800, 20.200, 8, 0.800),
  bones: P("M7.500 16.500l9-9", 3.400) + D(5, 16.300, 2.400) + D(7.700, 19, 2.400) + D(16.300, 5, 2.400) + D(19, 7.700, 2.400),
  /** The Waiting Room's bench: two who still sit there, and one who has fallen in on himself. */
  rules: D(5.400, 6.200, 2.500) + D(12.400, 6.200, 2.500) + F("M2.300 16v-3.800a3.100 3.100 0 0 1 6.200 0V16ZM9.300 16v-3.800a3.100 3.100 0 0 1 6.200 0V16Z") + F("M16.200 16q3-5 6 0Z") + F("M1 17h22v2.400H1Z") + P("M4 19.500v3M20 19.500v3", 2.200),
  /** Two out of three pillars: the third is gone, and dust hangs where it stood. */
  lamp: F("M1 1.500h6.400v2.300H1ZM2.100 4.700h4.200v14.600H2.100ZM1 20.200h6.400v2.300H1ZM8.800 1.500h6.400v2.300H8.800ZM9.900 4.700h4.200v14.600H9.900ZM8.800 20.200h6.400v2.300H8.800Z") + F("M16.600 1.500H23v2.300h-6.400ZM16.600 20.200H23v2.300h-6.400Z") + D(18.600, 8, 1.100) + D(21, 11.200, .9) + D(18.300, 14.300, .9) + D(20.800, 16.900, 1.100),
  /** The Great No's sign on its post. */
  signs: P("M12 15.500v7.300", 2.400) + O(12, 8.600, 6.800, 2.700, SIGN_RED) + P("M7.300 3.900l9.400 9.400", 2.700, SIGN_RED),
  // ---- Act 2 ----
  /** The Greedygut dragged on his stomach, and the track he leaves. */
  furrow: D(17.600, 9.200, 2.600) + P("M15 12L8.600 14.600", 4.200) + P("M8 14.400L3.600 13.600M8.400 15.400L4.600 17.600", 2.200) + P("M16.600 12.200L22.600 13.400", 2.200) + P("M1.500 21.200h21", 2.200) + P("M1.200 10.600h3.600M2.400 7.400h4.400", 1.600),
  /** Three holes, one behind another. */
  holes: E(7.300, 17.200, 6, 3.500, 2.500) + E(14.700, 9.900, 4.300, 2.400, 2.200) + E(20, 4.300, 2.800, 1.500, 1.900),
  stamp: F("M12 1.600a3.700 3.700 0 0 1 3.700 3.700c0 2.500-1.800 3.300-1.500 6.100h4.600a1.800 1.800 0 0 1 1.800 1.800v3.600H3.400v-3.600a1.800 1.800 0 0 1 1.800-1.800h4.600c.3-2.800-1.500-3.600-1.500-6.100A3.700 3.700 0 0 1 12 1.600Z") + P("M4.600 21h14.800", 2.300),
  /** The pages on the counter. */
  forms: P("M8 2.500h12v15.500", 1.900) + F("M3.500 5.600h13.200V22H3.500ZM5.900 8.800v1.700h8.400V8.800ZM5.900 12.400v1.700h8.400v-1.700ZM5.900 16v1.700h5V16Z"),
  /** The rim of the crater, hung on its chains. */
  chains: E(4.800, 3.600, 1.600, 2.500, 1.600) + E(4.800, 9.600, 1.600, 2.500, 1.600) + E(19.200, 3.600, 1.600, 2.500, 1.600) + E(19.200, 9.600, 1.600, 2.500, 1.600) + F("M1.200 13.800h21.600l-4 7.700H5.200Z"),
  /** A piece of the park, taken: a halfpipe on a hook. */
  hung: P("M12 1v5", 2) + P("M4.200 11.500 12 6l7.800 5.500", 1.700) + F("M2 11h4.200c0 4 2.300 6.200 5.800 6.200s5.800-2.200 5.800-6.200H22v11H2Z"),
  /** The man over the gun who never came down, lying in the air. */
  floater: D(4.300, 7.600, 2.500) + P("M8.600 8h6", 4.200) + P("M14.600 7.200l7.400-1M14.600 9l6.500 1.300", 2.200) + P("M10 9.800l1.300 5", 2) + E(12, 20.800, 8, 1.500, 1.700),
  /** O, W, E. */
  letters: P("M1.800 9.300a2.200 2.200 0 0 1 4.400 0v5.400a2.200 2.200 0 0 1-4.400 0Z", 2.200) + P("M8.800 7l1.500 10 1.800-6.500L13.900 17l1.500-10", 2) + P("M22.200 7h-3.900v10h3.900M18.300 12h3.200", 2.200),
  /** The lid of the gravy tank, going off like a hat, and the brick that was to hold it. */
  lid: F("M4.500 13.500h15V22h-15Z") + T(F("M-6.400 1a6.400 4.600 0 0 1 12.800 0Z") + P("M-7.200 2.300h14.400", 2.100) + F("M-2.700 -6.200h5.400V-4.100h-5.400Z"), 12.600, 7, -15) + D(5.400, 11, 1.100) + D(20.300, 10.600, 1.300),
  /** The toll's two striped poles, both up. */
  poles: F("M4.800 2h4.400v16H4.800ZM4.800 7.600l4.400-2.400v2.900l-4.400 2.400ZM4.800 13.200l4.400-2.400v2.900l-4.400 2.400Z") + F("M14.800 2h4.400v16h-4.400ZM14.800 7.600l4.400-2.400v2.900l-4.400 2.400ZM14.800 13.200l4.400-2.400v2.900l-4.400 2.400Z") + F("M3 18.800h8V22H3ZM13 18.800h8V22h-8Z"),
  shelves: P("M2.800 2v20M21.200 2v20", 2.200) + F("M3 9.600h18v2.200H3ZM3 19.200h18v2.200H3Z") + F("M5.800 4h4v5.600h-4Z") + D(15.800, 6.700, 2.800) + F("M5.600 14h5.200v5.200H5.600ZM14 13h4.200v6.200H14Z"),
  /** The light at the end of a trench. */
  daylight: F("M1 8h6v3.700H1ZM1 12.700h6v3.700H1ZM1 17.400h6v3.700H1ZM17 8h6v3.700h-6ZM17 12.700h6v3.700h-6ZM17 17.400h6v3.700h-6Z") + F("M8.200 21.100a3.800 3.800 0 0 1 7.600 0Z") + P("M12 14.600V11.500M12 6.500V3M8.800 9.500L7.400 4.800M15.200 9.500l1.400-4.700", 1.900),
  /** The washing-up, stood as high as a house. */
  pots: T(pot, 10.800, 16.800, -3, 1.250) + T(pot, 12.800, 7.600, 9, 1.250),
  /** The end of the road, and the other end of it. */
  gap: F("M.5 12h8.200l-1.700 2.300 1.300 2.200-1.100 1.500H.5ZM23.500 12h-8.200l1.500 2.500-1.400 2 1.300 1.500h6.800Z") + F("M2 18h2.600v4.500H2ZM19.400 18H22v4.500h-2.600Z") + P("M5.500 8.500Q12 1 18.200 8", 1.900) + P("M18.600 4.300l-.2 4-3.900-.5", 1.900),
/** The road's girder, with two small ones on the one end of it and a big one on the other. */
  beam: F("M.6 13.400h22.800v2.300H.6ZM.6 20.100h22.800v2.300H.6Z") + P("M2.600 15.900l3.200 4 3.200-4 3.200 4 3.200-4 3.200 4 3.200-4", 1.500) + F("M.8 11.900a2.600 3.400 0 0 1 5.200 0ZM6.800 11.900a2.600 3.400 0 0 1 5.200 0ZM15.200 11.900a4 7.200 0 0 1 8 0Z"),
  /** The Huntsman's net, thrown wide, a lead at each corner. */
  net: P(NET_CORDS, 1.700) + D(2.600, 2.600, 2.200) + D(21.400, 2.600, 2.200) + D(2.600, 21.400, 2.200) + D(21.400, 21.400, 2.200),
  /** The Cook's pot, on the boil. */
  pot: F("M2.500 9h19v2.400h-19ZM3.700 12.500h16.600a8.300 7.400 0 0 1-16.600 0Z") + P("M7.500 19.400L6 22.400M16.500 19.400l1.500 3", 2.100) + P("M8 6.600q-1.500-1.400 0-2.800t0-2.600M12.300 6.600q-1.500-1.400 0-2.800t0-2.600M16.600 6.600q-1.500-1.400 0-2.800t0-2.600", 1.600),
  /** One of the Prizefighter's two, up: he hits back. */
  fists: T(F(icons["fist"]!), 12, 11.6, 0, 0.9),
  /** The Two Brothers' girder: the one has it over his head, and the other hangs on to its end. */
  plank: P("M1.500 3.400L22.500 11.200M1 7.600L21.900 15.400", 1.900) + P("M4.300 4.700L6.100 9.200L9.400 6.700L11.200 11.200L14.500 8.700L16.300 13.200L19.600 10.700", 1.500) + D(5.200, 13, 2.200) + F("M1.900 22.800v-3.400a3.300 3.300 0 0 1 6.600 0v3.400Z") + D(19.200, 18.500, 1.900) + P("M16.400 22.300q2.800-3.300 5.600 0", 2.200),
  // ---- Act 3 ----
  /** A glass come down over a card of hers. */
  case: P("M4.800 17V9.700a7.200 7.200 0 0 1 14.400 0V17", 2) + D(12, 1.800, 1.500) + F("M9.300 7h5.400v8H9.300Z") + F("M2.500 18.400h19v3.400h-19Z"),
  /** The three locks on the dome's inner door. */
  sea: [4.300, 12, 19.700].map((x) => T(D(0, -4.200, 3.500) + F("M-1.500-3h3l2 10.500h-7Z"), x, 11)).join(""),
  /** Six white ledges. */
  ledges: F("M1.500 5.500H7v4.600H1.500ZM9.250 5.500h5.500v4.600h-5.500ZM17 5.500h5.500v4.600H17ZM1.500 13.900H7v4.600H1.500ZM9.250 13.900h5.500v4.600h-5.500ZM17 13.900h5.500v4.600H17Z"),
  /** Two brass posts and the velvet between them. */
  rope: P("M4.500 6v14.500M19.500 6v14.500", 2.200) + D(4.500, 4, 2.200) + D(19.500, 4, 2.200) + P("M4.500 8q7.500 9.500 15 0", 3) + P("M2 21.500h5M17 21.500h5", 2.300),
  /** The shadow on a sundial. */
  shadow: E(12, 16.200, 10.400, 5.200, 2) + F("M10.600 16.600V3.200l6.600 13.400Z") + P("M4.600 16.200h1.600M12 19.600v-1M7 12.900l.9.700", 1.500),
  /** The storm drain's mouth, and what comes out of it. */
  water: O(7.500, 7, 4.900, 2.500) + F("M7.500 5.400c6.500-.2 9.500 3 9.800 8.600h-4.300c-.3-3-2-4.600-5.500-4.900Z") + P("M1.500 18q2.600-3 5.250 0t5.250 0t5.250 0t5.250 0", 2.200) + P("M1.500 22q2.600-3 5.250 0t5.250 0t5.250 0t5.250 0", 1.800),
  /** A steel plate with a hole through it, and a bolt in each corner. */
  stars: F("M1.500 1.500h21v21h-21ZM4 4v2.400h2.400V4ZM17.600 4v2.400H20V4ZM4 17.600V20h2.400v-2.400ZM17.600 17.600V20H20v-2.400ZM12 5.800l1.500 3.200 3.600-1.200-1.500 3.400 3.100 1.900-3.600.9.800 3.700-3.200-2-2.300 2.900-.6-3.800-3.900.3 2.600-2.700-2.500-2.500 3.700.1Z"),
  /** Her board on a wall of iron plates. */
  frame: F("M1 1.500h6.200v9.700H1ZM1 12.800h6.200v9.700H1ZM16.800 1.500H23v9.700h-6.200ZM16.800 12.800H23v9.700h-6.200Z") + F("M9.200 4.600a2.800 2.800 0 0 1 5.600 0v14.800a2.800 2.800 0 0 1-5.600 0Z") + P("M8.600 6.600h6.800M8.600 17.400h6.800", 2.200),
  letter: F("M2 4.800h20v14.400H2ZM4.500 7l7.500 6 7.500-6Z"),
  /** The stone door at the end of the passage, open a little way. */
  number: F("M1.500 1h21v22h-3.700V4.700H5.200V23H1.500Z") + F("M6.600 6l8.200 2.200V23H6.600ZM11.600 13.800v2.600h1.700v-2.600Z"),
  /** Two magnets that push each other away. */
  paddle: [[5.900, -13], [18.100, 13]].map(([x, turn]) => T(F("M-5 2.800V-3.500a5 5 0 0 1 10 0v6.300H1.700V-3.500a1.700 1.700 0 0 0-3.400 0v6.300ZM-5 4.300h3.300v3.700H-5ZM1.700 4.300H5v3.700H1.700Z"), x!, 11.500, turn)).join(""),
  /** The pale shapes on the wall where the furniture hung. */
  shapes: `<g stroke-dasharray="2.600 2.900">${P("M3 7h8.500v13H3Z", 2)}${P("M15 7h6v6.500h-6Z", 2)}</g>` + D(7.250, 3.200, 1.300) + D(18, 3.200, 1.300),
  /** A niche in the wall with nobody in it, and a label under it with nothing on it. */
  curtain: F("M3 17.500V9.500a9 9 0 0 1 18 0v8h-4V9.500a5 5 0 0 0-10 0v8Z") + F("M1 18.300h22v5H1ZM7.500 19.700v2.200h9v-2.200Z"),
  /** The glass of a case she has ridden through: the one above with nothing in it, and a crack from top to foot. */
  pane: P("M4.800 17V9.700a7.200 7.200 0 0 1 14.400 0V17", 2) + D(12, 1.800, 1.500) + F("M2.500 18.400h19v3.400h-19Z") + P("M14.200 3.400L10.300 7.300 14.300 10 9.300 13.300 12.300 17.300M14.300 10L18.800 11.800M9.300 13.300L5.200 12.200", 1.700),
  /** The wall of names, a number after each. */
  wall: F("M2 3h20v18.500H2ZM4.600 6v1.800h8.400V6ZM15.600 6v1.800h3.800V6ZM4.600 10v1.800h6.400V10ZM15.600 10v1.800h3.800V10ZM4.600 14v1.800h9.400V14ZM15.600 14v1.800h3.800V14ZM4.600 18v1.300h7.400V18Z"),
  /** A great stone fist, on its way down. */
  hand: `<g transform="translate(11.4 12.8) rotate(215) scale(.78) translate(-12.7 -10.5)">${F("M4.2 5.4a2 2 0 0 1 4 0v4.8h-4ZM8.7 4.4a2 2 0 0 1 4 0v5.8h-4ZM13.2 4.4a2 2 0 0 1 4 0v5.8h-4ZM17.7 5.6a1.8 1.8 0 0 1 3.6 0v4.6h-3.6Z") + F("M4.2 11.2h17.1v2.6c0 2.7-1.4 4.4-3.8 5.1v7.6H8v-7.6c-2.4-.9-3.8-2.7-3.8-5.1ZM6.6 13v1.7h8V13Z")}</g>` + F("M.5 11.5l3.2 1.2-.8 2.2L0 13.8ZM11.8 20.5l1.2 3-2.3.5-.8-3.2ZM2.6 18.2l2.2 1.9-3 3.4-1.7-1.6Z"),
  /** The slab the dome rests on, with a crack in it, and what runs out of that. */
  cloth: F("M.8 3h10.800l-1.800 3.200 2.700 1.900-2.200 4.400H.8ZM14.300 3h8.900v9.500H12.700l2.300-4.700-2.700-1.900Z") + D(11.700, 15.400, 1.100) + D(10.900, 18.700, .9) + D(12.500, 21.700, 1.100),
  /** Her wheels' marks on his floor. */
  marks: P("M6.300 3h11.400l4.800 18.500h-21Z", 1.700) + P("M8 18q2.400-5.500 1.600-11.500M14 18.500q2.800-5.500 1.600-11.500", 3.200),
  /** A pool's wall going down in steps, and the way she goes. */
  deep: F("M1.500 3h7.500v5h5v5h5v5h3.500v3.800H1.500Z") + P("M19 2.200v6.600M16 6.200l3 3 3-3", 2),
  // ---- the Last Park ----
  /** Her Highness on the tip of one toe, on a slab of Scuff's Block. */
  receiver: P("M8.700 6.800Q6.300 4 8.600 1.900Q10 .9 11.300 1.500M15.300 6.800Q17.700 4 15.400 1.900Q14 .9 12.700 1.500", 1.500) + D(12, 5.200, 1.900) + F("M9.600 7.300h4.800l-.9 3.700h-3ZM3.800 11.300q8.200-1.900 16.400 0l-1 2.300q-7.200-1-14.400 0Z") + F("M11 13h2.100l-.3 5.600h-1.200ZM12.800 13l4.500 2.500-4.300 1.900-.1-1.400 1.600-.6-2-1.100Z") + F("M2 19.200h20v4.200H2Z"),
} as const;
export type SpotThing = keyof typeof THINGS;
/** What a thing is called whose key is the name of what stood there before it. */
export const THING_NAMES: Readonly<Partial<Record<SpotThing, string>>> = { rules: "Waiting", lamp: "Two out of three", pram: "Barrow", plank: "Girder", sea: "Three locks", stars: "The plates", frame: "The wall", number: "The stone door", paddle: "Two magnets", curtain: "An empty niche", pane: "The broken glass", cloth: "The slab" };

// ---- what a rule does: the marks ----------------------------------------------------------------------------------------------

/** One of the client's glyphs with the red ring struck across it, as a kind that is forbidden has (glyphs.tsx `NO`): the thing as large as the ring leaves it, for it is what tells one such sign from another. */
export const struck = (glyph: string): string => `<g transform="translate(12 12) scale(.74) translate(-12 -12)">${glyph}</g>` + O(12, 12, 10.2, 2.4, SIGN_RED) + P("M5 5l14 14", 2.2, SIGN_RED);

/** Only these marks are new; the rest are glyphs the client has (docs/yard/only-skating/signs.md, "The marks"). */
export const MARKS = {
  /** It hits them: one of them, and the blow on him. The client's own hits (`hitGlyphOf`) are all blows on her. */
  strikes: D(8, 11.300, 3.700) + F("M1.200 22.500v-1.600a5.600 5.600 0 0 1 5.600-5.600h2.400a5.600 5.600 0 0 1 5.600 5.600v1.600Z") + F("M17 .8l1.200 3.300 3.500-1.200-1.300 3.400 3.300 1.500-3.300 1.400 1.200 3.500-3.400-1.300-1.400 3.100-1.200-3.300-3.400 1 1.500-3.200-3-1.600 3.200-1.300-1-3.300 3.200 1.300Z"),
  /** The fight is over: a chequered flag. */
  over: P("M4 22.500V2.500", 2.300) + F("M5.200 3h4.200v3.600H5.200ZM13.600 3h4.200v3.600h-4.200ZM9.400 6.600h4.200v3.600H9.400ZM17.800 6.600H22v3.600h-4.200ZM5.200 10.200h4.200v3.600H5.200ZM13.600 10.200h4.200v3.600h-4.200Z") + P("M5.200 3H22v10.800H5.200", 1.300),
} as const;
