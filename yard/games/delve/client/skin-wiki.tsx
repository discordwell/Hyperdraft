// Delve! in the wiki every game is to have (packages/shell/src/wiki/frame/), in what its own pages are made of (2026-12-24,
// asked for so): the rock with its beds of stone, sheets of enamel on iron for what is read (enamel.ts), her yellow for
// what is pressed, and paper for what is written. It comes with the wiki and not before it (index.tsx).

import type { ComponentProps } from "react";
import { svgUrl } from "../../../packages/shell/src/art/seed.ts";
import type { WikiFrame } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { cardData } from "../mechanics/course/data.ts";
import { look } from "./art.tsx";
import { Card, Still } from "./card.tsx";
import { Drawing } from "./course.tsx";
import { GROUND, INK, tone } from "./skin.tsx";
import { SMALL, sectionThing } from "./skin/wiki-things.ts";
import { lookOfData } from "./table.tsx";
import { STONE } from "./frame/room.ts";

const { rock } = GROUND;
/** A sheet's light line inside its dark one (enamel.ts), and the corner cut in one square step. */
const SHEET = `border-radius: 2px; corner-shape: notch; box-shadow: 0 0 0 2px ${INK.coal}, inset 0 0 0 1.5px`;

const CSS = `
.wk {
  --w-leaf: ${rock.under}; --w-deep: ${tone(rock.under, -4)}; --w-raise: ${tone(rock.under, 1)}; --w-line: ${rock.top};
  --w-ink: ${INK.paper}; --w-ink-2: ${INK.paperDim}; --w-paper: ${INK.paper}; --w-paper-ink: ${INK.text}; --w-paper-2: ${INK.paperDim};
  --w-hot: ${INK.work}; --w-hot-ink: ${INK.text}; --w-bad: ${INK.hit}; --w-badge: ${INK.hot}; --w-badge-ink: ${INK.paper}; --w-link: ${INK.guard};
  --w-veil: ${INK.coal}; --w-veil-o: .74; --w-r: 2px; --w-shade: ${INK.coal}A6;
  --w-common: ${INK.paperDim}; --w-starter: ${INK.wood}; --w-uncommon: ${INK.uncommon}; --w-rare: ${INK.rare};
}
/* The shelf is cut into the rock: its beds, one under another. */
.wk .wk-rail { background: linear-gradient(90deg, transparent calc(100% - 6px), ${INK.coal} 0), repeating-linear-gradient(${tone(rock.under, -4)} 0 74px, ${tone(rock.under, -3)} 74px 80px, ${tone(rock.under, -5)} 80px 142px, ${tone(rock.under, -2)} 142px 146px); }
.wk .wk-hole { border-radius: 2px; box-shadow: 0 0 0 3px ${INK.wood}, 0 0 0 5px ${INK.coal}; }
.wk .wk-table > svg { border-radius: 2px; }
/* What is pressed is her yellow, and stands up from the rock. */
.wk .wk-btn::before, .wk .wk-tab.wk-on::before, .wk .wk-switch button[aria-pressed="true"]::before, .wk .wk-chip[aria-pressed="true"]::before { background: ${INK.work}; border-radius: 2px; corner-shape: notch; box-shadow: 0 0 0 2px ${INK.coal}, inset 0 -3px 0 ${INK.workDeep}; }
.wk .wk-switch button::before, .wk .wk-chip::before, .wk .wk-more .wk-chip::before { background: ${INK.stone}; ${SHEET} ${tone(INK.stone, 5)}; }
.wk.wk-root .wk-switch button, .wk.wk-root .wk-chip { color: ${INK.text}; }
.wk .wk-shut { ${SHEET} ${INK.slate}; background: ${INK.panel}; }
/* What is read is a sheet of enamel. */
.wk .wk-tag, .wk .wk-sg, .wk .wk-tn b, .wk .wk-gang em, .wk .wk-asks { ${SHEET} ${INK.slate}; background: ${INK.panel}; color: ${INK.paper}; }
.wk .wk-lit.wk-on .wk-tag { background: ${INK.work}; color: ${INK.text}; }
.wk .wk-sg-hurts { color: ${INK.hit}; }
.wk .wk-gang em, .wk .wk-asks { background: ${INK.hot}; }
/* What is written is a sheet of paper. */
.wk .wk-peek { border-radius: 2px; box-shadow: 0 0 0 3px ${INK.text}, 0 8px 0 3px ${INK.coal}66; }
.wk .wk-found, .wk .wk-ask, .wk .wk-evt, .wk .wk-way, .wk .wk-ph, .wk .wk-trow, .wk .wk-row { border-radius: 2px; }
/* A card's picture in a place as wide as the page leaves it. */
.wk .wk-scenic .still { width: 100% !important; height: 100% !important; }
.wk .dv-row { position: relative; max-width: 100%; margin: 0 auto; }
`;

/** A block of the row, and a cell over it as high as a card laid there. */
const BLOCK = 104, GAP = 9, CELL = 146;
const cell = (at: number) => ({ x: at * (BLOCK + GAP), y: 0, w: BLOCK, h: CELL });

/** What a card leaves standing, on its block between two that are free. A card that is gone after its turn leaves nothing to show. */
function Placed(props: { readonly card: string }) {
  const data = cardData(game, props.card);
  if (data === null || (data.kind !== "stands" && data.kind !== "spike")) return null;
  return (
    <div className="dv-row" aria-hidden="true" style={{ width: 3 * BLOCK + 2 * GAP, height: CELL }}>
      {[0, 1, 2].map((at) => <Drawing key={at} drawn={look.block({ index: at, place: "fell", face: null, frozen: false })} r={{ ...cell(at), y: CELL - BLOCK, h: BLOCK }} />)}
      <Drawing drawn={look.built(lookOfData(data), "fell")} r={cell(1)} />
    </div>
  );
}

/** A card's own picture, and the thing of a section; the rest is the frame's. */
function Pic(props: ComponentProps<NonNullable<WikiFrame["Pic"]>>) {
  const { pic, w, h, otherwise } = props;
  if (pic.startsWith("c:")) return <Still card={pic.slice(2)} w={w} h={h} sign={otherwise} />;
  const thing = pic.startsWith("section/") ? sectionThing(pic.slice("section/".length), h < SMALL) : null;
  return thing === null ? otherwise : <img alt="" draggable={false} src={svgUrl(thing.svg({ w, h }, "xMidYMid meet"))} style={{ display: "block", width: "100%", height: "100%" }} />;
}

/** Her stones stand in the page's right edge, one under another (frame/corner.tsx): a page of the wiki ends beside them. */
const BESIDE = 6, right = { desk: STONE.desk.w + BESIDE, phone: STONE.phone.w + BESIDE };

export const DRESS: WikiFrame = { css: CSS, Placed, Card, Pic, right };
