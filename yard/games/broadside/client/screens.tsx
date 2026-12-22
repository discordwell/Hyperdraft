// The pages between the fights. Each draws `observe(s).page` and sends the keys that came with it.

import type { CSSProperties, ReactNode } from "react";
import { tongue } from "../content/game.ts";
import { TITLE } from "../content/names.ts";
import { BUTTONS, DOCK_PAGE, END_PAGE, END_WORDS, LOG_WORDS, OFFER_WORDS, PICK_WORDS, ROW_WORDS, SHOP_WORDS, TITLE_WORDS } from "../content/words.ts";
import type { Page as RunPage } from "../rules/observe.ts";
import type { CardOffer, Difficulty } from "../rules/types.ts";
import { RECORD_NOTICE } from "../../../packages/protocol/src/runlog/words.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { useInputKind } from "../../../packages/shell/src/app/input.ts";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Badge, CardFace, TALL, useArtifactTip, useCardTip } from "./card.tsx";
import { Chart, Legend } from "./chart.tsx";
import { actName, cardName, berthName, groupName, oddName } from "./engine.ts";
import { Grid, grouped } from "./grid.tsx";
import type { PictureName } from "./pictures.tsx";
import { Picture } from "./pictures.tsx";
import { ArtifactStrip, Coin, Cover, Go, Page, type Props, Strip, barOf, isPhone } from "./parts.tsx";
import { Pinned, Place, placeDoes, roadOf, spotOf } from "./place.tsx";
import { JOBS, RACK, boardOf } from "./place/plan.js";
import type { Row } from "./streak.ts";
import { ink } from "./theme.ts";

type PageOf<K extends string> = Extract<RunPage, { readonly at: K }>;

/** The page the run is on, when it is a place of this kind. */
function placeOf<K extends string>(props: Props, at: K): PageOf<K> | null {
  const page = props.model.obs?.page;
  return page !== undefined && "at" in page && page.at === at ? (page as PageOf<K>) : null;
}

const Head = (props: { readonly children: ReactNode; readonly under?: ReactNode }) => (
  <div className="bs-head"><h1>{props.children}</h1>{props.under !== undefined && <p>{props.under}</p>}</div>
);

// ---------------------------------------------------------------------------
// Before a run.

/** Your ship at the kerb at first light. Its roof sign is the title, and the ways to begin are signs on two posts beside it. */
export function Title({ box, model, send }: Props) {
  const store = useStore();
  const { save } = model.shell;
  const { sure } = model.local;
  const settings = useTip(SETTINGS_TIP);
  // The run that ended on this page is kept, but there is nothing in it to go on with or to give up.
  const saved = save.kind === "ok" && store.lastStep()?.ended == null;
  const { on, rows } = model.profile;
  const row = on === null ? 0 : rows[on].now;
  const start = (difficulty: Difficulty): void => send({ kind: "newRun", difficulty, variant: null });
  const sign = (at: string, h: number, children: ReactNode): ReactNode => <Pinned box={box} place="kerb" at={at} w={at === "left" || at === "right" ? 260 : 540} h={h}>{children}</Pinned>;
  const hull = { a: spotOf(box, "kerb", [-4.6, 2.2, 1.8]), b: spotOf(box, "kerb", [4.6, 0.2, 1.8]) };
  return (
    <Cover box={box} at="title" behind={<Place box={box} name="kerb" road="dawn" data={{ tall: saved }} />}>
      <h1 className="bs-unseen">{TITLE}</h1>
      <button type="button" className="bs-horn" data-control="horn" aria-hidden="true" tabIndex={-1} style={{ left: Math.max(0, hull.a.x), top: hull.a.y, width: hull.b.x - Math.max(0, hull.a.x), height: hull.b.y - hull.a.y }} onClick={() => placeDoes("honk")} />
      <div className="bs-title">
        <Pinned box={box} place="kerb" at="road" w={440} h={170}><p className="bs-painted">{TITLE_WORDS.hook}</p></Pinned>
        {sure !== null ? (
          <>
            {sign("head", 150, <p className="bs-plate" data-ask="true">{TITLE_WORDS.sure}{row > 0 && <small>{ROW_WORDS.ends(row)}</small>}</p>)}
            {sign("left", 200, <button type="button" className="bs-go bs-sure-no" onClick={() => send({ kind: "local", msg: { m: "sure", difficulty: null } })}>{TITLE_WORDS.no}</button>)}
            {sign("right", 200, <button type="button" className="bs-stop-sign bs-sure-yes" data-control="start-anyway" onClick={() => start(sure)}>{TITLE_WORDS.yes}</button>)}
          </>
        ) : (
          <>
            {saved && sign("over", 150, <button type="button" className="bs-go bs-continue" data-control="continue" onClick={() => send({ kind: "continue" })}>{TITLE_WORDS.go}<Picture name="go" size={56} /></button>)}
            {sign("head", 96, <p className="bs-plate">{TITLE_WORDS.fresh}</p>)}
            {(["regular", "hard"] as const).map((difficulty) => <Way key={difficulty} box={box} difficulty={difficulty} row={rows[difficulty]} onClick={() => (saved ? send({ kind: "local", msg: { m: "sure", difficulty } }) : start(difficulty))} />)}
          </>
        )}
      </div>
      {save.kind === "stale" && <SaveRefused save={save} />}
      {store.recordNotice && <p className="bs-notice">{RECORD_NOTICE}</p>}
      <UiButton tip={settings} label={SETTINGS_TIP.title} control="settings" attrs={{ className: "bs-open bs-title-settings" }} onClick={() => send({ kind: "drawer", open: SETTINGS_DRAWER })}><b>≡</b></UiButton>
    </Cover>
  );
}

