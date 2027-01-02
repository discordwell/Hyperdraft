// Her board from above, under the kerb (docs/yard/only-skating/frame.md; the owner's sheet, 2026-12-24): grip, on which
// lies what she does this turn, the layers of its wood along the page's foot, and its tail at the right, which is the way
// on. In a fight that is riding on, and what it costs her is on it: one price, and under it what the ride itself adds to
// the blows that stand over the foes (costs.ts), and what of her line is still there next turn: a landing gives the line for what it does, and a ride
// keeps it. What those are in words is under the pointer, all of it on the tail and each on its own sign (bill-words.ts).

import type { CSSProperties, ReactNode } from "react";
import { useId } from "react";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { TAP_WHOLE, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Deed, PART_NAME, partWide, useThing } from "./cost.tsx";
import type { Comes, Priced, SeenPart } from "./costs.ts";
import { isAll } from "./costs.ts";
import { countedLine, rideLine } from "./bill-words.ts";
import { BECOMES } from "./kerb-line.tsx";
import { NamedIn, useNamed } from "./named.tsx";
import { UNSURE } from "./num.tsx";
import { Claim, ENDS_THROUGH, LAND, RIDE_ON, claimsOf } from "./line.tsx";
import type { End, GlyphName, LineTurn } from "./shape.tsx";
import { CONTROL } from "./shape.tsx";
import { type Floor, SignTold } from "./sign-told.tsx";
import { figure } from "./sum.tsx";
import { PartTold, PriceTold } from "./told.tsx";
import { boardAt, u } from "./unit.ts";
import type { Keeps } from "./would.ts";

type Form = "desk" | "phone";
/** The grip and the wood under it, as far as the tail's joint; `y`: how far under the floor's own top the grip begins. */
const GRIP = { desk: { y: 4, h: 220, ply: 18, right: 232, tile: 512 }, phone: { y: 0, h: 115, ply: 10, right: 122, tile: 300 } } as const;

/** What the hand lies on, over the whole of the page's foot. A picture, never a control. */
export function Board(props: { readonly form: Form }) {
  const grip = useThing("grip"), ply = useThing("ply"), g = GRIP[props.form];
  return (
    <div aria-hidden="true" data-board="" style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "linear-gradient(#06080c, #10141c 40%, #0c0f15)" }}>
      <div style={{ position: "absolute", left: 0, right: u(g.right), top: u(g.y), height: `calc(${u(g.h)} + var(--tall, 0px))`, background: `linear-gradient(rgba(6,8,12,.6), transparent ${u(20)}), ${grip} 0 0/${u(g.tile)} ${u(g.tile)}, #1c1f26`, boxShadow: `0 ${u(-1)} 0 #7f8990` }} />
      <div style={{ position: "absolute", left: 0, right: u(g.right), top: `calc(${u(g.y + g.h)} + var(--tall, 0px))`, height: u(g.ply), background: `${ply} 0 0/${u((512 * g.ply) / 18)} 100%, #b9a678`, boxShadow: `0 ${u(5)} ${u(8)} ${u(2)} #000` }} />
    </div>
  );
}

/** Where things stand on the tail, in the px it was drawn in: its word, the price, what is most of that, and the tape; `two`: the price and its parts where those take two rows; `line`: the price, what the ride keeps of her line, and the parts under both, in one row. */
const ON = {
  desk: { w: 236, h: 262, right: -4, top: 674, word: { x: 48, w: 156, y: 40, f: 45 }, price: { x: 48, w: 156, y: 95, h: 82, f: 54 }, parts: { x: 48, w: 148, y: 184, h: 34, gap: 16, least: 0.9, rim: 0.84 }, tape: { x: 6, right: 14, y: 96, h: 30 }, why: { y: 144, h: 42 }, two: { price: { x: 48, w: 156, y: 90, h: 76, f: 50 }, parts: 173 }, line: { price: { x: 48, w: 156, y: 84, h: 66, f: 45 }, keeps: { x: 48, w: 156, y: 153, h: 36, f: 40, word: 21 }, parts: 194 } },
  phone: { w: 124, h: 138, right: -2, top: 253, word: { x: 24, w: 84, y: 18, f: 26 }, price: { x: 20, w: 88, y: 49, h: 46, f: 31 }, parts: { x: 27, w: 82, y: 99, h: 20, gap: 8, least: 0.9, rim: 0.78 }, tape: { x: 4, right: 8, y: 51, h: 17 }, why: { y: 74, h: 26 }, two: { price: { x: 20, w: 88, y: 46, h: 38, f: 26 }, parts: 88 }, line: { price: { x: 20, w: 88, y: 46, h: 34, f: 24 }, keeps: { x: 20, w: 88, y: 81, h: 22, f: 23, word: 14.5 }, parts: 103 } },
} as const;

