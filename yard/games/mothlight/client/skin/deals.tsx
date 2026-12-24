// Mothlight's deals as a player finds them (packages/shell/src/ui/Deals.tsx): a card each, larger than any in the deck,
// with a night of its own over the deal's words, and a round mark cut from the same picture. The pictures are drawn as the
// cards' are (card-art/kit.ts); a deal nobody has drawn yet shows its letters.

import type { CSSProperties, ComponentProps } from "react";
import type { DealDress } from "../../../../packages/shell/src/game.ts";
import { dealLetters } from "../../../../packages/shell/src/ui/Deals.tsx";
import type { Picture, Plan } from "../card-art/kit.ts";
import { drawn, oval } from "../card-art/kit.ts";
import { lantern, moth } from "../card-art/things.ts";
import { asText } from "../../../../packages/shell/src/theme/text.ts";

const LAMP = "255, 207, 120", MOON = "214, 236, 246", NIGHT = "7, 13, 34";

type Night = { readonly plan: Plan; /** The middle of its mark, in the picture's own 200 by 100. */ readonly at: number; readonly paint: Picture };

const NIGHTS: Readonly<Record<string, Night>> = {
  // A boat so full that the water is at its edge.
  "nothing-overboard": {
    plan: "wall", at: 100,
    paint: (p) => {
      const { c } = p;
      const crate = (x: number, y: number, w: number, h: number) => p.at(x, y, p.solid(`M0 0H${w}V${h}H0Z`, c.body) + p.line(`M3 3L${w - 3} ${h - 3}M${w - 3} 3L3 ${h - 3}`, c.ink, 1.6, 0.7));
      const barrel = (x: number, y: number) => p.at(x, y, p.solid("M2 0H16C20 8 20 16 16 24H2C-2 16-2 8 2 0Z", c.low) + p.line("M0 7H18M0 17H18", c.ink, 1.8, 0.8));
      const load = crate(66, 38, 26, 20) + crate(94, 32, 22, 26) + barrel(118, 34) + crate(76, 20, 20, 18) + p.at(106, 21, lantern(p), 0, 0.24) + barrel(48, 38);
      const hull = p.solid("M28 56H172C168 72 156 82 142 84H58C44 82 32 72 28 56Z", c.body, { on: p.line("M34 66H166", c.ink, 1.6, 0.6) }) + p.line("M28 56H172", c.rim, 2.4);
      return p.sky(66) + p.stars(14, 40) + p.glow(106, 20, 60, c.warm, 0.5) + load + p.sea(66) + hull +
        p.fill("M0 74C20 68 36 78 58 73S104 78 126 72S172 78 200 71V100H0Z", p.lin(0, 70, 0, 100, [0, c.sea], [1, c.deep])) + p.line("M0 74C20 68 36 78 58 73S104 78 126 72S172 78 200 71", c.rim, 1.8, 0.9) + p.glitter(106, 78, 98, 60, c.warm, 0.6);
    },
  },
  // Two of them, one far larger than the other, so that they are no pair of eyes; each has its own road on the water.
  "two-moons": {
    plan: "tide", at: 88,
    paint: (p) => {
      const { c } = p;
      return p.sky(64, [0, c.top], [0.7, c.sky], [1, c.low]) + p.stars(18, 46) + p.moon(76, 34, 21) + p.moon(130, 48, 10) + p.fill("M0 64C24 54 40 60 58 64ZM150 64C168 55 184 57 200 60V64Z", c.ink, 0.8) +
        p.sea(64) + p.glitter(76, 64, 99, 52, c.hot, 0.95) + p.glitter(130, 64, 99, 24, c.hot, 0.8) + p.at(100, 74, p.solid("M-13 0H15C12 6 8 8 2 8H-6C-10 8-12 5-13 0Z", c.body) + p.fill("M0-1V-20C8-14 11-8 11-2Z", c.ink) + p.line("M0 0V-21", c.ink, 1.6));
    },
  },
  // The wind takes everything but the flame.
  "keep-it-lit": {
    plan: "wick", at: 100,
    paint: (p) => {
      const { c } = p;
      const gust = "M-6 24C30 14 52 30 84 20M-6 44C24 36 40 50 66 42M-6 64C26 56 44 72 70 62M128 26C150 16 172 32 206 20M136 48C158 40 178 54 206 44M130 70C154 60 176 76 206 64";
      return p.sky(100, [0, c.top], [0.6, c.sky], [1, c.low]) + p.stars(10, 40) + p.line(gust, c.haze, 3.4, 0.5) + p.line(gust, c.rim, 1.2, 0.8) + p.fill("M0 92C40 84 70 92 100 89S164 92 200 86V100H0Z", c.ink) +
        p.glow(100, 52, 78, c.glow, 0.95) + p.at(100, 50, lantern(p), 7, 0.86) + p.specks([[142, 30, 1.6], [154, 40, 1.1], [163, 25, 1.3], [148, 58, 1]], c.warm, 0.9);
    },
  },
  // A hand of cards, and the fire has all of them by the top.
  "all-to-ash": {
    plan: "ash", at: 100,
    paint: (p) => {
      const { c } = p;
      const edge = "M-15-50L-11-46-7-51-3-45 2-49 6-44 10-48 15-45";
      const leaf = (turn: number, tall: number) => p.at(100, 118, p.at(0, -tall, p.solid(`${edge}V30H-15Z`, p.lin(0, -50, 0, 26, [0, c.warm], [0.16, c.glow], [0.4, c.hot], [1, c.haze])) + p.line("M-9-24H9M-9-15H9M-9-6H4", c.own, 1.8, 0.55) + p.line(edge, c.ink, 5) + p.line(edge, c.warm, 2.4)), turn);
      return p.sky(100, [0, c.ink], [0.5, c.top], [1, c.sky]) + p.glow(100, 38, 104, c.glow, 0.95) + p.flame(48, 46, 34) + p.flame(152, 46, 34) + p.flame(74, 32, 40) + p.flame(126, 32, 40) + p.flame(100, 28, 46) +
        leaf(-42, 34) + leaf(42, 34) + leaf(-21, 38) + leaf(21, 38) + leaf(0, 40) + p.flame(62, 40, 18) + p.flame(138, 41, 16) + p.flame(88, 30, 15) + p.flame(113, 31, 18) +
        p.specks([[30, 22, 1.8], [44, 8, 1.5], [66, 5, 1.3], [128, 4, 1.4], [158, 12, 1.8], [172, 26, 1.4], [20, 40, 1.2], [182, 44, 1.2]], c.glow);
    },
  },
  // What hung before those teeth is on its way up, in the arms of a moth.
  "stolen-light": {
    plan: "tide", at: 112,
    paint: (p) => {
      const { c } = p;
      const teeth = "M58 62L62 73 67 61 72 74 78 61 83 72 88 60Z", under = "M50 90L56 80 61 90 67 79 73 90 79 80 85 91 90 82 94 92Z";
      return p.sky(100, [0, c.sky], [0.5, c.top], [1, c.deep]) + p.glow(142, 36, 86, c.warm, 0.95) + p.glow(142, 40, 34, c.hot, 0.9) +
        p.solid("M-8 34C14 26 46 32 66 46C80 54 90 57 95 59C84 63 70 63 58 63C46 65 40 72 44 82C50 90 72 91 98 92C84 102 40 108-8 106Z", c.ink, { rim: c.rim, from: [-2, 1.2] }) + p.fill(teeth, c.rim) + p.fill(under, c.rim) + p.fill(oval(44, 49, 5.6), c.low) + p.fill(oval(46, 48, 2.6), c.ink) +
        p.line("M34 34C38 8 66 2 86 18", c.ink, 3.4) + p.line("M34 33C38 7 66 1 86 17", c.rim, 1, 0.8) + p.line("M86 18L92 14M86 18L93 20M86 18L90 25", c.ink, 1.8) +
        p.at(144, 32, moth(p, { wing: c.haze, under: c.low, body: c.ink, vein: c.own, eye: c.body }), 24, 0.98) + p.fill(oval(136, 56, 7.5), p.rad(136, 56, 8, [0, c.hot], [0.6, c.hot], [1, c.warm])) + p.glow(136, 56, 26, c.hot, 0.8) + p.specks([[122, 62, 1.6], [112, 60, 1.3], [104, 52, 1.2], [98, 42, 1.4], [94, 32, 1.1]], c.warm, 0.95);
    },
  },
  // The stars have gone a long way round, and there is one small light under them.
  "the-long-night": {
    plan: "start", at: 100,
    paint: (p) => {
      const { c } = p;
      const arc = (r: number, from: number, long: number) => { const at = (a: number) => `${(100 + r * Math.cos(a)).toFixed(1)} ${(30 + r * 0.92 * Math.sin(a)).toFixed(1)}`; return `M${at(from)}A${r} ${(r * 0.92).toFixed(1)} 0 0 1 ${at(from + long)}`; };
      const trails = (color: string, width: number, opacity: number, nth: number) => p.line(Array.from({ length: 17 }, (_, i) => (i % 3 === nth ? arc(9 + i * 6.4, 2.1 + ((i * 2.4) % 1.7), 1.5 + ((i * 1.3) % 0.8)) + arc(9 + i * 6.4, 4.7 + ((i * 1.9) % 1.5), 1.1 + ((i * 0.9) % 0.7)) : "")).join(""), color, width, opacity);
      return p.sky(76, [0, c.ink], [0.6, c.top], [1, c.sky]) + trails(c.rim, 1.5, 0.85, 0) + trails(c.haze, 1.1, 0.6, 1) + trails(c.warm, 1.2, 0.6, 2) + p.fill(oval(100, 30, 2.4), c.hot) +
        p.sea(76) + p.fill("M0 76C20 70 38 72 52 76ZM150 76C164 69 184 68 200 71V76Z", c.ink) + p.glow(100, 70, 34, c.glow, 0.95) + p.glitter(100, 78, 100, 26, c.glow, 0.95) + p.at(100, 80, p.solid("M-17 0H19C15 7 10 10 3 10H-8C-13 10-16 6-17 0Z", c.body), 0) + p.at(101, 68, lantern(p), 0, 0.24);
    },
  },
};

