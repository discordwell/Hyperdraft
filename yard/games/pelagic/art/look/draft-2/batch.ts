import * as T from "three";
import type { Rig } from "./forms.ts";

// Join all rigid parts on each pivot, keeping the original model hierarchy
// to drive the matrices. A whole arm and all its suckers share one joint.
export function batch(r: Rig) {
  const joints: T.Object3D[] = [r.root];
  const matrices = [new T.Matrix4()];
  type Part = { mesh: T.Mesh<T.BufferGeometry, T.ShaderMaterial>; joint: number };
  const groups = new Map<string, Part[]>();
  r.root.updateMatrixWorld(true);
  function walk(node: T.Object3D, parent: number) {
    let joint = parent;
    if (node !== r.root && (node instanceof T.Group || node.userData["flex"])) {
      joint = joints.push(node) - 1;
      matrices.push(new T.Matrix4());
    }
    if (node instanceof T.Mesh) {
      const m = node.material as T.ShaderMaterial;
      const kind = m.side + ":" + (m.defines["SPOTTED"] ? "spots" : "wash");
      const bin = groups.get(kind) ?? [];
      bin.push({ mesh: node, joint });
      groups.set(kind, bin);
      node.visible = false;
    }
    node.children.forEach((child) => walk(child, joint));
  }
  walk(r.root, 0);
  const count = 2 ** Math.ceil(Math.log2(joints.length));
  while (matrices.length < count) matrices.push(new T.Matrix4());
  const directions = matrices.map(() => new T.Matrix3());
  for (const parts of groups.values()) {
    const first = parts[0]!.mesh, material = first.material;
    const coord: number[] = [],
      normal: number[] = [],
      uv: number[] = [],
      paint: number[] = [],
      index: number[] = [];
    // Draw nearer surfaces first so the depth test discards hidden ink.
    parts.sort((a, b) => b.mesh.matrixWorld.elements[14] - a.mesh.matrixWorld.elements[14]);
    for (const { mesh, joint } of parts) {
      const relative = joints[joint]!.matrixWorld.clone().invert().multiply(mesh.matrixWorld);
      const g = mesh.geometry.clone().applyMatrix4(relative), start = coord.length / 3;
      const u = mesh.material.uniforms;
      const v = g.getAttribute("position"), n = g.getAttribute("normal"), t = g.getAttribute("uv");
      for (let j = 0; j < v.count; j++) {
        coord.push(v.getX(j), v.getY(j), v.getZ(j));
        normal.push(n.getX(j), n.getY(j), n.getZ(j));
        uv.push(t.getX(j), t.getY(j));
        paint.push(joint, u["line"]!.value, u["style"]!.value, u["tone"]!.value);
      }
      if (g.index) { for (let j = 0; j < g.index.count; j++) index.push(start + g.index.getX(j)); }
      else for (let j = 0; j < v.count; j++) index.push(start + j);
    }
    const merged = new T.BufferGeometry();
    merged.setAttribute("position", new T.Float32BufferAttribute(coord, 3));
    merged.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
    merged.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    merged.setAttribute("paint", new T.Float32BufferAttribute(paint, 4));
    merged.setIndex(index);
    material.defines["JOINTS"] = count;
    material.uniforms["joints"] = { value: matrices };
    material.uniforms["directions"] = { value: directions };
    const draw = new T.Mesh(merged, material);
    draw.renderOrder = first.renderOrder;
    draw.frustumCulled = false;
    r.root.add(draw);
  }
  const inverse = new T.Matrix4();
  r.ticks.push(() => {
    r.root.updateMatrixWorld();
    inverse.copy(r.root.matrixWorld).invert();
    for (let i = 1; i < joints.length; i++) {
      matrices[i]!.multiplyMatrices(inverse, joints[i]!.matrixWorld);
      directions[i]!.getNormalMatrix(matrices[i]!);
    }
  });
}
