// The road's pages on a phone: the trading boat, a cove, what stands in the dark water, and the last page. Each stands
// over its own picture, out to the window's edges, and what is offered is read before it is taken (sheet.tsx).

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import type { CardView, FenceView } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, ViewProps } from "../../../../packages/shell/src/game.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { AgainButton, ChooseButton, useEndingOffer } from "../../../../packages/shell/src/ui/Again.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { RunDeal } from "../../../../packages/shell/src/ui/Deals.tsx";
import { FoePicture } from "../../../../packages/shell/src/ui/Foe.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { BeatBy, EndLine, LastRuns } from "../../../../packages/shell/src/ui/Past.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { game } from "../../content/index.ts";
import type { Shape } from "../engine.tsx";
import { paceOf } from "../pace.ts";
import type { Dealt, PageProps } from "../pages/offers.tsx";
import { Deal, DealCard, FACE, OnButton, fitCards, keyOf, roomOf } from "../pages/offers.tsx";
import { Deck, pilesOf } from "../pages/deck.tsx";
import type { Bed } from "../road/cove.tsx";
import { bedShown, restSaid } from "../road/cove.tsx";
import { nameOfAnswer, GLYPH, answerKey } from "../road/dark.tsx";
import { stopsOpen } from "../grid.tsx";
import { useArrival } from "../road/arrive.ts";
import { burnedWords, endedWords, lostTo } from "../road/ending.tsx";
import { Deeds } from "../road/deeds.tsx";
import { standsOver } from "../road/figure.ts";
import { FerryIn, footOf } from "../road/ferry.tsx";
import { deedNow, moves, obsOf, stopOf } from "../road/index.tsx";
import { CLOTHS } from "../road/lighter.ts";
import { DealMarks } from "../road/offered.tsx";
import type { Picture } from "../road/place.tsx";
import { Mark, Painted, RelicPicture, pictureOf, upgradeWord, useLightOut } from "../road/place.tsx";
import { SELL, lightSale } from "../road/sale.ts";
import { ROAD, night, roadStyle, warm } from "../road/skin/look.ts";
import { MARKS, markOf } from "../road/skin/marks.ts";
import { Hung, Laid, Rail, Shade, litOf } from "../road/trader.tsx";
import type { AnswerView, ChoiceView, WayView } from "../road/view.ts";
import { Shore, unitOf } from "../shore.tsx";
import { faceOf } from "../table.tsx";
import { Aboard, Stern, aboard } from "./aboard.tsx";
import { PhoneChart } from "./chart.tsx";
import { overWindow, windowIn } from "./edges.ts";
import { ReadCard } from "./face.tsx";
import { Down, Scrolls, useBelow } from "./more.tsx";
import { Relics } from "./strip.tsx";
import { listed } from "./words.tsx";

type Props = ViewProps<Shape> & { readonly bar: ReactNode };

/** What the board is on a phone, as road/index.tsx has it on a desk: the chart, a cove, or what stands in the dark water. */
export function PhoneRoad(props: Props) {
  const { box, model, send, bar } = props;
  const o = obsOf(props);
  if (o === null || o.screen.view !== "board") return bar;
  const { lit, legal } = model;
  const { act, map } = o.run;
  if (lit?.run.map !== undefined && model.shell.settings.speed !== "instant") return <><PhoneChart key={`lit-${lit.run.act}`} box={box} map={lit.run.map} road={lit.road} lantern={lit.lantern} act={lit.run.act} open={{}} moving={moves(props)} onLit={() => send({ kind: "local", msg: { t: "swept" } })} />{bar}</>;
  const deed = deedNow(model);
  if (o.road.choice !== null) return <><PhoneDark key={o.road.choice.stop} box={box} model={model} bar={bar} act={act} choice={o.road.choice} deck={o.run.deck} given={deed?.answer ?? null} />{deed !== null && <Deeds deed={deed} act={act} pace={paceOf(model)} send={send} />}</>;
  const off = (what: string) => keyOf(legal, (a) => a.t === "offDuty" && a.what === what);
  if (off("rest") !== null || off("study") !== null) return <PhoneCove box={box} model={model} bar={bar} act={act} rest={off("rest")} study={off("study")} bed={bedShown(legal, o.run, o.screen.restHeals)} hp={o.run.hp} most={o.run.maxHp} heals={o.screen.restHeals} upgrades={game.content.economy.studyUpgrades} />;
  if (map === undefined) return bar;
  return <><PhoneChart key={act} box={box} map={map} road={o.road} lantern={o.lantern} act={act} open={stopsOpen(legal)} moving={moves(props)} note={model.rest === null ? moves(props) ? null : model.got : `+${model.rest.heal} health`} />{bar}</>;
}

