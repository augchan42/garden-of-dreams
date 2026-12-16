# Grand View Garden · 大觀園

[Web game index](../README.md) · *Dream of the Red Chamber* (紅樓夢)

## Playtest

Choose **Follow the path** or press G. The Scholar carries a lantern. Pause, then drag to see the Scholar’s face. On a phone, use the right side. Open the book and pick the Poet. The red parasol stays folded. Press V or use the book again to try the Wanderer, first person and the Scholar. Check that your position and paused state stay the same. Walk a few steps manually, then resume.

At the first bend, choose **Follow the butterflies**. Listen for two Mandarin whispers behind the paper screen. Watch the highlights pause between the handkerchief question and the warning. Replay both lines with the circular arrow. The walk resumes after the exchange. On the moon bridge press P to visit the [Crystal Palace](palace.md). Return with G and toss a pebble with E. In the bamboo grove play three chimes and wait for the flute to answer before leaving with Escape. The guided walk should return to the pavilion even if you skip every optional prompt. Open the book with B to pause movement and replay a red seal.

The gourd on the western boardwalk leads to [the island](island.md). The gate beyond the chimes leads to [the night market](market.md). Taking a trip and returning should leave the guide at the same place.

Try **Home** beside the book during a guided walk, then press H while playing the chimes. The opening pavilion should show all four destinations. Check that the book still shows your traveler and chapter notes. Tap a red seal twice to start and stop the music, then use **Stop music** after scrolling.

## Where to change it

- [Ground and collision](../../route.js), [guided waypoints](../../tour.js) and [input](../../main.js)
- [Traveler controls](../../travelers/index.js), [model and animation](../../travelers/model.js), [camera](../../travelers/view.js), [camera tests](../../travelers.test.js) and [switching views in Chrome](../../traveler-walk.mjs)
- [Buildings](../../architecture.js), [planting](../../garden.js), [batched geometry](../../paint.js) and [renderer](../../render.js)
- [Encounters](../../dream.js), [chimes](../../chimes.js), [chapter notes and seals](../../secrets.js) and [literary references](../../README.md)
- [Dialogue and captions](../dialogue.md), [score](../../score.js), [mixer](../../ensemble.js), [audio controls](../../audio.js) and [walkthrough](../../smoke.mjs)
