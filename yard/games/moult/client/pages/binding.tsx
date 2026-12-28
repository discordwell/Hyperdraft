// The binding round every page of a run (frame.ts): in her margin her health, her purse, her jars, what waits for her and
// her relics, sewn on; at the page's head the act and the number of the leaf; at the fore-edge the tabs of the deck, the
// map, the rules, the sound and the settings, and at its foot the way back. The shell's own run bar gives the last three, and is itself no box here.

import type { ReactNode } from "react";
import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import type { FavorView, Observation } from "../../../../packages/core/src/index.ts";
import { SETTINGS_DRAWER } from "../../../../packages/shell/src/app/store.ts";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { ViewProps } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { RunBar, SETTINGS_TIP, WIKI_TIP } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { SoundButton } from "../../../../packages/shell/src/ui/Sound.tsx";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton, undoStands } from "../../../../packages/shell/src/ui/UndoButton.tsx";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import { game } from "../../content/index.ts";
import { pearls } from "../../mechanics/kinds.ts";
import type { ShellId } from "../../mechanics/shells.ts";
import type { Shape } from "../engine.tsx";
import { wornNow } from "../pack.tsx";
import { gameIn, shellOf } from "../shells.ts";
import { alone } from "../stage/castnow.ts";
import { relicsIn } from "../stage/phone.tsx";
import { HERO } from "../table.tsx";
import { takenBack } from "./back.ts";
import type { Frame } from "./frame.ts";
import { frameOf, isLow, roomFrom, wholeOf } from "./frame.ts";
import { useCounted, usePace } from "./goes.tsx";
import { grownOf } from "./kept.tsx";
import type { Tab } from "./leather.ts";
import { ownOf } from "./deck.tsx";
import { useTipOn } from "./meaning.tsx";
import { moreOf } from "./more.ts";
import { SewnOn } from "./sewn.tsx";
import { InShell, dyeOn } from "./shells.tsx";
import { TAB_KEYS } from "./tabkeys.ts";
import { PEARL, SLEEPS, TRADES } from "./times.ts";
import { tradeOf, tradedAt } from "./trade.ts";
import { Waiting, marksOf } from "./waiting.tsx";

/** How many jars she has places for. */
const PLACES = 3;
type Box = ViewProps<Shape>["box"];
type Run = Observation["run"];

/** `fight`: her jars are at hand on the page already, and on a phone her margin is the column of all that is hers. `map`: the page is the map itself. */
export function Binding(props: Pick<ViewProps<Shape>, "box" | "model" | "send"> & { readonly fight?: boolean; readonly map?: boolean; /** She sleeps: her health goes up to what it will be. */ readonly asleep?: boolean }) {
  const o = props.model.shown ?? props.model.obs, fight = props.fight === true, f = frameOf(wholeOf(props.box));
  // Pearls are paid at once, whatever is still on its way for them; what a won fight paid comes in as its page opens.
  const purse = (fight ? o : (props.model.obs ?? o))?.run.gold ?? 0, paid = fight ? 0 : (moreOf(o).paid?.gold ?? 0);
  const trade = tradeOf(props.model), counted = useCounted(purse, purse - paid, PEARL.after + PEARL.goes, tradedAt(trade, "gold")), gold = takenBack(props.model.obs) ? purse : counted;
  const has = props.model.view?.hp ?? o?.run.hp ?? 0, moves = props.asleep === true || trade !== null;
  const mends = useCounted(moves ? (props.model.obs?.run.hp ?? has) : has, has, 0, trade === null ? SLEEPS.heals : tradedAt(trade, "health"), trade === null ? SLEEPS.healing : TRADES.gets);
  if (o === null) return null;
  const { run } = o, hp = moves ? mends : has;
  // What healed her is said by her health, where the number changes: the fight she won, on the page after it, and a rest on the map (there it had been read as what a road pays; players, 2026-12-23).
  const healed = props.map === true ? (props.model.rest?.heal ?? 0) : fight ? 0 : (moreOf(o).paid?.healed ?? 0);
  const opens = (drawer: string) => () => props.send({ kind: "drawer", open: drawer });
  return (
    <>
      <Sizes box={props.box} run={run} />
      <RunBar
        style={{ display: "contents" }}
        left={
          <>
            <aside className="m-margin" data-in={fight ? "fight" : undefined} data-form={f.phone ? "phone" : "desk"}>
              <Health hp={hp} run={run} healed={healed} won={props.map !== true && !fight} />
              <Purse gold={gold} run={run} fight={fight} />
              {!fight && <Jars jars={run.favors ?? []} {...(f.phone ? { onAll: opens("relics") } : {})} />}
              <Hers o={o} f={f} size={wholeOf(props.box).size} fight={fight} onAll={opens("relics")} />
            </aside>
            {!f.phone && <header className="m-running">{props.map !== true && <span>{game.content.acts.find((a) => a.act === run.act)?.name}</span>}</header>}
            {!f.phone && <Folio run={run} />}
            <i className="m-fore" aria-hidden="true" />
          </>
        }
        right={
          <>
            <Tabbed tab="deck" word="Deck" n={ownOf(run.deck).length} onClick={opens("deck")} tip={{ title: `Your deck, ${ownOf(run.deck).length} cards`, line: "", key: TAB_KEYS.deck }} />
            {run.map !== undefined && <Tabbed tab="map" word="Map" open={props.map === true} {...(props.map === true ? {} : { onClick: opens("map") })} tip={{ title: "The map", line: "", key: TAB_KEYS.map }} />}
            {!fight && <Undo />}
          </>
        }
        variant={run.tuning?.name ?? null}
      />
    </>
  );
}

