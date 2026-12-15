import * as T from 'three'
import { banquet } from './banquet.js'
import { depths } from './depths.js'
import { dragon } from './dragon.js'
import { orchestra } from './orchestra.js'
import { carp } from './carp.js'
import { lanterns } from './guide.js'
import { reef } from './reef.js'
import { hall } from './hall.js'

export function court() {
  const scene = new T.Scene()
  let seed = 817
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  depths(scene, rand)
  hall(scene)
  reef(scene, rand)
  const guide = lanterns(scene, rand)
  const swim = carp(scene, rand)
  const glide = dragon(scene)
  const play = orchestra(scene)
  const feast = banquet(scene)
  function animate(t, state) {
    glide(t, state.play, state.ride, state.speaking('king'))
    feast(t, state.ride, state.gift)
    guide(t, state)
    swim(t, state.feed, state.play, state.speaking('carp'))
    play(t, state)
  }
  return { scene, animate }
}