/** The chart held open over a fight or another page, the strip over it as it was. */
export function PhoneChartOver(props: Props) {
  const o = obsOf(props);
  if (o?.run.map === undefined) return null;
  return <><PhoneChart box={props.box} map={o.run.map} road={o.road} lantern={o.lantern} act={o.run.act} open={{}} moving={false} close={() => props.send({ kind: "local", msg: { t: "chart", open: false } })} />{props.bar}</>;
}

function Ground(props: { readonly box: DesignBox; readonly of: Picture; readonly shade?: string; /** What moves in the picture, under the shade. */ readonly over?: ReactNode; readonly children?: ReactNode }) {
  return (
    <div aria-hidden="true" style={{ ...ROAD, ...overWindow(props.box) }}>
      <style>{roadStyle}</style>
      <Painted of={props.of} />
      {props.over}
      {props.shade !== undefined && <div data-shade="" style={{ position: "absolute", inset: 0, background: props.shade }} />}
      {props.children}
    </div>
  );
}

const Gold = ({ n }: { readonly n: number }) => <><Glyph name="gold" size={18} />{n}</>;

/** One card of the deck to burn, over the page that asked; copies of one card in a pile. */
function BurnPage(props: PageProps & { readonly region: string; readonly ground: ReactNode; /** Its picture is dark enough to read on as it is. */ readonly dark?: true; readonly title: ReactNode; readonly cards: readonly CardView[]; readonly deed: ReactNode; readonly keyFor: (uid: number) => ActionKey | null; readonly back: () => void }) {
  const cards = pilesOf(props.cards).map(({ card: c, uids }): Dealt => ({ copies: uids.slice(1).map(props.keyFor), face: faceOf(c), k: props.keyFor(c.uid), deed: props.deed }));
  return (
    <Shore box={props.box} model={props.model} bar={props.bar} region={props.region} ground={props.ground} quiet={props.dark !== true} strip wide head={<h2>{props.title}</h2>} foot={<button type="button" className="quiet" data-control="back" onClick={props.back}>Back</button>}>
      <Deal zone="burn" cards={cards} fit={fitCards(Math.max(1, cards.length), roomOf(props.box, false), unitOf(props.box), true)} />
    </Shore>
  );
}

export function PhoneShop(props: Props) {
  const o = obsOf(props);
  return o?.screen.view === "fence" ? <Market {...props} act={o.run.act} stop={stopOf(o)} stock={o.screen} gold={o.run.gold} deck={o.run.deck} lights={o.lantern.lit} sold={o.road.sold} /> : null;
}

