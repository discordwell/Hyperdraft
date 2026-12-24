// What the map says of an Unknown stop she has been told of (Ezra aboard; mechanics/road/stops.ts `stopsAhead`): a line for
// each choice there, in the signs and words its own page has them in (stop.tsx `WayTold`), as the run stands now. The name
// drawn by the stop opens it (sheet/Sheet.tsx `NameOf`), and so does the stop's sign.

import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { EZRA_PAYS, RIDERS } from "../content/riders.ts";
import type { StopAhead, WayWords } from "../mechanics/road/stops.ts";
import { SENTENCE } from "./letters.ts";
import { MarkSaid, WayTold, billsOf } from "./stop.tsx";

/** The sizes its words are set at, by form. */
const PX = { desk: { name: 17, words: 14.5, sign: 15, picture: 34 }, phone: { name: 14, words: 12, sign: 13, picture: 28 } } as const;
/** How wide the list may stand, in px at a sentence of 14 (packages/shell/src/ui/Tip.tsx `TipExtra`). */
const WIDE = 430;
const HAIR = "1px solid color-mix(in srgb, currentColor 34%, transparent)";

/** The choices of a stop ahead, a row each, and what Ezra adds to whichever she takes. `hp`: her health now, which a price in it is said against. */
export function WaysTold(props: { readonly at: StopAhead; readonly hp: number }) {
  const phone = useForm() === "phone";
  const px = PX[phone ? "phone" : "desk"];
  // What his bill takes is the same of both his offers: it is said once, under them, as on his page.
  const { words } = billsOf(props.at);
  return (
    <div data-region="ways-told" style={{ display: "flex", flexDirection: "column" }}>
      {props.at.ways.map((w) => (
        <div key={w.name} data-way-told={w.name} data-way-can={w.can} style={{ display: "flex", flexDirection: "column", gap: phone ? 2 : 3, padding: phone ? "4px 0" : "6px 0", borderTop: HAIR }}>
          <WayTold way={w} bill={words} px={px} near={phone} hp={props.hp} />
        </div>
      ))}
      {words !== null && (
        <div data-way-bill="" style={{ ...SENTENCE, fontSize: asText(px.words), lineHeight: 1.28, padding: phone ? "4px 0" : "6px 0", borderTop: HAIR }}>
          <Words text={words} />
        </div>
      )}
      <div data-ezra-pays={EZRA_PAYS} role="img" aria-label={`${RIDERS.ezra.name}: ${EZRA_PAYS} money, whatever you choose`} style={{ display: "flex", alignItems: "center", gap: 6, paddingTop: phone ? 3 : 5, borderTop: HAIR }}>
        <span style={{ flex: "none", width: px.picture, height: px.picture * 0.8 }}>
          <Art artKey="char/ezra/idle" w={px.picture} h={px.picture * 0.8} fit="contain" alt="" />
        </span>
        <span style={{ ...SENTENCE, fontSize: asText(px.words) }}>{RIDERS.ezra.name}</span>
        <MarkSaid mark={{ glyph: "gold", text: `+${EZRA_PAYS}` }} px={px.sign} />
      </div>
    </div>
  );
}

/** A choice in one line of words, for whoever cannot see it. */
const inWords = (w: WayWords): string => `${w.name}${w.asks === "" ? "" : `, takes ${w.asks}`}${w.short === undefined ? "" : `. ${w.short}`}: ${w.gives}`;
/** All of them, for the name's own label. */
export const waysInWords = (at: StopAhead): string => at.ways.map(inWords).join(" ");

/** The list as a tooltip holds it. */
export const toldExtra = (at: StopAhead, hp: number): NonNullable<TipWords["extra"]> => ({ key: JSON.stringify([at, hp]), node: <WaysTold at={at} hp={hp} />, wide: WIDE });
