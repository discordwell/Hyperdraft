// A card is a key of the piano: ivory, its picture at the back between the black keys, its words at the front where a finger lies. The
// black keys on it are what it costs, his at its left side and hers at its right, each in its own colour. One that can't be paid for lies
// pressed down; one that is up can be played. Its words are as large as they fit, and never under 16 px but in a full hand: the picture
// gives way to them first.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { RulesText, useFlying } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { drags } from "../../../packages/shell/src/ui/drag.ts";
import { CardWorksWith } from "../../../packages/shell/src/ui/WorksWith.tsx";
import type { Observation } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { words } from "../content/words.ts";
import { CARDS } from "../fight/cards.ts";
import { type Now, comesTo } from "../fight/door.ts";
import { HUE, INK } from "./skin.tsx";

/** The words of a key step down through these until they stand whole: how large, and what share of the key its picture keeps. */
type Step = { readonly size: number; readonly back: number };
const PAGE: readonly Step[] = [...[24, 22, 21, 20, 19, 18, 17, 16].map((size) => ({ size, back: 0.44 })), { size: 17, back: 0.36 }, { size: 16, back: 0.36 }, { size: 16, back: 0.3 }, { size: 15, back: 0.3 }, { size: 15, back: 0.27 }];
const HAND: readonly Step[] = [...PAGE, ...[15, 14, 13, 12].map((size) => ({ size, back: 0.3 }))];
/** On a phone, where a key is as wide as a thumb's length and no more. */
const PHONE: readonly Step[] = [...[17, 16, 15, 14].map((size) => ({ size, back: 0.42 })), ...[15, 14, 13].map((size) => ({ size, back: 0.32 })), { size: 13, back: 0.26 }, { size: 12, back: 0.26 }, { size: 12, back: 0.2 }, { size: 12, back: 0.13 }];
/** The least a name is written in. A long word that is wider even then is parted where it is made of two, or between two syllables. */
const NAME_LEAST = 16, IN_SIGHT_LEAST = 13;
const PARTED: Readonly<Record<string, string>> = { Counterweight: "Counter\u00adweight", Something: "Some\u00adthing", Scratched: "Scratch\u00aded", Shoulder: "Shoul\u00adder", Upstairs: "Up\u00adstairs" };
const parted = (title: string): string => title.split(" ").map((word) => PARTED[word] ?? word).join(" ");
/** The front of a key, seen while it is up. */
const LIP = 12;
/** How a key that is dealt goes down and comes up: so far, all of it in so long, and this share of that on the way down. */
const DIPS = { by: 14, ms: 270, down: 0.22 } as const;
/** The keys on their way to the hand, and when each came down in it. Kept here, for the shell draws the whole hand anew once the last is dealt (the last never dipped, and the one before it stopped half way). */
const inAir = new Set<number>(), landed = new Map<number, number>();
/** The black keys end here, whatever the picture gives way. */
const BLACK = 0.27;
/** A covered key lower than this lies in a phone's hand, or is held as small: its name takes two lines of 12 px, and its picture what is left. */
const LOW = 120;

/** Whether a key was ever dragged on this device: until then one that is raised on a phone says how. */
const DRAGGED = "yard.put-it-down.dragged";
let dragged = false;
try { dragged = globalThis.localStorage?.getItem(DRAGGED) === "1"; } catch { /* A window that keeps nothing says it again. */ }
if (!dragged) {
  const off = drags.subscribe(() => {
    if (drags.get() === null) return;
    dragged = true;
    try { globalThis.localStorage?.setItem(DRAGGED, "1"); } catch { /* As above. */ }
    off();
  });
}

export type KeyProps = {
  readonly face: CardFace; readonly w: number; readonly h: number; readonly zone: string;
  /** False: it lies pressed down. */
  readonly playable?: boolean; readonly selected?: boolean; readonly tips?: boolean;
  /** It lies in a full hand, the next key over it, and this much of its width stays in sight: its cost, its picture and its name stand there, and no words. */
  readonly sight?: number | undefined;
  /** What it comes to now, in a fight: its sign and its number lie on its picture, and the words are said where it is raised to be read. */
  readonly now?: Now | undefined;
  /** Its front as high as this, with something on it: a key of the keyboard (front.tsx), which goes down as a whole. */
  readonly front?: { readonly h: number; readonly says?: ReactNode };
  readonly style?: CSSProperties;
};

/** What a key that counts the keys of the deck comes to with the deck of this run: said behind its words, wherever it lies. */
function useComesTo(id: string | undefined, level: number, zone: string): string {
  const run = useStore().currentSession();
  const deck = (run?.obs() as Observation<Mine> | undefined)?.deck;
  const n = id === undefined || deck === undefined ? null : comesTo(id, level, deck, zone === "shop" || zone === "reward");
  return n === null ? "" : ` That is ${n} now.`;
}

