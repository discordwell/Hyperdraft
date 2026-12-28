// How the title's page is laid under the game's name (title.tsx): CONTINUE over the width of the three blocks while a run is
// saved, else the game's sentence; the three in a row on cells of their own; the line under REGULAR and the one under HARD;
// and the small rest at the foot. All of it stands in the sheet, measured on the page's own box (`cqw`, `cqh`: the left half of the screen), so that
// the page the build draws before the script (packages/shell/src/app/early.ts) lies the same at any window.
//
// The sheet dresses a button by what the shell's ways have on it (app/Starts.tsx): `data-lit` the one to press, `data-asking`
// the one that asks first.

import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { asText } from "../../../../packages/shell/src/theme/text.ts";
import { INK as I, tone } from "../skin.tsx";
import { ROWS } from "./digs.ts";
import { inRules } from "./theatre.tsx";
import { FRONT, WAY, wayStone } from "./ways.ts";
import type { Way } from "./ways.ts";

/** The three, each by its control's name. */
export const WAYS: readonly (readonly [Way, string])[] = [["regular", "new-regular"], ["hard", "new-hard"], ["tutorial", "lesson"]];

/** What stands over the three: the game's sentence, CONTINUE, on a phone his last runs in the sentence's place, or something small of one line. */
export type Over = "hook" | "past" | "continue" | "small";

/** From one block to the next, in cells: they stand side by side, each over the side of the one before. A phone spreads them over the page's width. */
const PITCH = FRONT.w + 2;
const ROW = 2 * PITCH + WAY.w;
/** A room for lines of words, which grows as they do. */
const lines = (px: number) => `calc(${px}px*(1 + var(--text-more, 0)))`;
/** How high each `Over` is, and the room to the blocks in px. */
const HIGH = {
  desk: { hook: lines(62), past: lines(62), continue: lines(96), small: lines(62), near: 14 },
  phone: { hook: lines(50), past: `${PHONE.tap}px`, continue: "48px", small: `${PHONE.tap}px`, near: 5 },
} as const;
/** The room the lines under REGULAR and HARD have, and the foot under them in px. */
const UNDER = { desk: { says: lines(78), foot: 72 }, phone: { says: lines(36), foot: 4 } } as const;

const PICTURE = Object.fromEntries(WAYS.map(([way]) => [way, inRules(`way-${way}`, () => wayStone(way))])) as Readonly<Record<Way, () => string>>;

