// The end of a run, in words both forms draw (views.tsx `Ending`, phone/pages.tsx `PhoneEnding`): what she did, what it
// does to his wins in a row, how close a lost run was, and after a win on Hard the boards Wheels has for the next one.
// What the run counted for it is in counted.ts.
//
// What he has done over his runs is kept by this browser under the game's own key, as the shell keeps his last runs
// (session/past.ts); it is never sent.

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Send } from "../../../packages/shell/src/game.ts";
import { DIFFICULTY_NAME } from "../../../packages/shell/src/session/past.ts";
import type { DesignBox } from "../../../packages/shell/src/layout/screens.ts";
import { AgainButton, OtherButton, QUIET, useEndingOffer } from "../../../packages/shell/src/ui/Again.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { DealOffer, DealWall, useDress } from "../../../packages/shell/src/ui/Deals.tsx";
import { EndLine } from "../../../packages/shell/src/ui/Past.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { game } from "../content/index.ts";
import type { Best, Left } from "./counted.ts";
import { heldWords } from "./counted.ts";
import { UndoPaper } from "./cost.tsx";
import { Meant, ON_HARD } from "./skin/boards.tsx";
import type { EndingKey, Shape, SkateObs } from "./shape.tsx";
import { scenePictureKey } from "./slice.tsx";
import { whole } from "./sum.tsx";
import { keep, mostly, wheelsSays } from "./wheels.ts";
import { WheelsStands, useWheelsMood } from "./wheels-stands.tsx";
import { Glass } from "./glass.tsx";
import { paceOf, usePaceVars } from "./pace.ts";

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
          <OtherButton difficulty={o.run.difficulty} />
          <TitleButton send={props.send} />
        </div>
      </div>
    </div>
  );
}

type LostProps = { readonly o: SkateObs; readonly best: Best | null; readonly left: Left | null; readonly hindsight: string | null; readonly said: { readonly by: string; readonly text: string } | null; readonly where: string | null; readonly send: Send<Shape>; readonly box: DesignBox; readonly plate: string };

/** A run lost: her board in his glass (glass.tsx), on his plate how close it was, what the run was and where she fell, and the one press to the next run. */
function LostPage(props: LostProps) {
  const { o, best, box } = props, store = useStore(), { again } = useDress().words, deal = store.deal();
  usePaceVars();
  const pace = paceOf(useSnap().shell.settings), on = deal === null ? `on ${DIFFICULTY_NAME[o.run.difficulty]}` : (again?.on(deal.name) ?? `with ${deal.name}`);
  return (
    <div data-region="ending-page" style={{ position: "absolute", inset: 0 }}>
      <Glass
        o={o}
        box={box}
        place={props.plate}
        pace={pace}
        title="You lost"
        said={
          props.said !== null && (
            <div data-loss-act={o.run.act}>
              <Captions lines={[{ by: props.said.by, text: props.said.text }]} words="story" />
            </div>
          )
        }
        on={on.trim()}
        again={(look) => <AgainButton label={AGAIN_WORDS} difficulty={o.run.difficulty} send={props.send} style={look} />}
        ways={
          <>
            <BackIn phone={box.form === "phone"} />
            <OtherButton difficulty={o.run.difficulty} className="tape" />
            <TitleButton send={props.send} style={{}} />
          </>
        }
      >
        <Close left={props.left} />
        {props.hindsight !== null && (
          <p data-region="hindsight" style={{ ...P, fontWeight: 700 }}>
            {props.hindsight}
          </p>
        )}
        {best !== null && best.deals > 0 && (
          <p data-region="biggest-landing" style={P}>
            Your biggest landing: <b className="display" style={{ fontSize: "1.3em", lineHeight: 0.8 }}>{whole(best.deals)}</b>
            {best.on === "" ? "" : ` on ${inside(best.on)}`}
          </p>
        )}
        {props.where !== null && (
          <p data-loss-where style={P}>
            {props.where}
          </p>
        )}
        <EndLine style={{ ...P, fontSize: "inherit" }} />
      </Glass>
    </div>
  );
}

/** UNDO, first of her tapes: on Regular a lost fight is gone back into. */
function BackIn(props: { readonly phone: boolean }) {
  if (useSnap().shell.undoDepth === 0) return null;
  return (
    <UndoPaper sign={props.phone ? 15 : 24} lies="row" style={{ display: "flex" }}>
      <UndoButton style={{ flexDirection: "row", gap: props.phone ? 4 : 8, minWidth: 0, fontSize: props.phone ? 18 : 28 }} />
    </UndoPaper>
  );
}

