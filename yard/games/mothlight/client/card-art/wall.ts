// The Wall: cold green water, stone, and white where they meet.

import { billow, oval, type Pen, type Picture, ribbon, spark } from "./kit.ts";
import { lantern, pines, rope } from "./things.ts";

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
    // Each rope goes over and under the other by turns, so the second is drawn on the first and the first again where it is on top.
    const left = rope(p, "M-8 40C24 44 48 42 68 41C90 40 104 28 128 27C146 27 152 38 152 50S146 73 128 73C104 72 90 60 68 59C48 58 24 56-8 60", 12, c.rim, c.own), right = rope(p, "M208 40C176 44 152 42 132 41C110 40 96 28 72 27C54 27 48 38 48 50S54 73 72 73C96 72 110 60 132 59C152 58 176 56 208 60", 12, c.own, c.sea);
    return p.sky(100, [0, c.low], [0.5, c.sky], [1, c.top]) + p.glow(100, 30, 110, c.haze, 0.55) + p.fill("M-4 96C40 88 80 98 120 92S180 90 204 94V104H-4Z", c.deep, 0.6) + p.at(4, 5, p.line("M-8 40C24 44 48 42 68 41C90 40 104 28 128 27C146 27 152 38 152 50S146 73 128 73C104 72 90 60 68 59C48 58 24 56-8 60M208 40C176 44 152 42 132 41C110 40 96 28 72 27C54 27 48 38 48 50S54 73 72 73C96 72 110 60 132 59C152 58 176 56 208 60", c.deep, 13, 0.45)) +
      right + left + p.inside("M70 16H130V51H70ZM136 51H172V70H136ZM30 50H66V78H30Z", right);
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
    const iron = "M-4-22H4V34C16 33 26 24 30 12L22 14L38-6L46 18L39 14C34 34 18 46 0 50C-18 46-34 34-39 14L-46 18L-38-6L-22 14L-30 12C-26 24-16 33-4 34ZM-24-20H24V-13H-24ZM-28-16.500a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0-9 0M19-16.500a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0-9 0";
    return p.sky(100, [0, c.haze], [0.3, c.low], [1, c.sea]) + p.fill("M60-4H92L52 104H-8ZM112-4H128L132 104H98ZM150-4H176L212 104H170Z", c.glow, 0.13) +
      p.fill("M-4 84C30 74 60 86 100 82S170 76 204 84V104H-4Z", c.ink) + p.line("M112-6L107 14", c.ink, 4.4, undefined, "6 5") + p.glow(108, 30, 58, c.warm, 0.95) +
      p.at(96, 44, p.solid(iron, c.ink, { rim: c.haze, from: [1.6, 1.4] }) + p.line(oval(0, -29, 7), c.ink, 4) + p.line("M-6-31A7 7 0 0 1 4-35", c.haze, 1.2), 14, 1.12) + p.at(108, 34, lantern(p), 0, 0.36) +
      p.fill("M36 88C30 70 42 62 36 44C48 58 40 70 46 88ZM48 88C46 76 54 70 54 58C62 72 54 78 56 88ZM150 86C146 72 156 66 154 52C164 66 156 74 160 86Z", c.sea) + p.line("M38 86C34 72 44 62 38 50M152 84C149 73 158 66 156 57", c.own, 1.4, 0.8) + p.fill("M-4 90C40 84 60 94 104 89S170 86 204 90V104H-4Z", c.deep) + p.specks([[62, 30, 2.4], [66, 20, 1.6], [60, 12, 2], [140, 40, 1.4], [144, 30, 2]], c.glow, 0.7);
  },
  glass: (p) => {
    const { c } = p;
    // Worn, not blown: a broken piece with a flat face and a thick edge, or it is a drop.
    const lump = "M44 62C38 50 52 28 70 16C80 9 124 8 136 15C152 24 164 48 158 60C152 74 134 82 108 82C82 82 52 78 44 62Z", top = "M62 50C60 40 72 26 82 21C92 17 116 16 125 20C136 26 144 40 141 48C137 57 124 60 104 60C86 60 66 59 62 50Z";
    return p.sky(30, [0, c.deep], [1, c.sky]) + p.fill("M0 30H200V100H0Z", p.lin(0, 30, 0, 100, [0, c.ink], [1, c.deep])) + p.line("M0 30H200", c.own, 1.2, 0.5) + p.glow(108, 84, 92, c.low, 1) + p.fill(oval(112, 90, 62, 13), c.own, 0.7) + p.fill(oval(116, 91, 40, 7), c.glow, 0.8) +
      p.solid(lump, p.lin(60, 20, 140, 84, [0, c.sea], [0.5, c.low], [0.8, c.own], [1, c.glow]), { rim: c.rim, from: [1.6, 2], on: p.fill("M158 60C152 74 134 82 108 82C94 82 80 81 68 77C90 74 130 74 141 48L152 40C158 48 160 54 158 60Z", c.glow, 0.55) + p.fill(top, p.lin(66, 22, 136, 58, [0, c.low], [1, c.own])) + p.line("M62 50C60 40 72 26 82 21C92 17 116 16 125 20", c.rim, 2, 0.8) + p.line("M45 60L62 50M125 20L138 16M141 48L159 58", c.rim, 1.3, 0.5) + p.fill(oval(92, 36, 2.4) + oval(112, 44, 1.6) + oval(104, 28, 1.4) + oval(120, 32, 2), c.glow, 0.7) }) +
      p.fill("M-4 74C18 66 38 66 52 76C70 88 58 86 40 88S10 88-4 90ZM204 72C184 66 168 68 156 76C148 84 156 86 170 88L204 90Z", c.ink) + p.line("M4 73C20 67 38 67 50 75M158 75C170 68 184 67 198 71", c.low, 1.3, 0.8) + p.specks([[24, 56, 1.6], [34, 46, 1.2], [18, 82, 1.8], [30, 78, 1.3], [174, 48, 1.5], [184, 60, 1.2], [176, 80, 1.8], [188, 42, 1.2]], c.own, 0.7);
  },
  breakers: (p) => {
    const { c } = p;
    const face = (d: string, y: number, foot: number) => p.fill(d, p.lin(0, y, 0, foot, [0, c.own], [0.25, c.low], [1, c.deep]));
    const fall = "M-6 48H118C116 58 110 56 107 68C104 61 99 62 95 76C92 67 86 67 80 82C78 71 71 71 64 88C62 76 54 76 46 92C44 80 36 80 26 95C24 84 14 86 4 98L-6 100Z";
    // Each breaks at another place: white where it has fallen, green where it still stands.
    return p.sky(12, [0, c.sky], [1, c.haze]) + p.fill("M0 12H200V100H0Z", p.lin(0, 12, 0, 40, [0, c.low], [1, c.deep])) + p.fill(ribbon("-6 19 3 30 18 6 58 19 3 84 18 1") + ribbon("112 17 1 150 18 5 182 17 6 206 18 5"), c.haze) +
      face("M-6 40C30 38 60 30 96 29S170 32 206 31V70H-6Z", 28, 56) + p.fill(billow("70 36 78 30 90 27 100 25 114 27 126 24 140 27 152 25 166 27 178 25 192 28 206 26 206 40 194 43 184 40 170 45 158 41 146 46 134 42 120 44 108 40 94 41 84 38"), c.rim) + p.line("M-6 40C20 39 50 33 74 32", c.rim, 2) +
      face("M-6 58C20 50 50 47 80 48C120 48 150 56 206 60V104H-6Z", 48, 88) + p.line("M124 56C126 66 132 74 142 82M146 59C150 68 156 74 166 82M168 61C173 69 180 75 190 82M188 62C192 67 198 72 204 76", c.own, 1.8, 0.55) + p.line("M110 50.500C140 52 160 57 206 60", c.hot, 2.6) +
      p.at(5, 6, p.fill(fall, c.haze)) + p.fill(fall + billow("-6 52 4 46 18 44 30 39 46 41 58 37 74 40 86 38 98 43 110 46 124 51 112 58 90 54 60 52 30 54"), c.hot) + p.line("M12 54C10 64 6 72 2 80M34 52C32 62 28 70 24 78M56 50C55 60 51 66 48 74M76 50C75 58 73 62 70 68M94 51C93 56 92 60 90 64", c.own, 2, 0.75) +
      p.fill(billow("-6 104 -6 88 8 86 20 89 34 84 48 87 60 83 76 87 90 84 104 88 118 85 132 89 146 86 158 89 172 86 188 89 206 87 206 104"), c.hot) + p.fill("M-4 95C30 90 60 98 100 94S170 91 204 96V104H-4Z", c.own) + p.specks([[116, 40, 1.8], [128, 44, 1.4], [100, 34, 1.5], [136, 50, 1.2], [108, 72, 1.6], [98, 84, 1.4], [60, 24, 1.3], [72, 22, 1.1]], c.hot);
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
    // They sit as they do on a keel: thick at the forefoot, over and beside each other, open at the top, and every lip sharp.
    const crust = [[-23, 51, 0.8, 196], [-11, 54, 0.9, 192], [0, 57, 0.7, 188], [12, 59, 1, 196], [25, 61, 0.7, 186], [37, 63, 1.1, 192], [50, 66, 0.8, 184], [61, 68, 1.2, 196], [73, 70, 0.8, 186], [96, 75, 1, 196], [108, 78, 1.5, 188], [124, 81, 1.9, 172], [138, 74, 1.7, 140], [150, 62, 1.3, 122], [158, 49, 1.6, 114], [164, 34, 1, 106], [168, 20, 1.2, 102], [115, 67, 0.8, 180], [134, 62, 0.9, 146], [50, 57, 0.6, 192]] as const;
    const each = (shape: string) => crust.map(([x, y, s, turn]) => { const a = (turn * Math.PI) / 180; return shape.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, u: string, v: string) => `${(x + (+u * Math.cos(a) - +v * Math.sin(a)) * s).toFixed(1)} ${(y + (+u * Math.sin(a) + +v * Math.cos(a)) * s).toFixed(1)}`); }).join("");
    const keel = "M-30 45C30 64 90 73 128 77C158 56 166 24 168 -6";
    return p.sky(100, [0, c.low], [0.6, c.low], [1, c.sky]) + p.glow(204, 4, 120, c.haze, 0.9) + p.fill("M96 104L150 40L176 26L200 6V60L150 104Z", c.haze, 0.16) +
      p.at(20, -20, p.line("M108 78L206 18", c.body, 4) + p.fill("M164-6H190C186 30 164 62 128 77Z", c.deep) +
      p.fill("M-30-6H168C166 24 158 56 128 77C90 73 30 64-30 45Z", p.lin(150, 60, 30, 0, [0, c.body], [1, c.ink])) + p.line("M161 2C120 8 60 2-30-8M158 18C120 26 60 17-30 4M153 34C120 42 60 33-30 17M143 50C116 58 60 49-30 31", c.ink, 2.2) + p.line(keel, c.ink, 13) +
      p.fill(each("M-9 2Q-5 -2 -4 -8L-2 -6L0 -11L2 -6.5L4 -9Q5 -2 9 2Z"), c.hot) + p.line(each("M-3 -4.5L-4.6 0M0.4 -1.5L0.5 1M3.4 -5L5 -0.5"), c.own, 1.4) + p.fill(each("M-2.4 -5.5L0 -8L2.6 -5.5L0 -3.5Z"), c.ink) + rope(p, "M44-6L82 73", 6.4, c.rim, c.sea) + p.line("M78 66L70 76M84 70L88 82M81 72L79 84", c.rim, 1.4)) + p.specks([[186, 62, 2.2], [178, 74, 1.5], [192, 48, 1.5], [188, 84, 1.8], [40, 66, 1.6], [34, 78, 1.2]], c.rim, 0.7);
  },
};
