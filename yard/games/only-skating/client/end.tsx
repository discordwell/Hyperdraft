// The end of a run, in words both forms draw (views.tsx `Ending`, phone/pages.tsx `PhoneEnding`): what she did, what it
// does to his wins in a row, how close a lost run was, and after a win on Hard the boards Wheels has for the next one.
//
// The biggest landing and what stood as she fell are counted here as the run is played (slice.tsx `onStep`) and kept in
// the save beside the ending, since core's last page holds the run and no fight. What he has done over his runs is kept
// by this browser under the game's own key, as the shell keeps his last runs (session/past.ts); it is never sent.

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import type { GameEvent } from "../../../packages/core/src/index.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Block, Committed, Send } from "../../../packages/shell/src/game.ts";
import type { RunSaid } from "../../../packages/shell/src/session/past.ts";
import type { DesignBox } from "../../../packages/shell/src/layout/screens.ts";
import { AgainButton, ChooseButton, QUIET, useEndingOffer } from "../../../packages/shell/src/ui/Again.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { DealOffer, DealWall } from "../../../packages/shell/src/ui/Deals.tsx";
import { FoePicture } from "../../../packages/shell/src/ui/Foe.tsx";
import { EndLine } from "../../../packages/shell/src/ui/Past.tsx";
import { isBlock } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { game } from "../content/index.ts";
import { Meant, ON_HARD } from "./skin/boards.tsx";
import { cardLanding } from "./playback.ts";
import type { EndingKey, Shape, SkateObs } from "./shape.tsx";
import { mechOf } from "./shape.tsx";
import { LINE, LINE_EV } from "../mechanics/types.ts";
import { scenePictureKey } from "./slice.tsx";
import { whole } from "./sum.tsx";
import { keep, mostly, wheelsSays } from "./wheels.ts";
import { Did } from "./did.tsx";
import { BoardLies, boardLies } from "./skin/board-lies.tsx";
import { paceOf, usePaceVars } from "./pace.ts";

/** The run's biggest landing: what it dealt, and the foe it is told by with that foe's most health: the most of a foe it felled, or the one it was landed on. */
export type Best = { readonly deals: number; readonly on: string; readonly of: number };
/** The boss she fell to: what it had left, of its most; `held` for Velvet at 1, whose holder never came out; `line`, what the line she still held would have dealt it. */
export type Left = { readonly name: string; readonly hp: number; readonly of: number; readonly held: boolean; readonly line: number };

/** A case's tier on the pack. */
const tierOf = (id: string): string | undefined => (game.content.cases as Readonly<Record<string, { readonly tier?: string } | undefined>>)[id]?.tier;

type Step = Pick<Committed<Shape>, "key" | "before" | "after" | "shown">;

const flat = (xs: readonly (GameEvent | Block<GameEvent>)[]): GameEvent[] => xs.flatMap((x) => (isBlock(x) ? flat(x.children) : [x]));

/** The run's biggest landing, this step's counted in: the line landed as her turn ended, or by a card in the middle of it. */
export function bestOf(step: Step, was: Best | null): Best | null {
  const b = step.before.screen;
  if (b.view !== "encounter") return was;
  const told = (l: { readonly deals: number; readonly fells: readonly number[] }, foe: number): Best => {
    const felled = b.enemies.filter((e) => l.fells.includes(e.uid as number)).sort((x, y) => y.maxHp - x.maxHp)[0];
    const on = felled ?? b.enemies.find((e) => (e.uid as number) === foe);
    return { deals: l.deals, on: on?.name ?? "", of: on?.maxHp ?? 0 };
  };
  const m = /^endTurn:land:(\d+)$/.exec(step.key as string);
  const ended = m === null ? undefined : mechOf(step.before)?.line.lands.find((l) => l.foe === Number(m[1]));
  const own = flat(step.shown).flatMap((e) => {
    const landing = cardLanding(e)?.landing;
    return landing === undefined || e.e !== "mech" ? [] : [told(landing, (e.about?.foe as number | undefined) ?? 0)];
  });
  const all = [...(ended === undefined ? [] : [told(ended.landing, ended.foe)]), ...own];
  return all.reduce<Best | null>((best, x) => (x.deals > (best?.deals ?? 0) ? x : best), was);
}

