// The cards of the page under the open map, hung on the wall beside it (map-over.tsx): what lies ahead is half of what a
// card is chosen by. Whole, with their words, where one column holds them; more of them, and on a phone, as the picture
// and the strip with the cost and the name, the words where one is pointed at. They are looked at and not taken here.

import type { CardFace, Size } from "../../../packages/shell/src/game.ts";
import type { OfferedLay } from "../../../packages/shell/src/ui/Offered.tsx";
import { offeredLay } from "../../../packages/shell/src/ui/Offered.tsx";
import { TIP_SPARE, TIP_STANDS, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { wordsOf } from "../../../packages/shell/src/ui/card/faces.ts";
import { cardPage } from "../../../packages/shell/src/wiki/pages.ts";
import { CardBarred } from "./barred.tsx";
import { LISTED, ListFace } from "./card-list.tsx";
import { faceTitle } from "./card-plus.tsx";
import { lineFor, oneLine } from "./stickers.ts";

/** From the page's edge to the cards, and from them to the map, whose sheet has a margin of its own. */
const PAD = 14, GAP = 10;
/** What of a card shows under the strip with its name, where that is its foot: its edge. */
const EDGE = 3;
/** No zone a page offers cards in: they are the page's, seen here once more. */
const ZONE = "beside-map";

type Whole = (typeof LISTED)["desk" | "low"];
type Lay = OfferedLay & { /** The list's card they are drawn as, words and all; null, by picture and name. */ readonly whole: Whole | null };

/** How `n` cards hang in a column `high`; null for none. */
export function offersLay(n: number, high: number, phone: boolean): Lay | null {
  if (n === 0) return null;
  const whole = phone ? undefined : [LISTED.desk, LISTED.low].find((at) => 2 * PAD + n * at.h + (n - 1) * GAP <= high);
  if (whole === undefined) return { ...offeredLay(n, high, phone), whole: null };
  return { card: whole, rows: n, pad: PAD, gap: GAP, w: 2 * PAD + whole.w, whole };
}

function Offer(props: { readonly face: CardFace; readonly size: Size; readonly whole: Whole | null }) {
  const { face, whole, size } = props, name = faceTitle(face), tip = useTip({ title: name, line: wordsOf(face) }, { hovers: whole === null, page: cardPage(face) });
  return (
    <span {...tip} role="img" aria-label={name} style={{ display: "block", width: size.w }}>
      {whole !== null ? <ListFace face={face} zone={ZONE} at={whole} /> : (
        <CardBarred face={face} w={size.w} small>
          <span data-name-alone="" {...oneLine({ ...lineFor(size.w, 0), words: EDGE }, { display: "flow-root" })}>
            <Card face={{ ...face, text: "" }} w={size.w} h={size.h} zone={ZONE} kindWord={false} tips={false} />
          </span>
        </CardBarred>
      )}
    </span>
  );
}

export function MapOffers(props: { readonly faces: readonly CardFace[]; readonly lay: Lay; readonly high: number }) {
  const { faces, lay, high } = props, { card, rows, pad, gap, whole } = lay;
  return (
    <div data-region="offered" role="list" aria-label="The cards you choose from" {...{ [TIP_SPARE]: "offered" }} style={{ position: "absolute", left: 0, top: 0, width: lay.w, height: high, boxSizing: "border-box", padding: pad, display: "grid", gridAutoFlow: "column", gridTemplateRows: `repeat(${rows}, ${card.h}px)`, gridAutoColumns: card.w, gap, alignContent: "center" }}>
      {faces.map((f, i) => {
        // Each has its row of the column to itself, whichever place in it is its own: its words stand beside that, on the map, and over no other card.
        const before = Math.floor(i / rows) * (card.w + gap);
        return (
          <div key={f.uid} role="listitem" {...{ [TIP_STANDS]: "side" }} style={{ boxSizing: "border-box", width: lay.w - 2 * pad, marginLeft: -before, paddingLeft: before, pointerEvents: "none" }}>
            <div style={{ width: card.w, pointerEvents: "auto" }}>
              {/* A number of its own, by which no press and no effect finds it for the page's. */}
              <Offer face={{ ...f, uid: -1 - i }} size={card} whole={whole} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
