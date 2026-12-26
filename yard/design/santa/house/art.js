// Plain drawn shapes: everything stands on (0,0), front lighter, side darker.
const C = { night: "#0e1d45", deep: "#0a1431", wall: "#23407f", wall2: "#1b336a", side: "#142756", floor: "#0c1838", snow: "#f2f7ff", snow2: "#c3d5f5",
  red: "#d8344a", red2: "#99203a", green: "#2f9e6b", green2: "#1d6a4c", win: "#ffe27a", win2: "#e9bd45", ink: "#08102a", ice: "#8fb6ff", pale: "#dff0e6" };
const P = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const R = (x, y, w, h, fill, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
const O = (x, y, r, fill, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const T = (x, y, s, t, fill = C.snow, more = "") => `<text x="${x}" y="${y}" font-size="${s}" fill="${fill}" ${more}>${t}</text>`;
const G = (x, y, k, inner, more = "") => `<g transform="translate(${x} ${y}) scale(${k})" ${more}>${inner}</g>`;
const LINE = (d, stroke, w, more = "") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;

const ART = {
  santa: (gift) => P("M-34 0 L-30 -14 L-4 -14 L-4 0Z", C.ink) + P("M6 0 L6 -14 L32 -14 L38 0Z", C.ink)
    + P("M-36 -12 Q-44 -80 -20 -104 L20 -104 Q30 -80 30 -12Z", C.red) + P("M20 -104 Q48 -80 44 -12 L30 -12 Q30 -80 20 -104Z", C.red2)
    + R(-38, -20, 82, 12, C.snow, 'rx="6"') + R(-37, -58, 80, 10, C.ink) + R(-2, -61, 18, 16, C.win, 'rx="3"')
    + O(2, -118, 25, "#f0c9a8") + P("M-24 -118 Q-26 -84 4 -76 Q32 -84 28 -118 Q14 -106 2 -108 Q-12 -106 -24 -118Z", C.snow) + O(8, -122, 3.4, C.ink) + O(-8, -122, 3.4, C.ink)
    + P("M-28 -128 Q-18 -172 14 -166 Q44 -160 44 -132 Q32 -148 28 -128Z", C.red) + P("M14 -166 Q44 -160 44 -132 Q32 -148 28 -128 Q26 -150 14 -166Z", C.red2) + R(-31, -135, 62, 13, C.snow, 'rx="6"') + O(45, -128, 9, C.snow)
    + (gift ? G(-34, -26, .62, ART.gift()) : P("M-30 -88 Q-58 -70 -46 -44 L-34 -48 Q-38 -66 -20 -76Z", C.red2) + O(-41, -42, 9, C.snow)),
  gift: () => R(-34, -56, 52, 56, C.green) + P("M18 -56 L34 -66 L34 -10 L18 0Z", C.green2) + P("M-34 -56 L-18 -66 L34 -66 L18 -56Z", "#4cc18a") + R(-14, -56, 12, 56, C.snow) + P("M-14 -56 L2 -66 L14 -66 L-2 -56Z", C.snow)
    + LINE("M0 -62 Q-24 -88 -20 -68 Q-14 -62 0 -62 Q24 -92 22 -70 Q16 -62 0 -62", C.red, 6),
  walker: () => LINE("M-16 -26 L-26 0 L-38 0 M16 -26 L10 0 L-4 0", C.snow2, 9) + R(-30, -178, 56, 154, "#dbe6fb", 'rx="5"') + P("M26 -178 L42 -188 L42 -34 L26 -24Z", "#8ea6d6") + P("M-36 -178 L-2 -208 L30 -178Z", "#f2f7ff") + P("M30 -178 L-2 -208 L14 -214 L46 -188Z", "#8ea6d6")
    + O(-2, -146, 25, C.red2) + O(-2, -146, 20, C.snow) + LINE("M-2 -146 L-2 -162 M-2 -146 L8 -140", C.ink, 5) + O(-10, -152, 2.6, C.red) + O(7, -152, 2.6, C.red) + R(-18, -112, 32, 70, C.deep, 'rx="3"') + LINE("M-2 -112 L4 -70", C.win, 4) + O(5, -64, 9, C.win),
  lump: (up) => up ? P("M-78 0 Q-96 -120 -46 -176 Q-6 -208 32 -178 Q58 -120 52 0Z", "#7d63b8") + P("M32 -178 Q88 -140 84 0 L52 0 Q58 -120 32 -178Z", "#4b3780") + P("M-46 -176 L-58 -204 L-28 -188Z M10 -192 L30 -212 L36 -178Z", "#4b3780")
      + O(-28, -140, 10, C.win) + O(8, -140, 10, C.win) + O(-27, -139, 4, C.ink) + O(9, -139, 4, C.ink) + P("M-42 -108 L22 -108 L14 -92 L6 -108 L-2 -90 L-12 -108 L-22 -90 L-30 -108Z", C.snow)
      + P("M-84 -80 Q-108 -40 -92 -14 L-74 -18 Q-80 -50 -66 -80Z", "#957bd0") + LINE("M-94 -14 L-98 2 M-85 -12 L-86 4 M-76 -14 L-73 2", C.snow, 5)
    : P("M-86 0 Q-92 -56 -40 -70 Q20 -88 52 -44 Q62 -20 58 0Z", "#7d63b8") + P("M52 -44 Q86 -30 84 0 L58 0 Q62 -20 52 -44Z", "#4b3780") + P("M-66 -58 L-74 -80 L-48 -68Z", "#4b3780") + LINE("M-70 -34 Q-62 -28 -54 -34 M-42 -36 Q-34 -30 -26 -36", C.ink, 5) + LINE("M-66 -10 L-30 -10", "#4b3780", 5),
  follower: (up) => up ? LINE("M-8 -44 L-20 0 L-32 0 M10 -44 L14 0 L2 0", "#5fae86", 11) + P("M-24 -40 Q-34 -110 -14 -128 L10 -128 Q18 -90 16 -40Z", "#8fdcae") + P("M10 -128 Q34 -100 30 -40 L16 -40 Q18 -90 10 -128Z", "#4b9470")
      + LINE("M-16 -112 Q-52 -104 -72 -118 M-14 -98 Q-48 -84 -68 -92", "#8fdcae", 10) + LINE("M-72 -118 L-84 -126 M-72 -118 L-86 -114 M-68 -92 L-81 -96 M-68 -92 L-80 -84", "#8fdcae", 5)
      + P("M-34 -140 Q-36 -174 -8 -176 Q18 -174 16 -142 Q4 -124 -14 -124Z", "#8fdcae") + P("M16 -142 Q22 -168 -8 -176 Q34 -178 32 -146 Q22 -130 6 -127Z", "#4b9470") + O(-20, -152, 7, C.ink) + O(2, -152, 7, C.ink) + O(-20, -152, 2.6, C.red) + O(2, -152, 2.6, C.red) + LINE("M-20 -134 L0 -134", C.ink, 5)
    : P("M-46 0 Q-52 -50 -10 -58 Q26 -60 30 0Z", "#8fdcae") + P("M8 -56 Q46 -50 44 0 L30 0 Q30 -40 8 -56Z", "#4b9470") + O(-28, -34, 22, "#8fdcae") + LINE("M-42 -34 Q-37 -29 -32 -34 M-24 -34 Q-19 -29 -14 -34", C.ink, 4) + LINE("M-40 -8 Q-10 -20 20 -8", "#4b9470", 8),
  tap: (size) => LINE("M34 -190 L34 -150 Q34 -138 20 -138 L-2 -138", "#6f8fd1", 18) + LINE("M40 -190 L40 -146", "#41609f", 6) + LINE("M-6 -138 L-6 -120", "#6f8fd1", 16)
    + (size ? LINE("M-6 -112 L-6 -8", C.ice, 7, 'stroke-dasharray="16 12"') + `<ellipse cx="0" cy="-1" rx="${28 + size * 12}" ry="${6 + size * 1.7}" fill="${C.ice}" opacity=".85"/><ellipse cx="-6" cy="-3" rx="${12 + size * 6}" ry="${2 + size * .7}" fill="${C.snow}" opacity=".7"/>` : ""),
  wheel: () => O(0, 0, 24, C.red) + O(0, 0, 13, C.red2) + LINE("M-22 0 L22 0 M0 -22 L0 22", "#ff7d8c", 6) + O(0, 0, 6, C.snow),
};
// Icons, about 40 wide, centred
const I = {
  noise: (c = C.snow) => P("M-20 -7 L-11 -7 L-1 -16 L-1 16 L-11 7 L-20 7Z", c) + LINE("M6 -8 Q12 0 6 8 M13 -14 Q23 0 13 14", c, 4),
  ear: (c = C.snow) => LINE("M-10 -4 Q-10 -18 3 -18 Q15 -18 13 -4 Q12 4 5 8 Q2 18 -5 16 Q-10 14 -9 8", c, 5) + LINE("M-3 -4 Q-3 -11 3 -11 Q8 -10 5 -3 L0 2", c, 3.5),
  claw: (c = C.red) => P("M-16 -17 Q-14 6 -19 18 Q-6 6 -8 -17Z M-3 -19 Q-1 6 -6 20 Q8 6 5 -19Z M10 -17 Q12 6 7 18 Q20 6 18 -17Z", c),
  heart: (c = C.red) => P("M0 18 Q-26 0 -19 -13 Q-9 -23 0 -9 Q9 -23 19 -13 Q26 0 0 18Z", c),
  coat: (c = C.ice) => P("M0 -20 L18 -13 Q18 10 0 21 Q-18 10 -18 -13Z", c),
  boot: (c = C.snow) => P("M-14 -20 L4 -20 L4 2 Q22 4 20 18 L-14 18Z", c),
  star: (c = C.win) => P("M0 -20 L5 -6 L20 -6 L8 3 L13 18 L0 9 L-13 18 L-8 3 L-20 -6 L-5 -6Z", c),
  zz: (c = C.snow) => LINE("M-16 -4 L-2 -4 L-16 14 L-2 14 M4 -18 L15 -18 L4 -4 L15 -4", c, 5),
  push: (c = C.snow) => R(-20, -12, 18, 24, c, 'rx="3"') + LINE("M4 0 L20 0 M12 -9 L21 0 L12 9", c, 5),
  cards: (c = C.snow) => R(-15, -14, 18, 26, c, 'rx="3" opacity=".6" transform="rotate(-10)"') + R(-3, -14, 18, 27, c, 'rx="3"'),
  flake: (c = C.snow) => LINE("M0 -19 L0 19 M-17 -10 L17 10 M-17 10 L17 -10 M-5 -16 L0 -11 L5 -16 M-5 16 L0 11 L5 16", c, 4),
  bolt: (c = C.win) => P("M4 -21 L-14 4 L-2 4 L-5 21 L14 -5 L2 -5Z", c),
  bell: (c = C.win) => P("M-17 10 Q-12 6 -12 -4 Q-11 -18 0 -18 Q11 -18 12 -4 Q12 6 17 10Z", c) + O(0, 15, 5, c),
  bounce: (c = C.win) => O(-10, 6, 9, c) + O(11, 6, 9, c) + LINE("M-4 -10 L-9 -18 M0 -11 L0 -20 M5 -10 L10 -18", c, 4),
  moon: (c = C.snow) => P("M6 -18 A19 19 0 1 0 17 11 A15 15 0 0 1 6 -18Z", c),
};
const ic = (name, x, y, k = 1, c) => G(x, y, k, I[name](c));
