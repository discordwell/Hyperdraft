// The small parts the pages of the frame are made of: a text whose words lead somewhere, a picture, a card, the signs of
// a foe's turn, the row of a list. Where a part leads is said on it (`data-wk-to`), and one listener at the frame's root goes
// there (Frame.tsx), so nothing here knows how the wiki is opened or left.

import type { CSSProperties, ReactNode } from "react";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { Address, AnyEntry, Ask, HintAt, Marked, Pic as PicKey, SignEntry, Turn, TurnSign } from "../../../../wiki/src/entries.ts";
import { bare, runs, wayAt, wayName } from "../../../../wiki/src/entries.ts";
import { tokens } from "../../../../wiki/src/find.ts";
import { struck } from "../../ui/struck-out.tsx";
import { ROOM } from "../room.ts";
import type { FrameSign as FrameSignName } from "../signs.tsx";
import { Sign as FrameSign } from "../signs.tsx";
import { addressOf, byReason, cap, costs, entry, everywhere, lineOf, nameOf, pct, picOf, shutBy, untold, wordsOfCard } from "./made.ts";
import { reading, useFrame, useReading } from "./state.ts";

export const cls = (...names: readonly (string | false | null | undefined)[]): string => names.filter(Boolean).join(" ");

// ---- words -----------------------------------------------------------------------------------------------------------

/** Words with the game's own signs in them. */
export function Plain(props: { readonly text: string }): ReactNode {
  const { draw } = useFrame();
  return draw.words === undefined ? struck(props.text) : draw.words(props.text);
}

/** A link to a place of the wiki: an entry's address, or a path. `opens`: it says that the place is still ahead, so a press on it is the press that opens it. */
export function To(props: { readonly to: string; readonly className?: string | undefined; readonly title?: string; readonly n?: number | undefined; readonly opens?: boolean; readonly children: ReactNode }) {
  const { w } = useFrame();
  return (
    <a href={addressOf(w, props.to)} data-wk-to={props.to} draggable={false} {...(props.className === undefined ? {} : { className: props.className })} {...(props.title === undefined ? {} : { title: props.title })} {...(props.n === undefined ? {} : { "data-wk-n": props.n })} {...(props.opens === true ? { "data-wk-opens": "" } : {})}>
      {props.children}
    </a>
  );
}

/** A text of the wiki's: what it names is a link to it. `still`: where the whole of it is pressed, its words are only words. */
export function Txt(props: { readonly text: Marked; readonly still?: boolean }): ReactNode {
  const { w } = useFrame();
  return runs(props.text).map((r, i) =>
    r.to === undefined || !w.at.has(r.to) ? (
      <Plain key={i} text={r.text} />
    ) : props.still === true ? (
      <span key={i} className="wk-k" data-wk-to={r.to}>
        <Plain text={r.text} />
      </span>
    ) : (
      <To key={i} to={r.to} className="wk-k">
        <Plain text={r.text} />
      </To>
    ),
  );
}

// ---- pictures --------------------------------------------------------------------------------------------------------

/** A sign of the game's in a place of its own; one wider than it is high takes the room it needs. */
export function Gl(props: { readonly name: string | undefined; readonly size: number }) {
  const { draw } = useFrame();
  return (
    <span className="wk-gl" aria-hidden="true" style={{ minWidth: props.size, height: props.size }}>
      {props.name !== undefined && <draw.Sign name={props.name} size={props.size} />}
    </span>
  );
}

