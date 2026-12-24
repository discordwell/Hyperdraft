import type { EventEntry } from "../../../../../wiki/src/entries.ts";
export declare function WaysOf(props: {
    readonly of: EventEntry;
}): import("react/jsx-runtime").JSX.Element;
export declare function EventsPage(): import("react/jsx-runtime").JSX.Element;
export declare function EventPage(props: {
    readonly id: string;
    readonly ask: string | null;
}): import("react/jsx-runtime").JSX.Element | null;
export declare function StopPage(props: {
    readonly id: string;
    readonly ask: string | null;
}): import("react/jsx-runtime").JSX.Element | null;