/** The trading boat: her line, and under it her hold. Her words are laid out in her own px, so each is as large on the glass as it says here. */
function Market(props: PageProps & { readonly act: number; readonly stop: string; readonly lights: number; readonly sold: number; readonly stock: FenceView; readonly gold: number; readonly deck: readonly CardView[] }) {
  const { box, model, bar, stock, gold, act, stop } = props;
  const { legal } = model, { scale, along, low } = aboard(box), { card } = CLOTHS.phone;
  const [picked, setPicked] = useState<string | null>(null);
  const [burning, setBurning] = useState(false);
  // How many lights there were as the sale was asked for: sold, the next one is asked for anew.
  const [asked, setAsked] = useState(0);
  /** What the fire asks stands on its button once it has been asked for more than there is. */
  const [told, setTold] = useState(false);
  const light = lightSale(legal, { lit: props.lights }), selling = light !== null && asked === light.lights;
  const hold = useBelow(40);
  const burnKey = (uid: number) => keyOf(legal, (a) => a.t === "removeCard" && a.card === uid);
  const short = gold < stock.removalPrice;
  if (burning && !stock.removalUsed && !short)
    return <BurnPage {...props} region="fence" ground={<Stern box={box} act={act} stop={stop} />} dark title={<span className="ph-deed">Remove a card <Gold n={stock.removalPrice} /></span>} deed={<>Remove it <Gold n={stock.removalPrice} /></>} cards={props.deck.filter((c) => burnKey(c.uid) !== null)} keyFor={burnKey} back={() => setBurning(false)} />;
  const finds = stock.relics.filter((r) => !r.sold);
  const relic = (id: string | null) => keyOf(legal, (a) => a.t === "buyRelic" && a.relic === id);
  const buying = stock.relics.find((r) => r.relic === picked && !r.sold);
  const leave = keyOf(legal, (a) => a.t === "leaveFence");
  const px = (n: number) => n / scale;
  return (
    <Shore
      box={box}
      model={model}
      bar={bar}
      region="fence"
      wide
      strip
      ground={
        <Aboard box={box} act={act} stop={stop} lit={litOf(stock.cards, gold)} seen={hold.ref} past={hold.past}>
          {stock.cards.map((c, i) => (
            <Hung key={i} i={i} form="phone" tag={low} act={act} out={c.price > gold} sold={c.sold} price={<><Glyph name="gold" size={px(17)} />{c.price}</>}>
              <DealCard at={FACE.phone} size={card.w / FACE.phone.w} zone="shop" face={faceOf(c.card, 2000 + i)} k={c.sold ? null : keyOf(legal, (a) => a.t === "buyCard" && a.card === c.card.card)} deed={<>Buy <Gold n={c.price} /></>} />
              <Shade lamp={i} />
            </Hung>
          ))}
          {stock.relics.map((r, i) => (
            <Laid key={r.relic} i={i} out={r.price > gold} sold={r.sold}>
              <button type="button" className="trader-pick" aria-pressed={picked === r.relic} data-picked={picked === r.relic ? "" : undefined} data-opens={relic(r.relic) ?? undefined} data-offer={`relic/${r.relic}`} aria-label={r.name} onClick={() => { setAsked(0); setPicked(picked === r.relic ? null : r.relic); }} style={{ left: -152, top: -132, width: 304, height: 156 + px(108) }}>
                <span className="trader-find" style={{ width: 128 }}><RelicPicture relic={r.relic} size={128} /></span>
                <span className="trader-said" style={{ left: 0, right: 0, top: 156 }}>
                  <b style={{ fontSize: px(18), columnGap: px(9) }}>{r.name}<span><Glyph name="gold" size={px(16)} />{r.price}</span></b>
                  <span className="rule" data-words="rules" style={{ marginTop: px(3), fontSize: px(14), lineHeight: 1.26 }}><RulesText text={r.text} size={px(14)} tips /></span>
                </span>
              </button>
            </Laid>
          ))}
          <Rail form="phone" sold={props.sold} hook={light !== null} />
        </Aboard>
      }
      foot={
        <>
          {finds.length > 0 && (
            <button type="button" className="quiet ph-finds" data-control="see-relics" aria-label={hold.below ? "See the relics" : "Back to the cards"} data-seen={hold.below ? undefined : ""} onClick={() => hold.below ? hold.on("end", along) : hold.on("top", 0)}>
              {finds.map((r) => <RelicPicture key={r.relic} relic={r.relic} size={30} />)}
              <Down />
            </button>
          )}
          {!stock.removalUsed && (
            <button type="button" className="quiet" data-control="burn" disabled={told && short} onClick={() => { setAsked(0); setTold(true); setBurning(!short); }}><span className="ph-deed">Remove a card{told && short && <> <Gold n={stock.removalPrice} /></>}</span></button>
          )}
          {light !== null && !selling && <button type="button" className="quiet" data-control="sell" onClick={() => setAsked(light.lights)}>{SELL.name}</button>}
          {light !== null && selling && <ActionButton actionKey={light.key} control="sell" className="go"><span className="ph-deed">{light.sure} <Glyph name="gold" size={18} />+{light.gold}</span></ActionButton>}
          {buying !== undefined && relic(picked) !== null && <ActionButton actionKey={relic(picked)} className="go" attrs={{ "data-at-once": "" }}><span className="ph-deed">Buy it <Gold n={buying.price} /></span></ActionButton>}
          {leave !== null && <OnButton k={leave} moveOn="leave">Sail on</OnButton>}
        </>
      }
    />
  );
}