/** Tests passed in a row, and the best there was; nothing before the first. */
function InARow({ row }: { readonly row: Row }) {
  if (row.best === 0) return null;
  return <span className="bs-row-won" data-on={row.now > 0}>{row.now > 0 && <strong>{ROW_WORDS.now(row.now)}</strong>}{row.best > row.now && <span>{ROW_WORDS.best(row.best)}</span>}</span>;
}

/** One of the two signs a test begins at. */
function Way({ box, difficulty, row, onClick }: { readonly box: Props["box"]; readonly difficulty: Difficulty; readonly row: Row; readonly onClick: () => void }) {
  const hard = difficulty === "hard";
  const tip = useTip(TITLE_WORDS[difficulty]);
  return (
    <Pinned box={box} place="kerb" at={hard ? "right" : "left"} w={260} h={260}>
      <button type="button" {...tip} className="bs-run" data-hard={hard} data-control={`new-${difficulty}`} onClick={onClick}>
        <Picture name={hard ? "hornLoud" : "horn"} size={hard ? 72 : 92} />
        <b>{TITLE_WORDS[difficulty].title}</b>
        <InARow row={row} />
      </button>
    </Pinned>
  );
}

// ---------------------------------------------------------------------------
// The way.

export function ChartPage(props: Props) {
  const { box, model } = props;
  const phone = isPhone(box);
  if (model.obs === null) return null;
  const bar = barOf(box);
  const side = phone ? 8 : 24;
  const room = { x: side, y: bar + (phone ? 2 : 14), w: box.size.w - side * 2, h: box.size.h - bar - (phone ? 6 : 96) };
  return (
    <Page {...props} at="chart" behind={null}>
      <Chart obs={model.obs} box={box} room={room} under={bar} live={!model.shell.busy} />
      {!phone && <Legend />}
    </Page>
  );
}

// ---------------------------------------------------------------------------
// Rewards.

export function OfferedCard(props: { readonly card: CardOffer; readonly actionKey: string; readonly w: number }) {
  const tip = useCardTip(props.card.id, props.card.level);
  return <ActionButton actionKey={props.actionKey} className="bs-hold" control="card" tip={tip}><CardFace id={props.card.id} level={props.card.level} w={props.w} /></ActionButton>;
}

/** After a fight you sit at your own wheel on the road you won: cards stand on the dash, coins lie in the ashtray, and a
 * souvenir hangs from the mirror. On the first morning the same seat is still in the garage, with three to choose from. */
