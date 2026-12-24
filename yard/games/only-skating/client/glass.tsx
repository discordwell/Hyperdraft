// After a loss her board lies in his museum (docs/yard/only-skating/frame.md 5): behind glass with every card she owned on
// it, on his plinth, with his brass plate. She has sprayed across it, and her paint runs down to the one way on: the tail
// of a board, at the right as on every page. The words are the page's (end.tsx); this is what they stand on.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useFoePicture } from "../../../packages/shell/src/ui/Foe.tsx";
import type { DesignBox } from "../../../packages/shell/src/layout/screens.ts";
import { HerThings, Road } from "./did.tsx";
import type { Owned } from "./her-board.tsx";
import { BOARD_HIGH, HerBoard } from "./her-board.tsx";
import type { SkateObs } from "./shape.tsx";
import { AGAIN_SPRAYED, DROP_IN_AGAIN, OVER_GLASS } from "./sprayed.tsx";

type Four = readonly [x: number, y: number, w: number, h: number];
/** Where everything stands on a page of `page`: a page of another size has it in the same shares. `ways`: the foot of the tapes, `rules` the first one's width. */
type Plan = { readonly page: readonly [w: number, h: number]; readonly glass: Four; readonly board: readonly [y: number, w: number]; readonly said: number; readonly plinth: Four; readonly plate: Four; readonly tail: Four; readonly ways: { readonly x: number; readonly foot: number; readonly h: number; readonly rules: number; readonly gap: number }; readonly title: number; readonly line: number; readonly stop: number };
const PLAN: Readonly<Record<"desk" | "phone", Plan>> = {
  desk: { page: [1728, 934], glass: [228, 46, 1272, 546], board: [176, 1213], said: 70, plinth: [190, 590, 1348, 344], plate: [262, 622, 740, 232], tail: [1050, 744, 660, 150], ways: { x: 44, foot: 18, h: 46, rules: 112, gap: 18 }, title: 84, line: 20, stop: 28 },
  phone: { page: [844, 390], glass: [105, 8, 635, 214], board: [48, 568], said: 14, plinth: [80, 222, 684, 168], plate: [96, 228, 350, 118], tail: [452, 290, 384, 90], ways: { x: 10, foot: 4, h: 36, rules: 66, gap: 8 }, title: 30, line: 12.5, stop: 14 },
};
/** The tail's picture, 660 by 368: its bolts and its round end keep their shape, and what lies between is as long as it takes. */
const TAIL = { art: "thing/kerb_tail", high: 368, left: 130, right: 300 } as const;

/** How it comes, in ms at Normal: her board rolls in, the glass shuts over it, and her paint runs across. The way on stands from the first frame. */
const COMES = { board: 620, glass: 260, paint: 520 } as const;
const comes = (pace: number): string =>
  pace === 0
    ? ""
    : `
@keyframes glass-board { from { translate: -110vw 0; } }
@keyframes glass-shuts { from { opacity: 0; } }
@keyframes glass-paint { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
[data-region="glass"] [data-her-board] { animation: glass-board ${COMES.board * pace}ms var(--ride-ease) backwards; }
[data-region="glass"] [data-glass] { animation: glass-shuts ${COMES.glass * pace}ms ${COMES.board * pace}ms ease-out backwards; }
[data-region="glass"] [data-paint] { animation: glass-paint ${COMES.paint * pace}ms ${(COMES.board + COMES.glass) * pace}ms linear backwards; }`;

