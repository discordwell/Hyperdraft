// The end of a run, in words both forms draw (views.tsx `Ending`, phone/pages.tsx `PhoneEnding`): what she did, what it
// does to his wins in a row, how close a lost run was, and on a won one a thing he has not done yet, for the next run.
//
// The biggest landing and what stood as she fell are counted here as the run is played (slice.tsx `onStep`) and kept in
// the save beside the ending, since core's last page holds the run and no fight. What he has done over his runs is kept
// by this browser under the game's own key, as the shell keeps his last runs (session/past.ts); it is never sent.

import type { CSSProperties } from "react";
import { useEffect } from "react";
import type { GameEvent } from "../../../packages/core/src/index.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Block, Committed, Send } from "../../../packages/shell/src/game.ts";
import type { RunSaid } from "../../../packages/shell/src/session/past.ts";
import type { DesignBox } from "../../../packages/shell/src/layout/screens.ts";
import { AgainButton, ChooseButton, QUIET } from "../../../packages/shell/src/ui/Again.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { FoePicture } from "../../../packages/shell/src/ui/Foe.tsx";
import { EndLine } from "../../../packages/shell/src/ui/Past.tsx";
import { isBlock } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { cardLanding } from "./playback.ts";
import type { EndingKey, Shape, SkateObs } from "./shape.tsx";
import { mechOf } from "./shape.tsx";
import { scenePictureKey } from "./slice.tsx";

/** The run's biggest landing: what it dealt, and the foe it is told by: the most of a foe it felled, or the one it was landed on. */
export type Best = { readonly deals: number; readonly on: string };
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
  const told = (l: { readonly fells: readonly number[] }, foe: number): string => {
    const felled = b.enemies.filter((e) => l.fells.includes(e.uid as number)).sort((x, y) => y.maxHp - x.maxHp)[0];
    return (felled ?? b.enemies.find((e) => (e.uid as number) === foe))?.name ?? "";
  };
  const m = /^endTurn:land:(\d+)$/.exec(step.key as string);
  const ended = m === null ? undefined : mechOf(step.before)?.line.lands.find((l) => l.foe === Number(m[1]));
  const own = flat(step.shown).flatMap((e) => {
    const landing = cardLanding(e)?.landing;
    return landing === undefined || e.e !== "mech" ? [] : [{ deals: landing.deals, on: told(landing, (e.about?.foe as number | undefined) ?? 0) }];
  });
  const all = [...(ended === undefined ? [] : [{ deals: ended.landing.deals, on: told(ended.landing, ended.foe) }]), ...own];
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
  return typeof x?.["deals"] === "number" && typeof x["on"] === "string" ? { deals: x["deals"], on: x["on"] } : null;
}
export function leftRead(raw: unknown): Left | null {
  const x = part(raw, "left");
  return typeof x?.["name"] === "string" && typeof x["hp"] === "number" && typeof x["of"] === "number" ? { name: x["name"], hp: x["hp"], of: x["of"], held: x["held"] === true, line: typeof x["line"] === "number" ? x["line"] : 0 } : null;
}

/** Where a run stands, and on a lost one what beat it: the foe whose turn was the hardest as she fell. */
export function runSaid(o: SkateObs, end: Committed<Shape> | null): RunSaid {
  const b = end?.before.screen;
  const hits = (e: { readonly intent: { readonly parts: readonly { readonly part: string }[] } | null }): number =>
    (e.intent?.parts ?? []).reduce((n, p) => { const x = p as { readonly part: string; readonly perHit?: number; readonly hits?: number }; return n + (x.part === "hit" ? (x.perHit ?? 0) * (x.hits ?? 1) : 0); }, 0);
  const by = b?.view !== "encounter" ? undefined : [...b.enemies].filter((e) => e.hp > 0).sort((x, y) => hits(y) - hits(x) || y.maxHp - x.maxHp)[0];
  return { where: `in Act ${o.run.act}`, by: by === undefined ? null : { name: by.name, foe: by.enemy as string } };
}

// ---- what he has not done yet ---------------------------------------------------------------------------------------------

/** What this browser has seen him win, by id. */
const DONE_KEY = "yard.only-skating.done";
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

