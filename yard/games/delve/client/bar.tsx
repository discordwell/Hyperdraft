// The run bar on every page and on the fight (shape.tsx `TopBarProps`): Wren's health, the gold, the keepsakes, in the
// act whose boss they are for the keepers' things, the depth (the act and its row), the ore in the pack by its metal, the
// deck and the run's counts, each a glyph and its number or a picture, with its words in a tooltip, on the shell's bar
// frame (ui/RunBar.tsx). A page places it at `rect`. The bar stays glyphs, numbers and pictures: no word at rest.
//
// G2 (the bar unit, 2026-12-12): gold is drawn now that the trader takes it (LN28); the keepsakes (`RunView.relics`), the
// keepers' things (`RunView.flags` against content/kit.ts `KIT_FLAGS`), the depth (`VALUE.act`, `VALUE.row`) and the
// statistics drawer's button (`CONTROL.stats`) are new. Bread, stone and lampstone wait on the pack (ask A1-bread).
// A4 r3 (2026-12-19; LN470, LN481): the keepers' things are each drawn as it is taken, with no count of them.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { BarItem, RulesButton, RunBar, SettingsButton } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { FoundSign, dealsInCards } from "./found.tsx";
import { Flights } from "./gave.tsx";
import { useSpent } from "./raise.tsx";
import { useWon } from "./won.tsx";
import { hurried } from "./hurry.ts";
import { usePace } from "./lively.ts";
import { namedIn } from "./named.tsx";
import { keepsakePage } from "./things.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { KIT_DOES, pieceOf } from "../content/kit.ts";
import { oreWonOf } from "../mechanics/course/ops/dig.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { TIER_NAMES } from "../mechanics/types.ts";
import type { DelveObs, Model, PaidNow, TopBarProps } from "./shape.tsx";
import { CONTROL, DRAWER, HERO, VALUE, keepsakeArt } from "./shape.tsx";
import { KIT_RING } from "./skin.tsx";
import { coinsIn } from "./stall-times.ts";
import { depthWords, keepersHeld, runCounts } from "./stats.tsx";
import { playedGame } from "./table.tsx";
import { frameAsked } from "./king.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { STILL_CSS } from "./card.tsx";
import { PHONE_BAR_CSS, PhoneKeepsakes, PhoneKit, PhoneOre } from "./phone/bar.tsx";
import { phoneBar } from "./phone/pages.tsx";

/** A metal's name by its tier ("2" bluesilver). */
export const metalName = (metal: number): string => TIER_NAMES[metal] ?? "ore";

/**
 * A metal's ink by its tier, the skin's own for the metal by its name (skin.tsx `METAL`, `--game-metal-<name>`: the
 * voxel packet's ladder, bluesilver pale periwinkle, lake-iron jade, roots-metal rose), the ink its card's frame and a
 * seam's vein take too, so each nugget is its own and two metals never read alike. Round 9 (2026-12-11): the print's
 * azure, madder rose and gem light before, which named no tier.
 */
export const metalInk = (metal: number): string | undefined => {
  const name = TIER_NAMES[metal];
  return name === undefined ? undefined : `var(--game-metal-${name})`;
};

/** The inks of a nugget of this metal, for the `ore` glyph. */
export const oreInks = (metal: number): CSSProperties => {
  const ink = metalInk(metal);
  return ink === undefined ? {} : ({ "--ore-fill": ink, "--ore-vein": "var(--game-ink-paper)" } as CSSProperties);
};

/**
 * Ore of one metal: the nugget filled with the metal's ink, its veins paper, and the count beside it in the bar's ink,
 * with its words in a tooltip. A metal the skin has no ink for keeps the glyph's own slate.
 */
export function OreCount(props: { readonly metal: number; readonly n: number; readonly field?: string | undefined; readonly size?: number | undefined }) {
  return (
    <>
      <span style={{ display: "inline-flex", ...oreInks(props.metal) }}>
        <Glyph name="ore" size={props.size ?? 18} />
      </span>
      <span data-value-of={props.field}>{props.n}</span>
    </>
  );
}