/** Parts whose number stands bare, in no splash. */
const NO_SPLASH: ReadonlySet<SeenPart["part"]["why"]> = new Set(["blow", "grip", "line", "tows", "learns", "mends", "energy"]);
/** The lowest row, a splash last where it has one: the tail's round end cuts into what stands there, and a bare number is not to be read then (2026-12-24, "−3" with the rim through it). */
const clearOfRim = (row: readonly SeenPart[]): readonly SeenPart[] => [...row.filter((p) => NO_SPLASH.has(p.part.why)), ...row.filter((p) => !NO_SPLASH.has(p.part.why))];
/** Whether a row of several ends in a bare number: it has less room then (`rim`, of it all), and lies further left. */
const endsBare = (row: readonly SeenPart[]): boolean => row.length > 1 && NO_SPLASH.has(row.at(-1)!.part.why);
/**
 * What of a ride's price has a sign of its own on the tail: what is not in the number over it, or is not what every ride has. That they close in
 * and that she falls are in the sum's words, and what a fall takes of her energy is said by itself. Regression (a stranger's whole run, 2027-01-01): "four signs in a tiny corner", none of them understood in nineteen fights.
 */
const ownSign = (p: SeenPart): boolean => p.part.why !== "closes" && p.part.why !== "falls";
/** One row of parts as large as they are drawn, smaller where they need that, and in two rows before they are too small to read. */
function partsIn(parts: readonly SeenPart[], z: { readonly w: number; readonly h: number; readonly gap: number; /** Under so much of their size they lie in two rows. */ readonly least: number; readonly rim: number }, comes: Comes | null = null, text = 1): { readonly rows: readonly (readonly SeenPart[])[]; readonly h: number } {
  const wide = (row: readonly SeenPart[]): number => row.reduce((n, p) => n + partWide(p, z.h, isAll(p, comes, parts), true), z.gap * (row.length - 1));
  const room = endsBare(clearOfRim(parts)) || z.least === 0 ? z.rim : 1, one = Math.min(1, (room * z.w) / Math.max(1, wide(parts)));
  // In larger words (Settings, TEXT) one row is as much larger as ends well before the tail's round end.
  if (one >= z.least || parts.length < 2) return { rows: [clearOfRim(parts)], h: z.h * Math.max(one, Math.min(1 + Math.min(1, 23 / z.h) * (text - 1), (Math.min(0.85, room) * z.w) / Math.max(1, wide(parts)))) };
  // The wider of them above, since the tail's round end takes of the lower one.
  const cut = Math.ceil(parts.length / 2), rows = [parts.slice(0, cut), parts.slice(cut)].sort((a, b) => wide(b) - wide(a));
  return { rows: [rows[0]!, clearOfRim(rows[1]!)], h: z.h * Math.min(0.8, z.w / Math.max(...rows.map(wide))) };
}

const centred = (at: { readonly x: number; readonly w: number; readonly y: number }): CSSProperties => ({ position: "absolute", left: u(at.x), width: u(at.w), top: `calc(${u(at.y)} + var(--tall, 0px) / 2)`, display: "flex", alignItems: "center", justifyContent: "center" });

