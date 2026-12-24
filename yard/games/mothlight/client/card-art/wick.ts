// The Wick: warm lantern light in a navy night.

import { oval, type Picture, ribbon, spark } from "./kit.ts";
import { lantern } from "./things.ts";

export const wick: Readonly<Record<string, Picture>> = {
  pilot: (p) => {
    const { c } = p;
    return p.sky(100, [0, c.top], [0.7, c.sky], [1, c.low]) + p.stars(16, 60) + p.glow(73, 58, 74, c.warm, 0.75) + p.at(71, 54, lantern(p), -13) +
      p.glow(141, 34, 44, c.glow, 0.75) + p.fill("M82 58C98 68 126 62 139 38C130 72 102 80 82 62Z", c.hot) + p.fill(spark(141, 33, 25), c.hot) +
      p.specks([[122, 74, 2.2], [134, 66, 1.5], [110, 82, 1.6], [155, 56, 1.8], [161, 64, 1.1]], c.glow);
  },
  furnace: (p) => {
    const { c } = p;
    const fire = "M0 0C-36 0-50-24-40-46C-35-56-27-62-27-76C-17-70-12-62-13-52C-3-62 3-78-4-102C18-88 28-70 24-52C30-56 33-62 32-70C47-54 51-34 41-18C33-5 18 0 0 0Z";
    const dead = (x: number, k: number, lit: number) => p.at(x, 91, p.fill("M-7-20H7L8-3H-8Z", c.sky) + p.line("M-7-20L-8-3M7-20L8-3M0-20V-3", c.ink, 2) + p.solid("M-11-19C-7-21-5-24-4-28H4C5-24 7-21 11-19ZM-10-4H10V1H-10Z", c.ink, { rim: c.rim, from: [lit, 1.2] }) + p.line("M-4-28C-7-37 7-37 4-28", c.ink, 1.8) + p.line("M0-40C-6-46 5-50 0-57S4-66 1-70", c.rim, 1.6, 0.6), 0, k);
    return p.sky(100, [0, c.top], [1, c.sky]) + p.fill(oval(100, 58, 120), p.rad(100, 58, 120, [0, c.hot], [0.38, c.rim, 0.75], [0.6, c.haze, 0.32], [1, c.haze, 0])) +
      p.at(100, 94, p.fill(fire, c.haze), 0, "1.02 1.12") + p.at(101, 94, p.fill(fire, c.hot), 0, ".8 .9") + p.at(100, 93, p.fill(fire, c.own), 0, "-.46 .54") +
      p.fill("M0 91H200V100H0Z", c.ink) + p.fill("M46 91.500Q100 86 154 91.500Q100 96 46 91.500Z", c.hot, 0.9) + dead(24, 1, 1.5) + dead(49, 1.25, 1.5) + dead(152, 1.3, -1.5) + dead(178, 0.95, -1.5) +
      p.specks([[66, 18, 1.6], [138, 12, 1.8], [58, 40, 1.2], [146, 34, 1.2], [80, 6, 1.2]], c.hot);
  },
  trim: (p) => {
    const { c } = p;
    // So close that all the night is flame. One blade passes before the wick, one behind it.
    const arm = p.fill("M12-7C-8-15-44-14-80 0L-8 5L14 5L34 9C34 26 48 32 60 26C74 20 74 2 60-3C48-7 40-2 34 1Z", c.ink) + p.fill("M42 11C42 20 50 24 57 20C65 16 65 6 57 3C49 0 42 4 42 11Z", c.warm) + p.line("M-70-2C-44-9-18-10 4-6", c.warm, 1.5, 0.75);
    return p.fill("M0 0H200V100H0Z", p.rad(78, 28, 130, [0, c.hot], [0.22, c.glow], [0.62, c.warm], [1, c.body])) + p.at(132, 64, arm, -8, "1 -1") + p.solid("M66 50H90V104H66Z", c.hot, { rim: c.ink, from: [2.4, 0], on: p.line("M66 72L90 60M66 81L90 69M66 90L90 78M66 99L90 87M66 108L90 96", c.warm, 3) }) + p.line("M90 54V104", c.ink, 2.4) + p.fill("M65 60V50C70 45 86 45 91 50V60C84 66 74 58 65 60Z", c.ink) +
      p.flame(78, 53, 74, [c.warm, c.glow, c.hot]) + p.at(132, 64, arm, 22) + p.fill(oval(132, 64, 4.500), c.warm) + p.fill(oval(132, 64, 1.8), c.ink);
  },
  stump: (p) => {
    const { c } = p;
    return p.sky(100, [0, c.top], [1, c.sky]) + p.glow(100, 44, 62, c.warm, 0.6) + p.fill("M0 84H200V100H0Z", c.deep) + p.glow(100, 84, 70, c.warm, 0.35) +
      p.solid("M30 77C60 84 140 84 170 77C164 90 140 97 100 97S36 90 30 77Z", c.body, { rim: c.rim, from: [0, 1.6] }) + p.fill(oval(100, 77, 70, 8), c.low) + p.fill(oval(100, 78, 62, 6), c.body) +
      p.fill("M50 79C54 72 68 76 71 67C73 59 70 52 80 49C92 46 112 46 121 50C130 54 126 60 129 66C133 74 146 72 150 79C144 86 118 86 100 86S56 86 50 79Z", p.lin(0, 46, 0, 86, [0, c.hot], [0.35, c.glow], [1, c.warm])) +
      p.line("M80 60C80 68 76 70 74 74M118 58C118 66 121 68 122 73M100 66V74", c.hot, 3.4, 0.8) + p.fill(oval(100, 51, 19, 4), c.hot) + p.line("M100 51V44", c.ink, 2.6) + p.glow(100, 36, 30, c.glow, 0.9) + p.flame(100, 47, 27);
  },
  wisp: (p) => {
    const { c } = p;
    const reed = (x: number, lean: number, top: number, head: number) => p.line(`M${x} 104C${x} 70 ${x + lean} 40 ${x + lean} ${top}`, c.ink, 2.6) + (head > 0 ? p.line(`M${x + lean * 0.9} ${head}L${x + lean} ${head - 17}`, c.ink, 7) : "");
    const blade = "M40 104C38 70 28 40 14 22C36 40 48 70 48 104ZM154 104C156 66 168 40 190 20C178 44 164 70 164 104ZM58 104C60 86 66 72 78 60C70 76 66 90 66 104ZM8 104C6 80 0 60-8 48V104ZM184 104C186 84 194 66 206 54V104Z";
    return p.sky(36, [0, c.sky], [0.6, c.low], [1, c.haze]) + p.sea(36, [0, c.haze], [0.2, c.low], [0.6, c.sky], [1, c.top]) + p.fill("M0 30C40 24 80 34 120 29S180 26 200 31V40C160 44 120 38 80 42S30 40 0 42Z", c.rim, 0.45) + p.glow(104, 40, 66, c.own, 0.85) +
      p.flame(104, 60, 52, [c.low, c.rim, c.own]) + p.glow(104, 84, 34, c.rim, 0.5) + p.line("M97 71H113M99 75.500H109M94 80H106M104 84.500H116M98 89H112M92 93.500H108M101 98H118", c.own, 1.8, 0.85) +
      p.fill(blade, c.ink) + reed(50, 5, -4, 26) + reed(68, -3, 6, 40) + reed(146, -4, 4, 38) + reed(160, 5, -6, 20) + reed(28, -3, -4, 0) + reed(176, 3, -4, 46);
  },
  pilotlight: (p) => {
    const { c } = p;
    let bolts = "";
    for (let i = 0; i < 12; i++) bolts += oval(100 + 43.5 * Math.cos((i + 0.5) * Math.PI / 6), 48 + 43.5 * Math.sin((i + 0.5) * Math.PI / 6), 2.6);
    return p.fill("M0 0H200V100H0Z", p.lin(0, 0, 200, 100, [0, c.sky], [1, c.ink])) + p.line("M22-4V104M178-4V104", c.ink, 3) + p.line("M24-4V104M180-4V104", c.low, 1, 0.7) + p.fill(oval(12, 14, 3) + oval(12, 86, 3) + oval(188, 14, 3) + oval(188, 86, 3), c.low) +
      p.glow(100, 48, 92, c.warm, 0.55) + p.solid(oval(100, 48, 50), c.body, { from: [1.6, 2] }) + p.fill(bolts, c.low) + p.solid("M146 42H172C177 42 177 54 172 54H146Z", c.ink, { from: [0, 1.6] }) + p.fill(oval(100, 48, 38), c.ink) +
      p.fill(oval(100, 48, 35.5), p.rad(100, 52, 40, [0, c.glow], [0.5, c.warm], [1, c.warm])) + p.inside(oval(100, 48, 35.5), p.fill("M60 74H140V90H60Z", c.ink) + p.fill("M92 68H108V76H92Z", c.ink) + p.flame(100, 69, 42, [c.glow, c.hot, c.own]) + p.fill("M66 48C66 30 78 16 94 14C80 22 74 34 74 50Z", c.own, 0.55));
  },
  cover: (p) => {
    const { c } = p;
    // A square of cloth over it: the corners hang, and the light gets out between them.
    const cloth = "M90 13C92 5 108 5 110 13C112 20 126 22 132 31C138 42 142 54 154 78C144 74 138 66 130 62C120 58 112 66 98 82C90 68 82 58 72 58C62 62 54 72 42 74C56 54 60 42 68 31C74 22 88 20 90 13Z";
    return p.fill("M0 0H200V66H0Z", p.lin(0, 0, 0, 66, [0, c.top], [1, c.sky])) + p.fill("M0 66H200V100H0Z", p.rad(100, 74, 110, [0, c.hot], [0.35, c.glow], [0.75, c.warm], [1, c.body])) + p.glow(100, 62, 92, c.warm, 0.8) + p.at(100, 47, lantern(p), 0, 0.76) +
      p.at(12, 1, p.solid(cloth, p.lin(0, 6, 0, 82, [0, c.low], [0.55, c.body], [1, c.ink]), { from: [1.5, 2], on: p.fill("M100 6C98 34 92 48 98 84L84 60C88 44 96 26 97 6ZM124 24C126 40 130 52 154 80L128 62C122 48 120 34 118 20ZM76 26C72 42 66 54 40 76L60 64C66 50 70 38 72 26Z", c.ink, 0.6) + p.line("M106 10C106 34 102 52 100 78M130 32C136 48 142 62 152 76", c.rim, 1.3, 0.5) }) + p.line("M44 73C54 71 62 61 72 57C82 57 90 67 98 80C112 65 120 57 130 61C138 65 144 73 152 76", c.glow, 2, 0.9), 0, "0.88 0.78");
  },
  match: (p) => {
    const { c } = p;
    return p.sky(100, [0, c.top], [1, c.sky]) + p.at(16, 4, p.glow(74, 38, 88, c.warm, 0.85) + p.line("M212 116L88 50", c.ink, 13) + p.line("M211 112L88 47", p.lin(84, 46, 190, 104, [0, c.ink], [0.1, c.body], [0.22, c.warm], [0.4, c.glow], [1, c.warm]), 9) + p.line("M208 116L112 65", c.body, 2.5, 0.4) +
      p.burst(82, 44, -210, 40, 9, 46, c.glow, 0.5) + p.at(86, 54, p.flame(0, 0, 66), -24) + p.fill(oval(84, 46, 7), c.own) +
      p.specks([[108, 14, 2.4], [122, 12, 1.6], [134, 17, 2.2], [146, 25, 1.6], [154, 36, 2], [159, 48, 1.3], [46, 74, 2], [58, 82, 1.5], [34, 60, 1.5], [30, 34, 1.7], [40, 14, 1.4]], c.glow));
  },
  spark: (p) => {
    const { c } = p;
    // Nothing but streaks: each springs up, bends over and goes out as it falls.
    let far = "", near = "", tips = "";
    for (let i = 0; i < 26; i++) {
      const t = i / 12.5 - 1, back = i % 2 === 0, x = 100 + t * (back ? 84 : 62), top = 6 + Math.abs(t) * 22 + (i % 3) * 5 + (back ? 0 : 8), foot = 34 + Math.abs(t) * 26 + ((i * 7) % 5) * 5;
      const d = `M100 98C${(100 + t * 14).toFixed(1)} ${(top + 20).toFixed(1)} ${(100 + (x - 100) * 0.55).toFixed(1)} ${(top - 6).toFixed(1)} ${x.toFixed(1)} ${foot.toFixed(1)}`;
      if (back) far += d; else near += d;
      tips += oval(x, foot + 3, back ? 1.2 : 1.7);
    }
    return p.sky(100, [0, c.top], [1, c.sky]) + p.glow(100, 86, 92, c.warm, 0.7) + p.at(0, -8, p.line(far, p.rad(100, 98, 100, [0, c.hot], [0.5, c.glow], [0.8, c.warm], [1, c.warm, 0.4]), 1.3) + p.line(near, p.rad(100, 98, 92, [0, c.own], [0.55, c.hot], [0.85, c.glow], [1, c.warm]), 2) + p.fill(tips, c.glow)) + p.glow(100, 92, 34, c.hot, 1);
  },
  pour: (p) => {
    const { c } = p;
    const jug = p.solid("M-40-36L22-36L34 34H-52Z", p.lin(-50, 0, 30, 0, [0, c.rim], [0.3, c.low], [1, c.body]), { on: p.fill("M-46 4H30V11H-48Z", c.ink, 0.5) }) + p.solid("M-40-42H22L52-52L30-32H-40Z", c.low) + p.line("M-42-30C-84-34-84 26-50 24", c.low, 8) + p.line("M-43-33C-86-37-88 26-54 26", c.rim, 1.4, 0.8);
    return p.sky(100, [0, c.sky], [1, c.low]) + p.glow(130, 66, 88, c.glow, 0.8) + p.fill("M0 100V84C60 78 140 78 200 84V100Z", c.sea) +
      p.fill("M92 24C112 18 128 28 126 46C124 60 118 70 122 86H142C136 70 146 58 146 42C146 18 120 6 88 12Z", p.lin(90, 10, 130, 88, [0, c.warm], [0.4, c.glow], [1, c.warm])) + p.fill(oval(132, 86, 44, 8), c.warm) + p.fill(oval(130, 85, 34, 5.500), c.glow) + p.line("M100 17C126 14 138 26 136 44C134 58 128 68 131 84", c.hot, 4) + p.fill(oval(130, 85, 16, 2.6), c.hot) +
      p.at(52, 34, jug, 32, 0.86);
  },
  ends: (p) => {
    const { c } = p;
    // It leans a little, so it is a candle and not a bench; the flames and the drips stand upright all the same.
    const end = (x: number, y: number, side: number) => p.glow(x, y - 16, 40, c.glow, 0.95) + p.line(`M${x - side * 6} ${y - 2}L${x + side * 2} ${y - 4}`, c.ink, 2.6) + p.at(x + side * 2, y + 1, p.flame(0, 0, 44), side * 5, side < 0 ? undefined : "-1 1");
    return p.sky(100, [0, c.sky], [0.6, c.low], [1, c.sky]) + p.glow(100, 52, 120, c.glow, 0.3) +
      p.at(20, 0, p.fill("M64 68H75C75 80 74 94 70 94S65 82 64 68ZM84 64H92C92 72 91 78 88 78S84 72 84 64ZM122 54H131C131 66 130 76 127 76S122 66 122 54ZM133 50H139C139 58 138 63 136 63S133 58 133 50Z", c.glow), 0, "0.8 1") +
      p.at(100, 54, p.fill("M-42-9H42C49-7 52-3 52 0S49 7 42 9H-42C-49 7-52 3-52 0S-49-7-42-9Z", p.lin(-50, 0, 50, 0, [0, c.glow], [0.2, c.hot], [0.8, c.hot], [1, c.glow])) + p.fill("M-52 1C-30 5 30 5 52 1C52 4 48 8 42 9H-42C-48 8-52 4-52 1Z", c.warm, 0.75), -13, "0.8 1") + end(60, 64, -1) + end(140, 45, 1);
  },
  vigil: (p) => {
    const { c } = p;
    // The night turns round one star, and the moth stays where it is.
    let far = "", near = "";
    for (let i = 0; i < 18; i++) {
      const r = 9 + i * 8, at = (a: number) => `${(142 + r * Math.cos(a)).toFixed(1)} ${(26 + r * Math.sin(a)).toFixed(1)}`;
      for (let j = 0; j < 2; j++) { const a = i * 2.4 + j * 3.1, d = `M${at(a)}A${r} ${r} 0 0 1 ${at(a + 1.1 + ((i * 5) % 4) * 0.3)}`; if ((i + j) % 3 === 0) near += d; else far += d; }
    }
    const watcher = p.line("M3-46C4-56 12-60 19-58M-2-47C-4-57 2-64 8-66", c.rim, 1.8) + p.fill("M-2-40C8-34 9-10 4 0H-4Z", c.warm) + p.solid("M-3-40C-20-30-27-10-24 3C-14 4-4 3 1 0C3-14 2-30-3-40Z", p.lin(-24, 0, 4, 0, [0, c.haze], [0.7, c.rim], [1, c.hot]), { from: [1.4, 1], on: p.line("M-3-36C-10-24-15-10-17 2M-1-30C-4-18-7-8-8 2", c.low, 1.5, 0.8) }) + p.fill(oval(1, -42, 7.500), c.rim) + p.fill(oval(4, -42.500, 2), c.ink);
    return p.sky(100, [0, c.top], [0.7, c.sky], [1, c.low]) + p.line(far, c.haze, 1.4, 0.7) + p.line(near, c.hot, 2, 0.95) + p.fill(oval(142, 26, 2.8), c.hot) +
      p.glow(103, 58, 44, c.warm, 0.95) + p.solid("M-4 60C24 58 44 70 70 71H114C122 75 120 84 134 89L146 104H-4Z", c.ink, { rim: c.low, from: [0, 1.6] }) + p.at(77, 71, watcher, 0, 1.05) + p.at(103, 60, lantern(p), 0, 0.26);
  },
  smoulder: (p) => {
    const { c } = p;
    return p.sky(100, [0, c.ink], [1, c.top]) + p.glow(126, 40, 66, c.warm, 0.6) + p.fill(ribbon("130 34 4 137 24 7 130 12 10 110 8 14 84 14 17 58 12 18 34 24 18 28 46 16 42 60 12 57 54 8 57 43 5 49 40 1"), p.lin(136, 0, 24, 0, [0, c.warm], [0.1, c.haze], [0.5, c.rim], [1, c.low])) +
      p.fill(ribbon("118 6 1 96 11 4 74 12 5 50 14 3 38 24 1"), c.own, 0.75) + p.fill(ribbon("104 13 1 82 20 3 60 18 4 42 28 5 36 42 3 42 51 1"), c.sky, 0.55) + p.fill(ribbon("133 34 1 147 22 3 144 8 5 153-6 6"), c.haze, 0.6) +
      p.solid("M-4 86C40 74 70 78 92 84C110 78 150 74 204 88V104H-4Z", c.body, { rim: c.rim, from: [0, 1.6] }) + p.fill("M62 90C76 84 118 84 134 90C118 97 76 97 62 90Z", c.warm, 0.28) +
      p.solid(ribbon("95 92 16 91 74 13 95 56 13 108 44 13 122 40 15 130 43 12"), c.ink, { rim: c.warm, from: [-1.6, 1.4], on: p.line("M84 82L100 74M84 70L101 64M90 56L106 56M100 44L112 52", c.low, 2.2, 0.7) }) +
      p.fill(oval(126, 41, 9.500, 8), c.warm) + p.fill(oval(127, 40, 6.500, 5.400), c.glow) + p.fill(oval(128, 39, 3.6, 2.8), c.hot) + p.specks([[144, 54, 1.8], [138, 66, 1.4], [152, 44, 1.2]], c.warm);
  },
  everlamp: (p) => {
    const { c } = p;
    // Seen from under it: the bowl is dark, and all it lights is the vault.
    const rim = [33, 54, 77, 101, 125, 147, 168].map((x, i) => p.flame(x, 59 + 5 * Math.sin((Math.PI * i) / 6), [34, 46, 41, 60, 45, 50, 33][i]!)).join("");
    return p.fill("M0 0H200V100H0Z", p.rad(100, 40, 118, [0, c.hot], [0.3, c.glow], [0.7, c.warm], [1, c.body])) + p.line("M-10 60C20 10 60-14 100-16S180 10 210 60M-10 24C20 0 50-20 70-30M210 24C180 0 150-20 130-30M100-20V60", c.warm, 5, 0.55) +
      p.line("M26 56L94-14M174 56L106-14M100 64V-14", c.ink, 3.4, undefined, "5.5 5") + rim + p.solid("M18 58C60 72 140 72 182 58C184 66 176 70 172 72C158 90 130 100 100 100S42 90 28 72C24 70 16 66 18 58Z", p.lin(0, 60, 0, 100, [0, c.body], [0.5, c.ink]), { rim: c.glow, from: [0, 2.2], on: p.line("M28 73C70 86 130 86 172 73", c.warm, 1.6, 0.7) }) + p.fill(oval(60, 88, 3) + oval(80, 92, 3) + oval(120, 92, 3) + oval(140, 88, 3), c.warm);
  },
};
