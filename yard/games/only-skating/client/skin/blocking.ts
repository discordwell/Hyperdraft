// Puts a figure's arm or leg where a picture wants it (cover.ts).

import * as T from 'three';
import { type Pt } from './materials.ts';
import { join } from './limbs.ts';
import { limbs } from './limber.ts';
import { byHimself } from './sitter.ts';

/** A joint of a figure. One who moves by himself (sitter.ts) has the bones of his file: what that has not is nothing that is seen. */
const joint=(a:T.Group,name:string)=>(a.getObjectByName(name) ?? (byHimself(a) ? new T.Group().add(new T.Group()).children[0] : undefined)) as T.Group;

export function reach(a:T.Group,d:number,elbow:Pt,grip:Pt) {
  if(byHimself(a)) return limbs(a).reach(d,elbow,grip);
  const sleeve=joint(a,'sleeve'+d);
  join(sleeve,sleeve.position.toArray(),elbow);
  join(joint(a,'fore'+d),elbow,grip);
  joint(a,'fist'+d).position.set(...grip);
}

export function bendLeg(a:T.Group,d:number,knee:Pt,ankle:Pt) {
  const leg=joint(a,'leg'+d);
  join(leg,leg.position.toArray(),knee);
  join(joint(a,'shin'+d),knee,ankle);
  const foot=joint(a,'shoe'+d);
  foot.position.set(...ankle);
  return foot;
}