/** A picture in a box of `w` by `h`: an entry's, a sign, or one of the game's own. With none, the book. */
export function Pic(props: { readonly pic: PicKey | null; readonly w: number; readonly h: number; readonly fit?: "cover" | "contain"; readonly alt?: string; readonly className?: string; readonly nth?: number }) {
  const { draw, w } = useFrame();
  const box: CSSProperties = { width: props.w, height: props.h };
  // An entry's address is drawn as what it shows: a stop its sign, an event its scene.
  const own = props.pic !== null && /^[tvsdu]:/.test(props.pic) ? picOf(w, props.pic) : props.pic;
  if (own === null || /^(glyph|frame):/.test(own)) {
    const size = Math.min(props.w, props.h);
    return (
      <span className={cls("wk-pic wk-glyph", props.className)} style={box}>
        {own === null ? <FrameSign name="book" size={size * 0.6} /> : own.startsWith("frame:") ? <FrameSign name={own.slice(6) as FrameSignName} size={size} /> : <draw.Sign name={own.slice(6)} size={size} />}
      </span>
    );
  }
  const fit = props.fit ?? (own.startsWith("c:") ? "cover" : "contain");
  return (
    <span className={cls("wk-pic", fit === "contain" && "wk-fig", props.className)} style={box}>
      <draw.Pic pic={own} w={props.w} h={props.h} fit={fit} {...(props.alt === undefined ? {} : { alt: props.alt })} {...(props.nth === undefined ? {} : { nth: props.nth })} />
    </span>
  );
}

/** A scene as wide as its place. */
export function Wide(props: { readonly pic: PicKey; readonly alt?: string }) {
  const { draw } = useFrame();
  return (
    <span className="wk-scenic">
      <draw.Pic pic={props.pic} w={640} h={360} fit="cover" {...(props.alt === undefined ? {} : { alt: props.alt })} />
    </span>
  );
}

/** The ground of an act, behind what stands on it. */
export function Ground(props: { readonly pic: PicKey | null }) {
  const { draw } = useFrame();
  return <div className="wk-ground">{props.pic !== null && <draw.Pic pic={props.pic} w={1600} h={900} fit="cover" />}</div>;
}

// ---- drawn as it comes into sight ------------------------------------------------------------------------------------

/** How far outside of what is seen a thing is drawn already, in the window's px. */
const AHEAD = 700;
let watcher: { readonly leaf: Element; readonly on: IntersectionObserver; readonly told: Map<Element, () => void> } | null = null;
function watch(el: Element, near: () => void): () => void {
  const leaf = el.closest(".wk-leaf");
  // What stands outside of the page that scrolls (the cards that are held) is in sight.
  if (leaf === null) {
    near();
    return () => {};
  }
  if (watcher?.leaf !== leaf) {
    watcher?.on.disconnect();
    const told = new Map<Element, () => void>();
    // The leaf clips what is under it: the margin counts from there.
    const on = new IntersectionObserver((seen) => {
      for (const s of seen) if (s.isIntersecting) told.get(s.target)?.();
    }, { root: leaf, rootMargin: `${AHEAD}px` });
    watcher = { leaf, on, told };
  }
  const { on, told } = watcher;
  told.set(el, near);
  on.observe(el);
  return () => {
    told.delete(el);
    on.unobserve(el);
    if (told.size > 0) return;
    on.disconnect();
    if (watcher?.on === on) watcher = null;
  };
}

/** Its place at once, what stands in it as it comes near: a hundred cards are not drawn before one is seen. */
export function Near(props: { readonly w: number; readonly h: number; readonly children: () => ReactNode }) {
  const [near, setNear] = useState(typeof IntersectionObserver === "undefined");
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => (near ? undefined : watch(el.current!, () => setNear(true))), [near]);
  return (
    <div ref={el} style={{ width: props.w, height: props.h }}>
      {near && props.children()}
    </div>
  );
}

// ---- cards -----------------------------------------------------------------------------------------------------------

/** How wide a card stands, by where it does. */
export const CARD_W = {
  desk: { list: 208, page: 300, pair: 240, peek: 224, tray: 172, step: 150 },
  phone: { list: 168, page: 196, pair: 168, peek: 176, tray: 120, step: 96 },
  // Two stand beside each other on the narrowest phone held upright.
  tall: { list: 150, page: 230, pair: 158, peek: 158, tray: 84, step: 104 },
} as const;
export type CardPlace = keyof (typeof CARD_W)["desk"];

/** A card as the game draws it, or, where it draws none of this id, its words on a plain one. */
export function Face(props: { readonly id: string; readonly tier: number; readonly w: number }) {
  const { draw } = useFrame();
  return draw.tiers(props.id) > props.tier ? <draw.Card {...props} /> : <PlainCard {...props} />;
}