/** The page's sheet. */
export function titleSheet(phone: boolean): string {
  const page = ".mine-title [data-region=title]", way = `${page} button.way.way`, first = `${page} button.goes-on.goes-on`, less = `${page} button.less.less`;
  const on = phone ? ":focus-visible" : ":is(:hover,:focus-visible)", form = phone ? "phone" : "desk", high = HIGH[form], under = UNDER[form], side = phone ? 2 * PHONE.edge : 40;
  // The foot is as wide as what stands in it, for the page is half the window's width alone and it may stand past that. Regression (a player by
  // hand, 2026-12-28): SEE THE ENDING came to it after a lost run, and SETTINGS and CREDITS were pressed narrower than their words.
  const cells = (n: number) => `calc(${n}*var(--cell))`, row = `calc(2*var(--pitch) + ${WAY.w}*var(--cell))`;
  // The line about recording is in the page whether it is due or not, and hidden when it is not (app/NewRun.tsx `RecordNotice`): then it takes no room.
  const notice = "[data-region=record-notice]", gone = "[style*=hidden]";
  // A cell is a third larger than the scene's, or as large as there is room for: the three are the largest things after the name.
  const cell = `min(${(1.3 / ROWS) * 100}cqh,calc((100cqw - ${side}px)/${ROW}),calc((100cqh - var(--top) - var(--high) - ${under.says} - ${high.near + under.foot}px - var(--told))/${WAY.h}))`;
  return `
  ${page}{position:absolute;inset:0;container:delve-title/size}
  ${page}>*{--top:${phone ? "40cqh" : "calc(50cqh - 136px)"};--high:${high.hook};--told:0px;--cell:${cell};--x:${phone ? `${PHONE.edge}px` : `calc((100cqw - ${ROW}*var(--cell))/2)`};--pitch:${phone ? `calc((100cqw - ${side}px - ${WAY.w}*var(--cell))/2)` : cells(PITCH)};--y:calc(var(--top) + var(--high) + ${high.near}px)}
  ${(["past", "continue", "small"] as const).map((over) => `${page}[data-over=${over}]>*{--high:${high[over]}}`).join("\n  ")}
  ${phone ? `${page}:has(${notice}:not(${gone}))>*{--told:${lines(20)}}` : ""}
  ${page} ${notice}${gone}{display:none}
  ${page}>:is(.over,.goes-on){position:absolute;box-sizing:border-box;left:var(--x);top:var(--top);height:var(--high)}
  ${page}>.over{width:${phone ? `calc(100cqw - ${PHONE.edge}px)` : row};text-align:${phone ? "left" : "center"}}
  ${page}>.goes-on{width:${row}}
  ${page} [data-words=story]{font-size:${asText(phone ? 13 : 20)};line-height:${phone ? 1.28 : 1.5}}
  ${way}{position:absolute;top:var(--y);width:${cells(WAY.w)};height:${cells(WAY.h)};background:none!important;border:0!important;padding:0!important;min-width:0!important;min-height:0!important;cursor:pointer;color:${I.paper}!important;outline-offset:3px}
  ${way}>i{position:absolute;inset:0;background-size:100% 100%;image-rendering:pixelated;filter:brightness(.88) saturate(.9)}
  ${WAYS.map(([x, control], i) => `${way}[data-control=${control}]{left:calc(var(--x) + ${i}*var(--pitch))}\n  ${way}[data-control=${control}]>i{background-image:${PICTURE[x]()}}`).join("\n  ")}
  ${way}>span{position:absolute;box-sizing:border-box;left:0;bottom:${cells(phone ? 1 : 3)};width:${cells(FRONT.w)};min-height:${cells(phone ? 12 : 11)};display:flex;align-items:center;justify-content:center;background:${I.text};border:${phone ? 2 : 3}px solid ${I.key};box-shadow:inset 0 calc(-1*var(--cell)) 0 ${I.coal};padding-bottom:var(--cell);text-transform:uppercase;letter-spacing:${phone ? ".02em" : ".05em"};font-size:${phone ? `clamp(12px,(8 + 2*var(--text-more, 0))*var(--cell),${asText(20)})` : `calc(6*var(--cell) + 16px*var(--text-more, 0))`};line-height:1}
  ${phone ? "" : `${way}:hover:not(:focus-visible){outline:none!important}`}
  ${way}${on}>i,${way}[data-lit]>i,${way}[data-asking]>i{filter:none!important}
  ${way}${on}>span{background:${tone(I.text, 2)}}
  ${way}[data-lit]>span{background:${I.work};color:${I.key};box-shadow:inset 0 calc(-1*var(--cell)) 0 ${I.workDeep}}
  ${way}[data-lit]${on}>span{background:${I.flame}}
  ${way}:is(:active,[data-kept-press])>:is(i,span){translate:0 4px}
  ${way}[data-asking]{z-index:2}
  ${way}[data-asking]>span,${way}[data-asking]${on}>span{min-height:${cells(phone ? 12 : FRONT.h - 1)};padding:${phone ? "4px 8px" : "8px 10px"};background:${I.paper};color:${I.key};box-shadow:0 ${cells(phone ? 1 : 3)} 0 ${I.coal};text-transform:none;letter-spacing:0;font:600 ${phone ? asText(13) : `calc(max(16px,2.5*var(--cell)) + 16px*var(--text-more, 0))`}/1.25 var(--font-body);text-wrap:balance}
  ${phone ? `/* The question lies over all three plates, and the two it is not about go pale under it (as asked, 2026-12-24). */
  ${way}[data-asking]>span{width:calc(2*var(--pitch) + ${FRONT.w}*var(--cell))!important}
  ${WAYS.map(([, control], i) => `${way}[data-control=${control}][data-asking]>span{left:calc(-${i}*var(--pitch))}`).join("\n  ")}
  ${page}:has(.way[data-asking]) .way:not([data-asking])>*{opacity:.4}` : ""}
  ${first}{display:flex;flex-direction:${phone ? "row" : "column"};align-items:center;justify-content:center;gap:${phone ? 12 : 0}px;padding:0 0 ${phone ? 5 : 9}px!important;border:3px solid ${I.key}!important;background:${I.work}!important;color:${I.key}!important;box-shadow:inset 0 -${phone ? 5 : 9}px 0 ${I.workDeep},0 4px 0 ${I.key};text-transform:uppercase;font-size:${asText(phone ? 26 : 52)}!important;line-height:1;letter-spacing:.06em!important}
  ${first}${on}{background:${I.flame}!important}
  ${first}:is(:active,[data-kept-press]){transform:translateY(4px);box-shadow:inset 0 -5px 0 ${I.workDeep},0 0 0 ${I.key}}
  ${first} [data-region=goes-on]{font:600 ${asText(phone ? 13 : 18)}/1.2 var(--font-body);letter-spacing:0;text-transform:none}
  ${page}>[data-does]{position:absolute;left:var(--x);top:calc(var(--y) + ${WAY.h}*var(--cell) + ${phone ? 4 : 10}px);width:calc(var(--pitch) - ${phone ? 8 : 4}px);font-size:${asText(phone ? 13 : 17)};line-height:${phone ? 1.25 : 1.3}}
  ${page}>[data-does=hard]{left:calc(var(--x) + var(--pitch));width:${phone ? "calc(100cqw - var(--x) - var(--pitch) + 24px)" : `max(${cells(WAY.w + 4)},250px)`}}
  ${page}>.foot{position:absolute;${phone ? "inset:auto 0 0" : `left:max(16px,var(--x));bottom:16px;width:max-content;display:flex;align-items:center`}}
  ${page}>.foot>.told{${phone ? `position:absolute;left:${PHONE.edge}px;bottom:3px;width:calc(200cqw - ${2 * PHONE.edge}px)` : "display:flex;flex-direction:column;align-items:flex-start;gap:5px;max-width:394px"}}
  ${phone ? "" : `${page}>.foot>.told>*{margin-right:24px!important}`}
  ${page}>.foot>.rest{display:flex;align-items:center;gap:${phone ? 8 : 12}px${phone ? `;position:absolute;right:calc(${PHONE.edge}px - 100cqw);bottom:max(${PHONE.edge}px,calc(var(--told) + 2px))` : ""}}
  ${page} [data-region=record-notice]{font-size:${asText(phone ? 12 : 16)};line-height:1.25}
  ${page} [data-region=past]{display:flex;flex-direction:${phone ? "row" : "column"};align-items:${phone ? "center" : "flex-start"};gap:${phone ? 8 : 4}px${phone ? "" : ";width:370px"}}
  ${less}{flex:none;white-space:nowrap;min-width:0!important;min-height:${phone ? PHONE.tap : 40}px;box-sizing:border-box;font-size:${asText(phone ? 13 : 17)}!important;letter-spacing:.06em!important;padding-left:${phone ? 8 : 16}px!important;padding-right:${phone ? 8 : 16}px!important}
  ${phone ? `/* The lowest phones have no room for the sentence: the name and the three stand alone. */
  @container delve-title (max-height:339px){${page}[data-over=hook]>*{--high:0px} ${page} [data-words=story]{display:none}}` : ""}
`;
}
