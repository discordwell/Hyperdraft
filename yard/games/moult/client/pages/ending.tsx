// The end of a run: a leaf that is whoever's who beat her, with their name over it and their picture on it, how far she
// came and the next run in one press; along its foot the run itself (run.tsx), and the deck it was done with as a line of
// initials that opens her own leaf. A run that is won is told to its end first (views.tsx `over`).

import type { CSSProperties } from "react";
import { useRef } from "react";
import type { EndingPanel, Observation } from "../../../../packages/core/src/index.ts";
import { useStore, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { KeepRun } from "../../../../packages/shell/src/kept/Keep.tsx";
import { useLostFight } from "../../../../packages/shell/src/lookback/asking.ts";
import { AgainButton } from "../../../../packages/shell/src/ui/Again.tsx";
import { useFreshDeal } from "../../../../packages/shell/src/ui/Deals.tsx";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { EndLine } from "../../../../packages/shell/src/ui/Past.tsx";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import type { Difficulty } from "../../../../packages/shell/src/game.ts";
import { DIFFICULTIES, DIFFICULTY_NAME } from "../../../../packages/shell/src/session/past.ts";
import { howFar } from "../../../../packages/protocol/src/index.ts";
import { game } from "../../content/index.ts";
import { PEOPLE } from "../../content/people.ts";
import type { Blow, Tally } from "../../mechanics/tally.ts";
import { fieldOf } from "../book/Leaf.tsx";
import { INK } from "../skin.tsx";
import { Undo } from "./binding.tsx";
import { tallOf } from "../stage/outline.ts";
import { groundOf } from "../stage/scene.ts";
import { Beaten } from "./beaten.tsx";
import { featsOf } from "./feats.ts";
import { useFits } from "./fits.ts";
import type { Stands } from "./figures.tsx";
import { Fallen } from "./fallen.tsx";
import { beast, painted } from "./figures.tsx";
import type { Last } from "./more.ts";
import { moreOf } from "./more.ts";
import { useTipOn } from "./meaning.tsx";
import { KEEP_WIDE } from "./grown.ts";
import { frameOf, isLow, wholeOf } from "./frame.ts";
import type { Props } from "./page.tsx";
import { Picture, onPhone, pageObs, sized, unitOf } from "./page.tsx";
import type { Shown } from "./scene.tsx";
import { tells } from "./scene.tsx";
import { Run, lying, runOf } from "./run.tsx";
import { AskWhy, ShowMe, Why, hasAsked } from "./why.tsx";
import { Trumpet } from "./trumpet.tsx";

/** The engine's panels as the scene page draws them. */
export const panelsOf = (panels: readonly EndingPanel[]): readonly Shown[] => panels.map((p) => ({ picture: p.panel, lines: p.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says })) })).filter(tells);

/** The shell's button to keep the run (docs/yard/shell/kept-runs.md) as `.m-way` is written: it takes its look as a style. */
const KEEP: CSSProperties = { border: "none", boxShadow: "none", borderRadius: 0, color: INK.iron, minHeight: 44, minWidth: 0, fontFamily: "var(--font-display)", fontWeight: 600, fontSize: "var(--way)", lineHeight: 1, padding: "var(--way-pad)", whiteSpace: "nowrap", textDecoration: `underline ${INK.horn} 2px`, textUnderlineOffset: 6 };
/** Where it says that the browser has no room for the run, and offers the file. */
const KEEP_BOX: CSSProperties = { position: "absolute", inset: "var(--keep-box)", zIndex: 3, width: 320, padding: "10px 14px", background: INK.vellum, boxShadow: `inset 0 0 0 1.6px ${INK.iron}` };

