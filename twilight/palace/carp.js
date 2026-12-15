import * as T from 'three'
import { tau, group, talkingMouth } from '../carving.js'
import { Jade, silk } from './depths.js'
import { material } from '../render.js'
import { tint } from '../paint.js'

const { sin, cos, PI } = Math
const { smoothstep, lerp } = T.MathUtils

function fan(p, point, c, n) {
  for (let i = 0; i < n; i++) {
    const row = Array.from({ length: 9 }, (_, j) => point(i / n, j / 8))
    const next = Array.from({ length: 9 }, (_, j) => point((i + 1) / n, j / 8))
    for (let j = 0; j < 8; j++) {
      const color = j === 7 ? 0xffeabc : tint(c, 0.76 + 0.066 * j)
      p.face(row[j], row[j + 1], next[j + 1], next[j], color)
    }
    if (!(i % 2)) p.stroke(row, 0.009, 0xffcf76, 4)
  }
}
function brocade(parent, variant) {
  const p = new Jade()
  const red = [0xff4214, 0xf17219, 0xd93320][variant],
    white = 0xffedc3
  const profile = [
    [-1.42, 0.098, 0.14, 0.014],
    [-1.24, 0.143, 0.174, 0.03],
    [-0.93, 0.209, 0.279, 0.075],
    [-0.53, 0.322, 0.417, 0.111],
    [-0.11, 0.439, 0.532, 0.116],
    [0.18, 0.482, 0.562, 0.086],
    [0.365, 0.473, 0.511, 0.04],
    [0.677, 0.39, 0.371, -0.025],
    [0.841, 0.255, 0.216, -0.07],
    [0.928, 0.114, 0.093, -0.108],
    [0.941, 0, 0, -0.106],
  ]
  const n = 32
  p.surface(
    profile.length,
    n,
    (j, a) => {
      const [z, w, h, y] = profile[j]
      return [w * cos(a), y + h * sin(a), z]
    },
    (j, i) => {
      const a = (i * tau) / n
      const k =
        0.197 * cos(j * 4 + 2 * a) +
        0.625 * sin(3.52 * j + 2.2 * a + variant) +
        0.58 * cos(0.84 * j - 3.38 * a)
      if (sin(a) < -0.55) return white
      if (j === 7 || j === 8) return sin(a) > 0.475 ? red : white
      if (k < -0.36 && j > 1 && j < 6 && variant !== 1) return 0x301f34
      return k > 0.152 || variant === 1 ? red : white
    },
    0,
  )
  // Scalloped scale edges on both flanks.
  for (const s of [-1, 1]) {
    for (let j = 2; j <= 6; j++) {
      const [z, w, h, y] = profile[j]
      for (let k = -2; k < 4; k++) {
        const line = Array.from({ length: 5 }, (_, i) => {
          const a = (k + (i - 2) * 0.25 + 0.46 * (j % 2)) * 0.284
          return [s * (w + 0.008) * cos(a), y + h * sin(a), z - 0.051 * sin((i * PI) / 4)]
        })
        p.stroke(line, 0.006, 0xfdaa52, 4)
      }
    }
    p.oval([s * 0.317, 0.045, 0.77], [0.107, 0.121, 0.119], 0xffac38)
    p.oval([s * 0.341, 0.057, 0.799], [0.093, 0.098, 0.104], 0x241029, 0, 2)
    p.oval([s * 0.362, 0.093, 0.874], [0.032, 0.033, 0.031], 0xffffe5, 0, 1, 9)
    p.oval([s * 0.278, -0.083, 0.848], [0.056, 0.029, 0.019], 0xff8964, 0, 2)
    p.stroke(
      [
        [s * 0.106, -0.118, 0.929, 0.027],
        [s * 0.229, -0.19, 0.976],
        [s * 0.38, -0.263, 0.911, 0.013],
        [s * 0.462, -0.366, 0.801, 0.002],
      ],
      0.018,
      0xff9e52,
    )
    // Forked caudal fin with ridges running down each lobe.
    fan(
      p,
      (u, v) => [
        0.066 * sin(6 * v + 3 * u),
        0.031 + s * (0.115 * u + v * (0.73 * u + 0.174 * sin(u * PI))),
        -1.27 - v * (0.62 + 0.619 * u + 0.142 * sin(PI * u)),
      ],
      red,
      12,
    )
    for (const j of [0, 1]) {
      const size = j ? 0.53 : 1
      fan(
        p,
        (u, v) => [
          s * (size * 0.376 + size * v * (0.339 + 0.426 * sin(PI * u))),
          -0.089 - j * 0.085 - size * v * (0.159 + 0.225 * u),
          0.358 - 0.934 * j - size * v * (0.074 + 1.083 * u),
        ],
        j ? 0xffae43 : 0xff782e,
        10,
      )
    }
  }
  fan(
    p,
    (u, v) => [
      0.06 * sin(u * 6 + v),
      0.617 - 0.382 * u + 0.261 * v * sin(0.97 * u * PI),
      0.224 - 1.18 * u - 0.214 * v,
    ],
    red,
    12,
  )
  p.arc([0, -0.116, 0.951], 0.11, 0.024, 0xff8b45, 0, 16, 0.618)
  p.oval([0, -0.121, 0.951], [0.102, 0.056, 0.011], 0x7f3029)
  return p.mesh(parent, silk)
}
function minnows(scene, rand) {
  // Each small shoal follows a different ellipse. Build all fish from a
  // single faceted body, with a separate tail phase per instance.
  const g = new T.InstancedBufferGeometry()
  const head = [0, 0, 0.42],
    tail = [0, 0, -0.32]
  const ring = [
    [0, 0.147, 0.096],
    [0.114, 0, 0.063],
    [0, -0.124, 0.097],
    [-0.114, 0, 0.08],
  ]
  const data = []
  for (let j = 0; j < 4; j++)
    data.push(...head, ...ring[j], ...ring[(j + 1) % 4], ...tail, ...ring[(j + 1) % 4], ...ring[j])
  data.push(
    ...tail,
    0,
    0.172,
    -0.56,
    0,
    0.021,
    -0.431,
    ...tail,
    0,
    0.021,
    -0.431,
    0,
    -0.144,
    -0.527,
  )
  data.push(...ring[0], 0, 0.201, -0.12, 0, 0.063, -0.17)
  for (const side of [-1, 1])
    data.push(0.047 * side, 0, 0.177, 0.154 * side, -0.101, -0.1, 0.06 * side, -0.02, -0.082)
  g.setAttribute('position', new T.Float32BufferAttribute(data, 3))
  const seeds = []
  for (let j = 0; j < 9; j++) {
    for (let i = 0; i < 24; i++) seeds.push(j, rand() - 0.5, rand() - 0.5, rand())
  }
  g.instanceCount = seeds.length / 4
  g.setAttribute('seed', new T.InstancedBufferAttribute(new Float32Array(seeds), 4))
  const fish = new T.Mesh(
    g,
    material(
      `
   attribute vec4 seed;
   varying vec3 c;
   void main(){
     float s=seed.x;
     float a=6.12*s+seed.y*.73+time*(.093+.022*mod(s,3.));
     float r=8.+mod(s,4.)*4.6+seed.z*3.;
     float y=4.8+mod(s,4.)*2.8+seed.w*1.28+sin(a*2.+s)*1.36;
     vec3 o=vec3(sin(a)*r,y,cos(a)*r);
     vec3 p=position*(.305+.324*seed.w);
     p.x+=.106*sin(time*8.21+seed.w*93.)*step(position.z,-.3);
     p*=smoothstep(1.45,8.4,distance(cameraPosition,o));
     o.xz+=mat2(-sin(a),-cos(a),cos(a),-sin(a))*p.xz;
     o.y+=p.y;
     c=mix(vec3(1.,.62,.14),vec3(.64,.99,.91),mod(s,2.));
     c*=.795+.78*position.y+.143*cos(a*15.+seed.w*31.);
     c+=vec3(.09,.07,.059)*step(.06,abs(position.x));
     c=mix(c,vec3(.039,.394,.521),smoothstep(4.,29.,distance(cameraPosition,o)));
     gl_Position=projectionMatrix*viewMatrix*vec4(o,1.);
   }`,
      `varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}`,
      { side: T.DoubleSide },
    ),
  )
  fish.frustumCulled = false
  scene.add(fish)
}
export function carp(scene, rand) {
  minnows(scene, rand)
  const guest = brocade(scene, 0)
  const pair = [brocade(scene, 1), brocade(scene, 2)]
  const giants = [...pair, guest.clone(), pair[0].clone(), pair[1].clone(), guest.clone()]
  giants.slice(2).forEach((g) => scene.add(g))
  const mouth = talkingMouth(guest, new Jade(), -0.113, 0.967, 1.79)
  const food = group(scene)
  const cake = new Jade()
  cake.oval([0, 0, 0], [0.137, 0.081, 0.132], 0xffd887, 0, 1)
  for (let j = 0; j < 6; j++)
    cake.oval(
      [0.109 * sin((tau * j) / 6), 0, 0.109 * cos((tau * j) / 6)],
      [0.055, 0.059, 0.055],
      0xfaaa3a,
      0,
      0,
      8,
    )
  cake.mesh(food)
  return (t, age = -1, summoned = -1, voice = 0) => {
    mouth(voice)
    const retreat = smoothstep(summoned, 2, 11)
    for (const [i, model] of giants.entries()) {
      const a = t * (0.16 - i * 0.009) - 1.33 + i * 2.4
      const r = (i < 2 ? 5.88 : 10.61 + i) + retreat * 11
      model.position.set(
        (r + retreat * 6) * sin(a),
        5.8 + i * 1.754 + 0.81 * cos(2.1 * a + i) + retreat * 13.72,
        4 + r * cos(a),
      )
      model.rotation.set(-0.17 * sin(2.1 * a + i), PI / 2 + a, 0.114 * sin(t * 1.91 + i), 'YXZ')
      model.scale.setScalar(i < 2 ? 1.32 : 1.62)
    }
    const eat = age >= 0 ? smoothstep(age, 0, 2.2) * (1 - smoothstep(age, 3.7, 7.46)) : 0
    const down = smoothstep(age, 2.24, 3.07)
    const up = smoothstep(age, 3.11, 4.09)
    guest.position.set(
      lerp(4.82 + 0.375 * sin(t), 3.71, eat),
      lerp(2.35 + 0.249 * sin(2.4 * t), 1.767 + 0.131 * down, eat),
      lerp(3.11 + 0.394 * cos(0.86 * t), 3.18, eat),
    )
    guest.rotation.set(
      lerp(0.11 * cos(t), -0.066 + 0.417 * down - 0.51 * up, eat),
      lerp(-1.002 - 0.331 * sin(t * 0.79), -1.28, eat),
      0.112 * cos(t * 0.87) * (1 - eat),
      'YXZ',
    )
    guest.scale.setScalar(1.195)
    guest.rotation.x -= voice * 0.053
    food.visible = age >= 0 && age < 2.29
    if (food.visible) {
      food.position.set(
        lerp(1, 2.645, smoothstep(age, 0, 2.29)),
        1.207 + 0.217 * age + 0.289 * sin(1.37 * age),
        lerp(4.036, 3.501, smoothstep(age, 0, 2.29)),
      )
      food.rotation.z = age * 3.12
      food.scale.setScalar(1 - smoothstep(age, 2.05, 2.29))
    }
  }
}
