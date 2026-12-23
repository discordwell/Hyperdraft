// A trophy as the thing it is (skin/trophies.ts), where a page shows it large: in a locker, on a tray. Its small drawing
// stands in where the page draws no 3D, and its place is kept empty until the picture is there.

import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useStill } from "../../../packages/shell/src/cinema/use-still.ts";
import { trophies } from "./skin/site.tsx";

export function TrophyPicture(props: { readonly relic: string; readonly side: number }) {
  const { relic, side } = props;
  const still = useStill(trophies, relic);
  const box = { display: "block", width: side, height: side, objectFit: "contain" } as const;
  if (still === "none") return <Art artKey={`relic/${relic}`} w={side} h={side} fit="contain" style={box} />;
  if (still === "waiting") return <span style={box} />;
  return <img alt="" draggable={false} data-art={`relic/${relic}`} data-art-status="real" src={still.url} style={box} />;
}