/** A desk's tail with two rows of parts, each with its name under it: the price a little smaller and higher, and how large the names are. */
const NAMED = { price: { x: 48, w: 156, y: 84, h: 64, f: 42 }, parts: 149, px: 13 } as const;

/** What her line comes to next turn if she rides, by the word for it and as large as what the ride costs her; in words under the pointer, with what goes off it. */
function Keeping(props: { readonly keeps: Keeps; readonly of: End | null; readonly z: { readonly f: number; readonly word: number } }) {
  const { keeps, of, z } = props, n = keepsSaid(keeps);
  const tip = useTip({ title: "Your line stays", line: `${of?.rides?.decays === undefined ? "" : `${of.rides.decays.replace(/^Your line stays, less (.*)\.$/, "The ride takes $1 off it. ")}`}It hits for ${n} next turn, with your next tricks on top.` }, { focusable: false });
  return (
    <span {...tip} data-ride-keeps={n} role="img" aria-label={`Keeps ${n}`} style={{ display: "inline-flex", alignItems: "center", gap: u(z.word * 0.35), lineHeight: 1, whiteSpace: "nowrap", color: "var(--game-bone)" }}>
      <span style={{ fontSize: u(z.word), letterSpacing: "0.03em", textTransform: "uppercase", opacity: 0.85 }}>Keeps</span>
      <span style={{ fontSize: u(z.f), ...(keeps.would ? BECOMES : {}) }}>{n}</span>
    </span>
  );
}
const keepsSaid = (k: Keeps): string => (k.n === UNSURE ? "?" : figure(k.n));

/** The tail with a word on it and what that costs her. `cannot`: it takes no press now; `why`: the tape over it says so, and what for. */
function TailFace(props: { readonly form: Form; readonly word: string; readonly cannot: boolean; readonly comes?: Comes | null; /** The end it is the price of. */ readonly of?: End | null; readonly block?: number; readonly would?: boolean; readonly parts?: readonly SeenPart[]; readonly keeps?: Keeps | null; readonly thing?: string | null; readonly why?: ReactNode; readonly children?: ReactNode }) {
  const z = ON[props.form], { word, cannot, comes = null, keeps = null } = props, parts = (props.parts ?? []).filter(ownSign), laid = partsIn(parts, keeps === null ? z.parts : { ...z.parts, least: 0 }, comes, useTextFactor());
  // A phone's tail has no room for a name that can be read.
  const named = useNamed() && props.form === "desk" && parts.length > 0;
  const two = laid.rows.length > 1, price = keeps !== null ? z.line.price : two ? (named ? NAMED.price : z.two.price) : z.price, partsAt = { ...z.parts, y: keeps !== null ? z.line.parts : two ? (named ? NAMED.parts : z.two.parts) : z.parts.y };
  return (
    <>
      <span style={{ ...centred(z.word), fontSize: u(Math.min(z.word.f, z.word.w / (word.length * 0.46))), lineHeight: 1, letterSpacing: "0.02em", textTransform: "uppercase", whiteSpace: "nowrap", textShadow: `0 0 ${u(7)} rgba(241,235,216,.35)`, opacity: cannot ? 0.35 : undefined }}>{word}</span>
      {props.why !== undefined && <span aria-hidden="true" data-tape="" style={{ position: "absolute", left: u(z.tape.x), right: u(z.tape.right), top: `calc(${u(z.tape.y)} + var(--tall, 0px) / 2)`, height: u(z.tape.h), rotate: "-5deg", background: `repeating-linear-gradient(90deg, #8f1626 0 ${u(26)}, #e9dfc6 ${u(26)} ${u(52)})`, boxShadow: `0 ${u(3)} ${u(4)} #000` }} />}
      {props.why}
      {!cannot && comes !== null && (
        <span style={{ ...centred(price), height: u(price.h) }}>
          <PriceTold of={props.of ?? null} block={props.block ?? 0} comes={comes} h={price.h} f={price.f} star={2} would={props.would === true} />
        </span>
      )}
      {!cannot && keeps !== null && (
        <span style={{ ...centred(z.line.keeps), height: u(z.line.keeps.h) }}>
          <Keeping keeps={keeps} of={props.of ?? null} z={z.line.keeps} />
        </span>
      )}
      {!cannot && parts.length > 0 && (
        <span data-ride-parts="" style={{ ...centred(partsAt), flexDirection: "column", minHeight: u(z.parts.h), gap: u(1) }}>
          {laid.rows.map((row, r) => (
            // The lower of two a little to the left: the tail's round end lay under its last splash.
            <span key={r} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: u((z.parts.gap * laid.h) / z.parts.h), marginRight: r > 0 ? u(z.parts.h * 0.4) : laid.rows.length === 1 && (endsBare(row) || keeps !== null) ? u(z.parts.w * (1 - z.parts.rim)) : undefined }}>
              {row.map((p, i) => <NamedIn key={p.key} name={named && p.part.why !== "grip" && p.part.why !== "energy" ? PART_NAME[p.part.why] : null} px={NAMED.px}><PartTold part={p} h={laid.h} thing={props.thing ?? null} star={(r * 3 + i) * 3 + 2} all={isAll(p, comes, parts)} words /></NamedIn>)}
            </span>
          ))}
        </span>
      )}
      {props.children}
    </>
  );
}

