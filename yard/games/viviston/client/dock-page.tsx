// A dock: everybody who sells lies at a port of the station in a small craft of their own, its bay open and the thing in
// it. What is paid for is hers, and its craft goes (asked for so, 2026-12-23).

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import type { Can } from "../rules/observe.ts";
import type { CardOffer } from "../rules/types.ts";
import { painted } from "./art.ts";
import { Hide, PartFits, PartTile } from "./card.tsx";
import type { Craft } from "./dock.ts";
import { craftFor, deedLetters, slipsOf } from "./dock.ts";
import { nameOf } from "./engine.ts";
import type { Says } from "./face.ts";
import { faceOf, linesOf, saysAt } from "./face.ts";
import type { Written } from "./fit.ts";
import { SLIM, letters } from "./fit.ts";
import { reaching } from "./her-layer.tsx";
import { Box, Figure } from "./marks.tsx";
import { pace } from "./move/pace.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Props } from "./parts.tsx";
import { Choice, Go, Lines, Page, isPhone, overhead } from "./parts.tsx";
import type { Will } from "./point.ts";
import { sound } from "./sound/mouth.ts";
import { PORT, WHY } from "./words.ts";

/** What it costs, on the plate with the seller's name: the very containers it takes, which are the last in her racks. */
const Price = ({ n, have, racks, size }: { readonly n: number; readonly have: number; readonly racks: number; readonly size: number }) => <span className="hf-price" data-poor={n > have}><span>{Array.from({ length: n }, (_, i) => <Box key={i} i={n > have ? i : have - 1 - i} racks={racks} size={size} />)}</span></span>;

/** Something to be had that is no part of the ship, laid out like a part. */
function Deed({ id, picture, figure, name, w, h, says, phone, children }: { readonly id: string; /** Its words, a piece for each line they begin, where they can be long: the letters are then as small as they need. */ readonly says?: readonly string[]; /** On a phone. */ readonly phone: boolean; /** A picture that fills its side of the card, as a part's does. */ readonly picture?: string | null; /** Or somebody, who stands narrow on the card and leaves the room to the words: what they ask for stands beside what they do, however small the page (2026-12-23). */ readonly figure?: ReactNode; readonly name: string; readonly w: number; readonly h: number; readonly children: ReactNode }) {
  const told: Written = { name, way: null, text: says?.[0] ?? "", ...(says !== undefined && says.length > 1 ? { foot: says.slice(1).join(" ") } : {}) };
  const px = says === undefined ? (phone ? Math.max(9.5, Math.min(h * 0.1, w * 0.056)) : 16) : deedLetters(told, w, h, phone) || 9;
  const at = SLIM[phone ? "phone" : "desk"];
  const pic = picture == null ? null : { url: picture, w: w * 0.42, h, ground: true as const };
  return (
    <span className="hf-card hf-wide" data-family="grown" data-slim={phone && figure !== undefined} data-ground={pic !== null} style={{ width: w, height: h, fontSize: px }}>
      <Hide family="grown" id={id} w={w} h={h} {...(pic === null ? {} : { pic })} />
      {figure !== undefined && <span className="hf-deed-pic" style={{ width: `${at.figure * 100}%`, left: 5 }}>{figure}</span>}
      <span className="hf-words" style={figure === undefined ? undefined : { left: `${at.words * 100}%`, right: at.right }}><b>{name}</b><span>{children}</span></span>
    </span>
  );
}

/** A part that is sold. */
const Sold = ({ card, says, w, h }: { readonly card: CardOffer; readonly says: Says | null; readonly w: number; readonly h: number }) => (says === null ? <PartTile card={card} w={h / 1.02} /> : <PartFits card={card} w={w} h={h} says={says} />);

/** When the craft that was paid stops backing out of its port and goes (`hf-undocks` in dock-css.ts), in ms. */
const goes = (): number => 520 * pace();

/** Whose craft still lay at which dock when it was last on the page: whoever was paid while something else was asked is seen to go when the dock is back. */
let seen: { readonly dock: string; readonly crafts: ReadonlySet<string> } = { dock: "", crafts: new Set() };

/** A port and the craft in it. What was done here before the page came has left only the open port. */
function Slip({ k, lay, craft, slim, can, done, name, wants, price, lies, children, ...over }: { readonly k: string; /** Its craft was still here when the dock was last seen. */ readonly lay: boolean; readonly craft: Craft; readonly slim: boolean; readonly can: Can; /** What stands in the open port. */ readonly done: string; readonly name: string; readonly wants: string; readonly price: ReactNode; /** Where in the row: it goes out to its own side. */ readonly lies: number; readonly children: ReactNode } & Partial<Parameters<typeof Choice>[0]>) {
  const gone = !can.open && can.why === "done";
  const [before] = useState(gone && !lay);
  useEffect(() => { if (gone && !before) sound.undocks(goes()); }, [gone, before]);
  const why = can.open || can.why === null || gone ? null : can.why;
  return (
    <Choice {...over} k={k} className="hf-slip" control={k} can={can} quiet>
      <img className="hf-port-hole" src={painted("dock/port") ?? undefined} alt="" /><img className="hf-port-edge" src={painted("dock/port-lit") ?? undefined} alt="" />
      {gone && <span className="hf-paid"><b>{name}</b><small data-why="done">{done}</small></span>}
      {!(gone && before) && (
        <span className="hf-craft" data-gone={gone} data-lies={lies < 0 ? "left" : "right"} aria-hidden={gone}>
          <img className="hf-hull" src={painted(`dock/${craft}${slim ? "-slim" : ""}`) ?? undefined} alt="" />
          <span className="hf-slip-head"><span><b>{name}</b>{why === null ? <small>{wants}</small> : <small data-why={why}>{WHY[why]}</small>}</span>{price}</span>
          <span className="hf-goods">{children}</span>
        </span>
      )}
    </Choice>
  );
}

