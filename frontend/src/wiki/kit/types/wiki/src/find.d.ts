import type { Address, AnyEntry, Ask, Entries, SectionId } from "./entries.ts";
export declare function stem(w: string): string;
export declare const tokens: (s: string) => string[];
type Field = {
    readonly weight: number;
    readonly words: ReadonlySet<string>;
    readonly text: string;
};
export type Doc = {
    readonly to: Address;
    readonly entry: AnyEntry;
    readonly section: SectionId;
    readonly fields: readonly Field[];
};
type AskDoc = {
    readonly ask: Ask;
    readonly ways: readonly ReadonlySet<string>[];
    readonly answer: ReadonlySet<string>;
};
export type Index = {
    readonly docs: readonly Doc[];
    readonly asks: readonly AskDoc[];
    readonly rare: Map<string, number>;
};
export declare function indexOf(e: Entries): Index;
export type Hit = {
    readonly doc: Doc;
    readonly sum: number;
    readonly base: number;
};
export type AskHit = {
    readonly ask: Ask;
    readonly sum: number;
};
export type Found = {
    readonly hits: readonly Hit[];
    readonly asks: readonly AskHit[];
    readonly asked: boolean;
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
