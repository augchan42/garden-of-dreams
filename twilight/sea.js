import * as T from 'three'
import { camera, material, scene, uniforms } from './render.js'
import { kunPeng } from './peng.js'

const { smoothstep, clamp } = T.MathUtils
// Two seconds per interval. The camera starts above the eye and ends
// under the wing. Keep the lowest section of the arc inside the pond.
const path = (points) => new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
const route = path([
  [-2.31, -1.44, 4.09],
  [-1.12, -1.29, 3.83],
  [0.24, -1.17, 3.35],
  [1.65, -0.15, 2.67],
  [3.36, 4.89, 1.58],
  [5.56, 11.6, -1.28],
  [4.5, 16.55, -5.6],
  [0.62, 19.75, -12.8],
  [-0.29, 22.71, -23.82],
  [2.61, 25.34, -39.44],
  [7, 30.22, -61],
  [13, 37, -91],
])
const follow = path([
  [1.1, 8.58, 9.61],
  [1.68, 7.26, 9.43],
  [2.6, 5.48, 8.59],
  [4.7, 3.12, 8.28],
  [8.64, 4.16, 10.93],
  [8.54, 8, 12.63],
  [8.16, 11.41, 11.36],
  [4.1, 12.12, 9.79],
  [0.3, 13, 8.34],
  [-1.36, 13.45, 6.78],
  [-1.7, 14.56, 3.5],
  [-1.68, 15.4, 0.45],
])

function spray() {
  const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1))
  const seeds = []
  for (let i = 0; i < 960; i++)
    seeds.push((i * 0.38196601) % 1, (i * 0.175241) % 1, (i * 0.81685) % 1, i % 4)
  g.instanceCount = seeds.length / 4
  g.setAttribute('seed', new T.InstancedBufferAttribute(new Float32Array(seeds), 4))
  const drops = new T.Mesh(
    g,
    material(
      `
   attribute vec4 seed;
   uniform float sea;
   varying vec2 st;
   varying vec3 color;
   void main(){
     st=uv-.5;
     float t=sea-4.97-seed.x*1.93;
     float a=seed.y*6.283;
     float speed=seed.z*6.+2.;
     float r=.62+t*(1.32+seed.x*1.63);
     vec3 p=vec3(.9+seed.x*1.65+r*1.29*cos(a),.04+t*(speed-4.9*t),2.31+r*sin(a));
     vec4 v=viewMatrix*vec4(p,1.);
     float visible=step(0.,t)*smoothstep(0.,.23,p.y);
     v.xy+=visible*position.xy*vec2(.11,.18)*(.53+seed.w*.23);
     color=mix(vec3(.47,.72,.94),vec3(1.,.91,.54),seed.z);
     gl_Position=projectionMatrix*v;
   }`,
      `
   varying vec2 st;
   varying vec3 color;
   void main(){
     gl_FragColor=vec4(color*(1.-smoothstep(.02,.51,length(st))),1.);
   }`,
      { transparent: true, blending: T.AdditiveBlending, depthWrite: false },
    ),
  )
  drops.frustumCulled = false
  scene.add(drops)
  return drops
}

export function northernSea() {
  const { root, animate } = kunPeng()
  const foam = spray()
  const heading = new T.Vector3(),
    focus = new T.Vector3()
  return function frame(t) {
    uniforms.sea.value = t
    root.visible = t >= 0
    foam.visible = t > 4.95 && t < 8.77
    const portrait = clamp(1 - camera.aspect, 0, 0.56)
    const zoom =
      t < 0 ? 1 : 1 - portrait * (0.12 + 0.52 * smoothstep(t, 4.1, 8.4)) * (1 - smoothstep(t, 14, 20))
    if (camera.zoom !== zoom) {
      camera.zoom = zoom
      camera.updateProjectionMatrix()
    }
    if (t < 0) return
    const u = clamp(t / 22, 0, 1)
    const spread = smoothstep(t, 6.18, 8.97)
    const scale = 1 + 0.48 * spread + 0.87 * smoothstep(t, 9, 18)
    route.getPoint(u, root.position)
    route.getTangent(u, heading)
    const yaw = Math.atan2(-heading.z, heading.x)
    root.rotation.set(-0.34 * Math.sin(t * 0.76) * spread, yaw, 0.54 * heading.y, 'YZX')
    root.scale.setScalar(scale)
    animate(t, spread)
    follow.getPoint(u, camera.position)
    focus.copy(root.position)
    focus.y = Math.max(0.09, focus.y) + 0.19
    // Tall phones need a wider view of the pool and the wing tips.
    camera.position.y += portrait * 3.28 * (1 - spread)
    camera.position.z += portrait * (1.57 * (1 - spread) + 10 * smoothstep(t, 11.5, 16))
    camera.lookAt(focus)
  }
}
