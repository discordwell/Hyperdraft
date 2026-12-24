// What a way of an Unknown costs and what it gives, each a thing with its number: on its button (stops.tsx) and on the
// Unknown's page in RULES (lore/unknown.tsx).

import type { CSSProperties, ReactNode } from "react";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { WayRule, WayView } from "../mechanics/fall/gang.ts";
import { ART } from "./shape.tsx";
import { Figure } from "./stays.tsx";

export const WAY_WORDS = {
  /** Where a friend of a way comes. */
  atTheLast: "at the whale",
  /** One of hers as a way's price, and one of three as what it gives. */
  oneLess: { follower: "−1 follower", trick: "−1 trick" },
  oneMore: { follower: "+1 follower", trick: "+1 trick" },
} as const;

/** A way that costs nothing shows no price. In RULES a way gives a keepsake and a card of a colour: which one is each stop's own. */
export function WaySign(props: { readonly sign: WayView | WayRule; readonly phone: boolean }) {
  const { pays, gives } = props.sign;
  const size = props.phone ? 17 : 24, high = props.phone ? 30 : 48;
  const cell: CSSProperties = { display: "inline-flex", alignItems: "center", gap: 6, minHeight: size + 6 };
  const some = (what: "health" | "catch", n: string) => <><Glyph name={what} size={size} /><span>{n}</span></>;
  const given = (): ReactNode => {
    switch (gives.what) {
      case "nothing": return null;
      case "health":
      case "catch": return some(gives.what, `+${gives.n}`);
      case "practise": return <Glyph name="practise" size={size} />;
      case "keepsake": return <Art artKey={ART.relic(gives.relic)} w={high} h={high} fit="contain" />;
      case "some-keepsake": return <Glyph name="keepsake" size={size} />;
      case "friend": return <><Art artKey={ART.crew(gives.card)} w={high * 1.5} h={high} fit="contain" /><span style={{ whiteSpace: "nowrap" }}>{gives.bodies > 1 ? `${gives.bodies} × ` : ""}{gives.power}/{gives.toughness}</span><span style={{ fontSize: "0.8em", whiteSpace: "nowrap" }}>{WAY_WORDS.atTheLast}</span></>;
      case "cards": return gives.cards.map((c) => <Figure key={c} card={c} w={high * 1.35} h={high} />);
      case "pick": return <><Glyph name={gives.colour} size={size} /><span>{WAY_WORDS.oneMore[gives.kind]}</span></>;
    }
  };
  return (
    <span aria-hidden="true" className="display" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: props.phone ? "2px 16px" : "4px 26px", fontSize: props.phone ? "var(--fs-md)" : "var(--fs-lg)", fontWeight: 700, lineHeight: 1 }}>
      {pays.what !== "nothing" && <span data-way="price" style={cell}>{"n" in pays ? some(pays.what, `−${pays.n}`) : WAY_WORDS.oneLess[pays.what]}</span>}
      {gives.what !== "nothing" && <span data-way="gives" style={cell}>{given()}</span>}
    </span>
  );
}
