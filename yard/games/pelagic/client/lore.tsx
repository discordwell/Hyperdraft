// RULES as this game draws it (packages/shell/src/game.ts `WikiParts`): its front in four drawers of pictures, a word's sign
// beside the word, and a foe's page. What draws them is asked for when one of them is first on the page, so neither the title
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
  page: (id, hard) => {
    const foe = id.startsWith("e:") ? id.slice(2) : null;
    if (foe !== null) return { sign: <Lore draw={({ FoePicture }) => <FoePicture id={foe} />} />, body: <Lore asks draw={({ FoePage }) => <FoePage id={foe} hard={hard} />} /> };
    return id.startsWith("t:") || id.startsWith("u:") ? { sign: <Lore draw={({ WordSign }) => <WordSign page={id} />} /> } : null;
  },
};
