// A Stash on the map: a hole in a wall by the road, its plate lifted off, where skaters leave things for each other
// (skin/hide.ts; nobody says so). What lies in it stands on its floor, three things unlike one another (content/map.ts
// `STASH`), each the control that takes it, its few words on the sill under it: tools for work on her deck, two boards
// tied together for another of a card, a drum with a fire in it for what goes, a drum of coin, and a card is the card.
// Work on the deck goes on to the deck itself (`WORK`, views.tsx `Fix`), which has a way back; a card and coin, which
// would be taken there and then, are first brought up close (closer.tsx). Nothing on the page says its name: the board
// and the arrow sprayed over the hole do. The desk's page and the phone's are the same place, cut to their own shape.

import type { ReactNode } from "react";
import type { DeckWork, ThingView } from "../../../packages/core/src/index.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { numberWord } from "../mechanics/line/say.ts";
import type { Held } from "../mechanics/line/parts.ts";
import type { CloseUp } from "./closer.tsx";
import { WithCloser } from "./closer.tsx";
import { CardFit } from "./fit.tsx";
import { OverEdge, PageCard } from "./pick.tsx";
import type { Placed, Room } from "./placed.tsx";
import { PlacePicture, PlacedThing, ThingPicture, placeIn, wordSize } from "./placed.tsx";
import type { Shape } from "./shape.tsx";
import { Coins } from "./kerb.tsx";
import { ZONE } from "./shape.tsx";
import { HIDE } from "./skin/hole.ts";
import { faceOf } from "./table.tsx";

/** Work on the deck as the pages say it: the act that does it, its glyph, how a sign says `n` of it (the glyph and a number), what is asked of her for `n` cards, and the button that does it to one. */
export const WORK: Readonly<Record<DeckWork, { readonly act: "upgrade" | "removeCard" | "copyCard"; readonly glyph: string; readonly sign: (n: number) => readonly [glyph: string, shown: string]; readonly ask: (n: number) => string; readonly tip: (n: number) => string; readonly take: string }>> = {
  upgrade: { act: "upgrade", glyph: "upgrade", sign: (n) => ["upgrade", `\u00d7${n}`], ask: (n) => `Fix ${numberWord(n)}`, tip: (n) => `Fix ${numberWord(n)} ${cards(n)} of your deck.`, take: "Fix it" },
  remove: { act: "removeCard", glyph: "junk", sign: (n) => ["deck", `\u2212${n}`], ask: (n) => `Take ${numberWord(n)} out`, tip: (n) => `Take ${numberWord(n)} ${cards(n)} out of your deck for good.`, take: "Take it out" },
  copy: { act: "copyCard", glyph: "deck", sign: (n) => ["deck", `\u00d7${n + 1}`], ask: (n) => (n === 1 ? "Double one" : `Double ${numberWord(n)}`), tip: (n) => (n === 1 ? "Pick a card of your deck and get another of it." : `Pick ${numberWord(n)} cards of your deck and get another of each.`), take: "Get another" },
};
const cards = (n: number): string => (n === 1 ? "card" : "cards");

/** What each thing of a Stash is seen as (skin/hideshots.ts), by the work it does, and how tall it stands on a desk's page; coin is a drum of it. */
const SEEN: Readonly<Record<DeckWork | "gold", { readonly art: string; readonly px: number }>> = {
  upgrade: { art: "thing/hide_upgrade", px: 336 },
  copy: { art: "thing/hide_copy", px: 356 },
  remove: { art: "thing/hide_remove", px: 392 },
  gold: { art: "thing/hide_gold", px: 356 },
};
const CARD_TALL = 356;
const COIN = { tip: (n: number) => ({ title: `${n} coin`, line: "You get it now, to spend at a shop." }) } as const;
const TAKE = { word: "Take it" } as const;

/** What stands under the ledge, on a desk's page and at the least: the words, and the page's edge. */
const UNDER = { word: 110, wordLeast: 46, edge: 12 } as const;

