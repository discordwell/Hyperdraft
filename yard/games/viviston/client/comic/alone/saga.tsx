// Pages between the acts, of runs that were played somewhere: a file of them, each with its name and its pages as data.   saga.html?of=FILE.json&wide=720&only=0,2
import { useEffect, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { album, hear, openAlbum } from "../album.ts";
import { artOf, ready } from "../art.ts";
import { drawn } from "../draw.ts";
import type { Page } from "../page.ts";
import { inTurn, pagesOf } from "../saga/pages.ts";
import { NOTHING, gotOut } from "../saga/voice.ts";
import type { Told } from "../saga/story.ts";
import { type Arrival, arrival } from "../../../story/comic/pages/arrival.ts";
import { type Last, lastPage } from "../../../story/comic/pages/last.ts";
import { Reader, comes } from "../reader.tsx";

/** One run after another, as somebody who plays them would read them: a later one is told in other lines. */
const heard = new Set<string>();
const told = (acts: Parameters<typeof inTurn>[0], came?: Arrival): ReturnType<typeof pagesOf> => { const all = inTurn(acts, heard); for (const t of all) for (const id of t.lines ?? []) heard.add(id); return all.flatMap((t) => [...(t.landed === true && came !== undefined ? arrival(came) : []), ...pagesOf(t)]); };

type One = { readonly name: string; readonly note?: string; readonly pages: readonly Page[] };
/** As it lies in the file: pages, or what was told, which is made into pages here. */
type Given = Omit<One, "pages"> & { readonly pages?: readonly Page[]; readonly told?: readonly Told[]; readonly last?: Last; /** How she landed in the city: before the last battle. */ readonly came?: Arrival };
const asked = new URLSearchParams(location.search), only = asked.get("only")?.split(",").map(Number) ?? null;
function Saga() {
  const open = useSyncExternalStore(hear, album, album), [{ title, note, all }, set] = useState<{ readonly title: string; readonly note?: string; readonly all: readonly One[] }>({ title: "", all: [] });
  useEffect(() => { void (async () => {
    const got = (await (await fetch(`./${asked.get("of") ?? "saga.json"}`)).json()) as { readonly title: string; readonly all: readonly Given[] }, mine = (only === null ? got.all : got.all.filter((_, i) => only.includes(i))).map((r): One => ({ ...r, pages: [...(r.pages ?? told(r.told ?? [], r.came)), ...(r.last === undefined ? [] : [lastPage({ ...r.last, out: gotOut(r.last.form ?? 0, NOTHING).say[0]! })])] }));
    await comes(mine[0]?.pages[0]); await Promise.all(mine.flatMap((r) => r.pages).map(ready)); set({ ...got, all: mine }); document.title = "ready";
  })(); }, []);
  return (
    <main style={{ "--wide": `${asked.get("wide") ?? 460}px` } as never}>
      <h1>{title}</h1>{note === undefined ? null : <p>{note}</p>}
      {all.map((run, i) => <section key={i}><h2>{run.name}</h2>{run.note === undefined ? null : <p>{run.note}</p>}<div className="all">{run.pages.map((page, j) => <button type="button" key={j} aria-label={`${run.name}, page ${j + 1}`} onClick={() => openAlbum({ pages: run.pages, at: j, why: "again", on: "Close", saves: "Hold Fast" })} dangerouslySetInnerHTML={{ __html: drawn(page, { art: artOf, uid: `r${i}p${j}` }) }} />)}</div></section>)}
      {open !== null && <Reader open={open} />}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Saga />);