export function PortPage(props: Props) {
  const { box, model, send } = props;
  const { obs } = model;
  const page = obs !== null && "at" in obs.page && obs.page.at === "port" ? obs.page : null, dock = obs === null ? "" : `${obs.act}:${obs.chart.at}`;
  const [had] = useState(() => (seen.dock === dock ? seen.crafts : new Set<string>()));
  const next = useTip({ title: PORT.home.name, line: PORT.home.next(page?.home.next ?? 1) });
  useEffect(() => { if (page !== null) seen = { dock, crafts: new Set([...page.deals.filter((d) => !d.done).map((d) => d.key), ...(page.home.why === "done" ? [] : ["home"])]) }; });
  if (obs === null || page === null) return null;
  const { phone, gap, rest, w, h, head, bay, cardW, cardH } = slipsOf(box.size.w, box.size.h, isPhone(box));
  const stand = overhead(box, rest, true, (b, top, bottom) => reaching(b, top, bottom, 0.31));
  // Where there is no room for a long one it says less, and on a phone it is small then: the whole of it comes up beside it.
  const says = (card: CardOffer): Says | null => {
    if (!phone) return saysAt(card, cardW, cardH, 16.5);
    const face = faceOf(card), size = letters(face, cardW, cardH, 9);
    return size === 0 ? null : { face, size, brief: false };
  };
  const price = (n: number): ReactNode => n > 0 && <Price n={n} have={obs.containers} racks={obs.racks.all} size={phone ? 11 : head * 0.43} />;
  // What sending a part home costs, until one has gone from here.
  const leaves = page.home.why === "done" ? 0 : page.home.price;
  const all = page.deals.length + 1;
  const side = (i: number): number => { const row = Math.floor(i / 4), n = Math.min(4, all - row * 4); return (i % 4) - (n - 1) / 2; };
  return (
    <Page {...props} at="port" bare rest={rest} stand={stand} foot={<Go k="leave">{PORT.leave}</Go>}>
      <h1 className="hf-corner-head">{PORT.title}</h1>
      <div className="hf-port" style={{ "--slip-w": `${w}px`, "--slip-h": `${h}px`, "--head": `${head}px`, "--bay": `${bay}px`, columnGap: gap[0], rowGap: gap[1] } as CSSProperties}>
        {page.deals.map((d, i) => {
          const { goods } = d;
          const paid: Will = { containers: obs.containers - d.price };
          const over = goods.kind === "part" ? { maybe: { is: "card" as const, card: goods.card }, will: obs.racks.free + d.price <= 0 ? paid : { ...paid, rack: "take" as const }, card: goods.card, send, peek: says(goods.card)?.brief !== false }
            : goods.kind === "person" ? { maybe: { is: "person" as const, id: goods.id }, will: paid, ...(phone ? { who: goods.id } : {}) } : goods.kind === "blood" ? { will: { ...paid, blood: obs.blood + d.gets } } : { will: paid };
          return (
            <Slip key={d.key} k={d.key} lay={had.has(d.key)} craft={craftFor(d.who, goods.kind)} slim={phone} can={d.done ? { open: false, why: "done" } : d} done={PORT.done} name={nameOf(d.who)} wants={PORT.wants(d.price, goods.kind)} price={price(d.price)} lies={side(i)} {...over}>
              {goods.kind === "part" ? <Sold card={goods.card} says={says(goods.card)} w={cardW} h={cardH} />
                : goods.kind === "person" ? <Deed id={goods.id} name={nameOf(goods.id)} w={cardW} h={cardH} phone={phone} says={Object.values(linesOf(goods.id)).filter((x) => x !== null)} figure={<Figure id={goods.id} w={cardW * SLIM[phone ? "phone" : "desk"].figure} h={cardH * 0.92} />}><Lines id={goods.id} /></Deed>
                : goods.kind === "blood" ? <Deed id={d.key} name={PORT.blood(d.gets)} w={cardW} h={cardH} phone={phone} picture={painted("deed/blood")}>{d.gets > 0 ? PORT.bloodIs(obs.blood + d.gets, obs.bloodMax) : PORT.bloodFull(goods.n)}</Deed>
                : <Deed id={d.key} name={PORT.surgery} w={cardW} h={cardH} phone={phone} picture={painted("deed/surgery")}>{PORT.surgeryIs}</Deed>}
            </Slip>
          );
        })}
        <Slip k="home" lay={had.has("home")} craft="needle" slim={phone} can={page.home} done={PORT.home.done} name={PORT.home.title} wants={PORT.home.wants(leaves)} price={price(leaves)} lies={side(all - 1)} tip={next} {...(leaves > 0 ? { will: { containers: obs.containers - leaves } } : {})}>
          <Deed id="home" name={PORT.home.name} w={cardW} h={cardH} phone={phone} picture={painted("deed/home")}>{PORT.home.line}</Deed>
        </Slip>
      </div>
    </Page>
  );
}
