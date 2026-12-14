// Whether a stage of the game's own may draw (game.ts `Theatre`): not in Node, not on a page opened with `?nowebgl`, not
// in a browser with no WebGL2. Apart from scene.tsx so the shell's stage asks it without loading three.

export const unavailable = (): boolean => typeof location === "undefined" || new URLSearchParams(location.search).has("nowebgl") || typeof WebGL2RenderingContext === "undefined";