/**
 * The ore the bar shows, lowest metal first: every metal the pack holds; with none, the metal this act's seam gives, at 0,
 * so the first fight already shows what a seam pays in.
 */
export function oreShown(o: DelveObs): readonly { readonly metal: number; readonly n: number }[] {
  const held = Object.entries(o.ore)
    .map(([m, n]) => ({ metal: Number(m), n }))
    .filter((x) => x.n > 0)
    .sort((a, b) => a.metal - b.metal);
  if (held.length > 0) return held;
  const seam = courseTuning(playedGame(o.inner)).seamMetal[o.inner.run.act - 1];
  return seam === undefined ? [] : [{ metal: seam, n: 0 }];
}

/**
 * The ore won in the fight on now (ops/dig.ts `oreWonOf`), by the seam's metal, or null outside a fight and before any:
 * it is paid when the fight is won (T7 r7 fixer, 2026-12-10, looker-first-timer F3: the seam's chip counted only the ore
 * left, and the bar stayed at 0 until the reward, so nothing showed what a dig had earned). `landed`: that ore as the Work
 * being replayed has it (shape.tsx `DelveView.ore`). 2026-12-22, played: what Lucky Find found showed only on the win page.
 */
export function dugNow(o: DelveObs, landed?: number): { readonly metal: number; readonly n: number } | null {
  const c = o.turn?.course ?? (o.inner.screen.view === "encounter" ? ((o.inner.screen.mech?.["course"] ?? null) as { readonly seam: { readonly metal: number }; readonly dug: number; readonly loose: number; readonly extra?: number } | null) : null);
  if (c === null || c === undefined) return null;
  const n = landed ?? oreWonOf(c);
  return n > 0 ? { metal: c.seam.metal, n } : null;
}

/** The words of one metal's ore on the bar, and of what this fight has won of it so far. */
export function oreWords(metal: number, n: number, dug: number): { readonly title: string; readonly line: string } {
  const name = metalName(metal);
  const held = n === 0 ? "Dig the seam in a fight, and you keep what you dig when you win." : "The forge spends it to raise a card a tier.";
  return { title: `${n} ${name} ore`, line: dug === 0 ? held : `${held} This fight has given ${dug} more so far, yours when you win.` };
}

/** One metal's ore on the bar, and the ore of it won in this fight, dashed until the fight is won. */
function Ore(props: { readonly metal: number; readonly n: number; readonly dug: number }) {
  const name = metalName(props.metal);
  const tip = useTip(oreWords(props.metal, props.n, props.dug), { page: "t:ore" });
  return (
    <span {...tip} role="img" aria-label={`${props.n} ${name} ore${props.dug === 0 ? "" : `, and ${props.dug} more from this fight`}`} data-ore={props.metal} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
      <OreCount metal={props.metal} n={props.n} field={VALUE.ore(props.metal)} />
      {props.dug > 0 && (
        <span data-dug="" style={{ display: "inline-flex", alignItems: "center", padding: "0 4px", border: "var(--stroke-hair) dashed var(--line)", borderRadius: 4, lineHeight: 1.1 }}>
          +<span data-value-of={VALUE.dug}>{props.dug}</span>
        </span>
      )}
    </span>
  );
}

/** The bar's ore: each metal held, and the metal this fight digs while it has dug any, with what it has dug. */
export function oreItems(o: DelveObs, landed?: number): readonly { readonly metal: number; readonly n: number; readonly dug: number }[] {
  const dug = dugNow(o, landed);
  const shown = oreShown(o);
  const all = dug === null || shown.some((x) => x.metal === dug.metal) ? shown : [...shown, { metal: dug.metal, n: o.ore[String(dug.metal)] ?? 0 }].sort((a, b) => a.metal - b.metal);
  return all.map((x) => ({ ...x, dug: dug !== null && dug.metal === x.metal ? dug.n : 0 }));
}

