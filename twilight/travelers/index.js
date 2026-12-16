import { camera, scene, setWalkingView } from '../render.js'
import { bridgeIncline } from '../route.js'
import { traveler } from './model.js'
import { walkingView, gait } from './view.js'

export function travelers(startWalk) {
  const pages = document.getElementById('pages')
  const options = [...pages.querySelectorAll('[data-traveler]')]
  const models = new Map()
  let selected = options.find((button) => button.getAttribute('aria-pressed') === 'true')
  let actor, previous

  function choose(button) {
    selected = button
    for (const option of options) option.setAttribute('aria-pressed', String(option === selected))
    if (pages.open) document.querySelector('#close-book').click()
    if (!document.body.classList.contains('playing')) startWalk()
  }
  for (const button of options) button.onclick = () => choose(button)

  function cycle() {
    choose(options[(options.indexOf(selected) + 1) % options.length])
  }
  function update(dt, t, walk) {
    const style = selected.dataset.traveler
    const market = walk?.scene !== scene
    const pose =
      walk && style !== 'first' ? walkingView(camera, walk.floor, market, innerHeight) : null
    setWalkingView(pose)
    if (!pose) {
      if (actor) actor.root.visible = false
      previous = null
      return
    }
    if (actor?.root.parent !== walk.scene) previous = null
    if (!models.has(style)) models.set(style, traveler(walk.scene, style))
    const next = models.get(style)
    if (actor && actor !== next) actor.root.visible = false
    actor = next
    if (actor.root.parent !== walk.scene) walk.scene.add(actor.root)
    // The market's living lantern takes the place of the handheld one.
    if (actor.lantern) actor.lantern.visible = !market
    const state = gait(previous, camera, walk.guided, dt)
    previous = state
    actor.root.visible = true
    actor.root.position.set(state.x, walk.floor + 0.015, state.z)
    actor.root.rotation.y = state.facing
    // Plant the right foot on the same phase as the recorded footfall.
    actor.animate(
      walk.stride + Math.PI * 1.5,
      state.amount,
      t,
      market ? 0 : bridgeIncline(state.x, state.z),
    )
  }
  return { update, cycle }
}
