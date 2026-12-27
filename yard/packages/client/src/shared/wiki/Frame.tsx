// Harrow's hand to the wiki every game of ours has (packages/shell/src/wiki/frame/): what the frame draws with here, his
// cards, his pictures and his signs, and what it is told of the page under it, which steps back and stands still as long
// as the wiki is open. All of it comes behind the first scene (app/parts.ts WIKI), with the game's dress (theme/wiki-dress.ts).
//
// The owner, 2026-12-24: "Every game should have a wiki button and help so figure out a good consistent interface for that:
// every game wiki."

import type { CSSProperties, RefObject } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Observation } from "@yard/core";
import type { Entries } from "../../../../wiki/src/entries.ts";
import { signOf } from "../../../../wiki/src/meant.ts";
import { useLater as useShellLater } from "../../../../shell/src/app/later.ts";
import { hostedPage } from "../../../../shell/src/wiki/ask-site.ts";
import { ENTRIES } from "../../../../shell/src/wiki/entries.ts";
import type { CardLook, Draw, PicLook, SignLook } from "../../../../shell/src/wiki/frame/draw.ts";
import { madeOf, nowAt, untold } from "../../../../shell/src/wiki/frame/made.ts";
import type { Nav } from "../../../../shell/src/wiki/frame/Root.tsx";
import { WikiRoot } from "../../../../shell/src/wiki/frame/Root.tsx";
import type { LitPage } from "../../../../shell/src/wiki/frame/state.ts";
import { isLooking } from "../../../../shell/src/wiki/key.ts";
import type { LitThing } from "../../../../shell/src/wiki/lit-thing.ts";
import { litOn, standsAt } from "../../../../shell/src/wiki/lit-read.ts";
import { reachedNow } from "../../../../shell/src/wiki/pages.ts";
import { PLAN_PAGE } from "../../../../shell/src/wiki/places.ts";
import { Plan } from "../../../../shell/src/wiki/Planned.tsx";
import { closes } from "../../../../shell/src/ui/click.ts";
import { railOf, stoodBack } from "../../../../shell/src/wiki/room.ts";
import { Z, awayOf, pageAway, useStepBack } from "../../../../shell/src/wiki/step-back.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { inputKind } from "../app/input.ts";
import { useLater } from "../app/later.tsx";
import { usePace } from "../app/pace.ts";
import { FIGHT, PICTURES } from "../app/parts.ts";
import { useFrameNow } from "../layout/phone.ts";
import { isReal, nthOf } from "../assets/resolve.ts";
import { TAB_SIGNS, roomOf, signsOf } from "../ui/Corner.tsx";
import { SpeakerSign, soundTip } from "../ui/Speaker.tsx";
import { focusQuietly, useTip } from "../ui/Tip.tsx";
import { WIKI_DRESS } from "../theme/wiki-dress.ts";
import type { SymbolName } from "../theme/symbols.ts";
import { SYMBOLS } from "../theme/symbols.ts";
import { Art } from "../ui/Art.tsx";
import { Card } from "../ui/card/Card.tsx";
import { upgradeOf } from "../ui/card/words.ts";
import { Drawing, Sym, TRAIT_GLYPH } from "../ui/Sym.tsx";
import { pageOfThing } from "./keys.ts";
import { printedCard } from "./pages.ts";
import type { WikiState } from "./store.ts";
import { wiki } from "./store.ts";

export { Z } from "../../../../shell/src/wiki/step-back.ts";

// ---- what his pages draw ---------------------------------------------------------------------------------------------------

/** A card's height for its width of 1, as his hand holds it. */
const TALL = 1.4;
/** The least its words are drawn at. */
const READ_PX = 15;

const facesOf = (id: string) => {
  const face = printedCard(id);
  if (face === null) return [];
  const { up } = upgradeOf(face);
  return up === null ? [face] : [face, up];
};

/** Pictures with no act of their own are drawn as the first's; those that have one say it in their name. */
const act = 1;

function CardOf(props: CardLook) {
  const faces = facesOf(props.id), face = faces[Math.min(props.tier, faces.length - 1)];
  return face === undefined ? null : <Card face={face} act={act} w={props.w} h={Math.round(props.w * TALL)} textFloor={READ_PX} tip={false} />;
}

/** A sign of the page's table, one a foe's trait wears, or one of the four in the page's corner. */
function SignIn(props: SignLook) {
  const { name, size } = props;
  if (name in SYMBOLS) return <Sym name={name as SymbolName} size={size} />;
  const trait = TRAIT_GLYPH[name], tab = TAB_SIGNS[name];
  if (trait !== undefined) return <Drawing svg={trait} size={size} name={name} />;
  return tab === undefined ? null : <span style={{ display: "inline-grid", width: size, height: size, alignItems: "center" }}>{tab()}</span>;
}