/** The boss who stood as a run was lost, with what it had left after the step that lost it; null where no boss stood. */
export function leftOf(step: Step): Left | null {
  const b = step.before.screen;
  const a = step.after.screen;
  if (b.view !== "encounter" || a.view !== "over" || a.result === "won") return null;
  const lands = (step.key as string).startsWith("endTurn:land:") ? [] : (mechOf(step.before)?.line.lands ?? []);
  const hp = new Map(b.enemies.map((e) => [e.uid as number, { name: e.name, hp: e.hp, of: e.maxHp, line: lands.find((l) => l.foe === (e.uid as number))?.landing.deals ?? 0 }]));
  for (const e of flat(step.shown)) if (e.e === "hp" && e.unit.unit === "enemy") {
    const x = hp.get(e.unit.uid as number);
    if (x !== undefined) x.hp = e.after;
  }
  const boss = [...hp.values()].filter((x) => x.hp > 0).sort((x, y) => y.of - x.of)[0];
  return boss === undefined || tierOf(String(b.case.id)) !== "boss" ? null : { ...boss, held: boss.hp === 1 && boss.of > 1 && b.enemies.some((e) => e.name === boss.name && e.hp === 1) };
}

// Read back from a save, each part checked.
const part = (raw: unknown, key: string): Readonly<Record<string, unknown>> | null => {
  const x = typeof raw === "object" && raw !== null ? (raw as Readonly<Record<string, unknown>>)[key] : null;
  return typeof x === "object" && x !== null ? (x as Readonly<Record<string, unknown>>) : null;
};
export function bestRead(raw: unknown): Best | null {
  const x = part(raw, "best");
  return typeof x?.["deals"] === "number" && typeof x["on"] === "string" ? { deals: x["deals"], on: x["on"], of: typeof x["of"] === "number" ? x["of"] : 0 } : null;
}
export function leftRead(raw: unknown): Left | null {
  const x = part(raw, "left");
  return typeof x?.["name"] === "string" && typeof x["hp"] === "number" && typeof x["of"] === "number" ? { name: x["name"], hp: x["hp"], of: x["of"], held: x["held"] === true, line: typeof x["line"] === "number" ? x["line"] : 0 } : null;
}

/** The blow that took her last health, as a lost step's own log has it: the act it fell in, and what the line said just before it. */
type Blow = { readonly act: string | null; readonly said: string | null; readonly by: Extract<GameEvent, { readonly e: "hp" }>["by"] };
function lastBlow(shown: readonly (GameEvent | Block<GameEvent>)[]): Blow | null {
  let blow: Blow | null = null;
  const walk = (xs: readonly (GameEvent | Block<GameEvent>)[], act: string | null): void => {
    let said: string | null = null;
    for (const x of xs) {
      if (isBlock(x)) walk(x.children, x.block === "enemyAct" ? x.label : act);
      else if (x.e === "mech" && x.by === LINE) said = x.ev;
      else if (x.e === "hp" && x.unit.unit === "player") blow = x.after <= 0 ? { act, said, by: x.by } : null;
    }
  };
  walk(shown, null);
  return blow;
}

/** What took her last health where it was no foe's own act, by what the line said as it fell. */
const BLOWS: Readonly<Record<string, string>> = { [LINE_EV.rode]: "Closing in", [LINE_EV.closedIn]: "Closing in", [LINE_EV.heldLanded]: "Dead Hang", [LINE_EV.wipedOut]: "The pavement" };

/** Where a run stands, and on a lost one what beat it: whoever's blow took her last health. */
export function runSaid(o: SkateObs, end: Committed<Shape> | null): RunSaid {
  const where = `in Act ${o.run.act}`;
  const b = end?.before.screen;
  const blow = end === null ? null : lastBlow(end.shown);
  if (b?.view !== "encounter" || blow === null) return { where, by: null };
  const { enemies, cards, relics } = game.content;
  if (blow.act !== null) {
    const id = b.enemies.find((e) => enemies[e.enemy]?.name === blow.act)?.enemy ?? Object.entries(enemies).find(([, d]) => d.name === blow.act)?.[0];
    return { where, by: { name: blow.act, foe: id === undefined ? null : String(id) } };
  }
  // They close in together: the biggest of them stands for the lot.
  const front = [...b.enemies].filter((e) => e.hp > 0).sort((x, y) => y.maxHp - x.maxHp)[0];
  const own = blow.by?.src === "card" ? o.run.deck.find((c) => c.uid === (blow.by as { readonly card: unknown }).card)?.card : undefined;
  const name = own !== undefined ? cards[own as keyof typeof cards]?.name : blow.by?.src === "relic" ? relics[blow.by.relic as keyof typeof relics]?.name : BLOWS[blow.said ?? ""];
  return { where, by: name === undefined ? null : { name, foe: name === BLOWS[LINE_EV.rode] && front !== undefined ? String(front.enemy) : null } };
}