/**
 * The bar's own ink: the hand band's muted night, not the keyline's strong blue. A strip of the keyline across every
 * screen was the largest share of its blue, and the Noon Hall's boss screen held fewer hues than the screens the owner
 * accepted (T7 r7 fixer, 2026-12-10, looker-screen 1: hall-8 at 3.56 to 3.79 hues against the least of 3.83).
 */
export const BAR_INK = "var(--game-band)";
export const FRAME_BELT_DESK = 42;
export const FRAME_BELT_PHONE = 48;
export const frameBeltHeight = (phone: boolean): number => phone ? FRAME_BELT_PHONE : FRAME_BELT_DESK;

/** The health a rest gave back, as the bar says it beside the health. */
export const restedWords = (n: number): string => `You rested and got back ${n} health.`;

/**
 * A rest just taken: "+N" by the health glyph beside the bar's health, its sentence a tooltip, on whatever page the rest
 * went on to, until the next step. A1 r2 (2026-12-12, verifier finding 5): every rest the sim took went straight on into
 * a fight, and its heal was said only on the run page, which that step never shows.
 */
function Rested(props: { readonly n: number }) {
  const tip = useTip({ title: "Rest", line: restedWords(props.n) });
  return (
    <span {...tip} data-rested={String(props.n)} role="img" aria-label={restedWords(props.n)} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
      <Glyph name="health" size={18} />
      <span>{`+${props.n}`}</span>
    </span>
  );
}

/** What gold is for, on the bar: the trader, where it is spent (LN28), and the events whose choices cost it. */
// A4 r4 fixer (2026-12-20; L102): a stall sells keepsakes beside its cards, and some events cost gold (content/events.ts).
export const GOLD_LINE = "Spend it at a stall on cards and keepsakes, or to take a card out of your deck. Some events cost gold too.";

/** The most keepsakes the bar draws one by one; past it, the rest are one chip with their count, named in its tooltip. */
export const KEEPSAKES_SHOWN = 6;

/** A keepsake's picture on the bar, in design px. */
const KEEPSAKE_PX = 24;

/** A keepsake on the bar: its picture (`relic/<id>`), its name and what it does a tooltip. Never a control. */
function Keepsake(props: { readonly relic: string; readonly name: string; readonly text: string }) {
  // Its page in the wiki (`r:<id>`): a click on it opens it (kit/shell-things' `data-thing`).
  const tip = useTip({ title: props.name, line: props.text, ...namedIn(props.text) }, { page: keepsakePage(props.relic) });
  return (
    <span {...tip} role="img" aria-label={props.name} data-relic={props.relic} style={{ display: "inline-flex", flex: "none", width: KEEPSAKE_PX, height: KEEPSAKE_PX, borderRadius: 4, overflow: "hidden" }}>
      <Art artKey={keepsakeArt(props.relic)} w={KEEPSAKE_PX} h={KEEPSAKE_PX} fit="contain" />
    </span>
  );
}

/** The keepsakes past `KEEPSAKES_SHOWN`: one chip with their count, their names in its tooltip. */
function MoreKeepsakes(props: { readonly names: readonly string[] }) {
  const n = props.names.length;
  const tip = useTip({ title: `${n} more keepsakes`, line: `${props.names.join(", ")}.` });
  return (
    <span {...tip} role="img" aria-label={`${n} more keepsakes`} data-relic-more={String(n)} style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
      <Glyph name="relic" size={18} />
      <span>{`+${n}`}</span>
    </span>
  );
}