/** `under`: the story's pictures lie over it. */
export function Ending(props: Props & { readonly under: boolean }) {
  const store = useStore(), lost = useLostFight(), asked = lost !== null && hasAsked(lost);
  useSnap();
  const side = useRef<HTMLDivElement>(null);
  useFits(side);
  const { box } = props, o = pageObs(props.model), over = o?.screen.view === "over" ? o.screen : null;
  const phone = onPhone(box), low = isLow(frameOf(wholeOf(box))), u = phone ? 1 : unitOf(box), won = over?.result === "won";
  const { last, tally } = moreOf(o), brought = useFreshDeal();
  // Nobody struck her down: it was her own card, a jar or a leak. Her shell is dug in, and nobody stands over it.
  const alone = !won && (last?.by ?? null) === null;
  const difficulty = store.currentSession()?.runKept()?.difficulty ?? store.lastDifficulty;
  const deck = o?.run.deck ?? [], relics = o?.run.relics ?? [];
  const foes = last?.foes ?? [], ground = groundOf({ enemies: foes.map((enemy) => ({ enemy })) } as never);
  const figures = won ? victor(last) : [...down(last?.worn === true), ...(last?.stood ?? []).map(({ foe, kin, pose }) => beast(foe, kin, pose))], cards = pilesOf(deck).flatMap(({ card, n }) => Array.from({ length: n }, () => card));
  const edge = (phone ? 8 : 26) * u, margin = (phone ? 14 : 56) * u, run = tally === null || (tally.bouts ?? []).length === 0 ? null : runOf(tally, won ? null : { by: last?.by?.foe ?? null, worn: last?.worn === true }, phone, u, box.size.w - (phone ? KEEP_WIDE : 0), margin, low);
  const x = (phone ? 424 : 640) * u, high = box.size.h - 2 * edge - (run === null ? 0 : run.high + (phone ? 4 : 14) * u), wide = x - margin - (phone ? 12 : 34) * u, name = won ? "Won" : (last?.by?.name ?? last?.fight ?? "Dead");
  const byRun = phone && run !== null, keeps = <KeepRun labels={{ keep: "Keep this run", open: phone ? "See this run" : "Look at this run" }} style={KEEP} box={KEEP_BOX} />;
  return (
    <div className="m-page m-end" data-region="ending" data-form={box.form} style={{ ...sized(box), ["--high" as string]: `${edge + high}px`, ["--wide" as string]: `${wide}px` }}>
      <Picture picture={alone ? "page/lost" : undefined} figures={figures} field={alone ? "gold" : fieldOf(ground)} ground={ground} at={{ x, y: edge, w: box.size.w - x - edge, h: high }} k={phone ? 0.5 : 1} clear={(phone ? 12 : 40) * u} stand={(of, room) => (!won ? <Fallen her={of.find((f) => f.of === "her")} foes={of.filter((f) => f.of !== "her")} dead={last?.fell == null ? undefined : (row) => lying(last.fell!.foe, last.fell!.kin, row)} room={room} /> : <Beaten her={of.find((f) => f.of === "her")} loy={of.find((f) => f.of === "loy")} lies={last?.went !== true} room={room} />)} />
      <div ref={side} className="m-end-side" data-asked={asked || undefined} data-low={low ? "" : undefined}>
        <section className="m-end-how">
          <div className="m-end-top">
            <Trumpet className="m-way" />
            {phone && <Undo />}
            {!byRun && keeps}
            <button type="button" data-control="rules" className="m-way m-end-rules" onClick={() => openWiki()}>Wiki</button>
          </div>
          {!won && last !== null && <p className="m-end-by">{alone ? "Died fighting" : "Killed by"}</p>}
          <Name of={name} wide={wide} most={phone ? 34 : 92 * u} least={phone ? 24 : 46 * u} />
          <p className="m-where">{lineOf(won, last, o === null ? "" : `${howFar(o, { one: "stop", many: "stops" })} of ${ACTS[game.content.acts.length] ?? game.content.acts.length}`)}</p>
          <EndLine />
          {brought !== null && <p className="m-where" data-region="brought">{brought.name} is yours: you can begin your next run in it.</p>}
        </section>
        {tally !== null && <p className="m-sum" data-region="beat">{sumOf(tally)} {tally.blow.n > 0 && <span>{hardestOf(tally.blow, featsOf(props.model))}</span>}</p>}
        <section className="m-end-deck">
          <button type="button" className="m-initials" data-control="deck" aria-label={`${deck.length} cards`} onClick={() => props.send({ kind: "drawer", open: "deck" })}>
            <span>{deck.length} cards</span>
            {cards.map((card, i) => { const next = cards[i + 1]; return <i key={i} data-kind={card.type} data-same={(next?.type === card.type && next.cost === card.cost) || undefined}>{card.cost ?? ""}</i>; })}
          </button>
          {relics.length > 0 && <div className="m-kept" style={{ ["--n" as string]: relics.length }}>{relics.map((r) => <Kept key={r.relic} id={r.relic} name={r.name} says={r.text} />)}</div>}
        </section>
        {/* Its answer stands where the deck and the sum were. On a phone the question, and then the way to see it, stand in the row with the ways on. */}
        {lost !== null && (asked ? <Why lost={lost}>{!phone && <ShowMe lost={lost} />}</Why> : !phone && <p className="m-ask"><AskWhy lost={lost} /></p>)}
        <nav>
          {/* A run lost on Regular can be taken back: its button stands with the ways on, and on a phone, where that row is full, over them by the rules. */}
          {/* How hard is chosen here, with no page between (the owner, 2026-12-24): the one just played first. */}
          {[difficulty, ...DIFFICULTIES.filter((d) => d !== difficulty)].map((d, i) => <Next key={d} on={d} send={props.send} main={i === 0} />)}
          <button type="button" data-control="to-title" data-move-on="title" className="m-way" onClick={() => props.send({ kind: "title" })}>Title</button>
          {!phone && <Undo />}
          {lost !== null && phone && (asked ? <ShowMe lost={lost} /> : <AskWhy lost={lost} />)}
        </nav>
      </div>
      {/* On a phone that row has no room for it, and it stands at the end of the run itself, where one is drawn. */}
      {byRun && <div className="m-end-keep">{keeps}</div>}
      {run !== null && tally !== null && <Run run={run} draws={!props.under} hardest={hardestOf(tally.blow, featsOf(props.model))} />}
    </div>
  );
}
/** The next run on a difficulty: at once, or by the hooks for whoever has a shell there beside her own (shells.tsx). */
function Next(props: Pick<Props, "send"> & { readonly on: Difficulty; readonly main: boolean }) {
  const { on, main, send } = props, className = main ? "m-way m-main" : "m-way", says = DIFFICULTY_NAME[on];
  if ((useStore().dealsNow()?.offered.length ?? 0) === 0) return <AgainButton label="New run" difficulty={on} send={send} className={className}>{says}</AgainButton>;
  return <TipButton words={{ title: "New run", line: `Pick a shell for a new run on ${says}.` }} data-control="again" data-move-on="new-run" className={className} onClick={() => send({ kind: "newRunPage", difficulty: on })}>{says}</TipButton>;
}
/** Of how many acts, as the line before it counts them. */
const ACTS = ["", "one", "two", "three", "four"];

