export type Point = {
    readonly x: number;
    readonly y: number;
};
export type Size = {
    readonly w: number;
    readonly h: number;
};
export type Rect = {
    readonly x: number;
    readonly y: number;
    readonly w: number;
    readonly h: number;
};
export declare const PAGE_KINDS: readonly ["title", "newRun", "run", "fight", "reward", "service", "rest", "ending"];
export type PageKind = (typeof PAGE_KINDS)[number];
export declare const isPageKind: (s: string) => s is PageKind;
export declare const WORD_KINDS: readonly ["screen", "cards", "rules", "line", "tooltip", "prompt", "story"];
export type WordKind = (typeof WORD_KINDS)[number];
export declare const ATTR: {
    readonly pageKind: "data-page-kind";
    readonly pageOver: "data-page-over";
    readonly pending: "data-pending";
    readonly busy: "data-busy";
    readonly inert: "data-inert";
    readonly region: "data-region";
    readonly control: "data-control";
    readonly actionKey: "data-action-key";
    readonly pays: "data-pays";
    readonly goods: "data-goods";
    readonly whyNot: "data-why-not";
    readonly moveOn: "data-move-on";
    readonly outline: "data-outline";
    readonly points: "data-points";
    readonly cardUid: "data-card-uid";
    readonly cardZone: "data-card-zone";
    readonly facesAhead: "data-faces-ahead";
    readonly zone: "data-zone";
    readonly dragGhost: "data-drag-ghost";
    readonly arrow: "data-arrow";
    readonly drop: "data-drop";
    readonly dropBy: "data-drop-by";
    readonly veil: "data-veil";
    readonly valueOf: "data-value-of";
    readonly valueWaits: "data-value-waits";
    readonly valueSaid: "data-value-said";
    readonly plateOf: "data-plate-of";
    readonly numbersOf: "data-numbers-of";
    readonly blowsOn: "data-blows-on";
    readonly intentOf: "data-intent-of";
    readonly goesWith: "data-goes-with";
    readonly stepsWith: "data-steps-with";
    readonly chipGlyph: "data-chip-glyph";
    readonly chipN: "data-chip-n";
    readonly chipTimes: "data-chip-times";
    readonly statusOf: "data-status-of";
    readonly status: "data-status";
    readonly statusCount: "data-status-count";
    readonly words: "data-words";
    readonly card: "data-card";
    readonly tip: "data-tip";
    readonly tipLine: "data-tip-line";
    readonly cardName: "data-card-name";
    readonly turn: "data-turn";
    readonly stop: "data-stop";
    readonly stopKind: "data-stop-kind";
    readonly path: "data-path";
    readonly pathShut: "data-path-shut";
    readonly stopLifted: "data-stop-lifted";
    readonly stopMark: "data-stop-mark";
    readonly markOf: "data-mark-of";
    readonly markN: "data-mark-n";
    readonly dress: "data-dress";
    readonly caption: "data-caption";
    readonly frameWindow: "data-frame-window";
    readonly says: "data-says";
    readonly saysOf: "data-says-of";
    readonly saysN: "data-says-n";
    readonly saysOn: "data-says-on";
    readonly raisedOf: "data-raised-of";
    readonly fx: "data-fx";
};
export declare const SAYS: readonly ["stays", "leaves", "costs", "hits", "gains"];
export type SaysVerb = (typeof SAYS)[number];
export type Says = {
    readonly what: SaysVerb;
    readonly of: string;
    readonly n: number | null;
    readonly on: readonly string[];
};
export declare const saysOnValue: (keys: readonly string[]) => string;
export declare const saysOnKeys: (value: string) => string[];
export declare function saysAttrs(s: Says): Readonly<Record<string, string>>;
export declare const DRESS_PARTS: readonly ["face", "item", "progress"];
export type DressPart = (typeof DRESS_PARTS)[number];
export declare const CAPTION_WORDS = 12;
export declare function attrIs(name: string, value: string): string;
export declare const sel: {
    readonly action: (key: string) => string;
    readonly goods: (key: string) => string;
    readonly card: (uid: number) => string;
    readonly drop: (target: string) => string;
    readonly control: (name: string) => string;
};
export type Gesture = {
    readonly kind: "click";
    readonly at: string;
    readonly via?: readonly string[];
} | {
    readonly kind: "drag";
    readonly from: string;
    readonly to: string;
} | {
    readonly kind: "key";
    readonly key: string;
} | {
    readonly kind: "steps";
    readonly steps: readonly Gesture[];
};
export declare function firstControl(g: Gesture, drawn: (at: string) => boolean): string | null;
export declare function clicksOf(g: Extract<Gesture, {
    readonly kind: "click";
}>, drawn: (at: string) => boolean): readonly string[];
export type FrameRecord = {
    readonly id: string;
    readonly tags: readonly string[];
    readonly save: unknown;
};
export declare const WAY_BACK = "back";
export declare const encounterTag: (id: string) => string;
export declare const INTRO_TAG = "intro";
export declare const DEALS_TAG = "deals";
export declare const FRESH_DEAL_TAG = "deal-fresh";
export declare const dealsDrawn: (tags: readonly string[]) => boolean | "lost";
export declare const INTRO_SCREEN_TAG = "intro-screen";
export declare const introScreenOf: (tags: readonly string[]) => number;
export type IntroFacts = {
    readonly who: string;
    readonly doing: string;
    readonly screens?: readonly {
        readonly picture: string;
        readonly lines: readonly {
            readonly by: string | null;
            readonly text: string;
        }[];
    }[];
    readonly at?: number;
    readonly standIn?: boolean;
};
export type FigureFacts = {
    readonly figure: string;
    readonly statuses: Readonly<Record<string, number>>;
    readonly intent: {
        readonly unread: boolean;
        readonly chips: readonly {
            readonly glyph: string;
            readonly n: number | null;
            readonly times: number;
        }[];
    } | null;
};
export type GamePageFacts = {
    readonly budget: number | null;
    readonly clockWords?: readonly string[];
    readonly reach: readonly string[];
    readonly truth: Readonly<Record<string, number>>;
    readonly intro?: IntroFacts;
    readonly staging?: {
        readonly actor: string;
        readonly on: readonly string[];
        readonly by: readonly string[];
    };
    readonly figures?: readonly FigureFacts[];
    readonly map?: MapFacts;
    readonly scenes?: readonly SceneFacts[];
    readonly where?: Readonly<Record<string, string>>;
    readonly ahead?: AheadFacts;
};
export type AheadFacts = {
    readonly day: number;
    readonly lastDay: number;
    readonly days: readonly {
        readonly day: number;
        readonly kind: string;
        readonly name: string;
    }[];
};
export type SceneFacts = {
    readonly id: string;
    readonly lines: readonly string[];
};
export declare const SCENE_OVER = "scene";
export type MapFacts = {
    readonly stops: readonly MapStopFacts[];
    readonly paths: readonly (readonly [string, string])[];
    readonly kinds: Readonly<Record<string, string>>;
    readonly at: string | null;
    readonly next?: readonly string[];
    readonly after?: readonly string[];
    readonly shut?: readonly MapShut[];
    readonly bosses?: readonly {
        readonly act: number;
        readonly case: string;
        readonly name: string;
    }[];
};
export type MapShut = {
    readonly from: string;
    readonly to: string;
    readonly mark: string;
    readonly says: string;
};
export declare const UNKNOWN_KIND = "unknown";
export type MapStopFacts = {
    readonly id: string;
    readonly kind: string;
    readonly row?: number;
    readonly col?: number;
    readonly been?: "taken" | "passed";
    readonly name?: string;
    readonly case?: string;
    readonly says?: string;
    readonly pays?: {
        readonly gold: number;
        readonly relic: boolean;
        readonly card: boolean;
        readonly takes: readonly unknown[];
    };
    readonly modules?: readonly {
        readonly what: string;
        readonly n: number;
        readonly words: string;
    }[];
    readonly left?: {
        readonly says: string;
    };
    readonly waits?: {
        readonly n: number;
        readonly says: string;
    };
    readonly lifted?: {
        readonly says: string;
    };
};
export declare const STAGING_TAG = "staging";
export declare const MOMENT_TAG = "moment";
export declare const MOTION_TAG = "motion";
export declare const NAMES_TAG = "names";
export declare const STRUCK_POSES: readonly string[];
export type StageProbe = {
    readonly t: number;
    readonly acting: string | null;
    readonly figures: readonly {
        readonly id: string;
        readonly pose: string;
        readonly x: number;
        readonly y: number;
        readonly skew: number;
        readonly rotation: number;
        readonly rise: number;
        readonly flash: boolean;
        readonly alpha: number;
        readonly box: Rect | null;
        readonly act?: {
            readonly name: string;
            readonly at: number;
        };
        readonly place?: number;
    }[];
    readonly moving: boolean;
    readonly renders: number;
};
export type StageCueRecord = {
    readonly beats: readonly {
        readonly beat: string;
        readonly who?: string | null;
        readonly at?: readonly string[];
        readonly pose?: string;
        readonly as?: string;
    }[];
    readonly at: number;
    readonly dur: number;
    readonly snap: boolean;
    readonly replay: number;
};
export type SoundOutcome = "played" | "snap" | "locked" | "off" | "missing" | "deduped" | "late";
export type SoundLog = {
    readonly sound: string;
    readonly from: "event" | "beat" | "page" | "touch" | "far";
    readonly outcome: SoundOutcome;
    readonly bus: "effects" | "ui" | null;
    readonly replay: number;
    readonly seq: number;
    readonly rate?: number;
    readonly gain?: number;
};
export type AudioProbe = {
    readonly context: "none" | "suspended" | "running" | "closed" | "interrupted";
    readonly wants: string | null;
    readonly bed: {
        readonly id: string;
        readonly playing: boolean;
        readonly error: string | null;
    } | null;
    readonly beds: readonly {
        readonly id: string;
        readonly playing: boolean;
        readonly error: string | null;
    }[];
    readonly log: readonly SoundLog[];
    readonly errors: readonly string[];
};
export type ShellHooks = {
    readonly version: 2;
    readonly gameId: string;
    ready(): Promise<void>;
    frames(): readonly FrameRecord[];
    loadSave(save: unknown): Promise<void>;
    place(tags: readonly string[]): Promise<void>;
    settled(): Promise<void>;
    facts(): GamePageFacts;
    legal(): readonly {
        readonly key: string;
        readonly name: string;
    }[];
    gesture(key: string): Gesture | null;
    ahead(): readonly {
        readonly key: string;
        readonly page: PageKind;
        readonly state: string;
        readonly commits: boolean;
        readonly options: number;
    }[];
    here(): string | null;
    observation(): unknown;
    revision(): number;
    act(key: string): Promise<{
        readonly ok: true;
    } | {
        readonly ok: false;
        readonly reason: string;
    }>;
    press(key: string): Promise<{
        readonly ok: true;
    } | {
        readonly ok: false;
        readonly reason: string;
    }>;
    idle(): boolean;
    pressable?(at?: {
        readonly x: number;
        readonly y: number;
    }): boolean;
    holding?(to: {
        readonly x: number;
        readonly y: number;
    }): {
        readonly x: number;
        readonly y: number;
    };
    settle(): Promise<void>;
    setSpeed(speed: "normal" | "fast" | "instant"): void;
    readonly clock: {
        freeze(): void;
        advance(ms: number): Promise<void>;
        release(): void;
    };
    layout(): Readonly<Record<string, Rect>>;
    errors(): readonly string[];
    stage(): StageProbe | null;
    cues(): readonly StageCueRecord[];
    audio(): AudioProbe | null;
    readonly game: Readonly<Record<string, unknown>>;
};
