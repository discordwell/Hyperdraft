import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Bake each opaque surface in its own joint's coordinate system. Leave the
// rest-space colour attribute intact so scratches don't swim as a limb turns.
// Mirrored armour halves need their triangle winding restored after baking.
// Pack dye and response into twelve normalized bytes per vertex. This lets
// a gauntlet, for example, carry three alloys and leather in a single draw.
function colourPart(geo:T.BufferGeometry, material:T.ShaderMaterial, matte:boolean) {
  const u=material.uniforms, count=geo.getAttribute('position').count;
  function put(name:string, keys:string[], values:number[]=[]){
    for(const key of keys) values.push(u[key]!.value);
    const stride=values.length;
    const bytes=new Uint8Array(count*stride);
    bytes.set(values.map(x=>Math.round(x*255)));
    for(let n=stride;n<bytes.length;n*=2) bytes.copyWithin(n,0,n);
    geo.setAttribute(name,new T.BufferAttribute(bytes,stride,true));
  }
  put('pigment',['hard'],u['dye']!.value.toArray());
  put('surface',['lit','skin','ply','relicMetal']);
  put('fabric',['uniformCoat','olive','porcelain'],[+matte]);
}

export function batches(root:T.Group, joints:T.Object3D[] = [], rig=false) {
  let batch:T.ShaderMaterial | undefined;
  const fixed = new Set([root,...joints]);
  // These assemblies can be inspected or hidden independently of the rig.
  root.traverse(o=>{
    if(/^(future|god|change|park|sign):/.test(o.name) ||
      ['dust-sheet','pipes','stove','bed','worn-board','blot','horns','hooked-blade','shadow',
       'offering','hand','page','edge','eye','crust','cart','string','crack','pay_wagon'].includes(o.name)) fixed.add(o);
  });
  root.updateWorldMatrix(true,true);
  for (const joint of fixed) {
    const inverse=joint.matrixWorld.clone().invert();
    const buckets=new Map<T.Material,T.BufferGeometry[]>();
    function visit(o:T.Object3D) {
      if (o!==joint && fixed.has(o)) return;
      // Many in one draw already, and each where its own matrix has it.
      if (o instanceof T.InstancedMesh) return;
      if (o instanceof T.Mesh && o.material instanceof T.ShaderMaterial && (o.material.uniforms['distant'] || o.material.userData['rigid'])) {
        const shaded=rig && !o.material.userData['rigid'];
        if(shaded && !batch) {
          batch=o.material.clone() as T.ShaderMaterial;
          batch.uniforms['grit']!.value=o.material.uniforms['grit']!.value;
          batch.defines={...o.material.defines,RIGID:1};
        }
        const m:T.Material=shaded ? batch! : o.material;
        const geo:T.BufferGeometry=o.geometry;
        const transform=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld);
        const count=geo.getAttribute('position').count;
        geo.applyMatrix4(transform);
        if(shaded) colourPart(geo,o.material,o.userData['matte']===true);
        geo.deleteAttribute('uv');
        if(!geo.getAttribute('color')) geo.setAttribute('color',new T.BufferAttribute(new Float32Array(count*3).fill(1),3));
        if(!geo.index) geo.setIndex(new T.BufferAttribute(Uint32Array.from({length:count},(_,i)=>i),1));
        if(transform.determinant()<0) {
          const idx=geo.index!;
          for(let j=0;j<idx.count;j+=3){
            const a=idx.getX(j);
            idx.setX(j,idx.getX(j+2)); idx.setX(j+2,a);
          }
        }
        if(!buckets.has(m)) buckets.set(m,[]);
        buckets.get(m)!.push(geo);
        o.removeFromParent();
      } else {
        for (const child of [...o.children]) visit(child);
        if(o!==joint && o instanceof T.Group && o.children.length===0) o.removeFromParent();
      }
    }
    visit(joint);
    for(const [material,list] of buckets) {
      const geo=list.length===1?list[0]!:mergeGeometries(list,false);
      if(!geo) throw new Error('Incompatible rigid geometry on '+joint.name);
      if(list.length>1) for(const part of list) part.dispose();
      joint.add(new T.Mesh(geo,material));
    }
  }
}