const useLook = (form: Form): CSSProperties => {
  const tail = useThing("tail"), z = ON[form];
  return { position: "absolute", right: u(z.right), top: boardAt(z.top, 0), width: u(z.w), height: `calc(${u(z.h)} + var(--tall, 0px))`, minWidth: 0, minHeight: 0, padding: 0, border: "none", borderRadius: 0, color: "var(--game-bone)", fontFamily: "var(--font-display)", background: `${tail} 0 0/100% 100% no-repeat`, zIndex: 3 };
};

type RideOnProps = {
  readonly form: Form;
  readonly turn: LineTurn | null;
  /** Those who stand against her, by the name each has here. */
  readonly name: (uid: number) => string;
  /** What the ride comes to. */
  readonly price: Priced | undefined;
  /** What her line comes to next turn if she rides (would.ts `useKeeps`). */
  readonly keeps: Keeps | null;
  /** What stands on it besides its price (costs.ts `Costs.tail`). */
  readonly parts: readonly SeenPart[];
  /** The place's own thing. */
  readonly thing: string | null;
  /** Her Block now. */
  readonly block: number;
  /** There are tricks in her line. */
  readonly open: boolean;
  readonly offSign: GlyphName | null;
  /** A card waits for her to choose, and what she is asked; `done`: it takes no more. */
  readonly choosing: { readonly says: string; readonly left: number; readonly done: ActionKey | null } | null;
  /** She has no Grip, and nobody has hold of her: whatever throws her off a ride does it for that. */
  readonly noGrip: boolean;
  /** A card of her hand that she has played already, in words. */
  readonly again: string | null;
  /** Where a small sign is told the first time. */
  readonly floor: Floor | null;
  /** Somebody waits for her answer. */
  readonly asked: boolean;
  /** The fight is over. */
  readonly over: boolean;
  /** Their turn plays out, or a step of her lesson does not ask for it: it says nothing of its price. */
  readonly playing: boolean;
  readonly hp: number | null;
};

/**
 * RIDE ON: the end of the turn that is not a landing. It carries `turn.sticker`, the newest turn's, since a control is what
 * is legal now, and says in one number all the health she loses by it. While she cannot ride there is tape over it with
 * the sign of why (L100), and the words are under the pointer; while a card waits for her to choose, what it asks stands
 * here instead. While the turn she ended plays out it says nothing of what comes after.
 */
