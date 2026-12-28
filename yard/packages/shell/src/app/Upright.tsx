// The page a window shows while the game does not fit it (App.tsx `AskLayer`): a phone held upright, most often, before a
// player has turned it, or a desk's window made too small. The game's name and its sentence (`words.hook`), its own picture
// (game.ts `GameClient.cover`), his wins in a row, what to do in one line, and the way back to the other games where the
// site that serves the build names one; and for a phone that does not turn, a button that lays the page sideways (sideways.ts). A game's sheet (`Skin.sheet`) may dress the name and the foot (`[data-part="foot"]`).
// Regression (2026-12-22): the first thing a phone showed of every game was three words on a bare ground, with no name, no
// picture and no way out.
//
// Name, sentence, picture and foot share the height among them, one under the other, however many lines the sentence has:
// the picture has the room the words leave (`ROOM`). Regression (2026-12-26, seen on the live games): it filled the page
// under them, and a figure's head stood before three lines of its game's sentence.

import type { CSSProperties } from "react";
import type { GameClient, GameShape } from "../game.ts";
import { useStore } from "./context.tsx";
import { SIDEWAYS, canLieSideways, playSideways } from "./sideways.ts";
import { resolveArt } from "../art/resolve.ts";
import { Art, Picture } from "../ui/Art.tsx";
import { QUIET } from "../ui/Again.tsx";
import { StreakLine } from "../ui/Past.tsx";
import { Stressed } from "../ui/Stressed.tsx";
import { PHONE } from "../theme/css.ts";

/**
 * The picture's room, between the words and the foot. Rules alone lay what is in it (the page stands before the script,
 * app/early.ts): `--room-w` and `--room-h` are its width and height. What fills it behind a figure says `data-soft` and
 * ends in the page's own ground, over and under. In a window too low for a picture there is none. A browser that cannot
 * measure a part of the page takes the room the words leave in most windows.
 */
const ROOM = `
[data-upright="picture"] { position: relative; flex: 1 1 0; min-height: 0; container-type: size; pointer-events: none; }
[data-upright="picture"] > * { position: absolute; inset: 0; --room-w: 100vw; --room-h: max(0px, 100vh - 330px); }
@supports (width: 1cqw) { [data-upright="picture"] > * { --room-w: 100cqw; --room-h: 100cqh; } }
@container (max-height: 72px) { [data-upright="picture"] > * { visibility: hidden; } }
[data-upright="picture"] [data-soft] { --soft: linear-gradient(to bottom, transparent, #000 min(44px, 16%), #000 calc(100% - min(64px, 22%)), transparent); -webkit-mask-image: var(--soft); mask-image: var(--soft); }
`;
/** How far down the room the row lies that a figure stands on, where its ground has one. */
const FLOOR = 0.62;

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

type CoverOf<K extends string> = Extract<GameClient<GameShape>["cover"], { readonly [P in K]: unknown }>;

/** The game's picture in its room (game.ts `GameClient.cover`). */
function Cover() {
  const { cover } = useStore().game;
  if (cover === undefined) return null;
  return "scene" in cover ? <cover.scene /> : "picture" in cover ? <Wide cover={cover} /> : <Pictured cover={cover} />;
}

/** A figure on its ground: as large as the room takes it, its feet on the room's foot, or on the ground's own row, which lies `FLOOR` down the room. */
function Pictured({ cover }: { readonly cover: CoverOf<"ground"> }) {
  const { art } = useStore().game;
  const figure = cover.figure === undefined ? null : (art.figure(cover.figure, "idle") ?? resolveArt(art, cover.figure, { w: DRAWN, h: DRAWN }).url);
  const { stands } = cover;
  return (
    <>
      <div data-soft="" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <Art artKey={cover.ground} w={DRAWN} h={DRAWN} fit="cover" style={stands === undefined ? {} : { height: `${(Math.max(1, FLOOR / stands) * 100).toFixed(2)}%` }} />
      </div>
      {figure !== null && (
        <span style={{ position: "absolute", left: PHONE.edge, right: PHONE.edge, top: 0, bottom: stands === undefined ? "4%" : `${((1 - Math.max(stands, FLOOR)) * 100).toFixed(2)}%` }}>
          <Picture url={figure} artKey={cover.figure} lies={{ across: DRAWN, fit: "contain", at: "50% 100%" }} style={{ display: "block", width: "100%", height: "100%", objectFit: "contain", objectPosition: "50% 100%" }} />
        </span>
      )}
    </>
  );
}
/** How wide a picture is drawn there, for its small copy before it has come: the page of most phones. */
const DRAWN = 400;

