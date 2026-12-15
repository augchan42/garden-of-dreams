import * as T from 'three'
import { material } from './render.js'
import { rgb } from './paint.js'

export const tau = Math.PI * 2
const { sin, cos } = Math
export function group(parent, x = 0, y = 0, z = 0, yaw = 0) {
  const node = new T.Group()
  node.position.set(x, y, z)
  node.rotation.y = yaw
  parent.add(node)
  return node
}

// Keep the smile drawn on the muzzle when silent. The tongue and inner lip
// move down from its centre with the same envelope as the speaker's mute.
export function talkingMouth(parent, paint, y, z, size = 1) {
  paint.oval([0, -0.024, 0], [0.053, 0.042, 0.009], 0x40162a, 0, 2, 14)
  paint.oval([0, -0.047, 0.006], [0.034, 0.015, 0.005], 0xef7972, 0, 2, 12)
  const lips = paint.mesh(parent)
  lips.position.set(0, y, z)
  lips.visible = false
  return (amount) => {
    lips.visible = amount > 0.04
    if (lips.visible) lips.scale.set(size * (0.83 + 0.17 * amount), size * amount, size)
  }
}

// One indexed mesh per moving part. Shared rings give the carved shapes
// smooth normals. A separate set of vertices at each box edge keeps it sharp.
export class Carving {
  positions = []
  colors = []
  lights = []
  indices = []
  point(p, c, k) {
    this.positions.push(...p)
    this.colors.push(...rgb(c))
    this.lights.push(k)
    return this.lights.length - 1
  }
  face(a, b, c, d, color, k = 0) {
    const i = this.point(a, color, k)
    this.point(b, color, k)
    this.point(c, color, k)
    this.indices.push(i, i + 1, i + 2)
    if (d) {
      this.point(d, color, k)
      this.indices.push(i, i + 2, i + 3)
    }
  }
  box([x, y, z], [w, h, d], color, k = 0) {
    const ring = (v) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([a, b]) => [x + (a * w) / 2, v, z + (b * d) / 2])
    const low = ring(y - h / 2),
      high = ring(y + h / 2)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      this.face(low[i], high[i], high[j], low[j], color, k)
    }
    this.face(...low, color, k)
    this.face(...high.reverse(), color, k)
  }
  surface(rows, n, vertex, color, k) {
    let i = this.lights.length
    for (let j = 0; j < rows; j++) {
      for (let a = 0; a < n; a++, i++) {
        const p = vertex(j, (tau * a) / n)
        this.point(p, typeof color === 'function' ? color(j, a) : color, k)
        if (!j) continue
        const b = a === n - 1 ? i + 1 - n : i + 1
        this.indices.push(i - n, i, b, b, b - n, i - n)
      }
    }
  }
  // A profile of [height, radius, depth, x offset, z offset] from foot to lip.
  pot([x, y, z], profile, color, n = 16, k = 0) {
    this.surface(
      profile.length,
      n,
      (j, t) => {
        const [h, w, d = w, a = 0, b = 0] = profile[j]
        return [x + a + w * cos(t), y + h, z + b + d * sin(t)]
      },
      color,
      k,
    )
  }
  oval([x, y, z], [w, h, d], color, angle = 0, k = 0, n = 14) {
    const rows = Math.ceil(n * 0.59)
    this.surface(
      rows + 1,
      n,
      (j, t) => {
        const a = (j / rows - 0.5) * Math.PI
        const u = w * cos(t) * cos(a),
          v = h * sin(a)
        return [
          x + u * cos(angle) - v * sin(angle),
          y + v * cos(angle) + u * sin(angle),
          z + d * sin(t) * cos(a),
        ]
      },
      color,
      k,
    )
  }
  // Transport a circular section along the polyline. A fourth component on a
  // control point overrides the radius, for ears, whiskers and tapered tails.
  stroke(points, r, color, n = 7, k = 0) {
    const p = points.map(([x, y, z]) => new T.Vector3(x, y, z))
    let u
    const axes = p.map((a, i) => {
      const dir = (p[i + 1] ?? a)
        .clone()
        .sub(p[i - 1] ?? a)
        .normalize()
      if (!u) u = Math.abs(dir.y) > 0.94 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0)
      const v = new T.Vector3().crossVectors(u, dir).normalize()
      u = new T.Vector3().crossVectors(dir, v).normalize()
      return [u, v]
    })
    this.surface(
      p.length,
      n,
      (j, t) => {
        const [u, v] = axes[j],
          radius = points[j][3] ?? r
        return p[j]
          .clone()
          .addScaledVector(u, radius * cos(t))
          .addScaledVector(v, radius * sin(t))
          .toArray()
      },
      color,
      k,
    )
  }
  mesh(parent, shader) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    geo.setAttribute('pigment', new T.Float32BufferAttribute(this.colors, 3))
    geo.setAttribute('light', new T.Float32BufferAttribute(this.lights, 1))
    geo.setIndex(this.indices)
    geo.computeVertexNormals()
    const model = new T.Mesh(geo, shader)
    parent.add(model)
    return model
  }
}

