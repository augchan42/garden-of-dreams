import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { scene, uniforms, material } from './render.js'
import { rgb, tint, PI, cos, sin } from './paint.js'

// The small end points along local -Z. Each half of the cut rind bends
// outwards from the keel, folds over the rim and returns to the seat.
export function gourd() {
  const boat = new T.Group()
  scene.add(boat)
  const positions = [],
    colors = []
  function quad(a, b, c, d, ink) {
    for (const p of [a, b, c, a, c, d]) {
      positions.push(...p)
      colors.push(...rgb(ink))
    }
  }
  const outline = new T.CatmullRomCurve3(
    [
      [0, -1.68],
      [0.39, -1.52],
      [0.59, -1.18],
      [0.57, -0.88],
      [0.43, -0.49],
      [0.7, -0.13],
      [0.94, 0.3],
      [0.95, 0.68],
      [0.79, 1.12],
      [0.49, 1.42],
      [0, 1.56],
    ].map(([x, z]) => new T.Vector3(x, 0, z)),
  )
  const rings = [
    [0, -0.34, 0x6f2c22],
    [0.65, -0.16, 0x9e4b1e],
    [0.86, 0.049, 0xdd8227],
    [0.97, 0.265, 0xffad35],
    [1, 0.47, 0xffc459],
    [1, 0.52, 0x9d4424],
    [1, 0.55, 0xffc04b],
    [0.995, 0.582, 0x743321],
    [0.94, 0.582, 0xffe19a],
    [0.9, 0.575, 0xf3b052],
    [0.878, 0.53, 0xa06134],
    [0.862, 0.29, 0xbf7745],
    [0.65, 0.081, 0x9b572e],
    [0, 0.045, 0x713125],
  ]
  for (const sign of [-1, 1]) {
    function strip(i) {
      const { x, z } = outline.getPoint(i / 72)
      return rings.map(([f, y]) => [
        x * sign * f,
        y + 0.043 * z * z + 0.05 * Math.sin(4 * z) * f,
        z * (0.64 + 0.36 * f),
      ])
    }
    let last = strip(0)
    for (let i = 1; i <= 72; i++) {
      const next = strip(i)
      const shade = 0.93 + 0.074 * cos(i * 0.139) + 0.036 * sin(i * 13.5) + 0.045 * sign
      for (let j = 1; j < rings.length; j++) {
        quad(last[j - 1], last[j], next[j], next[j - 1], tint(rings[j][2], shade))
      }
      last = next
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('pigment', new T.Float32BufferAttribute(colors, 3))
  const rind = new T.Mesh(
    geo,
    material(
      `
    attribute vec3 pigment;
    varying vec3 color,local,world;
    void main(){
      local=position;
      world=(modelMatrix*vec4(local,1.)).xyz;
      color=mist(pigment,world);
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
      `
    varying vec3 color,local,world;
    void main(){
      if(reflected>.5&&world.y<0.) discard;
      float freckles=fbm(local.xz*19.+local.y*12.);
      float speck=1.-smoothstep(.16,.25,freckles);
      vec3 c=color*(.85+.23*freckles+.055*n(local.xz*143.)-.23*speck);
      gl_FragColor=vec4(c,1.);
    }`,
      { side: T.DoubleSide },
    ),
  )
  boat.add(rind)
  const fittings = []
  function add(geometry, ink) {
    const piece = new T.Object3D()
    fittings.push({ piece, geometry, ink })
    return piece
  }
  function vine(path, r, ink) {
    const curve = new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...p)))
    return add(new T.TubeGeometry(curve, 24, r, 7), ink)
  }
  function bead(x, y, z, w, h, d, ink) {
    const mesh = add(new T.SphereGeometry(1, 18, 10), ink)
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    return mesh
  }
  // A jade cord binds the waist of the gourd. The seat is a round
  // embroidered cushion, with its border repeated on the lamp.
  for (let i = -1; i <= 1; i++) {
    const z = -0.46 + i * 0.05
    vine(
      [
        [-0.46, 0.41, z],
        [-0.41, 0.57, z],
        [0, 0.589, z],
        [0.41, 0.57, z],
        [0.46, 0.41, z],
      ],
      0.026,
      i ? 0x19605e : 0x94d4a3,
    )
  }
  bead(0, 0.18, 0.54, 0.642, 0.16, 0.64, 0x7a1629)
  bead(0, 0.24, 0.54, 0.622, 0.13, 0.62, 0xe16730)
  bead(0, 0.259, 0.54, 0.584, 0.127, 0.58, 0xb63826)
  for (let i = 0; i < 8; i++) {
    const a = (2 * PI * i) / 8
    const petal = bead(0.235 * sin(a), 0.373, 0.54 + 0.235 * cos(a), 0.046, 0.012, 0.116, 0xfcbe56)
    petal.rotation.y = a
    petal.rotation.x = 0.09
  }
  bead(0, 0.39, 0.54, 0.068, 0.016, 0.068, 0xffd584)
  vine(
    [
      [0, 0.37, -1.53],
      [0.02, 0.89, -1.68],
      [-0.13, 1.21, -1.55],
      [-0.03, 1.43, -1.24],
      [0.174, 1.37, -1.1],
      [0.21, 1.24, -1.21],
      [0.13, 1.3, -1.28],
    ],
    0.055,
    0x6b4325,
  )
  vine(
    [
      [0.014, 0.61, -1.601],
      [-0.037, 1.09, -1.63],
      [-0.128, 1.29, -1.41],
      [-0.039, 1.405, -1.18],
    ],
    0.016,
    0xcda44c,
  )
  vine(
    [
      [-0.075, 1.397, -1.22],
      [-0.075, 1.125, -1.22],
      [-0.075, 0.564, -1.22],
    ],
    0.017,
    0xa02f20,
  )
  bead(-0.075, 1, -1.22, 0.181, 0.21, 0.181, [1.18, 0.44, 0.09])
  for (let j = -3; j <= 3; j++) {
    const r = 0.185 * Math.sqrt(1 - (j * 0.251) ** 2)
    bead(-0.075, 1 + j * 0.052, -1.22, r, 0.009, r, 0xd14b14)
  }
  for (const y of [0.808, 1.19]) bead(-0.075, y, -1.22, 0.113, 0.045, 0.113, 0x501522)
  bead(-0.075, 0.657, -1.22, 0.032, 0.117, 0.032, 0xcd3017)
  for (let j = 0; j < 2; j++) {
    const leaf = bead(
      -0.3 + j * 0.35,
      1.203 + j * 0.149,
      -1.56,
      0.24,
      0.045,
      0.096,
      j ? 0x7aa450 : 0x418759,
    )
    leaf.rotation.z = j ? 0.42 : -0.23
  }
  // The cord, cushion, stem and lantern move together. Bake the
  // highlights once and draw them all in a single call.
  const parts = fittings.map(({ piece, geometry, ink }) => {
    piece.updateMatrix()
    geometry.applyMatrix4(piece.matrix)
    const colors = []
    const { normal } = geometry.attributes
    for (let i = 0; i < normal.count; i++) {
      colors.push(...tint(ink, 0.94 + 0.1 * normal.getY(i) + 0.06 * normal.getX(i)))
    }
    geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    return geometry
  })
  boat.add(
    new T.Mesh(
      mergeGeometries(parts),
      new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
    ),
  )
  const glow = new T.Mesh(
    new T.PlaneGeometry(1.88, 1.88),
    material(
      `
    varying vec2 st;
    void main(){
      st=uv-.5;
      vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
      p.xy+=position.xy;
      p.z+=.22;
      gl_Position=projectionMatrix*p;
    }`,
      `
    varying vec2 st;
    void main(){
      gl_FragColor=vec4(vec3(.81,.32,.066)*exp(-length(st)*9.),1.);
    }`,
      { blending: T.AdditiveBlending, transparent: true, depthWrite: false },
    ),
  )
  glow.position.set(-0.075, 1, -1.22)
  boat.add(glow)
  return function float(x, z, yaw, t) {
    boat.position.set(x, 0.026 * sin(t * 1.94), z)
    boat.rotation.set(0.023 * sin(t * 1.45), yaw, 0.034 * cos(t * 1.28), 'YXZ')
    uniforms.wake.value.set(x, z, sin(yaw), cos(yaw))
  }
}