/** One wide picture: as large as the room takes it with the part of it that tells the game whole on the page, and that part in the page's middle as far as the picture reaches. */
function Wide({ cover: { picture, wide, keeps: [from, to] } }: { readonly cover: CoverOf<"picture"> }) {
  const lies = {
    "--high": `max(min(var(--room-h), var(--room-w) / ${((to - from) * wide).toFixed(4)}), var(--room-w) / ${wide.toFixed(4)})`,
    "--across": `calc(var(--high) * ${wide.toFixed(4)})`,
    position: "absolute", left: 0, right: 0, top: "50%", height: "min(var(--high), 100%)", transform: "translateY(-50%)", overflow: "hidden",
  } as CSSProperties;
  return (
    <div data-soft="" style={lies}>
      <Picture
        url={picture}
        lies={{ across: Math.round(DRAWN / (to - from)), fit: "fill" }}
        style={{ position: "absolute", top: "50%", left: `clamp(var(--room-w) - var(--across), var(--room-w) / 2 - var(--across) * ${((from + to) / 2).toFixed(4)}, 0px)`, width: "var(--across)", height: "var(--high)", maxWidth: "none", transform: "translateY(-50%)" }}
      />
    </div>
  );
}

/** A way on, at the page's foot. Two stand side by side at 320 px too, their words in one line each. */
const WAY: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: PHONE.tap, padding: "0 clamp(12px, 4.6vw, 20px)", whiteSpace: "nowrap", borderRadius: "var(--radius)", fontSize: 16 };

export function Upright(props: { readonly words: string; readonly turn: boolean }) {
  const { game } = useStore();
  const home = (import.meta.env as Readonly<Record<string, unknown>>)["VITE_YARD_HOME"] as string | undefined;
  return (
    <div data-region="upright" style={{ position: "absolute", inset: 0, overflow: "hidden", display: "flex", flexDirection: "column", textAlign: "center", background: "var(--ground)", color: "var(--on-ground, var(--paper))" }}>
      <style>{ROOM}</style>
      <div style={{ position: "relative", zIndex: 1, flex: "none", padding: `${inset("top", 28)} ${inset("right", PHONE.edge)} 14px ${inset("left", PHONE.edge)}` }}>
        <h1 style={{ margin: 0, fontSize: "clamp(34px, 12vmin, 64px)", lineHeight: 1.05, textWrap: "balance" }}>{game.words.title}</h1>
        {game.words.hook !== null && (
          <p data-words="story" style={{ margin: "12px auto 0", maxWidth: 420, fontSize: "clamp(15px, 2.75vh, 18px)", lineHeight: 1.3, textWrap: "balance" }}>
            <Stressed line={game.words.hook} />
          </p>
        )}
      </div>
      <div aria-hidden="true" data-upright="picture">
        <div>
          <Cover />
        </div>
      </div>
      <div data-part="foot" style={{ position: "relative", zIndex: 1, flex: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, padding: `14px ${inset("right", PHONE.edge)} ${inset("bottom", 24)} ${inset("left", PHONE.edge)}` }}>
        <StreakLine style={{ fontSize: 18 }} />
        <p role="alert" style={{ margin: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontSize: props.turn ? 24 : 18, lineHeight: 1.3 }}>
          {props.turn && <Turning />}
          <span style={{ textWrap: "balance" }}>{props.words}</span>
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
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
  );
}
