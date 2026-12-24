// RULES as this game draws it (packages/shell/src/game.ts `WikiParts`): its front in five drawers of pictures, a word's sign
// beside the word, and the page of a foe, a card, a keepsake and an Unknown. The front stands from the press, its drawers' names over
// empty places; what fills them is asked for as the player comes near RULES, so neither the title nor a fight waits for it.

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { WikiIndex, WikiParts } from "../../../packages/shell/src/game.ts";
import { later, useLater } from "../../../packages/shell/src/app/later.ts";
import { TERM } from "../content/term-ids.ts";
import { UNKNOWN_WAYS } from "../mechanics/fall/gang.ts";
import { Again, PICTURES } from "./later.tsx";
import type { Shape } from "./shape.tsx";

const LORE = later(() => import("./lore/index.tsx"));
/** What RULES is drawn with, and the animals' pictures, which come with the fight's part: asked for again where that was lost. */
const near = (): void => {
  void LORE.want();
  void PICTURES.want();
};

function Lore(props: { readonly draw: (it: typeof import("./lore/index.tsx")) => ReactNode; readonly asks?: true; /** What stands there till then. */ readonly till?: ReactNode }) {
  useEffect(near, []);
  const { it, lost } = useLater(LORE);
  if (it !== null) return props.draw(it);
  return lost && props.asks === true ? <div style={{ position: "relative", height: 120 }}><Again part={LORE} /></div> : props.till;
}

const DRAWERS = { signs: "Signs", hunters: "Hunters", cards: "Gang and tricks", keepsakes: "Keepsakes", unknowns: "Unknowns" } as const;
export type Drawer = keyof typeof DRAWERS;
/** The drawer that stands open, on the way back from a page and the next time RULES is opened. */
let last: Drawer = "signs";
/** As many empty places as a drawer shows of its things at first (rules.ts). */
const PLACES = 24;

function Front(props: WikiIndex) {
  const [open, setOpen] = useState(last);
  const top = useRef<HTMLDivElement>(null);
  const pull = (drawer: Drawer): void => {
    last = drawer;
    setOpen(drawer);
    top.current?.closest("[data-wiki-body]")?.scrollTo(0, 0);
  };
  return (
    <div ref={top} data-lore={open}>
      <div role="tablist" data-lore-tabs="">
        {(Object.keys(DRAWERS) as Drawer[]).map((d) => <button key={d} type="button" role="tab" aria-selected={d === open} data-lore-tab={d} style={{ minHeight: props.tap }} onClick={() => pull(d)}>{DRAWERS[d]}</button>)}
      </div>
      <div role="tabpanel" aria-label={DRAWERS[open]}>
        <Lore asks draw={({ INSIDE }) => ((Inside) => <Inside {...props} />)(INSIDE[open])} till={<div data-lore-places="" aria-hidden="true">{Array.from({ length: PLACES }, (_, i) => <i key={i} />)}</div>} />
      </div>
    </div>
  );
}

export const lore: Pick<WikiParts<Shape>, "index" | "page" | "near"> = {
  index: Front,
  near,
  page: (page, hard) => {
    const id = page.id.slice(2);
    if (page.id === `t:${TERM.unknown}`) return { sign: <Lore draw={({ WordSign }) => <WordSign page={page.id} />} />, body: <Lore asks draw={({ UnknownWord }) => <UnknownWord page={page} />} /> };
    switch (page.kind) {
      case "foe": return { whole: true, sign: <Lore draw={({ FoePicture }) => <FoePicture id={id} />} />, body: <Lore asks draw={({ FoePage }) => <FoePage id={id} hard={hard} />} /> };
      case "card": return { whole: true, body: <Lore asks draw={({ CardPage }) => <CardPage page={page} />} /> };
      case "trophy": return { whole: true, sign: <Lore draw={({ KeepsakePicture }) => <KeepsakePicture id={id} />} />, body: <Lore asks draw={({ KeepsakePage }) => <KeepsakePage page={page} />} /> };
      case "term": case "rule": return Object.hasOwn(UNKNOWN_WAYS, id) ? { whole: true, sign: <Lore draw={({ UnknownPicture }) => <UnknownPicture id={id} />} />, body: <Lore asks draw={({ UnknownPage }) => <UnknownPage id={id} />} /> } : { sign: <Lore draw={({ WordSign }) => <WordSign page={page.id} />} /> };
    }
  },
};
