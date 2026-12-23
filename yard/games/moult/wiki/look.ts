// The site of the wiki in the game's own inks (packages/wiki/src/site/look.ts): chalk, white plates with an exact line
// round them, lobster blue for what may be pressed. Its faces are what a device has nearest to the game's own.

import type { WikiLook } from "../../../packages/wiki/src/site/look.ts";
import { INK } from "../client/inks.ts";

/** "Moult" in Grenze Bold (client/fonts, Open Font License), as outlines, and the box they stand in. */
const NAME = "M2 80V74L8 72L10 27L4 25V19H29L41 60H42L54 19H79V25L73 27L75 72L81 74V80H53V74L60 71L59 39H58Q58 41 57 44Q56 47 55 49Q55 52 54 54L47 76Q44 76 42 77Q40 77 38 77Q36 78 36 78Q36 78 35 77Q34 77 34 76L26 54Q25 52 25 49Q24 46 23 44Q22 41 22 39H21L20 71L27 74V80ZM108 81Q96 81 90 76Q84 71 84 59Q84 55 85 50Q86 46 87 44Q88 43 90 41Q93 39 96 37Q99 36 101 34Q104 33 105 33Q116 33 122 39Q128 44 128 55Q128 60 127 64Q126 68 125 70Q124 72 122 73Q119 75 117 77Q114 79 111 80Q109 81 108 81ZM108 74Q108 74 109 74Q109 73 110 73Q111 72 112 72Q112 70 112 66Q113 62 113 56Q113 52 112 48Q111 45 109 42Q108 40 104 40Q104 40 103 40Q103 40 102 41Q101 41 100 46Q99 50 99 58Q99 64 101 68Q102 71 104 73Q106 74 108 74ZM151 81Q146 81 143 80Q139 78 137 75Q136 72 136 66V42L132 41V35Q134 35 137 34Q140 34 142 34Q145 33 145 33Q145 33 147 34Q148 35 149 36Q150 37 150 37V66Q150 68 150 70Q151 71 152 71Q153 71 154 71Q154 71 155 71Q156 70 157 70Q159 69 160 69V42L156 41V35Q159 35 161 34Q164 34 167 34Q169 33 169 33Q170 33 171 34Q172 35 173 36Q174 37 174 37V72L178 74V79Q175 80 172 80Q169 80 167 81Q165 81 164 81Q164 81 163 80Q162 80 161 79Q160 78 160 77V75Q159 76 158 77Q156 78 155 79Q153 80 152 80Q151 81 151 81ZM189 81Q188 81 187 80Q186 80 185 78Q184 78 184 77V23L180 22V16Q183 16 186 15Q189 15 192 15Q194 14 195 14Q195 14 196 15Q197 16 197 17Q198 18 198 18V72L202 73V79Q200 79 197 80Q194 80 192 81Q189 81 189 81ZM219 81Q218 81 217 80Q215 79 214 78Q213 76 212 75Q211 73 211 72V42H204V36L211 34L220 23Q220 23 222 24Q223 24 225 25V34H235V42H225V68Q225 70 225 71Q226 72 227 72L236 72V79Q234 80 231 80Q228 80 226 80Q223 81 221 81Q219 81 219 81Z";
const BOX = { x: 0, y: 8, w: 246, h: 82 };

const DISPLAY = '"Iowan Old Style", "Palatino Linotype", Georgia, serif', TEXT = '"Gill Sans", "Segoe UI", system-ui, sans-serif';
const words = { text: INK.iron, head: INK.iron, mark: INK.lobster, soft: "#4a5a66", line: INK.line };

export const LOOK: WikiLook = {
  page: { ...words, fill: INK.chalk, foot: INK.chalk },
  box: { ...words, fill: INK.flake },
  // A card's cost stands in its mark, written in its line.
  card: { ...words, fill: INK.flake, mark: INK.horn, line: INK.iron },
  foe: INK.hornDark,
  rarity: { uncommon: { ink: INK.verdigris, name: "green" }, rare: { ink: INK.hornDark, name: "horn" } },
  behind: `linear-gradient(${INK.vellum} 78%, ${INK.hollow} 78%)`,
  shape: { card: "5 / 3", foe: "4 / 3" },
  name: { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}"><path transform="translate(6 5)" fill="${INK.cast}" d="${NAME}"/><path fill="${INK.lobster}" d="${NAME}"/></svg>`, shape: BOX.w / BOX.h },
  front: "hero/idle",
  faces: { display: DISPLAY, text: TEXT, label: TEXT },
};
