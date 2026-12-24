// Things a relic with no picture of its own is drawn as: a dozen objects of a lamp keeper's shelf, each in any colour.
// The relic's own words choose one (a "Brine Barrel" is a barrel), and where they name none its id does, always the same.

import { hashId } from "../../../../packages/shell/src/art/seed.ts";
import { fires, stuff } from "../skin-sprites.ts";
import type { Fire, Tone } from "./kit.ts";
import { drawn, oval, slab } from "./kit.ts";
import { plainLantern } from "./lanterns.ts";

const { brass, iron, wood, rope, paper, coral, pearl, slate, sea, night, wax, plum, leaf, hole, rim } = stuff;

/** A coil of slow match, its end stood up and burning. */
const wick = (tone: Tone, lit: Fire): string => drawn((p) => {
  const plait = "M134 128C146 106 118 96 113 76C111 66 117 58 116 50";
  return (
    p.glow(116, 46, 46, fires[lit].light, 0.7) +
    p.bar(plait, tone, 17) + p.line("M138 118l-13 -7M133 104l-14 -3M123 92l-12 4M118 76l-12 3M121 62l-11 -2", tone.dark, 3.4, 0.7) +
    p.flame(117, 56, 50, lit) +
    p.solid(oval(100, 160, 78, 26), tone) + p.solid(oval(100, 146, 66, 22), tone) + p.solid(oval(100, 133, 52, 17), tone) +
    p.line("M40 156l10 10M62 168l8 8M92 173l5 9M124 172l0 9M150 164l-4 9M54 142l8 8M80 154l5 8M112 156l2 8M140 148l-3 8", tone.dark, 3.4, 0.6) +
    p.fill(oval(100, 131, 26, 7), tone.dark)
  );
});

const candle = (tone: Tone): string => drawn((p) =>
  p.glow(100, 62, 72, fires.warm.light, 0.6) +
  p.solid("M72 96Q74 86 84 88Q92 92 100 87Q112 82 122 88Q130 92 128 104V166H72Z", wax) +
  p.solid("M72 98Q74 86 84 88Q92 92 92 104Q92 126 84 126Q78 126 79 112Q78 104 72 104Z", wax, { lit: 2, shade: 3 }) +
  p.line("M100 90V76", hole, 5) + p.flame(100, 82, 62, "warm") +
  p.solid("M30 156Q100 176 170 156Q168 184 132 186H68Q32 184 30 156Z", tone) + p.bar("M166 160C192 154 190 182 160 176", tone, 7));

const bell = (tone: Tone): string => drawn((p) =>
  p.bar("M84 34C76 8 124 8 116 34", iron, 8) +
  p.solid(oval(100, 170, 14), iron) +
  p.solid("M88 30H112C144 40 142 84 148 118Q152 142 172 152V164H28V152Q48 142 52 118C58 84 56 40 88 30Z", tone, { shade: 14 }) +
  p.line("M40 150Q100 162 160 150M56 116Q100 126 144 116", tone.dark, 5, 0.75) + p.line("M76 48Q66 72 66 100", rim, 6, 0.55));

const barrel = (tone: Tone): string => drawn((p) => {
  const body = "M48 26H152Q176 104 152 184H48Q24 104 48 26Z";
  return p.solid(body, wood, { shade: 16 }) + p.inside(body, p.line("M76 20Q60 104 76 190M100 20V190M124 20Q140 104 124 190", wood.dark, 4, 0.7)) +
    p.inside(body, p.solid("M20 46Q100 58 180 46V62Q100 74 20 62Z", tone, { lit: 2, shade: 5 }) + p.solid("M20 146Q100 158 180 146V162Q100 174 20 162Z", tone, { lit: 2, shade: 5 })) +
    p.solid(oval(100, 28, 52, 11), wood) + p.fill(oval(100, 28, 42, 7), wood.dark) + p.solid(oval(100, 106, 11), tone, { lit: 2, shade: 4 });
});

