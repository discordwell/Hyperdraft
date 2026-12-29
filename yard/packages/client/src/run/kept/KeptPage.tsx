// The page of a run he kept (the owner, 2026-12-24): the casebook of it, open at an act. On its left leaf the city with the
// way he went through it, a day to a pin, and under it what he had at the end; on its right one the days, each with where he
// went and what else lay open, whom he met there and what each turn cost him, and what he was offered and took. It draws the
// story as it lies beside the run (packages/shell/src/kept/story.ts), whatever build that was told in; a run nobody can tell
// any more shows what its last line says.

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { Fragment, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ActNo, CardFaceView, CaseId, RelicId } from "@yard/core";
import type { CityDistrict } from "@yard/content-noir";
import { DISTRICT_IDS, noir, noirCity, whereOf } from "@yard/content-noir";
import { SURE_MS } from "../../../../shell/src/app/starts.ts";
import { dealsOf } from "../../../../shell/src/kept/deals.ts";
import { fileName, saveFile } from "../../../../shell/src/kept/file.ts";
import type { CardKey, FightTold, Got, KeptStory, OfferTold, PartTold, StopTold } from "../../../../shell/src/kept/story.ts";
import { useFar, useTold } from "../../../../shell/src/kept/telling.ts";
import { useStore } from "../../shared/app/context.tsx";
import { endScale } from "../../shared/layout/end.ts";
import { PHONE, useFrameNow } from "../../shared/layout/phone.ts";
import type { KeptRun } from "../../shared/session/kept.ts";
import { keptDrawer } from "../../shared/session/kept.ts";
import type { SymbolName } from "../../shared/theme/symbols.ts";
import { useTextFactor } from "../../shared/theme/text.ts";
import { Art } from "../../shared/ui/Art.tsx";
import { useCornerRoom } from "../../shared/ui/Corner.tsx";
import { DrawerIs, Sheet } from "../../shared/ui/Drawer.tsx";
import { EnemyFace } from "../../shared/ui/Face.tsx";
import { RelicEmblem } from "../../shared/ui/RelicTile.tsx";
import { ScrollMore } from "../../shared/ui/ScrollMore.tsx";
import { Sym } from "../../shared/ui/Sym.tsx";
import { printedCard } from "../../shared/wiki/pages.ts";
import { Plus } from "../../shared/ui/card/Name.tsx";
import { cardName, pictureWords } from "../../shared/ui/card/words.ts";
import type { TipWords } from "../../shared/ui/Tip.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { MapGround } from "../hub/CityMap.tsx";
import NAVY from "../pocket/navy.webp";
import PAPER from "../pocket/paper.webp";
import STAPLES from "../pocket/staples.webp";
import { KEPT, keptWords, signed } from "./words.ts";
import "../style.ts";

export function KeptPage(props: { readonly runId: string }) {
  const store = useStore(), { shelf } = store.keeps;
  const runs = useSyncExternalStore(shelf.subscribe, shelf.runs, shelf.runs);
  const run = runs.find((r) => r.runId === props.runId) ?? null;
  // Another page of the browser may have deleted it.
  useEffect(() => void (run === null && store.getSnapshot().drawer === keptDrawer(props.runId) && store.openKept(null)), [run === null, store]);
  const frame = useFrameNow(), larger = useTextFactor(), corner = useCornerRoom();
  const phone = frame?.form === "phone", size = frame?.size ?? { w: 1728, h: 934 };
  // At a desk it is drawn in the end pages' own pixels and set smaller whole; on a phone in the phone's.
  const k = phone ? 1 : endScale(size);
  if (run === null) return null;
  return (
    <Sheet title={keptWords(run).how} kind="kept" className="kept-let">
      <div className="kept" data-kept={phone ? "phone" : "desk"} style={{ width: size.w / k, height: size.h / k, transform: k === 1 ? undefined : `scale(${k})`, "--small": `${(phone ? 13 : Math.max(20, 14 / k)) * larger}px`, "--tap": `${phone ? PHONE.tap : 0}px`, "--corner": corner === null ? "0px" : `calc(${corner} / ${k})` } as CSSProperties}>
        <Book key={`${run.runId} ${run.endedAt}`} run={run} runs={runs} phone={phone} />
      </div>
    </Sheet>
  );
}

