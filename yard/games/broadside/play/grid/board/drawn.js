// drawn.js: the drawings of the signs (icons.js), 32 by 32, in two tones: a is the lit plane, b the one in shadow, c a hole. What they are colored with, hers or his, on the dark or on a pale plate, stands in icons.css.
const at = (x, y, inner, more = '') => `<g transform="translate(${x} ${y})${more}">${inner}</g>`, p = (cls, d) => `<path class="${cls}" d="${d}"/>`
const DART = (cls, k = 1) => p(cls, `M0 ${-9 * k}L${18 * k} 0L0 ${9 * k}L${4 * k} 0Z`) // a small ship of hers, bow to the right
const CARD = (cls) => p(cls, 'M-8 -12H8V12H-8Z')
export const DRAWN = {
  hull: p('a', 'M2 8H7V16H2ZM9.5 8H14.5V16H9.5ZM17 8H22V16H17ZM24.500 9L31 16H24.500Z') + p('b', 'M2 16H7V24H2ZM9.5 16H14.5V24H9.5ZM17 16H22V24H17ZM24.500 16H31L24.500 23Z'),
  torn: '<g fill="none" stroke="var(--a)" stroke-width="3.6"><path d="M12 4.500A12 12 0 0 0 7 25L10.500 22"/><path d="M20 27.500A12 12 0 0 0 25 7L21.500 10"/></g>', // the ring of what she will lose, in two (signs.js, torn)
  steel: p('a', 'M8 7H19V30H8Z') + p('b', 'M8 7L13 2H24L19 7ZM19 7L24 2V25L19 30Z'),
  hour: p('a', 'M6 2H26V6L18 16H14L6 6Z') + p('b', 'M14 16H18L26 26V30H6V26Z'),
  turn: p('a', 'M14 3H24L18 29H8Z'),
  left: p('b', 'M2 15H15V29H2Z') + p('a', 'M12 7H22V1.500L31 11L22 20.500V15H12Z'), // a thing, and she goes on past it
  won: p('b', 'M3 5H7.500V27H3ZM10 5H14.500V27H10ZM17 5H21.500V27H17ZM24 5H28.500V27H24Z') + p('a', 'M0 21L30 6L32 10L2 25Z'), // a tally
  order: p('a', 'M16 4A12 12 0 1 1 15.99 4Z'),
  out: p('b', 'M2 3H9V9H7V23H9V29H2Z') + at(12, 16, DART('a')),
  draw: p('a', 'M7 2H25V21H7Z') + p('b', 'M7 23H25V25.500H7ZM7 27.500H25V30H7Z'),
  used: at(12, 17, CARD('b'), ' rotate(-28)') + at(20, 15, CARD('a'), ' rotate(14)'),
  card: p('a', 'M7 2H25V30H7ZM11 6V16H21V6Z'),
  three: p('b', 'M1 10H9V28H1ZM23 10H31V28H23Z') + p('a', 'M11 3H21V25H11Z'),
  part: p('a', 'M10 3H22L30 16H22A6 6 0 0 0 10 16H2Z') + p('b', 'M2 16H10A6 6 0 0 0 22 16H30L22 29H10Z'),
  load: p('b', 'M16 3.500A13.5 13.5 0 1 0 29.500 17H26A10 10 0 1 1 16 7Z') + p('a', 'M15 0.500L23 5.250L15 10ZM12.500 16Q12.500 11.500 16 9.500Q19.500 11.500 19.500 16V24H12.500Z'), // a shell, and round again
  fuel: p('a', 'M10 2H18V7H10ZM6 9H22V30H6Z') + p('b', 'M22 9L27 13V26L22 30Z'),
  armor: p('b', 'M2 3H11L14 7V25L11 29H2Z') + p('a', 'M16 5H20L22 9V23L20 27H16ZM25 7H28L30 10V22L28 25H25Z'),
  closed: p('a', 'M3 5H14.5V11L11.500 14L14.500 17V27H9L3 21Z') + p('b', 'M29 5H17.500V11L14.500 14L17.500 17V27H23L29 21Z'), // two plates that meet, with the seam down the middle: it is shut
  coming: p('a', 'M2 6H7V12.500H2ZM9.5 6H14.5V12.500H9.5ZM17 6H22V12.500H17ZM24.500 7L29 12.500H24.500Z') + p('b', 'M2 19.500H7V26H2ZM9.5 19.500H14.5V26H9.5ZM17 19.500H22V26H17ZM24.500 19.500H29L24.500 25Z'), // her hull again, in dashes: dashed is the turn after this one, here as on the board (an arrow that fell was read as armor: the lead, 2026-12-23)
  hit: p('a', 'M16 1L19 10L28 4L23 13L31 16L23 19L28 28L19 22L16 31L13 22L4 28L9 19L1 16L9 13L4 4L13 10Z'),
  breaks: p('a', 'M4 9L9 4L16 11L23 4L28 9L21 16L28 23L23 28L16 21L9 28L4 23L11 16Z'), // the cross that lies over it on the board (signs.js)
  sinkable: p('a', 'M7 12H15L13 16L15 20H7ZM18 12L25 16L18 20L16 16Z') + p('b', 'M2 2H10V6H6V10H2ZM30 2V10H26V6H22V2ZM2 30V22H6V26H10V30ZM30 30H22V26H26V22H30Z'),
  held: p('a', 'M4 5H11V10H8V13H24V10H21V5H28V11L24 17H8L4 11Z') + p('b', 'M4 15H8V19H24V15H28V21L24 27H21V22H24V20H8V22H11V27H4V21Z'),
  ball: p('b', 'M0 4L4 0L8 4L4 8ZM5 9L9 5L15 11L11 15Z') + `<path class="a" d="M20 9A11 11 0 1 1 19.990 9Z"/>` + p('c', 'M9 18.500H31V21.500H9Z'), // on two links of its chain
  ram: p('a', 'M1 9H12L20 16L12 23H1Z') + p('b', 'M22 1H30V31H22V21L25 16L22 11Z'),
  blocked: p('a', 'M2 12H11V5L21 16L11 27V20H2Z') + p('b', 'M24 2H30V30H24Z'),
  far: p('a', 'M1 12H8V6L17 16L8 26V20H1Z') + p('b', 'M18.500 13.500H22V18.500H18.500ZM23.500 13.500H27V18.500H23.500ZM28.500 4H32V28H28.500Z'), // it comes so far, and there is more to go
  full: `<path class="b" fill-rule="evenodd" d="M2 2H30V30H2ZM6 6V26H26V6Z"/>` + at(9, 16, DART('a', 0.8)), // a space with one in it
  shut: p('a', 'M2 3H14.500V11H9V21H14.500V29H2Z') + p('b', 'M17.500 3H30V29H17.500V21H23V11H17.500Z') + p('a', 'M11.500 13H20.500V19H11.500Z'),
  sleeps: p('a', 'M2 11H19V15.500L9.500 26H19V31H2V26.500L11.500 16H2Z') + p('b', 'M20 1H31V4.500L25.500 11H31V15H20V11.500L25.500 5H20Z'), // two letters Z
  waits: at(1, 16, DART('a', 0.9)) + p('b', 'M20 4H24V28H20ZM27 4H31V28H27Z'),
  sealed: p('b', 'M1 3H31V9.500H1Z') + p('a', 'M4 12H28V16H4ZM4 18.500H28V22.500H4ZM4 25H28V29H4Z'),
  early: p('a', 'M2 15H13V28H2ZM13 17H18L16 23H13Z') + p('b', 'M19 10L29 5L31 10L21 15Z'),
  stops: p('a', 'M3 2H9V30H3Z') + p('b', 'M12 16L22 6V12H30V20H22V26Z'),
  double: p('a', 'M4 6L15 16L4 26ZM17 6L28 16L17 26Z'), // as the two points before each of theirs on the board (still.js)
  leaves: p('b', 'M2 2H15V7H7V25H15V30H2Z') + p('a', 'M10 12H19V5L31 16L19 27V20H10Z'),
  comes: p('b', 'M2 2H12V7H7V25H12V30H2Z') + p('a', 'M31 12H22V5L10 16L22 27V20H31Z'),
  beaten: at(0, -2, p('a', 'M0 6H5.500V14H0ZM8 6H13.500V14H8Z') + p('b', 'M0 14H5.500V22H0ZM8 14H13.500V22H8Z')) + at(0.5, 5, p('a', 'M16 6H21.500V14H16ZM24 6L32 14H24Z') + p('b', 'M16 14H21.500V22H16ZM24 14H32L24 22Z'), ' rotate(20 22 14)'), // the hull of the first sign, broken in two, and its front goes down (the lead, 2026-12-24: "it reads as nothing")
  idle: `<path class="b" fill-rule="evenodd" d="M16 2A14 14 0 1 1 15.990 2ZM16 6A10 10 0 1 0 16.010 6Z"/>` + at(11, 16, DART('a', 0.68)),
  rock: p('a', 'M3 18L9 6L20 3L16 14Z') + p('b', 'M20 3L29 11L27 23L15 30L5 26L3 18L16 14Z'),
  push: at(1, 16, DART('b', 0.8)) + p('a', 'M17 5H23V27H17ZM25 11L31 16L25 21Z'),
  steals: p('a', 'M3 19V13A13 13 0 0 1 29 13V19H21V13A5 5 0 0 0 11 13V19Z') + p('b', 'M3 21H11V24H21V21H29V31H3Z'),
  board: p('b', 'M2 6H20L30 16L20 26H2Z') + p('a', 'M8 11H14V8L22 16L14 24V21H8Z'),
  mend: p('a', 'M11 2H21V11H30V16H2V11H11Z') + p('b', 'M2 16H30V21H21V30H11V21H2Z'),
  refit: p('a', 'M7 2H25V30H7ZM13.500 8.500V13.500H8.500V18.500H13.500V23.500H18.500V18.500H23.500V13.500H18.500V8.500Z'), // a card with the + that it gets. It was a card cut in two, and that reads as a card that is gone (strike)
  strike: p('b', 'M7 2H25V9L7 27ZM25 15V30H10Z') + p('a', 'M27 2L31 6L6 31L2 27Z'),
  jammed: p('a', 'M7 2H25V30H7ZM10 10L13.500 16L10 22L12.500 24.500L16 18.500L19.500 24.500L22 22L18.500 16L22 10L19.500 7.500L16 13.500L12.500 7.500Z'),
  build: at(3, 21, DART('b')) + p('a', 'M20 1H25V6H30V11H25V16H20V11H15V6H20Z'),
  lost: at(7, 16, DART('b', 1.2)) + p('a', 'M4 2L30 26L26 30L1 6Z'),
  tailed: p('b', 'M12 8H22L31 16L22 24H12Z') + p('a', 'M1 10L10 16L1 22L3 16Z'),
  unseen: p('a', 'M7 4H21L26 9V16L19 20V22H13V16L20 13V10H7Z') + p('b', 'M13 25H19V31H13Z'),
  whole: p('a', 'M2 8H22L31 16H2Z') + p('b', 'M2 16H31L22 24H2Z'),
  nothing: `<path class="b" fill-rule="evenodd" d="M16 3A13 13 0 1 1 15.990 3ZM16 8A8 8 0 1 0 16.010 8Z"/>`,
  swap: p('a', 'M2 8H18V3L30 11L18 19V14H2Z') + p('b', 'M30 19V24H14V29L4 22L14 15V19Z'),
  captain: p('a', 'M0 16L7 8H29V11H32V16Z') + p('b', 'M0 16H32V21H29V24H7Z') + p('c', 'M10 8H14V12H10ZM17 8H21V12H17ZM23 8H27V12H23ZM10 20H14V24H10ZM17 20H21V24H17ZM23 20H27V24H23Z'),
  bay: p('b', 'M1 19H9V27H23V19H31V31H1Z') + p('a', 'M13 1H19V11H25L16 22L7 11H13Z'),
  bow: p('b', 'M1 19H6V27H16V19H22L31 25L22 31H1Z') + p('a', 'M8.500 3H13.500V11H18L11 20L4 11H8.500ZM24 6H29V12H31.500L26.500 19L21.500 12H24Z'),
  lay: p('b', 'M1 21H9V28H23V21H31V31H1Z') + p('a', 'M12.500 13H19.500V25H12.500ZM12.500 7H19.500V10.500H12.500ZM12.500 1H19.500V4.500H12.500Z'),
  foe: p('b', 'M2 2H10V6H6V10H2ZM30 2V10H26V6H22V2ZM2 30V22H6V26H10V30ZM30 30H22V26H26V22H30Z') + at(24, 16, DART('a', 0.9), ' scale(-1 1)'),
  stop: p('b', 'M4 14.5H28V17.5H4Z') + p('a', 'M5 11.5A4.500 4.500 0 1 1 4.990 11.500ZM16 11.500A4.500 4.500 0 1 1 15.990 11.500ZM27 11.500A4.500 4.500 0 1 1 26.990 11.500Z'),
  // the corner of every page (corner.js): three stops and the ways between them, an open book, three strokes; before those the horn that all sound is switched by, and the same struck through
  map: p('b', 'M4 25L15 9.500L18 7.500L28.500 20L26 22.500L16.500 11.500L7 26.500Z') + p('a', 'M5.500 19.500A5.500 5.500 0 1 1 5.490 19.500ZM16 2.500A5.500 5.500 0 1 1 15.990 2.500ZM26.500 15.500A5.500 5.500 0 1 1 26.490 15.500Z'),
  wiki: p('a', 'M1 5C6 3 11.500 3.500 15 7V28C11.500 24.500 6 24 1 26Z') + p('b', 'M31 5C26 3 20.500 3.500 17 7V28C20.500 24.500 26 24 31 26Z'),
  sound: p('b', 'M1 11H8V21H1Z') + p('a', 'M9.500 10.500L18 3V29L9.500 21.500ZM21 10.500H24V21.500H21ZM26.500 6H29.500V26H26.500Z'),
  mute: p('b', 'M1 11H8V21H1Z') + p('a', 'M9.500 10.500L18 3V29L9.500 21.500Z') + '<path d="M4 3L29 28" fill="none" stroke="#ff5b6b" stroke-width="4.6"/>',
  menu: p('a', 'M3 5H29V10H3ZM3 13.500H29V18.500H3ZM3 22H29V27H3Z'),
  go: p('a', 'M3 13H23V8L29 16L23 24V19H3Z') + p('b', 'M3 17H23V24H3Z') + p('c', 'M8 11H11V14H8ZM13 11H16V14H13ZM18 11H21V14H18Z'),
  arm: p('b', 'M1 13H13V19H1Z') + p('a', 'M13 2H18V30H13ZM18 3H29V6.500H18ZM18 10.500H29V14H18ZM18 18H29V21.500H18ZM18 25.500H29V29H18Z'),
  winds: p('b', 'M1 4H6V28H1ZM26 4H31V28H26Z') + p('a', 'M7 13.500H9V8L15 16L9 24V18.500H7ZM25 13.500H23V8L17 16L23 24V18.500H25Z'),
  alone: p('b', 'M1 10H6V22H1ZM8 10H13V22H8Z') + p('a', 'M15 3H18.500V29H15Z') + p('b', 'M20.500 10H25V22H20.500ZM26.500 10L31.500 16L26.500 22Z'), // the hull of the first sign and the wall at half of it
  halves: p('b', 'M1 7H12L15 12L11 17L15 25H1Z') + p('a', 'M17 7H24L31 16L24 25H19L15 17L19 12Z'),
  half: p('b', 'M1 6H7V11H1ZM1 13.500H7V18.500H1ZM1 21H7V26H1Z') + p('a', 'M9 5H20L26 16L20 27H9Z'),
  charge: p('b', 'M1 6H8V26H1ZM27 3H31V29H27Z') + p('a', 'M10 12.500H16V6L26 16L16 26V19.500H10Z'),
  ices: p('b', 'M3 3H14V14H3ZM3 18H14V29H3Z') + p('a', 'M31 13H25V8L17 16L25 24V19H31Z'),
  falls: p('b', 'M1 13H7V19H1ZM10 13H14V19H10Z') + p('a', 'M16 13H20V7L30 16L20 25V19H16Z'),
  her: p('b', 'M1 18H22L31 24L22 30H1Z') + p('a', 'M11 1H17V7H22L14 16L6 7H11Z'),
  swing: p('a', 'M4 30C4 16 10 10 19 9V2L31 13L19 24V17C14 17 11 21 11 30Z'),
  gun: p('b', 'M1 8H15V24H1Z') + p('a', 'M12 11H26V9H31V15H12ZM12 17H31V23H26V21H12Z'),
  guns: p('b', 'M1 2H10V10H1ZM1 12H10V20H1ZM1 22H10V30H1Z') + p('a', 'M8 4H31V8H8ZM8 14H31V18H8ZM8 24H31V28H8Z'),
  around: p('b', 'M10 11H19L24 16L19 21H10Z') + p('a', 'M8 11V21L1 16ZM10 9H20L15 1ZM10 23H20L15 31ZM26 11V21L32 16Z'),
  scrap: p('a', 'M15 1H31V11H11Z') + p('b', 'M18 14H31V17H29V22H31V25H15V22H18V17H18ZM21 17V22H26V17Z') + p('a', 'M2 17L11 15L14 21L8 29L1 26Z'),
  seam: p('b', 'M2 4H14L10 12L16 18L11 28H2Z') + p('a', 'M19 4H30V28H16L21 18L15 12Z'),
  craft: at(12, 7, DART('a', 0.78)) + at(3, 16, DART('a', 0.78)) + at(12, 25, DART('b', 0.78)),
  escort: p('a', 'M1 9H19L31 16H1Z') + p('b', 'M1 16H31L19 23H1Z') + p('c', 'M8 12H15V20H8Z'),
  ordnance: p('a', 'M16 1L16 31H9V25L5 29V20L9 16V10Z') + p('b', 'M16 1L23 10V16L27 20V29L23 25V31H16Z'),
  plain: p('a', 'M16 11L28 21V27L16 17L4 27V21Z'),
  uncommon: p('a', 'M16 5L28 15V21L16 11L4 21V15Z') + p('b', 'M16 14L28 24V30L16 20L4 30V24Z'),
  rare: p('a', 'M16 1L28 10V15L16 6L4 15V10Z') + p('b', 'M16 9L28 18V23L16 14L4 23V18Z') + p('a', 'M16 17L28 26V31L16 22L4 31V26Z'),
}