function PhoneCove(props: PageProps & { readonly act: number; readonly rest: ActionKey | null; readonly study: ActionKey | null; readonly bed: Bed; readonly hp: number; readonly most: number; readonly heals: number; readonly upgrades: number }) {
  // A night spends the cove at once and is never taken back, so it is picked first; the upgrades have a way back of their own.
  const [picked, setPicked] = useState<string | null>(null);
  const stay = (control: string, key: ActionKey | null, name: string, does: string, deed: string) => (
    <div>
      {picked === control && key !== null && <ActionButton actionKey={key} control={control} moveOn={control} className="go" attrs={{ "data-at-once": "" }}>{deed}</ActionButton>}
      <button type="button" className="ph-answer" data-control={`pick-${control}`} data-opens={key ?? undefined} aria-pressed={picked === control} data-picked={picked === control ? "" : undefined} disabled={key === null} onClick={() => setPicked(picked === control ? null : control)}>
        <b className="display">{name}</b>
        <span>{does}</span>
      </button>
    </div>
  );
  return (
    <Shore box={props.box} model={props.model} bar={props.bar} region="cove" wide head="A quiet cove" ground={<Ground box={props.box} of={pictureOf("cove", props.act)} shade={`linear-gradient(0deg, ${night(0.85)}, transparent 42%)`} />}
      foot={
        <div className="ph-three">
          {stay("bed", props.bed.key, "A warm bed", props.bed.does, "Sleep here")}
          {stay("rest", props.rest, "Rest", restSaid(props), "Rest here")}
          <div>
            <ActionButton actionKey={props.study} control="study" moveOn="study" className="ph-answer">
              <b className="display">Practise</b>
              <span>{upgradeWord(props.upgrades, "Upgrade")}</span>
            </ActionButton>
          </div>
        </div>
      }
    />
  );
}

