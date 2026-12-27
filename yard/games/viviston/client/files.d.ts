// What the build gives a module that TypeScript does not know of: a file's address, and the mode it is built in.
declare module "*.woff2" {
  const url: string;
  export default url;
}
interface ImportMeta {
  readonly env: { readonly DEV: boolean; readonly PROD: boolean; readonly MODE: string; /** The module is loaded in Node by the build, and no window sees it. */ readonly SSR: boolean; /** The game has a frame of its own for the wiki. */ readonly VITE_YARD_FRAMED?: boolean; /** What the game is dressed in (`look/dress.ts`). */ readonly VITE_HOLDFAST_DRESS?: string; /** And in which hand that is drawn. */ readonly VITE_HOLDFAST_HAND?: string };
}
/** The small copies, packed by the build (the shell's `node/small.ts`); without it, in a test, the list itself. */
declare module "*/small.ts?sheets" {
  const sheets: readonly import("../../../packages/shell/src/art/small.ts").SmallSheet[] | object;
  export default sheets;
}