export type WonRun = { readonly ending: EndingKey | null; readonly hard: boolean; readonly blessings: number; readonly cards: number; readonly best: number };
/** The things to do that a run does not have to: each with whether a won run did it, in the order they are asked. */
export const DARES: readonly { readonly id: string; readonly says: string; readonly did: (r: WonRun) => boolean }[] = [
  { id: "free", says: "skate with Velvet instead of landing on her.", did: (r) => r.ending === "a4-free" },
  { id: "hard", says: "win on Hard.", did: (r) => r.hard },
  { id: "clean", says: "win with no blessing.", did: (r) => r.blessings === 0 },
  { id: "thousand", says: "land 1,000 at once.", did: (r) => r.best >= 1000 },
  { id: "all-eight", says: "win with all eight blessings.", did: (r) => r.blessings >= 8 },
  { id: "few", says: "win with 20 cards or fewer.", did: (r) => r.cards <= 20 },
];
/** The first dare neither this won run nor one before it did, or null with every one done. */
export const dareAfter = (r: WonRun, done: readonly string[]): (typeof DARES)[number] | null => DARES.find((d) => !done.includes(d.id) && !d.did(r)) ?? null;

export const wonRun = (o: SkateObs, ending: EndingKey | null, best: Best | null): WonRun => ({ ending, hard: o.run.difficulty === "hard", blessings: o.gods.places.filter((p) => p.blessing !== null).length, cards: o.run.deck.length, best: best?.deals ?? 0 });

const P: CSSProperties = { margin: 0, textWrap: "balance" };
const BRASS = "var(--game-brass, var(--hot))";
const many = (n: number, one: string): string => `${n} ${one}${n === 1 ? "" : "s"}`;
const num = (n: number): string => n.toLocaleString("en-US");
/** "The Receiver" inside a sentence. */
const inside = (name: string): string => name.replace(/^The /, "the ");

/** The ending's one press to the next run, won or lost; ui/Again.tsx says the difficulty after it. */
export const AGAIN_WORDS = "Drop in again";

/** Which of its pictures a won ending's page keeps beside its words. */
const KEPT: Readonly<Record<EndingKey, number>> = { "a4-down": 2, "a4-free": 3 };

type EndModel = { readonly obs: SkateObs | null; readonly best?: Best | null; readonly left?: Left | null; readonly ending?: EndingKey | null };

/**
 * The end of a run on both forms: its picture at the left, the words and the ways on at the right. A won run keeps the
 * picture its ending closes on; a lost one shows the place she fell in with what beat her standing in it, and how close
 * it was. `said`: the act's loss line; `where`: how far she got; `named`: the ending's title.
 */
