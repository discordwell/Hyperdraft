// A trial of think:rooms-places (24 December), never to land: which of its changes to the rooms are on. P3 unset: all of
// them; P3=none: the rooms as they are on harrow/main; P3=crane,ball: only these.
const said = (globalThis as { readonly process?: { readonly env?: Readonly<Record<string, string | undefined>> } }).process?.env?.["P3"];
export const trial = (id: string): boolean => said === undefined || said === "" || said.split(",").includes(id);
