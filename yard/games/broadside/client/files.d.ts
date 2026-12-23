// What the build gives a module that TypeScript does not know of: a file's address or its text.
declare module "*.woff2" {
  const url: string;
  export default url;
}
declare module "*.webp?inline" {
  const url: string;
  export default url;
}
declare module "*.css?inline" {
  const text: string;
  export default text;
}
declare module "*?worker&url" {
  const url: string;
  export default url;
}
interface ImportMeta {
  readonly env: Readonly<Record<string, unknown>> & { readonly DEV: boolean };
}
