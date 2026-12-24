// The names of places in the wiki that are no page of an entry (wiki/store.ts opens them; the panel and the frame read
// them). They stand by themselves so that the frame needs nothing else of the shell's to know them.

/** The page a run is planned from, as the panel's pages are named: `openWiki(PLAN_PAGE)` opens it for a game that has one. */
export const PLAN_PAGE = "plan";

/** The place in the panel where a refused action's Why is answered, its reason in the state beside it (`openWhy`). */
export const WHY_PAGE = "why";

export const QUESTION = "q:";
/** The question a place in the panel answers, or null for a page. */
export const questionOf = (page: string | null): string | null => (page?.startsWith(QUESTION) === true ? page.slice(QUESTION.length) : null);
