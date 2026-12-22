// The pages between the fights. Each draws `observe(s).page` and sends the keys that came with it.

import type { ReactNode } from "react";
import { CARDS } from "../content/cards.ts";
import { EVENTS } from "../content/events.ts";
import { tongue } from "../content/game.ts";
import { EVENT_NAMES, TITLE } from "../content/names.ts";
import { BUTTONS, DOCK_PAGE, END_PAGE, END_WORDS, OFFER_WORDS, PICK_WORDS, SEAMS, SHOP_WORDS, TITLE_WORDS } from "../content/words.ts";
import type { Page as RunPage } from "../rules/observe.ts";
import type { CardOffer, Difficulty, Happening } from "../rules/types.ts";
import { RECORD_NOTICE } from "../../../packages/protocol/src/runlog/words.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { useInputKind } from "../../../packages/shell/src/app/input.ts";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { useThing, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Badge, CardFace, Named, TALL, namedIn, useArtifactTip, useCardTip } from "./card.tsx";
import { Chart, Legend } from "./chart.tsx";
import { actName, berthName, eventWords, groupName, oddName } from "./engine.ts";
import { Grid, grouped } from "./grid.tsx";
import type { PictureName } from "./pictures.tsx";
import { Picture } from "./pictures.tsx";
import { ArtifactStrip, Coin, Cover, Go, Page, type Props, Strip, barOf, isPhone } from "./parts.tsx";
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

export function Title({ box, model, send }: Props) {
  const store = useStore();
  const { save } = model.shell;
  const { sure } = model.local;
  const settings = useTip(SETTINGS_TIP);
  // The run that ended on this page is kept, but there is nothing in it to go on with or to give up.
  const saved = save.kind === "ok" && store.lastStep()?.ended == null;
  const start = (difficulty: Difficulty): void => send({ kind: "newRun", difficulty, variant: null });
  return (
    <Cover box={box} at="title" behind={<Horizon />}>
      <div className="bs-title">
        <h1>{TITLE}</h1>
        <p>{TITLE_WORDS.hook}</p>
        {sure !== null ? (
          <div className="bs-sure">
            <h2>{TITLE_WORDS.sure}</h2>
            <div className="bs-choices">
              <button type="button" className="bs-go" onClick={() => send({ kind: "local", msg: { m: "sure", difficulty: null } })}>{TITLE_WORDS.no}</button>
              <button type="button" className="bs-plain" data-control="start-anyway" onClick={() => start(sure)}>{TITLE_WORDS.yes}</button>
            </div>
          </div>
        ) : (
          <>
            {saved && <button type="button" className="bs-go bs-continue" data-control="continue" onClick={() => send({ kind: "continue" })}>{TITLE_WORDS.go}<Picture name="go" size={26} /></button>}
            {save.kind === "stale" && <SaveRefused save={save} />}
            <div className="bs-choices">
              {(["regular", "hard"] as const).map((difficulty) => (
                <button key={difficulty} type="button" className="bs-run" data-hard={difficulty === "hard"} data-control={`new-${difficulty}`} onClick={() => (saved ? send({ kind: "local", msg: { m: "sure", difficulty } }) : start(difficulty))}>
                  <Picture name={difficulty === "hard" ? "hard" : "fight"} size={isPhone(box) ? 38 : 52} />
                  <span><small>{TITLE_WORDS.fresh}</small><b>{TITLE_WORDS[difficulty].title}</b><span>{TITLE_WORDS[difficulty].line}</span></span>
                </button>
              ))}
            </div>
          </>
        )}
        {store.recordNotice && <p className="bs-notice">{RECORD_NOTICE}</p>}
      </div>
      <UiButton tip={settings} label={SETTINGS_TIP.title} control="settings" attrs={{ className: "bs-open bs-title-settings" }} onClick={() => send({ kind: "drawer", open: SETTINGS_DRAWER })}><b>≡</b></UiButton>
    </Cover>
  );
}

