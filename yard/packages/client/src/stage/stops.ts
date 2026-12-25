// The steps that bring something on wheels to a stand: what the brake does is heard with the stamp (audio/cues.ts), and in
// one that has everybody aboard it is felt by them all (director.ts `lurches`).

/** `aboard`: they ride in it; `by`: they stand beside it. */
export const STOPS: Readonly<Record<string, "aboard" | "by">> = { stop_the_train: "aboard", stop_the_car: "by", stop_the_truck: "by" };