const pictures = new Map<string, string>();
/** The picture as a page's background, drawn once. */
function pictureOf(deal: string): string | null {
  const night = NIGHTS[deal];
  if (night === undefined) return null;
  let url = pictures.get(deal);
  if (url === undefined) pictures.set(deal, (url = `url("data:image/svg+xml,${encodeURIComponent(drawn(deal, night.plan, night.paint))}")`));
  return url;
}

const CREAM = "#f7f2df", INK = "#16213f";

function DealCard({ deal, held, won, phone }: ComponentProps<DealDress["Card"]>) {
  const picture = deal === null ? null : pictureOf(deal.id);
  const dark = deal === null;
  const box: CSSProperties = {
    display: "flex", flexDirection: "column", height: "100%", boxSizing: "border-box", overflow: "hidden", borderRadius: phone ? 12 : 18,
    border: `${phone ? 2.5 : 4}px solid ${held ? `rgb(${LAMP})` : dark ? `rgba(${MOON}, 0.4)` : "#c99a3f"}`, background: dark ? `rgba(${NIGHT}, 0.74)` : CREAM, color: dark ? "var(--paper)" : INK,
    boxShadow: held ? `0 0 30px rgba(${LAMP}, 0.55)` : "0 6px 18px rgba(0, 0, 0, 0.4)", transform: held && !phone ? "translateY(-8px)" : "none", transition: "transform 140ms, box-shadow 140ms",
  };
  return (
    <span style={box}>
      {picture !== null && <span aria-hidden="true" style={{ flex: phone ? "0 1 32%" : "0 1 42%", background: `${picture} center/cover`, borderBottom: `2px solid ${INK}` }} />}
      {/* The picture gives way to a long deal's words, and none of them is cut (filmed on a phone, 2026-12-23). */}
      <span style={{ flex: "1 0 auto", display: "grid", alignContent: "start", justifyItems: "center", gap: phone ? 3 : 10, padding: phone ? "5px 8px 0" : "18px 18px 0", textAlign: "center" }}>
        <span className="display" style={{ fontSize: asText(phone ? 17 : 27), lineHeight: 1.05 }}>
          {deal === null ? DEALS_DRESS.words.none.title : deal.name}
        </span>
        <span style={{ fontSize: asText(phone ? 13 : 18), lineHeight: phone ? 1.2 : 1.28, fontWeight: 500, textWrap: "balance" }}>{deal === null ? DEALS_DRESS.words.none.line : deal.face}</span>
        {won > 0 && <span className="display" style={{ fontSize: asText(phone ? 13 : 17), color: "#8a5f13" }}>{won === 1 ? "Won once" : `Won ${won} times`}</span>}
      </span>
    </span>
  );
}

