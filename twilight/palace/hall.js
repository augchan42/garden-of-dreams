import * as T from 'three'
import { group, halos, tau, sign } from '../carving.js'
import { tint } from '../paint.js'
import { material } from '../render.js'
import { Jade, waterLight } from './depths.js'

const { sin, cos, PI } = Math
const gold = 0xfab351,
  brass = 0xc1783c,
  jade = 0x189c99,
  red = 0xc73936,
  deep = 0x132b4c,
  lapis = 0x09536a
const ivory = 0xffedb5,
  pearl = 0xa4ffff
const sides = [-1, 1]
function roof(p, y, r, high, detail) {
  const n = detail ? 9 : 3
  // Each roof has eight sweeping hips. The gold ridges continue up into
  // forked finials at the corners and meet in a single pearl at the top.
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4 - PI / 8,
      b = a + PI / 4
    const point = (u, v, dy = 0) => {
      const k = (0.107 + 0.893 * v) * r
      return [
        k * ((1 - u) * sin(a) + u * sin(b)),
        y + high * ((1 - v) ** 2 + 0.316 * v * (2 * u - 1) ** 8) + dy,
        k * ((1 - u) * cos(a) + u * cos(b)),
      ]
    }
    const path = (u, dy = 0) => Array.from({ length: 7 }, (_, j) => point(u, j / 6, dy))
    for (let j = 0; j < n; j++) {
      const u = j / n,
        v = (j + 1) / n
      for (let step = 0; step < 6; step++) {
        const t = step / 6,
          s = (step + 1) / 6
        p.face(
          point(u, t),
          point(v, t),
          point(v, s),
          point(u, s),
          tint(j % 2 ? 0x09888f : 0x126582, 0.73 + 0.32 * t),
        )
      }
      p.face(point(u, 1), point(v, 1), point(v, 1, -0.21), point(u, 1, -0.21), lapis)
      if (detail) p.stroke(path(u), r * 0.005, 0x4cbbbe, 5)
    }
    p.stroke(
      Array.from({ length: n + 1 }, (_, j) => point(j / n, 1)),
      r * 0.009,
      gold,
      6,
      1,
    )
    p.stroke(
      Array.from({ length: n + 1 }, (_, j) => point(j / n, 1, -0.216)),
      r * 0.007,
      brass,
      5,
    )
    const [x, h, z] = point(0, 1)
    p.stroke(
      [
        ...path(0, 0.024),
        [x * 1.045, h + 0.092 * high, z * 1.045, r * 0.013],
        [x * 1.094, h + 0.245 * high, z * 1.094, 0.008],
      ],
      r * 0.011,
      gold,
      6,
    )
    p.stroke(
      [
        [x * 0.92, h - 0.15, z * 0.92],
        [x * 0.92, h - 0.88, z * 0.92],
      ],
      0.029,
      gold,
      5,
    )
    p.oval([x * 0.92, h - 0.815, z * 0.92], [0.142, 0.27, 0.142], 0xff9649, 0, 1, 8)
    p.stroke(
      [
        [x * 0.92, h - 0.99, z * 0.92],
        [x * 0.92, h - 1.32, z * 0.92, 0.011],
      ],
      0.069,
      red,
      5,
    )
  }
  p.pot(
    [0, y, 0],
    [
      [-0.41, 0.662 * r],
      [-0.25, 0.788 * r],
      [-0.1, 0.878 * r],
      [0, 0.9 * r],
      [0.06, 0.72 * r],
      [0.22, 0],
    ],
    deep,
    24,
  )
  for (const [dy, k, c] of [
    [-0.44, 0.66, gold],
    [-0.18, 0.83, 0x168891],
    [0.01, 0.893, 0xab6741],
  ])
    p.rim([0, y + dy, 0], r * k, 0.056, c, 0, 32)
  p.pot(
    [0, y + high, 0],
    [
      [-0.12, 0.14 * r],
      [0.04, 0.114 * r],
      [0.216, 0.062 * r],
      [0.35, 0.044 * r],
      [0.41, 0.106 * r],
      [0.5, 0.063 * r],
      [0.73, 0],
    ],
    gold,
    16,
  )
  p.oval([0, y + high + 0.69, 0], [0.058 * r, 0.058 * r, 0.058 * r], pearl, 0, 1, 12)
}
function tower(parent, w, levels, fine) {
  const p = new Jade(),
    lights = []
  const pillars = fine ? 16 : 8
  p.pot(
    [0, 0, 0],
    [
      [-2.4, w * 0.9],
      [0.23, w * 0.868],
      [0.56, w * 0.778],
      [0.81, w * 0.798],
      [1, w * 0.677],
    ],
    0x246580,
    24,
  )
  p.rim([0, 0.56, 0], w * 0.787, 0.09, gold, 0, 24)
  let base = 0.86
  for (let layer = 0; layer < levels; layer++) {
    const r = w * (1 - 0.194 * layer),
      h = (layer ? 0.46 : 0.6) * w
    const y = h + base
    for (let i = 0; i < pillars; i++) {
      const point = (j, rad, dy) => [
        rad * r * sin((j * tau) / pillars),
        base + dy,
        rad * r * cos((j * tau) / pillars),
      ]
      const col = i + 0.5
      const [x, _, z] = point(col, 0.614, 0)
      const mode = fine ? 5 : 1
      const light = i % 4 === 2 ? 0x6ae7dd : 0xffac58
      p.face(
        point(col, 0.554, 0),
        point(col + 1, 0.554, 0),
        point(col + 1, 0.554, h),
        point(col, 0.554, h),
        deep,
      )
      p.face(
        point(col, 0.563, 0.124 * h),
        point(col + 1, 0.563, 0.124 * h),
        point(col + 1, 0.563, h * 0.83),
        point(col, 0.563, h * 0.83),
        light,
        1,
      )
      for (let j = 1; j < mode; j++) {
        const u = col + j / mode
        p.stroke([point(u, 0.57, 0.12 * h), point(u, 0.57, 0.83 * h)], 0.036, lapis, 4)
      }
      for (const f of [0.24, 0.67])
        p.stroke([point(col, 0.576, f * h), point(col + 1, 0.576, f * h)], 0.051, deep, 4)
      p.stroke(
        [
          [x, base, z],
          [x, y, z],
        ],
        0.027 * r,
        red,
        8,
      )
      for (const f of [0.09, 0.82]) {
        const yy = base + f * h
        if (fine) p.rim([x, yy, z], 0.029 * r, 0.039, gold, 0, 8)
      }
      if (fine) {
        for (const s of sides)
          p.stroke(
            [point(col, 0.608, h * 0.648), point(col + s * 0.38, 0.608, h * 0.882)],
            0.067,
            brass,
            5,
          )
        const [ax, ay, az] = point(i, 0.638, h * 0.66)
        p.oval([ax, ay, az], [0.142, 0.24, 0.142], ivory, 0, 1, 8)
        lights.push([ax, ay, az, 2.63, 0xc45528])
      }
    }
    for (const [frac, dy, col] of [
      [0.721, 0.084, gold],
      [0.696, 0.277, lapis],
      [0.706, 0.46, brass],
      [0.633, h - 0.62, jade],
      [0.661, h - 0.496, gold],
    ]) {
      p.rim([0, base + dy, 0], r * frac, 0.069, col, 0, 32)
    }
    p.pot(
      [0, base, 0],
      [
        [0, 0.74 * r],
        [0.18, 0.724 * r],
        [0.36, 0.676 * r],
        [0.63, 0.49 * r],
      ],
      deep,
      32,
    )
    roof(p, y, r, r * 0.399, fine)
    base = y + 0.86
  }
  lights.push([0, base + 0.5 + w * (1 - 0.173 * (levels - 1)) * 0.399, 0, 4.55, 0x4efbeb])
  p.mesh(parent)
  halos(parent, lights)
}
function palace(scene) {
  const hall = group(scene, 0, 0, -17.78)
  tower(hall, 10.8, 3, true)
  // Paired lacquer doors with a split sun disc and brass ring handles.
  const p = new Jade()
  for (const s of sides) {
    p.box([s * 0.988, 2.95, 6.627], [1.957, 4.15, 0.21], 0x9e2535)
    for (const x of [0.08, 1.863]) p.box([s * x, 2.95, 6.77], [0.095, 4.31, 0.124], gold)
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < 4; i++) {
        if (j >= 2 && j <= 4 && i < 2) continue
        p.oval(
          [s * (0.315 + i * 0.45), 1.46 + 0.493 * j, 6.742],
          [0.068, 0.068, 0.052],
          gold,
          0,
          0,
          7,
        )
      }
    for (const y of [1.171, 4.826]) p.box([s * 0.98, y, 6.754], [1.82, 0.097, 0.09], brass)
    p.arc([s * 0.437, 2.737, 6.846], 0.232, 0.045, gold)
    p.oval([s * 0.437, 2.962, 6.816], [0.127, 0.127, 0.098], gold)
  }
  p.arc([0, 2.94, 6.83], 0.927, 0.062, ivory)
  p.arc([0, 2.94, 6.83], 1.127, 0.032, gold)
  p.box([0, 5.021, 6.8], [4.465, 0.196, 0.366], deep)
  p.mesh(hall)
  sign(hall, '水晶宮', 0, 5.79, 7.32, 3.23, 1.019, 0, false)
  for (const s of sides) {
    for (const [x, z, h, w, l] of [
      [14.7, -12.05, -0.2, 6.49, s > 0 ? 3 : 2],
      [14.8, 6.68, -0.89, 5.13, s > 0 ? 1 : 2],
      [26, 1, 1, 5.01, 4],
      [22, -35, -1, 7.2, 4],
      [10.2, 22, -1.2, 6.71, 2],
      [30, 23, 2, 6.46, 3],
    ]) {
      const house = group(scene, s * x, h, z)
      house.rotation.y = -s * 0.283
      tower(house, w, l, x < 15 && z < 10)
      house.scale.y = x === 14.7 ? (s > 0 ? 1.21 : 1.054) : 1 + 0.18 * sin(x + s)
    }
  }
}
function trail(scene) {
  const path = new T.Mesh(
    new T.PlaneGeometry(6.18, 25.14),
    material(
      `
    varying vec3 world;
    void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
      waterLight +
        `
    varying vec3 world;
    float line(float d,float thick){return 1.-smoothstep(thick,thick+max(.002,fwidth(d)),abs(d));}
    void main(){
      vec2 p=world.xz;
      float x=abs(p.x),z=p.y;
      vec2 tiles=p/vec2(1.755,1.75);
      float stone=n(floor(tiles+.5));
      vec2 gaps=abs(fract(tiles+.5)-.5);
      float bevel=smoothstep(.48,.498,max(gaps.x,gaps.y));
      vec3 c=mix(vec3(.061,.199,.299),vec3(.179,.444,.478),.54*stone+.44*fbm(p*3.1));
      c+=.042*n(p*84.)-.09*bevel;
      vec2 q=vec2(p.x,mod(z+2.625,5.25)-2.625);
      float a=atan(q.y,q.x);
      float r=length(q);
      float lotus=max(line(r-.67-.21*cos(a*8.),.016),line(r-1.15,.014));
      lotus+=line(r-.38,.014)+line(r-.2,.022)+line(r-1.209,.012);
      lotus+=line(length(vec2(r-.68,.37*sin(a*4.)))-.352,.017);
      float edge=max(line(x-2.35,.015),line(x-2.441,.027));
      if(x>2.47)c*=.71;
      edge+=line(abs(x-2.735)+abs(mod(z,.52)-.26)-.202,.021);
      c=mix(c,vec3(.93,.77,.405),min(1.,lotus*.59+edge*.83));
      c+=caustic(world)*vec3(.13,.312,.371);
      gl_FragColor=vec4(seaFog(c,world,0.),1.);
    }`,
    ),
  )
  path.rotation.x = -PI / 2
  path.position.z = 4.126
  scene.add(path)
  const p = new Jade(),
    lights = []
  p.box([0, -1.18, 4.12], [6.17, 2.33, 25.14], deep)
  for (const s of sides) {
    for (const [w, h, c] of [
      [0.11, -0.48, lapis],
      [0.067, -0.29, gold],
      [0.124, -0.122, jade],
      [0.032, 0.005, ivory],
    ]) {
      p.box([3.04 * s, h, 4.12], [w * 2, w, 25.17], c)
    }
    for (let i = 0; i <= 8; i++) {
      const z = 16.63 - i * 2.966,
        x = s * 3.03
      p.pot(
        [x, 0, z],
        [
          [0, 0.182],
          [0.152, 0.2],
          [0.196, 0.147],
          [0.74, 0.097],
          [0.82, 0.143],
          [0.9, 0.118],
          [1.03, 0],
        ],
        0x53939c,
        8,
      )
      p.rim([x, 0.783, z], 0.135, 0.037, gold, 0, 8)
      const r = i % 2 ? 0.107 : 0.172
      p.oval([x, 0.978, z], [r, r, r], i % 2 ? 0xffba72 : pearl, 0, 1, 10)
      lights.push([x, 0.978, z, i % 2 ? 0.95 : 1.53, i % 2 ? 0xec7523 : 0x38cbea])
      if (!i || (s < 0 && i === 3) || (s > 0 && i === 5)) continue
      for (const h of [0.283, 0.684]) {
        p.stroke(
          [
            [x, h, z],
            [x, h, z + 2.966],
          ],
          0.057,
          h > 0.4 ? gold : 0x508399,
          7,
        )
      }
      for (let j = 0; j < 7; j++)
        p.box([x, 0.354, z + 0.226 + j * 0.419], [0.082, 0.669, 0.086], lapis)
    }
  }
  // Raised orchestra platform and the arch behind the landing.
  p.pot(
    [0, 0, -8.03],
    [
      [-2.1, 6.2],
      [0.025, 6.11],
      [0.035, 0],
    ],
    lapis,
    48,
  )
  p.rim([0, 0.063, -8.03], 5.976, 0.043, gold, 0, 48)
  p.rim([0, 0.043, -8.03], 5.77, 0.036, 0x6dc3c7, 0, 48)
  for (let j = 0; j < 3; j++) {
    const r = 3.86 + j * 0.213
    p.arc([0, 3.91, 16.597], r, 0.105, j === 1 ? lapis : gold, 0, 64)
  }
  for (const s of sides) {
    p.pot(
      [s * 3.49, 0, 16.5],
      [
        [0, 0.452],
        [0.42, 0.321],
        [3.17, 0.246],
        [3.51, 0.13],
      ],
      lapis,
      12,
    )
    p.oval([s * 3.49, 3.58, 16.5], [0.389, 0.389, 0.389], ivory, 0, 1)
    lights.push([s * 3.49, 3.59, 16.5, 3.25, 0xea8034])
  }
  p.mesh(scene)
  halos(scene, lights)
}
export function hall(scene) {
  palace(scene)
  trail(scene)
}
