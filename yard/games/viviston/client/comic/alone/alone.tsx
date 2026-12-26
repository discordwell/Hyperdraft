// The comic without the game round it: to look at, and to lay its balloons (`?layout=1`).

import { useEffect, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { INTRO as FIRST } from "../../../story/comic/intro.ts";
import { page6 } from "../../../story/comic/pages/6.ts";
import { PAGE_6A } from "../../../story/comic/pages/6a.ts";
import { album, hear, openAlbum } from "../album.ts";
import { artOf, ready } from "../art.ts";
import { drawn } from "../draw.ts";
import { Reader, comes } from "../reader.tsx";

const asked = new URLSearchParams(location.search), want = asked.get("page");
/** Page 6 in its other forms, to be compared: `6a` nine panels, `6b3` and `6b5` a strip of three and of five. */
const OTHER = { "6a": PAGE_6A, "6b3": page6("sun", "opens", "dark"), "6b5": page6("sun", "nowhere", "stops", "opens", "dark") } as const, other = OTHER[want as keyof typeof OTHER];
const INTRO = FIRST.map((p) => (p.id === "6" ? (other ?? p) : p)), START = other === undefined ? want : "6";
const read = (at = 0): void => openAlbum({ pages: INTRO, why: "tells", on: "Begin", at });

function Alone() {
  const open = useSyncExternalStore(hear, album, album), [here, come] = useState(false);
  useEffect(() => { void comes(INTRO[Number(START ?? 1) - 1]).then(() => { if (START !== "all") read(Number(START ?? 1) - 1); return Promise.all(INTRO.map(ready)); }).then(() => come(true)); }, []);
  return (
    <main>
      <h1>The intro</h1>
      <p>Eight pages. The pictures are stand-ins, drawn by hand in code, until the real ones are painted; the words and their balloons are the real ones.</p>
      <button type="button" className="go" onClick={() => read()}>Read it</button>
      {here && <div className="all">{INTRO.map((p, i) => <button type="button" key={p.id} aria-label={`Page ${i + 1}`} onClick={() => read(i)} dangerouslySetInnerHTML={{ __html: drawn(p, { art: artOf, uid: `all${p.id}` }) }} />)}</div>}
      {open !== null && <Reader open={open} />}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Alone />);