/** The keepsakes Wren carries, in the order she took them: each its picture; none, nothing. */
export function Keepsakes(props: { readonly relics: Observation["run"]["relics"] }) {
  const shown = props.relics.length > KEEPSAKES_SHOWN ? props.relics.slice(0, KEEPSAKES_SHOWN - 1) : props.relics;
  const rest = props.relics.slice(shown.length);
  if (props.relics.length === 0) return null;
  return (
    <span data-keepsakes={String(props.relics.length)} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
      {shown.map((r) => (
        <Keepsake key={r.relic} relic={r.relic} name={r.name} text={r.text} />
      ))}
      {rest.length > 0 && <MoreKeepsakes names={rest.map((r) => r.name)} />}
    </span>
  );
}

/**
 * One of the King's keepers' things Wren carries (content/kit.ts; A4 r3, 2026-12-19; LN470, LN481): its picture, from the
 * keepsakes' voxel models (`relic/<flag>`: a bucket, a horn, a sack, a shield), and its name and what it does in his
 * fight a tooltip. Shown once it is taken, on every page and in every fight; there is no count of how many there are.
 */
function KitThing(props: { readonly flag: string; readonly name: string; readonly does: string }) {
  const tip = useTip({ title: props.name, line: props.does });
  return (
    <span {...tip} role="img" aria-label={props.name} data-kit={props.flag} style={{ display: "inline-flex", flex: "none", width: KEEPSAKE_PX, height: KEEPSAKE_PX, borderRadius: 4, overflow: "hidden", ...KIT_RING }}>
      <Art artKey={keepsakeArt(props.flag)} w={KEEPSAKE_PX} h={KEEPSAKE_PX} fit="contain" />
    </span>
  );
}

/** What a thing of the kit does in the King's fight (content/kit.ts `KIT_DOES`), by its flag. */
export const kitDoes = (flag: string): string => {
  const piece = pieceOf(flag);
  return piece === null ? "" : KIT_DOES[piece];
};

/** The depth: the act and the row of its map the run stands on, two numbers by one glyph; the place in the tooltip. */
function Depth(props: { readonly o: DelveObs }) {
  const { act, row } = runCounts(props.o);
  const words = depthWords(props.o);
  const tip = useTip(words);
  return (
    <span {...tip} role="img" aria-label={`${words.title}. ${words.line}`} data-depth={`${act}.${row}`} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
      <Glyph name="depth" size={18} />
      <span data-value-of={VALUE.act}>{act}</span>
      <span aria-hidden="true">·</span>
      <span data-value-of={VALUE.row}>{row}</span>
    </span>
  );
}

/**
 * Whether the page is the rest's own (views.tsx `route`: a night just slept, the run back on the map), which says what the
 * bunk gave back on its own mark. Regression (G2 r1 p1, looker-screen 7): the rest's page said "+21" twice, on the bar
 * beside the health and on the bunk's mark under it, each with the same sentence.
 */
export function onRestPage(model: Pick<Model, "rested" | "shown" | "obs">): boolean {
  const view = (model.shown ?? model.obs)?.inner.screen.view;
  return model.rested > 0 && view !== undefined && view !== "encounter" && view !== "reward" && view !== "fence" && view !== "over";
}

/**
 * Wren's gold: what a stall is paid runs out of it as its coins fall into the honesty box (stall-moves.tsx; 2026-12-23, as asked: "the bar's gold runs down"),
 * and what a fight won pays comes in as its coins land (`short`: how much is still on its way).
 */
function Gold(props: { readonly n: number; readonly short: number; readonly paid: PaidNow | null }) {
  const { n, short, paid } = props;
  const pace = usePace();
  const at = useRef<HTMLSpanElement | null>(null);
  const [shown, show] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = at.current, gold = paid?.gold ?? 0;
    if (el === null || gold === 0 || pace === 0 || typeof el.animate !== "function") return;
    const runs = hurried(el.animate([{ color: "var(--game-lit)" }, { color: "var(--game-lit)", offset: 0.8 }, {}], { duration: coinsIn(gold) * pace }));
    let frame = 0;
    const count = (): void => {
      show(n + Math.round(gold * (1 - (runs.effect?.getComputedTiming().progress ?? 1))));
      frame = requestAnimationFrame(count);
    };
    const over = (): void => {
      cancelAnimationFrame(frame);
      show(null);
    };
    runs.onfinish = over;
    count();
    return () => {
      runs.cancel();
      over();
    };
  }, [paid]);
  return (
    <span ref={at} style={{ display: "contents" }}>
      <BarItem glyph="gold" n={(shown ?? n) - short} valueOf={VALUE.gold} label={`${n} gold`} tip={{ title: `${n} gold`, line: GOLD_LINE }} />
    </span>
  );
}

