import * as T from 'three'

export const scene = new T.Scene()
export const camera = new T.PerspectiveCamera(58, 1, 0.045, 320)
// The original camera stays at eye level for interactions, the gourd and
// close-ups. A second camera can follow the traveler without moving that eye.
const followCamera = camera.clone()
export let lens = camera
export function setWalkingView(pose) {
  lens = pose ? followCamera : camera
  uniforms.walkDistance.value = pose?.gap ?? 0
  if (pose) {
    lens.position.set(pose.x, pose.y, pose.z)
    lens.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ')
  }
}
const renderer = new T.WebGLRenderer({
  canvas: document.querySelector('canvas'),
  powerPreference: 'high-performance',
  antialias: false,
})
const mirror = new T.PerspectiveCamera()
const waterView = new T.WebGLRenderTarget(1, 1)
const submerged = new T.WebGLRenderTarget(1, 1)
const frame = new T.WebGLRenderTarget(1, 1, {
  samples: 4,
  generateMipmaps: true,
  minFilter: T.LinearMipmapLinearFilter,
})
const noiseData = new Uint8Array(256 * 256)
for (let i = 0; i < noiseData.length; i++) noiseData[i] = Math.random() * 256
const noise = new T.DataTexture(noiseData, 256, 256, T.RedFormat)
noise.wrapS = noise.wrapT = T.RepeatWrapping
noise.magFilter = noise.minFilter = T.LinearFilter
noise.needsUpdate = true
export const uniforms = {
  time: { value: 0 },
  walkDistance: { value: 0 },
  reflected: { value: 0 },
  dream: { value: 0 },
  splash: { value: -1 },
  portal: { value: 0 },
  sea: { value: -1 },
  below: { value: 0 },
  fish: { value: submerged.texture },
  wake: { value: new T.Vector4() },
  blink: { value: 0 },
  strikes: { value: new Float32Array(9).fill(-10) },
  grain: { value: noise },
  reflection: { value: waterView.texture },
  resolution: { value: new T.Vector2() },
  picture: { value: frame.texture },
}
const common = `
uniform float time, reflected, dream;
uniform sampler2D grain;
float n(vec2 x){return texture2D(grain,x/256.).x;}
float fbm(vec2 p){
 return .53*n(p)+.27*n(p*2.17)+.13*n(p*4.35)+.07*n(p*9.21);
}
vec3 mist(vec3 c,vec3 p){
 float d=length(cameraPosition-p);
 float low=exp(-max(0.,p.y)*.43);
 float f=1.-exp(-max(0.,d-3.)*(.011+low*(.016+.017*fbm(p.xz*.19+time*.045))));
 vec3 air=mix(vec3(.165,.37,.49),vec3(.64,.59,.69),smoothstep(20.,100.,d));
 air+=vec3(.12,.17,.15)*low;
 return mix(c,air,clamp(f,0.,1.));
}
`
export function material(vertexShader, fragmentShader, opts = {}) {
  return new T.ShaderMaterial({
    uniforms,
    vertexShader: common + vertexShader,
    fragmentShader: common + fragmentShader,
    ...opts,
  })
}
const sky = new T.Mesh(
  new T.SphereGeometry(220, 48, 24),
  material(
    `
varying vec3 ray;
void main(){
 ray=position;
 gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
}`,
    `
varying vec3 ray;
void main(){
 vec3 d=normalize(ray);
 float h=max(d.y,0.);
 vec3 sun=normalize(vec3(.16,.294,-1.));
 float r=length(d-sun);
 vec3 color=mix(vec3(.995,.67,.57),vec3(.49,.39,.59),smoothstep(.02,.37,h));
 color=mix(color,vec3(.055,.106,.225),smoothstep(.19,.68,h));
 color=mix(color,vec3(.23,.42,.57),smoothstep(.28,1.6,r)*.47);
 color+=vec3(.32,.17,.06)*exp(-r*4.);
 vec2 p=d.xz/(.08+h)*vec2(2.,5.)+vec2(time*.015,0.);
 float vapour=fbm(p*.86+fbm(p*.44)*1.6);
 float clouds=smoothstep(.39,.77,vapour)*smoothstep(.03,.24,h);
 color=mix(color,vec3(.23,.23,.425)+.17*max(0.,1.-h*2.),clouds*.68);
 float star=pow(n(floor(d.xy*530.)),135.);
 color+=star*pow(1.-length(fract(d.xy*530.)-.5),5.)*smoothstep(.23,.53,h)*2.;
 color+=vec3(1.,.68,.31)*(.23*exp(-abs(r-.098)*29.)+.24*exp(-r*6.));
 float moon=1.-smoothstep(.097,.0985,r);
 vec3 ivory=vec3(1.15,1.025,.825)-vec3(.08,.135,.18)*fbm(d.xy*62.);
 color=mix(color,ivory,moon);
 float silk=fbm(d.xy*vec2(6.,68.)+time*.025+vapour*.69);
 color=mix(color,vec3(.985,.654,.61),smoothstep(.51,.82,silk)*.56*exp(-r*3.));
 gl_FragColor=vec4(color,1.);
}`,
    { side: T.BackSide, depthWrite: false },
  ),
)
sky.renderOrder = -20
sky.frustumCulled = false
scene.add(sky)

