// The page a window shows while the game does not fit it (App.tsx `AskLayer`): a phone held upright, most often, before a
// player has turned it, or a desk's window made too small. The game's name and its sentence (`words.hook`), its own picture
// (game.ts `GameClient.cover`), his wins in a row, what to do in one line, and the way back to the other games where the
// site that serves the build names one; and for a phone that does not turn, a button that lays the page sideways (sideways.ts). A game's sheet (`Skin.sheet`) may dress the name, the foot (`[data-part="foot"]`)
// and the shade behind both (`--upright-shade`). Regression (2026-12-22): the first thing a phone showed of every game was
// three words on a bare ground, with no name, no picture and no way out.

import type { CSSProperties } from "react";
import type { GameClient, GameShape } from "../game.ts";
import { useStore } from "./context.tsx";
import { SIDEWAYS, canLieSideways, playSideways } from "./sideways.ts";
import { useViewport } from "./viewport.ts";
import { resolveArt } from "../art/resolve.ts";
import { Art, Picture } from "../ui/Art.tsx";
import { QUIET } from "../ui/Again.tsx";
import { StreakLine } from "../ui/Past.tsx";
import { PHONE } from "../theme/css.ts";

/** The room the words and the way back take at the page's foot, and where a figure's feet stand over it. */
export const UPRIGHT_WORDS = 150;
const FEET = UPRIGHT_WORDS + 60;

/** The device's own strip on a side (a notch, the home bar) and the page's margin inside it. */
const inset = (side: "top" | "right" | "bottom" | "left", px: number): string => `calc(${px}px + env(safe-area-inset-${side}, 0px))`;

/** A phone held upright and the way it turns, drawn beside the words that ask for it. */
function Turning() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 40" width={42} height={35} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}>
      <rect x={4} y={5} width={16} height={29} rx={3} />
      <path d="M10.5 30h3" />
      <path d="M27 9c8 0 13 5 13 14" />
      <path d="M35.5 19 40 24l4.5-5" />
    </svg>
  );
}

/** The ground's shade the name and the words stand on, at the page's head and foot: less of it in a low window, which would show nothing else. */
const SHADE = `linear-gradient(to bottom, var(--ground), transparent 30%), linear-gradient(to top, var(--ground) min(${UPRIGHT_WORDS}px, 26%), transparent min(${UPRIGHT_WORDS + 90}px, 48%))`;

/** The game's picture filling the page (game.ts `GameClient.cover`). Its own scene asks nothing of the window here, so it is drawn where there is none (early-draw.tsx `uprightOf`). */
function Cover() {
  const { cover } = useStore().game;
  if (cover === undefined) return null;
  return "scene" in cover ? <cover.scene /> : <Pictured cover={cover} />;
}

function Pictured({ cover }: { readonly cover: Extract<GameClient<GameShape>["cover"], { readonly ground: string }> }) {
  const { game } = useStore();
  const { w, h } = useViewport();
  const figure = cover.figure === undefined ? null : (game.art.figure(cover.figure, "idle") ?? resolveArt(game.art, cover.figure, { w, h: w }).url);
  return (
    <>
      <Art artKey={cover.ground} w={w} h={h} fit="cover" />
      {figure !== null && (
        <span style={{ position: "absolute", left: PHONE.edge, right: PHONE.edge, top: game.words.hook === null ? "14%" : "max(14%, 170px)", bottom: cover.stands === undefined ? FEET : `${(1 - cover.stands) * 100}%` }}>
          <Picture url={figure} artKey={cover.figure} style={{ display: "block", width: "100%", height: "100%", objectFit: "contain", objectPosition: "50% 100%" }} />
        </span>
      )}
    </>
  );
}

/** A way on, at the page's foot. */
const WAY: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: PHONE.tap, padding: "0 20px", borderRadius: "var(--radius)", fontSize: 16 };

export function Upright(props: { readonly words: string; readonly turn: boolean }) {
  const { game } = useStore();
  const home = (import.meta.env as Readonly<Record<string, unknown>>)["VITE_YARD_HOME"] as string | undefined;
  return (
    <div data-region="upright" style={{ position: "absolute", inset: 0, overflow: "hidden", background: "var(--ground)", color: "var(--paper)" }}>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
        <Cover />
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", textAlign: "center", background: `var(--upright-shade, ${SHADE})` }}>
        <div style={{ padding: `${inset("top", 28)} ${inset("right", PHONE.edge)} 0 ${inset("left", PHONE.edge)}` }}>
          <h1 style={{ margin: 0, fontSize: "clamp(34px, 12vmin, 64px)", lineHeight: 1.05, textWrap: "balance" }}>{game.words.title}</h1>
          {game.words.hook !== null && <p data-words="story" style={{ margin: "12px auto 0", maxWidth: 420, fontSize: 18, lineHeight: 1.3, textWrap: "balance" }}>{game.words.hook}</p>}
        </div>
        <div data-part="foot" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, padding: `14px ${inset("right", PHONE.edge)} ${inset("bottom", 24)} ${inset("left", PHONE.edge)}` }}>
          <StreakLine style={{ fontSize: 18 }} />
          <p role="alert" style={{ margin: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontSize: props.turn ? 24 : 18, lineHeight: 1.3 }}>
            {props.turn && <Turning />}
            <span style={{ textWrap: "balance" }}>{props.words}</span>
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
            {props.turn && canLieSideways() && (
              <button type="button" data-control={SIDEWAYS} data-lit="" className="display" style={WAY} onClick={() => void playSideways(game.ns)}>
                Play sideways
              </button>
            )}
            {home !== undefined && home !== "" && (
              <a href={home} data-control="other-games" className="display" style={{ ...QUIET, ...WAY, textDecoration: "none" }}>
                Other games
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
