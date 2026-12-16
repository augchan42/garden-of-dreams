# Fox Spirit Night Market · 狐仙夜市

[Web game index](../README.md) · Inspired by the fox stories in Pu Songling’s *Strange Tales from a Chinese Studio* (聊齋誌異). In [A Fox Dream · 狐夢](https://zh.wikisource.org/zh-hant/聊齋志異/第05卷#狐夢), a guest wakes from a feast and can still smell the wine. The merchants, dialogue, musician, teahouse and the clue back in the garden are original to the game.

## Playtest

Choose **Visit the fox market** or use the gate at the bamboo grove (N). It’s midnight when you arrive. Open the book and switch travelers above the market notes. The lantern now walks ahead. Tap a fox or follow the prompt (E). The camera should move in before the fox speaks, leaving the face and both caption lines clear. Pick an offer with 1 or 2. Step away and walk down the middle of the street to see your chosen traveler again.

| Stop | What to check |
| --- | --- |
| Auntie Bai | Choose the crescent or full moon. Look up at the sky and check the jewel on the lantern. |
| Citrus bath | Choose **Visit the capybaras** after the moon trade or approach the bath across the street. Balance the tangerine and listen for three bubbles. Skipping the bath still lets you finish. |
| Little Lu | Take the swallow’s dream or the carp’s. Watch for the animal above the roofs after tea. |
| Old Shen | Choose rain on the tiles or a kettle. Listen for the short taps or high whistle. |
| Lady Ying | Bring the three trades in any order. Listen for the three phrases in the order above. Look for all nine silhouettes. |
| Tea above the roofs | Follow the lantern up. Ask the red panda to pour a second cup. Return to the stalls and look for the apprentice on the balcony above the bath. After returning to the garden, check the tea table. |

Listen to Auntie Bai, Little Lu and Old Shen in Mandarin. Check the gold highlight on the Chinese characters and the teal highlight on the English translation. Tap the circular arrow to replay a question. The choices should stay put. Try both replies and revisit each stall to hear the exchange question.

Answer quickly, step away or open the book during a line. The voice should stop. The musician and the red panda have different brass voices. The citrus bath has narration and bubbles only.

Open the book with B. Each red seal plays its discovery. Exchange a trade and check that the concert seal still plays the last performance until you visit the musician again.

Try leaving an offer with Escape, opening the book mid-trip, muting with M and leaving the market with G. The garden should keep your position and walking mode. Revisit the stalls and check what the merchants remember. Try **Home** during a reply to go straight to the opening pavilion. The next trade and the red seal in the book should still reflect your purchase. Reloading clears the session.

## Where to change it

- [Input](../../main.js), [bamboo gate](../../architecture.js), [trip state](../../market/visit.js) and [offers and book entries](../../market/trades.js)
- [Travelers](../../travelers/index.js), [walk camera](../../travelers/view.js) and [switching between the garden and the market](../../traveler-walk.mjs)
- [Street](../../market/street.js), [houses](../../market/buildings.js), [counters](../../market/counter.js), [stage and teahouse](../../market/stage.js)
- [Foxes](../../market/fox.js), [capybaras](../../market/bath.js), [red pandas](../../market/panda.js) and [lanterns](../../market/lanterns.js)
- [Shared geometry](../../carving.js), [market materials](../../market/art.js), [sky and paving](../../market/night.js), [rooftop effects](../../market/wishes.js) and [return to the garden](../../dream.js)
- [Voices and captions](../dialogue.md), [score](../../market/score.js) and [choice tests](../../market.test.js)
- [Walkthrough](../../market-walk.mjs), [audio check](../../listen.mjs) and [mixer](../../ensemble.js)