/** The frame's sizes for what stands in it or beside it, and the colours of the shell she is in: the drawers and the wiki are no children of a page. */
export const Sizes = (props: { readonly box: Box; readonly run: Run | undefined }): ReactNode => {
  const worn = (shellOf(props.run)?.id ?? null) as ShellId | null;
  wornNow(worn);
  const box = wholeOf(props.box), dye = Object.entries(dyeOn(worn)).map(([k, v]) => `${k}: ${v};`).join("");
  return <style>{`${sizes(frameOf(box), roomFrom(box.size))} :root { ${dye} }`}</style>;
};
const sizes = (f: Frame, from: number): string => `:root { --k: ${f.k}px; --f-from: ${from}px; --f-left: ${f.margin}px; --f-right: ${f.edge}px; --f-top: ${f.head}px; --f-leaves: ${f.leaves}px; --f-board: ${f.board}px; ${Object.entries(f.tabs).map(([id, t]) => `--f-top-${id}: ${t.top}px; --f-w-${id}: ${t.w}px; --f-h-${id}: ${t.h}px;`).join(" ")} ${isLow(f) ? `--f-gap: ${LOW.gap}px; --f-purse: ${LOW.purse}px; --f-jars: ${LOW.jars}px; --f-deck-word: none; --f-tab-sign: ${f.tabs.map.h < 48 ? 21 : 27}px;` : ""} }`;

/** The number of the leaf at its head, as a page has one. */
function Folio({ run }: { readonly run: Run }) {
  const n = leafOn(run), all = game.content.acts.length * ((run.map?.rows ?? 0) + 1), tip = useTip({ title: `Stop ${n} of ${all}`, line: "" });
  return <b {...tip} className="m-folio" aria-label={`Stop ${n} of ${all}`}>{n}</b>;
}
/** The number of the leaf: the stop she is at, counted through all the acts. */
function leafOn(run: Run): number {
  const { map, act } = run, row = map?.stops.find((s) => s.id === map.at)?.row;
  return (act - 1) * ((map?.rows ?? 0) + 1) + (row === undefined ? 1 : row + 1);
}

/** The relics that heal her when she has won a fight. */
const MENDS: readonly string[] = ["moss", "shirt"];
/** `won`: what healed her is the fight she won. */
function Health(props: { readonly hp: number; readonly run: Run; readonly healed: number; readonly won: boolean }) {
  const { hp, run, healed, won } = props, back = gameIn(run).content.economy.healAfterCase[run.difficulty], by = run.relics.filter((r) => MENDS.includes(r.relic));
  // "+43" stood there after a hard fight, and nothing said that the Moss Bandage had given most of it (a player, 2026-12-28).
  const rest = !won || healed <= back || by.length === 0 ? "" : ` The rest of these ${healed} came from ${by.length > 1 ? "your relics" : by[0]!.name}.`;
  const tip = useTip({ title: `Health ${hp} of ${run.maxHp}`, line: `At 0 the run is over. ${back === 0 ? "A won fight gives none back." : `A won fight gives ${back} back.`}${rest}` });
  return (
    <span {...tip} className="m-heart" role="img" aria-label={`Health ${hp} of ${run.maxHp}`}>
      <Glyph name="health" size={38} />
      <b data-value-of={valueField.hp(HERO)}>{hp}<i><s>/</s>{run.maxHp}</i></b>
      {healed > 0 && <b className="m-healed" role="status" aria-label={`Healed ${healed}`}>+{healed}</b>}
    </span>
  );
}