export const solid = material(
  `
attribute vec3 ink;
attribute float kind;
uniform float strikes[9];
varying vec3 p, c, eye;
varying float k;
void main(){
 p=position; c=ink; k=kind;
 if(kind>=4.){
  int index=int((kind-4.)*.5);
  float age=max(0.,time-strikes[index]);
  float swing=.015*sin(time*1.7+p.x*5.)+.13*exp(-2.5*age)*sin(age*13.);
  p.x+=swing*(3.9-p.y);
  c+=vec3(1.,.62,.24)*exp(-age*3.8);
  k=0.;
 }
 if(kind>1.5&&kind<2.5){
  p.x+=sin(time*1.38+p.z+.43*p.y)*.11;
  p.z+=sin(time+.72*p.x+.34*p.y)*.064;
 }
 eye=(viewMatrix*vec4(p,1.)).xyz;
 gl_Position=projectionMatrix*vec4(eye,1.);
}`,
  `
uniform float walkDistance;
varying vec3 p,c,eye;
varying float k;
void main(){
 if(reflected>.5&&p.y<0.) discard;
 if(walkDistance>0.&&reflected<.5) {
  // The first few steps put the lens behind the pavilion's paper screen.
  if(cameraPosition.z>18.63&&abs(p.z-18.8)<.115&&abs(p.x)<3.79)discard;
  // Clear only foreground objects between the lens and the walker.
  float front=walkDistance+eye.z;
  float above=p.y-cameraPosition.y;
  if(front>.31&&above> -1.67&&above<.38&&
     (-eye.z<.72||length(vec2(eye.x,eye.y-.18*eye.z))<.12-eye.z*.164))discard;
 }
 vec3 color=c;
 if(k<.5){
  vec2 st=vec2(p.x+.61*p.y,p.z+p.y);
  float tex=fbm(st*4.);
  color*=.79+.32*tex+.11*n(st*69.);
 }else if(k<1.5){
  color*=.97+.04*sin(time*3.+p.x)+.016*sin(time*7.);
  color*=1.-.67*dream;
 }
 if(k<2.5) color=mist(color,p);
 gl_FragColor=vec4(color,1.);
}`,
  { side: T.DoubleSide },
)

