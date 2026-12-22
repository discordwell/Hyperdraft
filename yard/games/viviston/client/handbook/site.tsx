// The wiki beside the game: one file that any browser opens (wiki/build.ts makes it). A page has an address of its own,
// so that it can be sent to somebody.

import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { entryAt } from "../../wiki/pages.ts";
import { TITLE } from "../../wiki/source.ts";
import { BOOK } from "../../wiki/words.ts";
import { installSkin } from "../../../../packages/shell/src/theme/css.ts";
import { drawnBy } from "../art.ts";
import { CSS } from "../css.ts";
import { createShip } from "../ship.ts";
import { skins } from "../theme.ts";
import { Book } from "./book.tsx";
import { BOOK_CSS } from "./css.ts";

const here = (): string | null => {
  const id = decodeURIComponent(location.hash.slice(1));
  return entryAt.has(id) ? id : null;
};

function Site() {
  const [at, setAt] = useState(here);
  useEffect(() => {
    const turned = (): void => setAt(here());
    addEventListener("hashchange", turned);
    return () => removeEventListener("hashchange", turned);
  }, []);
  useEffect(() => { document.title = `${at === null ? BOOK.title : entryAt.get(at)?.title} · ${TITLE}`; }, [at]);
  return <Book at={at} go={(page) => { location.hash = page ?? ""; }} />;
}

const [skin] = skins.skins;
installSkin(skin);
const css = document.createElement("style");
css.textContent = CSS + BOOK_CSS;
document.head.append(css);
// She is drawn for a part's page. Where the browser cannot, the page goes without.
try {
  drawnBy(createShip(document.createElement("canvas"), { still: true }));
} catch { /* no picture of her */ }
void skin.fonts.load(document.fonts).finally(() => createRoot(document.getElementById("root") as HTMLElement).render(<Site />));
