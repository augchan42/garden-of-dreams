import * as T from 'three'
import { material } from '../render.js'
import { Carving, tau } from '../carving.js'

// All of the palace materials, including the reef, share the same moving
// field of refracted light. Sample two crossing wave fronts in world space.
export const waterLight = `
float caustic(vec3 p) {
  vec2 q = .96*p.xz + p.y*vec2(.62,-.38);
  vec2 r = mat2(.82,.57,-.57,.82)*q;
  vec2 w = vec2(sin(r.y*1.93+time*.67)+.6*cos(q.x*2.2-time*.72),
                sin(q.x*2.26-time*.37)+cos(r.x*1.7+time*.86));
  q += w*.32;
  float a = sin(3.06*q.x+time*.53)+sin(2.45*q.y-time*.67);
  float b = 1.18*cos(dot(q,vec2(1.4,2.1))+time*.61);
  float f = min(abs(a-.25*b),abs(b-.41*a));
  return .52*exp(-10.*f)+.49*exp(-3.1*f);
}
vec3 seaFog(vec3 color,vec3 world, float lamp){
  vec3 ray=world-cameraPosition;
  float d=length(ray);
  float k=smoothstep(-6.,18.,world.y);
  vec3 sea=mix(vec3(.045,.148,.29),vec3(.07,.56,.63),k);
  float glow=smoothstep(0.,1.,lamp);
  float strength=1.-exp(-max(0.,d-3.)*mix(.038,.022,glow));
  return mix(color,sea,strength);
}
`
const vertex = `
attribute vec3 pigment;
attribute float light;
varying vec3 world, hue;
varying float glow, up;
void main(){
  vec3 p=position;
  if(light<-.01){
    float sway=(-light);
    p.x+=sway*(.19*sin(time*1.64+position.z+1.12*position.y)+.39*sin(1.07*time+position.x));
    p.z+=sway*.21*cos(1.32*time+position.x);
  }
  #ifdef CARP
    float f=clamp((.51-p.z)*.384,0.,1.);
    float u=time*3.48+modelMatrix[3].x*.11+1.87*p.z;
    p.x+=.562*f*f*sin(u);
    p.y+=.114*pow(f,1.5)*cos(u*.63);
    p.y+=.134*sin(time*3.24+p.x*2.1)*smoothstep(.41,1.14,abs(p.x));
  #endif
  vec3 localNormal = normal;
  #ifdef USE_INSTANCING
    p = (instanceMatrix*vec4(p,1.)).xyz;
    localNormal = mat3(instanceMatrix)*normal;
  #endif
  world=(modelMatrix*vec4(p,1.)).xyz;
  vec3 N=normalize(normalMatrix*localNormal);
  vec3 view=normalize((viewMatrix*vec4(world,1.)).xyz);
  if(dot(N,view)>0.)N=-N;
  up=dot(N,mat3(viewMatrix)*vec3(0.,1.,0.));
  float lightness=max(0.,dot(N,normalize(vec3(-.43,.66,.68))));
  float rim=pow(1.-abs(dot(N,view)),2.65);
  float shine=pow(max(0.,dot(N,normalize(vec3(-.57,.72,1.)))),15.);
  hue=pigment*(vec3(.63,.7,.81)+.39*lightness+up*.17)
    +vec3(.075,.24,.28)*rim*(.62+.45*up)+vec3(.062,.08,.096)*shine;
  glow=max(0.,light);
  if(glow>.5) hue=pigment*(1.+.048*cos(1.81*time+world.y+world.z));
  if(glow>1.5) hue=pigment;
  if(glow>2.5) hue+=vec3(.37,.22,.068)*shine+vec3(.04,.20,.25)*rim;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
const fragment =
  waterLight +
  `