const radiance = material(
  `
attribute vec3 centre, tint;
attribute float width;
varying vec2 v;
varying vec3 haze;
void main(){
  vec4 p=modelViewMatrix*vec4(centre,1.);
  haze=tint*(.93+.07*sin(3.3*time+centre.z))*exp(.023*p.z)*smoothstep(.14,.83,-p.z);
  p.xy+=position.xy*width;
  p.z+=min(.44,width*.19);
  v=uv-.5;
  gl_Position=projectionMatrix*p;
}`,
  `
varying vec2 v;
varying vec3 haze;
void main(){
  float a=max(0.,1.-length(v)*2.);
  gl_FragColor=vec4(haze*a*a*a,1.);
}`,
  { depthWrite: false, transparent: true, blending: T.AdditiveBlending },
)
export function halos(parent, lights) {
  const geo = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1))
  geo.instanceCount = lights.length
  const attr = (name, items, n) =>
    geo.setAttribute(name, new T.InstancedBufferAttribute(new Float32Array(items), n))
  attr(
    'centre',
    lights.flatMap(([x, y, z]) => [x, y, z]),
    3,
  )
  attr(
    'width',
    lights.map((l) => l[3]),
    1,
  )
  attr(
    'tint',
    lights.flatMap((l) => rgb(l[4])),
    3,
  )
  const mesh = new T.Mesh(geo, radiance)
  mesh.renderOrder = 5
  mesh.frustumCulled = false
  parent.add(mesh)
  return mesh
}

const shade = material(
  `
varying vec2 st;
void main(){st=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  `
varying vec2 st;
void main(){gl_FragColor=vec4(.034,.014,.072,.75*(1.-smoothstep(.07,.5,length(st))));}
`,
  { depthWrite: false, transparent: true },
)
export function shadow(parent, x, y, z, w, d) {
  const mesh = new T.Mesh(new T.PlaneGeometry(w, d), shade)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}

export function sign(parent, text, x, y, z, w, h, yaw = 0, vertical = true, bright = false) {
  const canvas = document.createElement('canvas')
  canvas.width = vertical ? 192 : 192 * text.length
  canvas.height = vertical ? 192 * text.length : 192
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = bright ? '#ffcb78' : '#401528'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = bright ? '#943422' : '#fdac5b'
  for (const m of [5, 12]) {
    ctx.lineWidth = m === 5 ? 5 : 2
    ctx.strokeRect(m, m, canvas.width - 2 * m, canvas.height - 2 * m)
  }
  ctx.fillStyle = bright ? '#6c201e' : '#ffe0a0'
  ctx.font = '134px "Kaiti TC","STKaiti","KaiTi","Songti TC",serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const [i, c] of [...text].entries())
    ctx.fillText(c, 96 + (vertical ? 0 : i * 192), 101 + (vertical ? i * 192 : 0))
  const map = new T.CanvasTexture(canvas)
  map.anisotropy = 4
  const plaque = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, side: T.DoubleSide }),
  )
  plaque.position.set(x, y, z)
  plaque.rotation.y = yaw
  parent.add(plaque)
}
