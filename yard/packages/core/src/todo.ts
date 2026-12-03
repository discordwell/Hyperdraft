/** Marks a function whose body a later unit writes. Every caller sees the real signature. */
export function notImplemented(what: string): never {
  throw new Error(`not implemented: ${what}`);
}
