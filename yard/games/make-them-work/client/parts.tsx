// What the pages share: a card's and a piece of clothing's face, the run bar, and a page under it with its picture behind.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { ActionKey, CardFace, ViewProps } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { titleOf } from "../../../packages/shell/src/ui/card/name.ts";
import { CardsBeside } from "../../../packages/shell/src/ui/CardsBeside.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { Rules } from "../../../packages/run/src/index.ts";
import type { Thing } from "../../../packages/shell/src/ui/Offer.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { Corner } from "../../../packages/shell/src/ui/Corner.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { SLOTS, slotOf, wornOf } from "../content/gear.ts";
import type { Soon } from "../content/meet.ts";
import { cardSigns } from "../fight/signs.ts";
import { GOES, LATER, SHUT, SLOT_NAMES, WAY, awaySays, laterSays, words } from "../content/words.ts";
import { dropOn } from "../fight/cards.ts";
import { whoOf } from "../fight/joins.ts";
import { PEOPLE } from "../fight/people.ts";
import { terms } from "../wiki/terms.ts";
import type { Model, Shape } from "./engine.ts";
import type { Looks, PlaceName } from "./figure/index.tsx";
import { cityOf } from "../content/cities.ts";
import { Board, Place, Tree, groundOf } from "./figure/index.tsx";
import { townOf } from "./town.ts";

export type Props = ViewProps<Shape>;
/** Where UNDO stands on every page between two fights: whoever goes for it as the page turns under the finger finds nothing else there (a player by hand, 2026-12-27). */
export const CORNER = { desk: { right: 20, bottom: 20 }, phone: { right: 10, bottom: 8 } } as const;
/** How high the bar over every page of a run is: as high as a finger is wide on a phone. */
export const barOf = (phone: boolean): number => (phone ? 48 : 36);
export const key = (k: string): ActionKey => k as ActionKey;

/** The shell's parts tell cards apart by a number; the run's are "c12". */
export const uidOf = (uid: string): number => Number(uid.slice(1));

/** What the things he wears add to a card's own number. */
const PLAIN: Rules = { offer: 0, mends: 0, price: 1, rest: 1, foeHits: 1, louder: 0, thicker: 0 };
const ADDS: Readonly<Record<string, "louder" | "thicker">> = { hand: "louder", hands: "louder", perEmail: "louder", handCans: "louder", handSteps: "louder", allhands: "louder", rivalsHand: "louder", shrug: "thicker", shrugEmails: "thicker", shrugSteps: "thicker", shrugSleep: "thicker" };
/** The same for the run on the page. */
export const addsOf = (obs: Model["obs"]): Rules => (obs === null ? PLAIN : words.rules(PLAIN, obs.artifacts.map((x) => x.id)));
export const useAdds = (): Rules => addsOf(useSnap().shown as Model["obs"]);

/** A card as it is played now: it says the number that will count, with whatever he wears in it. */
export function faceOf(id: string, level: number, uid = 0, adds: Rules = PLAIN): CardFace {
  const said = words.card(id, level), counts = words.face(id, level).does.map((u) => ((by) => (by === undefined ? u : { ...u, n: Number((u as { readonly n?: number }).n) + (adds[by] ?? 0) }))(ADDS[u.v]));
  const c = { ...said, text: (adds["louder"] ?? 0) + (adds["thicker"] ?? 0) > 0 && said.cost !== null ? words.words(counts) : said.text };
  const kind = GOES[dropOn(id)], who = whoOf(id);
  return { uid, id, tier: level, title: c.name, text: c.text, kind, rarity: who !== null ? ({ white: "common", executive: "uncommon", owner: "rare" } as const)[PEOPLE[who]!.rung] : c.rarity === "curse" ? "special" : c.rarity, art: `card/${id}`, glyph: null, cost: c.cost, upgraded: level > 0, marks: cardSigns(counts) };
}
export const thingOf = (id: string): Thing => ({ picture: `relic/${id}`, name: words.name(id), text: `${SLOT_NAMES[slotOf(id)]}. ${words.artifactWords(id)}` });
/** How he looks now, for his picture (figure/index.tsx): the only place a page reads how far he is. */
export const looksOf = (m: Model): Looks | null => (m.obs === null ? null : { far: m.obs.own.far, gear: wornOf(m.obs.artifacts), signed: m.obs.own.signed, slippers: m.obs.act === 1 });

export const Gold = (props: { readonly n: number | string; readonly size?: number }) => (
  <span className="display" style={{ display: "inline-flex", alignItems: "baseline", gap: 6, fontSize: props.size ?? "var(--fs-lg)" }}><span style={{ alignSelf: "center", display: "inline-flex" }}><Glyph name="gold" size={20} /></span>{typeof props.n === "number" ? `$${props.n}` : props.n}</span>
);

