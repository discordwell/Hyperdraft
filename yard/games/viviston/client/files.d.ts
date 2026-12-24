// What the build gives a module that TypeScript does not know of: a file's address, and the mode it is built in.
declare module "*.woff2" {
  const url: string;
  export default url;
}
interface ImportMeta {
  readonly env: { readonly DEV: boolean; readonly PROD: boolean; readonly MODE: string; /** The module is loaded in Node by the build, and no window sees it. */ readonly SSR: boolean; /** The game has a frame of its own for the wiki. */ readonly VITE_YARD_FRAMED?: boolean };
}
