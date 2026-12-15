import * as T from 'three'
import { group, tau } from '../carving.js'
import { material } from '../render.js'
import { Jade, waterLight } from './depths.js'
import { king } from './king.js'

const { sin, cos, PI } = Math
const { smoothstep, lerp, clamp } = T.MathUtils
const V = T.Vector3
const rows = 96,
  ribs = 20,
  length = 32
export const journey = 22

// A single swim path in metres keeps the scales the same distance apart as
// the head accelerates. Sample it once, including the length behind the tail.
function current(points) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new V(...p)))
  curve.arcLengthDivisions = 1024
  const scale = curve.getLength()
  const samples = curve.getSpacedPoints(1024)
  function at(d, out) {
    const t = clamp(d / scale, 0, 1) * 1024
    const i = Math.min(1023, Math.floor(t))
    return out.lerpVectors(samples[i], samples[i + 1], t - i)
  }
  return { at, scale }
}
const arrival = current([
  [49, 34, -1],
  [45, 31, 1],
  [39, 28, -3],
  [31, 23, -6],
  [25, 20, -3],
  [19, 17, -0.8],
  [13, 15, 1],
  [8, 12, 1.8],
  [4, 10.74, 1.07],
  [0.64, 11.05, -1.74],
  [-4.76, 11.34, -4.289],
  [-7.3, 9.032, -3.562],
  [-6.72, 6.39, -2.153],
  [-4.873, 5.184, -2.359],
  [-2.027, 5.31, -3.72],
  [-0.571, 5.318, -3.899],
  [0, 5.056, -2.611],
])
const crossing = current([
  [0, 5.056, -2.611],
  [0.959, 5.284, -0.566],
  [3.682, 6.676, -0.127],
  [5.871, 9.182, -2.08],
  [4.417, 12.233, -2.84],
  [0.034, 14.121, -2.367],
  [-5.727, 13.316, -1.44],
  [-7.823, 11.713, 2.436],
  [-6.24, 10.61, 6.779],
  [-2.421, 11.396, 9.25],
  [1.75, 12.22, 9.02],
  [6.128, 11.521, 8.791],
  [7.282, 8.927, 6.83],
  [4.952, 6.458, 4.11],
  [1.71, 6.725, 3.415],
  [0.344, 7.449, 5.143],
])
function position(play, ride) {
  return ride >= 0
    ? smoothstep(ride, 0, journey) * crossing.scale
    : -38 * (1 - smoothstep(play, 8.2, 22.65))
}
// Aim along the swim path without copying the head's small side-to-side movement.
export function swimPoint(play, ride = -1) {
  const d = position(play, ride)
  return d <= 0 ? arrival.at(arrival.scale + d, new V()) : crossing.at(d, new V())
}
function spine(d, t, amount, out) {
  if (d <= 0) arrival.at(arrival.scale + d, out)
  else crossing.at(d, out)
  const wave = sin(t * 1.521 - d * 0.685)
  out.x += 0.374 * amount * wave
  out.y += 0.197 * amount * cos(t * 1.763 - d * 0.617)
  out.z += 0.528 * amount * sin(t * 1.306 - d * 0.48)
  return out
}
function skin(root) {
  const g = new T.BufferGeometry()
  const positions = new T.BufferAttribute(
    new Float32Array((rows + 1) * (ribs + 1) * 3),
    3,
  ).setUsage(T.DynamicDrawUsage)
  const normals = new T.BufferAttribute(new Float32Array(positions.array.length), 3).setUsage(
    T.DynamicDrawUsage,
  )
  const uv = [],
    indices = []
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= ribs; i++) {
      uv.push(i / ribs, j / rows)
      if (i === ribs || j === rows) continue
      const a = j * (ribs + 1) + i,
        b = a + ribs + 1
      indices.push(a, b, a + 1, a + 1, b, b + 1)
    }
  g.setIndex(indices)
  g.setAttribute('position', positions)
  g.setAttribute('normal', normals)
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  const scales = material(
    `
   varying vec3 world,N;
   varying vec2 st;
   void main(){
     world=position;
     N=normal;
     st=uv;
     gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
   }`,
    waterLight +
      `
   varying vec3 world,N;
   varying vec2 st;
   void main(){
     vec3 normal=normalize(N);
     float l=dot(normal,normalize(vec3(-.4,.76,.36)));
     float rim=pow(1.-abs(dot(normal,normalize(cameraPosition-world))),2.7);
     float u=st.x*16.;
     float v=st.y*71.;
     vec2 a=vec2(fract(u)-.5,fract(v)-.55);
     vec2 b=vec2(fract(u+.5)-.5,fract(v+.5)-.55);
     float scale=min(abs(length(a)-.478)+step(a.y,0.),abs(length(b)-.478)+step(b.y,0.));
     float glint=1.-smoothstep(.022,.078+fwidth(v)*.19,scale);
     float belly=abs(st.x-.5);
     vec3 c=mix(vec3(.041,.407,.457),vec3(.105,.807,.621),.52+.39*sin(6.283*v));
     c+=vec3(.41,.34,.12)*glint;
     if(belly<.198){
       c=mix(vec3(.92,.49,.092),vec3(1.,.83,.396),smoothstep(.013,.17,fract(v+.6*belly)));
     }else if(belly<.225) c=vec3(.98,.65,.12);
     c=c*(.856+.269*l+.133*caustic(world))+vec3(.13,.29,.27)*rim;
     gl_FragColor=vec4(seaFog(c,world,0.),1.);
   }`,
    { side: T.DoubleSide },
  )
  const tube = new T.Mesh(g, scales)
  tube.frustumCulled = false
  root.add(tube)
  const fin = new Jade()
  fin.pot(
    [0, 0, 0],
    [
      [-0.15, 0.137, 0.247],
      [0.214, 0.129, 0.231, 0, -0.082],
      [0.395, 0.065, 0.159, 0, -0.292],
      [0.564, 0.01, 0.01, 0, -0.467],
    ],
    0xff671a,
    9,
  )
  const sample = fin.mesh(root)
  const thorns = new T.InstancedMesh(sample.geometry, sample.material, rows / 2)
  root.remove(sample)
  root.add(thorns)
  thorns.frustumCulled = false
  return { positions, normals, thorns }
}
function foot(root, s) {
  const p = new Jade()
  p.stroke(
    [
      [0.321 * s, 0, 0, 0.33],
      [0.816 * s, -0.281, -0.216, 0.243],
      [1.183 * s, -0.449, -0.512, 0.226],
      [1.386 * s, -0.74, -0.21, 0.19],
      [1.436 * s, -0.825, 0.14, 0.146],
    ],
    0.154,
    0x16ac93,
    12,
  )
  p.oval([1.425 * s, -0.821, 0.193], [0.248, 0.172, 0.221], 0xffb740)
  for (let i = -1; i <= 1; i++) {
    const x = (1.424 + 0.136 * i) * s
    p.stroke(
      [
        [x, -0.79, 0.182, 0.089],
        [x + 0.077 * s * i, -0.845, 0.368, 0.072],
        [x + 0.092 * s * i, -0.951, 0.418, 0.031],
        [x + 0.107 * s * i, -1.046, 0.441, 0.005],
      ],
      0.055,
      0xffeca9,
    )
  }
  p.oval([1.345 * s, -0.692, -0.251], [0.296, 0.211, 0.272], 0xff9933, -0.423 * s)
  p.stroke(
    [
      [1.27 * s, -0.521, -0.347, 0.137],
      [1.59 * s, -0.48, -0.641, 0.105],
      [1.764 * s, -0.651, -0.928, 0.055],
      [1.935 * s, -0.45, -1.032, 0.007],
    ],
    0.104,
    0xf44026,
  )
  return p.mesh(root)
}
function plume(root) {
  const p = new Jade()
  for (let i = -3; i <= 3; i++) {
    p.stroke(
      [
        [0, 0.021, 0.164, 0.144],
        [i * 0.075, 0.16, -0.18, 0.219],
        [i * 0.234, 0.319, -0.721, 0.194],
        [i * 0.356, 0.31, -1.325, 0.136],
        [i * 0.432, 0.102, -1.827 + Math.abs(i) * 0.239, 0.024],
      ],
      0.154,
      i % 2 ? 0xff6823 : 0xffb52b,
    )
  }
  return p.mesh(root)
}
export function dragon(scene) {
  const root = group(scene)
  const face = king(root)
  const tail = plume(root)
  const { positions, normals, thorns } = skin(root)
  const limbs = new Map([13, 47].map((j) => [j, [-1, 1].map((s) => foot(root, s))]))
  const points = Array.from({ length: rows + 1 }, () => new V())
  const up = new V(),
    right = new V(),
    normal = new V(),
    tangent = new V(),
    basis = new T.Matrix4()
  const target = new T.Quaternion()
  const model = new T.Object3D()
  return (t, play = -1, ride = -1) => {
    root.visible = play >= 8.2 || ride >= 0
    if (!root.visible) return
    const dist = position(play, ride)
    for (let j = 0; j <= rows; j++) {
      const d = (j * length) / rows
      const sway = lerp(0.416, 1, smoothstep(j, 0, 12))
      spine(dist - d, t, sway, points[j])
    }
    for (let j = 0; j <= rows; j++) {
      const centre = points[j]
      tangent.subVectors(points[Math.max(0, j - 1)], points[Math.min(j + 1, rows)]).normalize()
      if (j === 0) up.set(0, 1, 0)
      else up.lerp(model.up, 0.132)
      right.crossVectors(up, tangent).normalize()
      up.crossVectors(tangent, right).normalize()
      basis.makeBasis(right, up, tangent)
      const radius = (0.813 - 0.139 * smoothstep(j, 0, 16)) * (1 - 0.819 * smoothstep(j, 41, rows))
      if (j === 0) {
        face.root.position.copy(centre)
        face.root.quaternion.setFromRotationMatrix(basis)
        const bow = smoothstep(play, 19.72, 22.261) * (1 - smoothstep(ride, 0, 1.91))
        target.setFromEuler(
          new T.Euler(
            0.253 + 0.117 * sin(t * 1.617) + 0.151 * sin(bow * PI),
            0.131 * sin(0.934 * t),
            0.055 * cos(1.54 * t),
            'YXZ',
          ),
        )
        face.root.quaternion.slerp(target, bow)
        if (ride < 0) {
          const glance = smoothstep(play, 13.43, 15.96) * (1 - smoothstep(play, 15.96, 17.91))
          target.setFromEuler(new T.Euler(0.223, -1.15, -0.087, 'YXZ'))
          face.root.quaternion.slerp(target, glance * 0.8)
        }
        if (ride > 18) {
          target.setFromEuler(
            new T.Euler(
              -0.192 + 0.084 * cos(1.641 * t),
              -0.103 + 0.117 * sin(0.837 * t),
              0.061 * sin(t),
              'YXZ',
            ),
          )
          face.root.quaternion.slerp(target, smoothstep(ride, 18, 22))
        }
        face.root.scale.setScalar(1.261)
      }
      for (let i = 0; i <= ribs; i++) {
        const a = (i * tau) / ribs
        const index = j * (ribs + 1) + i
        normal.copy(up).multiplyScalar(cos(a)).addScaledVector(right, sin(a))
        normals.setXYZ(index, normal.x, normal.y, normal.z)
        normal.multiplyScalar(radius).add(centre)
        positions.setXYZ(index, normal.x, normal.y, normal.z)
      }
      if (j % 2 === 0 && j < rows) {
        model.position.copy(centre).addScaledVector(up, radius)
        model.quaternion.setFromRotationMatrix(basis)
        model.scale.setScalar(radius * 1.82)
        model.updateMatrix()
        thorns.setMatrixAt(j / 2, model.matrix)
      }
      if (limbs.has(j))
        for (const [i, paw] of limbs.get(j).entries()) {
          paw.position.copy(centre)
          paw.quaternion.setFromRotationMatrix(basis)
          paw.rotateX(0.486 * sin(t * 1.98 + i * PI + j))
          paw.scale.setScalar(radius * 1.233)
        }
      if (j === rows) {
        tail.position.copy(centre)
        tail.quaternion.setFromRotationMatrix(basis)
        tail.rotateZ(0.383 * sin(t * 2.47))
      }
    }
    positions.needsUpdate = normals.needsUpdate = thorns.instanceMatrix.needsUpdate = true
    face.animate(t, play > 22.6 && play < 26 && ride < 0)
  }
}