/** A person stands on the floor of their box, by the painting that is theirs alone where there is one, and the next of a kind as whoever the fight has come in; a card, a thing of his or a place by its own picture. */
function PicOf(props: PicLook) {
  const { pic, w, h } = props, id = (pic.startsWith("e:") ? nthOf(pic.slice(2), props.nth ?? 0) : null) ?? pic.slice(2);
  const [assetKey, fit] = pic.startsWith("e:") ? [isReal(`own/${id}`) ? `own/${id}` : `char/${id}/idle`, "contain" as const] : pic.startsWith("r:") ? [`relic/${id}`, "contain" as const] : pic.startsWith("c:") ? [`card/${id}`, props.fit ?? "cover"] : [pic, props.fit ?? "contain"];
  return <Art assetKey={assetKey} act={act} fit={fit} within={{ w, h }} {...(props.alt === undefined ? {} : { alt: props.alt })} {...(pic.startsWith("e:") ? { style: { objectPosition: "50% 100%" } } : {})} />;
}

/** `bare`: END TURN says its own name. `own`: somebody who only looks on is called by the name he has. */
const DRAW: Draw = { Card: CardOf, shape: 1 / TALL, tiers: (id) => facesOf(id).length, Pic: PicOf, Sign: SignIn, bare: ["t:turn"], own: ["t:bystander"] };

// ---- the page under it -----------------------------------------------------------------------------------------------------

/** What was on the page and has an entry, as the wiki opened over it. */
let lit: readonly LitThing[] = [];

/** A card, by the page it leads to; its + stands behind its name. */
function cardOn(el: Element): { readonly face: { readonly upgraded: boolean; readonly tier: number; readonly title: string }; readonly el: Element } | null {
  if (el.getAttribute("data-thing")?.startsWith("c:") !== true) return null;
  const title = el.getAttribute("data-tip") ?? "", tier = /\+*$/.exec(title)![0].length;
  return { face: { title, tier, upgraded: tier > 0 }, el };
}

/**
 * What lies on the page to be read and lets every press through, the slip with a fight's odd rule (encounter/Says.tsx), takes
 * hits for as long as the page is read. Regression (somebody new, 2026-12-24): in the wiki's picture of the fight it was dark,
 * and nothing there led to the rule. So does the name under somebody who only looks on: unread, it was written on her once more.
 */
function hitThrough<T>(root: HTMLElement, read: () => T): T {
  const through = [...root.querySelectorAll<HTMLElement>('[data-region="says"][data-out], [data-name-under][data-thing]')].map((el) => ({ el, hits: el.style.pointerEvents, over: el.style.zIndex }));
  for (const { el } of through) {
    el.style.pointerEvents = "auto";
    // Whoever looks on takes the pointer over his own name.
    if (el.hasAttribute("data-name-under")) el.style.zIndex = "2";
  }
  try {
    return read();
  } finally {
    for (const { el, hits, over } of through) Object.assign(el.style, { pointerEvents: hits, zIndex: over });
  }
}

/** Where it opens: at the page asked for, else on the page he is on with its things lit, else, where nothing on it has an entry (the title), at how the game is played. */
function opensAt(page: string | null, inRun: boolean, form: "desk" | "phone"): string | null {
  lit = [];
  if (page !== null) return page === PLAN_PAGE ? "/plan" : page;
  const root = inRun ? document.querySelector<HTMLElement>('[data-region="app"]') : null;
  lit = root === null ? [] : hitThrough(root, () => litOn(root, { page: pageOfThing, card: cardOn }, form));
  return lit.length === 0 ? "/how" : null;
}

const NAV: Nav = {
  open: (page) => wiki.open(page),
  back: () => wiki.back(),
  close: () => wiki.close(),
  onTypes: wiki.onTypes,
  looking: isLooking,
};

/** The wiki, open or shut. `under`: all of the page but its corner, which steps back as it opens (App.tsx). */
export function WikiLayer(props: { readonly under: RefObject<HTMLDivElement | null> }) {
  const store = useStore();
  const state = useSyncExternalStore(wiki.subscribe, wiki.get, wiki.get);
  const f = useFrameNow()!, form = f.form ?? "desk";
  useStepBack(props.under, awayOf(state?.stack ?? null), { size: f.size, form }, usePace() > 0, store.clock);
  // What is large enough for a figure is less on a phone.
  const formNow = useRef(form);
  useLayoutEffect(() => {
    formNow.current = form;
  }, [form]);
  const [asks] = useState(() => {
    const at = (page: string | null): string | null => opensAt(page, store.getSnapshot().screen !== "title", formNow.current);
    // This part came after the press: the page still stands as it stood then, and is read now.
    if (state?.stack.at(0) === null) at(null);
    return at;
  });
  useEffect(() => {
    wiki.asksFirst(asks);
    return () => wiki.asksFirst(null);
  }, [asks]);
  return state === null ? null : <Open state={state} />;
}

const WORDS = { coming: "Opening the wiki", lost: "The wiki did not load.", again: "TRY AGAIN" } as const;