type Purse = { readonly health: number; readonly gold: number };
/** The patience and money last seen, and what became of them, which goes over onto the next page: until when it stands. */
let had: Purse | null = null, told: (Purse & { readonly until: number }) | null = null;
const TOLD_MS = 2600;
function useChanged(now: Purse | null, says: boolean): Purse | null {
  const [tag, setTag] = useState<Purse | null>(null);
  useLayoutEffect(() => {
    const was = had, at = performance.now();
    had = now;
    if (now === null || !says) told = null;
    else if (was !== null && (was.health !== now.health || was.gold !== now.gold)) told = { health: now.health - was.health, gold: now.gold - was.gold, until: at + TOLD_MS };
    if (told === null || told.until <= at) return setTag(null);
    setTag(told);
    const wait = setTimeout(() => setTag(null), told.until - at);
    return () => clearTimeout(wait);
  }, [now?.health, now?.gold, says]);
  return tag;
}
/** Under the number on a desk. On a phone the page begins there, and it stands beside them in the bar, over what he wears. */
const Changed = ({ n, money = false, phone }: { readonly n: number; readonly money?: boolean; readonly phone: boolean }) =>
  n === 0 ? null : <span className="display" data-changed="" style={{ ...(phone ? { position: "relative", display: "inline-flex", alignItems: "center", gap: 4 } : { position: "absolute", left: 0, top: "100%", marginTop: 6 }), zIndex: 30, whiteSpace: "nowrap", pointerEvents: "none", padding: "2px 10px", fontSize: phone ? 18 : 22, background: "var(--paper)", color: n > 0 ? "var(--ink)" : "var(--game-red)", border: "2px solid var(--ink)" }}>{phone && !money && <Glyph name="health" size={14} />}{n > 0 ? "+" : "−"}{money ? "$" : ""}{Math.abs(n)}</span>;

/** What a next fight that begins differently is known by. */
export const SOONS: Readonly<Record<Soon, string>> = { early: "draw", ready: "shrug", cans: "can", energy: "energy" };

export function Bar(props: Props) {
  const { obs: o, view: v } = props.model, phone = useForm() === "phone";
  // A fight shows its own, and so does the board after it; a run that has just begun has nothing behind it.
  const changed = useChanged(v === null ? null : { health: v.health, gold: Number(v.gold) }, o !== null && o.page !== undefined && !("at" in o.page && o.page.at === "fight") && !("ask" in o.page && o.page.ask === "offer" && o.page.gold + o.page.mended > 0) && !(o.act === 1 && o.chart.at === null));
  if (o === null || v === null) return null;
  const ground = groundOf(cityOf(o.chart));
  return (
    <>
    {/* Every page of a run has this bar, so the ground of them all is set here. */}
    {ground !== undefined && <style>{`:root { --ground: ${ground}; }`}</style>}
    <RunBar
      style={{ position: "absolute", left: 0, top: 0, right: 0, height: barOf(phone) }}
      // The lesson's sentence takes a phone's whole bar, and it lay on these. His patience stands beside his cards too.
      left={phone && props.model.shell.coached !== null ? null :
        <>
          <span style={{ position: "relative", display: "inline-flex" }}><BarItem glyph="health" n={`${v.health}/${v.healthMax}`} valueOf="health" label={`Patience ${v.health} of ${v.healthMax}`} tip={{ title: `Patience ${v.health} of ${v.healthMax}`, line: "At 0 you give in, and the run is over." }} />{changed !== null && !phone && <Changed n={changed.health} phone={phone} />}</span>
          <span style={{ position: "relative", display: "inline-flex" }}><BarItem glyph="gold" n={`$${v.gold}`} valueOf="gold" label={`Petty cash: $${v.gold}`} tip={{ title: `Petty cash: $${v.gold}`, line: "Spent at closing-down sales." }} />{changed !== null && (phone ? <span style={{ position: "absolute", left: "100%", top: "50%", transform: "translateY(-50%)", marginLeft: 8, zIndex: 30, display: "flex", gap: 6 }}><Changed n={changed.health} phone /><Changed n={changed.gold} money phone /></span> : <Changed n={changed.gold} money phone={phone} />)}</span>
          {/* On a phone what has changed takes the place of his clothes for as long as it stands. */}
          <span className="row" style={{ gap: "inherit", flexWrap: "nowrap", alignItems: "center", visibility: phone && changed !== null ? "hidden" : undefined }}>{[...o.artifacts].sort((a, b) => SLOTS.indexOf(slotOf(a.id)) - SLOTS.indexOf(slotOf(b.id))).map((a) => <ThingHeld key={a.id} thing={thingOf(a.id)} size={28} />)}
            {o.own.later.map(({ by, n, left }, i) => <BarItem key={i} valueOf={undefined} glyph="later" n={`${n < 0 ? "−" : "+"}$${Math.abs(n)}${left === undefined ? "" : ` ×${left}`}`} label={`${LATER[by] ?? ""}: ${laterSays(n, left)}`} tip={{ title: LATER[by] ?? "", line: laterSays(n, left) }} />)}
            {(Object.entries(o.own.soon) as [Soon, number][]).map(([rule, n]) => ((line) => <BarItem key={rule} valueOf={undefined} glyph={SOONS[rule]} n={`+${n}`} label={line} tip={{ title: "Your next fight", line }} />)(`${words.words([{ v: "soon", rule, n }])}.`))}
            {o.own.due.map((x, i) => ((line) => <BarItem key={i} valueOf={undefined} glyph={x.gives === "card" ? "deck" : "upgrade"} n={x.gives === "card" ? `+1${x.each.length > 1 ? ` ×${x.each.length}` : ""}` : x.each.join(" · ")} label={`${LATER[x.by] ?? ""}: ${line}`} tip={{ title: LATER[x.by] ?? "", line }} />)(`${words.words([{ v: "due", ...x }])}.`))}
            {o.own.away.map(({ id, left }, i) => ((name) => <BarItem key={id + i} valueOf={undefined} glyph="later" n={name} label={`${name}: ${awaySays(left)}`} tip={{ title: name, line: awaySays(left) }} />)(words.name(id)))}</span>
        </>
      }
    />
    </>
  );
}

