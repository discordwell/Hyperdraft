import type { Address, AnyEntry, Ask, CardEntry, Course, Entries, FightEntry, FightRow, FoeEntry, Group, HintAt, Kind, Pic, Reached, RelicEntry, SectionId, SignEntry, StopEntry, WordEntry } from "../../../../wiki/src/entries.ts";
import type { AskHit, Index } from "../../../../wiki/src/find.ts";
import type { LitThing, Reason } from "../lit-thing.ts";
type OfKind<K extends Kind> = Extract<AnyEntry, {
    readonly kind: K;
}>["it"];
export type Wiki = {
    readonly e: Entries;
    readonly at: ReadonlyMap<string, AnyEntry>;
    readonly paths: ReadonlyMap<string, Address>;
    readonly stopTells: ReadonlyMap<string, Address>;
    readonly fights: ReadonlyMap<string, FightEntry>;
    readonly groups: ReadonlyMap<string, Group>;
    readonly asksOn: ReadonlyMap<string, readonly Ask[]>;
    readonly asks: ReadonlyMap<string, Ask>;
    readonly hints: ReadonlyMap<string, HintAt>;
    readonly signs: ReadonlyMap<string, SignEntry>;
    readonly sections: readonly SectionId[];
    index(): Index;
    speaking(word: string): {
        readonly cards: readonly CardEntry[];
        readonly relics: readonly RelicEntry[];
    };
};
export declare function madeOf(e: Entries): Wiki;
export declare const nameOf: (x: {
    readonly name: string;
    readonly beside?: string;
}) => string;
export declare const entry: <K extends Kind>(w: Wiki, kind: K, id: string) => OfKind<K> | null;
export declare const headOf: (w: Wiki, s: SectionId) => string;
export declare const tabOf: (w: Wiki, s: SectionId) => string;
export type Place = {
    readonly on: "table";
} | {
    readonly on: "now";
} | {
    readonly on: "entry";
    readonly to: Address;
    readonly ask: string | null;
    readonly way: string | null;
} | {
    readonly on: "section";
    readonly id: SectionId;
    readonly query: URLSearchParams;
} | {
    readonly on: "side";
    readonly cards: readonly string[];
} | {
    readonly on: "question";
    readonly q: string;
} | {
    readonly on: "why";
} | {
    readonly on: "nothing";
};
export declare function nowAt<P extends string | null>(w: Wiki, page: P): P | string;
export declare const NOW = "/now";
export declare const sideOf: (cards: readonly string[]) => string;
export declare function placeFrom(w: Wiki, asked: string | null): Place;
export declare function addressOf(w: Wiki, asked: string | null): string;
export declare function sectionOf(w: Wiki, p: Place): SectionId | null;
export declare function picOf(w: Wiki, to: string): Pic | null;
export declare const courseOf: (r: {
    readonly regular: Course;
    readonly hard?: Course;
}, hard: boolean) => Course;
export declare const openings: (f: FightEntry) => readonly (readonly FightRow[])[];
export declare function gangsOf(w: Wiki, act: number): readonly {
    readonly fight: FightEntry | null;
    readonly foes: readonly {
        readonly id: string;
        readonly n: number;
    }[];
}[];
export declare const actsOf: (w: Wiki) => readonly number[];
export declare const actName: (w: Wiki, act: number) => string;
export declare const healthWord: (w: Wiki) => string;
export declare const groundOf: (w: Wiki, act: number) => Pic | null;
export declare function neighbours(w: Wiki, f: FoeEntry): {
    readonly back: string;
    readonly on: string;
} | null;
export declare const shutBy: (x: {
    readonly waits?: {
        readonly act?: number;
        readonly met?: readonly string[];
        readonly secret?: true;
        readonly unsaid?: true;
    };
} | null | undefined, at: Reached, opened: ReadonlySet<string>, key: string) => "act" | "met" | null;
export declare const untold: (x: AnyEntry | undefined, at: Reached) => boolean;
export declare const signTold: (w: Wiki, s: SignEntry, at: Reached, opened: ReadonlySet<string>) => boolean;
export declare function lineOf(x: AnyEntry, tier?: number): string;
export declare function apartIn(w: Wiki, tos: readonly string[], hard: boolean): ReadonlyMap<string, string>;
export declare function byReason<T>(all: readonly T[], id: (x: T) => string, reasons: readonly Reason[]): readonly T[];
export declare const answersNow: (w: Wiki, { ask, itself }: AskHit, at: Reached, opened: ReadonlySet<string>) => boolean;
export declare const tierOf: (t: Pick<LitThing, "face">) => number;
export declare const nameAt: (x: AnyEntry, tier: number) => string;
export declare const cap: (s: string) => string;
export declare const costs: (asks: string) => string;
export declare const leadsOf: (w: Wiki, text: string) => readonly string[];
export declare const wordsOfCard: (w: Wiki, ids: readonly string[] | undefined) => readonly WordEntry[];
export declare const everywhere: (w: Wiki, word: string) => boolean;
export declare const rarer: (id: string | undefined) => number;
export declare const once: <T>(xs: readonly T[]) => readonly T[];
export declare const stopOf: (w: Wiki, id: string | undefined) => StopEntry | null;
export declare const pct: (x: number) => string;
export {};