/** Under this width a plain card has room for its name, its cost and its picture alone. */
const READABLE = 130;

function PlainCard(props: { readonly id: string; readonly tier: number; readonly w: number }) {
  const { w, draw } = useFrame();
  const c = entry(w, "c", props.id);
  const tier = c?.tiers[props.tier] ?? c?.tiers[0];
  if (c === null || tier === undefined) return null;
  const reads = props.w >= READABLE;
  return (
    <div className={cls("wk-plain", !reads && "wk-plain-small")}>
      <b>
        <span>{tier.name ?? c.name}</span>
        <span>
          <Plain text={tier.cost ?? ""} />
        </span>
      </b>
      {c.art !== undefined && (
        <span className="wk-plain-art">
          <draw.Pic pic={c.art} w={props.w} h={Math.round(props.w * 0.5)} fit="cover" />
        </span>
      )}
      {reads && tier.text.map((s, i) => (
        <p key={i}>
          {s.side !== undefined && <strong>{s.side} </strong>}
          <Txt text={s.text} still />
        </p>
      ))}
      {(c.stats ?? []).length > 0 && (
        <p className="wk-stats">
          {c.stats!.map((s) => (
            <span key={s.label}>
              <strong>{s.value}</strong> {s.label}
            </span>
          ))}
        </p>
      )}
      {reads && c.flavor !== undefined && <p className="wk-flavor">{c.flavor}</p>}
    </div>
  );
}

/** A card that leads to its page. `hold`: with the button that holds it to be compared. */
export function CardBox(props: { readonly id: string; readonly tier?: number; readonly at: CardPlace; /** Its own width, where its place has none for it. */ readonly wide?: number; readonly hold?: boolean; readonly still?: boolean }) {
  const { w, form, draw } = useFrame();
  const { held } = useReading();
  const c = entry(w, "c", props.id);
  if (c === null) return null;
  const tier = Math.min(props.tier ?? 0, Math.max(draw.tiers(props.id), c.tiers.length) - 1);
  const wide = props.wide ?? CARD_W[form][props.at], high = Math.round(wide / draw.shape);
  const holds = held.includes(props.id);
  return (
    <div className="wk-cardbox" data-wk-to={`c:${props.id}`} {...(props.still === true ? {} : { role: "link", tabIndex: 0 })} aria-label={`${c.name}${tier > 0 ? `, ${(w.e.say.upgraded ?? "Upgraded").toLowerCase()}` : ""}`} style={{ width: wide, height: high }}>
      <Near w={wide} h={high}>
        {() => <Face id={props.id} tier={tier} w={wide} />}
      </Near>
      {props.hold === true && (
        <button
          type="button"
          className="wk-hold"
          aria-pressed={holds}
          title="Hold it, to compare"
          onClick={(e) => {
            e.stopPropagation();
            reading.hold(props.id);
          }}
        >
          <FrameSign name={holds ? "x" : "plus"} size={15} />
          <span>{holds ? "Let go" : "Hold"}</span>
        </button>
      )}
    </div>
  );
}

/** Between two cards of a list, between two pairs of them, and between the two of a pair. */
export const APART = { cards: 14, pairs: 26, pair: 4 } as const;

/**
 * How wide the cards of a list stand in a row of `leaf`: as many as have room at `list`, and then as wide as makes the row
 * full, but no wider than reads well. One alone in its row may be larger than the rest. `pairs`: each stands beside what
 * it becomes. (cardgames' lead, 2026-12-24, on a page 390 wide: "one column of 168 with 120 px empty beside it".)
 */
function listWide(leaf: number, list: number, pairs = false): number {
  const gap = pairs ? APART.pairs : APART.cards, one = pairs ? 2 * list + APART.pair : list;
  const n = Math.max(1, Math.floor((leaf + gap) / (one + gap))), each = (leaf - (n - 1) * gap) / n;
  return Math.floor(pairs ? Math.min(list * 1.25, (each - APART.pair) / 2) : Math.min(list * (n === 1 ? 1.6 : 1.25), each));
}