export function TopBar(props: TopBarProps): ReactNode {
  const { model, send, rect } = props;
  const phone = useForm() === "phone";
  const won = useWon(model), spent = useSpent(model);
  const o = model.shown ?? model.obs;
  if (o === null) return null;
  const run = o.inner.run;
  const heals = won.short("health"), hp = heals > 0 ? run.hp - heals : (model.view?.inner.hp ?? run.hp);
  const deck = run.deck.length;
  const ore = oreItems(o, model.view?.ore).map((x) => ({ ...x, n: x.n - won.short(`ore:${x.metal}`) - spent(x.metal) }));
  const kit = keepersHeld(o);
  const found = dealsInCards(o);
  const fold = phone ? phoneBar(rect, { found, rested: model.rested > 0 && !onRestPage(model), keepsakes: Math.min(1, run.relics.length), keepers: kit.length > 0, ore: ore.length, deal: run.tuning?.deal !== undefined }) : null;
  const health = <BarItem glyph="health" n={`${hp}/${run.maxHp}`} valueOf={valueField.hp(HERO)} label={`Health ${hp} of ${run.maxHp}`} tip={{ title: `Health ${hp} of ${run.maxHp}`, line: "At 0 the run is over." }} />;
  if (frameAsked()) {
    return <FrameBelt o={o} model={model} send={send} rect={rect} hp={hp} />;
  }
  return (
    <RunBar
      style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, boxSizing: "border-box", background: BAR_INK }}
      left={
        <>
          {health}
          {model.rested > 0 && !onRestPage(model) && <Rested n={model.rested} />}
          <Gold n={run.gold} short={won.short("gold")} paid={model.paid ?? null} />
          {phone ? <PhoneKeepsakes relics={run.relics} /> : <Keepsakes relics={run.relics} />}
          {/* A4 r3 (2026-12-19; LN470, LN481): each keeper's thing as it is taken, its name and what it does; no count. */}
          {phone ? (
            <PhoneKit kit={kit.map((f) => ({ flag: f.id, name: f.name ?? f.id, does: kitDoes(f.id) }))} />
          ) : (
            kit.map((f) => <KitThing key={f.id} flag={f.id} name={f.name ?? f.id} does={kitDoes(f.id)} />)
          )}
        </>
      }
      right={
        <>
          {fold?.depth !== false && <Depth o={o} />}
          {fold?.oreFolded === true ? (
            <PhoneOre items={ore} words={oreWords} />
          ) : (
            ore.map((x) => <Ore key={x.metal} metal={x.metal} n={x.n} dug={x.dug} />)
          )}
          <style>{STILL_CSS}</style>
          <Flights model={model} />
          {won.air}
          {phone && <style>{PHONE_BAR_CSS}</style>}
          {found && <FoundSign o={o} phone={phone} />}
          <BarItem glyph="deck" n={deck} valueOf={VALUE.deck} label={`Deck, ${deck} cards`} control={CONTROL.deck} onClick={() => send({ kind: "drawer", open: DRAWER.deck })} tip={{ title: `Your deck, ${deck} cards`, line: "Every card you own." }} />
          {/* `valueOf` named: left out, the props' type reads Object's own valueOf and fails. */}
          <BarItem glyph="stats" valueOf={undefined} label="This run" control={CONTROL.stats} onClick={() => send({ kind: "drawer", open: DRAWER.stats })} tip={{ title: "This run", line: "How far this run has come." }} />
        </>
      }
      variant={run.tuning?.name ?? null}
    />
  );
}

