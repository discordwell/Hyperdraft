// The synth the effect patches are drawn with (SPEC §8.7). It lives in the shell, which draws a game's sounds in the page
// with it and may import nothing from here; this path stays for the tools and the games that name it.

export * from "../../../shell/src/audio/synth.ts";