// ---- the two endings ------------------------------------------------------------------------------------------------------

/** What this browser has seen him win, by id; it held more once, and those stay in it unread. */
const DONE_KEY = "yard.only-skating.done";
const ENDING_ID: Readonly<Record<EndingKey, string>> = { "a4-free": "free", "a4-down": "down" };
function readDone(): readonly string[] {
  try {
    const x: unknown = JSON.parse(localStorage.getItem(DONE_KEY) ?? "[]");
    return Array.isArray(x) ? x.filter((i): i is string => typeof i === "string") : [];
  } catch {
    return [];
  }
}
function writeDone(ids: readonly string[]): void {
  try {
    localStorage.setItem(DONE_KEY, JSON.stringify(ids));
  } catch {
    // No storage: the page says it from this run alone.
  }
}

/**
 * Whether the gods' mark still burns in the picture of this ending: over Velvet's empty hand, on the way down they fell
 * for, until he has seen the run where the signs go out. It is all that says there is another.
 */
export const markBurns = (ending: EndingKey | null, seen: readonly string[]): boolean => ending === "a4-down" && !seen.includes(ENDING_ID["a4-free"]);

/** Those he has seen as this page came up; this one is put among them. */
function useSeenEndings(ending: EndingKey | null): readonly string[] {
  const [seen] = useState(readDone);
  const id = ending === null ? null : ENDING_ID[ending];
  useEffect(() => {
    if (id !== null && !seen.includes(id)) writeDone([...seen, id]);
  }, [seen, id]);
  return seen;
}

/** The title of the ending a won run played. */
function EndingTitle(props: { readonly title: string; readonly ending: EndingKey; readonly size: string }) {
  return (
    <p data-ending={props.ending} className="display" style={{ ...P, fontSize: props.size, color: BRASS }}>
      {props.title}
    </p>
  );
}

const P: CSSProperties = { margin: 0, textWrap: "balance" };
const BRASS = "var(--game-brass, var(--hot))";
const many = (n: number, one: string): string => `${n} ${one}${n === 1 ? "" : "s"}`;
/** "The Receiver" inside a sentence. */
const inside = (name: string): string => name.replace(/^The /, "the ");

/** The ending's one press to the next run, won or lost; ui/Again.tsx says the difficulty after it. */
export const AGAIN_WORDS = "Drop in again";

/** Which of its pictures a won ending's page keeps beside its words. */
const KEPT: Readonly<Record<EndingKey, number>> = { "a4-down": 2, "a4-free": 3 };

type EndModel = { readonly obs: SkateObs | null; readonly best?: Best | null; readonly left?: Left | null; readonly ending?: EndingKey | null; readonly hindsight?: string | null };

/**
 * The end of a run on both forms: its picture at the left, the words and the ways on at the right. A won run keeps the
 * picture its ending closes on; a lost one shows the place she fell in with what beat her standing in it, and how close
 * it was. `said`: the act's loss line; `where`: how far she got; `named`: the ending's title.
 */
