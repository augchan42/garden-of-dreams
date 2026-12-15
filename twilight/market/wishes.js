import * as T from 'three'
import { material } from '../render.js'
import { Paint, group, halos } from './art.js'

const { sin, cos } = Math
const pearl = 0xffedbf
function swallow(root) {
  const p = new Paint()
  p.oval([0, 0, 0], [0.106, 0.105, 0.284], 0x2f375d)
  p.oval([0, -0.051, 0.053], [0.098, 0.075, 0.223], pearl)
  p.oval([0, 0.041, 0.232], [0.119, 0.113, 0.164], 0x29354d)
  p.oval([0, 0.005, 0.322], [0.089, 0.07, 0.077], 0xd65034)
  p.stroke(
    [
      [0, 0.044, 0.349, 0.039],
      [0, 0.036, 0.46, 0.002],
    ],
    0,
    0xf7ac51,
  )
  const wings = []
  for (const s of [-1, 1]) {
    p.oval([s * 0.092, 0.071, 0.312], [0.024, 0.025, 0.021], pearl, 0, 1, 8)
    p.face(
      [0, 0, -0.126],
      [s * 0.143, 0, -0.26],
      [s * 0.223, 0.079, -0.661],
      [0, 0.014, -0.327],
      0x2a3554,
    )
    const wing = group(root, s * 0.045, 0.015, 0.074)
    const q = new Paint()
    q.face(
      [0, 0, 0.065],
      [s * 0.37, 0.069, 0.045],
      [s * 0.381, 0.035, -0.237],
      [0, -0.028, -0.205],
      0x526691,
    )
    q.face(
      [s * 0.37, 0.069, 0.045],
      [s * 0.768, 0.153, -0.389],
      [s * 0.381, 0.035, -0.237],
      null,
      0x2e476d,
    )
    q.stroke(
      [
        [0, 0, 0.066],
        [s * 0.37, 0.069, 0.05],
        [s * 0.768, 0.153, -0.389, 0.002],
      ],
      0.011,
      pearl,
      5,
      1,
    )
    q.mesh(wing)
    wings.push(wing)
  }
  p.mesh(root)
  return (t) => {
    wings[0].rotation.z = 0.77 * sin(9.32 * t) * (0.57 + 0.43 * cos(t * 2.216))
    wings[1].rotation.z = -wings[0].rotation.z
  }
}
function carp(root) {
  const p = new Paint(),
    fin = new Paint()
  const tail = group(root, 0, 0, -0.318)
  const coral = 0xff662a
  p.oval([0, 0, 0], [0.176, 0.22, 0.436], coral, 0, 1)
  p.oval([0, -0.07, 0.061], [0.169, 0.176, 0.341], pearl)
  p.oval([0, 0.109, 0.101], [0.16, 0.104, 0.213], pearl)
  p.oval([0, 0.092, 0.259], [0.139, 0.114, 0.145], coral, 0, 1)
  p.face([0, 0.17, 0.112], [0, 0.329, -0.209], [0, 0.139, -0.261], null, 0xff982b, 1)
  for (const s of [-1, 1]) {
    p.oval([s * 0.12, 0.039, 0.295], [0.036, 0.044, 0.044], 0x33223a)
    p.oval([s * 0.145, 0.047, 0.304], [0.011, 0.013, 0.012], pearl, 0, 1, 7)
    p.face(
      [s * 0.142, -0.056, 0.1],
      [s * 0.319, -0.115, -0.194],
      [s * 0.102, -0.084, -0.113],
      null,
      0xffb22d,
      1,
    )
    fin.face([0, 0, 0.067], [0, s * 0.274, -0.401], [0, 0, -0.268], null, 0xff6c2a, 1)
    fin.stroke(
      [
        [0, 0, 0.066],
        [0, s * 0.274, -0.401, 0.003],
      ],
      0.017,
      pearl,
      5,
      1,
    )
  }
  p.mesh(root)
  fin.mesh(tail)
  halos(root, [[0, 0, 0, 1.56, [0.276, 0.072, 0.021]]])
  return (t) => {
    tail.rotation.y = 0.64 * sin(6.461 * t)
  }
}

function shower(scene, rand) {
  const geo = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1))
  const seeds = []
  for (let i = 0; i < 1900; i++) seeds.push(rand() * 26 - 13, rand() * 18, rand() * 37 - 29)
  geo.instanceCount = seeds.length / 3
  geo.setAttribute('drop', new T.InstancedBufferAttribute(new Float32Array(seeds), 3))
  const mesh = new T.Mesh(
    geo,
    material(
      `
    attribute vec3 drop;
    varying float opacity;
    void main(){
      vec3 p=drop;
      p.y=mod(drop.y-time*9.,18.);
      p.x+=p.y*.164;
      vec4 pos=viewMatrix*vec4(p,1.);
      pos.xy+=vec2(position.x*.018+position.y*.051,position.y*.33);
      gl_Position=projectionMatrix*pos;
      opacity=.32*smoothstep(0.,6.,-pos.z);
    }`,
      `
    varying float opacity;
    void main(){gl_FragColor=vec4(.67,.85,1.,opacity);}
  `,
      { depthWrite: false, transparent: true, blending: T.AdditiveBlending },
    ),
  )
  mesh.frustumCulled = false
  scene.add(mesh)
  return mesh
}

// The dream and the sound chosen downstairs come back above the roofs.
export function wishes(scene, rand) {
  const rain = shower(scene, rand)
  const flock = [swallow, carp].map((build) =>
    Array.from({ length: 5 }, () => {
      const root = group(scene)
      return { root, animate: build(root) }
    }),
  )
  return (age, choices, atTea) => {
    rain.visible = atTea && choices.memory === 0
    for (const [j, group] of flock.entries()) {
      for (const [i, { root, animate }] of group.entries()) {
        root.visible = age >= 0 && choices.dream === j
        if (!root.visible) continue
        const t = age - 0.64 * i - 9.32
        const a = t * 0.397
        const x = 8.86 * sin(a),
          z = -8.16 + 3.89 * cos(a) + 0.74 * i
        root.position.set(x, 10.936 + 1.367 * sin(a * 2.6 + i * 0.67) + 0.226 * i, z)
        root.scale.setScalar((i === 0 ? 1.12 : 0.89) * (j === 1 ? 1.21 : 1))
        root.rotation.set(
          -0.24 * cos(a * 2.6 + i * 0.67),
          Math.atan2(8.86 * cos(a), -3.89 * sin(a)),
          0.29 * sin(a * 2),
          'YXZ',
        )
        animate(t)
      }
    }
  }
}