/** Deck, map, rules and settings, at the top right of every page of the run (the shell lays them: ui/Corner.tsx). */
export const RunCorner = ({ model }: Props) => (
  <Corner deck={{ n: model.obs?.deck.length ?? 0, children: <span data-zone="bar-deck" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Glyph name="deck" size={18} /><span data-value-of="deck">{model.obs?.deck.length ?? 0}</span></span> }} map={{ tip: { title: WAY.name, line: "Every appointment, and the ways between them." } }} />
);

/** What a page holds, drawn smaller where the window is too low for it, so that no way on is ever cut off. */
export function Fitted(props: { readonly room: number; readonly gap: number; readonly children: ReactNode }) {
  const held = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(1);
  useLayoutEffect(() => setSize(Math.min(1, props.room / (held.current?.offsetHeight ?? props.room))));
  return <div ref={held} className="col" style={{ flex: "none", alignItems: "center", gap: props.gap, transform: size < 1 ? `scale(${size})` : undefined }}>{props.children}</div>;
}

/** What is read before the town stands on a plate: no grey of a street is dark enough for words. */
export const PLATE: CSSProperties = { background: "var(--ink)", color: "var(--paper)", padding: "2px 10px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" };

/** The board with a page's name: how wide it is with a line under the name and without, how high, and how far it hangs from the bar. */
const BOARD = { desk: { wide: 840, bare: 480, h: 104, plain: 72, over: 16 }, phone: { wide: 770, bare: 330, h: 66, plain: 46, over: 6 } } as const;
/** A page of the run: the place it is in, the bar over it, the town's board with its name, what it holds in the middle and UNDO in its corner. `foot`: what stands on the ground before it all, and how high that is. */
export function Page(props: Props & Before & { readonly region: string; readonly title?: string; readonly says?: ReactNode; readonly children: ReactNode; readonly bare?: boolean; readonly foot?: { readonly h: number; readonly holds: ReactNode } | null }) {
  const { w, h } = props.box.size, phone = useForm() === "phone", top = barOf(phone), b = BOARD[phone ? "phone" : "desk"], high = props.says === undefined ? b.plain : b.h, out = props.at === "street", foot = props.foot?.h ?? 0;
  const under = props.title === undefined ? top : top + b.over + high, wide = props.says === undefined ? b.bare : b.wide;
  return (
    <>
      <Behind {...props} />
      {props.title !== undefined && (
        <div style={{ position: "absolute", left: (w - wide) / 2, top: under - high }}>
          <Board words={props.title} w={wide} h={high} posts={out} over={out ? (h - under) * 0.7 : b.over}>
            {props.says !== undefined && <p data-words="story" style={{ margin: 0, display: "flex", alignItems: "center", justifyContent: "center", height: phone ? 22 : 26, fontSize: phone ? 17 : 20, lineHeight: 1, whiteSpace: "nowrap" }}><span style={{ display: "inline-flex", alignItems: "baseline" }}>{props.says}</span></p>}
          </Board>
        </div>
      )}
      {props.bare !== true && <Bar {...props} />}
      {foot > 0 && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: foot }}>{props.foot!.holds}</div>}
      <div data-region={props.region} className="col" style={{ position: "absolute", left: 0, right: 0, top: under, bottom: foot, alignItems: "center", justifyContent: "center" }}>
        <Fitted room={h - under - foot - (phone ? 12 : 32)} gap={phone ? 10 : 24}>{props.children}</Fitted>
      </div>
      {props.bare !== true && <UndoButton style={{ position: "absolute", ...CORNER[phone ? "phone" : "desk"] }} />}
    </>
  );
}

