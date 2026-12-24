/**
 * What stands in the place of a drawing that could not be built: nothing, and why is said in the console. The page goes on
 * with its plain picture, so without a word nobody would know, neither a player who tells of it nor a test that plays.
 */
export const unmade = (what: string, e: unknown): null => (console.error(`no ${what}:`, e), null);
