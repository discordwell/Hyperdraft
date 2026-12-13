import { copper, gold, ink, ivory, palettes, pigments, shine } from "./skin-sprites.ts";

const shell = "url(#shell)", deep = "url(#deep)", brass = "url(#brass)", silk = "url(#silk)", lamp = "url(#lamp)";
const repeat = (count: number, draw: (index: number) => string) => Array.from({ length: count }, (_, index) => draw(index)).join("");
const group = (transform: string, body: string) => `<g transform="${transform}">${body}</g>`;
const pair = (body: string) => body + group("translate(256 0) scale(-1 1)", body);
const path = (outline: string, fill = shell, width = 3, stroke = ink) => `<path d="${outline}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const line = (outline: string, stroke = ink, width = 3) => path(outline, "none", width, stroke);
const oval = (left: number, top: number, radius: number, fill: string, height = radius, width = 0) =>
  `<ellipse cx="${left}" cy="${top}" rx="${radius}" ry="${height}" fill="${fill}" stroke="${ink}" stroke-width="${width}"/>`;
const star = (left: number, top: number, size: number) => group(`translate(${left} ${top}) scale(${size / 10})`, path("M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12", shine, 0));
function gradient(name: string, colors: string[]) {
  return `<linearGradient id="${name}" x1="25%" x2="65%" y2="100%">${colors.map((color, index) => `<stop offset="${index / (colors.length - 1)}" stop-color="${color}"/>`).join("")}</linearGradient>`;
}
function paints(act: number) {
  return `<defs>${gradient("shell", palettes[act]!)}${gradient("deep", pigments.deep)}${gradient("silk", pigments.silk)}${gradient("brass", pigments.brass)}
    <radialGradient id="lamp"><stop stop-color="white"/><stop offset=".48" stop-color="${pigments.flame}"/><stop offset="1" stop-color="${pigments.ember}"/></radialGradient></defs>`;
}

function pip(pose: string) {
  const hurt = pose === "hit", casting = pose === "play", strike = pose === "attack";
  const wing = path("M121 138C89 168 44 204 32 162Q22 145 49 129Q8 115 13 41C14 21 28 23 48 32Q104 52 121 138", silk, 4)
    + path("M110 125Q47 131 29 97Q19 73 20 43Q89 54 110 125M108 136Q46 190 40 154Q38 130 108 136", deep, 2)
    + path("M100 119Q39 117 31 61Q78 68 100 119M95 140Q49 174 48 147Q65 136 95 140", shell, 0)
    + line("M27 48Q69 55 94 94M34 103Q54 123 90 122M49 168Q69 165 86 150", gold, 2)
    + oval(59, 89, 17, ink) + oval(59, 89, 13, brass) + oval(62, 86, 11, ink) + star(60, 86, 7)
    + repeat(6, index => oval(28 + index * 9, 56 + index * index * 1.35, 1.8, ivory)) + star(58, 148, 6);
  const lantern = group(`translate(${strike ? 206 : casting ? 193 : hurt ? 139 : 170} ${casting ? 105 : strike ? 121 : 170})`,
    line("M-9 -14C-18 -40 18 -40 9 -14", ink, 5) + line("M-9 -14C-18 -40 18 -40 9 -14", gold, 2)
    + path("M-15 -11L-12 16H12L15 -11Z", lamp) + path("M-19 -10L-8 -20H8L19 -10ZM-11 14H11L16 21H-16Z", brass)
    + line("M-10 -9L-8 13M10 -9L8 13", copper, 2) + star(0, 1, 10)
    + (casting || strike ? star(26, -15, 9) + star(19, -38, 5) + star(30, 14, 6) : ""));
  return pair(group(`rotate(${hurt ? -30 : casting ? 14 : strike ? -17 : 0} 120 133)`, wing))
    + path("M117 189Q114 219 100 213Q93 209 109 183M138 184Q158 209 144 211Q135 213 129 190", deep)
    + path("M97 136Q64 166 24 183L50 186L35 200Q94 193 116 154", brass)
    + path("M106 134Q80 178 99 195L122 189L142 197L158 189Q155 148 135 133Z", deep)
    + line("M98 185L120 179L143 188L152 184M121 156V180", gold, 2)
    + pair(line("M117 85Q96 38 78 54", ink, 5) + path("M92 49Q64 33 72 60Q84 66 92 49", brass))
    + path("M83 104Q85 73 111 74L106 65L126 72L137 61L139 72Q177 76 172 107L182 110L169 119L176 124Q152 145 128 137Q98 145 78 123L87 120L74 110Z", silk, 4)
    + path("M96 104C99 77 121 88 135 93C167 76 176 116 151 123Q99 137 96 104", deep, 2)
    + (hurt ? line("M109 102L120 108L109 112M158 102L148 108L158 112", ivory) : [116, 154].map(left => oval(left, 105, 5, shine, 9) + oval(left + 1, 109, 3, gold)).join(""))
    + path("M91 132Q121 148 160 129L157 141Q132 159 98 146Z", brass) + oval(132, 146, 7, lamp, 7, 2)
    + line(hurt ? "M102 154L129 167L148 147" : casting ? "M145 151L180 136L185 86" : strike ? "M146 149L174 119L198 97" : "M146 151L161 144", ink, 11) + lantern;
}

function eyes(hurt: boolean, angry: boolean) {
  return pair(hurt ? line("M80 120L101 128L84 134", ivory, 5) : group(`rotate(${angry ? 25 : 8} 95 126)`,
    path("M73 116Q87 145 109 123Q90 113 73 116", lamp, 2) + oval(90, 124, 3, ink, 6)));
}

function crab(act: number, strike: boolean, hurt: boolean) {
  const claw = path("M48 159Q8 150 15 93Q27 71 44 97L44 134L74 140", deep)
    + path("M32 119Q-7 86 27 40L39 80L61 54Q77 101 32 119Z", shell, 4)
    + line("M25 57Q12 82 30 102M56 73L49 91", ivory, 3) + oval(33, 106, 4, gold);
  return pair(repeat(3, index => group(`translate(${index * 15} ${index * 8})`, path("M83 147L35 152L12 188L38 167L82 175", deep) + line("M37 158L58 158", gold, 2)))
    + group(`rotate(${strike ? 9 : hurt ? -32 : -10} 44 140)`, claw))
    + (act === 1 ? group("rotate(-8 128 78)", path("M72 94L69 67L81 62L84 49H171L178 62L188 65L184 88Z", brass) + repeat(8, index => line(`M${78 + index * 14} 70v14`, ink, 4)) + line("M90 56H160", ivory))
      : act === 2 ? repeat(5, index => group(`rotate(${index * 23 - 46} 128 132)`, path("M105 93L112 56L127 44L144 57L150 91", silk) + oval(128, 58, 11, ink, 6)))
      : oval(128, 71, 37, deep, 37, 4) + oval(128, 71, 32, deep, 32, 2) + star(114, 55, 12))
    + path("M47 142L36 112L54 115L51 84L73 94Q128 65 183 94L205 84L202 115L220 112L209 142Q197 188 128 191Q59 188 47 142Z", shell, 4)
    + pair(path("M57 137L69 104L123 123Q97 162 57 137", deep) + line("M70 98L108 111M68 151L92 159", ivory, 2) + oval(73, 169, 4, gold))
    + eyes(hurt, strike) + path(strike ? "M87 153L105 157L112 148L126 157L140 148L150 157L168 153Q128 207 87 153" : "M100 156L119 149L128 154L137 149L156 156Q124 172 100 156", ink);
}

function jelly(act: number, strike: boolean, hurt: boolean) {
  const curve = strike ? -40 : hurt ? 30 : 0;
  return pair(repeat(3, index => group(`translate(${index * 23} 0)`,
    line(`M70 133C${17 + curve} 174 ${112 + curve} 183 ${53 + curve} ${210 + index * 9}`, ink, 10)
    + line(`M70 133C${17 + curve} 174 ${112 + curve} 183 ${53 + curve} ${210 + index * 9}`, shell, 6)
    + oval(53 + curve, 210 + index * 9, 5, lamp, 8, 2))))
    + (act === 2 ? oval(128, 46, 16, brass, 20, 4) + oval(128, 45, 8, ink) : act === 3 ? oval(128, 49, 37, lamp, 37, 3) + oval(141, 40, 31, deep) : "")
    + path("M31 139Q38 117 45 89C60 14 196 14 211 89Q218 117 225 139Q204 160 184 142Q159 163 128 146Q97 163 72 142Q52 160 31 139", shell, 4)
    + pair(line("M54 123Q71 52 117 49Q82 65 81 117", ivory, 2) + oval(65, 102, 5, ivory) + oval(71, 87, 3, ivory))
    + path("M39 136Q128 84 217 136Q162 161 128 145Q94 161 39 136", deep) + eyes(hurt, strike)
    + oval(128, 83, 20, brass, 20, 3) + oval(128, 83, 15, ink) + star(128, 83, strike ? 22 : 12);
}

function bird(act: number, strike: boolean, hurt: boolean) {
  const wing = path("M113 144Q125 69 221 24L207 60L238 42L219 83L243 72Q215 146 164 157Z", deep, 4)
    + repeat(5, index => group(`rotate(${index * 12} 139 131)`, path("M138 131Q150 82 203 48Q176 105 138 131", index === 0 ? silk : shell, 1.6)))
    + line("M139 123Q157 90 180 79", ivory, 3);
  return group("translate(-31 25) scale(.82 .85)", wing)
    + path("M121 141L243 170L211 182L232 199L153 187Q110 206 66 149Q46 123 67 100Q88 77 117 112L160 123Z", act === 3 ? deep : silk, 4)
    + group(`rotate(${strike ? 31 : hurt ? 41 : -4} 137 130)`, wing)
    + path("M50 114Q44 75 91 74L144 54L127 79L158 72L117 109L123 141L86 132L71 148Z", act === 3 ? shell : silk)
    + path("M65 93L108 85L89 109L67 108", ink) + (hurt ? line("M71 101L89 98", ivory) : oval(79, 98, 6, lamp) + oval(77, 98, 2, ink, 5))
    + path("M64 100Q23 98 8 129L72 116Z", brass) + path(strike ? "M69 115L24 153L77 129Z" : "M69 115L15 129L75 126Z", gold)
    + path("M71 139L102 126L122 138L88 158Z", shell)
    + (act === 1 ? group("rotate(15 30 140)", path("M10 163V132C-1 99 74 101 59 133V163Z", brass) + path("M17 155V129Q9 116 35 116T52 129V155Z", silk, 0)) : act === 2 ? oval(95, 157, 11, brass, 14, 2) + line("M88 162H102M95 162V169", ink, 2) : star(97, 142, 9));
}

function ray(act: number, strike: boolean, hurt: boolean) {
  const fins = path("M128 92C76 98 32 58 10 29Q14 126 39 164L48 139L58 178L105 149L128 150", deep, 4)
    + path("M109 105Q51 89 20 54Q32 139 64 148Z", shell, 2)
    + repeat(5, index => line(`M93 112Q${41 + index * 4} 99 ${26 + index * 6} ${73 + index * 15}`, ink, 1.5))
    + (act === 2 ? repeat(3, index => group(`translate(${33 + index * 16} ${55 + index * 12})`, path("M0 44V0L10 -5V50", brass, 2) + oval(5, 4, 3, ink))) : star(49, 106, 12) + star(35, 85, 5));
  return line("M128 156C129 214 226 144 215 226Q202 194 181 210", ink, 10) + line("M128 156C129 214 226 144 215 226Q202 194 181 210", shell, 5)
    + (act === 3 ? oval(128, 90, 56, lamp, 56, 4) + oval(139, 99, 48, ink) : "")
    + pair(group(`rotate(${strike ? -34 : hurt ? -52 : 0} 128 113)`, fins))
    + path("M55 116Q103 118 128 69Q153 118 201 116Q176 184 128 192Q80 184 55 116", shell, 4)
    + pair(path("M128 140Q75 147 56 106Q41 154 95 161L128 181", deep) + line("M57 122Q62 152 94 152", gold, 2))
    + eyes(hurt, strike) + path(strike ? "M84 155Q128 138 172 155L128 182Z" : "M99 155L128 147L157 155L128 160Z", ink) + star(128, 110, 11);
}

function keeper(act: number, strike: boolean, hurt: boolean) {
  const rim = repeat(24, index => group(`rotate(${15 * index} 128 124)`, oval(128, 37, 3, gold, 5, 1)));
  const arms = pair(group(`rotate(${strike ? 44 : hurt ? -24 : 0} 75 143)`,
    path("M95 133Q25 121 35 177L10 207L37 196L35 221L54 204L66 224L87 185Z", deep)
    + path("M33 169Q51 153 87 173L83 187Q48 169 30 187Z", brass)
    + line("M43 188L39 195M59 183L54 198M71 188V204", gold, 2)));
  if (act === 1) return arms + oval(128, 135, 82, deep, 91, 5)
    + path("M46 131Q128 167 210 131L209 159Q128 195 47 159Z", silk)
    + path("M64 90L53 32L91 58L104 29L128 50L152 29L165 58L203 32L192 90Z", brass, 4)
    + path("M67 85Q128 60 189 85V103Q128 86 67 103Z", deep) + oval(128, 77, 24, brass, 28, 4)
    + oval(128, 77, 16, lamp, 20, 3) + star(128, 77, 15) + eyes(hurt, strike)
    + path("M40 151Q128 179 216 151L199 195Q124 230 57 195Z", shell, 4)
    + pair(repeat(4, index => line(`M${62 + index * 17} ${168 + index * 3}l5 18`, ink, 6)) + oval(68, 68, 4, ivory))
    + line("M83 208Q128 242 173 208", gold, 5);
  if (act === 2) return oval(128, 124, 96, deep, 96, 4) + rim + arms
    + pair(repeat(4, index => group(`rotate(${-20 - index * 13} 128 127)`, path("M115 96L117 32L128 12L139 32L141 96Z", shell, 2) + star(128, 39, 5))))
    + oval(128, 46, 18, brass, 27, 4) + oval(128, 46, 10, ink, 18) + oval(128, 206, 21, brass, 26, 4)
    + path("M38 179C104 147 38 61 128 51C218 61 152 147 218 179Q128 225 38 179Z", shell, 4)
    + path("M76 153Q81 83 128 71Q175 83 180 153Q128 190 76 153", deep)
    + path("M38 169Q128 211 218 169L225 187Q128 234 31 187Z", brass, 4)
    + eyes(hurt, strike) + star(128, 95, 15) + oval(128, 152, 8, lamp, strike ? 17 : 6, 2)
    + pair(line("M119 62Q83 80 76 125T56 166", ivory, 2));
  return repeat(20, index => group(`rotate(${18 * index} 128 124)`, path(`M116 48L128 ${index % 2 ? 21 : 5}L140 48`, brass, 2)))
    + oval(128, 124, 94, shell, 94, 4) + rim + oval(128, 124, 79, lamp) + oval(135, 122, 73, ink)
    + pair(repeat(4, index => group(`rotate(${index * -16} 128 125)`, path(`M120 155Q${43 + index * 9} 181 82 228Q40 173 104 134`, deep, 2))))
    + repeat(8, index => group(`rotate(${index * 45} 128 123)`, star(128, 66, index % 2 ? 4 : 9)))
    + (hurt ? line("M63 124Q128 168 193 124", ivory, 6) : path("M61 123Q128 54 195 123Q128 192 61 123", silk) + oval(128, 123, 31, shell, 31, 2) + oval(128, 123, strike ? 21 : 9, ink, 28) + star(112, 110, 9))
    + path("M128 162L141 180L128 216L115 180Z", lamp, 2);
}

const cast = { crab, jelly, gull: bird, ray, boss: keeper };
export const poses = (key: string) => key === "hero" ? ["idle", "play", "attack", "hit"] : ["idle", "attack", "hit"];
const sheets = new Map<string, string>();

export function sheet(key: string, pose?: string) {
  const columns = poses(key);
  const index = pose === undefined ? 0 : columns.indexOf(pose);
  if (index < 0) return null;
  let body = sheets.get(key);
  if (body === undefined) {
    const match = /^enemy\/moth_([123])_(crab|jelly|gull|ray|boss)$/.exec(key);
    if (!match && key !== "hero") return null;
    const act = Number(match?.[1] ?? 0);
    const draw = match && cast[match[2] as keyof typeof cast];
    body = paints(act) + columns.map((name, position) => {
      const strike = name === "attack", hurt = name === "hit";
      const tilt = (strike ? -9 : hurt ? 13 : 0) * (draw ? 1 : -1);
      const figure = draw ? draw(act, strike, hurt) : pip(name);
      const scale = hurt ? ".75 .67" : strike ? ".81 .83" : ".91";
      return group(`translate(${position * 256} 0)`, `<svg width="256" height="256" overflow="hidden"><g stroke-linecap="round" stroke-linejoin="round" transform="translate(128 128) rotate(${tilt}) scale(${scale}) translate(-128 -128)">${figure}</g></svg>`);
    }).join("");
    sheets.set(key, body);
  }
  const width = pose === undefined ? 256 * columns.length : 256;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="256" viewBox="${256 * index} 0 ${width} 256">${body}</svg>`;
}
