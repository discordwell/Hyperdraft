import * as THREE from "three";

const palettes = {
  fell: ["#090e36", "#2956a2", "#77d7df", "#b4ffdc", "#13294d", "#25596a", "#429875", "#98da8d", "#374066"],
  salt: ["#091631", "#126084", "#56dce0", "#87ffdb", "#102743", "#155064", "#27797e", "#64c8b4", "#343768"],
  hall: ["#160f3c", "#663b98", "#fb93bd", "#ffdb92", "#24183e", "#48326e", "#795097", "#c27bd1", "#372258"],
} as const;

export function makeWorld(backdrop: string, title: boolean) {
  const root = new THREE.Group();
  const act = /stair|salt|cave/i.test(backdrop) ? "salt" : /hall|old.?country/i.test(backdrop) ? "hall" : "fell";
  const meadow = act === "fell";
  const cave = act === "salt";
  const hall = act === "hall";
  const [zenith, sky, haze, light, dark, rock, turf, rim, soil] = palettes[act];
  const focus = title ? .52 : meadow ? -.93 : .26;
  const reach = title ? 5.5 : 10;
  const clock = { value: 0 };
  let seed = 37251;
  function random() {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
    return seed / 4294967296;
  }
  const range = (low: number, high: number) => low + random() * (high - low);
  const scaleAt = (depth: number) => 1 + depth / 5;
  const color = (ink: string, value = 1) => new THREE.Color(ink).multiplyScalar(value);
  const key = new THREE.DirectionalLight(0xfff2d7, 2.05);
  key.position.set(-4, 7, 4);
  const edge = new THREE.DirectionalLight(haze, 2.6);
  edge.position.set(3, 4, -5);
  root.add(key, edge, new THREE.HemisphereLight(0xddeeff, soil, 1.65));

  const skyPlane = new THREE.Mesh(new THREE.PlaneGeometry(22, 6), new THREE.ShaderMaterial({
    uniforms: {
      clock, focus: { value: focus }, night: { value: color(zenith) }, blue: { value: color(sky) },
      mist: { value: color(haze) }, moon: { value: meadow },
    },
    vertexShader: `varying vec2 point;
      void main(){ point=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 point;
      uniform vec3 night,blue,mist;
      uniform float clock,focus;
      uniform bool moon;
      float hash(vec2 cell){return fract(sin(dot(cell,vec2(23.37,83.17)))*42731.37);}
      void main(){
        vec2 pos=point-vec2(focus,1.32);
        float dist=length(pos);
        vec3 air=mix(blue,night,smoothstep(.05,2.6,point.y));
        air=mix(air,mist,.86*exp(-1.85*abs(point.y+.31)));
        air+=mist*.25*exp(-dist*1.1);
        if(moon){
          vec2 grid=point*6.;
          float star=hash(floor(grid));
          float dotSize=length(fract(grid)-.5);
          air+=vec3(.74,.9,1.)*step(.92,star)*(1.-smoothstep(.008,.052,dotSize))*(.6+.4*sin(clock*1.8+star*230.));
          float bands=sin(point.x*1.45+clock*.10)+sin(point.x*.64+clock*.17);
          float curtain=point.y-.92-.21*bands;
          air+=vec3(.03,.43,.32)*smoothstep(-.035,.045,curtain)*exp(-max(0.,curtain)*2.6)*(.65+.14*sin(point.x*25.+clock*.35)+.21*bands);
          air+=vec3(.58,.9,1.)*(.48*exp(-dist*1.45)+.36*exp(-abs(dist-.68)*9.));
          vec3 disc=mix(vec3(1.,.96,.78),vec3(.83,1.,.99),smoothstep(-.62,.45,pos.y));
          air=mix(air,disc,1.-smoothstep(.675,.684,dist));
        }else{
          float shaft=pos.x-point.y*.38+.08*sin(clock*.32);
          air+=mist*(.10+.11*cos(shaft*3.)+.07*cos(shaft*7.))*smoothstep(-.5,2.8,point.y);
        }
        if(point.y<-.48){
          float row=floor(point.y*100.);
          float ripple=hash(vec2(floor(point.x*4.+sin(row+clock*.62)),row));
          float reflection=exp(-abs(pos.x+.32*sin(row+clock))*(2.+ripple*3.));
          air=mix(night,blue,.25+.45*ripple)+mist*(.13+.82*reflection)*ripple*ripple;
        }
        gl_FragColor=vec4(air,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  skyPlane.scale.setScalar(scaleAt(26));
  skyPlane.position.z = -26;
  root.add(skyPlane);

  const transforms: THREE.Matrix4[] = [];
  const inks: THREE.Color[] = [];
  const block = new THREE.Object3D();
  function box(left: number, bottom: number, depth: number, width: number, height: number, length: number, ink: string, shade = 1, yaw = 0) {
    const scale = scaleAt(depth);
    block.position.set(left * scale, (bottom + height / 2) * scale, -depth);
    block.rotation.y = yaw;
    block.scale.set(width * scale, height * scale, length * scale);
    block.updateMatrix();
    transforms.push(block.matrix.clone());
    inks.push(color(ink, shade * range(.89, 1.08)));
  }

  const gleams: number[] = [];
  const radiance: number[] = [];
  function glow(left: number, center: number, depth: number, width: number, height: number, ink: string, power: number) {
    const scale = scaleAt(depth);
    gleams.push(left * scale, center * scale, -depth, width * scale, height * scale);
    radiance.push(...color(ink, power).toArray());
  }
  function lantern(left: number, bottom: number, depth: number, size: number) {
    box(left, bottom, depth, size * .38, size * 3.5, size * .38, dark);
    box(left, bottom + size * 3.45, depth, size * 1.8, size * .3, size * 1.6, rock);
    box(left, bottom + size * 3.75, depth, size, size * 1.42, size, light, 1.6, .36);
    box(left, bottom + size * 5.17, depth, size * 1.5, size * .24, size * 1.5, dark);
    box(left, bottom + size * 5.41, depth, size * .68, size * .38, size * .65, rim);
    glow(left, bottom + size * 4.4, depth - size * scaleAt(depth), size * 10, size * 10, light, .78);
  }
  function pine(left: number, bottom: number, depth: number, size: number, ink: string) {
    box(left, bottom, depth, size * .064, size * .82, .07, ink, .54);
    for (let tier = 0; tier < 7; tier++) {
      const width = size * (.39 - tier * .053);
      box(left, bottom + size * (.17 + tier * .118), depth, width, .146 * size, width * .64, ink, .73 + tier * .064, tier * .54);
    }
  }
  function tower(left: number, bottom: number, depth: number, size: number) {
    const wall = meadow ? "#324577" : "#593b84";
    box(left, bottom, depth, size * .43, size, .22, wall);
    box(left, bottom + size, depth, size * .55, .09 * size, .28, dark);
    for (const side of [-1, 1]) {
      box(left + side * .19 * size, bottom, depth - .4, size * .075, size * 1.16, .12, wall, 1.6);
      box(left + side * .077 * size, bottom + size * .73, depth - .6, size * .035, size * .17, .03, light);
    }
    for (let step = 0; step < 6; step++) {
      box(left, bottom + size * (1.09 + step * .077), depth, size * (.47 - step * .08), size * .079, .16, dark, 1 + step * .11);
    }
    box(left, bottom + size * 1.55, depth, .021, .2 * size, .02, light);
  }
  for (let layer = 0; layer < 3; layer++) {
    const depth = 21 - layer * 4;
    const ink = color(dark).lerp(color(sky), [.76, .43, .14][layer]!);
    const stride = .115 + layer * .035;
    for (let left = -reach; left < reach; left += stride) {
      const ridge = Math.abs(Math.sin(left * 1.26 + layer)) * .42 + Math.cos(left * 2.55 + layer) * .22;
      const height = Math.round((.63 + ridge + .18 * Math.abs(left - focus) - layer * .46 + random() * .22) * 9) / 9;
      const top = Math.max(-.44, height);
      const stone = `#${ink.getHexString()}`;
      box(left, -.52, depth, stride + .009, top + .52, .24, stone);
      if (meadow && layer === 2 && random() > .32) pine(left, top - .08, depth - .6, range(.24, .86), stone);
      if (!meadow) {
        const drop = .28 + .22 * Math.abs(left - focus) + range(.04, .58) - layer * .23;
        box(left, 2.7 - drop, depth, stride + .012, drop, .45, stone, .78);
      }
    }
  }

  if (meadow) {
    for (let index = 0; index < 24; index++) {
      const left = range(-reach, reach);
      const base = range(.35, 2.15);
      for (let tuft = 0; tuft < 4; tuft++) {
        glow(left + tuft * .25, base + random() * .08, 23, range(.9, 2.2), range(.07, .28), "#b4e7fa", .14);
      }
    }
    const keep = focus + .15;
    for (let column = -6; column <= 6; column++) {
      const high = .36 - Math.abs(column) * .067 + random() * .12;
      box(keep + column * .14, -.66, 10, .15, high + .66, .46, "#233463");
      box(keep + column * .14, high, 10, .15, .055, .46, turf, .72);
    }
    for (const side of [-1, 1]) {
      tower(keep + side * .47, .24, 11, side === 1 ? .45 : .55);
      for (let span = 0; span < 6; span++) {
        const left = keep + side * (.84 + span * .62);
        box(left, -.61, 10, .13, .73, .16, dark);
        if (span % 2 === 0) lantern(left, .24, 10, .035);
        for (let step = 0; step < 4; step++) box(left, -.22 + step * .085, 10, .18 + step * .112, .09, .16, dark);
        box(left, .12, 10, .63, .095, .21, "#324775");
        box(left, .215, 10, .63, .025, .22, "#6486b4");
      }
    }
    tower(keep, .33, 10, .83);
    tower(keep - .26, .29, 9.5, .52);
    glow(keep, .88, 8.8, 1.15, 1.13, light, .21);
  } else if (cave) {
    for (let flight = 0; flight < 3; flight++) {
      const direction = flight % 2 === 0 ? 1 : -1;
      const depth = 6.5 + flight * 1.5;
      for (let step = 0; step < 23; step++) {
        const left = focus + direction * (step - 11) * .14;
        const top = -.48 + (step + flight * 23) * .033;
        box(left, top - .19, depth, .15, .19, .34, "#494481");
        box(left, top, depth, .15, .033, .37, "#b3a5ec");
        if (step % 11 === 0) {
          box(left, -.68, depth + .2, .19, top + .54, .33, "#323962");
          lantern(left, top + .035, depth, .046);
        }
      }
    }
    for (const side of [-1, 1]) {
      for (let index = 0; index < 22; index++) {
        const left = focus + side * range(1.78, 8);
        const top = range(-.33, 2.28);
        box(left, -.64, 10, .35, top + .64, .55, rock, .65, .28);
        box(left, top, 10, .36, .055, .56, turf, 1.35, .28);
        if (index % 3 === 0) glow(left, top, 8.8, 1.24, .56, light, .46);
      }
    }
  } else {
    for (let column = -5; column <= 5; column++) {
      const left = focus + column * 1.88;
      const middle = column === 0;
      const high = middle ? 1.58 : 1.08;
      box(left, -.65, 10, 1.9, 3.6, .28, "#563474");
      for (let step = 0; step < 5; step++) {
        const width = 1.49 - step * .205;
        const top = high + step * .11;
        box(left, -.6, 9.3, width, top + .6, .13, middle ? "#bc639e" : "#38225c");
        box(left, -.6, 8.95, width - .086, top + .55, .08, middle ? "#663176" : dark);
      }
      for (const side of [-1, 1]) {
        const pillar = left + side * .94;
        box(pillar, -.65, 8, .32, 3.65, .43, rock);
        box(pillar, -.62, 7.4, .12, 3.4, .12, turf);
        for (const row of [-.39, -.23, 1.42, 1.58, 1.74]) box(pillar, row, 8, .49, .125, .61, row === 1.58 ? "#c48d87" : turf);
        box(left + side * .46, -.48, 8.5, .05, high + .73, .07, middle ? "#ffb995" : "#844791");
      }
      if (!middle) {
        box(left, .36, 8, .42, 1.26, .04, "#802b65");
        box(left, .28, 8, .26, .12, .04, "#802b65");
        box(left, .65, 7.9, .08, .72, .04, "#efab91");
      }
    }
    box(focus, -.58, 8.45, .045, 2.6, .05, "#fff2bc");
    for (let tooth = -2; tooth <= 2; tooth++) {
      box(focus + tooth * .13, .83, 8, .126, tooth % 2 === 0 ? .32 : .14, .08, light);
    }
    glow(focus, .88, 7.6, 3.75, 4.5, "#ff79b4", .5);
    glow(focus, .98, 7.6, 1.4, 1.4, light, .5);
  }

  for (const side of [-1, 1]) {
    for (let index = 0; index < 32; index++) {
      const distance = (title ? 2.78 : 3.8) + index * .19;
      const left = side * distance;
      const top = -.86 + Math.min(.86, index * .08) + range(-.18, .17);
      box(left, -2, 4, .21, 2 + top, .43, dark);
      box(left, top, 4, .22, .11, .44, turf, .68);
      if (meadow && index % 3 === 0) pine(left, top, 4.2, range(1.24, 3.44), "#123953");
      if (!meadow) {
        const high = 2.4 - Math.min(1.3, index * .12) - random() * .62;
        box(left, high, 4, .225, 3 - high, .46, dark);
        box(left, high - .17, 4, .105, .17, .19, rock);
      }
    }
  }
  if (!meadow) {
    for (let strand = 0; strand < 42; strand++) {
      let left = range(-reach, reach);
      const count = Math.floor(range(2, 12));
      for (let step = 0; step < count; step++) {
        const base = 2.59 - step * .121;
        const width = .032 + (count - step) * .009;
        box(left, base, 3, width, .132, width, hall ? "#38204e" : rock);
        if (random() > .59) box(left + width * .6, base, 3, .07, .07, .07, cave ? light : "#e699bb", .82);
        left += range(-.45, .45) * width;
      }
    }
  }

  const floor = title ? -1.57 : -2.01;
  for (let column = -36; column <= 36; column++) {
    const left = column * .276;
    const top = floor + range(-.039, .039);
    box(left, -3.1, 1.05, .28, 3.1 + top, 1.46, soil, .55);
    box(left, top, 1.05, .28, .16, 1.48, turf, .72);
    for (let row = 0; row < 5; row++) {
      const depth = .33 + row * .36;
      const correction = scaleAt(1.05) / scaleAt(depth);
      const high = (top + .16) * correction;
      const width = .278 * correction;
      const value = .22 + .23 * Math.cos(left * 1.15 + .25) ** 2 + .19 * random();
      box(left * correction, high, depth, width, .034, .365 / scaleAt(depth), random() < .23 ? rim : turf, value);
    }
    for (let row = 0; row < 3; row++) {
      const depth = .135 + range(-.046, .046);
      const correction = scaleAt(1.05) / scaleAt(depth);
      const base = (top - (row + 1) * .212) * correction;
      const spot = left * correction;
      box(spot, base, depth, .27 * correction, .202 * correction, .087, soil, range(.39, .98));
      if (random() < .16) {
        for (let chip = 0; chip < 4; chip++) box(spot + range(-.1, .1), base + range(.018, .17), depth - .071, .044, .04, .059, chip === 0 ? light : rim, .56);
        glow(spot, base + .1, .01, .74, .68, light, .19);
      }
    }
    const height = Math.abs(left) > (title ? 2.65 : 6.7) ? .41 : .14;
    for (let tuft = 0; tuft < 4; tuft++) {
      const base = top + .19;
      const width = range(.03, .083);
      const size = range(.04, height);
      const spot = left + range(-.12, .12);
      const depth = range(1.16, 1.7);
      box(spot, base, depth, width, size, width, meadow ? turf : rock, range(.67, 1.3), .4);
      if (random() > .77) {
        box(spot, base + size, depth, width, width, width, hall ? "#ffa3cc" : light);
        glow(spot, base + size, depth - .1, .39, .39, light, .31);
      }
    }
    if (!meadow && column % 6 === 0) {
      for (let shard = 0; shard < 5; shard++) {
        const size = range(.18, height * 2.3);
        const spot = left + (shard - 2) * .106;
        box(spot, top + .13, 1.35, .126, size, .14, hall ? "#cc5697" : "#26b7b0", 1, .36);
        box(spot, top + .13 + size, 1.35, .084, .063, .09, hall ? "#ffadc8" : light);
      }
      glow(left, top + .32, 1, 1.42, .92, hall ? "#ff66af" : light, .39);
    }
  }
  for (const side of [-1, 1]) {
    lantern(side * (title ? 3.08 : 5.52), floor + .14, .87, .205);
    glow(side * 2.15, -.55, 2.1, 9, 1.43, haze, .21);
  }

  const cube = new THREE.BoxGeometry();
  const normals = cube.getAttribute("normal");
  const shades: number[] = [];
  for (let vertex = 0; vertex < normals.count; vertex++) {
    const value = 1 + normals.getY(vertex) * .56 - Math.abs(normals.getX(vertex)) * .36 - normals.getX(vertex) * .18;
    shades.push(value, value, value);
  }
  cube.setAttribute("color", new THREE.Float32BufferAttribute(shades, 3));
  const landscape = new THREE.InstancedMesh(cube, new THREE.MeshLambertMaterial({ vertexColors: true }), transforms.length);
  transforms.forEach((matrix, index) => {
    landscape.setMatrixAt(index, matrix);
    landscape.setColorAt(index, inks[index]!);
  });
  root.add(landscape);

  const bloom = new THREE.InstancedMesh(new THREE.PlaneGeometry(), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { clock },
    vertexShader: `varying vec2 point; varying vec3 ink; uniform float clock;
      void main(){
        point=uv*2.-1.; ink=instanceColor*(.91+.09*sin(clock*2.+instanceMatrix[3].x*13.));
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader: `varying vec2 point; varying vec3 ink;
      void main(){
        float alpha=pow(max(0.,1.-length(point)),3.);
        gl_FragColor=vec4(ink,alpha);
        #include <colorspace_fragment>
      }`,
  }), radiance.length / 3);
  for (let index = 0; index < bloom.count; index++) {
    const offset = index * 5;
    block.position.fromArray(gleams, offset);
    block.rotation.set(0, 0, 0);
    block.scale.set(gleams[offset + 3]!, gleams[offset + 4]!, 1);
    block.updateMatrix();
    bloom.setMatrixAt(index, block.matrix);
    bloom.setColorAt(index, new THREE.Color().fromArray(radiance, index * 3));
  }
  root.add(bloom);
  const sparks = new THREE.InstancedMesh(cube, new THREE.MeshBasicMaterial(), 136);
  const motes = Array.from({ length: sparks.count }, (_, index) => {
    sparks.setColorAt(index, color(index % 4 === 0 ? "#fff4bd" : light));
    return { left: range(-reach, reach), base: range(-1.4, 2.4), depth: range(.47, 7), phase: random() * 6.28, speed: range(.27, .89), size: range(.008, .034) };
  });
  sparks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  sparks.frustumCulled = false;
  root.add(sparks);
  function animate(time: number) {
    clock.value = time;
    motes.forEach((mote, index) => {
      const phase = time * mote.speed + mote.phase;
      const scale = scaleAt(mote.depth);
      block.position.set((mote.left + .16 * Math.sin(phase)) * scale, (mote.base + .12 * Math.cos(phase * 1.3)) * scale, -mote.depth);
      block.scale.setScalar(mote.size * scale * (.54 + .44 * Math.sin(phase * 2.1)));
      block.rotation.set(phase, phase * .3, .78);
      block.updateMatrix();
      sparks.setMatrixAt(index, block.matrix);
    });
    sparks.instanceMatrix.needsUpdate = true;
  }
  animate(0);
  return { root, animate };
}
