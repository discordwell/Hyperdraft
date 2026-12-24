// The Wall: cold green water, stone, and white where they meet.

import { billow, oval, type Picture, ribbon, spark } from "./kit.ts";
import { lantern, pines } from "./things.ts";

export const wall: Readonly<Record<string, Picture>> = {
  jetty: (p) => {
    const { c } = p;
    return p.sky(50) + p.sea(50) + p.fill("M0 62C20 48 46 54 58 84L58 100H0Z", c.low) + p.line("M2 70C20 56 38 62 50 88", c.haze, 1.8, 0.7) +
      p.burst(82, 86, -172, -30, 11, 92, c.own, 0.66) + p.burst(77, 90, -176, -34, 12, 82, c.hot, 0.72) +
      p.solid("M66 67C72 59 84 57 94 57L200 45V100H68C62 88 62 74 66 67Z", c.body, { from: [0, 6], rim: c.rim, on: p.line("M62 78L200 64M62 89L200 82M98 64V77M126 61V73M156 58V68M186 55V65M86 78V89M114 74V87M144 71V84M174 67V83", c.deep, 1.6, 0.7) }) +
      p.fill(billow("20 100 28 88 42 87 50 77 64 78 72 68 84 68 92 61 101 63 97 71 86 75 78 83 66 87 56 100"), c.hot) + p.fill(billow("34 100 40 92 54 92 60 84 70 84 78 77 76 84 66 90 56 100"), c.haze) +
      p.line("M150 50V27", c.ink, 2.4) + p.glow(150, 24, 24, c.warm, 0.9) + p.fill("M145.5 29V20L150 15L154.5 20V29Z", c.warm);
  },
  mirror: (p) => {
    const { c } = p;
    // Everything stands in the bay twice. The two moons say so first.
    const land = "M-4 49V17C8 11 18 16 28 13C40 10 46 17 56 20C66 22 70 30 80 33C90 36 94 44 108 49Z";
    const [bay, below] = p.twin(49, p.fill("M140 50C152 40 164 42 176 35C186 31 194 33 204 30V50Z", c.low) + p.fill(oval(125, 25, 15), c.hot) + p.fill(oval(131, 20, 3.4) + oval(121, 18, 2) + oval(119, 29, 4.2), c.haze, 0.55) +
      p.fill(pines([38, 15, 14], [47, 18, 11], [55, 21, 13], [22, 16, 12], [66, 26, 8]), c.ink) + p.solid(land, p.lin(60, 10, 50, 49, [0, c.body], [0.8, c.ink]), { from: [-1.2, 2], rim: c.rim }) + p.fill("M79 33V28L83 25L87 28V38Z", c.ink) + p.fill("M81.5 29.500H84.500V33H81.500Z", c.warm));
    return p.sky(49, [0, c.top], [0.55, c.sky], [1, c.low]) + p.stars(10, 24) + p.glow(125, 25, 70, c.glow, 0.7) + p.sea(49, [0, c.low], [0.45, c.sky], [1, c.top]) + p.glow(125, 73, 60, c.glow, 0.4) + bay +
      p.inside("M0 49H200V100H0Z", below + p.fill("M0 49H200V100H0Z", c.sky, 0.24) + p.line("M100 64H132M116 71.500H150M96 79H128M120 85.500H142", c.sky, 1.5, 0.85) + p.line("M84 58H118M134 60H168M20 72H70M150 76H188M58 88H98", c.rim, 1, 0.45)) + p.line("M0 49H200", c.rim, 1.3, 0.8);
  },
  reef: (p) => {
    const { c } = p;
    // It breaks out there, and in here the water is flat. The wall bends round the boat as an arm does.
    const top = (d = 0) => `M-6 ${28 + d}C44 ${43 + d} 156 ${43 + d} 206 ${28 + d}`;
    const boat = p.solid("M-42-13C-24-7 16-7 45-20C43-4 35 9 25 13H-29C-38 8-42-2-42-13Z", c.ink, { rim: c.haze, from: [0, 2.4], on: p.line("M-40 1C-20 7 20 6 42-5", c.own, 2.6) }) + p.solid("M-19-9V-32H15V-11Z", c.haze, { rim: c.hot, from: [2, 0], on: p.fill("M6-34H17V-8H6Z", c.own) }) + p.solid("M-25-31H21V-38H-20Z", c.ink, { rim: c.haze, from: [0, 1.6] }) + p.fill("M-14-28H2V-13H-14Z", c.warm) + p.fill("M-11.500-25.500H-0.500V-19H-11.500Z", c.hot) + p.line("M23-15V-46M23-44L43-21", c.ink, 2.2);
    return p.sky(40, [0, c.top], [1, c.sky]) + p.burst(32, 41, -156, -42, 9, 47, c.hot, 0.62) + p.burst(166, 42, -138, -24, 9, 47, c.hot, 0.62) +
      p.solid(`${top()}V70H-6Z`, p.lin(0, 30, 0, 64, [0, c.body], [1, c.ink]), { rim: c.rim, from: [0, 3], on: p.line(`${top(10)}${top(19)}`, c.ink, 1.8, 0.8) + p.line("M8 35V44M34 41V50M62 44V53M138 44V53M166 41V50M192 35V44M20 48V58M48 52V62M152 52V62M180 48V58", c.ink, 1.8, 0.7) }) +
      p.sea(61, [0, c.low], [0.5, c.sea], [1, c.deep]) + p.glow(95, 54, 58, c.warm, 0.7) + p.glitter(94, 80, 100, 46, c.warm, 0.95) + p.at(100, 68, boat, -1, 1.06) + p.line("M52 84H78M120 85H150M20 74H40M164 75H188", c.own, 1.6, 0.7);
  },
  shellback: (p) => {
    const { c } = p;
    const shell = "M-54 0C-54-24-28-37 2-37C30-37 50-22 52 0C50 22 30 37 2 37C-28 37-54 24-54 0Z";
    const fin = p.solid("M40-20C44-34 36-52 8-64C0-66-4-60 0-54C14-46 18-38 18-26Z", c.haze, { on: p.line("M34-32L25-27M30-42L21-37M22-50L15-44", c.body, 2.6, 0.7) }) + p.solid("M-36-24C-46-28-56-38-62-36C-66-32-56-18-44-14Z", c.haze);
    const seams = "M-36-8L-24-15L-12-8L0-15L12-8L24-15L36-8L54-13M-36 8L-24 15L-12 8L0 15L12 8L24 15L36 8L54 13M-36-8V8M-12-8V8M12-8V8M36-8V8M-36-8L-56-13M-36 8L-56 13M-24-15L-33-40M0-15L1-40M24-15L35-40M-24 15L-33 40M0 15L1 40M24 15L35 40";
    return p.fill("M0 0H200V100H0Z", p.lin(0, 0, 60, 100, [0, c.own], [0.5, c.low], [1, c.sea])) + p.line("M-4 14C20 6 40 22 64 12S110 2 132 12 176 20 204 8M-4 92C24 82 46 98 76 90S140 84 160 92 188 94 204 86M154 76C168 68 182 78 204 68", c.haze, 2.4, 0.5) + p.at(90, 62, p.fill(shell, c.deep, 0.35), -10) +
      p.at(88, 50, fin + `<g transform="scale(1 -1)">${fin}</g>` + p.solid("M42-9C52-15 64-17 74-13C85-9 87 0 85 4C81 13 64 16 42 9Z", c.haze, { on: p.fill("M56-8L66-7L64 0L56 1ZM68-6L76-4L75 2L67 1ZM56 4L64 3L66 9L57 9Z", c.body, 0.7) }) + p.fill(oval(77, -8, 2.5) + oval(76, 8, 2.5), c.ink) +
        p.solid(shell, p.rad(-8, -16, 62, [0, c.own], [0.45, c.low], [1, c.body]), { from: [2.4, 3], on: p.fill("M-36-8L-24-15L-12-8V8L-24 15L-36 8ZM12-8L24-15L36-8V8L24 15L12 8ZM-24-15L-33-40H1L0-15L-12-8Z", c.glow, 0.24) + p.line(seams, c.rim, 2.8) + p.line(shell, c.rim, 9) + p.line(shell, c.body, 5, 0.9) }), -10);
  },
  raft: (p) => {
    const { c } = p;
    const log = (x: number, y: number, long: number, color: string) => p.line(`M${x} ${y}H${x + long}`, c.ink, 13) + p.line(`M${x} ${y}H${x + long}`, color, 10.5) + p.line(`M${x + 6} ${y - 2.6}H${x + long - 14}`, c.own, 1.6, 0.8) + p.fill(oval(x + long, y, 5.6, 6.4), c.rim) + p.line(oval(x + long, y, 2.6, 3.2), c.low, 1.6);
    const crew = p.line("M-2-32C-8-42-16-44-21-40M5-32C8-42 16-46 22-42", c.ink, 2.4) + p.solid("M-18 0C-20-14-14-22-8-26C-2-30 8-30 12-25C20-18 22-10 20 0Z", c.own, { on: p.fill("M2-22C-6-12-8-6-10 4H0C0-8 4-14 8-20Z", c.low, 0.8) }) + p.fill(oval(3, -26, 10, 9), c.ink) + p.solid("M-12-24C-11-41 16-41 17-24C11-30-6-30-12-24Z", c.own) + p.fill(oval(0, -25, 2.3) + oval(8, -25, 2.3), c.warm);
    return p.sky(100, [0, c.top], [0.45, c.sky], [0.66, c.low], [1, c.sea]) + p.stars(12, 34) + p.fill("M-4 50C30 46 50 38 84 46S160 40 204 22V104H-4Z", c.sea) + p.line("M-4 50C30 46 50 38 84 46S160 40 204 22", c.own, 1.4, 0.8) + p.glow(116, 34, 64, c.own, 0.5) +
      p.at(96, 66, p.line("M22 0V-60M4-54H62", c.ink, 3.4) + p.solid("M8-52H60C54-40 56-26 62-12C46-16 28-8 12-13C18-26 14-40 8-52Z", p.lin(8, 0, 62, 0, [0, c.haze], [1, c.hot]), { on: p.fill("M36-34H48V-22H36Z", c.own) + p.line("M36-34H48V-22H36Z", c.low, 1.2, undefined, "2 2.6") }) + log(-52, -5, 108, c.body) + p.at(-20, -4, crew, 6) + log(-58, 5, 112, c.low) + log(-54, 15, 114, c.body) + p.line("M-34-10C-31 0-31 10-34 21M34-10C37 0 37 10 34 21", c.rim, 3), -9) +
      p.fill("M-4 96C20 84 50 92 78 86S130 76 156 68S190 58 204 54V104H-4Z", p.lin(0, 56, 0, 100, [0, c.sea], [1, c.deep])) + p.line("M-4 96C20 84 50 92 78 86S130 76 156 68S190 58 204 54", c.rim, 2, 0.9);
  },
  wave: (p) => {
    const { c } = p;
    const horn = (k: number) => p.fill(ribbon("2 62 30-8 34 32-22 8 29-41-11 24-59-14 17-68 0 11-63 11 7-54 13 4-50 7 1"), c.hot) + p.fill(ribbon(`-4 58 5-16 28 7-32 2 7-46-5 ${5 * k}-57-4 4-60 3 1`), c.own) + p.fill(ribbon("2 46 3-8 20 5-22-3 5-37-17 3-50-20 1"), c.haze);
    return p.sky(100, [0, c.top], [0.55, c.sky], [1, c.sea]) + p.glow(100, 40, 96, c.low, 0.9) + p.burst(104, 60, -140, -32, 9, 60, c.haze, 0.5) + p.at(94, 41, horn(1), 2) + p.specks([[60, 12, 2.4], [74, 18, 2.8], [44, 16, 1.7], [30, 24, 2], [54, 5, 1.5]], c.hot) + p.at(108, 57, horn(0.7), 0, "-.72 .72") +
      p.solid("M99 20L107 29L113 46L124 58L130 80L142 104H58L70 78L79 60L86 44L91 31Z", c.ink, { rim: c.own, from: [2.4, 1.6], on: p.fill("M99 20L107 29L113 46L124 58L130 80L142 104H112L108 74L102 52Z", c.body, 0.55) }) +
      p.fill(billow("-6 104 -6 82 8 80 24 86 40 78 58 82 70 88 84 86 96 93 110 91 122 85 136 88 146 80 164 82 176 88 190 84 206 90 206 104"), c.hot) + p.fill(billow("-6 106 0 94 18 92 34 95 52 89 70 95 88 98 112 98 130 94 148 89 166 95 184 92 206 97 206 106"), c.own);
  },
  cupped: (p) => {
    const { c } = p;
    // The light is in the water, so the hands are bright where they hold it and dark at the finger ends.
    const lit = p.lin(0, 8, 0, 54, [0, c.body], [0.35, c.low], [0.7, c.own], [1, c.rim]);
    const finger = (d: string, w: number) => p.line(d, c.ink, w + 3) + p.line(d, lit, w);
    const hand = finger("M-47 54C-52 44-50 34-45 28", 11) + finger("M-35 50C-39 36-37 24-31 17", 12) + finger("M-22 48C-25 32-22 20-17 13", 12.5) + finger("M-9 48C-10 34-8 26-5 20", 12);
    const palm = p.solid("M-56 44C-60 66-46 82-34 104H0V60C-20 62-44 56-56 44Z", p.lin(0, 50, 0, 100, [0, c.low], [0.5, c.body], [1, c.ink]), { rim: c.own, from: [1.4, 0], on: p.line("M-44 62C-36 72-22 78-8 80", c.ink, 2.2, 0.6) }) + p.line("M-50 64C-56 56-56 48-46 44L-37 43", c.ink, 14) + p.line("M-50 64C-56 56-56 48-46 44L-37 43", p.lin(-56, 56, -34, 44, [0, c.body], [1, c.haze]), 11.5);
    return p.sky(100, [0, c.top], [1, c.sky]) + p.glow(100, 52, 84, c.own, 0.75) + p.at(100, 4, hand + `<g transform="scale(-1 1)">${hand}</g>`) +
      p.fill("M50 52C66 46 86 48 100 53C114 48 134 46 150 52C146 68 122 76 100 76S54 68 50 52Z", p.rad(100, 56, 50, [0, c.hot], [0.5, c.glow], [1, c.own])) + p.line("M66 60C74 65 82 67 90 68M112 66C120 65 128 63 134 60", c.own, 2) + p.fill(spark(100, 55, 17), c.hot) + p.fill(spark(100, 55, 13), c.own, 0.35) +
      p.at(100, 6, palm + `<g transform="scale(-1 1)">${palm}</g>`) + p.line("M100 70V104", c.ink, 2.6) + p.fill("M78 86C81 91 82 95 78 96C74 95 75 91 78 86ZM124 80C126 84 127 87 124 88C121 87 122 84 124 80Z", c.glow);
  },
  keeper: (p) => {
    const { c } = p;
    const feeler = (d: string) => p.line(d, c.ink, 4) + p.line(d, c.own, 2.2);
    return p.sky(100, [0, c.top], [1, c.sky]) + p.glow(142, 46, 96, c.warm, 0.85) + p.solid("M22 104C24 84 42 72 62 68H108C124 72 134 84 138 104Z", c.body, { rim: c.warm, from: [-2, 1.6] }) + p.line("M128 100C142 98 154 88 158 74L148 26", c.ink, 13) + p.line("M128 100C142 98 154 88 158 74L148 26", c.body, 10) +
      p.at(142, 53, lantern(p), 4, 0.58) + p.fill(oval(144, 17, 7, 6), c.body) + p.line("M139 15H149", c.warm, 1.6) +
      p.fill(billow("48 76 50 66 60 62 72 60 86 60 98 60 110 63 118 70 116 80 106 84 96 82 86 88 76 84 64 86 54 82", 0.6), p.lin(48, 0, 120, 0, [0, c.own], [0.5, c.rim], [1, c.glow])) +
      p.solid("M56 44C56 26 70 18 86 18C104 18 116 30 116 46C116 60 104 70 86 70C68 70 56 60 56 44Z", p.lin(60, 0, 114, 0, [0, c.sea], [0.45, c.low], [1, c.warm]), { rim: c.glow, from: [-2, 0] }) + p.fill(oval(98, 44, 8, 9), c.ink) + p.fill(oval(101, 41, 2.8), c.hot) + p.fill("M88 32C96 27 106 28 112 34C104 33 97 34 90 37Z", c.hot) +
      p.fill("M84 57C92 52 98 54 101 57C106 54 112 54 116 60C110 66 104 64 101 61C96 66 88 65 84 57Z", c.hot) +
      p.solid("M54 32C50 14 66 4 86 5C104 6 116 14 114 30C94 22 74 22 54 32Z", c.ink, { rim: c.warm, from: [-1.6, 1.2] }) + p.fill("M84 26C100 22 118 26 126 33C112 32 96 32 84 33Z", c.ink) + p.fill(oval(98, 17, 4), c.warm) + feeler("M60 28C44 26 34 38 30 58") + feeler("M68 24C52 12 34 16 24 32") + p.line("M42 32L36 28M36 40L29 37M32 50L25 48M50 17L49 11M39 18L36 12M30 23L25 19", c.own, 1.8);
  },
  anchor: (p) => {
    const { c } = p;
    // The blocks are the light: white where the lantern stands behind them, green where it is far.
    let blocks = "", edges = "";
    for (let i = 0; i < 4; i++) for (let x = -32 + (i % 2) * 17, y = 49 + i * 15.500; x < 200; x += 34) { blocks += `M${x + 3} ${y}H${x + 29}Q${x + 31} ${y} ${x + 31} ${y + 2}V${y + 10.500}Q${x + 31} ${y + 12.500} ${x + 29} ${y + 12.500}H${x + 3}Q${x + 1} ${y + 12.500} ${x + 1} ${y + 10.500}V${y + 2}Q${x + 1} ${y} ${x + 3} ${y}Z`; edges += `M${x + 5} ${y + 3}H${x + 27}`; }
    return p.sky(100, [0, c.deep], [1, c.top]) + p.glow(100, 32, 100, c.own, 0.7) + p.rays(100, 30, 130, 13, -172, -8, c.glow, 0.5) + p.glow(100, 34, 54, c.warm, 1) + p.at(100, 29, lantern(p), 0, 0.68) +
      p.fill("M-4 46H204V104H-4Z", c.ink) + p.fill(blocks, p.rad(100, 46, 104, [0, c.hot], [0.28, c.glow], [0.5, c.haze], [0.72, c.own], [1, c.sea])) + p.line(edges, c.hot, 2, 0.6) + p.line("M-4 46H204", c.hot, 1.6, 0.8);
  },
  glass: (p) => {
    const { c } = p;
    const shell = (x: number, y: number, r: number, body: string, rib: string, rim: string) => {
      const at = (i: number, k = 1) => { const a = ((-168 + i * 19.500) * Math.PI) / 180, l = r * (0.84 + 0.16 * Math.sin(-a)) * k; return `${(l * Math.cos(a)).toFixed(1)} ${(l * Math.sin(a)).toFixed(1)}`; };
      const lobes = Array.from({ length: 9 }, (_, i) => i), bend = (r * 0.2).toFixed(1), fan = `M0 0L${at(0)}${lobes.slice(1).map((i) => `A${bend} ${bend} 0 0 1 ${at(i)}`).join("")}Z`, ears = `M${-r * 0.36} ${r * 0.12}L${-r * 0.32} ${-r * 0.17}H${r * 0.32}L${r * 0.36} ${r * 0.12}Z`;
      return p.at(x, y, p.solid(ears, body, { rim, from: [1.4, 1.6] }) + p.solid(fan, body, { rim, from: [2.2, 3], on: p.line(lobes.slice(1, -1).map((i) => `M${at(i, 0.12)}L${at(i, 0.98)}`).join(""), rib, r * 0.035) + p.line(`M${at(0, 0.62)}${lobes.slice(1).map((i) => `A${bend} ${bend} 0 0 1 ${at(i, 0.62)}`).join("")}`, rib, r * 0.026, 0.6) }));
    };
    return p.sky(100, [0, c.deep], [0.6, c.sky], [1, c.top]) + p.glow(100, 60, 100, c.low, 1) + shell(100, 91, 84, p.rad(100, 91, 84, [0, c.ink], [0.5, c.body], [1, c.low]), c.ink, c.rim) + p.glow(100, 70, 46, c.glow, 0.8) + shell(100, 91, 46, p.rad(0, 0, 46, [0, c.own], [0.6, c.haze], [1, c.hot]), c.low, c.hot) +
      p.fill("M-4 90C24 82 50 92 84 88S150 84 204 91V104H-4Z", c.ink) + p.line("M-4 90C24 82 50 92 84 88S150 84 204 91", c.own, 1.6, 0.8) + p.specks([[26, 40, 2], [34, 28, 1.4], [172, 36, 1.8], [180, 50, 1.3], [22, 62, 1.4]], c.own, 0.8);
  },
  breakers: (p) => {
    const { c } = p;
    // The wall is whole on both sides and gone in the middle, and what stood behind it is coming through.
    const left = "M-6 16H70L65 27L78 30L71 43L83 46L74 61L82 66L66 104H-6Z", right = "M206 16H134L139 28L126 31L132 44L120 48L128 62L119 67L136 104H206Z", joints = "M-6 30H206M-6 45H206M-6 60H206M-6 75H206M-6 90H206M20 30V45M50 30V45M6 45V60M36 45V60M20 60V75M50 60V75M6 75V90M36 75V90M150 30V45M180 30V45M164 45V60M194 45V60M150 60V75M180 60V75M164 75V90M194 75V90";
    const side = (d: string, x: number) => p.solid(d, p.lin(x, 0, 100, 0, [0, c.ink], [1, c.body]), { rim: c.rim, from: [0, 3], on: p.line(joints, c.deep, 1.8, 0.8) });
    const block = (x: number, y: number, s: number, turn: number) => p.at(x, y, p.fill("M-13-9H13V9H-13Z", c.ink) + p.solid("M-11.500-7.500H11.500V7.500H-11.500Z", c.own, { rim: c.hot, from: [1.6, 2.4], on: p.fill("M-13 3L13-1V9H-13Z", c.low) }), turn, s);
    return p.sky(26, [0, c.sky], [1, c.haze]) + p.fill("M50 20H150V60H50Z", c.haze) + side(left, 0) + side(right, 200) +
      p.fill("M72 22C90 17 112 17 132 22C122 34 124 46 122 58C128 78 152 92 172 104H26C48 92 72 78 78 58C76 46 82 34 72 22Z", c.hot) + p.line("M86 26C92 44 90 66 62 98M100 24C102 48 102 72 98 100M116 26C110 46 112 68 138 98", c.own, 3.4, 0.75) + p.line("M93 34C96 54 94 74 80 96M108 34C106 54 108 74 118 96", c.haze, 2.6) +
      p.burst(66, 88, -176, -96, 6, 42, c.hot, 0.6) + p.burst(136, 88, -84, -4, 6, 42, c.hot, 0.6) + block(44, 38, 1.05, -24) + block(160, 34, 1.15, 28) + block(102, 40, 0.9, 12) + block(26, 66, 0.8, 38) + block(178, 66, 0.75, -30) + block(82, 8, 0.6, 50) +
      p.fill(billow("-6 106 -6 92 8 87 22 92 36 84 52 91 68 84 84 92 100 86 116 92 132 84 148 91 164 85 180 92 194 87 206 92 206 106"), c.hot) + p.fill("M-4 98C40 93 70 100 110 96S180 94 204 98V104H-4Z", c.own);
  },
  spray: (p) => {
    const { c } = p;
    // Round and each by itself: nothing here is a splash.
    const drop = (x: number, y: number, r: number, turn: number, tail = 15) => p.at(x, y, p.fill(`M11 0A11 11 0 0 1-4 10.3C-9 8-11 3-${tail} 0C-11-3-9-8-4-10.3A11 11 0 0 1 11 0Z`, c.rim) + p.fill("M8.500 2A8.500 8.500 0 0 1-3 8C-7 6-8 3-9.500 1C-4 5 4 6 8.500 2Z", c.low) + p.fill("M9 0A9 9 0 0 0-3-8C-8-6-8-2-9 0C-2 4 5 4 9 0Z", c.own) + p.fill(oval(3, -4, 3.4, 2.6), c.hot), turn, (r / 11).toFixed(2));
    return p.sky(100, [0, c.top], [0.6, c.sky], [1, c.sea]) + p.glow(152, 14, 120, c.low, 0.9) + p.glow(160, 8, 60, c.own, 0.6) +
      p.solid("M-6 78L10 74L40 76C50 78 54 86 54 104H-6Z", c.ink, { rim: c.haze, from: [-0.8, 3] }) + p.line("M14 80V104", c.body, 2.4) + p.fill("M18 74C26 70 34 72 40 75L36 78H20Z", c.haze) +
      drop(76, 58, 13, -40, 19) + drop(117, 38, 17, -34) + drop(158, 24, 11, -28, 14) + drop(90, 20, 8, -46) + drop(52, 40, 7, -50, 18) + drop(142, 64, 9, -20) + drop(108, 74, 6, -26) + drop(62, 18, 4, -50) + drop(178, 54, 6, -14, 13) + drop(134, 10, 4.5, -38) + drop(186, 10, 5, -26);
  },
  twins: (p) => {
    const { c } = p;
    const star = (x: number, y: number, r: number) => { const ray = (l: number, w: number) => `M${x} ${y - l}L${x + w} ${y}L${x} ${y + l}L${x - w} ${y}ZM${x - l * 0.8} ${y}L${x} ${y - w}L${x + l * 0.8} ${y}L${x} ${y + w}Z`; return p.glow(x, y, r * 4.4, c.hot, 1) + p.fill(ray(r * 3.6, r * 0.3), c.hot, 0.9) + p.fill(oval(x, y, r), c.hot); };
    const veil = (d: string, o: number) => p.fill(d, p.lin(0, 0, 0, 88, [0, c.own, o * 0.3], [0.5, c.own, o], [0.8, c.haze, o * 0.8], [1, c.haze, 0]));
    return p.sky(100, [0, c.top], [0.7, c.sky], [1, c.low]) + veil("M-4 0H26C38 20 54 26 60 44C64 58 52 70 58 88H22C16 70 30 58 24 44C18 30 2 20-4 0Z", 0.9) + veil("M60 0H96C104 18 124 26 124 46C124 62 112 72 116 90H70C68 74 84 62 82 46C80 30 64 20 60 0Z", 0.6) + veil("M140 0H176C180 18 196 28 192 46C188 62 176 70 182 88H142C138 72 156 60 154 44C152 28 142 18 140 0Z", 0.9) + p.stars(12, 70) +
      star(88, 40, 9) + star(124, 32, 11) + p.fill(pines([8, 98, 52], [30, 98, 38], [50, 98, 28], [150, 98, 30], [170, 98, 42], [193, 98, 56]), c.ink) + p.fill(pines([68, 98, 18], [86, 98, 23], [106, 98, 16], [126, 98, 21]), c.ink) + p.fill("M0 95C40 90 70 96 100 93S160 90 200 94V100H0Z", c.ink);
  },
  wall: (p) => {
    const { c } = p;
    // From the water at its foot. The stones shrink as they go up, and one window is lit at the top of it all.
    const edge = "M-6 22C40-2 104-6 150 8L156 104H-6Z";
    let rows = "", joints = "";
    for (let i = 0, y = 20; y < 104; i++, y += 4.2 + i * 1.15) {
      const bend = 24 - i * 1.9, at = (x: number) => y + bend * ((x - 96) / 100) ** 2 - 14 + i * 1.2, next = 4.2 + (i + 1) * 1.15;
      rows += `M-6 ${at(-6).toFixed(1)}Q74 ${(2 * at(74) - (at(-6) + at(154)) / 2).toFixed(1)} 154 ${at(154).toFixed(1)}`;
      for (let x = -4 + (i % 2) * (6 + i); x < 154; x += 12 + i * 2.6) joints += `M${x.toFixed(1)} ${at(x).toFixed(1)}v${(next + (i < 2 ? -1 : 0)).toFixed(1)}`;
    }
    return p.sky(92, [0, c.sky], [0.6, c.low], [1, c.haze]) + p.sea(88, [0, c.own], [1, c.sea]) + p.fill("M150 88C166 82 184 84 204 80V90H150Z", c.low) + p.solid(edge, p.lin(156, 0, 0, 40, [0, c.low], [0.35, c.body], [1, c.ink]), { rim: c.rim, from: [-2.4, 0.6], on: p.line(rows, c.ink, 1.7, 0.75) + p.line(joints, c.ink, 1.4, 0.6) }) +
      p.fill("M-6 22C40-2 104-6 150 8L154-6H-6Z", c.top) + p.solid("M-6 22C40-2 104-6 154 9V3C104-13 40-9-6 14Z", c.ink, { rim: c.haze, from: [0, 1.4] }) + p.glow(112, 24, 34, c.warm, 1) + p.fill("M107 30V22C107 16 117 16 117 22V30Z", c.warm) + p.fill("M109.500 30V23C109.500 19 114.500 19 114.500 23V30Z", c.hot) +
      p.fill(billow("-6 100 -6 92 6 90 14 93 28 88 40 91 48 88 64 93 78 89 86 92 104 87 118 92 128 89 142 86 154 90 168 92 178 90 192 93 206 91 206 100"), c.hot) + p.fill("M-4 97C40 93 80 100 120 96S180 94 204 97V104H-4Z", c.low) + p.line("M170 24l5 3 6-4M178 38l4 2 5-3", c.ink, 1.8);
  },
  keelhaul: (p) => {
    const { c } = p;
    // Two stems as thick as an arm over a wall, and every thorn long enough to see at arm's length.
    const stem = (at: (t: number) => readonly [number, number], wide: number, count: number, long: number, side: number) => {
      const line = `M${Array.from({ length: 41 }, (_, i) => at(i / 40).map((v) => v.toFixed(1)).join(" ")).join("L")}`; let thorns = "";
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count, [x, y] = at(t), [u, v] = at(t + 0.01), turn = Math.atan2(v - y, u - x), s = i % 2 === 0 ? side : -side, l = long * (0.85 + ((i * 3) % 4) * 0.09), q = (a: number, b: number) => `${(x + a * Math.cos(turn) - b * s * Math.sin(turn)).toFixed(1)} ${(y + a * Math.sin(turn) + b * s * Math.cos(turn)).toFixed(1)}`;
        thorns += `M${q(-7, 0)}Q${q(-3, l * 0.5)} ${q(-9, l)}Q${q(6, l * 0.55)} ${q(8, 0)}Z`;
      }
      return p.line(thorns, c.ink, 3.4) + p.fill(thorns, c.rim) + p.line(line, c.ink, wide + 3.6) + p.line(line, c.low, wide) + p.at(0, -wide * 0.24, p.line(line, c.own, wide * 0.24));
    };
    let joints = ""; for (let i = 0; i < 5; i++) { const y = 28 + i * 16; joints += `M0 ${y}H200`; for (let x = 12 + (i % 2) * 18; x < 200; x += 36) joints += `M${x} ${y}V${y + 16}`; }
    return p.sky(100, [0, c.haze], [0.3, c.low], [1, c.sky]) + p.glow(100, 0, 90, c.glow, 0.9) + p.solid("M-4 28H204V104H-4Z", p.lin(0, 28, 0, 100, [0, c.body], [1, c.ink]), { rim: c.rim, from: [0, 2], on: p.line(joints, c.ink, 2, 0.75) }) +
      stem((t) => [-14 + 228 * t, 56 + 24 * Math.sin(t * 7.4 + 0.5)], 9, 10, 20, 1) + stem((t) => [214 - 228 * t, 50 + 25 * Math.sin(t * 6.6 + 0.2)], 11, 10, 24, -1);
  },
};