/** What a scroll bar takes from a page's width, where a browser draws one beside it. */
const BAR = { desk: 18, phone: 0, tall: 0 } as const;
/** The width a list of cards has on a page of the wiki. */
export const useListWide = (pairs = false): number => {
  const { leaf, form } = useFrame();
  return listWide(leaf - BAR[form], CARD_W[form].list, pairs);
};

/** Cards beside each other, over as many rows as they need. */
export function Cards(props: { readonly ids: readonly string[]; readonly hold?: boolean }) {
  const wide = useListWide();
  return (
    <div className="wk-cg">
      {props.ids.map((id) => (
        <CardBox key={id} id={id} at="list" wide={wide} hold={props.hold ?? true} />
      ))}
    </div>
  );
}

// ---- what is rare ----------------------------------------------------------------------------------------------------

/** The word for a rarity: the game's own, else its id. */
export function rarityName(say: { readonly rarities?: Readonly<Record<string, string>> }, id: string): string {
  return cap(say.rarities?.[id] ?? id);
}
const RARE = new Set(["starter", "common", "uncommon", "rare", "boss", "special"]);
export const Rar = (props: { readonly id: string }) => <i className={cls("wk-rar", RARE.has(props.id) && `wk-rar-${props.id}`)} aria-hidden="true" />;

// ---- a foe's turn ----------------------------------------------------------------------------------------------------

/** One sign of a turn. Pointed at, it says its sentence. `at`: whom it is for is written out, where there is room. */
export function TurnSignOf(props: { readonly s: TurnSign; readonly at?: boolean }) {
  const { draw, form } = useFrame();
  const { s } = props;
  return (
    <span className={cls("wk-sg", s.tone !== undefined && `wk-sg-${s.tone}`)} data-wk-say={s.say} tabIndex={0} role="img" aria-label={s.say}>
      <draw.Sign name={s.sign} size={form !== "desk" ? 17 : 21} />
      {s.n !== undefined && (
        <b>
          {/* As over a foe's head in the fight (ui/plate/IntentChips.tsx). Regression (a player, 2026-12-27): six hits of 3 were "6×3" there and "3×6" here. */}
          {s.times !== undefined && s.times > 1 && <i>{s.times}×</i>}
          {s.n}
        </b>
      )}
      {props.at === true && s.at !== undefined && /^each\b/.test(s.at) && <i>each</i>}
    </span>
  );
}

/** What a foe does in a turn, as signs. What only changes the numbers after it is left out where those say it (`Turn.signs` "quiet"), unless it is all there is. */
export function TurnSigns(props: { readonly turn: Turn; readonly at?: boolean }) {
  const loud = props.turn.signs.filter((s) => s.tone !== "quiet" || s.at !== undefined);
  return (loud.length > 0 ? loud : props.turn.signs).map((s, i) => <TurnSignOf key={i} s={s} {...(props.at === undefined ? {} : { at: props.at })} />);
}

/** A hint, by whoever in the game says them. It points at a door and does not walk through it. */
export function Door(props: { readonly text: string; readonly size?: number }) {
  const { w } = useFrame();
  const by = w.e.say.helper, size = props.size ?? 46;
  return (
    <p className="wk-door">
      {by?.pic !== undefined && <Pic pic={by.pic} w={size} h={Math.round(size * 1.2)} alt={by.name} />}
      <span>
        <Txt text={props.text} />
      </span>
    </p>
  );
}

// ---- heads and buttons -----------------------------------------------------------------------------------------------

export const Head = (props: { readonly name: string; readonly children?: ReactNode }) => (
  <header className="wk-head">
    <h1>
      <Plain text={props.name} />
    </h1>
    {props.children}
  </header>
);

export function HardSwitch() {
  const { hard } = useFrame();
  return (
    <div className="wk-switch" role="group" aria-label="Difficulty">
      {([["Regular", false], ["Hard", true]] as const).map(([name, is]) => (
        <button key={name} type="button" className="wk-sw" aria-pressed={hard === is} onClick={() => reading.set({ hard: is })}>
          {name}
        </button>
      ))}
    </div>
  );
}

