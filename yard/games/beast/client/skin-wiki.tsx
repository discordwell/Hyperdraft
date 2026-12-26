// The Beast in the wiki every game is to have (packages/shell/src/wiki/frame/), in what its own pages are made of
// (2026-12-24, asked for so): his camera's white frames on its dark glass (keys.ts), the Site's enamelled plates
// (enamel.tsx) and his pink tape (taped.tsx). A key is pressed, a plate is read, and the tape is on what he has picked. It
// comes with the wiki and not before it (index.tsx).

import type { ComponentProps, ReactNode } from "react";
import type { Stills } from "../../../packages/shell/src/cinema/use-still.ts";
import { useStill } from "../../../packages/shell/src/cinema/use-still.ts";
import type { WikiFrame } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { GLASS } from "./keys.ts";
import { Card, useCardPicture } from "./pictured.tsx";
import { PlaceBehind } from "./room-behind.tsx";
import { PALETTE } from "./skin/palette.ts";
import { trophies } from "./skin/site.tsx";
import { lifeOf } from "./trophy-lives.ts";
import { TrophyPicture } from "./trophy-picture.tsx";

const PLATE = `linear-gradient(${PALETTE.enamelLight}, ${PALETTE.enamel} 55%, ${PALETTE.enamelDark})`;
/** A plate's ink line and its steel rim. */
const RIM = `inset 0 0 0 1.5px ${PALETTE.ink}, 0 0 0 1.5px ${PALETTE.steel}`;
/** A strip off his roll, torn at both ends (taped.tsx `Strip`), as wide as what it is on. */
const TORN = "polygon(0 0, 4px 25%, 0 50%, 4px 75%, 0 100%, 100% 100%, calc(100% - 4px) 75%, 100% 50%, calc(100% - 4px) 25%, 100% 0)";
const TAPE = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 14" preserveAspectRatio="none"><path d="M0 0 1.8 3.5 0 7 1.8 10.5 0 14H44L42.2 10.5 44 7 42.2 3.5 44 0Z" fill="${PALETTE.pink}"/></svg>`)}")`;

const CSS = `
.wk {
  --w-leaf: ${PALETTE.glass}; --w-deep: color-mix(in srgb, ${PALETTE.steel} 9%, ${PALETTE.glass}); --w-raise: color-mix(in srgb, ${PALETTE.steel} 17%, ${PALETTE.glass}); --w-line: ${PALETTE.steelDark};
  --w-ink: ${PALETTE.paper}; --w-ink-2: ${PALETTE.steel}; --w-paper: ${PALETTE.paper}; --w-paper-ink: ${PALETTE.ink}; --w-paper-2: color-mix(in srgb, ${PALETTE.steel} 55%, ${PALETTE.paper});
  --w-hot: ${PALETTE.pink}; --w-hot-ink: ${PALETTE.glass}; --w-bad: ${PALETTE.lemon}; --w-badge: ${PALETTE.lemon}; --w-badge-ink: ${PALETTE.ink}; --w-link: ${PALETTE.tileLight};
  --w-veil: ${PALETTE.glass}; --w-veil-o: .76; --w-r: 0px; --w-k: 1.12; --w-head-weight: 700;
  --w-common: ${PALETTE.steel}; --w-starter: ${PALETTE.steelDark}; --w-uncommon: ${PALETTE.doorLight}; --w-rare: ${PALETTE.pink};
}
/* The page he was on is his camera's picture, and so is the way back to it. */
.wk .wk-hole { border-radius: 0; box-shadow: 0 0 0 2.5px ${PALETTE.paper}; }
.wk .wk-table > svg { border-radius: 0; }
/* What is asked is typed into a window of the camera's. */
.wk .wk-ask { background: ${GLASS}; color: ${PALETTE.paper}; box-shadow: inset 0 0 0 2.5px ${PALETTE.paper}; }
.wk .wk-ask:focus-within { box-shadow: inset 0 0 0 4px ${PALETTE.pink}; }
.wk .wk-ghost { opacity: .72; }
/* The tape on the section one is in. */
.wk .wk-tab.wk-on::before { bottom: 4px; border-radius: 0; transform: rotate(-1.5deg); clip-path: ${TORN}; }
.wk [data-form="phone"] .wk-tab.wk-on::before, .wk[data-form="phone"] .wk-tab.wk-on::before { bottom: 0; }
/* A floor's wall fills its place, however wide that is. */
.wk .wk-ground canvas { width: 100% !important; height: 100% !important; }
/* A key, and the one that is picked. */
.wk .wk-btn::before { background: ${PALETTE.paper}; }
.wk.wk-root .wk-btn { color: ${PALETTE.ink}; }
/* On paper a white key is not seen: there it is his camera's glass. */
.wk .wk-shown .wk-btn::before { background: ${GLASS}; }
.wk.wk-root .wk-shown .wk-btn { color: ${PALETTE.paper}; }
.wk .wk-switch button::before, .wk .wk-chip::before, .wk .wk-more .wk-chip::before { background: ${GLASS}; box-shadow: inset 0 0 0 1.5px ${PALETTE.steel}; }
.wk .wk-switch button[aria-pressed="true"]::before, .wk .wk-chip[aria-pressed="true"]::before { background: ${GLASS}; box-shadow: inset 0 0 0 3.5px ${PALETTE.pink}; }
.wk.wk-root .wk-switch button[aria-pressed="true"], .wk.wk-root .wk-chip[aria-pressed="true"] { color: ${PALETTE.paper}; }
.wk .wk-shut { border-radius: 0; background: ${GLASS}; box-shadow: inset 0 0 0 2.5px ${PALETTE.paper}; }
/* What is read: a name, and what a thing is about to do. */
.wk .wk-tag, .wk .wk-sg, .wk .wk-tn b { background: ${PLATE}; color: ${PALETTE.ink}; box-shadow: ${RIM}; }
.wk .wk-tag { border-radius: 4px; }
.wk .wk-lit.wk-on .wk-tag { background: ${PALETTE.pink}; color: ${PALETTE.glass}; }
.wk .wk-sg-hurts { color: ${PALETTE.ink}; }
.wk .wk-sg { border-radius: 4px; }
/* What stands beside a thing is a slip of his under a strip of the tape. */
.wk .wk-peek { padding-top: 24px; border-radius: 0; background: ${TAPE} 50% 0 / 52px 13px no-repeat, ${PALETTE.paper}; }
.wk .wk-found, .wk .wk-evt, .wk .wk-way, .wk .wk-one-event .wk-scenic, .wk .wk-ph, .wk .wk-trow, .wk .wk-row { border-radius: 0; }
.wk .wk-asks { border-radius: 0; }
`;

// ---- the pictures his pages draw themselves ---------------------------------------------------------------------------

type Look = ComponentProps<NonNullable<WikiFrame["Pic"]>>;

/** A picture drawn on demand; its place is empty until it is there. */
function Drawn(props: { readonly from: Stills; readonly name: string; readonly otherwise: ReactNode }) {
  const still = useStill(props.from, props.name);
  if (still === "none") return props.otherwise;
  return still === "waiting" ? null : <img alt="" draggable={false} src={still.url} style={{ display: "block", width: "100%", height: "100%", objectFit: "contain" }} />;
}

/** A card's own picture, on its ground until it is drawn. */
function OfCard(props: Look) {
  const picture = useCardPicture(props.pic.slice(2));
  return picture === null ? props.otherwise : <Art artKey={picture} w={props.w} h={props.h} fit="cover" />;
}

/** Under this height the thing of a section that is a group shows its front one alone (as asked, 2026-12-24). */
const SMALL = 40;
/** From this height on a trophy that lives moves: on its own page, and not on a shelf of sixty. */
const LARGE = 120;

function Pic(props: Look) {
  const { pic, w, h, otherwise } = props;
  if (pic.startsWith("c:")) return <OfCard {...props} />;
  if (pic.startsWith("r:")) return h >= LARGE && lifeOf(pic.slice(2)) !== null ? <TrophyPicture relic={pic.slice(2)} side={h} /> : <Drawn from={trophies} name={pic.slice(2)} otherwise={otherwise} />;
  if (pic.startsWith("section/")) return <Drawn from={trophies} name={h < SMALL ? `${pic}/small` : pic} otherwise={otherwise} />;
  return pic.startsWith("bg/") ? <PlaceBehind place={pic} w={w} h={h} /> : otherwise;
}

export const DRESS: WikiFrame = { css: CSS, Card, Pic };
