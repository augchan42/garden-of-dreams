import mandarin from './mandarin.mp3?inline'
import { takes } from './timing.js'

async function decode(ctx) {
  const bytes = Uint8Array.from(atob(mandarin.split(',')[1]), (c) => c.charCodeAt(0))
  const buffer = await ctx.decodeAudioData(bytes.buffer)
  const [start, duration] = takes.at(-1).zh
  if (Math.abs(buffer.duration - (start + duration + 0.2)) > 0.09) {
    throw Error('Incomplete dialogue recording')
  }
  return buffer
}

// Leave the audio compressed until the first spoken line.
export function recordings(ctx) {
  let loaded
  return async (take) => {
    loaded ??= decode(ctx).catch((error) => {
      console.warn('Using muffled voices', error)
    })
    const buffer = await loaded
    if (!buffer) return
    const [offset, duration] = take.zh
    return { buffer, offset, duration, replyAt: take.replyAt }
  }
}