/** The frame study's leather belt. It keeps the shell's controls and the game's live values, while moving the ownership
 * marks to the foot of the page. The blocks are intentionally square so the silhouette reads as Delve's cut stone. */
function FrameBelt(props: { readonly o: DelveObs; readonly model: Model; readonly send: TopBarProps["send"]; readonly rect: Rect; readonly hp: number }) {
  const phone = useForm() === "phone";
  const run = props.o.inner.run;
  const won = useWon(props.model), spent = useSpent(props.model);
  const ore = oreItems(props.o, props.model.view?.ore).map((x) => ({ ...x, n: x.n - won.short(`ore:${x.metal}`) - spent(x.metal) }));
  const kit = keepersHeld(props.o);
  const found = dealsInCards(props.o);
  const fight = props.o.inner.screen.view === "encounter";
  const map = props.o.inner.screen.view === "board";
  const beltH = frameBeltHeight(phone);
  const health = <BarItem glyph="health" n={`${props.hp}/${run.maxHp}`} valueOf={valueField.hp(HERO)} label={`Health ${props.hp} of ${run.maxHp}`} tip={{ title: `Health ${props.hp} of ${run.maxHp}`, line: "At 0 the run is over." }} />;
  return (
    <>
      <style>{FRAME_CSS}</style>
    <div data-region="frame-belt" data-form={phone ? "phone" : "desk"} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: beltH, zIndex: "var(--z-live)", background: "var(--game-band)", color: "var(--game-ink-paper)", borderTop: "3px solid var(--game-ink-key)", boxSizing: "border-box", padding: phone ? "0 5px" : "0 12px", display: "flex", alignItems: "stretch", gap: phone ? 3 : 8 }}>
        <div data-frame-belt="purse" className="frame-belt-piece">
          {(!fight && !map && health) || null}
          {props.model.rested > 0 && !onRestPage(props.model) && <Rested n={props.model.rested} />}
          <BarItem glyph="gold" n={run.gold} valueOf={VALUE.gold} label={`${run.gold} gold`} tip={{ title: `${run.gold} gold`, line: GOLD_LINE }} />
        </div>
        <div data-frame-belt="tin" className="frame-belt-piece">
          {ore.map((x) => <Ore key={x.metal} metal={x.metal} n={x.n} dug={x.dug} />)}
          {ore.length === 0 && <span className="frame-empty">TIN</span>}
        </div>
        {run.relics.length > 0 && <div data-frame-belt="keepsakes" className="frame-belt-piece"><Keepsakes relics={run.relics} /></div>}
        {kit.length > 0 && <div data-frame-belt="keepers" className="frame-belt-piece">{kit.map((f) => <KitThing key={f.id} flag={f.id} name={f.name ?? f.id} does={kitDoes(f.id)} />)}</div>}
        <span style={{ flex: 1 }} />
        {run.tuning?.deal !== undefined && <span data-frame-deal className="frame-belt-piece">DEAL</span>}
        {found && <FoundSign o={props.o} phone={phone} />}
        <BarItem glyph="deck" n={run.deck.length} valueOf={VALUE.deck} label={`Deck, ${run.deck.length} cards`} control={CONTROL.deck} onClick={() => props.send({ kind: "drawer", open: DRAWER.deck })} tip={{ title: `Your deck, ${run.deck.length} cards`, line: "Every card you own." }} />
        <BarItem glyph="stats" valueOf={undefined} label="This run" control={CONTROL.stats} onClick={() => props.send({ kind: "drawer", open: DRAWER.stats })} tip={{ title: "This run", line: "How far this run has come." }} />
      </div>
      <div data-frame-stones="top" style={{ position: "absolute", top: phone ? 5 : 10, right: phone ? 5 : 12, zIndex: "var(--z-live)", display: "flex", gap: 4 }}>
        <RulesButton className="frame-stone">?</RulesButton>
        <SettingsButton className="frame-stone">≡</SettingsButton>
      </div>
      <div data-frame-depth={runCounts(props.o).row} style={{ position: "absolute", top: phone ? 53 : 58, right: 0, bottom: beltH + 6, width: phone ? 20 : 28, zIndex: 1, background: "repeating-linear-gradient(to bottom, var(--game-wall) 0 12px, var(--game-ink-stone) 12px 24px)", borderLeft: "3px solid var(--game-ink-key)", boxSizing: "border-box" }}>
        <span className="frame-depth-lamp" style={{ top: `${Math.min(94, Math.max(4, runCounts(props.o).row * 10))}%` }} />
        <span className="frame-depth-word"><Depth o={props.o} /></span>
      </div>
    </>
  );
}