export function EndingPage(props: { readonly model: EndModel; readonly send: Send<Shape>; readonly box: DesignBox; readonly plate: string; readonly said: { readonly by: string; readonly text: string } | null; readonly named: string | null; readonly where: string | null }) {
  const { obs: o, best = null, left = null, ending = null } = props.model;
  const phone = props.box.form === "phone";
  if (o?.screen.view !== "over") return null;
  const won = o.screen.result === "won";
  const w = Math.round(props.box.size.w * (phone ? 0.42 : 0.48));
  const gap = phone ? 6 : 14;
  return (
    <div data-region="ending-page" style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", gap: phone ? 16 : 56, width: "100%", minWidth: 0 }}>
      <EndPicture art={ending === null ? props.plate : scenePictureKey(ending, KEPT[ending])} foe={!won} w={w} />
      <div className="col" style={{ alignItems: "flex-start", gap, minWidth: 0, flex: "0 1 auto", maxWidth: Math.round(props.box.size.w * (phone ? 0.5 : 0.41)) }}>
        <h1 style={{ margin: 0, fontSize: phone ? 34 : 64, lineHeight: 1 }}>{won ? "You won" : "You lost"}</h1>
        {props.named !== null && (
          <p data-ending={ending} className="display" style={{ ...P, fontSize: phone ? "var(--fs-lg)" : "var(--fs-xl)", color: BRASS }}>
            {props.named}
          </p>
        )}
        {props.said !== null && (
          <div data-loss-act={o.run.act}>
            <Captions lines={[{ by: props.said.by, text: props.said.text }]} words="story" />
          </div>
        )}
        {!won && <Close left={left} phone={phone} />}
        {props.where !== null && (
          <p data-loss-where style={{ ...P, fontSize: phone ? "var(--fs-sm)" : "var(--fs-md)", color: "var(--game-pearl)" }}>
            {props.where}
          </p>
        )}
        <RunDid o={o} best={best} phone={phone} />
        <EndLine style={{ ...P, fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)" }} />
        {won && <Dare run={wonRun(o, ending, best)} phone={phone} />}
        <div className="row" style={{ gap: phone ? 8 : 12, flexWrap: "wrap", marginTop: phone ? 2 : 12 }}>
          <AgainButton label={AGAIN_WORDS} difficulty={o.run.difficulty} send={props.send} />
          <ChooseButton send={props.send} />
          <TipButton words={{ title: "Title", line: "Back to the title." }} data-control="to-title" data-move-on="title" onClick={() => props.send({ kind: "title" })} style={QUIET}>
            TITLE
          </TipButton>
        </div>
      </div>
    </div>
  );
}

/** The ending's picture in a frame; on a lost run what beat her stands in the place she fell in. */
function EndPicture(props: { readonly art: string; readonly foe: boolean; readonly w: number }) {
  useSnap();
  const by = useStore().ended()?.by?.foe ?? null;
  const { w } = props;
  const h = Math.round((w * 9) / 16);
  return (
    <div data-region="end-picture" aria-hidden="true" style={{ position: "relative", width: w, height: h, flex: "none", overflow: "hidden", border: "2px solid var(--line)", boxShadow: "0 10px 30px var(--shadow)" }}>
      <Art artKey={props.art} w={w} h={h} fit="cover" />
      {props.foe && by !== null && (
        <div style={{ position: "absolute", left: Math.round(w * 0.5 - h * 0.46), top: Math.round(h * 0.05) }}>
          <FoePicture foe={by} px={Math.round(h * 0.92)} />
        </div>
      )}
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
export const heldWords = (l: Left): string | null => (l.held || l.line * 4 < l.hp ? null : l.line >= l.hp ? `You were holding ${num(l.line)}. That wins it.` : `You were holding ${num(l.line)}.`);
export const leftWords = (l: Left): string => (l.held ? "You never saw what holds her up." : `${l.name} had ${num(l.hp)} of ${num(l.of)} left.`);

/** What the run was: its biggest landing, and what she carried. */
function RunDid(props: { readonly o: SkateObs; readonly best: Best | null; readonly phone: boolean }) {
  const { o, best, phone } = props;
  const blessings = o.gods.places.filter((p) => p.blessing !== null).length;
  return (
    <div data-region="run-did" className="col" style={{ gap: 2, alignItems: "flex-start" }}>
      {best !== null && best.deals > 0 && (
        <p style={{ ...P, fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)" }}>
          Your biggest landing: <b className="display" style={{ fontSize: "1.6em", lineHeight: 1, color: BRASS }}>{num(best.deals)}</b>
          {best.on === "" ? "" : ` on ${inside(best.on)}`}
        </p>
      )}
      <p style={{ ...P, fontSize: phone ? "var(--fs-sm)" : "var(--fs-md)", opacity: 0.85 }}>{[many(o.run.deck.length, "card"), many(o.run.relics.length, "part"), many(blessings, "blessing")].join(", ")}</p>
    </div>
  );
}

/** A won run's last word: one thing he has not done yet, by this browser's memory of his wins; this win is put in it. */
function Dare(props: { readonly run: WonRun; readonly phone: boolean }) {
  const store = useStore();
  const { run, phone } = props;
  const counted = store.ended()?.end != null;
  const dare = dareAfter(run, [...readDone(), ...(store.past.streaks.hard.wins > 0 ? ["hard"] : [])]);
  useEffect(() => {
    if (counted) writeDone([...new Set([...readDone(), ...DARES.filter((d) => d.did(run)).map((d) => d.id)])]);
  });
  return dare === null ? null : (
    <p data-region="dare" data-dare={dare.id} style={{ ...P, fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)", borderLeft: `3px solid ${BRASS}`, paddingLeft: 10 }}>
      Not done yet: {dare.says}
    </p>
  );
}