/** Copies the address of the page one is on, to be sent to a friend. */
export function Copy() {
  const { w, page, home } = useFrame();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1600);
    return () => clearTimeout(t);
  }, [done]);
  return (
    <button type="button" className="wk-copy" title="Copy its address, to send to a friend" onClick={() => void navigator.clipboard?.writeText(`${home}${addressOf(w, page)}`).then(() => setDone(true), () => {})}>
      <FrameSign name="link" size={18} />
      <span aria-live="polite">{done ? "Copied" : "Copy its address"}</span>
    </button>
  );
}

// ---- small questions, and what else stands on a page ------------------------------------------------------------------

/** Why what a question asks for cannot be done on the page now; nothing where it can. */
export function Now(props: { readonly ask: string }) {
  const now = useFrame().reasons.filter((r) => r.ask === props.ask);
  return now.length === 0 ? null : (
    <ul className="wk-reasons">
      {now.map((r) => (
        <li key={r.says}>
          <em>Now</em>
          <span>
            <Txt text={r.says} />
          </span>
        </li>
      ))}
    </ul>
  );
}
/** A small question with its answer, and between them what the page has to say to it now. */
export const SmallAsk = ({ ask }: { readonly ask: Ask }) => (
  <>
    <b>{ask.q}</b>
    <Now ask={ask.id} />
    <p>
      <Txt text={ask.a} />
    </p>
  </>
);

/**
 * What led to this page is in sight on it: the page rolls no further than it has to. Regression (a newcomer, 2026-12-28): it
 * rolled to put a line in the middle that was in sight already, and the page began in the middle of its own name.
 */
export function useInSight(lit: { readonly current: HTMLElement | null }, asked: string | null | undefined): void {
  useEffect(() => {
    lit.current?.scrollIntoView({ block: "nearest" });
  }, [lit, asked]);
}

/** How many questions stand open; the rest behind a press. */
const FEW = 5;
/** The small questions about a thing. `asked`: the one that led here stands open and lit. */
export function SmallAsks(props: { readonly on: string; readonly title?: string; readonly asked?: string | null }) {
  const { w, reasons } = useFrame();
  // Those the page has a reason to now stand first.
  const all = useMemo(() => byReason(w.asksOn.get(props.on) ?? [], (a) => a.id, reasons), [w, props.on, reasons]);
  const at = all.findIndex((a) => a.id === props.asked);
  const [more, setMore] = useState(false);
  const lit = useRef<HTMLDivElement>(null);
  useInSight(lit, props.asked);
  if (all.length === 0) return null;
  const shown = more || at >= FEW ? all : all.slice(0, FEW);
  return (
    <section className="wk-smalls">
      <h3>{props.title ?? "Small questions"}</h3>
      {shown.map((a) => (
        <div key={a.id} ref={a.id === props.asked ? lit : undefined} className={cls("wk-sq", a.id === props.asked && "wk-asked-for")}>
          <SmallAsk ask={a} />
        </div>
      ))}
      {shown.length < all.length && (
        <button type="button" className="wk-more-to" onClick={() => setMore(true)}>
          {all.length - shown.length} more
        </button>
      )}
    </section>
  );
}

/** The rules of it to the letter. `later`: the ones that say what is still to come, of the entry `of`, behind a press that says `more`. */
export function Exact(props: { readonly lines: readonly Marked[] | undefined; readonly later?: readonly Marked[] | undefined; readonly of?: Address; readonly more?: string }) {
  const { opened } = useReading();
  const { lines = [], later = [] } = props, key = `later:${props.of ?? ""}`;
  const shut = later.length > 0 && !opened.has(key), said = shut ? lines : [...lines, ...later];
  if (said.length === 0 && !shut) return null;
  return (
    <section className="wk-exact">
      <h3>To the letter</h3>
      {said.map((l, i) => (
        <p key={i}>
          <Txt text={l} />
        </p>
      ))}
      {shut && (
        <button type="button" className="wk-more-to" onClick={() => reading.open(key)}>
          {props.more ?? "There is more to it. Show me."}
        </button>
      )}
    </section>
  );
}

