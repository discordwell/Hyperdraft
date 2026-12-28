import { useEffect, useState } from "react";
import { Wreck as Halves } from "../craft.tsx";
import { drawn, HIGH, pieceOf, ready } from "./taken.ts";

/** The nth wreck of a page, as it was in the fight. Until its picture is there, or where none can be drawn: its ship, broken across. */
export function Wreck({ id, n, w }: { readonly id: string; readonly n: number; readonly w: number }) {
  const [url, show] = useState(() => ready(pieceOf(id, n)));
  useEffect(() => { let here = true; drawn(pieceOf(id, n)).then((it) => { if (here) show(it); }, () => undefined); return () => { here = false; }; }, [id, n]);
  return url === null ? <Halves id={id} n={n} w={w} /> : <img src={url} alt="" style={{ display: "block", width: w, height: w * HIGH, objectFit: "contain" }} />;
}