varying vec3 world,hue;
varying float glow, up;
void main(){
  vec3 c=hue;
  if(glow<.5){
    float light=caustic(world)*(.33+.32*up);
    c+=light*(vec3(.054,.14,.171)+c*.29);
    c*=.955+.075*n((world.xz+world.y*.76)*54.);
  }
  gl_FragColor=vec4(seaFog(c,world,glow),1.);
}`
export const enamel = material(vertex, fragment, { side: T.DoubleSide })
export const silk = material(vertex, fragment, { side: T.DoubleSide, defines: { CARP: 1 } })

export class Jade extends Carving {
  mesh(parent, shader = enamel) {
    return super.mesh(parent, shader)
  }
  // Closed collars on bells, pillars, and the edges of pearls.
  rim([x, y, z], r, w, c, light = 0, n = 20, ratio = 1) {
    const line = Array.from({ length: n + 1 }, (_, i) => [
      x + r * Math.cos((i * tau) / n),
      y,
      z + r * ratio * Math.sin((i * tau) / n),
    ])
    this.stroke(line, w, c, 6, light)
  }
  arc([x, y, z], r, w, c, light = 0, n = 36, ratio = 1) {
    this.stroke(
      Array.from({ length: n + 1 }, (_, i) => [
        x + r * Math.cos((i * tau) / n),
        y + ratio * r * Math.sin((i * tau) / n),
        z,
      ]),
      w,
      c,
      6,
      light,
    )
  }
}

function ocean(scene) {
  const sky = new T.Mesh(
    new T.SphereGeometry(200, 48, 32),
    material(
      `
  varying vec3 dir;
  void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
      `
  varying vec3 dir;
  void main(){
    vec3 d=normalize(dir);
    float h=d.y;
    vec3 sun=normalize(vec3(-.35,.96,-.4));
    float r=distance(d,sun);
    vec3 c=mix(vec3(.027,.09,.225),vec3(.04,.337,.53),smoothstep(-.53,.33,h));
    c=mix(c,vec3(.085,.69,.76),smoothstep(.02,.87,h));
    vec2 p=d.xz/(max(h,0.)+.06)*vec2(4.75,8.5)+time*vec2(.08,.07);
    float wave=fbm(p*.66+fbm(p*.48-time*.21)*2.7);
    float foam=abs(wave-.44);
    c+=vec3(.23,.32,.35)*(wave+.58*exp(-21.*foam))*smoothstep(.17,.98,h);
    c+=vec3(.67,.62,.26)*exp(-r*3.81)+vec3(.5,.58,.37)*exp(-r*14.);
    gl_FragColor=vec4(c,1.);
  }`,
      { side: T.BackSide, depthWrite: false },
    ),
  )
  sky.renderOrder = -30
  sky.frustumCulled = false
  scene.add(sky)

  // Shafts fade into the water column. Their tops move together with the
  // waves above, independently of the visitor's angle of view.
  const g = new T.BufferGeometry()
  const pts = [],
    uv = []
  for (let i = 0; i < 52; i++) {
    const x = ((i % 10) - 5) * 6.12 + Math.sin(i * 2.45) * 3
    const z = Math.floor(i / 10) * 13 - 37 + Math.cos(i * 5.25) * 5.2
    const w = 1.37 + (i % 4) * 0.62
    for (const [u, v] of [
      [-1, 0],
      [1, 0],
      [-1, 1],
      [1, 0],
      [1, 1],
      [-1, 1],
    ]) {
      pts.push(x + u * w * (1.72 - v) - 12 * v, -8 + 45 * v, z - 9 * v)
      uv.push(u, v, i)
    }
  }
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  g.setAttribute('beam', new T.Float32BufferAttribute(uv, 3))
  const rays = new T.Mesh(
    g,
    material(
      `
    attribute vec3 beam;
    varying vec3 v;
    varying float depth;
    void main(){
      v=beam;
      vec3 p=position;
      p.x+=1.38*sin(time*.34+beam.z*5.)+.52*beam.y*sin(time*.64+beam.z*3.);
      vec4 pos=viewMatrix*vec4(p,1.);
      depth=-pos.z;
      gl_Position=projectionMatrix*pos;
    }`,
      `
    varying vec3 v;
    varying float depth;
    void main(){
      float a=(1.-smoothstep(.01,1.,abs(v.x)))*smoothstep(.3,6.,depth)*(1.-smoothstep(32.,60.,depth));
      float stripe=.18+.76*n(vec2(v.x*3.5+time*.31,v.z+time*.2));
      a*=stripe*smoothstep(.04,.55,v.y)*(.16+.105*cos(v.z*3.+time*.47));
      gl_FragColor=vec4(vec3(.55,.96,1.)*a,1.);
    }`,
      { depthWrite: false, transparent: true, side: T.DoubleSide, blending: T.AdditiveBlending },
    ),
  )
  rays.renderOrder = 4
  scene.add(rays)
}
function motes(scene, rand) {
  const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1))
  const points = []
  for (let i = 0; i < 2450; i++) {
    const x = rand() * 58 - 29,
      z = rand() * 65 - 35
    const column = i % 7 === 0
    points.push(
      column ? Math.sign(x) * (3.15 + rand() * 0.65) : x,
      rand() * 22,
      column ? 8 - Math.floor(rand() * 3) * 7 + rand() : z,
      rand() + (column ? 1 : 0),
    )
  }
  g.setAttribute('seed', new T.InstancedBufferAttribute(new Float32Array(points), 4))
  g.instanceCount = points.length / 4
  const bubbles = new T.Mesh(
    g,
    material(
      `
    attribute vec4 seed;
    varying vec2 st;
    varying float bubble,amount;
    void main(){
      vec3 p=seed.xyz;
      bubble=step(1.,seed.w);
      float f=fract(seed.w);
      p.y=mod(p.y+time*(.19+f*(.29+.48*bubble)),22.)-2.;
      p.x+=.27*sin(p.y*1.25+time*.73+seed.x);
      p.z+=.31*cos(p.y+.6*time+seed.z);
      vec4 pos=viewMatrix*vec4(p,1.);
      amount=smoothstep(.73,2.9,-pos.z)*(1.-smoothstep(16.,42.,-pos.z))*(.64+.23*sin(time*2.+seed.x));
      pos.xy+=position.xy*(.021+.063*f+.105*bubble*f);
      st=uv-.5;
      gl_Position=projectionMatrix*pos;
    }`,
      `
    varying vec2 st;
    varying float bubble,amount;
    void main(){
      float r=length(st);
      float core=1.-smoothstep(.05,.45,r);
      float line=1.-smoothstep(.0,.047,abs(r-.421));
      float shine=1.-smoothstep(.018,.123,distance(st,vec2(-.176,.249)));
      float a=mix(core,.48*line+1.36*shine+.075*core,bubble);
      gl_FragColor=vec4(mix(vec3(1.,.91,.57),vec3(.51,.93,1.),bubble)*amount*a,1.);
    }`,
      { transparent: true, depthWrite: false, blending: T.AdditiveBlending },
    ),
  )
  bubbles.frustumCulled = false
  bubbles.renderOrder = 6
  scene.add(bubbles)
}
export function depths(scene, rand) {
  ocean(scene)
  motes(scene, rand)
  const floor = new T.Mesh(
    new T.PlaneGeometry(250, 250),
    material(
      `
    varying vec3 world;
    void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
      waterLight +
        `
    varying vec3 world;
    void main(){
      vec2 p=world.xz;
      float sand=fbm(p*1.6);
      vec3 c=mix(vec3(.07,.17,.29),vec3(.18,.5,.58),sand)+vec3(.13,.32,.28)*caustic(world);
      gl_FragColor=vec4(mix(seaFog(c,world,0.),vec3(.041,.217,.357),smoothstep(39.,88.,distance(world,cameraPosition))),1.);
    }`,
    ),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -2.16
  scene.add(floor)
}