/** What stands in the dark: its answers down the right, and at the left what the one picked would give, over the button that takes it. */
function PhoneDark(props: PageProps & { readonly act: number; readonly choice: ChoiceView; readonly deck: readonly CardView[]; readonly given: string | null }) {
  const { box, choice, given } = props;
  const [picked, setPicked] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  useLightOut(choice.id, props.act);
  const answer = choice.answers.find((a) => a.id === picked) ?? null;
  const of = pictureOf(choice.id, props.act);
  if (answer !== null && asking && given === null)
    return <BurnPage {...props} region="dark" ground={<Ground box={box} of={of} />} title={`${answer.says}: which card?`} deed="Remove it" cards={props.deck.filter((c) => answer.burns!.some((uid) => uid === c.uid))} keyFor={(uid) => keyOf(props.model.legal, (a) => a.t === "mech" && a.payload === `${answer.id}:${uid}`)} back={() => setAsking(false)} />;
  const card = answer?.lines.find((l) => l.card !== undefined)?.card;
  const high = Math.min(250, box.size.h - 150);
  return (
    <Shore box={box} model={props.model} bar={props.bar} region="dark" wide ground={<Ground box={box} of={of} shade={`linear-gradient(90deg, transparent 34%, ${night(0.55)} 54%, ${night(0.78)})`} />}>
      <div className="ph-dark" data-given={given ?? undefined}>
        <div className="ph-dark-gives">
          {card !== undefined && <ReadCard face={faceOf(card, 0)} w={Math.round(high * 0.7)} h={high} zone="shown" />}
          {answer === null && <ActionButton actionKey={answerKey("on")} className="quiet" control="answer-on" moveOn="on">Sail on</ActionButton>}
          {answer !== null && answer.not === null &&
            (answer.burns !== null ? (
              <button type="button" className="go" data-control={`ask-${answer.id}`} onClick={() => setAsking(true)}>Choose the card</button>
            ) : (
              <ActionButton actionKey={answerKey(answer.id)} className="go" control={`answer-${answer.id}`} moveOn="answer" attrs={{ "data-at-once": "" }}>{nameOfAnswer(answer)}</ActionButton>
            ))}
        </div>
        <Scrolls className="ph-dark-asks" region="answers">
          <h2>{choice.name}</h2>
          <p>{choice.line}</p>
          {choice.answers.map((a) => <AnswerRow key={a.id} answer={a} given={a.id === given} picked={a.id === picked} pick={() => setPicked(a.id === picked ? null : a.id)} />)}
        </Scrolls>
      </div>
    </Shore>
  );
}

function AnswerRow({ answer, given, picked, pick }: { readonly answer: AnswerView; readonly given: boolean; readonly picked: boolean; readonly pick: () => void }) {
  const relic = answer.lines.find((l) => l.relic !== undefined)?.relic;
  return (
    <button type="button" className="ph-answer" data-opens={answer.burns === null ? answerKey(answer.id) : `ask-${answer.id}`} aria-pressed={picked} data-picked={picked ? "" : undefined} data-given={given ? "" : undefined} disabled={answer.not !== null} onClick={pick}>
      <b className="display">{nameOfAnswer(answer)}</b>
      {answer.lines.map((l) => {
        const more = l.icon === "soot" ? "A card you can neither play nor remove." : l.relic?.text;
        return (
          <span key={l.text} className="ph-line" data-cost={l.cost ? "" : undefined}>
            <Glyph name={GLYPH[l.icon]} size={16} />
            <span>{l.relic !== undefined && answer.lines.length === 1 ? null : l.text}{more !== undefined && <small>{more}</small>}</span>
          </span>
        );
      })}
      {answer.not !== null && <em>{answer.not}.</em>}
      {relic !== undefined && <i><RelicPicture relic={relic.relic} size={52} /></i>}
    </button>
  );
}

/** How far down the window what a last page scrolls begins, less the room between the ferry and the words. */
const PAGE_TOP = 17;

