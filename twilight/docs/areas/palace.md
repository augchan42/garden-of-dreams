# Dragon King’s Crystal Palace · 東海龍宮

[Web game index](../README.md) · In [chapter 3 of Journey to the West · 西遊記](https://zh.wikisource.org/zh-hant/西遊記/第003回), a visitor dives from a bridge, meets Ao Guang in the Eastern Sea and hears how a bell and drum summon the Dragon King’s three brothers. The turtle orchestra, Pearl, the missing cake and the invitation to the moon are stories we added.

## Playtest

Choose **Dive to the palace** on the opening screen or press P at the top of the moon bridge. Use E or tap the prompt to follow the path. You can also walk, look around and tap a character. Go straight to the turtles to skip the first two stops.

| Stop | What to check |
| --- | --- |
| Shell on the left | Wake Pearl. She should follow you to the rehearsal. |
| Carp on the right | Feed it a cake. Check the count and watch for the empty mouth. |
| Palace doors | Tap the bell and drum or use 1, 2 and 3 for bell, drum and rest. Undo with Backspace. Use × or Escape to step away. |
| Concert | Choose **Call the four seas**. Listen for your four beats in the first seven bars. The last bar closes the piece. Open the book mid-song, then close it and check the musicians resume. |
| The king | Try **Play again** with four rests. Listen for bubbles. Choose **Follow the king** to swim over the court. |
| Banquet | Offer the reflection. Watch for a rabbit with a cup. Return through the mirror and look for Pearl over the pond. |

Press G or choose **Leave palace** at any time outside the book. The opening shortcut returns to the title. A visit from the bridge keeps your position and walking mode. Check that E still lets you toss a pebble on the bridge.

Pearl and the carp have brass voices. The king speaks Mandarin when the concert ends and again at the banquet. Both lines have [bilingual captions](../dialogue.md). Check that his mouth closes during the pause after 月亮. Tap the circular arrow to replay the line. **Play again** returns to the orchestra. The rabbit caption stays silent.

Press B to read the six entries. Tap a red seal to replay its music. Changing the pattern has no effect on the stored performance until you call the four seas again. Choose **Stop music** to end the replay, or close the book to resume a paused concert. Press H or choose **Home** to leave for the opening pavilion even if you entered from the bridge. A page reload clears the book.

## Where to change it

- [Controls and bridge entrance](../../main.js), [reflection](../../render.js), [visit](../../palace/visit.js), [camera](../../palace/camera.js) and [return](../../dream.js)
- [Court](../../palace/court.js), [shared geometry](../../carving.js), [underwater light](../../palace/depths.js), [architecture](../../palace/hall.js) and [reef](../../palace/reef.js)
- [Pearl and her shell](../../palace/guide.js), [carp](../../palace/carp.js), [turtles](../../palace/orchestra.js), [king’s face](../../palace/king.js), [swimming](../../palace/dragon.js) and [banquet](../../palace/banquet.js)
- [Beats and notes](../../palace/invitation.js), [book](../../secrets.js), [score](../../palace/score.js), [percussion](../../palace/sound.js), [playback](../../audio.js) and [mixer](../../ensemble.js)
- [Rhythm tests](../../palace.test.js), [Chrome walkthrough](../../palace-walk.mjs) and [listening pass](../../listen.mjs). From `twilight/`, run `npm test`, `npm run smoke -- --palace --portrait` and `npm run listen -- --palace`.
