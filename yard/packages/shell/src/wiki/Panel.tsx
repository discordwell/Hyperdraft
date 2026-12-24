// What the game's wiki says inside its panel (Layer.tsx draws the panel; the YARD kit's design 2.3): an ask box on top
// (where the wiki file stands beside the page), which lists the pages whose name is being typed and answers a question
// asked, then one place: the game's words, an answer, or a page: a term's name, short, page, what makes it and what reads
// it (cards drawn small as the game draws them, each opening its own page) and the rules it rests on; a card's, a
// trophy's, a foe's or a rule's words and links. It comes behind the title, with its search (Layer.tsx `PANEL`).

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { AskFile, AskPage, GameTerms, Question } from "../../../wiki/src/registry.ts";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { Art, Picture } from "../ui/Art.tsx";
import { Glyph } from "../ui/Glyph.tsx";
import { foeFrame, paintedOf, useFoePicture } from "../ui/Foe.tsx";
import { Card, FACE_ASPECT, NARROW_UNDER } from "../ui/card/Card.tsx";
import { ScrollMore } from "../ui/ScrollMore.tsx";
import { Words } from "../ui/Words.tsx";
import type { ModelAnswer, WhyBody } from "./ask.ts";
import { askFile, askModel, cutQuestion, hostedPage } from "./ask.ts";
import type { Answered } from "./questions.ts";
import { questionsLike } from "./questions.ts";
import type { Answer } from "./search.ts";
import { actOf } from "./reached.ts";
import { actReached, onHard, openPages, pagesNow, showHeld, stoodNow, subscribePages, termPages } from "./pages.ts";
import { answerLinks, answerLocal, lineBeside, pagesTyped } from "./search.ts";
import type { WhyAsk } from "./store.ts";
import { Coming, bodyStyle } from "./Layer.tsx";
import { PLAN_PAGE, questionOf, WHY_PAGE, wiki } from "./store.ts";
import { useTerms } from "./terms.ts";

/** The panel's words (brand.md: few, said aloud). */
export const WIKI_WORDS = {
  ask: "Ask about a rule",
  askButton: "Ask",
  words: "Words",
  makes: "Makes it",
  reads: "Reads it",
  rests: "Rests on",
  questions: "Questions",
  like: "Questions like yours",
  road: "On the road",
  see: "See",
  showHeld: "Show it now",
  missing: "No page for that here.",
  why: "Why not?",
} as const;

/**
 * An answer drawn: where it came from (the wiki's own search, the site's model, the rules' reason), and for a refused
 * action's Why the engine's own reason, which stays above the model's answer.
 */
export type Drawn = Answer & { readonly from: "wiki" | "model" | "rules"; readonly reason?: string };

/**
 * The site's model's answer as drawn, in place of the wiki's own: a Why's keeps the engine's reason beside it (the ask
 * endpoint's contract: the engine's own reason is shown beside a why answer).
 * Regression (shell-wiki verify, round 2): the model's answer to a Why replaced the engine's reason whole.
 */
export function modelDrawn(m: ModelAnswer, reason: string | null): Drawn {
  return { answer: m.answer, pages: m.pages, from: "model", ...(reason === null ? {} : { reason }) };
}

/**
 * A list to look down, not a stack of buttons: each row on the panel's own ground in the letters its page is printed in,
 * a hairline between, the word first and a `›` at its end. Regression (2026-12-22, the owner's window): every entry was a
 * button in the display letters, louder than the page it opened, and nine words filled the panel.
 */
