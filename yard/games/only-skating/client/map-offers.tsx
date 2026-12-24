// The cards of the page under the open map, hung on the wall beside it (map-over.tsx): what lies ahead is half of what a
// card is chosen by. Whole, with their words, where one column holds them; more of them, and on a phone, as the picture
// and the strip with the cost and the name, the words where one is pointed at. They are looked at and not taken here.

import type { CardFace, Size } from "../../../packages/shell/src/game.ts";
import type { OfferedLay } from "../../../packages/shell/src/ui/Offered.tsx";
import { OfferedCards, offeredLay } from "../../../packages/shell/src/ui/Offered.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { wordsOf } from "../../../packages/shell/src/ui/card/faces.ts";
import { cardPage } from "../../../packages/shell/src/wiki/pages.ts";
import { CardBarred } from "./barred.tsx";
import { LISTED, ListFace } from "./card-list.tsx";
import { faceTitle } from "./card-plus.tsx";

/** From the page's edge to the cards, and from them to the map, whose sheet has a margin of its own. */
const PAD = 14, GAP = 10;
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
          <Card face={{ ...face, text: "" }} w={size.w} h={size.h} zone={ZONE} kindWord={false} tips={false} />
        </CardBarred>
      )}
    </span>
  );
}

export function MapOffers(props: { readonly faces: readonly CardFace[]; readonly lay: Lay; readonly high: number }) {
  const { faces, lay, high } = props;
  return (
    <div data-region="offered" style={{ position: "absolute", left: 0, top: 0, height: high, display: "flex", alignItems: "center" }}>
      <OfferedCards faces={faces} lay={lay} draw={(face, size) => <Offer face={face} size={size} whole={lay.whole} />} />
    </div>
  );
}
