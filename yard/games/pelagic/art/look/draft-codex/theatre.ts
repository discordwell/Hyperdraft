import {createElement} from "react"
import type {StageProps} from "../../../../../packages/shell/src/game.ts"
import { makeStage } from "../../../../../packages/shell/src/cinema/stage.tsx"
import { makeTitle, type Cinema } from "../../../../../packages/shell/src/cinema/scene.tsx"
import { makeCast } from "./cast.ts"
import { makeWorld, placeOf } from "./tide.ts"

// Actors are centred on their bounds, one unit high. A follower keeps its own facing.
// Keep the shell's "hero" key for its effects. The depth carries injuries across
// acts. Explicit hero-late and bosun-late keys can also mark their first scene.
export const nacre: Cinema = {
  makeWorld,makeCast,
  key:0xfff7da,rim:0x97ffda,accent:0xff8eb9,
  float:.015,titleHeight:1.6,titleX:-.55,titleY:-.42,turn:-.12
}
function injured(key:string,bottom:boolean){
  const name=key.split("/").at(-1)
  return name==="bosun"||bottom&&(name==="maren"||name==="hero")?key+"-late":key
}
export const sparks:Cinema={...nacre,makeCast:key=>makeCast(injured(key,false),true)}
export const bottom:Cinema={...nacre,makeCast:key=>makeCast(injured(key,true))}
const Sunlit=makeStage(nacre),Midnight=makeStage(sparks),Plain=makeStage(bottom)
export function Theatre(props:StageProps){
  const place=placeOf(props.scene.backdrop)
  return createElement(place==="bottom"?Plain:place==="sparks"?Midnight:Sunlit,props)
}
export const Title=makeTitle(nacre)