const ROW_CSS = `
.wiki-row { display: block; position: relative; box-sizing: border-box; width: 100%; margin: 0; padding: 7px 22px 7px 4px; border: none; border-top: var(--stroke-hair) solid color-mix(in srgb, currentColor 30%, transparent); border-radius: 0; background: none; color: inherit; font-family: var(--font-body); font-size: inherit; line-height: inherit; letter-spacing: normal; text-align: left; text-transform: none; }
@media (hover: hover) { .wiki-row:hover { background: color-mix(in srgb, currentColor 12%, transparent); } }
.wiki-row::after { content: "›"; position: absolute; right: 8px; top: 50%; transform: translateY(-50%); font-size: 1.3em; opacity: 0.6; }
.wiki-row .kw { margin-right: 0.35em; border-bottom: none; font-size: 1.15em; font-weight: 700; cursor: inherit; }
[data-wiki-head] > h2:not(:only-child) { display: none; }
`;

let installed = false;
function installRowCss(): void {
  if (installed || typeof document === "undefined") return;
  installed = true;
  const el = document.createElement("style");
  el.id = "yard-wiki-row";
  el.textContent = ROW_CSS;
  document.head.append(el);
}

/** A name in the game's own letters where it has some for it (game.ts `WikiParts.lettered`), said once. */
function Name(props: { readonly of: string; readonly at: "row" | "page" | "part" }) {
  const drawn = useStore().game.wiki?.lettered?.(props.of, props.at);
  return drawn === undefined ? props.of : (
    <>
      <span className="sr-only">{props.of}</span>
      {drawn}
    </>
  );
}

/**
 * The panel's insides. `tap`: the least a control of it is high. `head`: where the panel's own head keeps a place for the
 * ask box, as a sheet over a phone does, whose height is dear, and a page of the game's own. `more`: it says that it goes
 * on (ui/ScrollMore.tsx).
 */
export function WikiBody(props: { readonly tap: number; readonly head?: HTMLElement | null; readonly more?: boolean }) {
  installRowCss();
  const { tap } = props;
  const state = useSyncExternalStore(wiki.subscribe, wiki.get, wiki.get)!;
  const store = useStore();
  const phone = useForm() === "phone";
  const given = store.game.words.terms;
  const Index = store.game.wiki?.index;
  const [file, setFile] = useState<AskFile | null | undefined>(undefined);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let live = true;
    void askFile().then((f) => live && setFile(f));
    return () => {
      live = false;
    };
  }, []);
  // The file as this player may read it: a page held back comes in once a run has come to its act, or is asked to.
  const now = useSyncExternalStore(subscribePages, pagesNow, pagesNow);
  const open = useMemo(() => (file == null ? null : openPages(file)), [file, now]);
  const pages: readonly AskPage[] = useMemo(() => open?.pages ?? (given === undefined ? [] : termPages(given)), [open, given]);
  const byId = useMemo(() => new Map(pages.map((p) => [p.id, p])), [pages]);
  // The plan's page is the panel's own to draw (Layer.tsx): under it this stands as it was left.
  const places = state.stack.filter((p) => p !== PLAN_PAGE);
  const place = places.at(-1) ?? null;
  const question = questionOf(place);
  const [typed, setTyped] = useState(question ?? "");
  // A new place starts at its top, its question in the box; the way back leads to where the last one was left.
  const tops = useRef<number[]>([]);
  const depth = places.length;
  const was = useRef(0);
  useLayoutEffect(() => {
    if (body.current !== null) body.current.scrollTop = depth < was.current ? (tops.current[depth] ?? 0) : 0;
    was.current = depth;
    setTyped(question ?? "");
  }, [place, depth]);
  const naming = typed.trim() === (question ?? "") ? [] : pagesTyped(typed, pages);
  useEffect(() => {
    if (naming.length > 0 && body.current !== null) body.current.scrollTop = 0;
  }, [typed]);

  const ask = (q: string): void => {
    const asked = cutQuestion(q);
    if (asked !== question && /[\p{L}\p{N}]/u.test(asked)) wiki.ask(asked);
  };
  const box = file == null ? null : <AskBox tap={tap} typed={typed} onType={setTyped} onAsk={() => ask(typed)} />;
  return (
    <>
      {props.head == null ? box : createPortal(box, props.head)}
      <div ref={body} data-wiki-body="" onScroll={(e) => (tops.current[depth] = e.currentTarget.scrollTop)} style={bodyStyle(phone)}>
        {naming.length > 0 && (
          <section data-wiki-typed="" style={place === null ? {} : { marginBottom: 12, paddingBottom: 8, borderBottom: "var(--stroke-hair) solid var(--line)" }}>
            {naming.map((p) => (
              <PageRow key={p.id} page={p} says={lineBeside(p)} tap={tap} />
            ))}
          </section>
        )}
        {question !== null || place === WHY_PAGE ? (
          <Said key={place} question={question} why={place === WHY_PAGE ? state.why : null} file={open} pages={pages} byId={byId} tap={tap} onAsk={ask} />
        ) : place === null ? (
          // The names typed take the place of the list of words: a word of both stood there twice.
          naming.length === 0 && (
            <>
              {store.game.wiki?.front !== undefined && <FrontRow {...store.game.wiki.front} tap={tap} onAsk={(msg) => (wiki.close(), store.send({ kind: "local", msg }))} />}
              {Index === undefined ? <WordsIndex pages={pages} terms={given} tap={tap} all={store.game.wiki?.lettered === undefined || (tops.current[0] ?? 0) > 0} /> : <section data-wiki-page="index"><Index stood={stoodNow()} tap={tap} /></section>}
            </>
          )
        ) : (
          <PageView id={place} byId={byId} tap={tap} coming={file === undefined} />
        )}
      </div>
      {props.more === true && <ScrollMore list={body} name="wiki" whole=".wiki-row" />}
    </>
  );
}