/** The title's picture: a warship on the line between sea and sky. */
function Horizon() {
  return (
    <svg className="bs-horizon" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle cx={1232} cy={520} r={190} fill="var(--game-shoal)" />
      <circle cx={1232} cy={520} r={128} fill="var(--game-shore)" opacity={0.6} />
      <g fill="var(--game-abyss)" transform="translate(872 372)">
        <path d="M0 210H640L596 300H56ZM120 210V168H200V118H250V52H312V96H348V146H440V168H460V210Z" />
        <path d="M40 210V176H128V210ZM100 176V146H164V176ZM440 210V176H528V210ZM404 176V146H468V176Z" />
        <path d="M278 52V-34M300 52V6M56 190L-26 160M56 200L-24 178M512 190L596 160M512 200L594 178M120 160L60 134M450 160L512 134" fill="none" stroke="var(--game-abyss)" strokeWidth={9} strokeLinecap="round" />
      </g>
      <path d="M1150 338L1204 354L1150 370Z" fill="var(--game-coral)" />
      <path d="M0 668C120 648 200 690 340 668S560 648 700 668S940 690 1080 668S1320 648 1600 672V900H0Z" fill="var(--game-sea)" />
      <path d="M0 730C160 706 280 752 440 730S760 706 900 730S1240 756 1600 726V900H0Z" fill="var(--game-deep)" />
      <path d="M0 806C200 782 340 826 520 806S880 784 1040 806S1360 826 1600 800V900H0Z" fill="var(--game-abyss)" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// The way.

export function ChartPage(props: Props) {
  const { box, model } = props;
  const phone = isPhone(box);
  if (model.obs === null) return null;
  const room = { w: box.size.w - (phone ? 16 : 64), h: box.size.h - barOf(box) - (phone ? 12 : 104) };
  return (
    <Page {...props} at="chart">
      <div className="bs-chart-room"><Chart obs={model.obs} w={room.w} h={room.h} live={!model.shell.busy} /></div>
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

export function OfferPage(props: Props) {
  const page = props.model.obs?.page;
  if (page === undefined || !("ask" in page) || page.ask !== "offer") return null;
  const phone = isPhone(props.box);
  const { cards, artifacts, pass, gained } = page;
  const both = cards !== null && artifacts !== null;
  const { w, h } = props.box.size;
  const n = cards?.length ?? 1;
  const cardW = phone ? Math.min(both ? 104 : 148, (w * (both ? 0.5 : 0.94) - 12 * n) / n) : Math.min(both ? 176 : 232, (w - 120) / n - 24, (h - 300) / TALL);
  return (
    <Page {...props} at="offer">
      <div className="bs-offer" data-both={both}>
        <Head under={page.gold > 0 || page.mended > 0 || gained !== null ? (
          <span className="bs-spoils">
            {page.gold > 0 && <Coin n={page.gold} plus size={phone ? 24 : 32} />}
            {page.mended > 0 && <b className="bs-mend"><Picture name="hull" size={phone ? 24 : 32} />{OFFER_WORDS.crew(page.mended)}</b>}
            {gained !== null && <Gained id={gained} phone={phone} />}
          </span>
        ) : undefined}>{OFFER_WORDS.title[page.from] ?? (cards === null ? OFFER_WORDS.artifact : OFFER_WORDS.card)}</Head>
        {cards !== null && (
          <section className="bs-offer-cards">
            {both && <h2>{OFFER_WORDS.half.cards}</h2>}
            <div className="bs-row">{cards.map((c) => <OfferedCard key={c.id} card={c} actionKey={`card:${c.id}`} w={cardW} />)}</div>
            <ActionButton actionKey="pass" className="bs-plain bs-pass" control="pass">
              {BUTTONS.pass(null)}
              {pass !== null && pass.gold > 0 && <Coin n={pass.gold} plus />}
              {pass !== null && pass.hull > 0 && <b className="bs-mend"><Picture name="hull" size={20} />+{pass.hull}</b>}
            </ActionButton>
          </section>
        )}
        {artifacts !== null && (
          <section className="bs-offer-artifacts">
            {both && <h2>{OFFER_WORDS.half.artifacts}</h2>}
            {artifacts.map((id) => <ArtifactStrip key={id} id={id} actionKey={`artifact:${id}`} size={phone ? 40 : both ? 52 : 68} className={both ? "" : "bs-strip-large"} />)}
            {page.from !== "opening" && <ActionButton actionKey="decline" className="bs-plain bs-pass" control="decline">{BUTTONS.decline(artifacts.length)}</ActionButton>}
          </section>
        )}
      </div>
    </Page>
  );
}

function Gained({ id, phone }: { readonly id: string; readonly phone: boolean }) {
  return <span className="bs-gained" {...useArtifactTip(id)}><Badge id={id} size={phone ? 34 : 44} /><span><b>{tongue.name(id)}</b><span>{tongue.artifactWords(id)}</span></span></span>;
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
  const picked = obs.deck.find((c) => c.uid === model.local.picked && can.has(c.uid)) ?? null;
  // What is taken out needs no second look, but a finger has to see what it picked before it lets go of it.
  const beside = touch || page.why !== "remove";
  const side = !beside ? 0 : phone ? 268 : 400;
  const room = { w: box.size.w - side - (phone ? 36 : 104), h: box.size.h - barOf(box) - (phone ? 50 : 132) };
  const point = (uid: string): void => send({ kind: "local", msg: { m: "picked", uid } });
  const choose = (uid: string): void => {
    const key = model.newest?.legal.find((a) => a.key === `pick:${uid}`);
    if (key !== undefined && (!touch || uid === picked?.uid)) send({ kind: "act", key: key.key as never });
    else point(uid);
  };
  const w = phone ? 118 : 176;
  return (
    <Page {...props} at="pick" corner={page.back ? <ActionButton actionKey="back" className="bs-plain" control="back">{BUTTONS.back}</ActionButton> : undefined}>
      <Head under={<>{page.price > 0 && <Coin n={-page.price} size={phone ? 20 : 26} />}{PICK_WORDS.left(page.left)}</>}>{PICK_WORDS.title[page.why]}</Head>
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

export function ShopPage(props: Props) {
  const { box, model } = props;
  const page = placeOf(props, "shop");
  if (page === null || model.obs === null) return null;
  const phone = isPhone(box);
  const gold = model.purse.gold;
  const gap = phone ? 6 : 16;
  const { act, chart } = model.obs;
  const kept = shelvesOf(`${act}:${chart.at}:${chart.boss}`, page.cards.map((c) => c.id), [...page.artifacts, ...page.odd].map((x) => x.id));
  const n = Math.max(7, kept.cards.length);
  const cardW = Math.min(phone ? 106 : 186, (box.size.w - (phone ? 20 : 64) - gap * (n - 1)) / n);
  const tag = (ware: { readonly price: number; readonly sale: boolean; readonly open: boolean }) => (
    <span className="bs-tag" data-sale={ware.sale}>
      <Coin n={ware.price} size={phone ? 16 : 20} poor={ware.price > gold} />
      {ware.sale && <em>{SHOP_WORDS.sale}</em>}
    </span>
  );
  return (
    <Page {...props} at="shop" corner={<Go actionKey="leave">{BUTTONS.leave}</Go>}>
      <div className="bs-shop" style={{ gap }}>
        <div className="bs-row" style={{ gap }}>
          {kept.cards.map((id) => page.cards.find((c) => c.id === id) ?? id).map((c) => typeof c === "string" ? <span key={c} style={{ width: cardW, height: cardW * TALL + (phone ? 19 : 32) }} /> : (
            <span key={c.id} className="bs-ware" data-open={c.open}>
              <OfferedCard card={c} actionKey={`buy:${c.id}`} w={cardW} />
              {tag(c)}
            </span>
          ))}
        </div>
        <div className="bs-shelf" style={{ gap }}>
          {kept.things.map((id) => {
            const a = page.artifacts.find((x) => x.id === id);
            const o = page.odd.find((x) => x.id === id);
            if (a !== undefined) return <ArtifactStrip key={id} id={id} actionKey={`buy:${id}`} size={phone ? 30 : 48} right={tag(a)} className="bs-ware-strip" />;
            if (o === undefined) return <span key={id} />;
            return <Strip key={id} actionKey={`buy:${id}`} picture={<Picture name="price" size={phone ? 24 : 38} />} title={oddName(id)} tone={ink("gold")} right={tag(o)} className="bs-ware-strip"><span>{o.words}</span></Strip>;
          })}
          {page.removal !== null && (
            <Strip actionKey="remove" picture={<Picture name="remove" size={phone ? 26 : 42} />} title={BUTTONS.remove} tone={ink("coral")} right={tag({ price: page.removal.price, sale: false, open: page.removal.open })} className="bs-ware-strip" />
          )}
        </div>
      </div>
    </Page>
  );
}

const BERTH_PICTURE: Readonly<Record<string, PictureName>> = { repair: "hammer", refit: "upgrade", overhaul: "helm", temper: "gold" };

export function DockPage(props: Props) {
  const page = placeOf(props, "dock");
  const { purse } = props.model;
  if (page === null) return null;
  const phone = isPhone(props.box);
  return (
    <Page {...props} at="dock" corner={<Go actionKey="leave" quiet>{BUTTONS.leave}</Go>}>
      <div className="bs-place">
        <div className="bs-place-side" style={{ color: ink("mint") }}>
          <Picture name="dock" size={phone ? 92 : 220} />
          <Head under={DOCK_PAGE.says}>{DOCK_PAGE.title}</Head>
        </div>
        <div className="bs-place-list">
          {page.berths.map((b) => {
            const mends = b.id === "repair";
            return (
              <Strip key={b.id} actionKey={`dock:${b.id}`} className="bs-strip-large" picture={<Picture name={BERTH_PICTURE[b.id] ?? "hammer"} size={phone ? 34 : 54} />} title={berthName(b.id)} tone={mends ? ink("mint") : ink("sky")} {...(mends && (b.mends > 0 || purse.hull === purse.hullMax) ? { right: <b className="bs-mend bs-mend-big">{b.mends > 0 ? DOCK_PAGE.mends(b.mends) : DOCK_PAGE.whole}</b> } : {})}>
                <span>{b.words}</span>
              </Strip>
            );
          })}
        </div>
      </div>
    </Page>
  );
}

/** One choice of an event: its price, its gain, and under the pointer the card or artifact it names. */
function Deal({ event, choice, title, phone }: { readonly event: string; readonly choice: PageOf<"event">["choices"][number]; readonly title: string; readonly phone: boolean }) {
  const deal = (EVENTS as Readonly<Record<string, Happening>>)[event]?.choices.find((c) => c.id === choice.id);
  const [id] = namedIn([...(deal?.price ?? []), ...(deal?.gain ?? [])]);
  const card = id !== undefined && id in CARDS;
  const tip = useThing(id === undefined ? null : `${card ? "c" : "r"}:${id}`, {
    title: id === undefined ? "" : tongue.name(id), line: id === undefined || card ? "" : tongue.artifactWords(id),
    ...(card ? { extra: { key: `named-${id}`, node: <Named ids={[id]} /> } } : {}),
  });
  return (
    <Strip actionKey={`choose:${choice.id}`} className="bs-strip-large bs-deal" picture={null} title={title} tone={ink("sky")} {...(id === undefined ? {} : { tip })}>
      <span className="bs-price">{choice.price.replace(/\.$/, "")}</span>
      <span className="bs-gain"><Picture name="right" size={phone ? 14 : 18} />{choice.gain.replace(/\.$/, "")}</span>
    </Strip>
  );
}

export function EventPage(props: Props) {
  const page = placeOf(props, "event");
  if (page === null) return null;
  const phone = isPhone(props.box);
  const words = eventWords(page.id);
  return (
    <Page {...props} at="event" corner={<Go actionKey="leave" quiet>{BUTTONS.leave}</Go>}>
      <div className="bs-place">
        <div className="bs-place-side" style={{ color: ink("sky") }}>
          <Picture name="unknown" size={phone ? 72 : 170} />
          <Head under={words.says}>{(EVENT_NAMES as Readonly<Record<string, string>>)[page.id]}</Head>
        </div>
        <div className="bs-place-list">
          {page.choices.map((c) => <Deal key={c.id} event={page.id} choice={c} title={words.choices[c.id] ?? c.id} phone={phone} />)}
        </div>
      </div>
    </Page>
  );
}

export function SeamPage(props: Props) {
  const page = placeOf(props, "seam");
  const { obs } = props.model;
  if (page === null || obs === null) return null;
  const words = SEAMS[obs.act - 1];
  return (
    <Page {...props} at="seam" corner={<Go actionKey="on">{actName(obs.act + 1)}</Go>}>
      <div className="bs-seam">
        <Picture name="flag" size={isPhone(props.box) ? 70 : 150} style={{ color: ink("gold") }} />
        <Head under={words?.says}>{words?.title}</Head>
        {page.mends > 0 && <b className="bs-mend bs-mend-big"><Picture name="hull" size={isPhone(props.box) ? 26 : 38} />+{page.mends}</b>}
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