const water = new T.Mesh(
  new T.PlaneGeometry(210, 210),
  material(
    `
varying vec3 p;
void main(){
 p=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`,
    `
varying vec3 p;
uniform vec2 resolution;
uniform sampler2D reflection;
uniform float splash,portal;
uniform vec4 wake;
uniform float sea;
uniform sampler2D fish;
void main(){
 vec2 uv=gl_FragCoord.xy/resolution;
 vec3 v=cameraPosition-p;
 float dist=length(v);
 vec2 a=p.xz*vec2(1.8,6.);
 float w=fbm(a+vec2(time*.34,time*.71))-.5;
 float ripple=n(a*2.7+vec2(-time*.5,time))-.5;
 float wave=sin(a.y*2.2+a.x*.67+time*1.9+w*6.);
 float slope=(w*.085+ripple*.026+wave*.005)*min(1.,13./dist);
 float ring=0.;
 if(splash>=0.){
   float d=length(p.xz-vec2(1.65,1.45));
   float front=d-splash*1.72;
   ring=sin(front*17.)*exp(-abs(front)*3.1)*smoothstep(0.,.15,splash)*(1.-smoothstep(.6,2.65,splash));
   slope+=ring*.09;
 }
 vec2 hull=p.xz-wake.xy;
 float trail=dot(hull,wake.zw);
 float reach=length(hull)-.27*trail;
 float foam=0.;
 if(reach<4.6){
   float v=abs(dot(hull,vec2(-wake.w,wake.z)));
   float arc=length(vec2(v,trail*.54));
   float front=arc-time*.53+w*.09;
   foam=.26*cos(front*15.)*smoothstep(.55,.91,arc)*(1.-smoothstep(.82,1.72,arc));
   foam+=.18*sin((v-trail*.36)*21.+w*2.)*smoothstep(.7,1.5,trail)
     *(1.-smoothstep(1.8,4.6,reach))*exp(-6.*abs(v-trail*.36));
   slope+=foam*.15;
 }
 if(sea>4.6 && sea<12.){
   float t=sea-4.6;
   float front=length((p.xz-vec2(1.,2.46))*vec2(.8,1.))-t*1.64;
   ring+=cos(front*10.+w*2.)*exp(-abs(front)*.94)*smoothstep(0.,1.,t)*(1.-smoothstep(1.5,7.4,t));
   slope+=ring*.065;
 }
 vec2 lookup=vec2(uv.x+w*.009,1.-uv.y+slope);
 vec3 reflectedLight=texture2D(reflection,lookup).rgb;
 float angle=normalize(v).y;
 vec3 body=mix(vec3(.028,.105,.16),vec3(.08,.29,.32),.45+w);
 vec3 col=mix(body,reflectedLight*vec3(.83,.91,.99),.92-.64*angle);
 if(sea>=0. && sea<8.){
   vec4 kun=texture2D(fish,uv+vec2(w*.008,slope*.42));
   vec3 deep=kun.rgb*vec3(.67,.92,1.)+vec3(.04,.18,.2);
   col=mix(col,deep+.12*wave+.23*w,kun.a*(.74+.13*angle));
 }
 col+=vec3(.49,.55,.65)*max(0.,ring)+vec3(.64,.87,.83)*max(0.,foam);
 col+=vec3(.09,.195,.205)*smoothstep(.19,.46,w+wave*.12);
 float glint=abs(normalize(v).x+.16);
 col+=vec3(1.,.7,.49)*exp(-glint*16.)*smoothstep(.22,.48,w+wave*.16)*.81;
 col=mix(col,vec3(.39,.54,.63),smoothstep(16.,69.,dist)*.74);
 if(portal>.001){
   vec2 q=p.xz-vec2(1.5,-1.04);
   q+=.084*vec2(w,wave+.51*ripple);
   float r=length(q);
   float a=atan(q.y,q.x);
   float moon=1.-smoothstep(.846,.867,r);
   float halo=exp(-abs(r-.857)*2.73);
   float peak=exp(-abs(r-1.28-.12*sin(a*8.+time*.42))*56.);
   float ring=exp(-abs(r-1.527)*62.)+.63*exp(-abs(r-1.59)*78.);
   float band=1.-smoothstep(.02,.039,abs(fract(1.77*r-time*.8)-.5));
   col=mix(col,vec3(.995,.819,.541)+.126*w,moon*portal);
   col+=portal*(vec3(.811,.631,.246)*halo+vec3(.113,.816,.867)*(peak+ring+.164*band*(1.-smoothstep(1.,3.,r))));
 }
 gl_FragColor=vec4(col,1.);
}`,
  ),
)
water.rotation.x = -Math.PI / 2
scene.add(water)

