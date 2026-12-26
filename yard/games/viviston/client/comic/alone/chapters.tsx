// Chapter pages of runs that were played in Node (players/comics.ts --json), side by side.   chapters.html?of=FILE.json&only=1,5,9&across=4
import { useEffect, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import type { Page as Played } from "../../../players/comics.ts";
import { album, hear, openAlbum } from "../album.ts";
import { artOf, ready } from "../art.ts";
import { pageFor } from "../chapter/told.ts";
import { lastPage } from "../../../story/comic/pages/last.ts";
import { drawn } from "../draw.ts";
import type { Page } from "../page.ts";
import { Reader, comes } from "../reader.tsx";
import { Pieces, pieces } from "./pieces.tsx";
import { arrival } from "../../../story/comic/pages/arrival.ts";

const asked = new URLSearchParams(location.search), only = asked.get("only")?.split(",").map(Number) ?? null;
/** The arrival in its forms: with much, a little and no cargo, over the six bands of the lights, before each of the flagships (`?arrival`). */
const ARRIVALS = [[9, 17, 26, "everythingInItsPlace"], [7, 5, 12, "appeal"], [3, 2, 5, "talok"], [0, 0, 0, "appeal"], [2, -7, -5, "talok"], [0, -14, -14, "everythingInItsPlace"]] as const;
const arrivals = (): readonly { readonly name: string; readonly page: Page }[] => ARRIVALS.flatMap(([cargo, before, after, flagship]) => arrival({ cargo, lights: { before, after }, flagship, back: ["picket", "tagalong", "cutter"] }).map((page) => ({ name: `${cargo} containers, ${before} to ${after} lights, ${flagship}`, page: { ...page, id: `${page.id}-${cargo}${after}` } })));
function Chapters() {
  const [parts, setParts] = useState<ReturnType<typeof pieces> | null>(null);
  const open = useSyncExternalStore(hear, album, album), [all, set] = useState<readonly { readonly name: string; readonly page: Page }[]>([]);
  const show = async (pages: readonly { readonly name: string; readonly page: Page }[]): Promise<void> => { await comes(pages[0]?.page); await Promise.all(pages.map((p) => ready(p.page))); set(pages); document.title = "ready"; };
  useEffect(() => { if (asked.has("arrival")) return void show(arrivals()); if (asked.has("last")) return void show([...["talok", "everythingInItsPlace", "appeal"].map((flagship) => ({ name: `won, ${flagship}`, page: { ...lastPage({ how: "won", lights: 40, flagship }), id: `won${flagship}` } })), { name: "lost", page: lastPage({ how: "lost", lights: 12, by: { kind: "picket", name: "Raider" } }) }, { name: "the city taken", page: { ...lastPage({ how: "taken", lights: -40 }), id: "taken" } }]); void fetch(`./${asked.get("of") ?? "runs.json"}`).then((r) => r.json()).then((runs: readonly Played[]) => { if (asked.has("pieces")) { const list = (name: string): readonly string[] => (asked.get(name) ?? "").split(",").filter(Boolean), all = pieces(runs, list("pieces"), list("kinds"), list("parts")); return comes(all[0]?.page).then(() => Promise.all(all.map((p) => ready(p.page)))).then(() => { setParts(all); document.title = "ready"; }); } return show(runs.filter((_, i) => only === null || only.includes(i)).map((it, i) => ({ name: `Run ${it.seed}, after act ${it.act}: ${it.told.beats.map((b) => b.id).join(", ")}`, page: { ...pageFor(it.told), id: `run${i}` } }))); }); }, []);
  return (
    <main style={{ "--across": asked.get("across") ?? 3 } as never}>
      <h1>Chapter pages</h1>
      <p>Each is put together from what one run did in one act. Where a picture is not painted yet a plain drawing stands in its place; ships and parts are the game's own, given flat colours.</p>
      {parts !== null && <Pieces all={parts} />}
      <div className="all">{all.map(({ name, page }, i) => <figure key={i}><button type="button" onClick={() => openAlbum({ pages: all.map((x) => x.page), at: i, why: "again", on: "Close", saves: "Hold Fast" })} dangerouslySetInnerHTML={{ __html: drawn(page, { art: artOf }) }} /><figcaption>{name}</figcaption></figure>)}</div>
      {open !== null && <Reader open={open} />}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Chapters />);
