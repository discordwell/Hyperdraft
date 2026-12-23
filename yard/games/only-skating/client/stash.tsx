// A Stash on the map: three things unlike one another (content/map.ts `STASH`), each the button that takes it: a card
// face up, work on her deck as its glyph and how many, or coin. Work on the deck goes on to the deck itself (`WORK`,
// views.tsx `Fix`), where the cards are picked. The desk's page and the phone's draw the same row at their own size.

import type { ReactNode } from "react";
import type { DeckWork, ThingView } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { numberWord } from "../mechanics/line/say.ts";
import { BARE } from "./closer.tsx";
import { PAGE_CARD } from "./page-card.ts";
import { PageCard } from "./pick.tsx";
import type { Shape } from "./shape.tsx";
import { ZONE } from "./shape.tsx";
import { faceOf } from "./table.tsx";

/** Work on the deck as the pages say it: the act that does it, its glyph, what is asked of her for `n` cards, and the button that does it to one. */
export const WORK: Readonly<Record<DeckWork, { readonly act: "upgrade" | "removeCard" | "copyCard"; readonly glyph: string; readonly ask: (n: number) => string; readonly tip: (n: number) => string; readonly take: string }>> = {
  upgrade: { act: "upgrade", glyph: "upgrade", ask: (n) => `Fix ${numberWord(n)}`, tip: (n) => `Fix ${numberWord(n)} ${cards(n)} of your deck.`, take: "Fix it" },
  remove: { act: "removeCard", glyph: "junk", ask: (n) => `Take ${numberWord(n)} out`, tip: (n) => `Take ${numberWord(n)} ${cards(n)} out of your deck for good.`, take: "Take it out" },
  copy: { act: "copyCard", glyph: "deck", ask: (n) => (n === 1 ? "Double one" : `Double ${numberWord(n)}`), tip: (n) => (n === 1 ? "Pick a card of your deck and get another of it." : `Pick ${numberWord(n)} cards of your deck and get another of each.`), take: "Get another" },
};
const cards = (n: number): string => (n === 1 ? "card" : "cards");

/** The three things, each a card's size. */
export function StashThings(props: { readonly things: readonly ThingView[]; readonly legal: readonly Legal<Shape>[]; readonly size: { readonly w: number; readonly h: number }; readonly gap: number }) {
  const { size } = props;
  return (
    <div data-region="options" data-zone={ZONE.reward} className="row" style={{ gap: props.gap, justifyContent: "center", alignItems: "stretch", flexWrap: "nowrap", flexShrink: 0 }}>
      {props.things.map((t, at) => {
        const key = props.legal.find((l) => l.action.t === "takeThing" && l.action.at === at)?.key ?? null;
        if (t.gives === "card")
          return (
            <ActionButton key={at} actionKey={key} moveOn="thing" style={{ ...BARE, textTransform: "none" }}>
              <PageCard face={faceOf(t.card, 1000 + at)} size={size} zone={ZONE.reward} />
            </ActionButton>
          );
        if (t.gives === "gold") return <Tile key={at} k={key} size={size} glyph="gold" word={`+${t.n}`} tip={{ title: `${t.n} coin`, line: "A shop takes it." }} />;
        // A Stash holds nothing else (content/map.ts STASH).
        if (t.gives !== "deck") return null;
        const work = WORK[t.does];
        return <Tile key={at} k={key} size={size} glyph={work.glyph} word={work.ask(t.n)} tip={{ title: work.ask(t.n), line: work.tip(t.n) }} />;
      })}
    </div>
  );
}

function Tile(props: { readonly k: ActionKey | null; readonly size: { readonly w: number; readonly h: number }; readonly glyph: string; readonly word: ReactNode; readonly tip: { readonly title: string; readonly line: string } }) {
  const tip = useTip(props.tip);
  const { w, h } = props.size;
  return (
    <ActionButton actionKey={props.k} tip={tip} moveOn="thing" style={{ width: w, height: h, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: Math.round(h * 0.07), padding: 8, textTransform: "none", whiteSpace: "normal", background: "var(--game-iron)", color: "var(--paper)", border: "var(--stroke) solid var(--game-iron-edge)" }}>
      <Glyph name={props.glyph} size={Math.round(w * 0.46)} />
      <span className="display" style={{ fontSize: w < 120 ? "var(--fs-md)" : w > PAGE_CARD.w * 1.5 ? Math.round(w * 0.12) : "var(--fs-xl)", lineHeight: 1.1, textAlign: "center" }}>
        {props.word}
      </span>
    </ActionButton>
  );
}