function Book({ run, runs, phone }: { readonly run: KeptRun; readonly runs: readonly KeptRun[]; readonly phone: boolean }) {
  const store = useStore();
  const told = useTold(store.keeps, run.runId, run.endedAt), story = told?.story ?? null, far = useFar(run.runId);
  const acts = story === null ? [] : [...new Set(story.stops.map((s) => s.act))];
  const [picked, pick] = useState<number | null>(null);
  // A lost run lies open at the act it was lost in, any other where it began.
  const act = picked ?? (run.result === "lost" ? acts.at(-1) : acts[0]) ?? null;
  const note = told === undefined ? null : told === null ? KEPT.told.noLines : told.from === "summed" ? KEPT.told.old : told.story.whole ? null : told.story.late === undefined ? KEPT.told.part : KEPT.told.late;
  const [at, point] = useState<number | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const days = story?.stops.filter((s) => s.act === act).map(placed) ?? [];
  // A lost run is read from its end.
  useLayoutEffect(() => {
    const lay = (): void => {
      const el = list.current;
      if (el !== null) el.scrollTop = run.result === "lost" && act === acts.at(-1) ? el.scrollHeight : 0;
    };
    lay();
    // Once more when the strip under the list has taken its room from it.
    const next = requestAnimationFrame(lay);
    return () => cancelAnimationFrame(next);
  }, [act, story === null]);
  const says = note !== null && (
    <p className="serif" data-kept-note="">
      {note}
    </p>
  );
  const goTo = (i: number): void => list.current?.querySelector(`[data-kept-day="${i}"]`)?.scrollIntoView({ block: "start" });
  const ends = story?.end == null ? null : <Ends story={story} act={(acts.at(-1) ?? 1) as ActNo} />;
  return (
    <>
      <i className="kept-under" />
      <i className="kept-paper" style={{ backgroundImage: `url(${PAPER})` }} />
      <Head run={run} runs={runs} phone={phone} />
      <i className="kept-staples" style={{ backgroundImage: `url(${STAPLES})` }} />
      {story === null || act === null ? (
        <p className="kept-note serif" role="status" data-kept-note="">
          {told !== undefined ? note : far === null ? KEPT.told.coming : `${KEPT.told.coming}: ${far}%`}
        </p>
      ) : (
        <div className="kept-spread">
          <div className="kept-city">
            <div role="tablist" className="kept-acts">
              {acts.map((a) => (
                <button key={a} type="button" role="tab" aria-selected={a === act} data-control={`kept-act-${a}`} onClick={() => pick(a)}>
                  ACT {a}
                </button>
              ))}
            </div>
            <Way act={act as ActNo} days={days} pin={PIN[phone ? "phone" : "desk"]} at={at} press={goTo} lost={run.result === "lost" && act === acts.at(-1)} />
            {!phone && ends}
          </div>
          <div className="kept-side">
            <div ref={list} className="kept-days" data-region="kept-days" tabIndex={0}>
              {story.late !== undefined && act <= story.late && says}
              {days.map((s, i) => (
                <Day key={i} nth={i} stop={s} story={story} point={point} />
              ))}
              {story.late === undefined && says}
              {phone && act === acts.at(-1) && ends}
            </div>
            <ScrollMore list={list} name="the days" />
          </div>
        </div>
      )}
    </>
  );
}