/** How long a word stands in the display letter, in em. */
const longOf = (word: string): number => [...word].reduce((n, c) => n + (/[MWmw]/.test(c) ? 0.95 : /[A-Z]/.test(c) ? 0.66 : /[fijlrt',\- ]/.test(c) ? 0.33 : 0.6), 0);
/** Whose leaf it is, as large as its room takes the name with a letter's room after it: on one line, or on two beside a taller initial. */
function Name(props: { readonly of: string; readonly wide: number; readonly most: number; readonly least: number }) {
  const { of, wide, most, least } = props, words = of.split(" "), as = (long: number, more: number): number => Math.min(most, wide / (long + more)), one = as(longOf(of), 1);
  if (one >= least || words.length === 1) return <h1 style={nameAt(one)}>{of}</h1>;
  return <h1 data-lines="2" style={nameAt(Math.min(1.3 * least, as(Math.min(...words.map((_, i) => Math.max(longOf(words.slice(0, i + 1).join(" ")), longOf(words.slice(i + 1).join(" "))))), 2)))}>{of}</h1>;
}

/** So large, or a share of it where its column is tight (style.ts). */
const nameAt = (px: number): CSSProperties => ({ fontSize: `calc(var(--name, 1) * ${px}px)` });

/** What happened: how far along the road, on which turn, and the blow it was. */
export function lineOf(won: boolean, last: Last | null, far: string): string {
  if (last === null) return won ? "" : `You died ${far}.`;
  const { by, turn } = last;
  if (won) return `${PEOPLE.loy.name} ${last.went ? "walked out" : "fell"} on turn\u00a0${turn}.`;
  // Whose blow it was, or whose fight, stands over the line.
  return `You died ${far}, on turn\u00a0${turn}.${by === null || by.move === null ? "" : ` The last blow: ${by.move}${by.blow === null ? "" : `, for\u00a0${by.blow.n}`}.${by.blow === null || by.blow.shell === 0 ? "" : ` Your Shell stopped\u00a0${by.blow.shell}.`}`}`;
}

/** She on her feet, and Loy, out of his last shell (beaten.tsx). */
const victor = (last: Last | null): readonly Stands[] => [...painted("her", "hero/idle"), ...(last === null ? [] : painted("loy", "foe/loy/walks").map((loy) => ({ ...loy, tall: loy.tall * tallOf("loy") })))];
/** She on the ground, as the fight left her: in what Shell she wore, mostly none. */
const down = (worn: boolean): readonly Stands[] => painted("her", worn ? "hero/down" : "hero/soft-down");

const some = (n: number, one: string, many = `${one}s`): readonly string[] => (n > 0 ? [`${n} ${n === 1 ? one : many}`] : []);
/** What the run comes to, in a line: nothing there was none of. */
const sumOf = (t: Tally): string => `${[...(t.fights === 0 ? ["No fight won"] : some(t.fights, "fight won", "fights won")), ...some(t.turns, "turn"), ...some(t.moults, "moult"), ...some(t.might, "Might at once", "Might at once")].join(", ")}.`;
/** The hardest blow, and the one there is to beat. */
function hardestOf(blow: Blow, { best, was }: ReturnType<typeof featsOf>): string {
  const beat = was.n === 0 ? "" : blow.n < best.n ? ` Your hardest is\u00a0${best.n}${withCard(best)}.` : was.n < blow.n ? ` Your hardest before:\u00a0${was.n}.` : "";
  return `Hardest blow ${blow.n}${withCard(blow)}.${beat}`;
}

/** ", with Drag One Over+", or nothing for a blow no card struck. */
const withCard = ({ card }: Blow): string => {
  const name = card === null ? undefined : game.content.cards[card.id]?.name;
  return name === undefined ? "" : `, with ${name}${card!.tier > 0 ? "+" : ""}`;
};

type Card = Observation["run"]["deck"][number];
const KINDS = ["attack", "skill", "habit"];
/** The deck in few rows: the same card once with how many there were of it; blows first, then by what they cost. */
function pilesOf(deck: readonly Card[]): readonly { readonly card: Card; readonly n: number }[] {
  const piles = new Map<string, { readonly card: Card; n: number }>();
  for (const card of deck) {
    const pile = piles.get(`${card.card} ${card.tier}`);
    if (pile === undefined) piles.set(`${card.card} ${card.tier}`, { card, n: 1 });
    else pile.n++;
  }
  const kind = (c: Card): number => (KINDS.indexOf(c.type) + KINDS.length + 1) % (KINDS.length + 1);
  return [...piles.values()].sort((a, b) => kind(a.card) - kind(b.card) || (a.card.cost ?? 9) - (b.card.cost ?? 9) || a.card.name.localeCompare(b.card.name));
}

function Kept(props: { readonly id: string; readonly name: string; readonly says: string }) {
  const tip = useTipOn({ title: props.name, line: props.says }, props.says, { page: `r:${props.id}` });
  return <span {...tip} role="img" aria-label={`${props.name}: ${props.says}`} className="m-thing"><Art artKey={`relic/${props.id}`} w={44} h={44} fit="contain" /></span>;
}

