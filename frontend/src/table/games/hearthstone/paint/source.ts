/** Where a painting is fetched from to be set in glass: as large as the largest window asks for. */
export const sourceOf = (art: string): string => `${art}${art.includes('?') ? '&' : '?'}w=640`;