/** The words a card or a relic uses, each in a plain sentence. */
export function WordList(props: { readonly ids: readonly string[] | undefined; readonly most?: number }) {
  const { w } = useFrame();
  // What nearly every card says stands last.
  const words = [...wordsOfCard(w, props.ids)].sort((a, b) => Number(everywhere(w, a.id)) - Number(everywhere(w, b.id))).slice(0, props.most ?? 6);
  return words.length === 0 ? null : (
    <dl className="wk-wd">
      {words.map((x) => (
        <Fragment key={x.id}>
          <dt>
            <To to={`t:${x.id}`}>
              {x.sign !== undefined && <Gl name={x.sign} size={22} />}
              {cap(x.name)}
            </To>
          </dt>
          <dd>
            <Plain text={x.plain ?? bare(x.short)} />
          </dd>
        </Fragment>
      ))}
    </dl>
  );
}

/** How likely one has seen it at least once by the end of each act. */
export function Chance(props: { readonly seen: readonly number[] | undefined }) {
  const { w } = useFrame();
  if (props.seen === undefined || props.seen.length === 0) return null;
  return (
    <div className="wk-chance">
      <h3>Seen at least once</h3>
      <ol>
        {props.seen.map((x, i) => (
          <li key={i}>
            <b className="wk-num">
              {pct(x)}
              <i>%</i>
            </b>
            <span>by the end of Act {i + 1}</span>
            <u style={{ "--p": `${x * 100}%` } as CSSProperties} />
          </li>
        ))}
      </ol>
      {w.sections.includes("plan") && (
        <To to="/plan" className="wk-go">
          Plan a run with it
        </To>
      )}
    </div>
  );
}

/** What goes with a thing, in rows under their heads. */
export function Friends(props: { readonly rows: readonly { readonly head: string; readonly with: readonly Address[] }[] | undefined }) {
  return (props.rows ?? []).map((r) => (
    <section key={r.head} className="wk-friends">
      <h3>{r.head}</h3>
      <Things of={r.with} />
    </section>
  ));
}

/** Any entries beside each other: cards as cards, the others by picture and name. */
export function Things(props: { readonly of: readonly string[] }) {
  const { w, reached } = useFrame();
  const shut = useShut();
  const of = props.of.filter((to) => !untold(w.at.get(to), reached));
  const cards = of.filter((to) => to.startsWith("c:")), rest = of.filter((to) => !to.startsWith("c:"));
  return (
    <>
      {cards.length > 0 && <Cards ids={cards.map((to) => to.slice(2))} />}
      {rest.length > 0 && (
        <div className="wk-rl">
          {rest.map((to) => {
            const x = w.at.get(to);
            if (x === undefined) return null;
            const hidden = shut(x) !== null;
            return (
              <To key={to} to={to} opens={hidden}>
                <Pic pic={hidden ? null : picOf(w, to)} w={56} h={56} />
                {hidden ? "Something still ahead" : cap(nameOf(x.it))}
              </To>
            );
          })}
        </div>
      )}
    </>
  );
}

// ---- the row of a list -----------------------------------------------------------------------------------------------

