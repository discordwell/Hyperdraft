/** The door's painting: whoever leads the chosen deck, as large as the window, painted on the wall over the canal. Nothing lies over it: the painting
 *  itself breathes, what is bright in it nearer than what is dark, and the light off the water goes over it. Drawn at most thirty times a second,
 *  never while the page is hidden, and once only where nothing is to move or the machine would be busy with it. */
import { still } from '../../kit/motion';

const VERTEX = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}';
const HEAD = '#version 300 es\nprecision highp float;out vec4 o;uniform vec2 Z;';

/** The plaster, once for each size: how rough it is (r, and finer in g), how much paint lies there (b), and where a flake has come off (a). */
const PLASTER = `${HEAD}uniform float P;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float rough(vec2 p){return noise(p)*.5+noise(p*2.1+7.)*.27+noise(p*4.3+3.)*.15+noise(p*9.1)*.08;}
void main(){
 vec2 u=vec2(gl_FragCoord.x,Z.y-gl_FragCoord.y)/Z,p=u*vec2(Z.x/Z.y,1.);
 float g=rough(p*3.4+11.),fine=rough(p*21.);
 float rim=P>.5?min(min(u.x,1.-u.x)*2.6,(1.-u.y)*1.7):min(min(u.x*1.9,(1.-u.x)*5.+.25),min(u.y,1.-u.y)*4.+.28);
 o=vec4(g,fine,(rim*1.5-g*.95+.1)*2.,smoothstep(0.,.05,.775-g*.72-fine*.3+rim*.12));}`;

/** The light that a moving water throws on a wall: soft, so a quarter of the dots is enough. */
const WATER = `${HEAD}uniform float t,S;
void main(){
 vec2 u=vec2(gl_FragCoord.x,Z.y-gl_FragCoord.y)/Z,q=mod((u*vec2(S,1.)*.62+vec2(0.,t*.006))*6.2832,6.2832)-250.,i=q;float c=1.;
 for(int n=0;n<4;n++){float s=t*.32*(1.-3.5/float(n+1));i=q+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));c+=1./length(q/vec2(sin(i.x+s)/.005,cos(i.y+s)/.005));}
 o=vec4(min(1.,pow(abs(1.17-pow(c/4.,1.4)),8.)*.5));}`;

const WALL = `${HEAD}uniform sampler2D A,B,W,G;uniform vec3 L;uniform float t,m,F;
vec3 paint(sampler2D S,vec2 q){
 float near=dot(textureLod(S,q,4.5).rgb,vec3(.34));                       // what is bright stands out of the wall
 vec2 w=vec2(sin(q.y*5.+t*.55)+.6*sin(q.y*11.-t*.4),cos(q.x*4.+t*.45))*.0022;
 return texture(S,q+w+(near-.4)*vec2(sin(t*.38),.6*cos(t*.31))*.016).rgb;}
void main(){
 vec2 at=gl_FragCoord.xy/Z,u=vec2(at.x,1.-at.y);                          // from its upper left corner
 vec4 s=texture(G,at);float lies=s.b*.5;if(lies<=0.||s.a<=0.){o=vec4(0);return;}
 float k=max(1.,Z.x/Z.y);vec2 q=(u-vec2(.5,F))*vec2(Z.x/Z.y,1.)/k+vec2(.5,F);
 float edge=s.r*.8+.2*s.g-1.06+smoothstep(0.,1.,m)*1.24;                  // the new one comes through the old where the plaster is thin
 float now=smoothstep(-.012,.012,edge),lit=(1.-smoothstep(0.,.075,abs(edge)))*step(m,.999);
 vec3 c=now>0.?paint(A,(q-.5)*(1.+.09*(1.-m)*(1.-m))+.5):vec3(0);
 if(now<1.)c=mix(paint(B,q),c,now);
 float thin=smoothstep(0.,.42,lies),flake=smoothstep(0.,.03,lies);       // worn away at the rim, flake by flake
 c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.06)*(.84+.3*s.g)*mix(vec3(.95,.9,.86),vec3(1),thin);
 c+=(flake-smoothstep(.03,.075,lies))*.16*vec3(1.,.93,.8);
 c+=(c*.9+.06)*texture(W,at).r*2.*(.35+.65*u.y)*mix(vec3(.75,.92,1.),L,.45)*.75;
 c=c*(1.+.05*sin(t*.7))+lit*L*1.3;
 float al=flake*s.a*mix(.9,1.,thin);
 o=vec4(clamp(c,0.,1.)*al,al);}`;

export interface Wall { show: (picture: TexImageSource, colour: string) => void; size: (w: number, h: number, phone: boolean) => void; end: () => void }

const TURNS = 900, FRAME = 1000 / 30, LONG = 24, TRIES = 5;
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];

