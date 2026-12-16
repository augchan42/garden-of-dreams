import * as T from 'three'
import { camera, uniforms } from './render.js'
import { tree, rocks, landing, inland } from './island.js'
import { gourd } from './gourd.js'
import { wind } from './hollows.js'
import { butterfly } from './relics.js'
import { occupied, remember } from './secrets.js'
import { cue, foot, playFlight, hush, showVerse, holdingLine, quietSpeech } from './audio.js'
import { wakingQuestion } from './voices/lines.js'
import { northernSea } from './sea.js'
import { aim, turn } from './tour.js'
import { deck } from './route.js'

const { sin, cos, hypot, PI } = Math
const { smoothstep, lerp, clamp } = T.MathUtils
const action = document.querySelector('#action')
const verse = document.querySelector('#verse')
const tour = document.querySelector('#tour')
const touch = matchMedia('(pointer:coarse)')
const channel = new T.CatmullRomCurve3(
  [
    [-8.87, 1.9],
    [-11.35, 2.85],
    [-13.65, 5.25],
    [-15.76, 8.32],
    [-18.75, 10.93],
  ].map(([x, z]) => new T.Vector3(x, 0, z)),
)

function pose(x, y, z, yaw, pitch) {
  return { x, y, z, yaw, pitch }
}
const standing = (x, z, target, pitch = 0) => pose(x, deck + 1.61, z, aim(x, z, ...target), pitch)
const viewpoint = () =>
  pose(camera.position.x, camera.position.y, camera.position.z, camera.rotation.y, camera.rotation.x)
function place(p) {
  camera.position.set(p.x, p.y, p.z)
  camera.rotation.set(p.pitch, p.yaw, 0, 'YXZ')
}
function between(a, b, f) {
  return pose(
    lerp(a.x, b.x, f),
    lerp(a.y, b.y, f),
    lerp(a.z, b.z, f),
    turn(a.yaw, b.yaw, f),
    lerp(a.pitch, b.pitch, f),
  )
}
const shade = pose(-20.79, 1.34, 16.42, aim(-20.79, 16.42, ...tree) + 0.19, 0.88)
const arrival = standing(...landing, tree, 0.18)