function AskBox(props: { readonly tap: number; readonly typed: string; readonly onType: (q: string) => void; readonly onAsk: () => void }) {
  const phone = useForm() === "phone";
  return (
    <form
      data-wiki-ask=""
      className="row"
      style={{ gap: 6, flex: "none", flexWrap: "nowrap", margin: 0 }}
      onSubmit={(e) => {
        e.preventDefault();
        // A phone's own keyboard stands over the answer until the box has let go of it.
        if ((phone || matchMedia("(pointer: coarse)").matches) && document.activeElement instanceof HTMLElement) document.activeElement.blur();
        props.onAsk();
      }}
    >
      <input data-wiki-question="" type="text" value={props.typed} onChange={(e) => props.onType(e.currentTarget.value)} placeholder={WIKI_WORDS.ask} aria-label={WIKI_WORDS.ask} enterKeyHint="search" autoComplete="off" style={{ flex: 1, minWidth: 0, minHeight: props.tap, fontSize: 16, padding: "0 8px" }} />
      <button type="submit" style={{ minHeight: props.tap, padding: "0 12px" }}>
        {WIKI_WORDS.askButton.toUpperCase()}
      </button>
    </form>
  );
}

/**
 * The site's model's answers by what it was sent, so the way back to an answer asks for it no second time. One lost on the
 * way is asked again.
 */
const told = new Map<string, Promise<ModelAnswer | null>>();
function modelSays(q: string, opts: { readonly kind: "ask" | "why"; readonly act: number; readonly state?: WhyBody }): Promise<ModelAnswer | null> {
  const key = JSON.stringify([q, opts]);
  const had = told.get(key);
  if (had !== undefined) return had;
  const asked = askModel(q, opts).then((m) => {
    if (m === null) told.delete(key);
    return m;
  });
  told.set(key, asked);
  return asked;
}

type SaidProps = {
  /** The question answered here; null for a Why. */
  readonly question: string | null;
  readonly why: WhyAsk | null;
  readonly file: AskFile | null;
  readonly pages: readonly AskPage[];
  readonly byId: ReadonlyMap<string, AskPage>;
  readonly tap: number;
  readonly onAsk: (q: string) => void;
};