export function OfferPage(props: Props) {
  const { box, model } = props;
  const page = model.obs?.page;
  if (page === undefined || !("ask" in page) || page.ask !== "offer") return null;
  const phone = isPhone(box);
  const { cards, artifacts, pass, gained, gold, mended } = page;
  const both = cards !== null && artifacts !== null;
  const { w, h } = box.size;
  const n = cards?.length ?? 1;
  const fought = page.from === "fight" || page.from === "hard" || page.from === "boss";
  const set = page.from === "opening" ? "gift" : artifacts !== null ? "prize" : "won";
  const mirror = spotOf(box, set, "mirror");
  const cardW = phone ? Math.min(both ? 104 : 148, (w * (both ? 0.5 : 0.56)) / n) : Math.min(both ? 176 : 226, (w - 700) / n - 24, (h - 300) / TALL);
  const title = OFFER_WORDS.title[page.from] ?? (cards === null ? OFFER_WORDS.artifact : OFFER_WORDS.card);
  return (
    <Page {...props} at="offer" behind={<Place box={box} name={set} road={roadOf(model.obs?.act ?? 1)} data={{ gold, boss: page.from === "boss", fought }} />}>
      <div className="bs-offer" data-both={both} data-from={page.from} style={{ "--mirror": `${mirror.y - barOf(box)}px` } as CSSProperties}>
        <Head under={mended > 0 ? <b className="bs-mend"><Picture name="hull" size={phone ? 22 : 30} />{OFFER_WORDS.crew(mended)}</b> : undefined}>{title}</Head>
        {artifacts !== null && (
          <section className="bs-hangs" data-n={artifacts.length}>
            {both && <h2 className="bs-unseen">{OFFER_WORDS.half.artifacts}</h2>}
            {artifacts.map((id) => <Hanging key={id} id={id} size={phone ? (both ? 40 : 60) : both ? 64 : 124} />)}
            {page.from !== "opening" && <ActionButton actionKey="decline" className="bs-plain bs-pass" control="decline">{BUTTONS.decline(artifacts.length)}</ActionButton>}
          </section>
        )}
        {cards !== null && (
          <section className="bs-offer-cards">
            {both && <h2 className="bs-unseen">{OFFER_WORDS.half.cards}</h2>}
            <div className="bs-row">{cards.map((c) => <OfferedCard key={c.id} card={c} actionKey={`card:${c.id}`} w={cardW} />)}</div>
            <ActionButton actionKey="pass" className="bs-plain bs-pass" control="pass">
              {BUTTONS.pass(null)}
              {pass !== null && pass.gold > 0 && <Coin n={pass.gold} plus />}
              {pass !== null && pass.hull > 0 && <b className="bs-mend"><Picture name="hull" size={20} />+{pass.hull}</b>}
            </ActionButton>
          </section>
        )}
      </div>
      {gained !== null && <div className="bs-gained" style={{ left: mirror.x, top: mirror.y - barOf(box) }}><Gained id={gained} size={phone ? 54 : 92} /></div>}
      {gold > 0 && <div className="bs-spoils" style={{ left: spotOf(box, set, "tray").x, top: spotOf(box, set, "tray").y - barOf(box) }}><Coin n={gold} plus size={phone ? 20 : 30} /></div>}
    </Page>
  );
}

/** A souvenir on its chain, with a paper tag that says what it does: the whole of it is the button. */
function Hanging({ id, size }: { readonly id: string; readonly size: number }) {
  return (
    <ActionButton actionKey={`artifact:${id}`} className="bs-hang" control={`artifact-${id}`} tip={useArtifactTip(id)}>
      <Badge id={id} size={size} />
      <span className="bs-tagged"><b>{tongue.name(id)}</b><span>{tongue.artifactWords(id)}</span></span>
    </ActionButton>
  );
}

