import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { camera, scene, uniforms } from './render.js'
import { aim, turn } from './tour.js'

// The local X axis points from the tail to the bill. Bake each rigid part
// separately so the two wrists can lag behind the shoulders in flight.
const white = 0xffead4,
  shade = 0xb4c3d7,
  ink = 0x352d43
function part(build) {
  const pieces = []
  function oval(x, y, z, w, h, d, color, tilt = 0, sweep = 0) {
    const g = new T.SphereGeometry(1, 12, 8)
    g.scale(w, h, d).rotateY(sweep).rotateZ(tilt).translate(x, y, z)
    const base = new T.Color(color).convertLinearToSRGB()
    const colors = []
    for (let i = 0; i < g.attributes.normal.count; i++) {
      const a = 0.87 + g.attributes.normal.getY(i) * 0.14
      colors.push(base.r * a, base.g * a, base.b * a)
    }
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    pieces.push(g)
  }
  build(oval)
  return new T.Mesh(mergeGeometries(pieces), new T.MeshBasicMaterial({ vertexColors: true }))
}

function bird() {
  const body = part((oval) => {
    oval(-0.05, 0, 0, 0.49, 0.18, 0.16, white)
    oval(-0.39, 0.04, 0, 0.29, 0.074, 0.12, shade, -0.08)
    oval(0.35, 0.06, 0, 0.24, 0.104, 0.096, white, 0.29)
  })
  const neck = part((oval) => {
    oval(0.26, 0.045, 0, 0.345, 0.054, 0.056, ink, 0.15)
    oval(0.27, 0.073, 0, 0.32, 0.037, 0.044, white, 0.15)
    oval(0.61, 0.101, 0, 0.115, 0.08, 0.078, ink)
    oval(0.611, 0.152, 0, 0.081, 0.042, 0.059, 0xef3227)
    oval(0.817, 0.098, 0, 0.18, 0.022, 0.025, 0xf4bc64, -0.034)
    for (const s of [-1, 1]) oval(0.651, 0.117, s * 0.063, 0.014, 0.014, 0.013, 0xffc071)
  })
  neck.position.set(0.41, 0.079, 0)
  const legs = part((oval) => {
    for (const s of [-1, 1]) {
      oval(-0.37, 0, s * 0.062, 0.43, 0.018, 0.018, ink)
      oval(-0.83, 0.018, s * 0.062, 0.12, 0.018, 0.026, ink, -0.14)
    }
  })
  legs.position.set(-0.22, -0.08, 0)
  body.add(neck, legs)
  const shoulder = part((oval) => {
    oval(0, 0, 0.36, 0.236, 0.074, 0.47, white, 0, 0.11)
    for (let i = 0; i < 8; i++) {
      oval(
        -0.215 + i * 0.012,
        -0.018,
        0.12 + i * 0.082,
        0.27,
        0.033,
        0.083,
        i < 5 ? ink : shade,
        -0.13,
        0.28,
      )
      oval(-0.061, 0.037, 0.14 + i * 0.076, 0.24, 0.038, 0.083, white, -0.13, 0.28)
    }
  })
  const wrist = part((oval) => {
    for (let i = 0; i < 10; i++) {
      const angle = i * 0.12
      oval(
        -0.36 * Math.sin(angle),
        0.014 - i * 0.005,
        0.31 * Math.cos(angle),
        0.075,
        0.023,
        0.44 - 0.014 * i,
        i > 6 ? ink : i % 2 ? shade : white,
        0,
        -angle,
      )
    }
    oval(0.04, 0.045, 0.1, 0.17, 0.042, 0.315, white, 0, -0.24)
  })
  wrist.position.set(0.065, 0, 0.69)
  shoulder.add(wrist)
  const other = shoulder.clone()
  other.scale.z = -1
  body.add(shoulder, other)
  scene.add(body)
  return { body, neck, legs, shoulder, other, wrist }
}

const ease = (t, from, to) => T.MathUtils.smoothstep(t, from, to)
export function crane() {
  const { body, neck, legs, shoulder, other, wrist } = bird()
  const arc = new T.CatmullRomCurve3(
    [
      [2.91, 0.53, 1.78],
      [2.58, 1.15, 0.85],
      [2.48, 2.62, -0.65],
      [1.38, 4.39, -1.35],
      [-1.1, 5.98, -0.32],
      [-3.51, 7.35, 3.41],
      [-5.1, 9.7, 10.71],
      [-5.8, 14, 22],
      [-8, 19, 41],
    ].map((p) => new T.Vector3(...p)),
  )
  const pebble = new T.Mesh(
    new T.IcosahedronGeometry(0.065),
    new T.MeshBasicMaterial({ color: 0x453443 }),
  )
  scene.add(pebble)
  const hit = new T.Vector3(1.65, 0, 1.45)
  return (age) => {
    body.visible = age !== null && age < 8
    pebble.visible = age !== null && age > 0.42 && age < 1.1
    uniforms.splash.value = age !== null && age < 3.8 ? age - 1.1 : -1
    if (age === null) return
    const pos = camera.position
    // Lean over the rail for the splash. Only the view moves, so the
    // visitor returns to exactly the same place on the bridge.
    const lean = ease(age, 0, 0.95) * (1 - ease(age, 2, 3.7))
    pos.z = T.MathUtils.lerp(pos.z, -4.69, lean)
    pos.y += 0.22 * lean
    if (pebble.visible) {
      const u = (age - 0.42) / 0.68
      pebble.position.copy(pos).lerp(hit, u)
      pebble.position.y += 4 * u * (1 - u)
      pebble.position.x -= 0.29 * (1 - u)
    }
    const t = Math.max(0, age - 1.23)
    const u = Math.min(t / 6.9, 1)
    const phase = t * 7.4 + 4.8 * (1 - Math.exp(-t))
    const flap = (1 - ease(t, 2.5, 5)) * 0.78 + 0.19
    const spread = ease(t, 0, 0.34)
    arc.getPoint(u, body.position)
    body.position.y += Math.cos(phase) * 0.074 * spread
    const heading = arc.getTangent(u)
    body.rotation.set(
      0.19 * Math.sin(Math.PI * u),
      Math.atan2(-heading.z, heading.x),
      0.35 * Math.max(0, heading.y),
      'YZX',
    )
    neck.rotation.z = 0.84 * (1 - ease(t, 0, 1.25)) + 0.04 * Math.sin(phase)
    legs.rotation.z = 1.23 * (1 - ease(t, 0.06, 1.06))
    shoulder.rotation.x = -Math.sin(phase) * flap * spread
    other.rotation.x = -shoulder.rotation.x
    wrist.rotation.x = other.children[0].rotation.x = -0.42 * Math.sin(phase - 0.95)
    shoulder.scale.z = 0.19 + 0.81 * spread
    other.scale.z = -shoulder.scale.z
    // Follow the flight briefly, then give back the player's original view.
    const follow = ease(age, 0, 0.94) * (1 - ease(age, 6.45, 8.5))
    const focus = hit.clone().lerp(body.position, ease(age, 1.1, 2.13))
    const down = Math.atan2(focus.y - pos.y, Math.hypot(pos.x - focus.x, pos.z - focus.z))
    camera.rotation.y = turn(camera.rotation.y, aim(pos.x, pos.z, focus.x, focus.z), follow)
    camera.rotation.x = T.MathUtils.lerp(camera.rotation.x, down - 0.07, follow)
  }
}
