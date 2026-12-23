// RULES as this game draws it (packages/shell/src/game.ts `WikiParts`): its front in four drawers of pictures, a word's sign
// beside the word, and the page of a foe, a card and a keepsake. What draws them is asked for when one of them is first on the page, so neither the title
// nor a fight waits for it.

import type { ReactNode } from "react";
import { useEffect } from "react";
import type { WikiParts } from "../../../packages/shell/src/game.ts";
import { later, useLater } from "../../../packages/shell/src/app/later.ts";
import { Again } from "./later.tsx";
import type { Shape } from "./shape.tsx";

const LORE = later(() => import("./lore/index.tsx"));

function Lore(props: { readonly draw: (it: typeof import("./lore/index.tsx")) => ReactNode; readonly asks?: true }) {
  useEffect(() => void LORE.want(), []);
  const { it, lost } = useLater(LORE);
  if (it !== null) return props.draw(it);
  return lost && props.asks === true ? <div style={{ position: "relative", height: 120 }}><Again part={LORE} /></div> : null;
}

export const lore: Pick<WikiParts<Shape>, "index" | "page"> = {
  index: (props) => <Lore asks draw={({ Front }) => <Front {...props} />} />,
  page: (page, hard) => {
    const id = page.id.slice(2);
    switch (page.kind) {
      case "foe": return { whole: true, sign: <Lore draw={({ FoePicture }) => <FoePicture id={id} />} />, body: <Lore asks draw={({ FoePage }) => <FoePage id={id} hard={hard} />} /> };
      case "card": return { whole: true, body: <Lore asks draw={({ CardPage }) => <CardPage page={page} />} /> };
      case "trophy": return { whole: true, sign: <Lore draw={({ KeepsakePicture }) => <KeepsakePicture id={id} />} />, body: <Lore asks draw={({ KeepsakePage }) => <KeepsakePage page={page} />} /> };
      case "term": case "rule": return { sign: <Lore draw={({ WordSign }) => <WordSign page={page.id} />} /> };
    }
  },
};
