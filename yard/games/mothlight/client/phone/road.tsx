// The road's pages on a phone: the trading boat, a cove, what stands in the dark water, and the last page. Each stands
// over its own picture, out to the window's edges, and what is offered is read before it is taken (sheet.tsx).

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import type { CardView, FenceView } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, ViewProps } from "../../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import { AgainButton, OtherButton, useEndingOffer } from "../../../../packages/shell/src/ui/Again.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { RunDeal } from "../../../../packages/shell/src/ui/Deals.tsx";
import { FoePicture } from "../../../../packages/shell/src/ui/Foe.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { BeatBy, EndLine, LastRuns } from "../../../../packages/shell/src/ui/Past.tsx";
import { TAP_WHOLE, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { WorksWith } from "../../../../packages/shell/src/ui/WorksWith.tsx";
import { UndoButton, undoStands } from "../../../../packages/shell/src/ui/UndoButton.tsx";
import { RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { shortOf, whyNot } from "../../../../packages/shell/src/ui/refused.ts";
import { game } from "../../content/index.ts";
import type { MothObs, Shape } from "../engine.tsx";
import { paceOf } from "../pace.ts";
import type { Dealt, PageProps } from "../pages/offers.tsx";
import { Deal, DealCard, OnButton, fitCards, keyOf, roomOf } from "../pages/offers.tsx";
import { FACE } from "../pages/face.ts";
import { pilesOf } from "../pages/deck.tsx";
import { Company } from "../road/company.tsx";
import type { Bed } from "../road/cove.tsx";
import { BED, bedShown, sleptAt, useCove } from "../road/cove.tsx";
import { restSaid } from "../../mechanics/tells.ts";
import { Line, answerKey, nameOfAnswer, useDark } from "../road/dark.tsx";
import { Money, Sums } from "../token.tsx";
import type { Friend } from "../../content/road.ts";
import type { Sale, Sum } from "../../mechanics/road.ts";
import { stopsOpen } from "../grid.tsx";
import { useArrival } from "../road/arrive.ts";
import { DeckPack, Keep, Why, endedWords, lostTo } from "../road/ending.tsx";
import { Deeds } from "../road/deeds.tsx";
import { standsOver } from "../road/figure.ts";
import { FerryIn, footOf } from "../road/ferry.tsx";
import { useHome, useSea } from "../sea.tsx";
import { lostBy, lostStood } from "../water.ts";
import { deedNow, moves, obsOf, stopOf } from "../road/index.tsx";
import { CLOTHS } from "../road/lighter.ts";
import { DealMarks } from "../road/offered.tsx";
import type { Picture } from "../road/place.tsx";
import { Painted, RelicPicture, pictureOf, upgradeWord } from "../road/place.tsx";
import { SELL, lightSale } from "../road/sale.ts";
import { ROAD, night, roadStyle, warm } from "../road/skin/look.ts";
import { wayStyle } from "../road/skin/way-line.ts";
import { Hung, Laid, Rail, Shade, goodsOf, useTrader } from "../road/trader.tsx";
import { Plank } from "../plank.tsx";
import type { AnswerView, ChoiceView } from "../road/view.ts";
import { WayLine } from "../road/way-line.tsx";
import { Shore, unitOf } from "../shore.tsx";
import { faceOf } from "../table.tsx";
import { Aboard, Stern, aboard } from "./aboard.tsx";
import { PhoneChart } from "./chart.tsx";
import { overWindow, windowIn } from "./edges.ts";
import { ReadCard } from "./face.tsx";
import { Down, Scrolls, useBelow } from "./more.tsx";
import { listed } from "./words.tsx";
import { grows } from "../skin/grows.ts";
import { asText } from "../../../../packages/shell/src/theme/text.ts";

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
  if (off("rest") !== null || off("study") !== null) return <PhoneCove box={box} model={model} bar={bar} act={act} rest={off("rest")} study={off("study")} bed={bedShown(legal, o.run, o.screen.restHeals, sleptAt(o))} hp={o.run.hp} most={o.run.maxHp} heals={o.screen.restHeals} upgrades={game.content.economy.studyUpgrades} company={o.road.company} />;
  if (map === undefined) return bar;
  return <><PhoneChart key={act} box={box} map={map} road={o.road} lantern={o.lantern} act={act} open={stopsOpen(legal)} moving={moves(props)} note={model.rest === null ? moves(props) && map.at !== null ? null : model.got : `+${model.rest.heal} health`} />{bar}</>;
}

/** The chart as the drawer named `map` has it, over a fight or another page. */
export function PhoneChartOver(props: Props) {
  const o = obsOf(props);
  if (o?.run.map === undefined) return null;
  return <><PhoneChart box={props.box} map={o.run.map} road={o.road} lantern={o.lantern} act={o.run.act} open={{}} moving={false} close={() => props.send({ kind: "drawer", open: "map" })} />{props.bar}</>;
}

function Ground(props: { readonly box: DesignBox; readonly of?: Picture; readonly goes?: (() => void) | null | undefined; readonly shade?: string; /** What moves in the picture, under the shade. */ readonly over?: ReactNode; readonly children?: ReactNode }) {
  return (
    <div aria-hidden="true" style={{ ...ROAD, ...overWindow(props.box) }}>
      <style>{grows(roadStyle)}</style>
      {props.of !== undefined && <Painted of={props.of} goes={props.goes ?? null} over={props.over} />}
      {props.shade !== undefined && <div data-shade="" style={{ position: "absolute", inset: 0, background: props.shade }} />}
      {props.children}
    </div>
  );
}

/** One card of the deck to burn, over the page that asked; copies of one card in a pile. */
function BurnPage(props: PageProps & { readonly region: string; /** It lies on the sea itself. */ readonly open?: boolean; readonly ground: ReactNode; /** Its picture is dark enough to read on as it is. */ readonly dark?: true; readonly title: ReactNode; readonly cards: readonly CardView[]; readonly deed: ReactNode; readonly keyFor: (uid: number) => ActionKey | null; readonly back: () => void }) {
  const cards = pilesOf(props.cards).map(({ card: c, uids }): Dealt => ({ copies: uids.slice(1).map(props.keyFor), face: faceOf(c), k: props.keyFor(c.uid), deed: props.deed }));
  return (
    <Shore box={props.box} model={props.model} bar={props.bar} region={props.region} open={props.open === true} ground={props.ground} quiet={props.dark !== true} strip wide head={props.title === undefined ? undefined : <h2>{props.title}</h2>} foot={<button type="button" className="quiet" data-control="back" onClick={props.back}>Back</button>}>
      <Deal zone="burn" cards={cards} fit={fitCards(Math.max(1, cards.length), roomOf(props.box, false), unitOf(props.box), true)} />
    </Shore>
  );
}

export function PhoneShop(props: Props) {
  const o = obsOf(props);
  return o?.screen.view === "fence" ? <Market {...props} act={o.run.act} stop={stopOf(o)} stock={o.screen} gold={o.run.gold} deck={o.run.deck} lights={o.lantern.lit} sale={o.road.sale} sold={o.road.sold} /> : null;
}

/** How long a card flies into the fire and flares up there (taken.ts), at the plain speed. */
const BURNS_MS = 950;
/** The trading boat: her line, and under it her hold. Her words are laid out in her own px, so each is as large on the glass as it says here. */
function Market(props: PageProps & { readonly act: number; readonly stop: string; readonly lights: number; readonly sale: Sale | null; readonly sold: number; readonly stock: FenceView; readonly gold: number; readonly deck: readonly CardView[] }) {
  const { box, model, bar, stock, gold, act, stop } = props;
  const { legal } = model, { scale, along, low } = aboard(box), { card } = CLOTHS.phone;
  const [picked, setPicked] = useState<string | null>(null);
  const [burning, setBurning] = useState(false);
  // How many lights there were as the sale was asked for: sold, the next one is asked for anew.
  const [asked, setAsked] = useState(0);
  const light = lightSale(legal, props.sale, props.lights), selling = light !== null && asked === light.lights;
  const hold = useBelow(40), hers = useTrader(act), goods = goodsOf(stock, gold, props.sold, light !== null);
  const burnKey = (uid: number) => keyOf(legal, (a) => a.t === "removeCard" && a.card === uid);
  const short = gold < stock.removalPrice, pace = paceOf(model);
  // Her stern stays until the card is seen to burn there; Back does not wait for it.
  useEffect(() => {
    if (!burning || !stock.removalUsed) return;
    const burned = setTimeout(() => setBurning(false), BURNS_MS * pace);
    return () => clearTimeout(burned);
  }, [burning, stock.removalUsed]);
  if (burning && (stock.removalUsed ? pace > 0 : !short))
    return <BurnPage {...props} region="fence" open={hers.open} ground={<Stern box={box} act={act} stop={stop} aboard={hers} goods={goods} />} dark title={stock.removalUsed ? undefined : <span className="ph-deed">Remove a card <Money n={stock.removalPrice} size={17} /></span>} deed={<>Remove it</>} cards={props.deck.filter((c) => burnKey(c.uid) !== null)} keyFor={burnKey} back={() => setBurning(false)} />;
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
      open={hers.open}
      wide
      strip
      ground={
        <Aboard box={box} act={act} stop={stop} aboard={hers} goods={goods} seen={hold.ref} past={hold.past}>
          {stock.cards.map((c, i) => (
            <Hung key={i} i={i} form="phone" tag={low} act={act} out={c.price > gold} sold={c.sold} price=<Money n={c.price} size={17} />>
              <DealCard at={FACE.phone} size={card.w / FACE.phone.w} zone="shop" face={faceOf(c.card, 2000 + i)} k={c.sold ? null : keyOf(legal, (a) => a.t === "buyCard" && a.card === c.card.card)} deed={<>Buy <Money n={c.price} size={17} /></>} />
              <Shade lamp={i} />
            </Hung>
          ))}
          {stock.relics.map((r, i) => (
            <Laid key={r.relic} i={i} out={r.price > gold} sold={r.sold}>
              <button type="button" className="trader-pick" aria-pressed={picked === r.relic} data-picked={picked === r.relic ? "" : undefined} data-opens={relic(r.relic) ?? undefined} data-offer={`relic/${r.relic}`} aria-label={r.name} {...whyNot(r.sold ? null : shortOf(r.price, gold))} onClick={() => { if (relic(r.relic) === null) return; setAsked(0); setPicked(picked === r.relic ? null : r.relic); }} style={{ left: -152, top: -132, width: 304, height: 156 + px(108) }}>
                <span className="trader-find" style={{ width: 128 }}><RelicPicture relic={r.relic} size={128} /><WorksWith thing={r} style={{ top: 0, right: 0 }} /></span>
                <span className="trader-said" style={{ left: 0, right: 0, top: 156 }}>
                  <b style={{ fontSize: asText(px(18)), columnGap: px(9) }}>{r.name}<span><Money n={r.price} size={17} /></span></b>
                  <span className="rule" data-words="rules" style={{ marginTop: px(3), fontSize: asText(px(14)), lineHeight: 1.26 }}><RulesText text={r.text} size={px(14)} tips /></span>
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
            <button type="button" className="quiet" {...whyNot(shortOf(stock.removalPrice, gold))} data-control="burn" disabled={short} onClick={() => { setAsked(0); setBurning(true); }}><span className="ph-deed">Remove a card <Money n={stock.removalPrice} size={17} /></span></button>
          )}
          {light !== null && !selling && <button type="button" className="quiet" data-control="sell" onClick={() => setAsked(light.lights)}>{SELL.name}</button>}
          {light !== null && selling && <ActionButton actionKey={light.key} control="sell" className="go"><span className="ph-deed">{light.sure} <i data-pays={light.gold} style={{ fontStyle: "normal" }}><Money n={light.gold} more size={17} /></i></span></ActionButton>}
          {buying !== undefined && relic(picked) !== null && <ActionButton actionKey={relic(picked)} className="go" attrs={{ "data-at-once": "" }}><span className="ph-deed">Buy it <Money n={buying.price} size={17} /></span></ActionButton>}
          {leave !== null && <OnButton k={leave} moveOn="leave">Sail on</OnButton>}
        </>
      }
    />
  );
}

function PhoneCove(props: PageProps & { readonly act: number; readonly rest: ActionKey | null; readonly study: ActionKey | null; readonly bed: Bed; readonly hp: number; readonly most: number; readonly heals: number; readonly upgrades: number; readonly company: readonly Friend[] }) {
  // A night spends the cove at once and is never taken back, so it is picked first; the upgrades have a way back of their own.
  const [picked, setPicked] = useState<string | null>(null), ground = useCove(props.act);
  // The bed is for sale: a smaller board with a price (road/cove.tsx), whose place stays empty once it was slept in.
  const stay = (n: number, control: string, key: ActionKey | null, name: string, does: string, sums: readonly Sum[], deed: string) => (
    <div data-for-sale={control === "bed" ? "" : undefined}>
      {picked === control && key !== null && <ActionButton actionKey={key} control={control} moveOn={control} className="go" attrs={{ "data-at-once": "" }}>{deed}</ActionButton>}
      <button type="button" className="ph-answer planked" data-control={`pick-${control}`} data-opens={key ?? undefined} aria-pressed={picked === control} data-picked={picked === control ? "" : undefined} disabled={key === null} {...whyNot(key === null ? does : null)} aria-label={`${name}. ${does}`} onClick={() => setPicked(picked === control ? null : control)}>
        <Plank n={n} off={key === null} loose k={0.55} from={[0.5, 0]} />
        <b className="display">{name}</b>
        {/* Chosen, it says what a mouse reads by resting there: that the bed takes nothing from the rest (a new player, 2026-12-27). */}
        {picked === control ? <small>{does}</small> : <span className="tokens"><Sums of={sums} size={19} /></span>}
      </button>
    </div>
  );
  return (
    <Shore box={props.box} model={props.model} bar={props.bar} region="cove" wide open={ground.open}
      ground={<>{ground.picture !== undefined && <Ground box={props.box} of={ground.picture} goes={ground.goes} {...(ground.open ? {} : { shade: ground.shade })} />}{ground.open && <Company box={props.box} act={props.act} who={props.company} />}</>}
      foot={
        <div className="ph-three">
          {props.bed.slept ? <div /> : stay(3, "bed", props.bed.key, BED, `${props.bed.does}.`, [["gold", `${props.bed.gold}`], ["health", `+${props.bed.heals}`]], "Sleep here")}
          {stay(4, "rest", props.rest, "Rest", restSaid(props), [["health", `+${props.heals}`]], "Rest here")}
          <div>
            <ActionButton actionKey={props.study} control="study" moveOn="study" className="ph-answer planked">
              <Plank n={5} off={props.study === null} loose k={0.55} from={[0.5, 0]} />
              <b className="display">Practise</b>
              <span className="tokens"><Sums of={[["better", `${props.upgrades}`]]} size={19} /></span>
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
  const { open, picture, goes, shade } = useDark(choice.id, props.act, [34, 54, 0.55, 0.78]), of = picture === undefined ? {} : { of: picture };
  const answer = choice.answers.find((a) => a.id === picked) ?? null;
  if (answer !== null && asking && given === null)
    return <BurnPage {...props} region="dark" open={open} ground={<Ground box={box} {...of} />} title={`${answer.says}: which card?`} deed="Remove it" cards={props.deck.filter((c) => answer.burns!.some((uid) => uid === c.uid))} keyFor={(uid) => keyOf(props.model.legal, (a) => a.t === "mech" && a.payload === `${answer.id}:${uid}`)} back={() => setAsking(false)} />;
  const card = answer?.lines.find((l) => l.card !== undefined)?.card;
  const high = Math.min(250, box.size.h - 150);
  return (
    <Shore box={box} model={props.model} bar={props.bar} region="dark" wide open={open} ground={<Ground box={box} {...of} goes={goes} shade={shade} />}>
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
          <h2 data-thing={`v:${choice.id}`}>{choice.name}</h2>
          <p>{choice.line}</p>
          {choice.answers.map((a, n) => <AnswerRow key={a.id} n={n} answer={a} given={a.id === given} picked={a.id === picked} pick={() => setPicked(a.id === picked ? null : a.id)} />)}
        </Scrolls>
      </div>
    </Shore>
  );
}

function AnswerRow({ n, answer, given, picked, pick }: { readonly n: number; readonly answer: AnswerView; readonly given: boolean; readonly picked: boolean; readonly pick: () => void }) {
  const relic = answer.lines.find((l) => l.relic !== undefined)?.relic, only = answer.lines.length === 1 ? relic : undefined;
  return (
    <button type="button" className="ph-answer planked" {...{ [TAP_WHOLE]: "" }} data-opens={answer.burns === null ? answerKey(answer.id) : `ask-${answer.id}`} aria-pressed={picked} data-picked={picked ? "" : undefined} data-given={given ? "" : undefined} disabled={answer.not !== null} {...whyNot(answer.not)} onClick={pick}>
      <Plank n={n} off={answer.not !== null} loose k={0.55} />
      <b className="display">{nameOfAnswer(answer)}</b>
      {/* Picked, it says in words what it does, and a tap on a sign picks it too. Regression (a new player, 2026-12-27): the tap opened a note over the other answers. */}
      {only !== undefined ? <small>{only.text}</small> : picked ? <small>{answer.lines.map((l) => `${l.text}.`).join(" ")}</small> : <span className="tokens">{answer.lines.map((l) => <Line key={l.text} line={l} size={17} />)}</span>}
      {relic !== undefined && <i><RelicPicture relic={relic.relic} size={52} /></i>}
    </button>
  );
}

/** What was carried, in one press that names all of it. */
function Carried({ relics }: { readonly relics: MothObs["run"]["relics"] }) {
  const tip = useTip(listed(relics.length === 1 ? "Your relic" : `Your ${relics.length} relics`, "", relics.map((r) => ({ art: `relic/${r.relic}`, name: r.name, line: r.text })))), more = relics.length - 12;
  if (relics.length === 0) return null;
  return (
    <span {...tip} data-region="relics" role="img" aria-label={relics.map((r) => r.name).join(", ")} className="ph-relics">
      {relics.slice(0, more === 1 ? 13 : 12).map((r) => <RelicPicture key={r.relic} relic={r.relic} size={36} />)}
      {more > 1 && <b>+{more}</b>}
    </span>
  );
}

/** How far down the window what a last page scrolls begins, less the room between the ferry and the words. */
const PAGE_TOP = 17;
/** And after a run lost: the water in front of whoever ended it, in shares of the window. */
const LOST_TOP = 0.31;

export function PhoneEnding(props: ViewProps<Shape>) {
  const { send, box } = props;
  const beaten = useStore().ended()?.by?.foe ?? null;
  const o = obsOf(props);
  const offer = useEndingOffer(o?.screen.view === "over" && o.screen.result === "won", o?.run.difficulty ?? "regular");
  const comes = useArrival(), drawn = useSea(), { home, late, gone } = useHome(), back = undoStands(useSnap());
  if (o?.screen.view !== "over") return null;
  const { run, road } = o, won = o.screen.result === "won", foe = won ? null : beaten ?? road.lostTo?.foes[0] ?? null, { w, h } = windowIn(box);
  const stood = lostStood(props.model), sea = won ? home : drawn && stood !== null, stands = sea || standsOver(foe), at = stood !== null && sea ? lostBy(box, stood, foe) : null;
  const shade = `linear-gradient(180deg, transparent 20%, ${night(0.72)} 52%, ${night(0.92)})`;
  // The name stands in the sky left of whoever bears it and of the four signs, or, on the sea itself, where its plate stood in the fight.
  const beside: CSSProperties = at !== null ? { position: "absolute", left: at.x, top: at.feet + 5, translate: "-50% 0", margin: 0, whiteSpace: "nowrap" } : stands ? { position: "absolute", right: "max(19%, calc(var(--corner-w, 0px) + 14px))", top: 18, margin: 0 } : { position: "absolute", right: 24, top: 52, margin: 0 };
  return (
    <Shore
      box={box}
      model={props.model}
      region="ending"
      wide
      open={sea}
      ground={sea && !won ? undefined : <Ground box={box} {...(home && !late ? {} : { of: pictureOf(won ? "won" : lostTo(foe), run.act), over: won && <FerryIn wide={w} high={h} /> })} goes={late ? gone : null} shade={shade} />}
      foot={
        <>
          <Why />
          <Keep />
          {back && <UndoButton />}
          <button type="button" className="quiet" data-control="to-title" data-move-on="title" onClick={() => send({ kind: "title" })}>Title</button>
          <OtherButton difficulty={run.difficulty} className="quiet" />
          {offer && <DealMarks send={send} phone />}
          <AgainButton<Shape> label="Again" difficulty={run.difficulty} send={send} noDeal={offer} className="go" />
        </>
      }
    >
      <style>{grows(wayStyle)}</style>
      <div ref={comes} className="ph-last" data-won={won ? "" : undefined} data-scrolls="" style={{ paddingTop: won ? footOf(w, h) - PAGE_TOP : at !== null ? at.feet + 4 : h * LOST_TOP }}>
        <div data-late="">
          {beaten !== null ? <BeatBy size={stands ? 0 : 84} style={beside} /> : !won && road.lostTo !== null && (
            <span className="ph-lost-to display" style={beside}>
              {!stands && <span>{road.lostTo.foes.map((foe) => <FoePicture key={foe} foe={foe} px={72} />)}</span>}
              {road.lostTo.names.join(", ")}
            </span>
          )}
        </div>
        <WayLine way={road.way} won={won} wide={box.size.w} phone style={at === null ? { marginLeft: -24 } : { position: "absolute", left: 0, top: 0 }} />
        <header>
          <div>
            <h1>{won ? "She sees your light." : "Your light went out."}</h1>
            <p>{endedWords(won)}</p>
          </div>
          <div>
            <RunDeal />
            <EndLine />
          </div>
        </header>
        <div className="ph-last-row">
          <DeckPack cards={run.deck.length} send={send} className="quiet" />
          <Carried relics={run.relics} />
          <LastRuns />
        </div>
      </div>
    </Shore>
  );
}
