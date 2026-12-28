// starters.js: the ships one can set out in besides hers, by their ids in ../shadow/starters.mjs. Each is the hull of the captain who was beaten, in her colors: one knows him by his mass, and knows that he is hers now by his paint. He was larger than anybody as he held the end of an act; now he is as large as she is.
import { INK } from '../pieces/palette.js'
import { tinted } from './build.js'
import { ACT1 } from './act1.js'
import { his } from './his.js'

/** own: what is lit in him is lit in hers, however dark his captain kept it. over: his iron, plane by plane, as hers has it: pale and warm, blue and gray, and the walls under them. */
const HERS = { own: { [INK.himBay]: INK.bay, [INK.himWay]: INK.bay, [INK.lamp]: INK.lamp }, over: { [INK.him]: INK.her, [INK.himToo]: INK.herToo, [INK.himDark]: INK.herSide, [INK.himEdge]: INK.herEdge, [INK.foe]: INK.her, [INK.foeToo]: INK.herToo } }
const once = (f) => { let made = null; return () => (made ??= tinted(HERS, f)) }
const hers = (build) => ({ ...build, last: null, shapes: once(build.shapes), ...(build.arms && { arms: once(build.arms) }), edge: INK.herEdge, burns: [INK.hersShot, INK.fire] })
/** Asleep he is one dark block. In her colors the shell is blue and gray, and her lids are pale: one sees which of them lie shut. */
const shell = { ...HERS, over: { ...HERS.over, '#47404d': INK.herToo, '#342e39': INK.herSide, [INK.himToo]: INK.her } }
const cold = ACT1.coldstart, asleep = { ...hers(cold), lid: { ...cold.lid, in: 10, sinks: 34 } /* a lid that opens sinks into her: run across her deck it lay over the bay on the other side */, shapes: (() => { let made = null; return () => (made ??= tinted(shell, cold.shapes)) })(), get awake() { return (this.under ??= tinted(HERS, () => ({ hull: his.shapes().hull })).hull) } }
export const STARTERS = { rake: hers(ACT1.rake), coldstart: asleep }
