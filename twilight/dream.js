import * as T from 'three'
import {
  secrets,
  discover,
  dismissDiscovery,
  occupied,
  sharedTea,
  moonReturned,
} from './secrets.js'
import { scene, camera, material, uniforms } from './render.js'
import { gardenGuest } from './palace/guide.js'
import { between as r } from './paint.js'
import { deck, rise } from './route.js'
import { playing, frameChimes, leaveChimes, toggleChimes } from './chimes.js'
import { cue, enabled, showVerse } from './audio.js'

function instances(n) {
  const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1))
  g.instanceCount = n
  const seeds = Float32Array.from({ length: n * 4 }, () => r(0, 1))
  g.setAttribute('seed', new T.InstancedBufferAttribute(seeds, 4))
  return g
}
function drift() {
  const cloud = new T.Mesh(
    instances(2050),
    material(
      `
 uniform float tears;
 attribute vec4 seed;
 varying vec2 st;
 varying vec4 hue;
 varying float fly;
 void main(){
  st=uv-.5;
  fly=step(.72,seed.w);
  float a=time*(.58+seed.w)+seed.z*159.;
  vec3 p=vec3(seed.x*48.-24.,mod(seed.y*12.-time*(.39+seed.w*.25),12.),seed.z*43.-21.);
  p.x+=sin(time*.51+p.y+seed.z*18.)*1.45;
  p.z+=cos(a*.51);
  float size=.056+.105*seed.y;
  hue=vec4(mix(vec3(1.,.34,.46),vec3(1.,.83,.75),seed.x),.84);
  if(fly>.5){
   p.y=.3+seed.y*2.7+.23*sin(a);
   size=.13+.09*sin(a);
   hue=vec4(1.27,1.05,.36,.57+.42*sin(a));
  }
  if(tears>0.&&fly<.5){
    float fall=mod(seed.y*9.-time*4.,9.);
    p=mix(p,cameraPosition+vec3(seed.x*13.-6.5,fall-3.,seed.z*13.-6.5),tears);
    hue=mix(hue,vec4(.68,.97,1.,.84),tears);
    size+=tears*.08;
    a*=1.-tears;
  }
  vec4 v=viewMatrix*vec4(p,1.);
  hue.a*=smoothstep(0.,.72,-v.z)*(1.-smoothstep(10.,28.,-v.z));
  v.xy+=size*mat2(cos(a),-sin(a),sin(a),cos(a))*vec2(position.x*(1.-.84*tears),position.y*(fly>.5?1.:mix(sin(a*1.76)*.64,1.5,tears)));
  gl_Position=projectionMatrix*v;
 }
 `,
      `
 varying vec2 st;
 varying vec4 hue;
 varying float fly;
 void main(){
  float d=length(st);
  float alpha=fly>.5?exp(-d*9.)+.82*exp(-d*29.):1.-smoothstep(.32,.48,d);
  gl_FragColor=vec4(hue.rgb,hue.a*alpha);
 }`,
      { transparent: true, depthWrite: false, side: T.DoubleSide },
    ),
  )
  cloud.frustumCulled = false
  scene.add(cloud)
}

function lanternFlight() {
  uniforms.flight = { value: -1 }
  const lights = new T.Mesh(
    instances(157),
    material(
      `
 attribute vec4 seed;
 uniform float flight;
 varying vec2 st;
 varying float energy;
 void main(){
  float t=flight-seed.z*7.;
  float a=seed.x*6.283;
  float radius=3.+seed.y*16.;
  vec3 p=vec3(radius*cos(a),.24+max(t,0.)*(.42+.65*seed.w),radius*sin(a)+1.);
  p.x+=.59*sin(time*.5+seed.x*43.);
  energy=smoothstep(-.5,.5,t)*(1.-smoothstep(16.,29.,t));
  vec4 v=viewMatrix*vec4(p,1.);
  st=uv-.5;
  v.xy+=position.xy*(1.78+1.2*seed.w);
  gl_Position=projectionMatrix*v;
 }
 `,
      `
 varying vec2 st;
 varying float energy;
 void main(){
  float d=length(st);
  float lamp=1.-smoothstep(.062,.077,max(abs(st.x)*(1.-st.y*1.8),abs(st.y)*.7));
  vec3 c=vec3(1.,.29,.052)*exp(-d*8.)+vec3(1.,.57,.14)*lamp;
  gl_FragColor=vec4(c*energy,1.);
 }`,
      { transparent: true, depthWrite: false, blending: T.AdditiveBlending },
    ),
  )
  lights.frustumCulled = false
  scene.add(lights)
  return lights
}