/** The one that came with a hard fight: it hangs there already. */
function Gained({ id, size }: { readonly id: string; readonly size: number }) {
  return <div className="bs-hang" {...useArtifactTip(id)}><Badge id={id} size={size} /><span className="bs-tagged"><b>{tongue.name(id)}</b><span>{tongue.artifactWords(id)}</span></span></div>;
}

// ---------------------------------------------------------------------------
// A card of the deck.

export function PickPage(props: Props) {
  const { box, model, send } = props;
  const touch = useInputKind() === "touch";
  const { obs } = model;
  const page = obs?.page;
  if (obs === null || page === undefined || !("ask" in page) || page.ask !== "pick") return null;
  const phone = isPhone(box);
  const can = new Set(page.cards);
  const groups = grouped(obs.deck.filter((c) => can.has(c.uid)), model.local.sort);
  const { last } = model.local;
  const picked = obs.deck.find((c) => c.uid === model.local.picked && can.has(c.uid)) ?? null;
  // What is taken out needs no second look, but a finger has to see what it picked before it lets go of it.
  const beside = touch || page.why !== "remove";
  const side = !beside ? 0 : phone ? 268 : 400;
  const room = { w: box.size.w - side - (phone ? 36 : 104), h: box.size.h - barOf(box) - (phone ? 56 : 132) - (page.left > 1 || page.price > 0 || last !== null ? (phone ? 26 : 34) : 0) };
  const point = (uid: string): void => send({ kind: "local", msg: { m: "picked", uid } });
  const choose = (uid: string): void => {
    const key = model.newest?.legal.find((a) => a.key === `pick:${uid}`);
    if (key !== undefined && (!touch || uid === picked?.uid)) send({ kind: "act", key: key.key as never });
    else point(uid);
  };
  const w = phone ? 114 : 176;
  return (
    <Page {...props} at="pick" corner={page.back ? <ActionButton actionKey="back" className="bs-plain" control="back">{BUTTONS.back}</ActionButton> : undefined}>
      <Head under={<>{page.price > 0 && <Coin n={-page.price} size={phone ? 20 : 26} />}{last !== null && <span className="bs-just">{LOG_WORDS[last.what](cardName(last.id, last.level))}</span>}{(page.left > 1 || last !== null) && <b>{PICK_WORDS.left(page.left)}</b>}</>}>{PICK_WORDS.title[page.why]}</Head>
      <div className="bs-pick">
        <Grid groups={groups} w={room.w} h={room.h} most={178} picked={picked?.uid ?? null} onPick={choose} onPoint={point} />
        {beside && <aside className="bs-side" style={{ width: side }}>
          {picked === null ? <p className="bs-empty">{PICK_WORDS.none}</p> : (
            <>
              <div className="bs-change" data-why={page.why}>
                <CardFace id={picked.id} level={picked.level} w={w} />
                {page.why !== "remove" && <Picture name={page.why === "copy" ? "copy" : "right"} size={phone ? 18 : 28} />}
                {page.why !== "remove" && <CardFace id={picked.id} level={picked.level + (page.why === "upgrade" ? 1 : 0)} w={w} fresh />}
              </div>
              {touch && <ActionButton actionKey={`pick:${picked.uid}`} className="bs-go" control="do-it">{PICK_WORDS.doIt[page.why]}</ActionButton>}
            </>
          )}
        </aside>}
      </div>
    </Page>
  );
}

// ---------------------------------------------------------------------------
// Places.

/** What lay on the shelves when this shop was entered: a thing sold leaves its place empty, and the rest stay where they were. */
let shelves: { readonly shop: string; readonly cards: readonly string[]; readonly things: readonly string[] } = { shop: "", cards: [], things: [] };
function shelvesOf(shop: string, cards: readonly string[], things: readonly string[]): typeof shelves {
  const same = shelves.shop === shop && cards.every((id) => shelves.cards.includes(id)) && things.every((id) => shelves.things.includes(id));
  if (!same) shelves = { shop, cards, things };
  return shelves;
}

/** You are pulled in at the pumps. The cards stand on the station's own rack, the price on the edge of the board under each;
 * souvenirs and the odd thing lie on the counter, and the can on the last shelf takes a card you no longer want. */
