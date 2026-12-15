import * as T from 'three'
import { camera, material, scene, uniforms } from './render.js'
import { hollows } from './island.js'
import { gusts } from './score.js'
import { cue, blow } from './audio.js'

// One instrument with three voices. Flecks of light follow the air
// through each opening, including when the player has muted the score.
export function wind() {
  const air = new T.Vector3()
  uniforms.air = { value: air }
  const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1))
  const holes = [],
    seeds = []
  for (const [i, p] of hollows.entries()) {
    for (let j = 0; j < 108; j++) {
      holes.push(...p)
      seeds.push(i, j / 108, (j * 0.618034) % 1, j % 5)
    }
  }
  g.instanceCount = seeds.length / 4
  g.setAttribute('hole', new T.InstancedBufferAttribute(new Float32Array(holes), 4))
  g.setAttribute('seed', new T.InstancedBufferAttribute(new Float32Array(seeds), 4))
  const sparks = new T.Mesh(
    g,
    material(
      `
    uniform vec3 air;
    attribute vec4 hole,seed;
    varying vec2 st;
    varying float strength;
    varying vec3 ink;
    void main(){
      st=uv-.5;
      float breath=air[int(seed.x)];
      float u=fract(time*(.48+seed.z*.2)+seed.y);
      float a=u*4.+seed.z*6.283+time*1.4;
      float d=.84-2.45*u;
      float radius=hole.w*(.31+.08*sin(seed.y*94.))*(.76+u*u*2.2);
      vec3 p=hole.xyz+vec3(d,radius*sin(a)*1.14+.41*u*u,radius*cos(a));
      vec4 v=viewMatrix*vec4(p,1.);
      float size=.04+.025*seed.w+.084*breath;
      strength=(.065+breath)*smoothstep(.0,.34,u)*(1.-smoothstep(.56,1.,u));
      ink=mix(vec3(.34,1.,.96),vec3(1.,.68,.14),seed.z);
      v.xy+=mat2(cos(a),-sin(a),sin(a),cos(a))*position.xy*vec2(.74,1.45)*size;
      gl_Position=projectionMatrix*v;
    }`,
      `
    varying vec2 st;
    varying float strength;
    varying vec3 ink;
    void main(){
      float d=length(st);
      gl_FragColor=vec4(ink*strength*(exp(-d*8.)+.65*(1.-smoothstep(.09,.18,d))),1.);
    }`,
      { transparent: true, depthWrite: false, blending: T.AdditiveBlending },
    ),
  )
  sparks.frustumCulled = false
  scene.add(sparks)
  const project = new T.Vector3()
  const order = []
  let start = -Infinity,
    manual = -1
  function play(index) {
    start = uniforms.time.value
    manual = index
    if (!order.includes(index)) order.push(index)
    blow(index)
  }
  return {
    play,
    order,
    begin(t) {
      order.length = 0
      start = t
      manual = -1
      cue('wind')
    },
    tap({ clientX, clientY }) {
      camera.updateMatrixWorld()
      let best = Infinity,
        pick = -1
      for (const [i, [x, y, z, r]] of hollows.entries()) {
        project.set(x, y, z).project(camera)
        const dx = clientX - (project.x + 1) * innerWidth * 0.5
        const dy = clientY - (1 - project.y) * innerHeight * 0.5
        const reach =
          ((r + 0.26) * innerHeight) /
          (2 * (x - camera.position.x) * Math.tan((camera.fov * Math.PI) / 360))
        const d = Math.hypot(dx, dy)
        if (d <= Math.max(34, reach) && d < best) {
          pick = i
          best = d
        }
      }
      if (pick >= 0) play(pick)
    },
    frame(t, near, listening) {
      sparks.visible = near
      if (!near) return
      air.set(0, 0, 0)
      if (!listening) return
      for (const i of order) air.setComponent(i, 0.31)
      const gust = (at, i, length) => {
        const age = t - start - at
        if (age < 0 || age > length + 0.54) return
        const power =
          T.MathUtils.smoothstep(age, 0, 0.146) *
          (1 - T.MathUtils.smoothstep(age, length * 0.7, length + 0.54))
        air.setComponent(i, Math.max(air.getComponent(i), power))
      }
      if (manual < 0) for (const note of gusts) gust(...note)
      else gust(0, manual, 1.32)
    },
  }
}