/** The Stash as it lies open: the place, the things in the hole, and the one way on (`way`), which stands on the kerb. */
export function StashPlace(props: { readonly things: readonly ThingView[]; readonly held: Held; readonly legal: readonly Legal<Shape>[]; readonly room: Room; /** The kerb's height, under it. */ readonly foot: number; readonly behind?: ReactNode; readonly way: ReactNode }) {
  const { things } = props;
  const room = { w: props.room.w, h: props.room.h - props.foot };
  const word = (k: number): number => Math.max(UNDER.wordLeast, Math.round(UNDER.word * k));
  const scale = Math.max(room.w / HIDE.w, room.h / HIDE.h);
  const at = placeIn(HIDE, room, word(scale) + UNDER.edge);
  const under = word(at.k), slot = at.w / Math.max(3, things.length), start = at.x + (at.w - slot * things.length) / 2;
  const keyOf = (i: number): ActionKey | null => props.legal.find((l) => l.action.t === "takeThing" && l.action.at === i)?.key ?? null;
  // No taller than the hole under the bar, no wider than its share of the ledge.
  const fits = (px: number): number => Math.round(Math.min(px * at.k, slot, at.ledge - EDGE_TOP));
  const find = (key: string): CloseUp | null => {
    const i = things.findIndex((_, n) => keyOf(n) === key), t = things[i];
    if (t?.gives === "card") return { key, show: { cards: [faceOf(t.card, 1000 + i)], over: <CardFit face={t.card} held={props.held} /> }, take: TAKE };
    if (t?.gives !== "gold") return null;
    return { key, show: { picture: <ThingPicture art={SEEN.gold.art} px={fits(280)} />, name: `+${t.n}`, text: COIN.tip(t.n).line }, take: TAKE };
  };
  return (
    <WithCloser
      room={props.room}
      zone={ZONE.reward}
      find={find}
      page={(look) => (
        <>
        <div data-region="reward" style={{ position: "absolute", left: 0, top: 0, width: room.w, height: room.h, overflow: "hidden" }}>
          <PlacePicture art="thing/hide" frame={HIDE} at={at} />
          {props.behind}
          <div data-region="options" data-zone={ZONE.reward} style={{ position: "absolute", inset: 0 }}>
            {things.map((t, i) => {
              const sign = (glyph: string, shown: string): ReactNode => <><Glyph name={glyph} size={Math.round(wordSize(at.k) * 0.86)} />{shown}</>;
              const k = keyOf(i), x = start + slot * (i + 0.5), place = { x, foot: at.ledge, wide: Math.round(slot * 0.96), under, letter: wordSize(at.k), moveOn: "thing" };
              const does: Placed["does"] = k === null || t.gives === "deck" ? { takes: k } : { looks: k, onLook: look };
              if (t.gives === "card") {
                const tall = Math.round(Math.min(CARD_TALL * at.k, slot * 0.9 * 1.4, at.ledge - EDGE_TOP));
                return (
                  <PlacedThing key={i} {...place} tall={tall} label={cardLabel(t.card)} tip={null} does={does}>
                    <span style={{ position: "relative", transform: "rotate(-4deg)", transformOrigin: "50% 100%" }}>
                      <PageCard face={faceOf(t.card, 1000 + i)} size={{ w: Math.round(tall / 1.4), h: tall }} zone={ZONE.reward} />
                      <OverEdge h={tall} cost={t.card.cost}><CardFit face={t.card} held={props.held} /></OverEdge>
                    </span>
                  </PlacedThing>
                );
              }
              // A Stash holds nothing else (content/map.ts STASH).
              if (t.gives !== "gold" && t.gives !== "deck") return null;
              const seen = SEEN[t.gives === "gold" ? "gold" : t.does], tall = fits(seen.px);
              const said = t.gives === "gold" ? { label: `+${t.n}`, tip: COIN.tip(t.n), word: <Coins n={t.n} f={wordSize(at.k)} paid /> } : { label: WORK[t.does].ask(t.n), tip: { title: WORK[t.does].ask(t.n), line: WORK[t.does].tip(t.n) }, word: sign(...WORK[t.does].sign(t.n)) };
              return (
                <PlacedThing key={i} {...place} {...said} tall={tall} does={does}>
                  <ThingPicture art={seen.art} px={tall} />
                </PlacedThing>
              );
            })}
          </div>
        </div>
        {props.way}
        </>
      )}
    />
  );
}
/** The least kept clear over what stands in the hole. */
const EDGE_TOP = 8;