export function ShopPage(props: Props) {
  const { box, model } = props;
  const page = placeOf(props, "shop");
  if (page === null || model.obs === null) return null;
  const phone = isPhone(box);
  const rack = RACK[phone ? "phone" : "desk"];
  const { act, chart } = model.obs;
  const kept = shelvesOf(`${act}:${chart.at}:${chart.boss}`, page.cards.map((c) => c.id), [...page.artifacts, ...page.odd].map((x) => x.id));
  const tag = (ware: { readonly price: number; readonly sale: boolean }) => (
    <span className="bs-tag" data-sale={ware.sale}>
      <Coin n={ware.price} size={phone ? 16 : 21} poor={ware.price > model.purse.gold} />
      {ware.sale && <em>{SHOP_WORDS.sale}</em>}
    </span>
  );
  const slot = (i: number): CSSProperties => {
    const row = Math.floor(i / rack.cols);
    return { left: rack.x + rack.pad + (i % rack.cols) * (rack.card + rack.gap), top: rack.rows[row], width: rack.card, height: boardOf(rack, row) - (rack.rows[row] ?? 0) + rack.lip, "--lip": `${rack.lip}px` } as CSSProperties;
  };
  const { removal } = page;
  return (
    <Page {...props} at="shop" behind={<Place box={box} name="station" road={roadOf(act)} data={{ bin: removal !== null }} />} corner={<Go actionKey="leave">{BUTTONS.leave}</Go>}>
      <h1 className="bs-unseen">{SHOP_WORDS.title}</h1>
      <div className="bs-rack">
        {kept.cards.map((id, i) => ({ c: page.cards.find((x) => x.id === id), i })).map(({ c, i }) => c !== undefined && (
          <span key={c.id} className="bs-ware" data-open={c.open} style={slot(i)}>
            <OfferedCard card={c} actionKey={`buy:${c.id}`} w={rack.card} />
            {tag(c)}
          </span>
        ))}
        {!phone && removal !== null && (
          <span className="bs-ware" data-open={removal.open} style={slot(rack.cols * rack.rows.length - 1)}>
            <ActionButton actionKey="remove" className="bs-bin" control="remove"><b>{BUTTONS.remove}</b></ActionButton>
            {tag({ price: removal.price, sale: false })}
          </span>
        )}
      </div>
      <div className="bs-counter">
        {kept.things.map((id) => {
          const a = page.artifacts.find((x) => x.id === id);
          const o = page.odd.find((x) => x.id === id);
          if (a !== undefined) return <ArtifactStrip key={id} id={id} actionKey={`buy:${id}`} size={phone ? 28 : 54} right={tag(a)} className="bs-ware-strip" />;
          if (o === undefined) return <span key={id} />;
          return <Strip key={id} actionKey={`buy:${id}`} picture={<Picture name="price" size={phone ? 24 : 42} />} title={oddName(id)} tone={ink("gold")} right={tag(o)} className="bs-ware-strip"><span>{o.words}</span></Strip>;
        })}
        {phone && removal !== null && <Strip actionKey="remove" picture={<Picture name="remove" size={26} />} title={BUTTONS.remove} tone={ink("coral")} right={tag({ price: removal.price, sale: false })} className="bs-ware-strip" />}
      </div>
    </Page>
  );
}

// ---------------------------------------------------------------------------
// The garage.

const BERTH_PICTURE: Readonly<Record<string, PictureName>> = { repair: "hammer", refit: "upgrade", overhaul: "helm", temper: "gold" };

