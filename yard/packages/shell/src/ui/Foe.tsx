// A foe at rest as the game draws it, by its own id: its figure on a stage built in 3D (game.ts `WikiParts.foes`), else
// its painted idle (art/names.ts). Its wiki page and a lost run's ending show it.

import { useStore } from "../app/context.tsx";
import { useStill } from "../cinema/use-still.ts";
import { Art } from "./Art.tsx";

/** The foe's picture; "waiting" while its figure is being drawn; null for one with none, and for no id. */
export function useFoePicture(foe: string | null): { readonly url: string } | "waiting" | null {
  const { game } = useStore();
  const foes = game.wiki?.foes;
  const figure = foe === null ? null : (foes?.key(foe) ?? `enemy/${foe}`);
  const still = useStill(foes?.stills, figure);
  if (still !== "none") return still;
  const url = figure === null ? null : game.art.figure(figure, "idle");
  return url === null ? null : { url };
}

/** The foe in a square of `px`; one with no picture as the drawing that stands in for it. */
export function FoePicture(props: { readonly foe: string; readonly px: number }) {
  const { game } = useStore();
  const { foe, px } = props;
  const picture = useFoePicture(foe);
  return (
    <span data-foe-picture={foe} style={{ display: "block", width: px, height: px, overflow: "hidden", flex: "none" }}>
      {picture === null ? <Art artKey={game.wiki?.foes?.key(foe) ?? `enemy/${foe}`} w={px} h={px} fit="contain" /> : picture === "waiting" ? null : <img src={picture.url} alt="" draggable={false} style={{ display: "block", width: "100%", height: "100%", objectFit: "contain" }} />}
    </span>
  );
}