const urn = (tone: Tone): string => drawn((p) => {
  const body = "M70 58H130Q168 84 160 126Q152 160 122 172H78Q48 160 40 126Q32 84 70 58Z";
  return p.bar("M48 98C14 92 22 52 62 62M152 98C186 92 178 52 138 62", tone, 9) + p.solid(body, tone, { shade: 14 }) +
    p.inside(body, p.fill("M20 100H180V120H20Z", tone.dark, 0.6) + p.line("M20 110l10 -8l10 14l10 -14l10 14l10 -14l10 14l10 -14l10 14l10 -14l10 14l10 -14l10 14l10 -14l10 14l10 -14l10 14l10 -14", rim, 3, 0.6)) +
    p.solid(slab(60, 44, 80, 16, 6), tone) + p.solid("M66 44Q70 28 92 26Q92 14 100 14Q108 14 108 26Q130 28 134 44Z", tone) + p.solid(slab(66, 170, 68, 16, 5), tone);
});

const clock = (tone: Tone): string => drawn((p) =>
  p.bar("M100 34V18M84 14H116", brass, 7) + p.solid(oval(100, 108, 78), brass, { shade: 12 }) + p.solid(oval(100, 108, 62), paper, { lit: 2, shade: 5 }) +
  p.line("M100 56v8M100 152v8M48 108h8M144 108h8M63 71l5 5M132 140l5 5M137 71l-5 5M68 140l-5 5", wood.dark, 5) +
  p.inside(oval(100, 108, 58), p.fill("M30 128Q56 116 82 128T134 128T186 128V190H30Z", tone.base, 0.75)) +
  p.line("M100 108L100 70M100 108L126 122", hole, 7) + p.solid(oval(100, 108, 8), coral, { lit: 1.5, shade: 3 }));

const hook = (tone: Tone): string => drawn((p) =>
  p.solid(slab(38, 14, 34, 172, 6), wood, { shade: 10 }) + p.fill(oval(55, 34, 5) + oval(55, 166, 5), hole) +
  p.bar("M56 70H122C156 70 162 98 146 112C132 124 112 114 116 98", tone, 13) + p.bar("M58 126L104 74", tone, 9) + p.solid(oval(116, 98, 8), brass, { lit: 2, shade: 4 }));

const chime = (tone: Tone): string => drawn((p) =>
  p.line("M100 8V30M52 44V70M76 48V70M100 48V74M124 48V70M148 44V70M100 100V150", rope.light, 3) + p.solid("M34 40Q100 14 166 40L160 52Q100 34 40 52Z", wood) +
  [[44, 82], [68, 104], [116, 92], [140, 70]].map(([x, tall]) => p.solid(slab(x!, 66, 16, tall!, 7), tone, { lit: 2.5, shade: 5 })).join("") +
  p.solid(oval(100, 92, 13), pearl) + p.solid("M100 146L118 166L100 190L82 166Z", coral, { lit: 2, shade: 6 }));

const bottle = (tone: Tone): string => drawn((p) => {
  const body = "M84 38H116V66C146 78 152 96 152 118V170Q152 186 136 186H64Q48 186 48 170V118C48 96 54 78 84 66Z";
  return p.fill(body, hole, 0.5) + p.inside(body, p.fill("M30 112Q66 100 100 112T170 112V200H30Z", tone.base) + p.fill("M30 112Q66 100 100 112T170 112V121Q136 130 100 121T30 121Z", tone.light) + p.fill(oval(84, 146, 6) + oval(112, 160, 4) + oval(104, 138, 4), rim, 0.5)) +
    p.glass(body, { shine: "M62 104Q68 88 82 84Q74 100 74 128V160H62Z" }) + p.solid("M82 16H118L115 42H85Z", rope) + p.line("M82 60Q100 68 118 60", rope.base, 6) + p.solid("M114 62L138 78L128 98L106 80Z", paper, { lit: 2, shade: 5 });
});

/** A line with a lead on it, let down to find how deep the water is. */
const plumb = (tone: Tone): string => drawn((p) =>
  p.bar("M100 98C100 74 138 76 138 52C138 20 62 20 62 52C62 76 120 74 128 40", rope, 8) + p.solid("M88 94H112L132 160Q130 186 100 188Q70 186 68 160Z", tone, { shade: 12 }) +
  p.solid(oval(100, 96, 13), brass, { lit: 2, shade: 4 }) + p.fill(oval(100, 96, 5), hole) + p.line("M76 142Q100 150 124 142", tone.dark, 5, 0.7));