/** An answer in its own place: the wiki's words at once (a Why's, the rules' reason), and on the site's page its model's when they come. */
function Said(props: SaidProps) {
  const { why, file, pages } = props;
  const { game } = useStore();
  const { model, obs } = useSnap();
  const act = actOf(game, obs) ?? 1;
  const terms = useTerms();
  const reason = why?.reason ?? null;
  const q = reason === null ? (props.question ?? "") : `Why can't I do that? ${reason}`;
  const own = useMemo((): Answer => (reason === null ? answerLocal(q, file, terms, game.words.terms, act) : { answer: reason, pages: [] }), [q, reason, file, terms, game, act]);
  // The game's own questions nearest to the one asked stand under whatever answers it.
  const like = useMemo(() => (reason === null ? questionsLike(q, pages, terms) : []), [q, reason, pages, terms]);
  const [said, setSaid] = useState<ModelAnswer | null>(null);
  // What a term is, and nothing more, is its own page's to say, and so is the answer to a question of the game's own: the
  // model is not asked (search.ts `meaningAsked`, questions.ts `questionAsked`). Nor is it of a page held back, which it
  // is not sent.
  const asks = hostedPage() && own.term === undefined && own.asked === undefined && own.held === undefined;
  useEffect(() => {
    if (!asks) return;
    let live = true;
    const state = why === null ? {} : { state: { action: why.action, reason: why.reason, ...(game.wiki?.why?.(model) ?? {}) } };
    void modelSays(q, { kind: why === null ? "ask" : "why", act: actReached(), ...state }).then((m) => live && setSaid(m));
    return () => {
      live = false;
    };
  }, [q, asks]);
  // Regression (2026-12-21): "Why did the monster hit harder after it got out?" had its page's words at once, and then the
  // model, sent other pages, put "I can only answer questions about ..." in their place.
  const answer: Drawn = said !== null && (said.held || (own.named !== true && reason === null)) ? { ...modelDrawn(said, reason), ...(own.road === undefined ? {} : { road: own.road }) } : { ...own, from: reason === null ? "wiki" : "rules" };
  // Its pages are read against the wiki file as drawn (`answerLinks`), which may come in after a Why is asked.
  return <AnswerView answer={answer} byId={props.byId} tap={props.tap} like={like} onChoose={(x) => props.onAsk(x.question.q)} />;
}

/** A page's link: its title, or for a card the game's own face of it, small. */
function PageLink(props: { readonly id: string; readonly byId: ReadonlyMap<string, AskPage>; readonly tap: number; readonly face?: boolean }) {
  const store = useStore();
  const phone = useForm() === "phone";
  const p = props.byId.get(props.id);
  const face = props.face === true && props.id.startsWith("c:") ? (store.game.wiki?.cardFace?.(props.id.slice(2)) ?? null) : null;
  // A page the wiki file does not hold, and no face of it: no link to nothing.
  if (p === undefined && face === null) return null;
  const title = p?.title ?? props.id.slice(2);
  if (face !== null) {
    // On a phone the page's words are 12 px or more: the face is drawn as wide as a face that is not narrow, where its
    // title has room at 12 or more (at 96, "Scaffold Guard" stepped down to 11), and without its kind tag, which every
    // face draws at 11. A title too long even for that can still step down to the phone's floor, 11. A page of the game's
    // own (game.ts `Views.rules`) has the width of the screen for them, so what they say is read there as well.
    const w = phone || store.game.views.rules !== undefined ? NARROW_UNDER : 96;
    return (
      <button type="button" data-wiki-link={props.id} aria-label={title} onClick={() => wiki.open(props.id)} style={{ padding: 2, minHeight: props.tap, background: "none", border: "none" }}>
        <Card face={face} w={w} h={Math.round(w / FACE_ASPECT)} tips={false} kindWord={!phone} />
      </button>
    );
  }
  return (
    <button type="button" data-wiki-link={props.id} onClick={() => wiki.open(props.id)} style={{ minHeight: props.tap, padding: "2px 10px", textTransform: "none", fontFamily: "var(--font-body)", fontSize: "inherit", letterSpacing: "normal" }}>
      {title}
    </button>
  );
}

