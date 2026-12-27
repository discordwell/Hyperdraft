// The wiki beside the game: one file that any browser opens (wiki/build.ts makes it). A page has an address of its own,
// so that it can be sent to somebody.

import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { entryAt } from "../../wiki/pages.ts";
import { TITLE } from "../../wiki/source.ts";
import { BOOK } from "../../wiki/words.ts";
import { installSkin } from "../../../../packages/shell/src/theme/css.ts";
import { CSS } from "../css.ts";
import { CSS as STEPS_CSS } from "../steps/css.ts";
import { bits, meaning } from "../steps/explain.ts";
import { wordsAre } from "../steps/said.tsx";
import { skins } from "../theme.ts";
import { Book } from "./book.tsx";
import { LOOK_BOOK_CSS } from "../../look/book-css.ts";
import { cloth } from "../ink/cloth.ts";
import { INK_SHEET } from "../ink/sheet.ts";
import { BOOK_CSS } from "./css.ts";

const here = (): string | null => {
  const id = decodeURIComponent(location.hash.slice(1));
  return entryAt(id) === undefined ? null : id;
};

function Site() {
  const [at, setAt] = useState(here);
  useEffect(() => {
    const turned = (): void => setAt(here());
    addEventListener("hashchange", turned);
    return () => removeEventListener("hashchange", turned);
  }, []);
  useEffect(() => { document.title = `${at === null ? BOOK.title : entryAt(at)?.title} · ${TITLE}`; }, [at]);
  return <Book former at={at} go={(page) => { location.hash = page ?? ""; }} />;
}

wordsAre({ bits, meaning });
const [skin] = skins.skins;
installSkin(skin);
const css = document.createElement("style");
css.textContent = cloth(CSS + STEPS_CSS + BOOK_CSS + LOOK_BOOK_CSS) + (INK_SHEET ?? "");
document.head.append(css);
void skin.fonts.load(document.fonts).finally(() => createRoot(document.getElementById("root") as HTMLElement).render(<Site />));