export function Key({ face: said0, w, h, zone, playable = true, selected = false, tips = false, sight, now, front, style }: KeyProps) {
  const deck = useComesTo(said0.id, said0.tier ?? 0, zone), comes = now === undefined ? deck : zone === "hand" ? "" : ` ${now.says}`, face = comes === "" ? said0 : { ...said0, text: `${said0.text}${comes}` };
  const flying = useFlying(face.uid);
  const phone = useForm() === "phone";
  const text = useRef<HTMLDivElement>(null);
  const key = useRef<HTMLDivElement>(null);
  // Come down in the row it goes down under its own weight, as its note sounds (sound.ts `DEALT`), and up again. None flies with motion off.
  useLayoutEffect(() => {
    if (zone !== "hand") return;
    if (flying) return void inAir.add(face.uid);
    if (inAir.delete(face.uid)) landed.set(face.uid, performance.now());
    const since = performance.now() - (landed.get(face.uid) ?? -Infinity);
    if (since >= DIPS.ms) return;
    const dip = key.current?.animate([{ translate: "0 0", easing: "ease-in" }, { translate: `0 ${DIPS.by}px`, offset: DIPS.down, easing: "ease-out" }, { translate: "0 0" }], DIPS.ms);
    if (dip !== undefined) dip.currentTime = since;
  }, [flying]);
  const called = useRef<HTMLSpanElement>(null), /** For which size its name had to be parted. */ [partedAt, setPartedAt] = useState("");
  const [step, setStep] = useState(0);
  const steps = phone ? PHONE : zone === "hand" || w < 180 ? HAND : PAGE;
  const said = `${face.text}|${face.title}|${w}|${h}|${sight ?? ""}`, seen = Math.min(w, sight ?? w);
  const low = sight !== undefined && (phone || h < LOW);
  const least = sight === undefined ? (phone || w < 130 ? 13 : NAME_LEAST) : low ? 11 : IN_SIGHT_LEAST;
  const name = low ? (h < 90 ? 12 : 13) : phone && w < 130 ? 13 : Math.min(phone ? 19 : 28, Math.max(NAME_LEAST, Math.round((sight ?? w) / 9.5)));
  // The name first, since what it takes the words have not: smaller until its longest word stands whole, and only then parted.
  useLayoutEffect(() => {
    const it = called.current;
    if (it === null) return;
    // And in a full hand until all its lines do: the third of LONG WAY DOWN was cut off.
    const wide = (): boolean => it.scrollWidth > it.clientWidth, tall = (): boolean => it.offsetHeight > it.parentElement!.clientHeight;
    for (let size = name; (it.style.fontSize = `${size}px`), (wide() || tall()) && size > least; size--);
    // Until then there is no place to part it in: with one that was not used PLAY SOMETHING stood there as PLAY- SOMETHING (a new player, 12-28).
    if (wide() && partedAt !== said) setPartedAt(said);
  }, [said, partedAt]);
  const fitted = useRef("");
  useLayoutEffect(() => {
    const box = text.current;
    if (box === null) return;
    if (fitted.current !== said) {
      fitted.current = said;
      if (step !== 0) return setStep(0);
    }
    if ((box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1) && step < steps.length - 1) setStep(step + 1);
  });
  /** It came back into the hand in the turn it was played, and costs more than is printed on it: raised, it says why (two new players looked for the reason on it, 12-28). */
  const dearer = zone === "peek" && face.id !== undefined && face.cost !== null && face.cost > (words.card(face.id, face.tier ?? 0).cost ?? face.cost);
  /** On a phone a raised key says how it is dragged, until one was. */
  const hints = phone && zone === "peek" && playable && !dragged;
  const plain = face.title.replace(/\++$/, ""), title = partedAt === said ? parted(plain) : plain, /** Where the piece begins that keeps the + beside it: a long name can still be parted before it ("COUNTERWEIG", a stranger, 12-24). */ last = Math.max(title.lastIndexOf(" "), title.lastIndexOf("\u00ad")) + 1;
  /** A black key ends at the right corner of its picture. */
  const hers = face.cost !== null && (({ n, flat }) => n > 0 || flat)(asks(face, 1));
  const narrow = sight !== undefined, forked = face.upgraded && !narrow;
  const { size, back: share } = low ? { size: 12, back: 0.5 } : narrow ? { size: 16, back: sight < 80 ? 0.62 : w < 130 ? 0.66 : 0.76 } : steps[step]!;
  const lip = front?.h ?? (playable ? (low ? 5 : LIP) : low ? 2 : 3);
  const sunk = front === undefined && !playable;
  /** A key held small over the piano on a phone is its picture and its price: its name would be cut off. */
  const bare = zone !== "hand" && w < 56, back = bare ? h - lip : Math.round((h - (front?.h ?? 0)) * share);
  const black = { w: Math.max(18, Math.round(seen * 0.16)), h: Math.min(phone && !low ? back : h, Math.round((h - (front?.h ?? 0)) * (low ? 0.36 : BLACK))) };
  return (
    <div
      ref={key} className="card" data-card={face.title} data-thing={`c:${face.id}`} data-card-uid={face.uid} data-card-zone={zone} data-card-kind={face.kind} data-rarity={face.rarity}
      data-upgraded={face.upgraded ? "true" : undefined} data-tier={face.tier} data-selected={selected ? "true" : undefined}
      style={{ position: "relative", width: w, height: h, textAlign: "center", color: INK.lacquer, borderRadius: "3px 3px 9px 9px", overflow: "hidden", transform: sunk ? `translateY(${low ? 5 : LIP - 3}px)` : undefined, transition: "transform 90ms ease-out", boxShadow: playable ? `0 3px 0 ${INK.shade}, 0 10px 16px rgb(0 0 0 / 0.35)` : "none", filter: playable ? undefined : "brightness(0.74) saturate(0.7)", ...style, ...(flying ? { visibility: "hidden" } : {}) }}
    >
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, ${INK.bone} 0, ${INK.ivory} 5%, ${INK.ivory} 94%, ${INK.bone} 100%)` }} />
      <div aria-hidden="true" className="card-window" style={{ position: "absolute", left: 0, top: 0, width: w, height: back, overflow: "hidden" }}>{face.art !== null && <Art artKey={face.art} w={sight === undefined ? Math.max(w, Math.round(back * 1.5)) : seen} h={back} style={sight === undefined ? {} : { position: "absolute", left: 0, top: 0, width: seen }} />}</div>
      <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: back, height: 3, background: RARE[face.rarity] ?? INK.bone }} />
      {face.cost !== null && ([0, 1] as const).map((e) => {
        const { n, flat } = asks(face, e);
        return n === 0 && !flat ? null : (
          <span key={e} data-key-cost="" role="img" data-playable={playable ? "true" : "false"} aria-label={`costs ${e === 0 ? "him" : "her"} ${n}`} style={{ position: "absolute", ...(e === 0 ? { left: 9 } : { right: w - seen + (sight === undefined ? 9 : 5) }), top: 0, display: "flex", gap: 6 }}>
            {Array.from({ length: Math.max(1, n) }, (_, i) => (
              <Black key={i} e={e} w={black.w} h={black.h} flat={flat}>{flat ? 0 : i === n - 1 ? n : ""}</Black>
            ))}
          </span>
        );
      })}
      {/* A narrow key has no room for the fork beside its name: it stands on the picture's corner, unless a number does: that one was cut off by it, and the + says as much. */}
      {now !== undefined && <Comes now={now} left={CARDS[face.id ?? ""]?.by === "hers"} right={w - seen} foot={back} low={low} />}
      {/* How many keys of the deck it has to do with, where it is offered: at the foot of its picture, on the side no black key ends at. */}
      <CardWorksWith face={face} zone={zone} style={{ top: back - 25, ...(CARDS[face.id ?? ""]?.by === "hers" ? { left: 5, right: "auto" } : { right: 5 }) }} />
      {face.upgraded && narrow && now === undefined && !hers && <span style={{ position: "absolute", right: w - seen, top: back - 26, height: 26, padding: "3px 6px 0 2px", boxSizing: "border-box", borderRadius: "6px 0 0 0", background: INK.ivory, fontSize: 18, lineHeight: 1 }}><Fork /></span>}
      {!bare && <div style={{ position: "absolute", left: narrow ? 3 : 10, right: w - seen + (narrow ? 3 : 10), top: back + (low ? 5 : phone ? 6 : 9), bottom: lip + (low ? 0 : narrow ? 2 : hints || dearer ? 30 : 6), display: "flex", flexDirection: "column", gap: 4, overflow: "hidden" }}>
        <span ref={called} className="display" data-card-name="true" style={{ lineHeight: 1.05, flex: "none" }}>
          {/* The owner, 12-24: "cards should show if they have an upgrade or not. Little + next to the card title!" It stays by the last word, and the fork behind it where there is room. */}
          {face.upgraded ? <>{title.slice(0, last)}<span style={{ whiteSpace: "nowrap" }}>{title.slice(last)}<span data-plus="true" style={{ marginLeft: "0.08em", color: INK.rust, fontSize: `max(1.15em, ${low ? 14 : 17}px)`, lineHeight: 0, letterSpacing: "-0.05em" }}>{"+".repeat(face.tier ?? 1)}</span>{forked && <Fork />}</span></> : title}
        </span>
        {sight === undefined && (
          <div ref={text} className="card-text" data-words="rules" style={{ flex: 1, minHeight: 0, fontSize: size, lineHeight: phone && size < 14 ? 1.15 : 1.2, overflow: "hidden" }}><RulesText text={face.text} size={size} tips={tips} was={face.was?.text} /></div>
        )}
      </div>}
      {(hints || dearer) && <div {...(dearer ? { "data-says-dearer": "" } : { "data-says-drag": "" })} style={{ position: "absolute", left: 6, right: 6, bottom: lip + 5, padding: "3px 4px", borderRadius: 6, background: INK.lacquer, color: INK.lamp, fontSize: 13, lineHeight: 1.15, textWrap: "balance" }}>{dearer ? "Played already this turn: it costs more" : "Drag it to where it goes"}</div>}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: lip, background: `linear-gradient(180deg, ${INK.bone}, #b9ac93)`, borderTop: `1px solid ${INK.ivory}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{front?.says}</div>
      {/* The ring lets a press through to the words under it: a tap on one was the ring's, and the key went back (a new player, 12-28). */}
      {selected && <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", borderRadius: "inherit", boxShadow: `inset 0 0 0 4px ${INK.ochre}` }} />}
    </div>
  );
}

/** How many black keys a card asks of the one at that end. Free: one flat key without a number says whose it is. */
function asks(face: CardFace, e: 0 | 1): { readonly n: number; readonly flat: boolean } {
  const by = CARDS[face.id ?? ""]?.by ?? "his", its = by === "both" || (by === "his") === (e === 0);
  return { n: !its ? 0 : by === "both" ? face.cost! / 2 : face.cost!, flat: its && face.cost === 0 };
}
const Black = ({ e, w, h, flat, children }: { readonly e: 0 | 1; readonly w: number; readonly h: number; readonly flat: boolean; readonly children: ReactNode }) => (
  <span className="display" style={{ width: w, height: flat ? Math.round(h * 0.74) : h, boxSizing: "border-box", borderRadius: "0 0 5px 5px", background: INK.lacquer, borderBottom: `${Math.round(h * (flat ? 0.2 : 0.3))}px solid ${HUE[e]}`, boxShadow: "2px 3px 5px rgb(0 0 0 / 0.5), inset 2px 0 0 #4a4852", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 3, color: INK.ivory, fontSize: Math.round(w * 0.8), lineHeight: 1 }}>{children}</span>
);
/** The same before a card's name in a phone's list, where the shell's own number did not say which of the two pays. */
export const Costs = ({ face }: { readonly face: CardFace }) => (
  <span data-key-cost="" role="img" aria-label={([0, 1] as const).flatMap((e) => (asks(face, e).n > 0 || asks(face, e).flat ? [`costs ${e === 0 ? "him" : "her"} ${asks(face, e).n}`] : [])).join(", ")} style={{ display: "inline-flex", gap: 3 }}>
    {([0, 1] as const).map((e) => ((a) => (a.n > 0 || a.flat) && <Black key={e} e={e} w={20} h={a.flat ? 36 : 27} flat={a.flat}>{a.n}</Black>)(asks(face, e)))}
  </span>
);

/** What it comes to now, at the corner of its picture where no black key ends. */
const Comes = ({ now, left, right, foot, low }: { readonly now: Now; readonly left: boolean; readonly right: number; readonly foot: number; readonly low: boolean }) => ((h) => (
  <span data-comes={now.n} role="img" aria-label={now.says} className="display" style={{ position: "absolute", ...(left ? { left: 0 } : { right }), top: foot - h, height: h, boxSizing: "border-box", padding: low ? "0 4px" : "0 7px", borderRadius: left ? "0 7px 0 0" : "7px 0 0 0", background: INK.ivory, color: INK.lacquer, opacity: now.n === 0 ? 0.6 : 1, display: "inline-flex", alignItems: "center", gap: low ? 2 : 4, fontSize: low ? 15 : 21, lineHeight: 1 }}><Glyph name={now.glyph} size={low ? 13 : 19} />{now.n}</span>
))(low ? 18 : 28);

/** What says how rare a key is: the felt behind it. */
const RARE: Readonly<Record<string, string>> = { common: INK.bone, starter: INK.bone, uncommon: INK.tile, rare: INK.rust, special: INK.plum };

/** A key that has been tuned: the tuner's fork. */
const Fork = () => (
  <svg role="img" aria-label="tuned" viewBox="0 0 12 20" style={{ width: "0.6em", height: "1em", marginLeft: "0.25em", verticalAlign: "-2px" }}><path d="M2 1v8q0 3 4 3t4-3V1M6 12v7" fill="none" stroke={INK.rust} strokeWidth="2.4" strokeLinecap="round" /></svg>
);