/**
 * In Careful a tree stands before every page, larger at each stop (the stories, 30 December 2026). At the edge, where no card lies, and a little way off, so that the pot stands over UNDO and not
 * on it; what has grown too large for that goes out of the page. `at`: where else it stands, on a page that has a better place for it.
 */
export function Grows({ obs, h, tight = false, at }: { readonly obs: NonNullable<Props["model"]["obs"]>; readonly h: number; readonly tight?: boolean; readonly at?: CSSProperties }) {
  if (cityOf(obs.chart) !== "careful") return null;
  const grown = Math.max(0, ...obs.chart.stops.filter((s) => s.been === "taken").map((s) => s.row + 1));
  return <span aria-hidden="true" style={{ position: "absolute", pointerEvents: "none", ...(at === undefined ? { right: 0, bottom: h * (tight ? 0.17 : 0.1), transform: `translateX(${Math.max(0, grown - 4) * 9}%)` } : { bottom: 0, ...at }) }}><Tree grown={Math.min(8, grown)} dot={h * 0.002} /></span>;
}
/** The place of the town a page stands before. `part`: what of it has to be in sight. */
type Before = { readonly at: PlaceName; /** The building, where it is a fight's. */ readonly building?: string; readonly clear?: true; readonly part?: Parameters<typeof Place>[0]["part"]; /** What lies over the place, and under everything else. */ readonly over?: ReactNode };
export function Behind({ model: { obs }, box: { size: { w, h } }, at, part, over, building, clear }: Props & Before) {
  const tight = useForm() === "phone", top = barOf(tight);
  if (obs === null) return null;
  return <div aria-hidden="true" style={{ position: "absolute", left: 0, top }}><Place at={at} town={{ ...townOf(obs), tight, ...(building === undefined ? {} : { building }), ...(clear === undefined ? {} : { clear }) }} part={part} w={w} h={h - top} />{over}{building === undefined && at !== "closet" && <Grows obs={obs} h={h - top} tight={tight} />}</div>;
}

/** A button that is only what it holds: a card, a picture. */
const BARE: CSSProperties = { padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" };

/** On a phone they are laid out about as small as they are seen, and so their words are not shrunk with them. `few`: three beside a list. */
const CARD = { desk: { w: 210, h: 292 }, phone: { w: 156, h: 213 }, few: { w: 180, h: 246 } } as const;
/** What the marked words of a card or of a thing to wear mean, a line for each: said as one points at it, and not at the word alone (a player by hand, 2026-12-27). */
export const meaning = (text: string): string => terms.terms.filter((t) => (t.forms ?? []).some((form) => new RegExp(`\\b(?:${form})\\b`).test(text))).map((t) => `${t.name}: ${t.short}`).join("\n");
/** `short`: he can't pay for it, and it says so when it is pressed. */
export function CardButton(props: { readonly id: string; readonly level: number; readonly at: string; readonly uid: number; readonly zone: string; readonly short?: boolean }) {
  const face = faceOf(props.id, props.level, props.uid, useAdds()), tip = useTip({ title: titleOf(face), line: meaning(face.text) || face.text }, { page: `c:${props.id}` }), size = CARD[useForm() !== "phone" ? "desk" : props.zone === "reward" ? "few" : "phone"];
  return (
    <ActionButton actionKey={props.at} tip={tip} {...(props.short === true ? { reason: SHUT["pay"], short: "Too dear" } : {})} style={{ ...BARE, ...(props.short === true ? { filter: "brightness(.55) saturate(.6)" } : {}) }}>
      <Card face={face} {...size} zone={props.zone} tips pick kindWord={false} />
    </ActionButton>
  );
}

export const GoOn = (props: { readonly at: string; readonly word: string }) => (
  <ActionButton actionKey={props.at} moveOn="leave" tip={null} label={props.word} style={{ minWidth: 160, minHeight: 52, fontSize: "var(--fs-lg)" }}>{props.word}</ActionButton>
);

/** Cards looked at in a drawer, by name: the shell's list, each large beside it as it is pointed at. */
export const Pile = (props: { readonly cards: readonly { readonly id: string; readonly level: number; readonly uid: string }[]; readonly zone: string }) => ((adds) => (
  <CardsBeside zone={props.zone} cards={props.cards.map((c) => ({ face: faceOf(c.id, c.level, uidOf(c.uid), adds) })).sort((a, b) => a.face.title.localeCompare(b.face.title))} />
))(useAdds());