/** A text's sentences, each whole: "Mr. Skelling" ends none. */
const sentencesOf = (text: string): readonly string[] => text.match(/\S.*?(?:(?<!\b(?:Mr|Mrs|Ms|Dr|St|Lt|Sgt|Capt|Prof|vs))[.!?…]["”’)]*(?=\s|$)|$)/gs) ?? [];

/** From this share of a sentence's words on, a line that has them says the same. */
const SAME_SAID = 0.8;
/** What of a text none of the lines says already, by whole sentences; null where they say all of it. */
export function unsaid(text: string, lines: readonly string[]): string | null {
  const words = (s: string): readonly string[] => tokens(bare(s)).filter((w) => w.length > 2 || /\d/.test(w));
  const said = lines.map((l) => new Set(words(l)));
  const left = sentencesOf(text).filter((s) => ((ws) => !said.some((l) => ws.filter((w) => l.has(w)).length >= SAME_SAID * ws.length))(words(s)));
  return left.length === 0 ? null : left.join(" ");
}

/** About so many letters a row says of a thing. */
const ROW_SAYS = 110;
/**
 * As many whole sentences of a text as a row has room for, the first of them always. The owner's rule (told by lasttrain's
 * lead, 2026-12-24): words stand there whole or not at all, so a row ends at a sentence and never in three dots.
 */
export function few(text: string, most = ROW_SAYS): string {
  const all = sentencesOf(text);
  let said = all[0] ?? "";
  for (const s of all.slice(1)) {
    if (said.length + 1 + s.length > most) break;
    said += ` ${s}`;
  }
  return said;
}

/** Whether an entry stands behind a press yet, by how far the player has come and what they have pressed open. */
export function useShut(): (x: AnyEntry | null | undefined) => "act" | "met" | null {
  const { reached } = useFrame(), { opened } = useReading();
  return (x) => (x == null ? null : shutBy(x.it, reached, opened, x.to));
}

/** A hint as a row: its picture, its head, the first of its words. */
function HintRow(props: { readonly of: HintAt; readonly n?: number | undefined; readonly on?: boolean | undefined }) {
  const { w } = useFrame();
  const { of } = props;
  return (
    <To to={of.to} n={props.n} className={cls("wk-row", props.on === true && "wk-on")}>
      <Pic pic={of.pic ?? of.about.find((to) => w.at.get(to)?.it.waits === undefined) ?? w.e.say.helper?.pic ?? null} w={74} h={46} />
      <span>
        <b>{of.head}</b>
        <i>
          <Plain text={few(bare(of.text[0] ?? ""))} />
        </i>
      </span>
    </To>
  );
}

/** A sign as a row: itself, what it is called, what it means. */
function SignRow(props: { readonly to: string; readonly of: SignEntry; readonly n?: number | undefined; readonly on?: boolean | undefined }) {
  return (
    <To to={props.to} n={props.n} className={cls("wk-row", props.on === true && "wk-on")}>
      <Pic pic={`glyph:${props.of.sign}`} w={74} h={46} />
      <span>
        <b>{props.of.name}</b>
        <i>
          <Plain text={few(props.of.line)} />
        </i>
      </span>
    </To>
  );
}

/** An entry as a row: its picture, its name, one line. One that is still ahead says so and no more. `apart`: what tells it from another of its name. A hint's place on its page is drawn as a hint, and a sign's among the signs as a sign. */
export function Row(props: { readonly to: string; /** The one of its ways that was named, which is what the row says and leads to. */ readonly way?: string | undefined; readonly n?: number | undefined; readonly on?: boolean; readonly apart?: string | undefined }) {
  const { w } = useFrame();
  const shut = useShut();
  const x = w.at.get(props.to), hint = w.hints.get(props.to), sign = w.signs.get(props.to);
  if (hint !== undefined) return <HintRow of={hint} n={props.n} on={props.on} />;
  if (sign !== undefined) return <SignRow to={props.to} of={sign} n={props.n} on={props.on} />;
  if (x === undefined) return null;
  const hidden = shut(x);
  const way = hidden !== null || x.kind !== "v" || props.way === undefined ? undefined : x.it.ways?.find((v) => v.id === props.way);
  const wide = props.to.startsWith("c:") || props.to.startsWith("v:");
  return (
    <To to={way === undefined ? props.to : wayAt(props.to, props.way!)} n={props.n} opens={hidden !== null} className={cls("wk-row", props.on === true && "wk-on")}>
      <Pic pic={hidden === null ? picOf(w, props.to) : null} w={74} h={46} fit={wide ? "cover" : "contain"} />
      <span>
        <b>
          <Plain text={hidden === "met" ? "Something you have not met yet" : cap(props.apart === undefined ? nameOf(x.it) : x.it.name)} />
          {hidden === null && props.apart !== undefined && <em className="wk-apart">{props.apart}</em>}
        </b>
        <i>{hidden === null ? <Plain text={few(way === undefined ? lineOf(x) : bare(`${wayName(way)}: ${[...(way.asks === undefined ? [] : [costs(way.asks).replace(/\.$/, "")]), cap(way.gives)].join(". ")}`))} /> : hidden === "met" ? "Press to see it." : `Still ahead, in Act ${x.it.waits?.act}. Press to see it.`}</i>
      </span>
    </To>
  );
}
