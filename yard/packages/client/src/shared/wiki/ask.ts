// What the wiki says to a question typed in the panel's box (Panel.tsx): at once the wiki's own words, a question it
// answers in so many words first, else the search over its pages (the shell's wiki/search.ts); and where the page is the
// site's, its model's in their place when they come (the shell's wiki/ask.ts). A question of what one word means, or one
// the wiki answers itself, goes to no model, and a model that says the wiki holds no answer takes no named page's place.
//
// The owner, 2026-12-18: "I should be able to ask it to explain how a particular mechanic works and get a clean answer".

import { useEffect, useMemo, useState } from "react";
import type { ModelAnswer } from "../../../../shell/src/wiki/ask.ts";
import { askModel, hostedPage } from "../../../../shell/src/wiki/ask.ts";
import type { Answer } from "../../../../shell/src/wiki/search.ts";
import { actReached } from "../../../../shell/src/wiki/pages.ts";
import { answerLinks, answerLocal } from "../../../../shell/src/wiki/search.ts";
import { skin } from "../theme/skin.ts";
import type { WikiPages } from "./pages.ts";
import { GAME_TERMS, TERMS } from "./terms.ts";

/** An answer as drawn: its words, what heads them (the word asked of, or the wiki's own question), and its pages. */
export type Said = { readonly from: "wiki" | "model"; readonly head: string | null; readonly answer: string; readonly pages: readonly string[]; /** The page asked for by name that is still held back. */ readonly held: string | null };

/** What the wiki itself says to a question. */
export const wikiSays = (q: string, pages: WikiPages): Answer => answerLocal(q, pages.file, TERMS, GAME_TERMS);

/** Whether the wiki's own words are all that was asked. */
const settled = (own: Answer): boolean => own.term !== undefined || own.asked !== undefined || own.held !== undefined;

/** The answer drawn, of the wiki's own and the model's (null while it has none). */
export function saidOf(own: Answer, model: ModelAnswer | null, pages: WikiPages): Said {
  const from = model !== null && !settled(own) && (model.held || own.named !== true) ? "model" : "wiki";
  const said: Pick<Answer, "answer" | "pages"> = from === "model" ? model! : own;
  return { from, head: from === "model" ? null : (own.term ?? own.asked ?? null), answer: said.answer, pages: answerLinks(said, [...pages.byId.values()], TERMS, skin.title.name), held: from === "model" ? null : (own.held ?? null) };
}

/**
 * The model's answers by question and by how far the player's runs have come, so the way back to one asks for it once;
 * one lost on the way is asked again. The model is told the act, since the pages held back are held back from it too.
 */
const answers = new Map<string, Promise<ModelAnswer | null>>();
export function modelSays(q: string): Promise<ModelAnswer | null> {
  const act = actReached();
  const key = `${act} ${q}`;
  const had = answers.get(key);
  if (had !== undefined) return had;
  const asked = askModel(q, { act }).then((m) => {
    if (m === null) answers.delete(key);
    return m;
  });
  answers.set(key, asked);
  return asked;
}

/** The answer to `q`, the model's once it is in. */
export function useSaid(q: string, pages: WikiPages): Said {
  const own = useMemo(() => wikiSays(q, pages), [q, pages]);
  const [model, setModel] = useState<{ readonly q: string; readonly m: ModelAnswer } | null>(null);
  const ask = hostedPage() && !settled(own);
  useEffect(() => {
    if (!ask) return;
    let live = true;
    void modelSays(q).then((m) => {
      if (live && m !== null) setModel({ q, m });
    });
    return () => {
      live = false;
    };
  }, [q, ask]);
  return useMemo(() => saidOf(own, model?.q === q ? model.m : null, pages), [own, model, q, pages]);
}
