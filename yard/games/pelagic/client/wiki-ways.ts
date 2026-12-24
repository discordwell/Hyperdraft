// The ways of an Unknown on its page of the wiki: each on the stone it is pressed on at the stop (stops.tsx), and before its
// price and before what it gives the sign that each has there (way-sign.tsx). The wiki's frame has no place for a sign in a
// way (packages/shell/src/wiki/frame/pages/events.tsx `WaysOf`), so the sheet draws them (skin-wiki.tsx), told from the
// same rules as the words are (wiki/unknowns.ts).

import type { WayRule } from "../mechanics/fall/gang.ts";
import { marks } from "../skin/marks.ts";
import { p } from "../skin/palette.ts";
import { UNKNOWNS, type Unknown } from "../wiki/unknowns.ts";
import { drawing } from "./flat.tsx";
import { slabArt } from "./drawn.ts";
import type { GlyphName } from "./shape.tsx";
import { url } from "./stone.ts";

const PAYS = { catch: "catch", health: "health", follower: "crowd", trick: "gang" } as const satisfies Record<Exclude<WayRule["pays"]["what"], "nothing">, GlyphName>;
const FRIEND = { w: 108, h: 72 };

const svg = (body: string, ink: string): string => url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${body.replaceAll("currentColor", ink)}</svg>`);
const sign = (name: GlyphName, ink: string): string => svg(marks[name], ink);
const friend = (card: string): string => `padding-left: calc(var(--p-friend) + 12px); min-height: calc(var(--p-friend) * ${FRIEND.h / FRIEND.w}); background: ${url(drawing(`crew/${card}`)(FRIEND))} 0 50% / var(--p-friend) auto no-repeat; align-content: center;`;

/** Before a text: its sign, and whether what follows it as a number comes or goes. A box with no letter in it has no height. */
const before = (picture: string, number = "\\200B"): string => `::before { content: "${number}"; background-image: ${picture}; }`;

function givesRule(at: string, gives: WayRule["gives"]): string {
  switch (gives.what) {
    case "nothing": return "";
    case "health":
    case "catch": return `${at} p${before(sign(gives.what, p.ink), "+")}`;
    case "practise": return `${at} p${before(sign("practise", p.ink))}`;
    case "some-keepsake": return `${at} p${before(sign("keepsake", p.ink))}`;
    case "pick": return `${at} p${before(sign(gives.colour, p.ink))}`;
    case "friend": return `${at} p { ${friend(gives.card)} }`;
  }
}

function rulesOf(u: Unknown): string {
  const page = `.wk :is(.wk-one-event, .wk-shown):has([data-art="met/${u.id}"])`;
  const ways = u.ways.map((w, i) => {
    const at = `${page} .wk-way:nth-child(${i + 1})`;
    // A friend is told in several lines: its stone is drawn as high as they are, so that no rim is stretched.
    const tall = w.sign?.gives.what === "friend";
    const stone = `${at} { ${tall ? "padding-top: 18px; " : ""}background: url("${slabArt(u.act, 620, tall ? 160 : 104, 5 + 6 * i)}") 0 0 / 100% 100% no-repeat; }`;
    if (w.sign === null) return stone;
    const { pays, gives } = w.sign;
    const price = pays.what === "nothing" ? "" : `${at} .wk-asks${before(sign(PAYS[pays.what], p.paper), "n" in pays ? "−" : undefined)}`;
    return [stone, price, givesRule(at, gives)].join("\n");
  });
  const brings = u.brings?.sign.gives;
  return [...ways, brings?.what === "friend" ? `${page} .wk-note { ${friend(brings.card)} display: flex; align-items: center; }` : ""].join("\n");
}

export const WAYS = `
.wk { --p-friend: ${FRIEND.w}px; }
.wk .wk-waysof { gap: 6px; }
.wk .wk-way { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; min-height: 66px; padding: 14px 34px 24px 30px; }
/* Its name and its price, and under them what it gives: beside them a friend had four short lines. */
.wk .wk-way > header { flex: 1 0 100%; justify-content: flex-start; align-items: center; gap: 4px 14px; }
.wk .wk-way b { line-height: 1.1; }
.wk .wk-way > p { box-sizing: border-box; flex: 1 0 100%; margin: 0; line-height: 1.3; }
.wk .wk-asks { float: none; flex: none; margin: 0; padding: 3px 14px 3px 10px; border-radius: 99px; font-size: 19px; }
.wk .wk-way :is(p, .wk-asks)::before { display: inline-block; padding-left: 1.75em; line-height: 1.45em; vertical-align: baseline; background: left center / 1.45em 1.45em no-repeat; }
[data-form="phone"].wk-root { --p-friend: 72px; }
[data-form="phone"].wk-root .wk-one-event { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 18px; }
[data-form="phone"].wk-root .wk-one-event h1 { font-size: 30px; }
[data-form="phone"].wk-root .wk-way { min-height: 44px; padding: 11px 22px 16px 20px; gap: 4px 12px; }
[data-form="phone"].wk-root .wk-way b { font-size: 18px; }
[data-form="phone"].wk-root .wk-way > p { font-size: 16px; line-height: 1.25; }
[data-form="phone"].wk-root .wk-asks { padding: 1px 11px 1px 8px; font-size: 16px; }
${UNKNOWNS.map(rulesOf).join("\n")}
`;