/** Your ship is up on Sal's lift with every hole in her to be seen, and the jobs are pinned to the board beside it. */
export function DockPage(props: Props) {
  const { box, model } = props;
  const page = placeOf(props, "dock");
  if (page === null || model.obs === null) return null;
  const { hull, hullMax } = model.purse;
  const phone = isPhone(box);
  const { x, y, w, h } = JOBS[phone ? "phone" : "desk"];
  const mends = page.berths.find((b) => b.id === "repair")?.mends ?? 0;
  return (
    <Page {...props} at="dock" behind={<Place box={box} name="garage" road={roadOf(model.obs.act)} data={{ hurt: 1 - hull / hullMax, mends: mends / hullMax }} />} corner={<Go actionKey="leave" quiet>{BUTTONS.leave}</Go>}>
      <Pinned box={box} place="garage" at="sign" w={560} h={150}><div className="bs-sals"><h1>{DOCK_PAGE.title}</h1><p>{DOCK_PAGE.says}</p></div></Pinned>
      <div className="bs-jobs" style={{ left: x, top: y, width: w, height: h }}>
        {page.berths.map((b) => {
          const repair = b.id === "repair";
          const whole = repair && b.mends === 0 && hull === hullMax;
          return (
            <span key={b.id} className="bs-job" {...(repair ? { onPointerEnter: () => placeDoes("mend"), onPointerLeave: () => placeDoes("leave") } : {})}>
              <Strip actionKey={`dock:${b.id}`} className="bs-strip-large" picture={<Picture name={BERTH_PICTURE[b.id] ?? "hammer"} size={phone ? 34 : 62} />} title={berthName(b.id)} tone={repair ? ink("mint") : ink("sky")} {...(repair && (b.mends > 0 || whole) ? { right: <b className="bs-mend bs-mend-big">{whole ? DOCK_PAGE.whole : DOCK_PAGE.mends(b.mends)}</b> } : {})}>
                <span>{b.words}</span>
              </Strip>
            </span>
          );
        })}
      </div>
    </Page>
  );
}

// ---------------------------------------------------------------------------
// The end of a run.

export function EndPage(props: Props) {
  const { box, model, send } = props;
  const page = placeOf(props, "end");
  const { obs } = model;
  if (page === null || obs === null) return null;
  const phone = isPhone(box);
  const t = obs.tally;
  const sum = (of: Readonly<Record<string, number>>): number => Object.values(of).reduce((a, b) => a + b, 0);
  const facts: readonly (readonly [PictureName, number, string])[] = [
    ["chart", sum(t.stops), END_PAGE.stops], ["fight", sum(t.won), END_PAGE.fights], ["hard", t.won.hard, END_PAGE.hard], ["boss", t.won.boss, END_PAGE.bosses], ["clock", t.turns, END_PAGE.turns],
    ["hull", t.hullLost, END_PAGE.hullLost], ["gold", t.goldEarned, END_PAGE.gold], ["deck", sum(t.taken), END_PAGE.taken], ["remove", t.removed, END_PAGE.removed], ["upgrade", t.upgraded, END_PAGE.upgraded],
  ];
  const w = box.size.w - (phone ? 24 : 160);
  return (
    <Page {...props} at="end" corner={
      <>
        <button type="button" className="bs-plain" data-control="to-title" onClick={() => send({ kind: "title" })}>{END_PAGE.title}</button>
        <button type="button" className="bs-go" data-control="again" onClick={() => send({ kind: "newRun", difficulty: obs.difficulty, variant: null })}>{END_PAGE.again}<Picture name="go" size={22} /></button>
      </>
    }>
      <div className="bs-end" data-won={page.won}>
        <Head under={page.won ? undefined : `${END_PAGE.act(actName(obs.act))} · ${TITLE_WORDS[obs.difficulty].title}`}>{page.won ? END_WORDS.won : END_WORDS.lost(groupName(t.sunkBy ?? ""))}</Head>
        <ul className="bs-facts">{facts.map(([picture, n, words]) => <li key={words}><Picture name={picture} size={phone ? 18 : 28} /><b>{n}</b><span>{words}</span></li>)}</ul>
        <div className="bs-end-owned">{obs.artifacts.map((a) => <OwnedBadge key={a.id} id={a.id} size={phone ? 34 : 46} />)}</div>
        <Grid groups={grouped(obs.deck, "build")} w={w} h={phone ? 98 : 250} most={0} />
      </div>
    </Page>
  );
}

function OwnedBadge(props: { readonly id: string; readonly size: number }) {
  return <span {...useArtifactTip(props.id)}><Badge id={props.id} size={props.size} /></span>;
}
