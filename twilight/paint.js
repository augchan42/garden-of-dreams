import * as T from 'three'

let seed = 82451
export const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
export const between = (a, b) => a + (b - a) * random()
export const pick = (a) => a[Math.floor(random() * a.length)]
export const { sin, cos, PI } = Math
export const plus = ([x, y, z], [a, b, c]) => [x + a, y + b, z + c]
export const scale = (v, k) => v.map((n) => n * k)
export const sub = (u, v) => u.map((n, i) => n - v[i])
const cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a]
const unit = (v) => scale(v, 1 / (Math.hypot(...v) || 1))
export const rgb = (h) =>
  typeof h === 'number' ? [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255] : h
export const tint = (h, t) => scale(rgb(h), t)
const lights = []
export function light(x, y, z, power = 1) {
  lights.push([x, y, z, power])
  glow(x, y, z, 4.1 * Math.sqrt(power), [1, 0.345, 0.08], 0.56)
  glow(x, y, z, 1.42 * Math.sqrt(power), [1, 0.52, 0.17], 0.68)
}

let pos = [],
  inks = [],
  kinds = []
const batches = []
function flush() {
  if (!kinds.length) return
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('ink', new T.Float32BufferAttribute(inks, 3))
  geometry.setAttribute('kind', new T.Float32BufferAttribute(kinds, 1))

  batches.push(geometry)
  pos = []
  inks = []
  kinds = []
}
function vertex(p, c, k) {
  pos.push(...p)
  inks.push(...c)
  kinds.push(k)
}
export function face(a, b, c, d, color, k = 0) {
  if (kinds.length > 54000) flush()
  let ink = rgb(color)
  if (k === 0 || k === 2) {
    const [x, y, z] = unit(cross(sub(b, a), sub(c, a)))
    ink = scale(ink, 0.62 + 0.33 * Math.abs(y) + 0.18 * Math.abs(0.4 * x + 0.65 * y - 0.66 * z))
  }
  vertex(a, ink, k)
  vertex(b, ink, k)
  vertex(c, ink, k)
  if (d) {
    vertex(a, ink, k)
    vertex(c, ink, k)
    vertex(d, ink, k)
  }
}
export function box(x, y, z, w, h, d, color, k = 0, angle = 0) {
  const a = (cos(angle) * w) / 2,
    b = (sin(angle) * w) / 2,
    c = (-sin(angle) * d) / 2,
    e = (cos(angle) * d) / 2
  const floor = [
    [x - a - c, y - h / 2, z - b - e],
    [x + a - c, y - h / 2, z + b - e],
    [x + a + c, y - h / 2, z + b + e],
    [x - a + c, y - h / 2, z - b + e],
  ]
  const top = floor.map(([i, j, l]) => [i, j + h, l])
  for (let i = 0; i < 4; i++) {
    let j = (i + 1) % 4
    face(floor[i], floor[j], top[j], top[i], color, k)
  }
  face(...top, color, k)
  face(...floor, color, k)
}
export function rod(a, b, r, color, sides = 6, end = r, k = 0) {
  const dir = unit(sub(b, a))
  const u = unit(cross(dir, Math.abs(dir[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])),
    v = cross(dir, u)
  let prevA, prevB
  for (let i = 0; i <= sides; i++) {
    const t = (i * 2 * PI) / sides
    const off = plus(scale(u, cos(t)), scale(v, sin(t)))
    const p = plus(a, scale(off, r)),
      q = plus(b, scale(off, end))
    if (i) face(prevA, p, q, prevB, color, k)
    prevA = p
    prevB = q
  }
}
export function orb(x, y, z, w, h, d, color, k = 0, sides = 9, rows = 6, rough = 0) {
  let last
  for (let i = 0; i <= rows; i++) {
    const t = (i * PI) / rows
    const ring = []
    for (let j = 0; j < sides; j++) {
      const f = (2 * PI * j) / sides,
        r = sin(t) * between(1 - rough, 1 + rough)
      ring.push([x + w * cos(f) * r, y + h * cos(t), z + d * sin(f) * r])
    }
    if (i)
      for (let j = 0; j < sides; j++) {
        const l = (j + 1) % sides
        face(last[j], last[l], ring[l], ring[j], color, k)
      }
    last = ring
  }
}

const haloPos = [],
  haloColor = [],
  haloSize = []
export function glow(x, y, z, r, c, opacity) {
  haloPos.push(x, y, z)
  haloColor.push(...tint(c, opacity))
  haloSize.push(r)
}
export function finish({ scene, solid, material }) {
  flush()
  // Bake the light cast by each lantern into nearby surfaces.
  for (const geometry of batches) {
    scene.add(new T.Mesh(geometry, solid))
    geometry.computeBoundingBox()
    const bounds = geometry.boundingBox.clone().expandByScalar(4)
    const nearby = lights.filter(([x, y, z]) => bounds.containsPoint(new T.Vector3(x, y, z)))
    const { position, ink, kind } = geometry.attributes
    for (let i = 0; i < position.count; i++) {
      if (kind.getX(i) % 2 === 1) continue
      const x = position.getX(i),
        y = position.getY(i),
        z = position.getZ(i)
      let amount = 0
      for (const [a, b, c, power] of nearby) {
        if (Math.abs(a - x) > 4 || Math.abs(c - z) > 4) continue
        const d = (a - x) ** 2 + (b - y) ** 2 + (c - z) ** 2
        amount += Math.max(0, 1 / (0.6 + d) - 0.06) * power
      }
      const s = Math.min(1.15, amount) * (0.14 + 0.73 * ink.getX(i))
      ink.setXYZ(i, ink.getX(i) + s, ink.getY(i) + s * 0.44, ink.getZ(i) + s * 0.117)
    }
  }
  const halos = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1))
  halos.instanceCount = haloSize.length
  halos.setAttribute('centerPos', new T.InstancedBufferAttribute(new Float32Array(haloPos), 3))
  halos.setAttribute('hue', new T.InstancedBufferAttribute(new Float32Array(haloColor), 3))
  halos.setAttribute('size', new T.InstancedBufferAttribute(new Float32Array(haloSize), 1))
  const sprite = new T.Mesh(
    halos,
    material(
      `
 attribute vec3 centerPos,hue;
 attribute float size;
 varying vec3 color;
 varying vec2 v;
 void main(){
  vec4 p=viewMatrix*vec4(centerPos,1.);
  color=hue*(.96+.04*sin(time*4.+centerPos.x))*exp(.018*p.z)*(1.-dream*.86);
  p.xy+=position.xy*size;
  p.z+=min(.43,size*.16);
  v=uv-.5;
  gl_Position=projectionMatrix*p;
 }
 `,
      `
 varying vec3 color;
 varying vec2 v;
 void main(){
  float a=pow(max(0.,1.-length(v)*2.),3.);
  gl_FragColor=vec4(color*a,1.);
 }`,
      { transparent: true, depthWrite: false, blending: T.AdditiveBlending },
    ),
  )
  sprite.frustumCulled = false
  sprite.renderOrder = 4
  scene.add(sprite)
}