function plaque() {
  const image = document.createElement('canvas')
  image.width = 768
  image.height = 192
  const ctx = image.getContext('2d')
  ctx.fillStyle = '#ffce85'
  ctx.font = 'bold 156px "Kaiti TC","Songti TC",serif'
  ctx.textAlign = 'center'
  ctx.fillText('亭 芳 沁', 384, 148)
  uniforms.letters = { value: new T.CanvasTexture(image) }
  const text = new T.Mesh(
    new T.PlaneGeometry(1.62, 0.405),
    material(
      `
 varying vec2 st;
 void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,
      `
 uniform sampler2D letters;
 varying vec2 st;
 void main(){
  vec4 c=texture2D(letters,st);
  if(c.a<.4)discard;
  gl_FragColor=vec4(c.rgb,1.);
 }`,
    ),
  )
  text.position.set(-10, deck + 2.8, -1.74)
  scene.add(text)
}

function presence() {
  const image = document.createElement('canvas')
  image.width = 320
  image.height = 512
  const ctx = image.getContext('2d')
  function shape(path, color) {
    ctx.fillStyle = color
    ctx.fill(new Path2D(path))
  }
  shape(
    'M166 165 Q157 126 184 109 Q224 102 222 147 L216 177 Q224 206 246 224 L235 312 L252 476 Q204 500 76 475 Q132 461 144 321 L108 376 Q101 302 119 239 Q166 204 175 187 L174 174 L160 170Z',
    '#231831',
  )
  shape('M213 164 Q239 181 239 250 Q246 301 272 329 Q211 304 201 223 L189 146Z', '#22162c')
  shape(
    'M156 144 Q149 104 197 102 C185 68 232 75 227 108 Q250 109 255 137 L226 129 Q210 151 203 143 L173 133Z',
    '#181127',
  )
  shape(
    'M174 199 Q160 218 194 233 L215 324 L249 469 Q218 482 181 481 Q163 348 152 286 Q114 347 108 376 L82 280Z',
    '#b35b68',
  )
  shape('M157 280 Q198 291 218 282 L220 301 Q204 313 157 297Z', '#631833')
  shape('M127 104 L132 101 L183 276 L175 274Z', '#27182b')
  shape('M3 152 Q21 77 127 49 L128 34 L136 49 Q242 35 307 79 Q169 70 3 152Z', '#d13532')
  shape('M4 152 Q145 70 307 79 Q212 124 4 152Z', '#7f1829')
  uniforms.visitor = { value: new T.CanvasTexture(image) }
  uniforms.opacity = { value: 1 }
  const visitor = new T.Mesh(
    new T.PlaneGeometry(1.53, 2.42),
    material(
      `
 varying vec2 st;
 void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,
      `
 uniform sampler2D visitor;
 uniform float opacity;
 varying vec2 st;
 void main(){
  vec4 c=texture2D(visitor,st);
  gl_FragColor=vec4(c.rgb+vec3(.04,.06,.14),c.a*opacity);
 }`,
      { transparent: true, depthWrite: false, side: T.DoubleSide },
    ),
  )
  scene.add(visitor)
  // A shadow crosses the upstairs silk as the visitor on the bridge disappears.
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1.49, 2.32),
    material(
      `
 varying vec2 st;
 void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,
      `
 uniform sampler2D visitor;
 varying vec2 st;
 void main(){
  float a=texture2D(visitor,st).a;
  gl_FragColor=vec4(.115,.046,.14,a*.73);
 }`,
      { transparent: true, depthWrite: false },
    ),
  )
  scene.add(shadow)
  return { visitor, shadow }
}

const action = document.querySelector('#action')
const verse = document.querySelector('#verse')
const coarse = matchMedia('(pointer:coarse)')
const stops = {
  flowers: [
    -17.5,
    -16.3,
    3.1,
    'Bury the fallen flowers',
    '儂今葬花人笑癡\nThey laugh at me for burying flowers.',
  ],
  bamboo: [19, -10.9, 3.2, 'Listen to the bamboo', 'A flute answers from across the pond.'],
  tea: [15.3, 8, 3.3, 'Touch the second cup', 'The tea is still warm.'],
}
const seen = new Set()
let target,
  lanternCueAt = Infinity,
  finished = -100,
  verseUntil = 0,
  time = 0,
  echoed = false
let speech = ''
let traceFound = false
const available = (key) => !seen.has(key) || (key === 'tea' && sharedTea() && !traceFound)
function say(text, duration = 5) {
  speech = text
  verseUntil = time + duration
}
export function interact(key) {
  if (key === undefined) {
    if (playing || target === 'chimes') return toggleChimes(time)
    if (discover(time)) return
    key = target
  }
  if (!key || !available(key)) return
  if (key === 'bridge') {
    seen.add(key)
    say('A skirt brushes the stone behind you.', 3.8)
    cue('bridge')
    return
  }
  if (key === 'home') {
    if (time - finished > 28 && Object.keys(stops).every((k) => seen.has(k))) release()
    return
  }
  if (!stops[key]) return
  const revisiting = seen.has(key)
  seen.add(key)
  if (key === 'tea' && sharedTea()) traceFound = true
  say(
    key === 'tea' && sharedTea()
      ? 'Two tiny wet footprints lead away from the cup.'
      : stops[key][4],
  )
  cue(key)
  if (!revisiting && Object.keys(stops).every((k) => seen.has(k))) release()
}
function release() {
  // Give the player time to hear the last stop before the lanterns.
  lanternCueAt = time + 2.3
  finished = time
  echoed = false
}
export function endWalk() {
  dismissDiscovery()
  leaveChimes()
  target = null
  speech = ''
  verseUntil = 0
  lanternCueAt = Infinity
  finished = -100
}

export function dream() {
  const find = secrets()
  let guest
  const prints = new T.Group()
  const wet = new T.MeshBasicMaterial({ color: new T.Color(0.29, 0.42, 0.49) })
  for (const [x, z] of [
    [15.082, 8.564],
    [14.941, 8.683],
  ]) {
    for (const [offset, w, d] of [
      [0.031, 0.025, 0.034],
      [-0.024, 0.039, 0.041],
    ]) {
      const drop = new T.Mesh(new T.SphereGeometry(1, 12, 6), wet)
      drop.position.set(x + offset, 1.422, z)
      drop.scale.set(w, 0.0024, d)
      prints.add(drop)
    }
  }
  scene.add(prints)
  plaque()
  drift()
  const lights = lanternFlight(),
    { visitor, shadow } = presence()
  return function update(t, following) {
    time = t
    prints.visible = sharedTea()
    const { x, z } = camera.position
    if (moonReturned()) {
      guest ??= gardenGuest(scene)
      guest(t, x, z)
    }
    const distance = (a, b) => Math.hypot(x - a, z - b)
    const u = 0.5 + 0.225 * Math.sin(t * 0.28)
    visitor.position.set(-6 + 15 * u, deck + rise(u, 2.3) + 1.16, -6)
    visitor.rotation.y = camera.rotation.y
    shadow.visible = seen.has('bridge') && Math.sin(0.28 * t) > 0.1
    shadow.position.set(-10 + 2.1 * Math.cos(0.28 * t), deck + 5.72, -2.855)
    const d = distance(visitor.position.x, -6)
    uniforms.opacity.value = T.MathUtils.smoothstep(d, 5, 11) * (0.78 + 0.19 * Math.cos(t * 0.76))
    visitor.visible = !seen.has('bridge') && uniforms.opacity.value > 0.01
    if (!following && distance(1.5, -6) < 1.95) interact('bridge')
    const flight = t - finished
    lights.visible = flight < 30
    uniforms.flight.value = flight
    uniforms.dream.value =
      T.MathUtils.smoothstep(flight, 1, 6) * (1 - T.MathUtils.smoothstep(flight, 17, 27))
    if (t >= lanternCueAt) {
      if (!playing && !occupied()) cue('lanterns')
      lanternCueAt = Infinity
    }
    if (flight > 6.5 && flight < 26 && !echoed) {
      say('他年葬儂知是誰\nWhen my time comes, who will bury me?', 7)
      echoed = true
    }
    const { prompt, line, voice } = find(t)
    frameChimes(t)
    const touch = coarse.matches
    if (playing) {
      action.hidden = false
      action.classList.remove('secret')
      action.textContent = touch ? 'Leave the chimes' : 'Leave the chimes　 E'
      const hint =
        (touch ? 'Tap the chimes.' : 'Tap the chimes or press 1–9.') +
        '\n' +
        (enabled ? 'Play three notes, then listen.' : 'Turn on sound to hear the flute.')
      if (verse.textContent !== hint) verse.textContent = hint
      verse.style.opacity = 1
      return
    }
    showVerse(line || speech, voice)
    verse.style.opacity = line || t < verseUntil ? 1 : 0
    target = Object.keys(stops).find((k) => available(k) && distance(...stops[k]) < stops[k][2])
    const canPlay = !line && !prompt && seen.has('bamboo') && distance(19, -10.9) < 3.2
    if (canPlay) target = 'chimes'
    action.hidden = !!line || (!canPlay && !prompt && (following || !target))
    action.classList.toggle('secret', !!prompt)
    if (!action.hidden)
      action.textContent =
        (canPlay ? 'Play the chimes' : prompt || stops[target][3]) + (touch ? '' : '　 E')
  }
}