const FRAME_CSS = `
[data-region="frame-belt"] { font-family: var(--font-body); }
[data-region="frame-belt"] .frame-belt-piece { display:flex; align-items:center; gap:6px; min-width:0; padding:0 7px; border-left:3px solid var(--game-ink-key); border-right:3px solid var(--game-ink-coal); background:color-mix(in srgb, var(--game-band) 82%, var(--game-ink-key)); box-shadow:inset 0 3px 0 var(--game-ink-panel-hi), inset 0 -3px 0 var(--game-ink-coal); }
[data-region="frame-belt"] button, [data-region="frame-belt"] span { border-radius:0 !important; }
[data-region="frame-belt"] button { background:transparent !important; color:inherit; border-left:2px solid var(--game-ink-panel-hi) !important; border-right:2px solid var(--game-ink-coal) !important; }
[data-frame-stones] .frame-stone { min-width:36px; min-height:32px; background:var(--game-ink-panel) !important; color:var(--game-ink-paper); border:3px solid var(--game-ink-key) !important; box-shadow:3px 3px 0 var(--game-ink-coal); font-family:var(--font-display); font-size:20px; }
[data-frame-depth] { pointer-events:none; }
[data-frame-depth] .frame-depth-lamp { position:absolute; left:3px; right:3px; height:10px; background:var(--game-ink-lamp); box-shadow:0 0 0 2px var(--game-ink-coal), 0 0 9px var(--game-ink-lamp); }
[data-frame-depth] .frame-depth-word { position:absolute; right:26px; top:0; writing-mode:vertical-rl; background:var(--game-band); color:var(--game-ink-paper); padding:4px 2px; white-space:nowrap; }
[data-frame-belt][data-form="phone"] .frame-belt-piece { padding:0 3px; gap:2px; }
[data-frame-belt][data-form="phone"] .frame-belt-piece :is(svg, [role="img"]) { transform:scale(.88); transform-origin:center; }
[data-form="phone"] [data-frame-stones] .frame-stone { min-width:40px; min-height:40px; }
`;

/** Health's map/fight plate in the frame study. It stays attached to Wren's room instead of becoming a top-strip stat. */
export function FrameHealthMark(props: { readonly hp: number; readonly max: number; readonly x: number; readonly y: number; readonly phone?: boolean }) {
  return (
    <div data-frame-health="" role="img" aria-label={`Health ${props.hp} of ${props.max}`} style={{ position: "absolute", left: props.x, top: props.y, zIndex: "var(--z-live)", display: "inline-flex", alignItems: "center", gap: 5, padding: props.phone ? "4px 6px" : "5px 8px", background: "var(--game-ink-panel)", color: "var(--game-ink-paper)", border: "3px solid var(--game-ink-key)", boxShadow: "3px 3px 0 var(--game-ink-coal)", fontFamily: "var(--font-display)", fontSize: props.phone ? 14 : 18, lineHeight: 1 }}>
      <Glyph name="health" size={props.phone ? 16 : 20} />
      <span data-value-of={valueField.hp(HERO)}>{props.hp}/{props.max}</span>
    </div>
  );
}
