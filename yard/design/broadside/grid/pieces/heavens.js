// heavens.js: what stands over the ice when the eye looks up from it: stars, and the planet the ring goes round, with the sun behind its edge. For the first look (firstlook.js) and for the wall (wall.js); the board itself never sees it.
import * as T from 'three'
import { GLSL, U } from '../organ/look.js'

const RAD = Math.PI / 180
/** a direction: degrees to the right of straight ahead (-z), and up */
export const dir = (az, up) => new T.Vector3(Math.sin(az * RAD) * Math.cos(up * RAD), Math.sin(up * RAD), -Math.cos(az * RAD) * Math.cos(up * RAD))
/** what sky and folk ask for, at night with nothing in the sky. uPlanet: the way to it, and the half of its width as an angle (0: there is none). uLight: the way to the sun, and how bright it is */
export const night = () => ({ ...U, uBack: { value: new T.Matrix4() }, uPlanet: { value: new T.Vector4(0, 0, -1, 0) }, uLight: { value: new T.Vector4(0, 1, 0, 0) } })

/** behind everything, and drawn after everything solid: it is worked out only where one sees it */
export function sky(own) {
  const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: own, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }',
    fragmentShader: /* glsl */`varying vec2 v; uniform mat4 uBack; uniform vec4 uPlanet, uLight; ${GLSL}
      void main(){ vec4 q = uBack*vec4(v, 1.0, 1.0); vec3 d = normalize(q.xyz/q.w - cameraPosition); vec2 s = vec2(atan(d.x, -d.z), asin(clamp(d.y, -1.0, 1.0)));
        vec3 col = mix(vec3(0.0060, 0.0090, 0.0190), vec3(0.0024, 0.0036, 0.0090), smoothstep(0.0, 0.40, abs(d.y))) + vec3(0.016, 0.020, 0.034)*smoothstep(0.48, 0.80, softs(s*vec2(5.0, 9.0) + vec2(3.0, s.x*4.0))); vec3 stars = vec3(0.0);
        for(int k = 0; k < 2; k++){ float w = k == 0 ? 210.0 : 90.0; vec2 g = s*w, i = floor(g); float r = hash(i + float(k)*31.0); if(r > 0.90){ vec2 f = fract(g) - 0.5 - 0.6*(vec2(hash(i + 3.1), hash(i + 9.7)) - 0.5); float px = fwidth(g.x); stars += mix(vec3(0.70, 0.80, 1.0), vec3(1.0, 0.94, 0.86), hash(i + 5.0))*exp(-dot(f, f)/(px*px*0.55))*pow((r - 0.90)/0.10, 7.0)*(k == 0 ? 0.8 : 1.5); } }
        float sunny = uLight.w, near = acos(clamp(dot(d, uLight.xyz), -1.0, 1.0)); col += stars*(1.0 - 0.75*sunny*exp(-near*2.2));
        if(uPlanet.w > 0.0){ float a = acos(clamp(dot(d, uPlanet.xyz), -1.0, 1.0)), e = (a - uPlanet.w)/uPlanet.w, px = fwidth(e); vec3 up = normalize(d - uPlanet.xyz*dot(d, uPlanet.xyz)), to = normalize(uLight.xyz - uPlanet.xyz*dot(uLight.xyz, uPlanet.xyz)); float turn = 0.5 + 0.5*dot(up, to), lit1 = 0.08 + 0.92*pow(turn, 2.2); // how near on its edge the sun is
          float disc = smoothstep(px, -px, e), y = dot(d, vec3(0.10, 0.995, 0.0))*9.0; vec3 body = vec3(0.0052, 0.0078, 0.0150)*(0.75 + 0.5*soft(vec2(y*3.0 + 0.6*soft(d.xy*14.0), 2.0))) + vec3(0.012, 0.020, 0.038)*exp(e*12.0)*lit1; // its night side: bands one more guesses than sees
          vec3 air = vec3(0.36, 0.62, 1.0)*(exp(-max(e, 0.0)*60.0)*0.60 + exp(-max(e, 0.0)*15.0)*0.060) + vec3(0.92, 0.97, 1.0)*exp(-abs(e)/(0.0036 + px*0.8))*2.2; // and all round it one thin line of its air with the sun in it
          col = mix(col + stars*0.0, body, disc) + air*lit1*mix(1.0, exp(min(e, 0.0)*240.0), disc)*sunny; }
        col += sunny*(vec3(1.0, 0.99, 0.97)*(14.0*smoothstep(0.0066, 0.0044, near) + 1.5*exp(-near*95.0)) + vec3(0.62, 0.78, 1.0)*(0.34*exp(-near*20.0) + 0.085*exp(-near*4.2)));
        gl_FragColor = vec4(finish(col) + grain(gl_FragCoord.xy)*1.2/255.0, 1.0); }` })); m.frustumCulled = false; m.renderOrder = 101; return m
}

/** Whoever lives on her, at the rail, for the first look. One point is a few of them. list: [door, rail] as [x, y, z] each */
export function folk(own, list) {
  const n = list.length, P = new Float32Array(n * 3), A = new Float32Array(n), g = new T.BufferGeometry(); list.forEach(([, e], i) => { P.set(e, i * 3); const s = Math.sin(i * 91.7 + 94.6) * 43758.5; A[i] = s - Math.floor(s) }); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('who', new T.BufferAttribute(A, 1))
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: own, toneMapped: false, transparent: true, depthWrite: false,
    vertexShader: `attribute float who; varying vec3 vC; ${GLSL} void main(){ vec4 w = modelMatrix*vec4(position, 1.0); w.z += 0.08*sin(uT*0.7 + who*40.0);
      float c = who*7.0; vec3 coat = c < 1.0 ? vec3(0.75, 0.20, 0.16) : c < 2.0 ? vec3(0.16, 0.26, 0.52) : c < 3.0 ? vec3(0.86, 0.66, 0.26) : c < 4.0 ? vec3(0.90, 0.86, 0.80) : c < 5.0 ? vec3(0.22, 0.40, 0.34) : vec3(0.14, 0.12, 0.16); vC = finish(coat*vec3(1.0, 0.76, 0.52)*0.45); vec4 v = viewMatrix*w; v.xyz *= 0.997; gl_PointSize = clamp(uPx*0.16/-v.z, 1.5, 7.0); gl_Position = projectionMatrix*v; }`,
    fragmentShader: 'varying vec3 vC; void main(){ vec2 q = gl_PointCoord - 0.5; if(dot(q, q) > 0.25) discard; gl_FragColor = vec4(vC, 1.0); }' })); m.frustumCulled = false; m.renderOrder = 3; return m
}