function Purse(props: { readonly gold: number; readonly run: Run; readonly fight: boolean }) {
  const { run } = props, tip = useTip({ title: pearls(run.gold), line: props.fight ? "Spent between fights." : "Spent at a shop." });
  // In a fight it is not she who pays: the number says that it has just had to.
  const el = useRef<HTMLElement>(null), was = useRef(run.gold), pace = usePace();
  useLayoutEffect(() => {
    if (props.fight && run.gold < was.current && pace > 0) el.current!.animate([{ color: "var(--hot)", scale: 1 }, { color: "var(--hot)", scale: 1.35, offset: 0.25 }, { scale: 1 }], { duration: 900 * pace, easing: "ease-out" });
    was.current = run.gold;
  }, [run.gold]);
  return (
    <span {...tip} className="m-purse" role="img" aria-label={`Pearls ${run.gold}`}>
      <Glyph name="gold" size={34} />
      <b ref={el} data-value-of="gold">{props.gold}</b>
    </span>
  );
}

/** Her jars and the empty places for more. On a phone they are one thing to a finger, and a press opens all she carries. */
function Jars(props: { readonly jars: readonly FavorView[]; readonly onAll?: () => void }) {
  const { jars, onAll } = props, words = { title: jars.length === 0 ? "Room for a jar" : jars.map((j) => j.name).join(", "), line: jars.length === 0 ? JAR : "" }, tip = useTip(words);
  const all = [...jars.map((j, i) => <Jar key={`${j.favor}:${i}`} jar={j} />), ...Array.from({ length: Math.max(0, PLACES - jars.length) }, (_, i) => <NoJar key={i} />)];
  if (onAll === undefined) return <span data-region="jars" className="m-jars">{all}</span>;
  return <button type="button" {...tip} data-region="jars" className="m-jars" data-control="relics" aria-label={`Jars, ${jars.length}`} {...(jars.length === 0 ? {} : { onClick: onAll })}>{all}</button>;
}
const JAR = "A jar is used once, on your turn, and costs nothing. Shops sell them, and beasts leave them.";

function Jar({ jar }: { readonly jar: FavorView }) {
  const tip = useTipOn({ title: jar.name, line: jar.text }, jar.text);
  return <span {...tip} role="img" aria-label={`${jar.name}: ${jar.text}`} className="m-thing"><Art artKey={`jar/${jar.favor}`} w={40} h={40} fit="contain" /></span>;
}

function NoJar() {
  const tip = useTip({ title: "Room for a jar", line: JAR });
  return <span {...tip} role="img" aria-label="Room for a jar" className="m-thing" data-empty=""><Glyph name="potion" size={26} /></span>;
}

/** What waits for her and her relics: each by itself as long as there is room for all of them, else on a phone as many as there is room for and how many more there are, and a press on that opens them. */
function Hers(props: { readonly o: Observation; readonly f: Frame; readonly size: Box["size"]; readonly fight: boolean; readonly onAll: () => void }) {
  const { o, f, fight } = props, shell = shellOf(o.run), waits = fight ? 0 : marksOf(moreOf(o).owed).length;
  // What somebody has taken off her hangs on him (stage/Worn.tsx), until he falls.
  const won = useSyncExternalStore(alone.subscribe, alone.get, alone.get), relics = fight && !won ? o.run.relics.filter((r) => r.off !== true) : o.run.relics;
  const cells = (f.phone && fight ? relicsIn(props.size) : roomIn(f, waits > 0 && relics.length > 0)) - (shell === null ? 0 : 1), all = relics.length + (f.phone ? waits : 0) <= cells, shown = all || !f.phone ? relics : waits > 0 ? [] : relics.slice(0, Math.max(0, cells - 1)), last = relics[relics.length - 1];
  // Where they do not fit two by two on a desk they stand three by three.
  const small = !f.phone && relics.length + 2 * waits > cells;
  // On a phone with much waiting for her it stands closer, over the one badge of her relics; what there is no room for is in the drawer that opens (kept.tsx). Her relics lay under the way back (2026-12-24).
  const badges = (relics.length > 0 ? 1 : 0) + (shell === null ? 0 : 1), free = freeOn(f) - (badges > 0 ? badges * CELL + 1 + setOn(f).gap : 0), high = f.phone && !all && waits > 0 ? Math.max(26, Math.min(CELL - 1, Math.floor(free / waits) - 1)) : undefined;
  return (
    <>
      {!fight && <Waiting of={o} {...(high === undefined ? {} : { high, most: Math.max(1, Math.floor(free / (high + 1))) })} />}
      {(relics.length > 0 || shell !== null) && (
        <span data-region="relics" className="m-badges" data-small={small ? "" : undefined}>
          {shell !== null && <InShell deal={shell} holds={moreOf(o).holds} />}
          {shown.map((r, i) => <Badge key={r.relic} art={`relic/${r.relic}`} name={r.name} says={r.text} page={`r:${r.relic}`} n={grownOf(o.run, r.relic)} nth={i} />)}
          {shown.length < relics.length && <All n={relics.length} shown={shown.length} art={`relic/${last!.relic}`} onClick={props.onAll} />}
          {all && <i className="m-next" aria-hidden="true" />}
        </span>
      )}
      {relics.length === 0 && shell === null && <i className="m-next" aria-hidden="true" />}
    </>
  );
}
/** What a badge takes of a phone's margin, where they begin there, under her jars, and how much farther her relics stand from what waits than from each other; from there to the way back they have the room. */
const CELL = 45;
/** What is between the things in a phone's margin, and how high her purse and her jars are there; and the same on a low page, where they stood under the way back. Her purse is never lower than its pearl over its number. */
const HIGH = { gap: 5, purse: 44, jars: 44 }, LOW = { gap: 2, purse: 42, jars: 28 };
/** Where her health ends there (edges.ts). */
const HEART_ENDS = 75;
const setOn = (f: Frame): typeof HIGH => (isLow(f) ? LOW : HIGH);
/** From under her jars to the way back. */
const freeOn = (f: Frame): number => (({ gap, purse, jars }) => f.tabs.undo.top - HEART_ENDS - purse - jars - 3 * gap + 1)(setOn(f));
/** How many of them there is room for: on a phone's page one under the other. */
const roomIn = (f: Frame, both: boolean): number => (f.phone ? Math.floor((freeOn(f) - (both ? setOn(f).gap - 1 : 0)) / CELL) : 2 * Math.floor((f.leaf.h / f.k - 330) / 53));

