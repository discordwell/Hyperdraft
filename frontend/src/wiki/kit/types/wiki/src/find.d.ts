import type { AnyEntry, Ask, Entries, SectionId } from "./entries.ts";
export declare function stem(word: string): string;
export declare const tokens: (s: string) => string[];
type Field = {
    readonly is: number;
    readonly long: boolean;
    readonly words: ReadonlySet<string>;
    readonly text: string;
};
type Way = {
    readonly own: readonly string[];
    readonly words: ReadonlySet<string>;
    readonly kind: string;
};
export type Doc = {
    readonly to: string;
    readonly entry: AnyEntry | null;
    readonly name: string;
    readonly section: SectionId;
    readonly fields: readonly Field[];
    readonly ways: readonly Way[];
};
type AskDoc = {
    readonly ask: Ask;
    readonly ways: readonly Way[];
    readonly answer: ReadonlySet<string>;
    readonly about: ReadonlySet<string>;
};
export type Index = {
    readonly docs: readonly Doc[];
    readonly asks: readonly AskDoc[];
    readonly stands: ReadonlyMap<string, number>;
    readonly many: number;
    readonly called: ReadonlyMap<string, readonly string[]>;
    readonly same: ReadonlyMap<string, string>;
};
export declare function indexOf(e: Entries): Index;
export type Hit = {
    readonly doc: Doc;
    readonly sum: number;
    readonly base: number;
    readonly exact: boolean;
};
export type AskHit = {
    readonly ask: Ask;
    readonly sum: number;
    readonly exact: boolean;
};
export type Found = {
    readonly hits: readonly Hit[];
    readonly asks: readonly AskHit[];
    readonly asked: boolean;
    readonly who: boolean;
    readonly means: string | null;
    readonly beats: string | null;
    readonly words: readonly string[];
};
export declare function find(index: Index, line: string): Found | null;
export type FoundGroup = {
    readonly section: SectionId;
    readonly hits: readonly Hit[];
    readonly all?: number;
};
export type Shown = {
    readonly asks: readonly AskHit[];
    readonly asksFirst: boolean;
    readonly groups: readonly FoundGroup[];
    readonly many: number;
};
export declare function shownOf(f: Found): Shown;
export {};