export function PhoneEnding(props: ViewProps<Shape>) {
  const { send, box } = props;
  const beaten = useStore().ended()?.by?.foe ?? null;
  const o = obsOf(props);
  const offer = useEndingOffer(o?.screen.view === "over" && o.screen.result === "won", o?.run.difficulty ?? "regular");
  const comes = useArrival('[data-region="way"] > i', ".deck-pile");
  if (o?.screen.view !== "over") return null;
  const { run, road } = o, won = o.screen.result === "won", foe = won ? null : beaten ?? road.lostTo?.foes[0] ?? null, stands = standsOver(foe), { w, h } = windowIn(box);
  // The name stands in the sky left of whoever bears it.
  const beside: CSSProperties | undefined = stands ? { position: "absolute", right: "19%", top: 2, margin: 0 } : undefined;
  return (
    <Shore
      box={box}
      model={props.model}
      region="ending"
      wide
      ground={<Ground box={box} of={pictureOf(won ? "won" : lostTo(foe), run.act)} over={won && <FerryIn wide={w} high={h} />} shade={`linear-gradient(180deg, transparent 20%, ${night(0.72)} 52%, ${night(0.92)})`} />}
      foot={
        <>
          <button type="button" className="quiet" data-control="to-title" data-move-on="title" onClick={() => send({ kind: "title" })}>Title</button>
          <ChooseButton<Shape> send={send} deals={!offer} className="quiet" />
          {offer && <DealMarks send={send} phone />}
          <AgainButton<Shape> label="Again" difficulty={run.difficulty} send={send} noDeal={offer} className="go" />
        </>
      }
    >
      <div ref={comes} className="ph-last" data-won={won ? "" : undefined} data-scrolls="" style={won ? { paddingTop: footOf(w, h) - PAGE_TOP } : undefined}>
        <header style={{ position: "relative", ...(stands ? { minHeight: h / 2 - 26 } : {}) }}>
          <div>
            <h1>{won ? "She sees your light." : "Your light went out."}</h1>
            <p>{endedWords(won, run, road)} {burnedWords(road)}</p>
            <RunDeal />
            <EndLine />
          </div>
          <div data-late="">
            {beaten !== null ? <BeatBy size={stands ? 0 : 84} style={beside} /> : !won && road.lostTo !== null && (
              <span className="ph-lost-to display" style={beside}>
                {!stands && <span>{road.lostTo.foes.map((foe) => <FoePicture key={foe} foe={foe} px={72} />)}</span>}
                {road.lostTo.names.join(", ")}
              </span>
            )}
          </div>
        </header>
        <Way way={road.way} won={won} wide={box.size.w - 48} />
        <div className="ph-last-row">
          <Relics o={o} most={12} size={36} />
          <LastRuns />
        </div>
        <Deck model={props.model} box={box} />
      </div>
    </Shore>
  );
}

/** Every stop of the run in one line; one press lists them, act by act. */
function Way({ way, won, wide }: { readonly way: readonly WayView[]; readonly won: boolean; readonly wide: number }) {
  const stops = way.flatMap((w) => w.stops.map((s) => ({ ...s, lit: w.lit || won })));
  const step = Math.min(34, (wide - 40) / Math.max(1, stops.length - 1));
  const at = (i: number) => ({ x: 20 + i * step, y: 25 + Math.sin(i * 1.15) * 7 });
  const d = stops.map((_, i) => { const p = at(i), q = at(i - 1); return i === 0 ? `M${p.x} ${p.y}` : `C${q.x + step * 0.5} ${q.y} ${p.x - step * 0.5} ${p.y} ${p.x} ${p.y}`; }).join("");
  const word = (kind: string) => (kind === LAST_STOP ? "the beacon" : (game.content.map!.kinds[kind]?.word ?? kind).toLowerCase());
  const tip = useTip(listed("Your way", "", way.map((w) => ({ name: `${game.content.acts[w.act - 1]!.name}.`, line: w.stops.map((s) => word(s.kind)).join(", ").replace(/^./, (c) => c.toUpperCase()) + "." }))));
  return (
    <div {...tip} role="img" aria-label="Your way" data-region="way" className="ph-way">
      <svg width={wide} height={50} fill="none"><path d={d} stroke={warm(0.2)} strokeWidth={6} strokeLinecap="round" /><path d={d} stroke="var(--warm)" strokeWidth={1.8} /></svg>
      {stops.map((s, i) => {
        const beacon = s.kind === LAST_STOP, end = i === stops.length - 1 && !won, side = beacon ? 32 : 22;
        const p = at(i);
        return <i key={i} data-end={end ? "" : undefined} data-bright={beacon && s.lit ? "" : undefined} style={{ left: p.x - side / 2, top: p.y - side / 2 - (beacon ? 6 : 0), width: side, height: side }}><Mark svg={beacon ? MARKS[s.lit ? "lit" : "last"]! : markOf(s.kind)} size={beacon ? 30 : 16} /></i>;
      })}
    </div>
  );
}