/** Her can's words on strips of tape, at the page's lower left; the shell's own RULES stands first among them. */
const tapes = (p: Plan, phone: boolean): string => `
:root:has([data-region="glass"]) :is([data-region="glass-ways"], [data-region="page-rules"]) button { box-sizing: border-box; height: ${p.ways.h}px; min-height: 0; padding: 0 ${phone ? 10 : 20}px; border: none; border-radius: 0; background: var(--game-tape); color: var(--game-tape-ink); font: 400 ${phone ? 18 : 28}px/1 var(--font-display); letter-spacing: 0.02em; text-transform: uppercase; white-space: nowrap; clip-path: polygon(0 5%, 2% 0, 100% 6%, 98.600% 34%, 100% 64%, 99% 100%, 1% 96%, 0 68%, 1.4% 36%); }
:root:has([data-region="glass"]) [data-region="page-rules"] { top: auto !important; right: auto !important; left: ${p.ways.x}px; bottom: ${p.ways.foot}px; }
:root:has([data-region="glass"]) [data-region="page-rules"] button { width: ${p.ways.rules}px; padding: 0; }
[data-region="glass-ways"] button:nth-of-type(odd) { rotate: 0.7deg; }
[data-region="glass-again"] button:hover { filter: brightness(1.18); }
`;

/** What is drawn of a picture with a clear ground, in shares of it: its left, top, right and bottom. Null where the page cannot read it. */
function inked(img: HTMLImageElement): readonly [number, number, number, number] | null {
  const w = 120, h = Math.max(1, Math.round((w * img.naturalHeight) / Math.max(1, img.naturalWidth))), c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const pen = c.getContext("2d");
  if (pen === null) return null;
  pen.drawImage(img, 0, 0, w, h);
  const px = pen.getImageData(0, 0, w, h).data, box: [number, number, number, number] = [w, h, 0, 0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3]! > 60) (box[0] = Math.min(box[0], x)), (box[1] = Math.min(box[1], y)), (box[2] = Math.max(box[2], x + 1)), (box[3] = Math.max(box[3], y + 1));
  return box[2] <= box[0] ? null : [box[0] / w, box[1] / h, box[2] / w, box[3] / h];
}

/** He who beat her, behind the case and looking out over her board: as he is painted when he has won, or as he is drawn; `tall` from his feet to his crown, whatever room his picture leaves round him. */
function Him(props: { readonly foe: string; readonly x: number; readonly feet: number; readonly tall: number }) {
  const won = useStore().game.art.picture(`char/${props.foe}/won`), drawn = useFoePicture(won === null ? props.foe : null), picture = won === null ? drawn : { url: won };
  const [at, setAt] = useState<{ readonly url: string; readonly style: CSSProperties } | null>(null);
  if (picture === null || picture === "waiting") return null;
  const { url } = picture;
  const stand = (img: HTMLImageElement): void => {
    const [l, t, r, b] = inked(img) ?? [0, 0, 1, 1], h = props.tall / (b - t), w = (h * img.naturalWidth) / Math.max(1, img.naturalHeight);
    setAt({ url, style: { left: props.x - ((l + r) / 2) * w, top: props.feet - b * h, width: w, height: h } });
  };
  return <img data-region="end-picture" src={url} alt="" draggable={false} onLoad={(e) => stand(e.currentTarget)} style={{ position: "absolute", maxWidth: "none", ...(at?.url === url ? at.style : { visibility: "hidden" }) }} />;
}

const ROW: CSSProperties = { display: "flex", alignItems: "center" };
/** A page at least this wide has the plate's lines beside its title; on a narrower one they lie under it, across the plate. */
const BESIDE = 1300;

/** The plate's lines, as large as all of them have room. */
function Words(props: { readonly most: number; readonly least: number; readonly children: ReactNode }) {
  const { most, least } = props, room = useRef<HTMLDivElement>(null), [px, setPx] = useState(most);
  useLayoutEffect(() => setPx(most), [most]);
  useLayoutEffect(() => {
    const at = room.current, lines = at?.firstElementChild;
    if (at !== null && lines instanceof HTMLElement && lines.offsetHeight > at.clientHeight && px > least) setPx(Math.max(least, px - 0.5));
  });
  return (
    <div ref={room} style={{ ...ROW, flex: "1 1 0", alignSelf: "stretch", minWidth: 0, minHeight: 0, fontSize: px, lineHeight: 1.18 }}>
      <div className="col" style={{ alignItems: "flex-start", gap: 0, width: "100%" }}>{props.children}</div>
    </div>
  );
}