function Links(props: { readonly ids: readonly string[]; readonly byId: ReadonlyMap<string, AskPage>; readonly tap: number; readonly faces?: boolean; readonly heading?: string }) {
  const ids = props.ids.filter((id, i, all) => all.indexOf(id) === i && (props.byId.has(id) || id.startsWith("c:")));
  if (ids.length === 0) return null;
  return (
    <section style={{ marginTop: 10 }}>
      {props.heading !== undefined && <h3 style={{ margin: "0 0 4px", fontSize: "var(--fs-md)" }}><Name of={props.heading} at="part" /></h3>}
      <div className="row" style={{ gap: 6, flexWrap: "wrap", alignItems: "flex-start" }}>
        {ids.map((id) => (
          <PageLink key={id} id={id} byId={props.byId} tap={props.tap} face={props.faces === true} />
        ))}
      </div>
    </section>
  );
}

type AnswerProps = {
  readonly answer: Drawn;
  readonly byId: ReadonlyMap<string, AskPage>;
  readonly tap: number;
  /** The game's own questions offered under it, and what choosing one does. */
  readonly like?: readonly Answered[];
  readonly onChoose?: (x: Answered) => void;
};

export function AnswerView(props: AnswerProps) {
  const terms = useTerms();
  const store = useStore();
  const title = store.game.words.title;
  const { held, fits = [] } = props.answer;
  const heads = props.answer.term ?? props.answer.asked ?? fits[0]?.question.q;
  const [, beside] = fits;
  // The pages it rests on: those it gives and those it and a Why's reason name, read against the pages the panel holds now.
  const links = useMemo(() => {
    const a = props.answer;
    const said = a.reason === undefined ? a : { ...a, answer: `${a.answer}\n${a.reason}` };
    return answerLinks(said, [...props.byId.values()], terms, title);
  }, [props.answer, props.byId, terms, title]);
  const road = (props.answer.road ?? []).filter((id) => !links.includes(id)).flatMap((id) => props.byId.get(id) ?? []);
  return (
    <section data-wiki-answer="" data-from={props.answer.from} aria-live="polite">
      {(props.answer.from === "rules" || props.answer.reason !== undefined) && <h3 style={{ margin: "0 0 4px", fontSize: "var(--fs-md)" }}><Name of={WIKI_WORDS.why} at="part" /></h3>}
      {/* What a term is, or a question of the game's own: its name, or the question, over its page's words for it. */}
      {heads !== undefined && (
        <h3 data-wiki-meaning="" style={{ margin: "0 0 4px", fontSize: "var(--fs-md)" }}>
          {heads}
        </h3>
      )}
      {/* A Why the model answered: the engine's own reason first, as it was shown at once. */}
      {props.answer.reason !== undefined && (
        <p data-wiki-reason="" style={{ margin: "0 0 6px", fontWeight: 700 }}>
          {props.answer.reason}
        </p>
      )}
      {/* Plain text, never markup: an answer can hold what the player typed. */}
      <p style={{ margin: 0, whiteSpace: "pre-line" }}>{props.answer.answer}</p>
      {/* A second question of the game's own that fits about as well, with its answer. */}
      {beside !== undefined && (
        <div data-wiki-beside={beside.question.id} style={{ marginTop: 10 }}>
          <h3 style={{ margin: "0 0 4px", fontSize: "var(--fs-md)" }}>{beside.question.q}</h3>
          <p style={{ margin: 0 }}>{beside.question.a}</p>
        </div>
      )}
      {held !== undefined && (
        <button type="button" data-wiki-held={held} onClick={() => (showHeld(held), wiki.open(held))} style={{ marginTop: 6, minHeight: props.tap, padding: "2px 12px" }}>
          {WIKI_WORDS.showHeld.toUpperCase()}
        </button>
      )}
      <Links ids={links} byId={props.byId} tap={props.tap} />
      {road.length > 0 && (
        <div data-wiki-road="" style={{ marginTop: 10 }}>
          <h3 style={{ margin: "0 0 4px", fontSize: "var(--fs-md)" }}>
            <Name of={WIKI_WORDS.road} at="part" />
          </h3>
          {road.map((p) => (
            <PageRow key={p.id} page={p} says={lineBeside(p)} tap={props.tap} />
          ))}
        </div>
      )}
      <Like of={(props.like ?? []).filter((x) => x.question.q !== props.answer.asked && !fits.includes(x))} tap={props.tap} onChoose={props.onChoose} />
    </section>
  );
}

