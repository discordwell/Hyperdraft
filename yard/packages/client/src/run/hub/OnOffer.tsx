// What he is choosing from, beside the map he opened over it (run/on-offer.ts): clipped to the map's right edge, each
// thing in its page's order with its price, its words whole where they can be read and under the pointer where not. A
// press on one goes back to the choice.

import type { CSSProperties, ReactNode } from "react";
import type { ActNo } from "@yard/core";
import { useStore } from "../../shared/app/context.tsx";
import { PHONE } from "../../shared/layout/phone.ts";
import { Art } from "../../shared/ui/Art.tsx";
import { closes } from "../../shared/ui/click.ts";
import { Clip } from "../../shared/ui/His.tsx";
import { Sym } from "../../shared/ui/Sym.tsx";
import type { TipWords } from "../../shared/ui/Tip.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { Card, ScaledCard } from "../../shared/ui/card/Card.tsx";
import { cardWords } from "../../shared/ui/card/words.ts";
import { pageOfCall } from "../../shared/wiki/pages.ts";
import { CasePicture, leadCases } from "../LeadCard.tsx";
import type { OfferLay, Offered } from "../on-offer.ts";
import { PayCoin, Price, sentence } from "../parts.tsx";

const BACK = "Press to go back and choose.";

/** What the pointer on it says: a card's words, a relic's or an answer's. */
function saidOf(o: Offered): TipWords {
  switch (o.is) {
    case "card":
      return { ...cardWords(o.face), press: BACK };
    case "relic":
      return { title: o.name, line: o.text, page: `r:${o.relic}`, press: BACK };
    case "plain":
      return { title: o.name, line: o.text, page: "t:case", press: BACK };
    case "lead":
      return { title: o.lead.title, line: "", page: "t:lead", press: BACK };
    case "answer": {
      const { label, pays, gets, later } = o.way;
      return { title: label, line: [pays === "" ? "" : `Costs ${pays}.`, gets === "" ? "" : `${sentence(gets)}.`, later ?? ""].filter((s) => s !== "").join(" "), page: pageOfCall(o.from), press: BACK };
    }
  }
}

function Thing(props: { readonly o: Offered; readonly children: ReactNode }) {
  const store = useStore();
  const { o } = props;
  const words = saidOf(o);
  const tip = useTip(words);
  return (
    <button type="button" {...tip} className="on-offer-it" data-offered={o.is} aria-label={words.title} onClick={closes(() => store.openDrawer(null))}>
      {props.children}
      {"asked" in o && o.asked !== undefined && <Price price={o.asked.price} short={o.asked.short} />}
    </button>
  );
}

function Face(props: { readonly o: Offered & { readonly is: "card" }; readonly lay: OfferLay["card"]; readonly act: ActNo; readonly phone: boolean }) {
  const { lay, act } = props;
  const { face } = props.o;
  if (lay.k !== null) return <ScaledCard face={face} act={act} tip={false} tips={false} />;
  return <Card face={face} act={act} w={lay.w} h={lay.h} tip={false} tips={false} trueSize wordless={!lay.words} textFloor={props.phone && lay.words ? PHONE.rules : undefined} />;
}

/** A relic, money, a lead to come or an answer on its slip of paper. */
function Slip(props: { readonly o: Exclude<Offered, { readonly is: "card" }>; readonly words: boolean; readonly act: ActNo }) {
  const { game } = useStore();
  const { o, act } = props;
  if (o.is === "answer")
    return (
      <span className="on-offer-slip" data-answer="true">
        <b>{o.way.label}</b>
        {o.way.pays !== "" && <span data-side="pays">Costs {o.way.pays}</span>}
        {o.way.gets !== "" && <span>{sentence(o.way.gets)}</span>}
      </span>
    );
  const def = o.is === "lead" ? game.content.leads[o.lead.lead] : undefined;
  const picture = def === undefined ? undefined : leadCases(def)[0];
  return (
    <span className="on-offer-slip" data-brief={props.words ? undefined : "true"}>
      <span className="on-offer-mark" data-picture={o.is === "lead" ? "true" : undefined}>
        {o.is === "relic" ? <Art assetKey={`relic/${o.relic}`} act={act} fit="contain" /> : o.is === "plain" ? <Sym name={o.sym} size={40} /> : picture !== undefined && <CasePicture content={game.content} caseId={picture} act={act} />}
      </span>
      <b>{o.is === "lead" ? o.lead.title : o.name}</b>
      {props.words && o.is !== "lead" && o.text !== "" && <span>{o.text}</span>}
      {o.is === "lead" && (
        <span className="on-offer-marks">
          {o.lead.hints.map((h) => <Sym key={h} name={h} size={18} />)}
          {o.lead.pays[0] !== undefined && <PayCoin pay={o.lead.pays[0]} size={18} focusable={false} />}
        </span>
      )}
    </span>
  );
}

/** `style`: where it lies on the sheet it is clipped to. */
export function OnOffer(props: { readonly offered: readonly Offered[]; readonly lay: OfferLay; readonly act: ActNo; readonly phone: boolean; readonly style: CSSProperties }) {
  const { offered, lay, act, phone } = props;
  const rest = offered.filter((o) => o.is !== "card");
  const row = (cols: number, w: string): CSSProperties => ({ gridTemplateColumns: `repeat(${cols}, ${w})`, gap: lay.gap });
  return (
    <div className="on-offer" data-region="on-offer" role="group" aria-label="What you are choosing from" style={{ width: lay.w, gap: lay.gap, ...props.style }}>
      {rest.length < offered.length && (
        <div className="on-offer-cards" data-wordless={lay.card.words ? undefined : "true"} style={{ ...row(lay.cols, `${lay.card.w}px`), ...(lay.card.k === null ? {} : { ["--face-k" as string]: lay.card.k }) }}>
          {offered.map((o, i) => o.is === "card" && (
            <Thing key={i} o={o}>
              {i % lay.cols === 0 && <Clip className="on-offer-clip" />}
              <Face o={o} lay={lay.card} act={act} phone={phone} />
            </Thing>
          ))}
        </div>
      )}
      {rest.length > 0 && (
        <div className="on-offer-rest" style={row(lay.rest.cols, "minmax(0, 1fr)")}>
          {rest.map((o, i) => (
            <Thing key={i} o={o}>
              {i % lay.rest.cols === 0 && <Clip className="on-offer-clip" />}
              <Slip o={o} words={lay.rest.words} act={act} />
            </Thing>
          ))}
        </div>
      )}
    </div>
  );
}
