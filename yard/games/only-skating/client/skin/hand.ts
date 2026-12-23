/**
 * The hand the zine is written in, stroke by stroke: each letter's advance, and its path in a box about 45 tall. The
 * zine's pages are written with it (zine.ts), and so is the DON'T on the gods' gifts (offer.tsx), which is that same
 * page's warning: one hand, wherever somebody warns her.
 */
export const HAND: Readonly<Record<string, readonly [number, string]>> = {
  D:[32,'M4 2Q1 19 3 47M0 6C34-14 45 34 2 46'],
  O:[34,'M20 4C3-3 -7 47 12 46C33 46 39-6 15 3'],
  N:[34,'M1 46L5 1L27 45L31-3'], "'":[10,'M7-3L3 10'],
  T:[32,'M0 4L33 0M18 2L12 48'],
  ' ':[22,''],
  t:[18,'M10 7Q-3 61 19 38M0 21L21 18'],
  h:[26,'M5 0L1 45Q10 18 17 23C25 28 9 54 28 39'],
  e:[21,'M0 35C23 34 18 13 6 26Q-10 55 23 38'],
  C:[33,'M29 12C33-10 3 4 2 33Q1 56 32 35'],
  a:[23,'M17 26Q4 13 1 40Q3 55 18 26Q12 51 25 38'],
  r:[21,'M3 23L1 45Q11 15 20 26'],
  v:[22,'M1 24Q2 68 19 23Q18 35 26 26'],
  S:[30,'M26 10C31-10 0 6 5 16S49 39 4 47L0 42'],
  c:[20,'M15 30C18 11 -7 39 5 45Q12 48 22 37'],
  b:[24,'M7 0L1 43C10 13 27 17 17 38Q13 46 3 45L25 39'],
  K:[34,'M6 2L1 47M32-2L4 26L32 47'],
  i:[12,'M4 25Q-3 53 14 39M6 12l2 -3'],
  k:[25,'M8 0L1 46M22 23L4 35L23 44'],
  u:[26,'M4 22Q-4 49 11 45Q21 41 23 22L20 43L27 45'], f:[17,'M19 4C8-7 7 14 6 60M-1 24L17 21']
};