/** Null where the browser has no such drawing: the painting then stands there as a picture. */
export function paintWall(canvas: HTMLCanvasElement): Wall | null {
  const g = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!g) return null;
  const program = (fragment: string) => {
    const own = g.createProgram()!;
    for (const [kind, src] of [[g.VERTEX_SHADER, VERTEX], [g.FRAGMENT_SHADER, fragment]] as const) {
      const s = g.createShader(kind)!;
      g.shaderSource(s, src);
      g.compileShader(s);
      g.attachShader(own, s);
    }
    g.bindAttribLocation(own, 0, 'a');
    g.linkProgram(own);
    return own;
  };
  const texture = (w: number, h: number) => {
    const made = g.createTexture();
    g.bindTexture(g.TEXTURE_2D, made);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null);
    for (const [what, how] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, what, how);
    return made;
  };
  const [plaster, water, wall] = [PLASTER, WATER, WALL].map(program);
  if ([plaster, water, wall].some((p) => !g.getProgramParameter(p, g.LINK_STATUS))) return null;
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  g.enableVertexAttribArray(0);
  g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  g.useProgram(wall);
  for (const [i, name] of ['A', 'B', 'W', 'G'].entries()) g.uniform1i(g.getUniformLocation(wall, name), i);
  const frame = g.createFramebuffer(), calm = still(), first = performance.now();
  let pictures = [texture(1, 1), texture(1, 1)], ground = texture(1, 1), glints = texture(1, 1), light: [number, number, number] = [1, 1, 1];
  let phone = false, begun = false, plastered = false, turned = 0, next = 0, drawn = 0, busy = false, quickest = Infinity, tried = 0, ended = false;
  const set = (own: WebGLProgram, name: string, ...v: number[]) => { const at = g.getUniformLocation(own, name); if (v.length === 3) g.uniform3f(at, v[0], v[1], v[2]); else if (v.length === 2) g.uniform2f(at, v[0], v[1]); else g.uniform1f(at, v[0]); };
  const small = () => [Math.ceil(canvas.width / 4), Math.ceil(canvas.height / 4)] as const;
  /** Draws with this program, on the page or into `into`. */
  const lays = (own: WebGLProgram, w: number, h: number, into: WebGLTexture | null, more: [string, ...number[]][]) => {
    g.bindFramebuffer(g.FRAMEBUFFER, into ? frame : null);
    if (into) g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, into, 0);
    g.viewport(0, 0, w, h);
    g.useProgram(own);
    set(own, 'Z', w, h);
    for (const [name, ...v] of more) set(own, name, ...v);
    g.drawArrays(g.TRIANGLES, 0, 3);
  };
  const draw = (time: number) => {
    const t = calm ? 4 : (time - first) / 1000 + 4, { width: w, height: h } = canvas;
    lays(water, ...small(), glints, [['t', t], ['S', w / h]]);
    for (const [i, own] of [pictures[0], pictures[1], glints, ground].entries()) {
      g.activeTexture(g.TEXTURE0 + i);
      g.bindTexture(g.TEXTURE_2D, own);
    }
    lays(wall, w, h, null, [['L', ...light], ['t', t], ['m', turned ? Math.min(1, Math.max(0, (time - turned) / TURNS)) : 1], ['F', 0.1]]);
    g.activeTexture(g.TEXTURE0);
  };
  const dot = new Uint8Array(4);
  const go = (time: number) => {
    next = 0;
    if (ended || document.hidden) return;
    if (calm || busy) turned = 0;
    if (time - drawn >= FRAME - 4) {
      drawn = time;
      const from = performance.now();
      draw(time);
      if (tried < TRIES && tried++) { // the first has everything to make ready; a machine without a graphics card shows itself in the next
        g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, dot);
        quickest = Math.min(quickest, performance.now() - from);
        if (tried === TRIES && quickest > LONG) busy = true;
      }
    }
    if (!calm && (!busy || turned)) next = requestAnimationFrame(go);
  };
  const wake = () => {
    drawn = 0;
    if (!next && !ended && !document.hidden && begun) next = requestAnimationFrame(go);
  };
  document.addEventListener('visibilitychange', wake);
  return {
    show(picture, colour) {
      pictures = [pictures[1], pictures[0]];
      g.bindTexture(g.TEXTURE_2D, pictures[0]);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, picture);
      g.generateMipmap(g.TEXTURE_2D);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
      light = rgb(colour);
      turned = performance.now();
      begun = true;
      wake();
    },
    size(w, h, narrow) {
      if (plastered && canvas.width === w && canvas.height === h && phone === narrow) return; // the page may have had another wall on it
      Object.assign(canvas, { width: w, height: h });
      phone = narrow;
      plastered = true;
      for (const old of [ground, glints]) g.deleteTexture(old);
      ground = texture(w, h);
      glints = texture(...small());
      lays(plaster, w, h, ground, [['P', phone ? 1 : 0]]);
      wake();
    },
    end() {
      ended = true;
      cancelAnimationFrame(next);
      document.removeEventListener('visibilitychange', wake);
    },
  };
}