function Badge(props: { readonly art: string; readonly name: string; readonly says: string; readonly page: string; readonly n: string | undefined; readonly nth: number }) {
  const tip = useTipOn({ title: props.name, line: props.says }, props.says, { page: props.page });
  return (
    <span {...tip} role="img" aria-label={`${props.name}${props.n === undefined ? "" : `, ${props.n}`}: ${props.says}`} className="m-thing" style={{ rotate: `${[-3, 2, -1, 3, 1][props.nth % 5]}deg` }}>
      <SewnOn art={props.art} size={48} />
      {props.n !== undefined && <b>{props.n}</b>}
    </span>
  );
}

/** All of them, for a press. Beside some of them it says how many more; a picture of one with a number on it was read as that one's number (a player, 2026-12-27). */
function All(props: { readonly n: number; /** How many of them stand before it. */ readonly shown: number; readonly art: string; readonly onClick: () => void }) {
  const tip = useTip({ title: `Your relics, ${props.n}`, line: "" });
  return <button type="button" {...tip} className="m-thing m-next" data-control="relics" aria-label={`Relics, ${props.n}`} onClick={props.onClick}>{props.shown > 0 ? <b className="m-more">+{props.n - props.shown}</b> : <><SewnOn art={props.art} size={48} /><b>{props.n}</b></>}</button>;
}

/** A tab at the fore-edge with its word on it; `open`: the page it leads to is the one she is on. */
function Tabbed(props: { readonly tab: Tab; readonly word: string; readonly n?: number; readonly tip: TipWords; readonly open?: boolean; readonly onClick?: () => void }) {
  const tip = useTip(props.tip), { tab, word, n } = props;
  return (
    <button type="button" {...tip} className="m-tab" data-control={tab} aria-label={n === undefined ? word : `${word}, ${n}`} aria-pressed={props.open === true ? true : undefined} onClick={props.onClick}>
      {n !== undefined && <b data-value-of={tab}>{n}</b>}
      <span>{word}</span>
    </button>
  );
}

/** The way back, on every page that is no fight: on Hard only while there is something to take back, on Regular always (the shell's `undoStands`). */
export function Undo(): ReactNode {
  return undoStands(useSnap()) ? <UndoButton /> : null;
}

/** The tabs once more, over a drawer that lies on the leaf: the open one shuts it, another opens its own in its place. */
export function TabsOver(props: { readonly box: Box; readonly open: string; readonly deck: number }) {
  const store = useStore(), go = (name: string) => () => store.openDrawer(name);
  return (
    <nav className="m-tabs-over" data-region="run-bar">
      <Tabbed tab="deck" word="Deck" n={props.deck} open={props.open === "deck"} onClick={go("deck")} tip={{ title: "Your deck", line: "", key: TAB_KEYS.deck }} />
      <Tabbed tab="map" word="Map" open={props.open === "map"} onClick={go("map")} tip={{ title: "The map", line: "", key: TAB_KEYS.map }} />
      <Tabbed tab="rules" word="Wiki" onClick={() => openWiki()} tip={WIKI_TIP} />
      <SoundButton />
      <Tabbed tab="settings" word="Settings" onClick={go(SETTINGS_DRAWER)} tip={SETTINGS_TIP} />
    </nav>
  );
}
