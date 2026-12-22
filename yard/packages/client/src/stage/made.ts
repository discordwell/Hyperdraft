// Which paintings have a 3D body in public/bodies (`char.<id>.<pose>`), as the build found them (scripts/made-bodies.ts).

declare const __BODIES__: readonly string[] | undefined;
export const MADE: readonly string[] = typeof __BODIES__ === "undefined" ? [] : __BODIES__;
