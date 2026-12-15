import * as T from 'three'
import { camera } from '../render.js'
import { bath } from './bath.js'
import { redPanda } from './panda.js'
import { wishes } from './wishes.js'
import { midnight, fireflies } from './night.js'
import { Paint, halos, group } from './art.js'
import { fox } from './fox.js'
import { sign, skyline, shopHouse, roof, lacquer, brass } from './buildings.js'
import { counter, parasol } from './counter.js'
import { lampFriend, garland, paper, red, amber, aqua, releaseLights } from './lanterns.js'
import { theatre, teahouse } from './stage.js'
import { stalls, counterX, bathStop } from './trades.js'

function entrance(scene) {
  const root = group(scene, 0, 0, 15, Math.PI)
  const p = new Paint(),
    lights = []
  for (const s of [-1, 1]) {
    p.stroke(
      [
        [s * 2.3, 0.04, 0],
        [s * 2.3, 4.35, 0],
      ],
      0.193,
      lacquer,
      12,
    )
    p.box([s * 2.3, 0.183, 0], [0.557, 0.366, 0.557], 0x614453)
    p.box([s * 2.3, 3.59, 0], [0.868, 0.162, 0.615], brass)
    paper(p, lights, s * 1.865, 2.65, 0, 0.413, red, 1.114)
  }
  p.box([0, 3.74, 0], [6.72, 0.434, 0.535], lacquer)
  roof(p, 0, 4.42, 0, 3.874, 1.075, 1.166)
  sign(root, '狐仙夜市', 0, 3.68, 0.378, 2.612, 0.663, 0, false)
  p.mesh(root)
  halos(root, lights)
}

function passers(scene) {
  // The smaller fox waits at the stall, then hurries after the parasol.
  return ['guest', 'child'].map((role, i) => {
    const f = fox(scene, role)
    f.root.scale.setScalar(i ? 0.448 : 0.68)
    if (!i) parasol(f.root)
    return (t, shop) => {
      const u = (t - i * 1.44) * 0.16 - 0.164
      let x = (i ? 1.2 : 1.44) * Math.cos(u)
      const z = 2.63 + 8.37 * Math.sin(u)
      const distance = Math.hypot(x - camera.position.x, z - camera.position.z)
      const avoid = 1 - T.MathUtils.smoothstep(distance, 0.35, 2.4)
      x += Math.sign(x - camera.position.x) * avoid * 0.91
      f.root.position.set(x, 0.018 * Math.abs(Math.sin(11 * t)), z)
      f.root.rotation.y = Math.atan2(-0.29 * Math.sin(u), Math.cos(u))
      f.root.visible = distance > 0.68 && !(shop && Math.abs(z - camera.position.z) < 2.2)
      f.animate(t + i * 1.856, 0.3 * Math.sin(t * 1.74))
    }
  })
}

// Built on the first visit. Reuse the same scene, geometry, signs and shared
// mirror for every later visit, and leave the garden scene intact.
export function street() {
  const scene = new T.Scene()
  let seed = 90451
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const { pavement, crescent } = midnight(scene)
  const sparks = fireflies(scene, rand)
  skyline(scene, rand)
  entrance(scene)
  const shops = []
  let soak, apprentice
  for (let i = -1; i < 3; i++) {
    const z = 6.5 - 4.5 * i
    for (const side of [-1, 1]) {
      const house = shopHouse(scene, side * counterX, z, (-side * Math.PI) / 2, i + side + 2)
      const stall = stalls.find((s) => s.side === side && s.z === z)
      if (side === bathStop.side && z === bathStop.z) {
        soak = bath(house)
        apprentice = redPanda(house, true)
        apprentice.root.scale.setScalar(0.778)
        apprentice.root.position.set(-0.394, 3.622, 0.837)
        apprentice.root.rotation.y = 0.55
        continue
      }
      const seller = counter(house, stall, i)
      if (stall) shops.push({ stall, seller })
    }
  }
  const lights = [
    garland(scene, 8.92, 5.33, 0.49, 7, 0.437, [red, amber, red]),
    garland(scene, 4.636, 4.62, 0.821, 8, -0.64, [amber, red, aqua, red]),
    garland(scene, 0.274, 5.13, 0.712, 9, 0.816, [red, amber]),
    garland(scene, -2.569, 4.97, 0.486, 7, -0.633, [aqua, amber, red]),
    garland(scene, -6.699, 5.237, 0.523, 8, -0.33, [red, amber]),
  ]
  const actor = theatre(scene)
  const pour = teahouse(scene)
  const lamp = lampFriend(scene)
  const people = passers(scene)
  const lift = releaseLights(scene, rand)
  const wish = wishes(scene, rand)
  function animate(t, choices, { focus, song, tea, pace, land, bubbles, atTea, speaking }) {
    for (const { seller, stall } of shops) {
      const yaw = T.MathUtils.clamp(
        (camera.position.z - stall.z) * stall.side * 0.17,
        -0.523,
        0.523,
      )
      seller.animate(t, yaw, focus === stall ? 1 : 0, speaking(stall.key))
    }
    for (const [i, root] of lights.entries()) root.rotation.x = 0.047 * Math.sin(t * 0.974 + i)
    for (const step of people) step(t, focus)
    crescent.value = Number(choices.moon === 0)
    soak(t, bubbles)
    apprentice.animate(t)
    actor(t, song, speaking('shadows'))
    pour(t, tea, speaking('skyTea'))
    lift(tea)
    wish(tea, choices, atTea)
    lamp.update(t, choices, pace, land)
    sparks.value = Math.max(0, Math.min(19, tea))
  }
  return { scene, pavement, lamp: lamp.root, animate }
}
