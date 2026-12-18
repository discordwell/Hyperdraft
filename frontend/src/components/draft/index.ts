/**
 * The client kit every Draft-door board builds on (docs/draft-door/PLAN.md §3.2-3.4). The word
 * counter is `src/test/wordsAtRest.ts`; the introduction's check is `./checkIntro`, for tests only.
 */

export { ActionLog, LOG_ICONS, LOG_LINES_AT_REST, appendedCount } from './ActionLog';
export type { ActionLogProps, LogEntry, LogIconKey } from './ActionLog';
export { EndScreen } from './EndScreen';
export type { EndNumber, EndScreenProps, Outcome } from './EndScreen';
export { Inspector, LONG_PRESS_MS, placePanel, useInspector } from './Inspector';
export type { Box, FaceHandlers, InspectorCard, InspectorProps, InspectorTarget, Point, Size } from './Inspector';
export { IntroScreens, findTerm, introParts, useFirstMatchIntro } from './IntroScreens';
export type { IntroContent, IntroPart, IntroScreen, IntroScreensProps } from './IntroScreens';
export { KeywordTip, glossaryHref, glossarySlug } from './KeywordTip';
export type { KeywordTipProps } from './KeywordTip';
export { DisabledReason, REFUSED_WITHOUT_REASON, RefusalNote, useRefusal, useTipCovered } from './RefusalNote';
export type { DisabledReasonProps, SubmitAnswer } from './RefusalNote';
export { TurnBanner } from './TurnBanner';
export type { TurnBannerProps, TurnState } from './TurnBanner';
export { CONCEDED_CAUSE, useConcede } from './useConcede';
export type { Concede } from './useConcede';