export function EndingPage(props: { readonly model: EndModel; readonly send: Send<Shape>; readonly box: DesignBox; readonly plate: string; readonly said: { readonly by: string; readonly text: string } | null; readonly named: string | null; readonly where: string | null }) {
  const { obs: o, best = null, left = null, ending = null } = props.model;
  const phone = props.box.form === "phone";
  const offers = useEndingOffer(o?.screen.view === "over" && o.screen.result === "won", o?.run.difficulty ?? "regular");
  const seen = useSeenEndings(o?.screen.view === "over" ? ending : null);
  if (o?.screen.view !== "over") return null;
  const won = o.screen.result === "won";
  if (offers) return <WonPage o={o} best={best} seen={seen} ending={ending} named={props.named} send={props.send} box={props.box} plate={props.plate} />;
  if (!won) return <LostPage o={o} best={best} left={left} hindsight={props.model.hindsight ?? null} said={props.said} where={props.where} send={props.send} box={props.box} plate={props.plate} />;
  const w = Math.round(props.box.size.w * (phone ? 0.42 : 0.48));
  const gap = phone ? 6 : 14;
  return (
    <div data-region="ending-page" style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", gap: phone ? 16 : 56, width: "100%", minWidth: 0 }}>
      <EndPicture art={ending === null ? props.plate : scenePictureKey(ending, KEPT[ending])} w={w} burns={markBurns(ending, seen)} />
      <div className="col" style={{ alignItems: "flex-start", gap, minWidth: 0, flex: "0 1 auto", maxWidth: Math.round(props.box.size.w * (phone ? 0.5 : 0.41)) }}>
        <h1 style={{ margin: 0, fontSize: phone ? 34 : 64, lineHeight: 1 }}>You won</h1>
        {props.named !== null && ending !== null && <EndingTitle title={props.named} ending={ending} size={phone ? "var(--fs-lg)" : "var(--fs-xl)"} />}
        <RunDid o={o} best={best} phone={phone} />
        <EndLine style={{ ...P, fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)" }} />
        <p style={{ ...P, fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)" }}>{ON_HARD}</p>
        <div className="row" style={{ gap: phone ? 8 : 12, flexWrap: "wrap", marginTop: phone ? 2 : 12 }}>
          <AgainButton label={AGAIN_WORDS} difficulty={o.run.difficulty} send={props.send} />
          <ChooseButton send={props.send} />
          <TitleButton send={props.send} />
        </div>
      </div>
    </div>
  );
}

type LostProps = { readonly o: SkateObs; readonly best: Best | null; readonly left: Left | null; readonly hindsight: string | null; readonly said: { readonly by: string; readonly text: string } | null; readonly where: string | null; readonly send: Send<Shape>; readonly box: DesignBox; readonly plate: string };

/**
 * A run lost. The place she fell in, from the page's top to its foot, whoever beat her standing in it and her board
 * rolling in to lie before him; beside it how close it was, the one press to the next run, which stands from the first
 * frame, and what the run was, small (did.tsx).
 */
function LostPage(props: LostProps) {
  const { o, best } = props, phone = props.box.form === "phone", { w } = props.box.size;
  const edge = phone ? 10 : 52, room = Math.round(w * (phone ? 0.56 : 0.39)) - edge;
  const small: CSSProperties = { ...P, fontSize: phone ? "var(--fs-sm)" : "var(--fs-md)", color: "var(--game-pearl)" };
  return (
    <div data-region="ending-page" style={{ position: "absolute", inset: 0 }}>
      <LostPicture art={props.plate} w={Math.round(w * (phone ? 0.42 : 0.58))} h={props.box.size.h} />
      <div style={{ position: "absolute", right: edge, width: room, top: phone ? 8 : 64, bottom: phone ? 6 : 52, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: phone ? 4 : 12 }}>
        <h1 style={{ ...P, fontSize: phone ? 44 : 110, lineHeight: 0.95 }}>You lost</h1>
        <Close left={props.left} phone={phone} />
        {props.hindsight !== null && (
          <p data-region="hindsight" style={{ ...P, fontSize: phone ? "var(--fs-md)" : "var(--fs-xl)", color: BRASS }}>
            {props.hindsight}
          </p>
        )}
        <div className="row" style={{ alignItems: "center", gap: phone ? 6 : 12, flexWrap: "wrap", marginBlock: phone ? 2 : 14 }}>
          <AgainButton label={AGAIN_WORDS} difficulty={o.run.difficulty} send={props.send} style={{ width: phone ? 208 : 460, height: phone ? 44 : 84, padding: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", background: "var(--game-bone)", color: "var(--game-ink)", border: "none", fontSize: phone ? 18 : 40, lineHeight: 1, whiteSpace: "nowrap" }} />
          <ChooseButton send={props.send} style={QUIET} />
          <TitleButton send={props.send} />
        </div>
        {props.said !== null && (
          <div data-loss-act={o.run.act}>
            <Captions lines={[{ by: props.said.by, text: props.said.text }]} words="story" />
          </div>
        )}
        {props.where !== null && (
          <p data-loss-where style={small}>
            {props.where}
          </p>
        )}
        {best !== null && best.deals > 0 && (
          <p data-region="biggest-landing" style={small}>
            Your biggest landing: <b className="display" style={{ fontSize: "1.5em", lineHeight: 1, color: BRASS }}>{whole(best.deals)}</b>
            {best.on === "" ? "" : ` on ${inside(best.on)}`}
          </p>
        )}
        <EndLine style={small} />
        <div style={{ marginTop: "auto" }}>
          <Did o={o} phone={phone} width={room} />
        </div>
      </div>
    </div>
  );
}

/** The place she fell in, running out into the page's dark: he who beat her, his shadow towards where she was, and her board. */
function LostPicture(props: { readonly art: string; readonly w: number; readonly h: number }) {
  const { w, h } = props, pace = paceOf(useSnap().shell.settings), store = useStore();
  usePaceVars();
  const by = store.ended()?.by?.foe ?? null, tall = Math.round(Math.min(h * 0.86, w * 0.8)), ground = Math.round(h * 0.07);
  const out = "linear-gradient(90deg, var(--game-ink) 72%, transparent)";
  return (
    <div data-region="ending-picture" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden", pointerEvents: "none", maskImage: out, WebkitMaskImage: out }}>
      <style>{boardLies(store.clock.frozen() ? 0 : pace)}</style>
      <Art artKey={props.art} w={w} h={h} fit="cover" />
      <span style={{ position: "absolute", inset: 0, background: "linear-gradient(0deg, var(--game-ink), transparent 60%)", opacity: 0.8 }} />
      {by !== null && (
        <div data-region="end-picture" style={{ position: "absolute", left: Math.round(w * 0.58 - tall / 2), bottom: ground - Math.round(tall * 0.09) }}>
          <span style={{ position: "absolute", right: "38%", bottom: tall * 0.04, width: tall * 1.1, height: tall * 0.12, background: "radial-gradient(closest-side at 72% 50%, var(--game-ink), transparent)" }} />
          <FoePicture foe={by} px={tall} />
        </div>
      )}
      <div style={{ position: "absolute", left: w * 0.06, bottom: ground * 0.4 }}>
        <BoardLies w={Math.round(w * 0.32)} />
      </div>
    </div>
  );
}

/**
 * How the page comes: she rolls in with her cart, the three come off it one after the other, a sixth of a second apart,
 * and the board just won on has its paint scraped off where it hangs. Nothing that is pressed moves: only what is drawn on it.
 */
const COMES = (won: string | null): string => `
@keyframes wheels-in { from { transform: translateX(-110%); } }
@keyframes board-off { from { transform: translate(-60%, -150%) rotate(-64deg) scale(.3); opacity: 0; } 30% { opacity: 1; } }
@keyframes board-told { from { opacity: 0; } }
@keyframes scraped { from { stroke-dashoffset: 125; } to { stroke-dashoffset: 0; } }
[data-region="won-page"] .wheels-cart { animation: wheels-in 620ms cubic-bezier(.15,.7,.3,1) backwards; }
${[0, 1, 2].map((i) => `[data-region="won-page"] [data-region="deals"] > :nth-child(${i + 1}) { & svg { animation: board-off 380ms cubic-bezier(.2,1.25,.4,1) ${480 + i * 167}ms backwards; } & .board-name, & .board-says { animation: board-told 200ms ease-out ${700 + i * 167}ms backwards; } }`).join("\n")}
${won === null ? "" : `[data-region="won-page"] [data-deal-mark="${won}"] [data-scraped] path { stroke-dasharray: 125; animation: scraped 520ms ease-in 1200ms backwards; }`}
`;

/** A run won on Hard: what it was, and Wheels with three boards for the next one. Her words are the page's own; the boards are `boards.tsx`'s. */
function WonPage(props: { readonly o: SkateObs; readonly best: Best | null; readonly seen: readonly string[]; readonly ending: EndingKey | null; readonly named: string | null; readonly send: Send<Shape>; readonly box: DesignBox; readonly plate: string }) {
  const { shell } = useSnap();
  const store = useStore();
  const { o, best, ending, seen, send } = props;
  const phone = props.box.form === "phone";
  const board = store.deal();
  const tally = o.tally ?? null;
  const cards = o.run.deck.length;
  // What she says is of the run as it ended: it stands while the page does.
  const [says] = useState(() => wheelsSays({ board: board?.id ?? null, wall: store.dealsNow()?.wall ?? [], tally, best, cards, hp: o.run.hp, maxHp: o.run.maxHp }));
  useState(() => board !== null && keep(board.id, { deals: best?.deals ?? 0, on: best?.on ?? "", cards, kind: mostly(tally)?.kind ?? null }));
  const tall = phone ? 82 : 170;
  const title = (
    <>
      <h1 style={{ margin: 0, fontSize: phone ? 32 : 64, lineHeight: 1, textWrap: "balance" }}>{board === null ? "You won" : `You won on ${board.name}`}</h1>
      {props.named !== null && ending !== null && <EndingTitle title={props.named} ending={ending} size={phone ? "var(--fs-md)" : "var(--fs-xl)"} />}
    </>
  );
  const wall = <DealWall met={says.meant} />;
  const wheels = (
    <div className="row" data-region="wheels" style={{ gap: phone ? 12 : 24, flexWrap: "nowrap", alignItems: "center", flex: "none", height: tall }}>
      {/* She and her cart fill the lower two thirds of their picture. */}
      <div className="wheels-cart" style={{ position: "relative", flex: "none", height: tall, width: Math.round(tall * 1.28) }}>
        <span style={{ position: "absolute", left: 0, bottom: Math.round(tall * -0.05) }}>
          <Art artKey="char/mentor/idle" w={Math.round(tall * 1.28)} h={Math.round(tall * 1.57)} fit="contain" />
        </span>
      </div>
      <div className="col" style={{ gap: phone ? 4 : 0, alignItems: "flex-start", flex: "1 1 0", minWidth: 0 }}>
        {phone && <RunDid o={o} best={best} phone />}
        {/* On a phone the ways on take their whole row, so her wall hangs here. */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, alignSelf: "stretch" }}>
          <p data-region="wheels-says" style={{ ...P, flex: "1 1 0", minWidth: 0, fontStyle: "italic", fontSize: phone ? 18 : 30, lineHeight: phone ? 1.1 : undefined }}>{says.line !== null && `\u201c${says.line}\u201d`}</p>
          {phone && <span style={{ flex: "none" }}>{wall}</span>}
        </div>
      </div>
    </div>
  );
  const ways = (
    <div className="row" style={{ gap: phone ? 8 : 12, alignItems: "center", alignSelf: "stretch", marginTop: "auto" }}>
      <AgainButton label={AGAIN_WORDS} difficulty={o.run.difficulty} send={send} noDeal style={QUIET} />
      <ChooseButton send={send} deals={false} />
      <TitleButton send={send} />
      {!phone && <span style={{ marginLeft: "auto" }}>{wall}</span>}
    </div>
  );
  return (
    <div data-region="won-page" className="col" style={{ position: "absolute", inset: 0, boxSizing: "border-box", alignItems: "stretch", gap: phone ? 6 : 14, padding: phone ? "8px 14px" : "36px 60px" }}>
      {!store.clock.frozen() && levelOf(shell.settings.motion) !== "off" && <style>{COMES(board?.id ?? null)}</style>}
      {phone ? (
        // Clear of the rules' button, which hangs over the page's corner.
        <div className="row" style={{ gap: "0 14px", alignItems: "baseline", paddingRight: 104 }}>
          {title}
          <EndLine style={{ ...P, fontSize: "var(--fs-md)", marginLeft: "auto" }} />
        </div>
      ) : (
        <div className="row" style={{ gap: 52, alignItems: "center", flexWrap: "nowrap" }}>
          <EndPicture art={ending === null ? props.plate : scenePictureKey(ending, KEPT[ending])} w={560} burns={markBurns(ending, seen)} />
          {/* A long name takes a second row beside the picture, and never the room under it: the boards lie there. */}
          <div className="col" style={{ alignItems: "flex-start", gap: 12, flex: "1 1 0", minWidth: 0 }}>
            {title}
            <RunDid o={o} best={best} phone={false} />
            <EndLine style={{ ...P, fontSize: "var(--fs-lg)" }} />
          </div>
        </div>
      )}
      {wheels}
      <Meant.Provider value={says.meant}>
        <DealOffer send={send} none={false} first={says.meant} style={{ gap: phone ? 18 : 44, justifyContent: "space-between" }} />
      </Meant.Provider>
      {ways}
    </div>
  );
}

function TitleButton(props: { readonly send: Send<Shape> }) {
  return (
    <TipButton words={{ title: "Title", line: "Back to the title." }} data-control="to-title" data-move-on="title" onClick={() => props.send({ kind: "title" })} style={QUIET}>
      TITLE
    </TipButton>
  );
}

/** Where the Catch's sign stands in the picture the plain ending closes on, off the end of Velvet's empty hand (skin/endings.ts `rolling`), in shares of it. */
const MARK = { x: 0.88, y: 0.615 } as const;

/** A won ending's picture in a frame. */
function EndPicture(props: { readonly art: string; readonly w: number; readonly burns?: boolean }) {
  const { shell } = useSnap();
  const store = useStore();
  const moves = !store.clock.frozen() && levelOf(shell.settings.motion) !== "off";
  const { w } = props;
  const h = Math.round((w * 9) / 16);
  return (
    <div data-region="end-picture" aria-hidden="true" style={{ position: "relative", width: w, height: h, flex: "none", overflow: "hidden", border: "2px solid var(--line)", boxShadow: "0 10px 30px var(--shadow)" }}>
      <Art artKey={props.art} w={w} h={h} fit="cover" />
      {props.burns === true && <span data-mark-burns="" className="end-mark" style={{ position: "absolute", left: w * MARK.x - h * 0.16, top: h * MARK.y - h * 0.16, width: h * 0.32, height: h * 0.32, background: "radial-gradient(closest-side, var(--game-uv), transparent)", mixBlendMode: "screen", opacity: 0.7, ...(moves ? { animation: "end-mark 1.9s ease-in-out infinite alternate" } : {}) }} />}
      {props.burns === true && moves && <style>{"@keyframes end-mark { from { opacity: .12; } to { opacity: .95; } }"}</style>}
    </div>
  );
}

/** How close a lost fight was: a boss by what it had left, on its bar; any other foe by its name. */
function Close(props: { readonly left: Left | null; readonly phone: boolean }) {
  useSnap();
  const by = useStore().ended()?.by ?? null;
  const { left, phone } = props;
  const says = left !== null ? leftWords(left) : by === null ? null : `${by.name} beat you.`;
  if (says === null) return null;
  return (
    <div data-region="beaten" className="col" style={{ alignItems: "flex-start", gap: 6 }}>
      <p style={{ ...P, fontSize: phone ? "var(--fs-md)" : "var(--fs-xl)" }}>{says}</p>
      {left !== null && !left.held && (
        <span aria-hidden="true" style={{ display: "block", width: phone ? 200 : 380, height: phone ? 8 : 12, border: "1px solid var(--line)", background: "var(--back)" }}>
          <span style={{ display: "block", height: "100%", width: `${Math.max(1, (100 * left.hp) / left.of)}%`, background: "var(--hp-boss)" }} />
        </span>
      )}
      {/* A line is one blow: how close she was is the one she was still holding. */}
      {left !== null && heldWords(left) !== null && (
        <p data-region="unlanded" style={{ ...P, fontSize: phone ? "var(--fs-md)" : "var(--fs-xl)", color: BRASS }}>
          {heldWords(left)}
        </p>
      )}
    </div>
  );
}

/** The line she fell with, where it was worth something: one that wins it says so, and a small one is left out. */
export const heldWords = (l: Left): string | null => (l.held || l.line * 4 < l.hp ? null : l.line >= l.hp ? `You were holding ${whole(l.line)}. That wins it.` : `You were holding ${whole(l.line)}.`);
export const leftWords = (l: Left): string => (l.held ? "You never saw what holds her up." : `${l.name} had ${whole(l.hp)} of ${whole(l.of)} left.`);

/** What the run was: its biggest landing, and what she carried. */
function RunDid(props: { readonly o: SkateObs; readonly best: Best | null; readonly phone: boolean }) {
  const { o, best, phone } = props;
  const blessings = o.gods.places.filter((p) => p.blessing !== null).length;
  return (
    <div data-region="run-did" className="col" style={{ gap: 2, alignItems: "flex-start" }}>
      {best !== null && best.deals > 0 && (
        <p style={{ ...P, fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)" }}>
          Your biggest landing: <b className="display" style={{ fontSize: "1.6em", lineHeight: 1, color: BRASS }}>{whole(best.deals)}</b>
          {best.on === "" ? "" : ` on ${inside(best.on)}`}
        </p>
      )}
      <p style={{ ...P, fontSize: phone ? "var(--fs-sm)" : "var(--fs-md)", opacity: 0.85 }}>{[many(o.run.deck.length, "card"), many(o.run.relics.length, "part"), many(blessings, "blessing")].join(", ")}</p>
    </div>
  );
}
