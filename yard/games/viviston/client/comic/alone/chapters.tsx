// Chapter pages of runs that were played in Node (players/comics.ts --json), side by side.   chapters.html?of=FILE.json&only=1,5,9&across=4
import { useEffect, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import type { Page as Played } from "../../../players/comics.ts";
import { album, hear, openAlbum } from "../album.ts";
import { artOf, ready } from "../art.ts";
import { pageFor } from "../chapter/told.ts";
import { drawn } from "../draw.ts";
import type { Page } from "../page.ts";
import { Reader, comes } from "../reader.tsx";

const asked = new URLSearchParams(location.search), only = asked.get("only")?.split(",").map(Number) ?? null;
function Chapters() {
  const open = useSyncExternalStore(hear, album, album), [all, set] = useState<readonly { readonly it: Played; readonly page: Page }[]>([]);
  useEffect(() => { void fetch(`./${asked.get("of") ?? "runs.json"}`).then((r) => r.json()).then(async (runs: readonly Played[]) => { const pages = runs.filter((_, i) => only === null || only.includes(i)).map((it, i) => ({ it, page: { ...pageFor(it.told), id: `run${i}` } })); await comes(pages[0]?.page); await Promise.all(pages.map((p) => ready(p.page))); set(pages); document.title = "ready"; }); }, []);
  return (
    <main style={{ "--across": asked.get("across") ?? 3 } as never}>
      <h1>Chapter pages</h1>
      <p>Each is put together from what one run did in one act. The pictures are stand-ins; ships and parts are the game's own, given flat colours.</p>
      <div className="all">{all.map(({ it, page }, i) => <figure key={i}><button type="button" onClick={() => openAlbum({ pages: all.map((x) => x.page), at: i, why: "again", on: "Close" })} dangerouslySetInnerHTML={{ __html: drawn(page, { art: artOf }) }} /><figcaption>Run {it.seed}, after act {it.act}: {it.told.beats.map((b) => b.id).join(", ")}</figcaption></figure>)}</div>
      {open !== null && <Reader open={open} />}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Chapters />);
