// Apart from player.ts, for the page that stands before the script, which brings nothing of the app.

let awake: Promise<unknown> | null = null;

/**
 * Has the browser ask the machine for its sound while the page goes on. Chrome does so as the first context is made, and
 * holds the page still until the answer comes: 30 to 110 ms here on the press that made it, and 3 to 6 once the page has
 * asked for the sound devices (2026-12-25). Nobody is asked for a permission. Elsewhere a context costs nothing.
 */
export function wakeSound(): Promise<unknown> {
  const { mediaDevices, userAgentData } = navigator as { readonly mediaDevices?: MediaDevices; readonly userAgentData?: unknown };
  return (awake ??= userAgentData === undefined || mediaDevices === undefined ? Promise.resolve() : mediaDevices.enumerateDevices().catch(() => {}));
}
