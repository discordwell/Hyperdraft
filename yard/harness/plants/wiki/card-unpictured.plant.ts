// A wiki whose card pages are words alone (the owner, BRIEF 5.12: the wiki leads with pictures; one page shows every
// card): its own checks pass, its card pages draw no picture, and no page lists every card. `wiki.pages` must fail it.
// `smallWiki(true)` is the same wiki with each card's picture and a page of every card: the check passes it.

import type { Plant } from "../../checks/types.ts";
import type { BuiltWiki, WikiCtx } from "../../checks/wiki/pages.check.ts";

const CARDS = ["jab", "brace", "lunge"];

export function smallWiki(whole: boolean): BuiltWiki {
  const page = (title: string, body: string) => `<!doctype html><title>${title}</title><main><h1>${title}</h1>${body}</main>`;
  const files = new Map<string, string>([
    ["index.html", page("Wiki", '<a href="cards/jab.html">Jab</a>')],
    ...CARDS.map((c): [string, string] => [`cards/${c}.html`, page(c, whole ? `<img data-art="card/${c}" alt="">` : "<p>Deal 6 damage.</p>")]),
    ["enemies/sentry.html", page("Sentry", '<img data-art="enemy/sentry" alt="">')],
  ]);
  if (whole) files.set("cards/index.html", page("Cards", CARDS.map((c) => `<a href="${c}.html">${c}</a>`).join("")));
  // The front page's "how this game differs" (wiki.pages, HO-B), whole or not: the plant is the pictures' alone.
  files.set("differ.html", page("How this game differs", '<section class="diff" id="d-reach"><h3>Reach</h3><p>A hit passes walls.</p></section>'));
  return { files, checks: [{ id: "links", title: "Every link points to a page that exists", ok: true, summary: "4 links", details: [] }] };
}

const plant: Plant = {
  id: "wiki.card-unpictured",
  rows: ["L101", "L104"],
  what: "a wiki whose card pages draw no picture and which has no page of every card",
  async make(game, ctx) {
    const planted: WikiCtx = { ...ctx, wiki: smallWiki(false), plant: plant.id };
    return { game, ctx: planted };
  },
};

export default plant;
