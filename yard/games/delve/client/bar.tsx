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
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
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
import { INK, KIT_RING, METAL } from "./skin.tsx";
import { coinsIn } from "./stall-times.ts";
import { depthWords, keepersHeld, runCounts } from "./stats.tsx";
import { playedGame } from "./table.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { STILL_CSS } from "./card.tsx";
import { PHONE_BAR_CSS, PhoneKeepsakes, PhoneKit, PhoneOre } from "./phone/bar.tsx";
import { phoneBar } from "./phone/pages.tsx";
import { FRAMED } from "./frame/asked.ts";
import { Frame } from "./frame/frame.tsx";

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

/** The same ink itself, for what is drawn in blocks. */
const metalHex = (metal: number): string => (METAL as Readonly<Record<string, string>>)[TIER_NAMES[metal] ?? ""] ?? INK.stone;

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
  const held = n === 0 ? "Dig the seam in a fight, and you keep what you dig when you win." : "The forge spends it to raise a card a level.";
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

/** How long her health on the bar shows that it went down, ms at Normal. */
const HURTS = 700;
/** Her health on the run bar: outside a fight (`quiet`: her plate says it there) it answers what is taken of it, as the gold does. */
function Health(props: { readonly hp: number; readonly quiet: boolean; readonly children: ReactNode }) {
  const { hp, quiet } = props, pace = usePace(), at = useRef<HTMLSpanElement | null>(null), was = useRef(hp);
  useLayoutEffect(() => {
    const el = at.current, fell = hp < was.current;
    was.current = hp;
    if (!fell || quiet || el === null || pace === 0 || typeof el.animate !== "function") return;
    el.animate([{ color: INK.rose }, { color: INK.rose, offset: 0.7 }, {}], { duration: HURTS * pace });
    el.firstElementChild?.animate([{ transform: "none" }, { transform: "translateY(3px) scale(1.12)", offset: 0.12 }, { transform: "none", offset: 0.4 }, { transform: "none" }], { duration: HURTS * pace });
  }, [hp]);
  return <span ref={at} style={{ display: "contents" }}>{props.children}</span>;
}

export function TopBar(props: TopBarProps): ReactNode {
  const { model, send, rect } = props;
  const phone = useForm() === "phone";
  const won = useWon(model), spent = useSpent(model);
  const o = model.shown ?? model.obs;
  if (o === null) return null;
  const run = o.inner.run;
  const heals = won.short("health"), hp = won.hp ?? (heals > 0 ? run.hp - heals : (model.view?.inner.hp ?? run.hp));
  const deck = run.deck.length;
  const ore = oreItems(o, model.view?.ore).map((x) => ({ ...x, n: x.n - won.short(`ore:${x.metal}`) - spent(x.metal) }));
  const kit = keepersHeld(o);
  const found = dealsInCards(o);
  if (FRAMED)
    return (
      <>
        <style>{phone ? `${STILL_CSS}\n${PHONE_BAR_CSS}` : STILL_CSS}</style>
        <Flights model={model} />
        {won.air}
        <Frame o={o} size={{ w: rect.x + rect.w, h: rect.y + rect.h }} phone={phone} gold={run.gold - won.short("gold")} goldLine={GOLD_LINE} ore={ore.map((x) => ({ ...x, ink: metalHex(x.metal), words: oreWords(x.metal, x.n, x.dug) }))} kit={kit.map((f) => ({ id: f.id, name: f.name ?? f.id, does: kitDoes(f.id) }))} found={found ? <FoundSign o={o} phone={phone} /> : null} openDeck={() => send({ kind: "drawer", open: DRAWER.deck })} openStats={() => send({ kind: "drawer", open: DRAWER.stats })} />
      </>
    );
  const fold = phone ? phoneBar(rect, { found, rested: model.rested > 0 && !onRestPage(model), keepsakes: Math.min(1, run.relics.length), keepers: kit.length > 0, ore: ore.length, deal: run.tuning?.deal !== undefined }) : null;
  const health = <Health hp={hp} quiet={o.inner.screen.view === "encounter"}><BarItem glyph="health" n={`${hp}/${run.maxHp}`} valueOf={valueField.hp(HERO)} label={`Health ${hp} of ${run.maxHp}`} tip={{ title: `Health ${hp} of ${run.maxHp}`, line: "At 0 the run is over." }} /></Health>;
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