// The excursion owns its camera and input while the mainland walker stays
// on the boardwalk. Returning restores even a partially completed guided walk.
export function voyage() {
  const sea = northernSea()
  const float = gourd(),
    air = wind(),
    wings = butterfly()
  const hull = new T.Vector3(),
    tangent = new T.Vector3()
  let state = 'path',
    canBoard = false,
    started = 0,
    time = 0,
    progress = 0,
    steps = 0
  let walker,
    before,
    journey,
    savedLabel,
    selected,
    heard = false,
    slept = false,
    waking = false
  let sky,
    autoGlide,
    returningFrom,
    returnStart,
    fadingSea = -1,
    fadingWings = false
  function change(next) {
    if (waking) quietSpeech()
    waking = state === 'wake' && next === 'shore'
    started = time
    state = next
    document.body.classList.toggle('island', next !== 'path')
    document.body.classList.toggle('sailing', next === 'out')
    document.body.classList.toggle('listening', next === 'listen')
    action.classList.toggle('voyage', next !== 'path')
    action.classList.remove('secret')
    action.hidden = true
    verse.style.opacity = 0
  }
  function show(title = '', line = '') {
    action.hidden = !title
    const label = title + (touch.matches ? '' : '　 E')
    if (title && action.textContent !== label) action.textContent = label
    showVerse(line, line === wakingQuestion ? 'zhou' : undefined)
    verse.style.opacity = line ? 1 : 0
  }
  function board(auto = false) {
    journey = viewpoint()
    savedLabel = auto ? 'Pause walk　Ⅱ' : tour.textContent
    tour.textContent = 'Sail back　↩'
    tour.title = 'Sail back to the path (G)'
    canBoard = false
    slept = heard = false
    walker = { ...arrival }
    change('out')
    remember('gourd')
    cue('gourd')
  }
  function sailBack() {
    if (state === 'path' || state === 'back') return
    returningFrom = viewpoint()
    returnStart = progress
    fadingSea = state === 'sea' ? time - started - 0.71 : -1
    fadingWings = state === 'fly'
    change('back')
    tour.hidden = true
    cue('return')
  }
  function act(cancel = false) {
    if (state === 'path') {
      if (!canBoard) return false
      board()
    } else if (state === 'shore') {
      before = viewpoint()
      if (selected === 'shade') {
        change('rest')
        remember('shade')
        cue('shade')
      } else change('approach')
    } else if (state === 'listen') {
      before = viewpoint()
      if (!cancel && air.order.length === 3) {
        playFlight(air.order)
        remember('peng')
        change('sea')
      } else change('leave')
    } else if (state === 'sea') {
      returningFrom = viewpoint()
      fadingSea = time - started - 0.71
      if (fadingSea < 19) hush()
      change('descend')
    } else if (state === 'fly') {
      before = viewpoint()
      fadingWings = true
      change('wake')
    }
    return true
  }
  function look(dx, dy) {
    if (state !== 'shore' && state !== 'fly') return
    const p = state === 'fly' ? sky : walker
    p.yaw += dx
    p.pitch = clamp(p.pitch + dy, -1.34, 1.26)
    autoGlide = false
  }
  function move(dt, p, { sx, sz, spin, fast }, flying = false) {
    if (spin || sx || sz) autoGlide = false
    // Hands off, circle the whole garden with the bridge in view.
    // The first movement or drag hands control to the visitor.
    if (flying && autoGlide) {
      const age = time - started
      const a = -0.766 + 0.127 * age
      p.x = 22.75 * sin(a)
      p.z = 22.75 * cos(a)
      p.y = 16.68 - 1.14 * sin(age * 0.35)
      p.yaw = a + 0.15 * cos(age * 0.43)
      p.pitch = -0.43 + 0.17 * cos(age * 0.31)
      return
    }
    p.yaw += dt * 1.89 * spin
    const speed = (dt * (flying ? 5.22 : 2.13) * (fast ? 1.76 : 1)) / Math.max(1, hypot(sx, sz))
    const x = p.x + (cos(p.yaw) * sx + sin(p.yaw) * sz) * speed
    const z = p.z + (-sin(p.yaw) * sx + cos(p.yaw) * sz) * speed
    if (flying) {
      p.x = clamp(x, -24, 24)
      p.z = clamp(z, -23, 23)
      p.y = clamp(p.y - speed * sz * sin(p.pitch), 13.8, 24)
    } else {
      const old = steps
      if (inland(x, p.z)) {
        steps += Math.abs(x - p.x)
        p.x = x
      }
      if (inland(p.x, z)) {
        steps += Math.abs(z - p.z)
        p.z = z
      }
      if (Math.floor(old / 0.83) !== Math.floor(steps / 0.83)) foot(0.14 * cos(steps * 3.78), deck)
    }
  }
  function shore(age, dt, input) {
    move(dt, walker, input)
    place(walker)
    camera.position.y += 0.016 * sin(steps * 7.56) + 0.009 * sin(time * 1.38)
    const distance = ([x, z]) => hypot(x - walker.x, z - walker.z)
    // A visitor can walk up to either site. From the landing the first
    // prompt also offers a guided route through both, even on a phone.
    if (distance(rocks) < 2.5) selected = 'wind'
    else if (distance(tree) < 2.23 || !slept || heard) selected = 'shade'
    else selected = 'wind'
    const title = selected === 'shade' ? 'Rest under the tree' : 'Listen to the hollows'
    let line = ''
    if (waking && (age < 6.5 || holdingLine('zhou'))) line = wakingQuestion
    else if (age < 5.6 && !slept && !heard)
      line = 'A carpenter walked past this tree.\nEvery branch was crooked.'
    show(title, line)
  }
  function journeyOut(age) {
    const angle = lerp(2.25, 2.43, progress)
    const view = pose(
      hull.x + 3.84 * sin(angle),
      3.12 + 0.04 * sin(time * 1.6),
      hull.z + 3.84 * cos(angle),
      angle,
      -0.39,
    )
    const afloat = between(journey, view, smoothstep(age, 0, 2.16))
    place(between(afloat, arrival, smoothstep(age, 10.84, 14)))
    if (age < 4.1) show('', 'Too big for a ladle.\nWhat use is a gourd this size?')
    else if (age < 9.35) show('', '浮乎江湖\nYou could float on rivers and lakes.')
    else show()
    if (age >= 14) change('shore')
  }
  function home(age, yaw) {
    const duration = 2.72 + 5.76 * returnStart
    if (age < 0.65) place(returningFrom)
    else {
      const view = pose(
        hull.x + 0.8 * sin(yaw),
        1.67 + 0.034 * sin(1.63 * time),
        hull.z + 0.8 * cos(yaw),
        yaw,
        -0.11,
      )
      place(between(view, journey, smoothstep(age, duration - 1.95, duration)))
    }
    uniforms.blink.value = smoothstep(age, 0, 0.65) * (1 - smoothstep(age, 0.65, 1.55))
    if (age >= duration) disembark()
  }
  function disembark() {
    if (state === 'path') return
    progress = 0
    change('path')
    tour.textContent = savedLabel
    tour.title = 'Guided walk (G)'
    tour.hidden = false
  }
  function flight(age, dt, input) {
    move(dt, sky, input, true)
    place(sky)
    camera.position.y += 0.18 * sin(time * 1.52)
    uniforms.blink.value = 1 - smoothstep(age, 0, 1.33)
    const { obj, flap } = wings
    obj.visible = true
    obj.position
      .set(0.06 * sin(time * 1.57), -0.11 + 0.052 * cos(time * 2.1), -1.35)
      .applyQuaternion(camera.quaternion)
      .add(camera.position)
    obj.rotation.copy(camera.rotation)
    obj.rotateX(-0.35)
    obj.scale.setScalar(camera.aspect < 1 ? 0.29 : 0.39)
    flap(time * 0.85)
    const line =
      age < 5.1
        ? '昔者莊周夢為胡蝶\nOnce, Zhuang Zhou dreamt he was a butterfly.'
        : age < 10.6
          ? touch.matches
            ? 'Glide with your left thumb. Drag right to turn.'
            : 'W A S D to glide · Drag to turn'
          : ''
    show('Wake under the tree', line)
  }
  function update(dt, t, input, auto) {
    time = t
    const age = t - started
    uniforms.blink.value = 0
    const fading = (state === 'descend' && age < 0.74) || (state === 'back' && age < 0.65)
    wings.obj.visible = fadingWings && (fading || (state === 'wake' && age < 0.81))
    if (!wings.obj.visible) fadingWings = false
    air.frame(
      t,
      state === 'shore' || state === 'approach' || state === 'listen' || state === 'leave',
      state === 'listen',
    )
    sea(state === 'sea' && age >= 0.71 ? age - 0.71 : fading ? fadingSea : -1)
    if (state === 'out') progress = smoothstep(age, 1.04, 11.6)
    if (state === 'back')
      progress = returnStart * (1 - smoothstep(age, 0.87, 1.43 + 5.76 * returnStart))
    channel.getPointAt(progress, hull)
    channel.getTangentAt(progress, tangent)
    const yaw = aim(0, 0, tangent.x, tangent.z) + (state === 'back' && age > 0.65 ? PI : 0)
    float(hull.x, hull.z, yaw, t)
    if (state === 'path') {
      const { x, z } = camera.position
      canBoard =
        x < -4.87 &&
        x > -7.32 &&
        z > -0.22 &&
        z < 4.93 &&
        (!auto || z < 2.4) &&
        !occupied() &&
        action.hidden
      action.classList.toggle('voyage', canBoard)
      if (canBoard) {
        if (auto) board(true)
        else {
          action.hidden = false
          action.textContent = 'Sail in the gourd' + (touch.matches ? '' : '　 E')
        }
      }
      return
    }
    if (state === 'out') journeyOut(age)
    else if (state === 'back') home(age, yaw)
    else if (state === 'shore') shore(age, dt, input)
    else if (state === 'rest') {
      place(between(before, shade, smoothstep(age, 0, 2.73)))
      show('', '逍遙乎寢臥其下\nLie down and sleep beneath it.')
      uniforms.blink.value = smoothstep(age, 2.77, 4.24)
      if (age >= 4.24) {
        sky = pose(-15.8, 16, 16.45, -0.57, -0.37)
        autoGlide = true
        change('fly')
        remember('dreaming')
        cue('dreaming')
      }
    } else if (state === 'fly') flight(age, dt, input)
    else if (state === 'wake') {
      const open = age > 0.81
      walker = standing(-20.75, 16.17, rocks, 0)
      place(open ? walker : before)
      uniforms.blink.value = smoothstep(age, 0, 0.81) * (1 - smoothstep(age, 0.81, 1.83))
      if (age > 1.83) {
        slept = true
        change('shore')
      }
    } else if (state === 'approach' || state === 'listen') {
      const width = Math.tan((camera.fov * PI) / 360) * camera.aspect
      const p = pose(-17.52 - clamp(1.62 / width, 3.92, 4.11), 2.27, 17.68, -PI / 2, 0.054)
      place(between(before, p, state === 'listen' ? 1 : smoothstep(age, 0, 1.61)))
      if (state === 'approach' && age >= 1.61) {
        change('listen')
        heard = true
        remember('wind')
        air.begin(time)
      }
      if (state === 'listen') {
        const ready = air.order.length === 3
        const line = ready
          ? 'The wind gathers over the pond.'
          : time - started < 5.86 && !air.order.length
            ? '夫吹萬不同\nOne wind, ten thousand different sounds.'
            : touch.matches
              ? 'Tap each of the three openings.'
              : 'Play all three openings. Tap or press 1, 2, 3.'
        show(ready ? 'Follow the wind' : 'Step away', line)
      }
    } else if (state === 'sea') {
      if (age < 0.71) place(before)
      uniforms.blink.value = smoothstep(age, 0, 0.71) * (1 - smoothstep(age, 0.71, 1.61))
      const line =
        age < 1.17
          ? ''
          : age < 6.5
            ? '北冥有魚，其名為鯤\nIn the northern sea lives a fish called Kun.'
            : age < 7.64
              ? ''
              : age < 12.6
                ? '化而為鳥，其名為鵬\nIt becomes a bird called Peng.'
                : age < 14
                  ? ''
                  : age < 19.8
                    ? '其翼若垂天之雲\nIts wings hang like clouds from the sky.'
                    : ''
      show('Return to the tree', line)
      if (age >= 21.28) act()
    } else if (state === 'descend') {
      walker = standing(-19.72, 16.01, tree, 0.14)
      place(age < 0.74 ? returningFrom : walker)
      uniforms.blink.value = smoothstep(age, 0, 0.74) * (1 - smoothstep(age, 0.74, 1.74))
      if (age > 1.74) change('shore')
    } else if (state === 'leave') {
      walker = standing(-19.72, 16.01, tree, 0.14)
      place(between(before, walker, smoothstep(age, 0, 1.13)))
      if (age >= 1.13) change('shore')
    }
  }
  return {
    get away() {
      return state !== 'path'
    },
    get listening() {
      return state === 'listen'
    },
    act,
    look,
    update,
    sailBack,
    disembark,
    tap: air.tap,
    play: air.play,
  }
}