function Word(props: { readonly words: TipWords; readonly control: string; readonly press: (e: MouseEvent) => void; readonly onBlur?: () => void; readonly asks?: boolean; readonly children: ReactNode }) {
  const tip = useTip(props.words);
  return (
    <button type="button" {...tip} className="kept-word" data-control={props.control} data-asks={props.asks || undefined} onClick={props.press} {...(props.onBlur === undefined ? {} : { onBlur: props.onBlur })}>
      {props.children}
    </button>
  );
}

function Head({ run, runs, phone }: { readonly run: KeptRun; readonly runs: readonly KeptRun[]; readonly phone: boolean }) {
  const store = useStore(), { keeps } = store;
  const open = useContext(DrawerIs) === "open";
  const { how, when } = keptWords(run);
  const [asked, ask] = useState<number | null>(null);
  const text = keeps.shelf.text(run.runId);
  const i = runs.indexOf(run);
  // It is asked about in its own place, and a press as good as the same one does not answer (starts.ts `pressOn`).
  const remove = (e: MouseEvent): void => {
    if (asked === null) return ask(e.timeStamp);
    if (e.timeStamp - asked < SURE_MS) return;
    store.openKept((runs[i + 1] ?? runs[i - 1])?.runId ?? null);
    keeps.shelf.remove(run.runId);
  };
  const other = (to: KeptRun | undefined, sign: string, title: string) => (
    <button type="button" className="kept-word" data-control={`kept-${title}`} aria-label={`The run you kept ${title} this one`} disabled={to === undefined} onClick={() => to !== undefined && store.openKept(to.runId)}>
      {sign}
    </button>
  );
  return (
    <header className="kept-top" style={{ backgroundImage: `url(${NAVY})` }}>
      <h2>{how}</h2>
      {when !== null && <span className="serif">{when}</span>}
      {runs.length > 1 && (
        <span className="kept-others" data-region="kept-runs">
          {other(runs[i - 1], "‹", "before")}
          <span className="num">
            {i + 1}/{runs.length}
          </span>
          {other(runs[i + 1], "›", "after")}
        </span>
      )}
      <span className="kept-does">
        {text !== null && (
          <Word words={KEPT.file} control="kept-file" press={() => saveFile(fileName(keeps.game.id, run), text)}>
            {phone ? "SAVE" : "SAVE AS A FILE"}
          </Word>
        )}
        <Word words={asked === null ? KEPT.ask : KEPT.sure} control="kept-delete" asks={asked !== null} press={remove} onBlur={() => ask(null)}>
          {/* Both words have their room, so that the button that asks stands where the press was. */}
          <span className="kept-asks">
            <span aria-hidden={asked !== null || undefined}>DELETE</span>
            <span aria-hidden={asked === null || undefined}>SURE?</span>
          </span>
        </Word>
        <button type="button" className="kept-shut" data-control="drawer-close" aria-label="Close" tabIndex={open ? 0 : -1} onClick={() => store.openKept(null)}>
          ✕
        </button>
      </span>
    </header>
  );
}

// ---------------------------------------------------------------------------
// The city