function Open(props: { readonly state: WikiState }) {
  const entries = useShellLater(ENTRIES);
  useEffect(() => {
    void ENTRIES.want();
    // Shut: the keyboard goes back where it was, once the page is live again, and says nothing of it. Regression (2026-12-24):
    // shut by Esc, the wiki left the words of the card that had led to it standing over the hand.
    return () => {
      const o = wiki.takeOpener();
      if (o !== null) requestAnimationFrame(() => focusQuietly(o, { preventScroll: true }));
    };
  }, []);
  // Escape shuts it from the first moment on; once its pages are here its keys are the frame's own.
  const here = entries.it !== null;
  useEffect(() => {
    if (here) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      wiki.close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [here]);
  return (
    <>
      {/* Its own ground, under the page: a press on it, beside what is lit, shuts the wiki. */}
      <div data-wiki-ground="" data-beside="" className="wk" aria-hidden="true" onClick={closes(() => wiki.close())} style={{ position: "absolute", inset: 0, zIndex: Z.ground, background: "var(--w-leaf, var(--slip))", boxShadow: "0 0 0 100vmax var(--w-leaf, var(--slip))" }} />
      {entries.it !== null ? (
        <Framed state={props.state} entries={entries.it} />
      ) : (
        <div data-region="wiki" role="dialog" aria-modal="true" aria-label="Wiki" className="wk" style={{ position: "absolute", inset: 0, zIndex: Z.frame, display: "grid", placeItems: "center", pointerEvents: "none" }}>
          <div role="status" className="paper col" style={{ alignItems: "center", gap: 12, padding: 20, pointerEvents: "auto" }}>
            <p style={{ margin: 0 }}>{entries.lost ? WORDS.lost : WORDS.coming}</p>
            {entries.lost && <button type="button" data-wiki-again="" onClick={() => void ENTRIES.want()}>{WORDS.again}</button>}
          </div>
        </div>
      )}
    </>
  );
}

/**
 * What the corner's signs take of the wiki, wide and high: the line that is asked and every small page keep off them.
 * Regression (somebody new, 2026-12-24, a phone): it said how wide they are and not how high, so they lay over the right
 * end of a foe's small page and cut "43 to 68 health" off.
 */
export const cornerRoom = (signs: number): CSSProperties => ({ "--corner-w": signs === 0 ? "0px" : `var(${roomOf(signs)})`, "--corner-h": signs === 0 ? "0px" : "var(--his-head)" }) as CSSProperties;

/** The speaker in the wiki's own head, over a page that has no corner. */
function SoundSign() {
  const store = useStore(), { sound } = useSnap().settings;
  const tip = useTip(soundTip(sound, inputKind() === "touch"));
  return (
    <button type="button" {...tip} className="wk-shut wk-sound" data-control="sound" aria-label={sound ? "Turn the sound off" : "Turn the sound on"} onClick={() => store.setSettings({ sound: !sound })}>
      <SpeakerSign sound={sound} />
    </button>
  );
}

function Framed(props: { readonly state: WikiState; readonly entries: Entries }) {
  const { state } = props;
  const w = madeOf(props.entries);
  const snap = useSnap();
  const f = useFrameNow()!, { size } = f, form = f.form ?? "desk";
  // Every picture has to be known here, whoever he has met.
  useLater(PICTURES);
  const [reached] = useState(reachedNow);
  const [types] = useState(() => inputKind() !== "touch");
  const signs = signsOf(snap, form === "phone");
  const obs: Observation | null = snap.shown ?? snap.obs;
  const enc = obs?.screen.view === "encounter" ? obs.screen : null;
  // What was lit as it opened stands for as long as it is open; the entries may have come after it.
  const things = useMemo(() => lit.map((t) => ({ ...t, to: nowAt(w, t.to) })).filter((t) => w.at.has(t.to) && !untold(w.at.get(t.to), reached)), [w]);
  const on = useMemo(
    (): LitPage => ({
      things,
      stands: () => {
        const page = pageAway()?.getBoundingClientRect();
        return things.map((t) => (page === undefined ? null : standsAt(t, page, size.w)));
      },
      at: stoodBack("table", size, form),
      fight: enc === null ? null : { id: enc.case.id, turn: enc.turn },
      over: (who) => (obs === null ? null : (FIGHT.got()?.meantOver(obs, Number(who.replace(/^\D+/, "")))?.map(signOf) ?? null)),
    }),
    [things, size.w, size.h, form, railOf(form), enc?.case.id, enc?.turn, obs],
  );
  // The page was read before anybody knew what has an entry, and nothing on it has.
  useEffect(() => {
    if (state.stack.at(-1) === null && things.length === 0) wiki.open("/how");
  }, []);
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: Z.frame, pointerEvents: "none", ...cornerRoom(signs.length) }}>
      <WikiRoot
        w={w}
        draw={DRAW}
        css={WIKI_DRESS}
        stack={state.stack}
        lit={on}
        hard={(obs?.run.difficulty ?? "regular") === "hard"}
        reached={reached}
        form={form}
        box={size}
        home={`${location.origin}${location.pathname}`}
        nav={NAV}
        types={types}
        // The corner's sign shuts it where the page has one.
        shuts={!signs.includes("rules")}
        // As its speaker stands over it there.
        sound={signs.includes("sound") ? null : <SoundSign />}
        backToLit
        Plan={Plan}
        answers={hostedPage()}
      />
    </div>
  );
}