const post = new T.Scene()
const quad = new T.Mesh(
  new T.PlaneGeometry(2, 2),
  material(
    `
varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
`,
    `
varying vec2 st;
uniform sampler2D picture;
uniform float blink;
uniform vec2 resolution;
void main(){
 vec3 c=texture2D(picture,st).rgb;
 vec3 bloom=.4*textureLod(picture,st,3.).rgb+.32*textureLod(picture,st,4.).rgb+.28*textureLod(picture,st,6.).rgb;
 c+=max(bloom-.46,0.)*.32;
 c=(c-.43)*1.2+.40;
 vec2 corner=st*2.-1.;
 c*=1.-.17*dot(corner,corner)-.48*pow(1.-st.y,6.);
 c+=(n(st*resolution+time*5.)-.5)*.026;
 gl_FragColor=vec4(mix(c,vec3(1.,.90,.75),blink),1.);
}`,
  ),
)
quad.frustumCulled = false
post.add(quad)
let quality = 1
function resize() {
  const scale =
    Math.min(devicePixelRatio, Math.sqrt(2200000 / (innerWidth * innerHeight))) * quality
  const w = Math.round(innerWidth * scale),
    h = Math.round(innerHeight * scale)
  renderer.setSize(w, h, false)
  frame.setSize(w, h)
  waterView.setSize(Math.ceil(w * 0.57), Math.ceil(h * 0.57))
  uniforms.resolution.value.set(w, h)
  for (const eye of [camera, followCamera]) {
    eye.aspect = innerWidth / innerHeight
    eye.fov = eye.aspect < 1 ? 74 : 58
    eye.updateProjectionMatrix()
  }
}
addEventListener('resize', resize)
resize()
let last = 0,
  count = 0,
  slow = 0
let venue
export function setVenue(next) {
  venue = next
}
export function render(t) {
  const world = venue?.scene ?? scene
  const surface = venue ? venue.pavement : water
  uniforms.time.value = t
  // Only the Kun swims below the surface. Distort that layer with
  // the same wave field that bends the reflection above it.
  const sea = uniforms.sea.value
  if (!venue && sea >= 0 && sea < 8) {
    submerged.setSize(waterView.width, waterView.height)
    camera.layers.set(1)
    uniforms.below.value = 1
    renderer.setClearAlpha(0)
    renderer.setRenderTarget(submerged)
    renderer.render(scene, camera)
    renderer.setClearAlpha(1)
    uniforms.below.value = 0
    camera.layers.set(0)
  }
  // A submerged courtyard has no planar reflection.
  if (surface) {
    mirror.copy(lens)
    mirror.position.y *= -1
    mirror.rotation.x *= -1
    mirror.rotation.z *= -1
    uniforms.reflected.value = 1
    surface.visible = false
    renderer.setRenderTarget(waterView)
    renderer.render(world, mirror)
    uniforms.reflected.value = 0
    surface.visible = true
  }
  renderer.setRenderTarget(frame)
  renderer.render(world, lens)
  renderer.setRenderTarget(null)
  renderer.render(post, lens)
  if (t - last > 0.031) slow++
  last = t
  if (++count === 100) {
    if (slow > 65 && quality > 0.7) {
      quality *= 0.8
      frame.samples = 0
      frame.dispose()
      resize()
    }
    count = slow = 0
  }
}