/** The map's picture, in the way's own units: as it is painted, 1.6 to 1. */
const MAP = { w: 1600, h: 1000 } as const;
/** The room one pin takes up on it, in those units. */
const PIN = { desk: { w: 84, h: 94 }, phone: { w: 112, h: 122 } } as const;
type PinRoom = { readonly w: number; readonly h: number };
/** Where a pin may stand whose place is taken: half a pin away or more, the nearest first, and never far from it. */
const ASIDE = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].flatMap((x) => [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((y) => [x / 2, y / 2] as const)).sort((a, b) => Math.hypot(...a) - Math.hypot(...b));

/** A stop with its place: of a run an older build played only its cases are known, and where each of them is. */
function placed(stop: StopTold): StopTold {
  const id = stop.spot !== undefined ? null : stop.parts.find((p): p is FightTold => p.t === "fight")?.id, where = id == null ? null : whereOf(id as CaseId);
  return where === null ? stop : { ...stop, at: where.district, spot: where.spot };
}

type Pinned = { readonly i: number; readonly stop: StopTold; readonly x: number; readonly y: number };

/** Where each day's pin is stuck: at its place, or as near to it as it covers no other. */
function pinned(days: readonly StopTold[], pin: PinRoom): readonly Pinned[] {
  const out: Pinned[] = [];
  const inside = (v: number, half: number, all: number): number => Math.max(half, Math.min(all - half, v));
  days.forEach((stop, i) => {
    if (stop.spot === undefined) return;
    const [x, y] = [stop.spot[0] * MAP.w, stop.spot[1] * MAP.h];
    const places = ASIDE.map(([dx, dy]) => ({ x: inside(x + dx * pin.w, pin.w / 2, MAP.w), y: inside(y + dy * pin.h, pin.h / 2, MAP.h) }));
    const free = places.find((at) => !out.some((p) => Math.abs(p.x - at.x) < pin.w - 1 && Math.abs(p.y - at.y) < pin.h - 1));
    out.push({ i, stop, ...(free ?? places[0]!) });
  });
  return out;
}

/** The city as that act's nights lit it, and the way he went in red pencil from one day's pin to the next. */
function Way(props: { readonly act: ActNo; readonly days: readonly StopTold[]; readonly pin: PinRoom; readonly at: number | null; readonly press: (i: number) => void; readonly lost: boolean }) {
  const pins = pinned(props.days, props.pin);
  return (
    <div className="kept-map" data-region="kept-map">
      <MapGround act={props.act} />
      <svg viewBox={`0 0 ${MAP.w} ${MAP.h}`} aria-hidden="true">
        <polyline points={pins.map((p) => `${p.x},${p.y}`).join(" ")} />
      </svg>
      {pins.map((p, n) => (
        <DayPin key={p.i} pin={p} on={props.at === p.i} last={props.lost && n === pins.length - 1} press={() => props.press(p.i)} />
      ))}
    </div>
  );
}

const districtOf = (at: string | null): string | null => (DISTRICT_IDS.includes(at as CityDistrict) ? noirCity.districts[at as CityDistrict].name : null);

function DayPin(props: { readonly pin: Pinned; readonly on: boolean; readonly last: boolean; readonly press: () => void }) {
  const { stop, x, y } = props.pin;
  const tip = useTip({ title: stop.day === undefined ? nameOf(stop) : `Day ${stop.day}`, line: stop.day === undefined ? "" : `${nameOf(stop)}.`, page: null });
  return (
    <button type="button" {...tip} className="kept-pin num" data-on={props.on || undefined} data-last={props.last || undefined} style={{ left: `${(x / MAP.w) * 100}%`, top: `${(y / MAP.h) * 100}%` }} onClick={props.press}>
      {stop.day ?? props.pin.i + 1}
    </button>
  );
}

// ---------------------------------------------------------------------------
// The days

const nameOf = (stop: StopTold): string => stop.name ?? stop.parts.find((p): p is FightTold => p.t === "fight")?.name ?? "";

const KIND: Readonly<Record<string, string>> = { elite: "Elite", boss: "Boss" };

function Day(props: { readonly nth: number; readonly stop: StopTold; readonly story: KeptStory; readonly point: (i: number | null) => void }) {
  const { stop, story, nth } = props;
  const fight = stop.parts.find((p): p is FightTold => p.t === "fight");
  const name = nameOf(stop);
  const place = districtOf(stop.at), kind = stop.kind === null ? undefined : KIND[stop.kind];
  return (
    <section data-kept-day={nth} className="kept-day" onPointerEnter={() => props.point(nth)} onPointerLeave={() => props.point(null)}>
      <span className="kept-date num" data-kind={stop.kind ?? undefined}>
        {stop.day ?? nth + 1}
      </span>
      <div className="kept-told">
        {name !== "" && (
          <h3>
            {name}
            <small>{[kind, place].filter((x) => x != null).join(", ")}</small>
          </h3>
        )}
        {(stop.of?.length ?? 0) > 0 && <Else of={stop.of!} />}
        {fight !== undefined && stop.name !== null && fight.name !== stop.name && <p className="kept-case">{fight.name}</p>}
        {stop.parts.map((p, i) => (
          <Part key={i} part={p} story={story} act={stop.act} />
        ))}
      </div>
    </section>
  );
}

/** Where else he could have gone that day, struck out. */
function Else(props: { readonly of: readonly string[] }) {
  const tip = useTip({ title: "Not taken", line: `You could also have gone to ${props.of.join(", ")}.`, page: null });
  return (
    <p {...tip} className="kept-else">
      {props.of.map((o) => (
        <s key={o}>{o}</s>
      ))}
    </p>
  );
}

type Of = { readonly story: KeptStory; readonly act: number };

function Part({ part, story, act }: { readonly part: PartTold } & Of) {
  if (part.t === "fight") return <Case fight={part} story={story} act={act} />;
  if (part.t === "offer") return <Offer offer={part} story={story} act={act} />;
  return (
    <div className="kept-row">
      {part.name !== "" && <Deed name={part.name} of={part.of} />}
      <Gains got={part.got} story={story} act={act} />
    </div>
  );
}

/** What he did there, as its button said it; where one points at it, what else he could have. */
function Deed({ name, of }: { readonly name: string; readonly of: readonly string[] }) {
  const tip = useTip({ title: name, line: of.length === 0 ? "" : `You could also have chosen: ${of.join(", ")}.`, page: null });
  return <span {...tip}>{name}</span>;
}

/** Health or money that came or went: its sign and the number. */
function Change(props: { readonly of: "heart" | "coin" | "maxHp"; readonly n: number; readonly line?: string }) {
  const { of, n } = props, word = of === "coin" ? "Money" : of === "heart" ? "HP" : "Most HP";
  const tip = useTip({ title: word, line: props.line ?? (n < 0 ? `You lost ${-n}.` : `You got ${n}.`), page: null });
  return (
    <span {...tip} className="kept-sum num" data-kept-change={of} data-less={n < 0 || undefined} role="img" aria-label={`${word} ${signed(n)}`}>
      <Sym name={of as SymbolName} size={22} />
      {signed(n)}
    </span>
  );
}

function Foe({ foe, name, n, act }: { readonly foe: string | null; readonly name: string; readonly n: number; readonly act: number }) {
  const tip = useTip({ title: name, line: n > 1 ? `${n} of them.` : "", page: null });
  return (
    <span {...tip} className="kept-foe" role="img" aria-label={n > 1 ? `${n} ${name}` : name}>
      <EnemyFace enemy={foe ?? ""} act={act} size={52} ring="var(--form-ink)" />
      {n > 1 && <b className="num">×{n}</b>}
    </span>
  );
}

function Turn({ turn }: { readonly turn: FightTold["turns"][number] }) {
  const cost = turn.cost === 0 ? "" : turn.cost > 0 ? ` It cost you ${turn.cost} HP.` : ` You got ${-turn.cost} HP.`;
  const tip = useTip({ title: `Turn ${turn.n}`, line: `${turn.did.length === 0 ? "You played nothing" : turn.did.map((d) => (d.n > 1 ? `${d.name} ×${d.n}` : d.name)).join(", ")}.${cost}`, page: null });
  return (
    <span {...tip} className="kept-turn num" data-kept-turn={turn.n}>
      <small>{turn.n}</small>
      {/* Regression (players by hand, 2026-12-28): the box of a turn that cost nothing was empty, as if it had not been told. */}
      <b data-got={turn.cost <= 0 || undefined}>{turn.cost === 0 ? "0" : signed(-turn.cost)}</b>
    </span>
  );
}

function Case({ fight, story, act }: { readonly fight: FightTold } & Of) {
  const { cost, from, took } = fight;
  const turns = `${took} ${took === 1 ? "turn" : "turns"}`;
  const line = `${cost > 0 ? `The case cost you ${cost} of ${from === undefined ? "your" : `your ${from}`} HP` : cost < 0 ? `You came out with ${-cost} HP more` : "The case cost you nothing"} in ${turns}.`;
  return (
    <div data-kept-fight={fight.result ?? ""}>
      <div className="kept-row">
        {fight.foes.map((f) => (
          <Foe key={`${f.foe}:${f.name}`} {...f} act={act} />
        ))}
        <Change of="heart" n={-cost} line={line} />
        {fight.got !== undefined && <Gains got={fight.got} story={story} act={act} />}
        {fight.result === "lost" && <b className="kept-lost">Lost</b>}
      </div>
      {fight.turns.length > 0 ? (
        <div className="kept-turns">
          {fight.turns.map((t) => (
            <Turn key={t.n} turn={t} />
          ))}
        </div>
      ) : (
        <p>{turns}</p>
      )}
    </div>
  );
}

/** A card as it was drawn in the run; of a run an older build played, which left its id alone, as it is printed now. Null for one there is no more. */
function faceOf(story: KeptStory, c: CardKey): CardFaceView | null {
  const face: (KeptStory["faces"][CardKey] & { readonly own?: CardFaceView }) | undefined = story.faces[c];
  if (face === undefined || face.own !== undefined) return face?.own ?? null;
  const now = printedCard(face.id ?? ""), tier = face.tier ?? 0, to = now?.upgrade?.to;
  return now === null || tier === 0 || to === undefined ? now : { ...now, ...to, upgraded: true, tier: 1, tierMark: { word: null, plus: 1 }, upgrade: null };
}

/** A card by its picture; where one points at it, all it says. */
function CardPicture(props: { readonly face: CardFaceView; readonly act: number; readonly n?: number; readonly as?: "taken" | "left" }) {
  const { face, n = 1 } = props;
  const tip = useTip(pictureWords(face)), name = cardName(face);
  return (
    <span {...tip} className="kept-card" data-kept-card={props.as ?? ""} role="img" aria-label={n > 1 ? `${name}, ${n}` : name}>
      <Art assetKey={`card/${face.card}`} act={props.act} within={{ w: 120, h: 90 }} />
      <Plus face={face} corner />
      {n > 1 && <b className="num">×{n}</b>}
      {props.as === "taken" && <Ring />}
    </span>
  );
}

/** A ring drawn round something by hand, in red pencil. */
const Ring = () => (
  <svg className="kept-ring" viewBox="0 0 100 76" preserveAspectRatio="none" aria-hidden="true">
    <path d="M52 4 C18 2 3 16 4 40 C5 64 26 73 54 72 C84 71 97 58 96 36 C95 13 76 5 40 7" />
  </svg>
);

const Relic = ({ id, story, act, as, size = 52 }: { readonly id: string; readonly as?: "taken" | "left"; readonly size?: number } & Of) => (
  <span className="kept-relic" data-kept-relic={id} data-kept-card={as ?? ""}>
    <RelicEmblem relic={id} name={noir.content.relics[id as RelicId]?.name ?? story.relics[id]?.name ?? id} text={story.relics[id]?.text ?? ""} act={act} size={size} />
    {as === "taken" && <Ring />}
  </span>
);

/** What a step gave and took, but what `shown` says already. */
function Gains({ got, story, act, shown }: { readonly got: Got; readonly shown?: Pick<OfferTold, "cards" | "relics"> } & Of) {
  const row = (word: string, cards: readonly CardKey[] = [], relics: readonly string[] = []) =>
    cards.length + relics.length > 0 && (
      <span className="kept-row">
        {word !== "" && <small>{word}</small>}
        {cards.map((c, i) => ((face) => face !== null && <CardPicture key={i} face={face} act={act} />)(faceOf(story, c)))}
        {relics.map((r) => (
          <Relic key={r} id={r} story={story} act={act} />
        ))}
      </span>
    );
  return (
    <>
      {got.gold !== undefined && <Change of="coin" n={got.gold} />}
      {got.hp !== undefined && <Change of="heart" n={got.hp} />}
      {got.most !== undefined && <Change of="maxHp" n={got.most} line={`The most HP you can have ${got.most < 0 ? "fell" : "rose"} by ${Math.abs(got.most)}.`} />}
      {row("", got.cards?.filter((c) => shown?.cards.includes(c) !== true), got.relics?.filter((r) => shown?.relics.includes(r) !== true))}
      {row("Better", got.better)}
      {row("Gone", got.gone, got.lost)}
    </>
  );
}

function Offer({ offer, story, act }: { readonly offer: OfferTold } & Of) {
  // Of two alike on offer, as many are ringed as were taken.
  const took = [...(offer.got.cards ?? [])];
  const taken = offer.cards.map((c) => ((i) => i >= 0 && took.splice(i, 1).length > 0)(took.indexOf(c)));
  const { cards, relics, others, all } = dealsOf(offer, offer.cards.map((c, i) => (taken[i]! ? c : null)));
  const priced = (key: string, price: number | undefined, thing: ReactNode): ReactNode =>
    price === undefined ? <Fragment key={key}>{thing}</Fragment> : (
      <span key={key} className="kept-priced" data-kept-price="">
        {thing}
        <Change of="coin" n={price} line={`You paid ${-price} for it.`} />
      </span>
    );
  const things = (
    <>
      {offer.cards.map((c, i) => ((face) => face !== null && priced(`card ${i}`, cards[i], <CardPicture face={face} act={act} as={taken[i]! ? "taken" : "left"} />))(faceOf(story, c)))}
      {offer.relics.map((r, i) => priced(`relic ${r}`, relics[i], <Relic id={r} story={story} act={act} as={offer.got.relics?.includes(r) === true ? "taken" : "left"} />))}
    </>
  );
  // A reward, and a shop of before each deal was told: what it gave and cost stands in one row with what lay there.
  if (offer.each === undefined)
    return (
      <div data-kept-offer={offer.shop ? "shop" : ""}>
        <div className="kept-row">
          {things}
          <Gains got={offer.got} story={story} act={act} shown={offer} />
        </div>
      </div>
    );
  return (
    <div data-kept-offer="shop">
      <div className="kept-row kept-shelf">{things}</div>
      {others.map((d, i) => (
        <div key={i} className="kept-row" data-kept-deal="">
          <Gains got={d} story={story} act={act} shown={offer} />
        </div>
      ))}
      {all !== null && (
        <div className="kept-row">
          <small>In all</small>
          <Change of="coin" n={all} line={`You paid ${-all} there.`} />
        </div>
      )}
    </div>
  );
}

/** What he had when it ended: his health and money, his relics and his deck. */
function Ends({ story, act }: { readonly story: KeptStory; readonly act: ActNo }) {
  const end = story.end!;
  const n = end.deck.reduce((a, c) => a + c.n, 0);
  return (
    <section className="kept-ends" data-region="kept-ends">
      <div className="kept-row">
        <h3>At the end</h3>
        <span className="kept-sum num">
          <Sym name="heart" size={22} />
          {end.hp}/{end.most}
        </span>
        <span className="kept-sum num">
          <Sym name="coin" size={22} />
          {end.gold}
        </span>
        <span className="kept-sum num">
          <Sym name="deck" size={22} />
          {n}
        </span>
        {end.relics.map((r) => (
          <Relic key={r} id={r} story={story} act={act} size={44} />
        ))}
      </div>
      <div className="kept-deck" data-many={end.deck.length > 30 ? "most" : end.deck.length > 16 ? "more" : undefined}>{end.deck.map(({ card, n }) => ((face) => face !== null && <CardPicture key={card} face={face} act={act} n={n} />)(faceOf(story, card)))}</div>
    </section>
  );
}
