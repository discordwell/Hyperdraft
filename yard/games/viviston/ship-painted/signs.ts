// What people aboard have left on a hand of hers (asked for by the lead, 2026-12-23): chalk and a warm light under the skin are in the hand's own shader
// (limb.ts); here is the band of webbing round its wrist, a thing of its own that lies over arm and hand. Places as in the hand's: 0,0 the wrist, y towards the fingers, one is a picture wide.
import type { GL, Grid, Program } from "./gl.ts";
import { grid, program } from "./gl.ts";
import { LIGHT, NOISE } from "./light.ts";

const BAND_V = `uniform vec2 field;in vec2 at;uniform vec4 seat;uniform float wide,grow;out vec2 p;void main(){p=vec2((at.x*2.-1.)*wide*1.7,at.y*.32-.13);vec2 l=p*grow;float c=cos(seat.w),z=sin(seat.w);l=vec2(c*l.x-z*l.y,z*l.x+c*l.y);vec2 q=seat.xy+vec2(l.x,-l.y)*seat.z;gl_Position=vec4(q.x/field.x*2.-1.,1.-q.y/field.y*2.,0.,1.);}`;
const BAND_F = `${NOISE}${LIGHT}
in vec2 p;out vec4 o;uniform vec4 seat;uniform float wide,seed,dim,lit1;
void main(){float W=wide*(1.17+.12*smoothstep(0.,.16,p.y)),x=p.x/W,c=sqrt(max(0.,1.-x*x)),th=asin(clamp(x,-1.,1.)),px=1./seat.z,side=smoothstep(1.,1.-2.2*px/W,abs(x));
 /* round the arm, and seen a little from the hand's end */
 float y=p.y+.017*(c-.6),s=9.,top=-1.,gap=9.;
 for(int i=0;i<2;i++){float f=float(i),q=(y-mix(-.004,.083,f)-(fract(seed*(7.3+f*5.1))-.5)*.034*th-.0016*sin(th*5.+f*2.+seed*30.))/.052;gap=min(gap,abs(q)-1.);if(abs(q)<1.+(grain(vec2(th*26.,f*3.+sign(q)))-.6)*.05){s=q;top=f;}else if(top>-.5&&i==1&&q<0.)gap=0.;}
 if(top<-.5){/* its shade on her skin */float a=.55*(1.-smoothstep(0.,.45,gap))*step(abs(x),1.)*side;if(a<.01)discard;o=vec4(0.,0.,0.,a);return;}
 vec2 t=vec2(th*W,s*.052)*seat.z;/* threads, in pixels of the picture */
 float worn=fbm(vec2(th*3.1+seed*9.,s*1.3+top*4.)),dirt=fbm(vec2(th*1.7+seed*21.,s*.8+top*7.)),rib=.5+.5*sin((t.x+abs(mod(t.y,9.)-4.5)*1.1)*1.55),edge=smoothstep(.70,.98,abs(s));
 vec3 k=mix(vec3(.50,.112,.020),vec3(.47,.215,.095),smoothstep(.42,.72,worn+.22*edge));k=mix(k,vec3(.085,.036,.018),smoothstep(.50,.78,dirt)*.75);k*=.78+.34*rib;
 /* two dark threads woven in, and the seam at each edge */
 k*=1.-.62*smoothstep(.055,.02,abs(abs(s)-.46));k=mix(k,vec3(.50,.40,.29),smoothstep(.075,.03,abs(abs(s)-.80))*smoothstep(.30,.45,abs(fract(t.x/6.5)-.5))*.55);
 /* the upper turn lies on the lower one */
 float under=top<.5?smoothstep(.30,1.,(y-.004)/.052):0.;k*=1.-.6*under;
 vec3 n=normalize(vec3(x*.96,sign(s)*edge*.55,c+.12));float ct=cos(seat.w),st=sin(seat.w);n.xy=vec2(ct*n.x-st*n.y,st*n.x+ct*n.y);
 vec3 e=lit(k*(.45+.65*c),vec3(0,0,1),n,0.,.12,1.)*dim;e+=lit1*k*.6;o=vec4(show(e)*side,side);}`;

/** What it is drawn with (`begin` in gl.ts). */
export const BAND_WORDS = [[BAND_V, BAND_F]] as const;
export class Band {
  private readonly it: Program; private readonly leaf: Grid; private readonly gl: GL;
  constructor(gl: GL) {
    this.gl = gl; this.it = program(gl, BAND_V, BAND_F); this.leaf = grid(gl, 1, 1);
    // Drawn once where nobody sees it, so that the card has it ready.
    gl.useProgram(this.it.it); gl.uniform2f(this.it.at("field"), 1, 1); gl.uniform4f(this.it.at("seat"), -1e4, 0, 1, 0); this.put();
  }
  /** `seat`: the wrist, pixels for one picture, and how it is turned. `wide`: half the wrist. */
  draw(w: number, h: number, seat: readonly [number, number, number, number], wide: number, grow: number, seed: number, dim: number, lit: number): void {
    const { gl, it: p } = this; gl.useProgram(p.it); gl.uniform2f(p.at("field"), w, h); gl.uniform4f(p.at("seat"), ...seat); gl.uniform1f(p.at("wide"), wide); gl.uniform1f(p.at("grow"), grow); gl.uniform1f(p.at("seed"), seed); gl.uniform1f(p.at("dim"), dim); gl.uniform1f(p.at("lit1"), lit); this.put();
  }
  private put(): void { const { gl } = this; gl.bindVertexArray(this.leaf.vao); gl.drawElements(gl.TRIANGLES, this.leaf.count, gl.UNSIGNED_INT, 0); }
}