/** A row that opens a page: its name, and what it says in a line. */
function PageRow(props: { readonly page: AskPage; readonly says: string; readonly tap: number }) {
  return (
    <button type="button" className="wiki-row" data-wiki-link={props.page.id} onClick={() => wiki.open(props.page.id)} style={{ minHeight: props.tap }}>
      <span className="kw">
        <Name of={props.page.title} at="row" />
      </span> {props.says}
    </button>
  );
}

/** The game's own line at the head of the list (game.ts `WikiParts.front`). */
function FrontRow<M>(props: { readonly title: string; readonly says: string; readonly msg: M; readonly tap: number; readonly onAsk: (msg: M) => void }) {
  return (
    <button type="button" className="wiki-row" data-wiki-front="" onClick={() => props.onAsk(props.msg)} style={{ minHeight: props.tap, marginBottom: 12 }}>
      <span className="kw">{props.title}</span> {props.says}
    </button>
  );
}

/** The game's own questions nearest to the one asked, each a tap from its answer. */
function Like(props: { readonly of: readonly Answered[]; readonly tap: number; readonly onChoose: ((x: Answered) => void) | undefined }) {
  if (props.of.length === 0) return null;
  return (
    <div data-wiki-like="" style={{ marginTop: 10 }}>
      <h3 style={{ margin: "0 0 4px", fontSize: "var(--fs-md)" }}>
        <Name of={WIKI_WORDS.like} at="part" />
      </h3>
      {props.of.map((x) => (
        <button key={x.question.id} type="button" className="wiki-row" data-wiki-like-one={x.question.id} onClick={() => props.onChoose?.(x)} style={{ minHeight: props.tap }}>
          {x.question.q}
        </button>
      ))}
    </div>
  );
}

/** With how many words the list opens where all of them at once are slow to draw: twice what any page shows. */
export const WORDS_FIRST = 24;
/** The others come once what opens it has come to rest, or as it is first scrolled. */
const OTHERS_MS = 500;

/**
 * The game's words, each a way to its page: the panel opened from its Rules control. They stand in the order the game
 * lists its terms in, before the wiki file is read and after, so the list does not move under the player. `all` false: it
 * opens with the first of them (`WORDS_FIRST`). Regression (a game's rules, 2026-12-23): seventy names cut into
 * letters took two and a half times as long to open as the same names in words.
 */
export function WordsIndex(props: { readonly pages: readonly AskPage[]; readonly terms?: GameTerms | undefined; readonly tap: number; readonly all?: boolean }) {
  const [all, setAll] = useState(props.all !== false);
  useEffect(() => {
    if (all) return;
    const come = () => setAll(true);
    const at = setTimeout(come, OTHERS_MS);
    // A scroll is not told to what holds the thing scrolled, but is seen on its way down to it.
    window.addEventListener("scroll", come, { capture: true, once: true });
    return () => {
      clearTimeout(at);
      window.removeEventListener("scroll", come, { capture: true });
    };
  }, [all]);
  const place = new Map(props.terms?.terms.map((t, i) => [`t:${t.id}`, i]));
  const at = (p: AskPage) => place.get(p.id) ?? place.size;
  const termsOf = props.pages.filter((p) => p.kind === "term").sort((a, b) => at(a) - at(b));
  return (
    <section data-wiki-page="index">
      <h3 style={{ margin: "0 0 6px", fontSize: "var(--fs-md)" }}>
        <Name of={WIKI_WORDS.words} at="part" />
      </h3>
      {(all ? termsOf : termsOf.slice(0, WORDS_FIRST)).map((p) => (
        <PageRow key={p.id} page={p} says={p.short ?? ""} tap={props.tap} />
      ))}
    </section>
  );
}

