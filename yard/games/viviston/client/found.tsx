// Two places she comes to. A wreck field: what can be taken lies in it, and what is taken comes up into her hands. And the
// drift, where she lies in the dark and grows. Nothing here is on a card (asked for so, 2026-12-23).

import type { CSSProperties, ReactNode } from "react";
import type { SALVAGE } from "../content/salvage.ts";
import type { CardOffer } from "../rules/types.ts";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { painted } from "./art.ts";
import { Does, Grip, Kin, Organ } from "./card.tsx";
import { nameOf } from "./engine.ts";
import { faceOf } from "./face.ts";
import type { Stand } from "./her-layer.tsx";
import { Hand, Hands } from "./marks.tsx";
import { joins, placeOf } from "./pages.tsx";
import type { Props } from "./parts.tsx";
import { Choice, Exchange, Go, Head, Page, barOf, daysWill, isPhone } from "./parts.tsx";
import { dealt } from "./shapes.ts";
import { Asks, shortOf } from "./short.tsx";
import { Signed } from "./signed.tsx";
import { GRAVES, QUIET } from "./words.ts";

/** She is large here: the page is where she is, and not what stands under her. */
const large = (box: DesignBox): Stand => { const { w, h } = box.size, phone = isPhone(box); return { x: w * 0.5, y: h * (phone ? 0.31 : 0.325), w: w * (phone ? 0.42 : 0.55), band: [barOf(box), h] }; };
/** Where the things under her begin, how high each is and how wide its place. */
const under = (box: DesignBox, n: number) => { const { w, h } = box.size, phone = isPhone(box); return { top: h * (phone ? 0.475 : 0.457), high: h * (phone ? 0.2 : 0.235), wide: Math.min(phone ? 200 : 370, (w - (phone ? 20 : 90)) / n) }; };

/** Something that lies there, never quite still, and what is said of it under it. */
function Lies({ id, high, wide, picture, grip, children }: { readonly id: string; readonly high: number; readonly wide: number; readonly picture: ReactNode; readonly grip?: ReactNode; readonly children: ReactNode }) {
  const r = dealt(id), s = (n: number): string => `${n.toFixed(2)}s`, long = 7 + 5 * r();
  return (
    <span className="hf-lies" style={{ width: wide, "--high": `${high}px`, "--low": `${(high * (0.05 - 0.17 * r())).toFixed(1)}px`, "--roll": `${(r() < 0.5 ? -1 : 1) * (1.6 + 1.4 * r())}deg`, "--long": s(long), "--late": s(-long * 2 * r()) } as CSSProperties}>
      <span className="hf-lying">{picture}{grip}</span>
      <span className="hf-told">{children}</span>
    </span>
  );
}

/** What a wreck field has that is no part: its pictures (`art/wreck-things.js`), or containers as they are. */
const THINGS: Readonly<Record<keyof typeof SALVAGE, readonly string[]>> = { crate: ["box/1"], stack: ["box/2", "box/5", "box/3", "box/4"], larder: ["deed/larder"], keel: ["deed/keel"], logbook: ["deed/logbook"], surgery: ["deed/room"], tank: ["deed/tank"], beacon: ["deed/beacon"] };
const Thing = ({ id }: { readonly id: string }) => { const of = THINGS[id as keyof typeof SALVAGE]; return <span className="hf-find" data-n={of.length} data-of={id}>{of.map((it) => <img key={it} src={painted(it) ?? undefined} alt="" draggable={false} />)}</span>; };
const Part = ({ card, small, children }: { readonly card: CardOffer; readonly small: boolean; readonly children: ReactNode }) => { const face = faceOf(card); return <>{children}<b><Signed>{face.name}</Signed></b>{face.way !== null && <i>{face.way}</i>}{!small && <><Kin face={face} /><span className="hf-gives"><Does face={face} /></span></>}</>; };

