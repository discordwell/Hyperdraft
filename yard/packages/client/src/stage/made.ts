// Which paintings have a 3D body in public/bodies (`char.<id>.<pose>`), as the build found them (scripts/made-bodies.ts).

declare const __BODIES__: readonly string[] | undefined;
export const MADE: readonly string[] = typeof __BODIES__ === "undefined" ? [] : __BODIES__;

const FIGHTERS: ReadonlySet<string> = new Set(MADE.filter((f) => f.startsWith("char.")).map((f) => f.split(".")[1]!));

/** Whether a person (by whose paintings he wears, catalog.ts `artIdOf`) fights as a body of his own. */
export const hasBody = (id: string): boolean => FIGHTERS.has(id);