/** The questions a page answers, each with its answer under it. */
function Questions(props: { readonly of: readonly Question[]; readonly own: string | undefined }) {
  if (props.of.length === 0) return null;
  return (
    <section data-wiki-questions="" style={{ marginTop: 10 }}>
      <h3 style={{ margin: "0 0 4px", fontSize: "var(--fs-md)" }}>
        <Name of={WIKI_WORDS.questions} at="part" />
      </h3>
      <dl style={{ margin: 0 }}>
        {props.of.map((x) => (
          <div key={x.id} style={{ margin: "0 0 8px" }}>
            <dt style={{ fontWeight: 700 }}>
              <Words text={x.q} not={props.own} way="link" />
            </dt>
            <dd style={{ margin: 0 }}>
              <Words text={x.a} not={props.own} way="link" />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** The side of a page's picture, in px: a foe's at rest, a trophy's. */
const PICTURE = { foe: { desk: 132, phone: 112 }, trophy: { desk: 88, phone: 80 } } as const;

/**
 * What a page is about, drawn beside its name as the game draws it: a card's face, a trophy's picture, a foe at rest (its
 * figure on a stage built in 3D, `WikiParts.foes`), by the names every shell game's pictures go by (art/names.ts). Nothing
 * on a word's or a rule's page, nor for a foe with no picture. Regression (the kit, 2026-12-22): the page of a thing
 * pointed at on the screen was words alone.
 */
function PagePicture(props: { readonly page: AskPage }) {
  const { game } = useStore();
  const phone = useForm() === "phone";
  const { kind } = props.page;
  const id = props.page.id.slice(2);
  const foe = useFoePicture(kind === "foe" ? id : null);
  const at: CSSProperties = { float: "right", margin: "0 0 8px 12px" };
  if (kind === "card") {
    const face = game.wiki?.cardFace?.(id) ?? null;
    if (face === null) return null;
    return (
      <span data-wiki-picture={props.page.id} style={at}>
        <Card face={face} w={NARROW_UNDER} h={Math.round(NARROW_UNDER / FACE_ASPECT)} tips={false} kindWord={!phone} />
      </span>
    );
  }
  if (kind !== "foe" && kind !== "trophy") return null;
  // A figure still being drawn keeps its place, so the words beside it do not move when it comes (BRIEF 5.13).
  if (kind === "foe" && foe === null) return null;
  const side = PICTURE[kind][phone ? "phone" : "desk"];
  const frame = foeFrame(kind === "foe" ? paintedOf(game, id) : null, side, 1.5);
  return (
    <span data-wiki-picture={props.page.id} style={{ ...at, position: "relative", overflow: "hidden", width: frame.w, height: frame.h }}>
      {kind === "trophy" && <Art artKey={`relic/${id}`} w={side} h={side} fit="contain" />}
      {foe !== null && foe !== "waiting" && <Picture url={foe.url} style={frame.img} />}
    </span>
  );
}

/** A foe's move by its signs, as the fight draws them over it: each glyph with its number, before the move's own line. */
function MoveSigns(props: { readonly signs: readonly { readonly glyph: string; readonly n: string }[] }) {
  return (
    <span data-wiki-signs="" style={{ display: "inline-flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginRight: 8, verticalAlign: "middle", fontWeight: 700 }}>
      {props.signs.map((s, i) => (
        <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
          <Glyph name={s.glyph} size={18} />
          {s.n}
        </span>
      ))}
    </span>
  );
}

/** A term page's lines that list its makers and readers, as the wiki file writes them. */
const LISTED = { makes: /^(Makes it: |Made by the rules? )/, reads: /^Reads it: / } as const;

/** `coming`: the wiki file is on its way, so a page not here yet is not a page there is none of. */
export function PageView(props: { readonly id: string; readonly byId: ReadonlyMap<string, AskPage>; readonly tap: number; readonly coming?: boolean }) {
  const { game, lastDifficulty } = useStore();
  const p = props.byId.get(props.id);
  if (p === undefined) return <section data-wiki-page={props.id}>{props.coming === true ? <Coming lost={false} tap={props.tap} /> : <p>{WIKI_WORDS.missing}</p>}</section>;
  const own = p.kind === "term" ? p.id.slice(2) : undefined;
  // A term page's text ends with what makes and reads it, by name (the file's writer, packages/wiki/src/ask.ts, says it
  // for the model): the page draws those as its own sections, so the lines are not said twice.
  const listedBelow = (l: string): boolean => p.kind === "term" && ((LISTED.makes.test(l) && (p.makes ?? []).length > 0) || (LISTED.reads.test(l) && (p.reads ?? []).length > 0));
  const lines = p.text.split("\n").filter((l) => l.trim() !== "" && l.trim() !== p.short?.trim() && l.trim() !== p.title.trim() && !listedBelow(l.trim()));
  const rests = p.links.filter((id) => id.startsWith("u:"));
  const rest = p.links.filter((id) => !id.startsWith("u:") && !(p.makes ?? []).includes(id) && !(p.reads ?? []).includes(id));
  // The numbers of a foe's moves are those of the run being played, where the game says its moves apart.
  const hard = lastDifficulty === "hard";
  const moves = p.kind === "foe" ? (game.wiki?.foeSigns?.(p.id.slice(2), hard) ?? []) : [];
  const moveOf = (l: string) => moves.find((m) => l.startsWith(`${m.of}: `));
  const out: ReactNode[] = lines.map((line, i) => {
    const move = moveOf(line);
    const signs = (move?.signs.length ?? 0) > 0 ? move!.signs : undefined;
    const l = hard && moves.length > 0 && (move !== undefined || line.startsWith("Health ")) ? onHard(line) : line;
    return (
      <p key={i} style={{ margin: "0 0 6px" }}>
        {signs !== undefined && <MoveSigns signs={signs} />}
        <Words text={l} not={own} way="link" />
      </p>
    );
  });
  const drawn = game.wiki?.page?.(p, hard) ?? null;
  return (
    <article data-wiki-page={p.id} data-wiki-kind={p.kind}>
      <div data-wiki-part="says">
        {drawn?.sign == null ? drawn?.whole !== true && <PagePicture page={p} /> : <span data-wiki-sign="">{drawn.sign}</span>}
        <h3 style={{ margin: "0 0 4px", fontSize: "var(--fs-lg)" }}>
          <Name of={p.title} at="page" />
        </h3>
        {p.short !== undefined && (
          <p data-wiki-short="" style={{ margin: "0 0 8px", fontWeight: 700 }}>
            <Words text={p.short} not={own} way="link" />
          </p>
        )}
        {drawn?.body ?? out}
        {drawn?.whole !== true && <Questions of={p.questions ?? []} own={own} />}
      </div>
      <div data-wiki-part="lists">
        {p.kind === "term" && <Links heading={WIKI_WORDS.makes} ids={p.makes ?? []} byId={props.byId} tap={props.tap} faces />}
        {p.kind === "term" && <Links heading={WIKI_WORDS.reads} ids={p.reads ?? []} byId={props.byId} tap={props.tap} faces />}
        {drawn?.whole !== true && <Links heading={WIKI_WORDS.rests} ids={rests} byId={props.byId} tap={props.tap} />}
        {p.kind !== "term" && drawn?.whole !== true && <Links heading={WIKI_WORDS.see} ids={rest} byId={props.byId} tap={props.tap} />}
      </div>
    </article>
  );
}