/** A lamp's glass chimney, lit from under. */
const chimney = (tone: Tone): string => drawn((p) => {
  const body = "M80 14H120C120 46 150 66 150 104C150 126 134 138 130 152H70C66 138 50 126 50 104C50 66 80 46 80 14Z";
  return p.glow(100, 108, 78, fires.warm.light, 0.5) + p.fill(body, hole, 0.4) + p.flame(100, 148, 64, "warm") + p.glass(body, { fill: 0.1, shine: "M64 100Q66 76 82 60Q76 84 76 116Q76 126 80 134Q64 122 64 100Z" }) + p.solid(slab(62, 148, 76, 14, 5), brass) + p.solid("M56 162H144L156 186H44Z", tone);
});

/** A pan on feet with ash or coals in it. */
const pan = (tone: Tone, lit: boolean): string => drawn((p) => {
  const lump = (x: number, y: number, r: number) => p.solid(`M${x - r} ${y + r * 0.4}L${x - r * 0.5} ${y - r * 0.7}L${x + r * 0.4} ${y - r * 0.8}L${x + r} ${y}L${x + r * 0.5} ${y + r * 0.8}H${x - r * 0.6}Z`, lit ? { light: fires.coal.heart, base: fires.coal.body, dark: fires.coal.edge } : slate, { lit: lit ? 0 : 2, shade: 5 });
  return (lit ? p.glow(100, 92, 86, fires.coal.light, 0.6) + p.flame(84, 88, 40, "coal") + p.flame(114, 86, 58, "coal") : p.line("M84 66C74 50 96 44 86 26M116 62C108 48 126 42 118 28", rim, 5, 0.35)) +
    lump(64, 100, 18) + lump(134, 100, 19) + lump(98, 90, 24) + p.bar("M50 160L40 186M150 160L160 186", iron, 9) + p.solid("M24 104H176C172 150 146 168 118 170H82C54 168 28 150 24 104Z", tone, { shade: 14 }) + p.solid(slab(16, 98, 168, 13, 6), tone);
});

/** The night itself, kept in a glass. */
const orb = (tone: Tone): string => drawn((p) => {
  const ball = oval(100, 88, 70);
  return p.glow(100, 88, 92, tone.light, 0.4) + p.solid(ball, night, { shade: 14 }) + p.inside(ball, p.fill("M118 40A50 50 0 1 0 146 112A42 42 0 1 1 118 40Z", fires.warm.heart) + p.fill(oval(134, 70, 4) + oval(150, 92, 3) + oval(126, 98, 3) + oval(62, 140, 3), rim)) + p.glass(ball, { fill: 0.05 }) + p.solid("M62 146Q100 170 138 146L150 172H162V186H38V172H50Z", tone);
});

type Thing = { readonly words: RegExp; readonly draw: (tone: Tone) => string };
/** The first whose words the relic's name or id holds. */
const things: readonly Thing[] = [
  { words: /match|fuse|wick|rope|coil/, draw: (t) => wick(t, "warm") },
  { words: /stub|candle|taper|wax/, draw: candle },
  { words: /hook|gaff|crook/, draw: hook },
  { words: /ash ?pan|pan\b|tray|grate/, draw: (t) => pan(t, false) },
  { words: /ember|coal|brazier|cinder/, draw: (t) => pan(t, true) },
  { words: /chime/, draw: chime },
  { words: /bell|gong|horn/, draw: bell },
  { words: /barrel|keg|cask|crate|chest/, draw: barrel },
  { words: /chimney|funnel/, draw: chimney },
  { words: /lamp|light|lantern|beacon|torch|pilot/, draw: (t) => plainLantern(true, t === sea || t === slate ? "cold" : "warm") },
  { words: /urn|pot\b|jug|vase|ash/, draw: urn },
  { words: /clock|watch|hour|dial|time/, draw: clock },
  { words: /sound|line\b|lead|anchor|weight/, draw: plumb },
  { words: /night|moon|dark|dusk|orb|pearl/, draw: orb },
  { words: /bottle|flask|vial|oil|brine|water|tide|salt|ink/, draw: bottle },
];
const tones: readonly Tone[] = [brass, coral, sea, plum, slate, leaf];

/** A picture for a relic nobody has drawn yet. `name` helps to choose, where the caller knows it. */
export function thingFor(id: string, name = ""): string {
  const seed = hashId(id);
  const said = `${name} ${id.replace(/^[a-z]+_/, "").replace(/_/g, " ")}`.toLowerCase();
  const thing = things.find((t) => t.words.test(said)) ?? things[seed % things.length]!;
  return thing.draw(tones[(seed >>> 5) % tones.length]!);
}
