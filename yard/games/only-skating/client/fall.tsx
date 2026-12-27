// A boss's fall as a page of the story, before the pages of what he leaves: his picture as large as every picture of the
// story, and that he is down. The step that won his fight brings it (slice.tsx), and over.tsx draws it as it does a seam.
// Regression (played by somebody new on a phone, 2026-12-24): the end of the first act was a picture of 60 by 35 points
// beside "The Town Clock is down", its lower edge under the first card.

import type { ReactNode } from "react";
import type { ArtTable } from "../../../packages/shell/src/game.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { game } from "../content/index.ts";
import { looksLike } from "../content/keys.ts";
import type { Beaten, SeamPicture } from "./shape.tsx";

const FELLED = "felled/";
/** Where pictures are asked for by their key (art.tsx `art`). */
type Pictures = Pick<ArtTable, "picture">;
/** How a beaten boss is painted: a `page` as every picture of the story, 16 to 9; or as he was before he had one, a small `print` with all that is round him, or himself `cut` out. */
export type FallPicture = { readonly key: string; readonly as: "page" | "print" | "cut" };
const PRINT_WIDE = 3 / 2;
/**
 * The picture there is of a boss's fall. His page is `felled.<foe>`, by the way he fought where he has several, and takes the
 * place of what stood in for it as soon as its file is there; that has its shape in its name (`felled.<whose figure he is>.print`, `.cut`).
 */
export function fallPicture(art: Pictures, enemy: string): FallPicture | null {
  const him = `${FELLED}${looksLike(enemy)}`;
  const all: readonly FallPicture[] = [{ key: `${FELLED}${enemy}`, as: "page" }, { key: `${him}/print`, as: "print" }, { key: `${him}/cut`, as: "cut" }, { key: him, as: "page" }];
  return all.find((p) => art.picture(p.key) !== null) ?? null;
}

const named = (boss: Pick<Beaten, "name">): string => `${boss.name.charAt(0).toUpperCase()}${boss.name.slice(1)}`;
/** Who is painted beaten and up in the air. Regression (a reader new to it, 2026-12-27): "Lord Alabaster is down.", and there he hung from his own hook. */
const HANGS = "lord";
/** That a boss is beaten, as the page says it: "The Town Clock is down". */
export const isDown = (boss: Pick<Beaten, "enemy" | "name" | "both">): string => `${named(boss)} ${looksLike(boss.enemy) === HANGS ? "is beaten" : boss.both === true ? "are down" : "is down"}`;
/** Who is painted as he falls, and stands yet: somebody new (2026-12-25) read that the Giant was down, and there it stood with its eyes lit. */
const FALLING: ReadonlySet<string> = new Set(["giant"]);

/** The act after which she alone is left. */
export const BEFORE_VELVET = game.content.acts.at(-1)!.act - 1;
/** The page of his fall, at the end of `act`. Once Lord Alabaster was down somebody new (2026-12-25) did not know whether they had won. Whom the last fight is with is not said: Velvet asks her in first. */
export const fallOf = (boss: Beaten, act: number): SeamPicture => ({ picture: `${FELLED}${boss.enemy}`, lines: [{ by: null, text: `${FALLING.has(boss.enemy) ? `${named(boss)} comes down` : isDown(boss)}.${act === BEFORE_VELVET ? " One fight is left." : ""}` }] });
/** Whose fall a picture of the story is, or null. */
export const whoFell = (p: Pick<ScenePicture, "picture">): string | null => (p.picture?.startsWith(FELLED) === true ? p.picture.slice(FELLED.length) : null);

/** A page of the story as it is drawn: a boss's print whole in its own shape, one cut out on the ground of his place (`plate`); any other as it is. */
export function drawnAs(p: ScenePicture, plate: string, art: Pictures): ScenePicture & { readonly wide?: number } {
  const who = whoFell(p), fell = who === null ? null : fallPicture(art, who);
  if (who === null) return p;
  if (fell === null) return { ...p, picture: plate };
  return fell.as === "cut" ? { ...p, picture: plate, front: <LiesThere who={who} url={art.picture(fell.key)!} /> } : { ...p, picture: fell.key, ...(fell.as === "print" ? { wide: PRINT_WIDE } : {}) };
}

/** On the ground of his place: him as he lies. */
function LiesThere(props: { readonly who: string; readonly url: string }): ReactNode {
  return (
    <span aria-hidden="true" data-felled={props.who} style={{ position: "absolute", left: "14%", right: "14%", top: "26%", bottom: "5%", pointerEvents: "none" }}>
      <span style={{ position: "absolute", left: "10%", right: "10%", bottom: "-3%", height: "13%", background: "radial-gradient(closest-side, rgba(0,0,0,.72), transparent)" }} />
      <img src={props.url} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", objectPosition: "50% 100%" }} />
    </span>
  );
}
