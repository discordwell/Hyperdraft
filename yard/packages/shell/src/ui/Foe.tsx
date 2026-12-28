// A foe at rest as the game draws it, by its own id: its figure on a stage built in 3D (game.ts `WikiParts.foes`), else
// its painted idle (art/names.ts). Its wiki page and a lost run's ending show it.

import type { CSSProperties } from "react";
import { useStore } from "../app/context.tsx";
import type { Store } from "../app/store.ts";
import type { GameShape, Painted } from "../game.ts";
import { useStill } from "../cinema/use-still.ts";
import { Art, Picture } from "./Art.tsx";

/** A foe's picture, and the sheets that lie on it, the lowest first (`ArtTable.over`). */
export type FoeDrawn = { readonly url: string; readonly over: readonly string[] };

/** The foe's picture; "waiting" while its figure is being drawn; null for one with none, and for no id. */
export function useFoePicture(foe: string | null): FoeDrawn | "waiting" | null {
  const { game } = useStore();
  const foes = game.wiki?.foes;
  const figure = foe === null ? null : (foes?.key(foe) ?? `enemy/${foe}`);
  const still = useStill(foes?.stills, figure);
  if (still === "waiting") return still;
  if (still !== "none") return { url: still.url, over: [] };
  const url = figure === null ? null : (game.art.figure(figure, "idle") ?? game.art.picture(figure));
  return figure === null || url === null ? null : { url, over: game.art.over?.(figure, "idle") ?? [] };
}

/**
 * All a foe is drawn with, laid as `style` lays its picture in a place that is positioned itself. Regression (readers of a
 * game's pages, 2026-12-27): the wiki drew a beast whose fight moves its jaws by themselves without them.
 */
export function FoeSheets(props: { readonly of: FoeDrawn; readonly style: CSSProperties }) {
  const { of, style } = props;
  return [of.url, ...of.over].map((url, i) => <Picture key={url} url={url} style={i === 0 ? style : { left: 0, top: 0, ...style, position: "absolute" }} />);
}

/** What a foe's painted picture holds, where the game measures it; null for a figure of a stage built in 3D, whose still is cut to it. */
export const paintedOf = (game: Store<GameShape>["game"], foe: string): Painted | null => (game.wiki?.foes === undefined ? (game.art.painted?.(`enemy/${foe}`) ?? null) : null);

/**
 * A picture's place, `px` high, filled by the painted part of its sheet (`ArtTable.painted`): a square, or as wide as the
 * foe is long, to `wide` of its height. With no measure, a square with the whole sheet in it. Regression (a player's run,
 * 2026-12-22): a hound drawn along a sheet three times as wide as high was a speck of 28 by 11 px beside its name.
 */
export function foeFrame(painted: Painted | null, px: number, wide = 2.4): { readonly w: number; readonly h: number; readonly img: CSSProperties } {
  if (painted === null) return { w: px, h: px, img: { display: "block", width: "100%", height: "100%", objectFit: "contain" } };
  const [l, t, r, b] = painted.box;
  const k = Math.min(px / (b - t), (px * wide) / (r - l));
  const w = Math.max(px, Math.round((r - l) * k));
  return { w, h: px, img: { position: "absolute", maxWidth: "none", width: painted.w * k, height: painted.h * k, left: (w - (l + r) * k) / 2, top: (px - (t + b) * k) / 2 } };
}

/** The foe `px` high (`foeFrame`); one with no picture as the drawing that stands in for it. */
export function FoePicture(props: { readonly foe: string; readonly px: number }) {
  const { game } = useStore();
  const { foe, px } = props;
  const picture = useFoePicture(foe);
  const key = game.wiki?.foes?.key(foe) ?? `enemy/${foe}`;
  const frame = foeFrame(paintedOf(game, foe), px);
  return (
    <span data-foe-picture={foe} style={{ display: "block", position: "relative", width: frame.w, height: frame.h, overflow: "hidden", flex: "none" }}>
      {picture === null ? <Art artKey={key} w={px} h={px} fit="contain" /> : picture === "waiting" ? null : <FoeSheets of={picture} style={frame.img} />}
    </span>
  );
}