export function GraveyardPage(props: Props) {
  const page = placeOf(props, "graveyard");
  const { box, model, send } = props;
  const { obs } = model;
  if (page === null || obs === null) return null;
  const phone = isPhone(box), { top, high, wide } = under(box, page.things.length);
  const any = page.things.some((t) => t.lifted);
  return (
    <Page {...props} at="graveyard" stand={large(box)} foot={<Go k="done" quiet={!any}>{any ? GRAVES.done : GRAVES.nothing}</Go>}>
      <Head under={<><span className="hf-lifting">{Array.from({ length: page.hands }, (_, i) => <Hand key={i} size={phone ? 18 : 30} open={i >= page.held} />)}<b>{GRAVES.held(page.held, page.hands)}</b>{page.overboard > 0 && <em>{GRAVES.overboard(page.overboard)}</em>}{page.behind > 0 && <em>{GRAVES.behind(page.behind)}</em>}</span>{obs.racks.free > 0 && page.overboard === 0 && page.things.some((t) => t.card !== null) && <Exchange obs={obs} room={{ open: true, why: null, overboard: false }} />}</>}>{GRAVES.title}</Head>
      <div className="hf-field" style={{ top: top - barOf(box) }}>
        {page.things.map((t, i) => (
          <span key={i} className="hf-thing" data-lifted={t.lifted}>
            <Choice k={t.key} className="hf-lift" control={`thing-${i}`} can={t.lifted ? { open: true, why: null } : t} {...(t.card === null ? { lit: undefined } : { maybe: { is: "card" as const, card: t.card }, will: joins(obs.racks.free <= 0), card: t.card, send, peek: phone })}>
              <Lies id={`${t.key}${i}`} high={high} wide={wide} picture={t.card === null ? <Thing id={t.salvage} /> : <Organ card={t.card} />} grip={t.card === null ? null : <Grip face={faceOf(t.card)} size={phone ? 21 : 44} />}>
                {t.card === null
                  ? <><Hands n={t.hands} size={phone ? 14 : 22} /><b>{nameOf(t.salvage)}</b><span className="hf-gives">{t.words}</span></>
                  : <Part card={t.card} small={phone}><Hands n={t.hands} size={phone ? 14 : 22} /></Part>}
              </Lies>
            </Choice>
          </span>
        ))}
      </div>
    </Page>
  );
}

export function QuietPage(props: Props) {
  const page = placeOf(props, "quiet");
  const { box } = props, { obs } = props.model;
  if (page === null || obs === null) return null;
  const will = daysWill(obs, page.days, page.after), { top, high, wide } = under(box, 3);
  const price = <span className="hf-takes">{QUIET.costs(page.days)}<Asks short={shortOf(obs, [{ v: "days", n: page.days }])} racks={obs.racks.all} size={isPhone(props.box) ? 13 : 20} /></span>, glimpse = (of: string): ReactNode => <span className="hf-glimpse"><img src={painted(of) ?? undefined} alt="" draggable={false} /></span>, lies = { high, wide };
  return (
    <Page {...props} at="quiet" stand={large(box)} foot={<Go k="leave" quiet>{QUIET.leave}</Go>}>
      <Head under={page.grow.open ? <Exchange obs={obs} room={page.grow} /> : null}>{QUIET.title}</Head>
      <div className="hf-field" data-dark="true" style={{ top: top - barOf(box) }}>
        <Choice k="heal" className="hf-lift" control="heal" can={page.heal} will={{ ...will, blood: page.heal.to }}><Lies id="heal" {...lies} picture={glimpse("deed/rest")}><b>{QUIET.heal.title}</b><span className="hf-gives hf-good">{QUIET.heal.gives(page.heal.n)}</span>{price}</Lies></Choice>
        <Choice k="further" className="hf-lift" control="further" can={page.further} will={will}><Lies id="further" {...lies} picture={glimpse("part/palm-own")}><b>{QUIET.further.title}</b><span className="hf-gives">{QUIET.further.line}</span>{price}</Lies></Choice>
        <Choice k="grow" className="hf-lift" control="grow" can={page.grow} will={will}><Lies id="grow" {...lies} picture={glimpse("part/palm")}><b>{QUIET.grow.title}</b><span className="hf-gives">{QUIET.grow.line(page.grow.n)}</span>{price}</Lies></Choice>
      </div>
    </Page>
  );
}
