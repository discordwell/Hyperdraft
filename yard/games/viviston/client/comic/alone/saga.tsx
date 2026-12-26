// Pages between the acts, of runs that were played somewhere: a file of them, each with its name and its pages as data.   saga.html?of=FILE.json&wide=720&only=0,2
import { useEffect, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { album, hear, openAlbum } from "../album.ts";
import { artOf, ready } from "../art.ts";
import { drawn } from "../draw.ts";
import type { Page } from "../page.ts";
import { Reader, comes } from "../reader.tsx";

type One = { readonly name: string; readonly note?: string; readonly pages: readonly Page[] };
const asked = new URLSearchParams(location.search), only = asked.get("only")?.split(",").map(Number) ?? null;
function Saga() {
  const open = useSyncExternalStore(hear, album, album), [{ title, note, all }, set] = useState<{ readonly title: string; readonly note?: string; readonly all: readonly One[] }>({ title: "", all: [] });
  useEffect(() => { void (async () => {
    const got = (await (await fetch(`./${asked.get("of") ?? "saga.json"}`)).json()) as { readonly title: string; readonly all: readonly One[] }, mine = only === null ? got.all : got.all.filter((_, i) => only.includes(i));
    await comes(mine[0]?.pages[0]); await Promise.all(mine.flatMap((r) => r.pages).map(ready)); set({ ...got, all: mine }); document.title = "ready";
  })(); }, []);
  return (
    <main style={{ "--wide": `${asked.get("wide") ?? 720}px` } as never}>
      <h1>{title}</h1>{note === undefined ? null : <p>{note}</p>}
      {all.map((run, i) => <section key={i}><h2>{run.name}</h2>{run.note === undefined ? null : <p>{run.note}</p>}<div className="all">{run.pages.map((page, j) => <button type="button" key={j} aria-label={`${run.name}, page ${j + 1}`} onClick={() => openAlbum({ pages: run.pages, at: j, why: "again", on: "Close", saves: "Hold Fast" })} dangerouslySetInnerHTML={{ __html: drawn(page, { art: artOf, uid: `r${i}p${j}` }) }} />)}</div></section>)}
      {open !== null && <Reader open={open} />}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Saga />);