/**
 * `again`: the page's one large press, drawn with the look it is given; `on`, what the next run is played on, small under
 * it. `children` are the lines on the plate, `title` the largest; `said`, the line the story keeps for the act.
 */
export function Glass(props: { readonly o: SkateObs; readonly box: DesignBox; readonly place: string; readonly pace: number; readonly title: string; readonly said: ReactNode; readonly again: (look: CSSProperties) => ReactNode; readonly on: string; readonly ways: ReactNode; readonly children: ReactNode }) {
  const { o, box, pace } = props, store = useStore(), phone = box.form === "phone", p = PLAN[phone ? "phone" : "desk"], { w, h } = box.size;
  const kx = w / p.page[0], ky = h / p.page[1], k = Math.min(kx, ky), still = store.clock.frozen() ? 0 : pace;
  const at = ([x, y, wide, high]: Four): CSSProperties => ({ position: "absolute", left: Math.round(x * kx), top: Math.round(y * ky), width: Math.round(wide * kx), height: Math.round(high * ky) });
  const line = Math.max(phone ? 12 : 15, Math.round(p.line * k)), boardW = Math.round(p.board[1] * kx), glass = at(p.glass), tail = p.tail[3] * ky;
  const by = store.ended()?.by?.foe ?? null, tailArt = store.game.art.picture(TAIL.art);
  const part = tail / TAIL.high, sprayed = Math.min(p.tail[2] * kx - (TAIL.left * 0.55 + 20) * part - 24 * k, (tail * 0.68 * AGAIN_SPRAYED.w) / AGAIN_SPRAYED.h);
  const inPlate = Math.round(p.plate[2] * kx * 0.816), titlePx = Math.max(phone ? 0 : 48, Math.round(p.title * k));
  const title = <h1 style={{ margin: 0, flex: "none", fontSize: titlePx, lineHeight: 0.95, color: "inherit" }}>{props.title}</h1>;
  const road = <Road o={o} stop={Math.max(phone ? 0 : 20, Math.round(p.stop * k))} link={Math.round(16 * k)} wide={phone ? inPlate - titlePx * 3.6 - 12 : inPlate} />;
  const words = <Words most={line} least={phone ? 11 : Math.min(16, line * 0.85)}>{props.children}</Words>;
  return (
    <div data-region="glass" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <style>{comes(still) + tapes(p, phone)}</style>
      <div data-region="ending-picture" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <Art artKey={props.place} w={w} h={h} fit="cover" />
        <span style={{ position: "absolute", inset: 0, background: "var(--game-ink)", opacity: 0.66 }} />
        {by !== null && <Him foe={by} x={w / 2} feet={(p.plinth[1] - 12 * (p.page[1] / 934)) * ky} tall={(p.plinth[1] - p.glass[1]) * ky * 0.95} />}
        <span data-glass="" style={{ ...glass, boxSizing: "border-box", border: `${Math.max(1.5, 3 * k)}px solid color-mix(in srgb, var(--game-pearl) 80%, transparent)`, borderBottom: "none", background: "linear-gradient(108deg, transparent 12%, color-mix(in srgb, var(--game-pearl) 15%, transparent) 12.1% 20%, transparent 20.1% 24%, color-mix(in srgb, var(--game-pearl) 9%, transparent) 24.1% 28%, transparent 28.1% 68%, color-mix(in srgb, var(--game-pearl) 13%, transparent) 68.1% 80%, transparent 80.1%), color-mix(in srgb, var(--game-iron) 32%, transparent)" }} />
        <span style={at(p.plinth)}>
          <Art artKey="thing/plinth" w={Math.round(p.plinth[2] * kx)} h={Math.round(p.plinth[3] * ky)} fit="fill" />
        </span>
      </div>
      <HerBoard deck={o.run.deck as unknown as readonly Owned[]} wide={boardW} next={null} style={{ position: "absolute", left: Math.round((p.glass[0] + p.glass[2] / 2) * kx - boardW / 2), top: Math.round(p.board[0] * ky + (p.board[1] * BOARD_HIGH * (ky - kx)) / 2) }} />
      {props.said !== null && <div style={{ position: "absolute", left: glass.left, width: glass.width, top: Math.round(p.said * ky), display: "flex", justifyContent: "center", fontSize: line }}>{props.said}</div>}
      <div style={{ position: "absolute", left: Number(glass.left) + 24 * kx, bottom: h - Math.round((p.plinth[1] - 4) * ky) }}>
        <HerThings o={o} phone={phone} width={Math.round(p.glass[2] * kx * 0.72)} />
      </div>
      <div data-region="his-plate" style={{ ...at(p.plate), color: "var(--game-ink)" }}>
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, boxShadow: "0 4px 10px var(--shadow)", borderRadius: 10 * k }}>
          <Art artKey="thing/brass_plate" w={Math.round(p.plate[2] * kx)} h={Math.round(p.plate[3] * ky)} fit="fill" />
          <span style={{ position: "absolute", inset: `${8 * k}px`, background: "radial-gradient(closest-side, color-mix(in srgb, var(--game-brass) 78%, transparent) 55%, transparent)" }} />
        </div>
        <div style={{ position: "relative", height: "100%", boxSizing: "border-box", padding: `${Math.round(18 * ky)}px ${Math.round(p.plate[2] * kx * 0.092)}px ${Math.round(24 * ky)}px`, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 4 }}>
          {phone ? <><div style={{ ...ROW, gap: 12 }}>{title}{road}</div>{words}</> : w < BESIDE ? <>{title}{words}{road}</> : <><div style={{ ...ROW, gap: Math.round(24 * k), flex: 1, minHeight: 0 }}>{title}{words}</div>{road}</>}
        </div>
      </div>
      <img data-paint="" src={OVER_GLASS[phone ? "phone" : "desk"]} alt="" draggable={false} style={{ position: "absolute", left: 0, top: 0, width: w, height: h, maxWidth: "none", pointerEvents: "none" }} />
      <div data-region="glass-again" style={at(p.tail)}>
        {props.again({ position: "absolute", inset: 0, width: "100%", height: "100%", minHeight: 0, padding: 0, color: "transparent", fontSize: 1, boxSizing: "border-box", border: "1px solid transparent", borderRadius: 0, background: tailArt === null ? "var(--game-iron)" : "none", ...(tailArt === null ? {} : { borderImage: `url("${tailArt}") 0 ${TAIL.right} 0 ${TAIL.left} fill / 0 ${TAIL.right * part}px 0 ${TAIL.left * part}px stretch` }) })}
        <span aria-hidden="true" style={{ position: "absolute", left: Math.round(TAIL.left * part + 4 * k), top: phone ? 0 : Math.round(tail * 0.05), pointerEvents: "none" }}>
          <img src={DROP_IN_AGAIN} alt="" draggable={false} style={{ display: "block", width: Math.round(sprayed), height: Math.round((sprayed * AGAIN_SPRAYED.h) / AGAIN_SPRAYED.w), maxWidth: "none" }} />
          <span className="display" style={{ display: "block", marginTop: phone ? -2 : Math.round(-8 * k), marginLeft: Math.round(18 * k), fontSize: Math.max(14, Math.round(28 * k)), lineHeight: 1, color: "var(--game-spray)", textTransform: "uppercase", whiteSpace: "nowrap", textShadow: "0 1px 2px var(--game-night)" }}>{props.on}</span>
        </span>
      </div>
      <div data-region="glass-ways" className="row" style={{ position: "absolute", left: p.ways.x + p.ways.rules + p.ways.gap, bottom: p.ways.foot, gap: p.ways.gap, flexWrap: "nowrap" }}>{props.ways}</div>
    </div>
  );
}
