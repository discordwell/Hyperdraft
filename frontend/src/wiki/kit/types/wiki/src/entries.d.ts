export declare const KINDS: {
    readonly c: "card";
    readonly e: "foe";
    readonly r: "relic";
    readonly t: "word";
    readonly v: "event";
    readonly s: "stop";
    readonly d: "deck";
    readonly u: "page";
};
export type Kind = keyof typeof KINDS;
export type Address = `${Kind}:${string}`;
export type Marked = string;
export type Pic = string;
export declare function runs(text: Marked): {
    readonly text: string;
    readonly to?: Address;
}[];
export declare const bare: (text: Marked) => string;
export declare const linksOf: (text: Marked) => Address[];
export type Waits = {
    readonly act?: number;
    readonly met?: readonly string[];
    readonly secret?: true;
    readonly unsaid?: true;
};
export type Reached = {
    readonly act: number;
    readonly met: {
        has(id: string): boolean;
    };
};
export declare const ALL_SEEN: Reached;
export declare const isOpen: (w: Waits | undefined, at: Reached) => boolean;
type Entry = {
    readonly id: string;
    readonly name: string;
    readonly beside?: string;
    readonly waits?: Waits;
    readonly asks?: readonly string[];
    readonly looks?: string;
};
export type Side = {
    readonly side?: string;
    readonly text: Marked;
    readonly cost?: string;
};
export type Tier = {
    readonly name?: string;
    readonly cost?: string;
    readonly worth?: number;
    readonly text: readonly Side[];
};
export type Row = {
    readonly head: string;
    readonly with: readonly Address[];
};
export type CardEntry = Entry & {
    readonly kind: string;
    readonly rarity?: string;
    readonly group?: string;
    readonly tiers: readonly [Tier, ...Tier[]];
    readonly does?: readonly string[];
    readonly words?: readonly string[];
    readonly face?: readonly string[];
    readonly goes?: readonly Row[];
    readonly starts?: number;
    readonly price?: string;
    readonly seen?: readonly number[];
    readonly exact?: readonly Marked[];
    readonly stats?: readonly {
        readonly label: string;
        readonly value: string | number;
    }[];
    readonly art?: Pic;
    readonly flavor?: string;
};
export type Group = {
    readonly id: string;
    readonly name: string;
    readonly chip?: string;
    readonly line: string;
};
export type TurnSign = {
    readonly sign: string;
    readonly n?: string;
    readonly times?: number;
    readonly at?: string;
    readonly say: string;
    readonly tone?: "hurts" | "quiet";
};
export type Turn = {
    readonly name?: string;
    readonly signs: readonly TurnSign[];
    readonly takes?: number;
    readonly takesOther?: number;
};
export type Course = {
    readonly turns: readonly Turn[];
    readonly then?: {
        readonly line: string;
        readonly moves: readonly (Turn & {
            readonly chance?: number;
        })[];
    };
};
export type FightRow = {
    readonly foe: string;
    readonly from?: number;
    readonly when?: string;
    readonly health?: {
        readonly regular: string;
        readonly hard?: string;
    };
    readonly regular: Course;
    readonly hard?: Course;
};
export type FightEntry = {
    readonly id: string;
    readonly name: string;
    readonly act: number;
    readonly kind: "first" | "plain" | "hard" | "boss";
    readonly where?: string;
    readonly event?: string;
    readonly rows: readonly FightRow[];
    readonly or?: readonly (readonly FightRow[])[];
    readonly lines?: readonly Marked[];
    readonly waits?: Waits;
};
export type FoeEntry = Entry & {
    readonly act: number;
    readonly role: "plain" | "hard" | "boss" | "helper";
    readonly health: {
        readonly regular: string;
        readonly hard?: string;
    };
    readonly rule: string;
    readonly hint?: string;
    readonly aims?: readonly string[];
    readonly exact?: readonly Marked[];
    readonly later?: readonly Marked[];
    readonly told?: readonly Marked[];
    readonly fights: readonly string[];
    readonly alone?: Omit<FightRow, "foe" | "health">;
    readonly words?: readonly string[];
};
export declare const coursesIn: (e: Pick<Entries, "fights" | "foes">) => readonly Course[];
export declare const signsIn: (c: Course) => readonly TurnSign[];
export type RelicEntry = Entry & {
    readonly text: Marked;
    readonly rarity?: string;
    readonly price?: string;
    readonly from?: number;
    readonly words?: readonly string[];
    readonly goes?: readonly Row[];
    readonly seen?: readonly number[];
    readonly exact?: readonly Marked[];
};
export type Way = {
    readonly id?: string;
    readonly when?: string;
    readonly name: string;
    readonly asks?: Marked;
    readonly gives: Marked;
    readonly leads?: readonly Address[];
};
export type EventEntry = Entry & {
    readonly kind: string;
    readonly act?: number;
    readonly pic?: Pic;
    readonly says?: {
        readonly by?: string;
        readonly text: string;
    };
    readonly text?: Marked;
    readonly ways?: readonly Way[];
    readonly note?: string;
};
export type EventKind = {
    readonly id: string;
    readonly name: string;
    readonly line?: string;
    readonly stop?: string;
    readonly pic?: Pic;
    readonly byName?: true;
};
export type StopEntry = Entry & {
    readonly line: string;
    readonly pic?: Pic;
    readonly text?: readonly Marked[];
    readonly word?: string;
};
export type WordEntry = Entry & {
    readonly sign?: string;
    readonly plain?: string;
    readonly known?: true;
    readonly short: Marked;
    readonly exact?: readonly Marked[];
    readonly later?: readonly Marked[];
    readonly group?: string;
    readonly first?: number;
    readonly shows?: Address;
};
export type DeckEntry = Entry & {
    readonly line: string;
    readonly text?: readonly Marked[];
    readonly cards: readonly {
        readonly id: string;
        readonly n: number;
    }[];
    readonly pic?: Pic;
};
export type PageEntry = Entry & {
    readonly text: readonly Marked[];
    readonly pic?: Pic;
    readonly under?: string;
};
export type Ask = {
    readonly id: string;
    readonly on: Address;
    readonly q: string;
    readonly a: Marked;
    readonly also?: readonly string[];
};
export type SignEntry = {
    readonly sign: string;
    readonly name: string;
    readonly line: string;
    readonly to?: Address;
    readonly under?: string;
    readonly looks?: string;
};
export type Step = {
    readonly head: string;
    readonly text: Marked;
    readonly shows?: readonly Pic[];
};
export type How = {
    readonly line?: string;
    readonly turn: readonly Step[];
    readonly hard?: readonly Step[];
    readonly run?: readonly Step[];
};
export type Plan = {
    readonly name: string;
    readonly text: readonly Marked[];
    readonly group?: string;
    readonly begins?: readonly Address[];
};
export type Mistake = {
    readonly head: string;
    readonly text: Marked;
    readonly pic?: Pic;
};
export declare const SECTIONS: readonly ["how", "cards", "decks", "foes", "relics", "events", "words", "hints", "plan"];
export type SectionId = (typeof SECTIONS)[number];
export type Section = {
    readonly name?: string;
    readonly short?: string;
    readonly pic?: Pic;
    readonly line?: string;
};
export declare const SECTION_OF: Readonly<Record<Kind, SectionId>>;
export type Say = {
    readonly relic?: readonly [one: string, many: string];
    readonly upgraded?: string;
    readonly money?: string;
    readonly other?: string;
    readonly acts?: readonly {
        readonly name: string;
        readonly ground?: Pic;
    }[];
    readonly rarities?: Readonly<Record<string, string>>;
    readonly relicHow?: Readonly<Record<string, string>>;
    readonly helper?: {
        readonly name: string;
        readonly pic?: Pic;
    };
    readonly health?: string;
    readonly over?: string;
    readonly examples?: readonly string[];
};
export declare const ENTRIES_V = 1;
export type Entries = {
    readonly v: typeof ENTRIES_V;
    readonly game: {
        readonly id: string;
        readonly title: string;
        readonly hook?: string;
    };
    readonly say: Say;
    readonly sections: Readonly<Partial<Record<SectionId, Section>>>;
    readonly how: How | null;
    readonly cards: readonly CardEntry[];
    readonly groups: readonly Group[];
    readonly decks: readonly DeckEntry[];
    readonly foes: readonly FoeEntry[];
    readonly fights: readonly FightEntry[];
    readonly aims: Readonly<Record<string, string>>;
    readonly relics: readonly RelicEntry[];
    readonly events: readonly EventEntry[];
    readonly eventKinds: readonly EventKind[];
    readonly stops: readonly StopEntry[];
    readonly words: readonly WordEntry[];
    readonly wordGroups: readonly {
        readonly id: string;
        readonly name: string;
    }[];
    readonly signs: readonly SignEntry[];
    readonly pages: readonly PageEntry[];
    readonly moved: Readonly<Partial<Record<Address, Address>>>;
    readonly same?: Readonly<Record<string, string>>;
    readonly asks: readonly Ask[];
    readonly plans: readonly Plan[];
    readonly mistakes: readonly Mistake[];
};
export declare const noEntries: (game: Entries["game"]) => Entries;
export declare function readEntries(raw: unknown): Entries | null;
export type AnyEntry = {
    readonly kind: "c";
    readonly to: Address;
    readonly it: CardEntry;
} | {
    readonly kind: "e";
    readonly to: Address;
    readonly it: FoeEntry;
} | {
    readonly kind: "r";
    readonly to: Address;
    readonly it: RelicEntry;
} | {
    readonly kind: "t";
    readonly to: Address;
    readonly it: WordEntry;
} | {
    readonly kind: "v";
    readonly to: Address;
    readonly it: EventEntry;
} | {
    readonly kind: "s";
    readonly to: Address;
    readonly it: StopEntry;
} | {
    readonly kind: "d";
    readonly to: Address;
    readonly it: DeckEntry;
} | {
    readonly kind: "u";
    readonly to: Address;
    readonly it: PageEntry;
};
export declare function allEntries(e: Entries): AnyEntry[];
export type HintAt = {
    readonly to: string;
    readonly head: string;
    readonly text: readonly Marked[];
    readonly about: readonly Address[];
    readonly pic?: Pic;
};
export declare const hintAt: (head: string) => string;
export declare function hintsOf(e: Entries): HintAt[];
export type SignAt = {
    readonly to: string;
    readonly of: SignEntry;
};
export declare const signAt: (s: SignEntry) => string;
export declare const wordOfSign: (e: Entries, s: SignEntry) => Address | null;
export declare const signsOf: (e: Entries) => SignAt[];
export declare const slugged: (id: string) => string;
export declare const pathOf: (to: Address) => string;
export declare const wayName: (w: Pick<Way, "when" | "name">) => string;
export declare const wayAt: (to: string, way: string) => string;
export declare function wayIn(page: string): {
    readonly to: string;
    readonly way: string | null;
};
export declare function placeOf(path: string, among: ReadonlyMap<string, Address>): {
    readonly to: Address;
} | {
    readonly section: SectionId;
} | null;
export declare function entryFaults(e: Entries): string[];
export {};