export function RideOn(props: RideOnProps) {
  const whyId = useId(), look = useLook(props.form), z = ON[props.form];
  const { turn, choosing, hp } = props, key = turn?.sticker ?? null, end = key === null ? null : (turn?.ends.find((x) => x.key === key) ?? null);
  const over = props.over && key === null, quiet = over || props.playing;
  const why = turn?.noRide ?? "You can't ride now.";
  const off = quiet || choosing !== null || key !== null ? null : props.asked ? why : props.open ? (/\bland\b/i.test(why) ? why : `${why} ${LAND_TO_END}`) : null;
  const line = off ?? (end === null ? "Ends your turn." : `${rideLine(end, props.name, hp)}${props.form === "phone" ? countedLine(end, props.block) : ""}`);
  // Her finger is on RIDE ON itself, and each line of a phone's slip comes off her health, which it would lie over.
  const tip = useTip({ title: props.form === "phone" ? "Ends your turn, no Undo" : `${RIDE_ON}: ends your turn, no Undo`, line, key: "E" }, { page: "t:ride" });
  const asks = useTip({ title: choosing?.says ?? "", line: choosing === null ? "" : choosing.done === null ? `Choose ${choosing.left} from your hand.` : `Choose up to ${choosing.left} more from your hand, or press here.` });
  if (choosing !== null)
    return (
      <ActionButton actionKey={choosing.done} tip={asks} moveOn="done" control="done-choosing" attrs={{ "data-tail": "", "data-goes": "", "data-own-touch": "", "data-region": "choice" }} style={look}>
        <TailFace form={props.form} word={choosing.done === null ? choosing.says : "Done"} cannot={false}>
          <span data-words="prompt" style={{ ...centred(z.price), height: u(z.price.h) }}>
            <Deed h={z.price.h * 0.62}>
              {choosing.done !== null && <span style={{ textTransform: "uppercase" }}>{choosing.says}</span>}
              <span data-value-of="choice-left">{choosing.left}</span>
            </Deed>
          </span>
        </TailFace>
      </ActionButton>
    );
  if (over)
    return (
      <span data-sticker-picture="" data-tail="" data-goes="" aria-hidden="true" style={look}>
        <TailFace form={props.form} word={RIDE_ON} cannot />
      </span>
    );
  const priced = quiet ? null : end, price = priced === null ? undefined : props.price;
  return (
    <>
      <ActionButton actionKey={key} tip={tip} reason={off ?? undefined} moveOn="end-turn" control={CONTROL.endTurn} attrs={{ "data-tail": "", "data-goes": "", "data-own-touch": "", ...(off === null ? { [TAP_WHOLE]: "", ...ENDS_THROUGH } : {}), ...(off === null || props.offSign === null ? {} : { "aria-describedby": whyId }) }} style={look}>
        <TailFace form={props.form} word={RIDE_ON} cannot={quiet || off !== null || priced === null} comes={price?.comes ?? null} of={priced} block={props.block} would={price?.would === true} keeps={priced === null ? null : props.keeps} parts={props.parts} thing={props.thing} {...(off === null ? {} : { why: (
          props.offSign === null ? null : (
            <span id={whyId} data-off-sign={props.offSign} role="img" aria-label={off} style={{ ...centred({ x: z.price.x, w: z.price.w, y: z.why.y }) }}>
              <Deed h={z.why.h}><Glyph name={props.offSign} style={{ width: "1.1em", height: "1.1em" }} /></Deed>
            </span>
          )
        ) })}>
          {priced !== null && <span data-ride-takes={priced.after?.takes ?? "unknown"} hidden />}
          {priced !== null && claimsOf(priced).map((s, i) => <Claim key={i} says={s} />)}
        </TailFace>
      </ActionButton>
      {props.floor !== null && <SignTold form={props.form} on={props.floor} parts={priced?.bill.parts ?? null} noGrip={props.noGrip} keeps={priced === null || props.keeps === null || props.keeps.would ? null : keepsSaid(props.keeps)} goes={priced?.rides?.decays ?? null} again={quiet ? null : props.again} />}
    </>
  );
}

/** How a turn with a line open ends while she cannot ride: the line landed on one of them. */
const LAND_TO_END = `Drag your line onto one of them, or press ${LAND} by its health, to end your turn.`;