/** Round, the deal's picture in it: in a ring of lamplight once won with, dimmed until tried, and closed until met. */
function DealMarkOf({ mark, size }: ComponentProps<DealDress["Mark"]>) {
  const { deal, won, tried, seen } = mark;
  const picture = seen ? pictureOf(deal.id) : null;
  const ring = Math.max(1.5, size / 16);
  const at = NIGHTS[deal.id]?.at ?? 100;
  // The picture is twice as wide as it is high: drawn a little larger than the mark, with the deal's own middle in its middle.
  const high = size * 1.25;
  return (
    <span style={{ position: "relative", display: "grid", placeItems: "center", width: size, height: size, flex: "none" }}>
      <span
        aria-hidden="true"
        className="display"
        style={{
          display: "grid", placeItems: "center", width: size, height: size, boxSizing: "border-box", borderRadius: "50%", fontSize: size * 0.42, lineHeight: 1, color: "var(--paper)",
          border: `${ring}px ${seen ? "solid" : "dashed"} ${won > 0 ? `rgb(${LAMP})` : `rgba(${MOON}, ${tried ? 0.75 : 0.45})`}`,
          background: picture === null ? `rgba(${NIGHT}, 0.8)` : `${picture} ${size / 2 - ring - (at / 100) * high}px 50%/${2 * high}px ${high}px no-repeat`,
          ...(won > 0 ? { boxShadow: `0 0 ${size / 3}px rgba(${LAMP}, 0.6)` } : tried || !seen ? {} : { filter: "saturate(0.55) brightness(0.72)" }),
        }}
      >
        {!seen ? "?" : picture === null ? dealLetters(deal.name) : null}
      </span>
      {won > 1 && <span className="display" style={{ position: "absolute", right: -size * 0.12, bottom: -size * 0.1, minWidth: size * 0.42, height: size * 0.42, borderRadius: size, display: "grid", placeItems: "center", background: `rgb(${LAMP})`, color: INK, fontSize: size * 0.32, lineHeight: 1 }}>{won}</span>}
    </span>
  );
}

export const DEALS_DRESS: DealDress = {
  Card: DealCard,
  Mark: DealMarkOf,
  words: { wall: "Deals", none: { title: "No deal", line: "The crossing as it is." } },
};