/**
 * How the page comes: she rolls in with her cart, the three come off it one after the other, a sixth of a second apart,
 * and the board just won on has its paint scraped off where it hangs. Nothing that is pressed moves: only what is drawn on it.
 */
const WHEELS_IN = 620;
/** How long she is glad of the run, ms: on the owner's line her picture for it comes a second after the page. */
const GLAD = 3500;
const COMES = (won: string | null): string => `
@keyframes wheels-in { from { transform: translateX(-110%); } }
@keyframes board-off { from { transform: translate(-60%, -150%) rotate(-64deg) scale(.3); opacity: 0; } 30% { opacity: 1; } }
@keyframes board-told { from { opacity: 0; } }
@keyframes scraped { from { stroke-dashoffset: 125; } to { stroke-dashoffset: 0; } }
[data-region="won-page"] .wheels-cart { animation: wheels-in ${WHEELS_IN}ms cubic-bezier(.15,.7,.3,1) backwards; }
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
  const tall = phone ? 82 : 170, her = Math.round(tall * 0.93);
  // She is glad of it once she has rolled in.
  const [mood, glad] = useWheelsMood();
  useEffect(() => {
    const t = setTimeout(() => glad("glad", GLAD), WHEELS_IN);
    return () => clearTimeout(t);
  }, [glad]);
  const title = (
    <>
      <h1 style={{ margin: 0, fontSize: phone ? 32 : 64, lineHeight: 1, textWrap: "balance" }}>{board === null ? "You won" : `You won on ${board.name}`}</h1>
      {props.named !== null && ending !== null && <EndingTitle title={props.named} ending={ending} size={phone ? "var(--fs-md)" : "var(--fs-xl)"} />}
    </>
  );
  const wall = <DealWall met={says.meant} />;
  const wheels = (
    <div className="row" data-region="wheels" style={{ gap: phone ? 12 : 24, flexWrap: "nowrap", alignItems: "center", flex: "none", height: tall }}>
      <div className="wheels-cart" style={{ position: "relative", flex: "none", height: tall, width: Math.round(tall * 1.28) }}>
        <WheelsStands page="won" tall={her} mood={mood} style={{ position: "absolute", left: 0, bottom: Math.round(tall * 0.04) }} />
      </div>
      <div className="col" style={{ gap: phone ? 4 : 0, alignItems: "flex-start", flex: "1 1 0", minWidth: 0 }}>
        {phone && <RunDid o={o} best={best} phone />}
        {/* On a phone the ways on take their whole row, so her wall hangs here. */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, alignSelf: "stretch" }}>
          <p data-region="wheels-says" style={{ ...P, flex: "1 1 0", minWidth: 0, fontSize: phone ? 18 : 30, lineHeight: phone ? 1.1 : undefined }}>{says.line !== null && `\u201c${says.line}\u201d`}</p>
          {phone && <span style={{ flex: "none" }}>{wall}</span>}
        </div>
      </div>
    </div>
  );
  const ways = (
    <div className="row" style={{ gap: phone ? 8 : 12, alignItems: "center", alignSelf: "stretch", marginTop: "auto" }}>
      <AgainButton label={AGAIN_WORDS} difficulty={o.run.difficulty} send={send} noDeal style={QUIET} />
      <OtherButton difficulty={o.run.difficulty} />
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

function TitleButton(props: { readonly send: Send<Shape>; readonly style?: CSSProperties }) {
  return (
    <TipButton words={{ title: "Title", line: "Back to the title." }} data-control="to-title" data-move-on="title" onClick={() => props.send({ kind: "title" })} style={props.style ?? QUIET}>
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
function Close(props: { readonly left: Left | null }) {
  useSnap();
  const by = useStore().ended()?.by ?? null;
  const { left } = props;
  const says = left !== null ? leftWords(left) : by === null ? null : `${by.name} beat you.`;
  if (says === null) return null;
  return (
    <div data-region="beaten">
      <p style={P}>{says}</p>
      {left !== null && !left.held && (
        <span aria-hidden="true" style={{ display: "block", height: "0.4em", margin: "0.15em 0", background: "color-mix(in srgb, var(--game-ink) 30%, transparent)" }}>
          <span style={{ display: "block", height: "100%", width: `${Math.max(1, (100 * left.hp) / left.of)}%`, background: "var(--game-rose-shade)" }} />
        </span>
      )}
      {/* A line is one blow: how close she was is the one she was still holding. */}
      {left !== null && heldWords(left) !== null && (
        <p data-region="unlanded" style={{ ...P, fontWeight: 700 }}>
          {heldWords(left)}
        </p>
      )}
    </div>
  );
}

/** How close a boss was. */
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
