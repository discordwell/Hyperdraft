// A trophy as the thing it is (skin/trophies.ts), where a page shows it large: in a locker, on a tray. Until the picture is
// there its place holds its sign, the small drawing his shelf has, as a card's holds the card's (pictured.tsx); where the
// page draws no 3D that drawing stands for it.

import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useStill } from "../../../packages/shell/src/cinema/use-still.ts";
import { trophies } from "./skin/site.tsx";

/** How large the sign of one that waits is, of its place: as a waiting card's is (pictured.tsx `under`). */
const SIGN = 0.72;

/** Regression (seen on the page, 2026-12-24): a trophy that waited was an empty black window beside cards that wore their signs. */
export function TrophyPicture(props: { readonly relic: string; readonly side: number }) {
  const { relic, side } = props;
  const still = useStill(trophies, relic);
  const box = { display: "block", width: side, height: side, objectFit: "contain" } as const;
  const sign = Math.round(side * SIGN);
  if (still === "none") return <Art artKey={`relic/${relic}`} w={side} h={side} fit="contain" style={box} />;
  if (still === "waiting") return <span data-waits={relic} style={{ ...box, display: "grid", placeItems: "center" }}><Art artKey={`relic/${relic}`} w={sign} h={sign} fit="contain" /></span>;
  return <img alt="" draggable={false} data-art={`relic/${relic}`} data-art-status="real" src={still.url} style={box} />;
}
