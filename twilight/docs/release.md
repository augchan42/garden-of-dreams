# Shipping the web game

[Web game index](README.md) · [Build and controls](../README.md)

1. From `twilight/` use Node 22. Run `npm ci`, `npm test`, `npm run build` and `npm run smoke -- --portrait` with Chrome installed. For score changes use [the offline mixer](../listen.mjs) too. For [dialogue changes](dialogue.md), run `npm run listen -- --cast` and `npm run listen -- --voices`.
2. Open the generated `dist/Garden of Dreams.html` directly in a WebGL 2 browser. Check the changed route, notes, mute and return. Confirm that the book shows three portraits offline, switch to first person and switch back. Choose Home during a walk and check that all four routes return. Open a discovered chapter and check both ways to stop a replay. [standalone.mjs](../standalone.mjs) embeds the game for offline play.
3. For an authorized release, merge the source PR with a merge commit. Build that revision and copy the single HTML file to `public/garden-of-dreams-play/twilight-v1/index.html` in [8bitoracle-brand](https://github.com/augchan42/8bitoracle-brand). Update its garden page if the instructions changed. Include the source revision in the brand PR.
4. Verify the preview, merge the brand PR with a merge commit and check [the live game](https://8bitoracle.com/garden-of-dreams-play/twilight-v1/index.html). Compare the response body with the build using `cmp`, then enter the game from [the landing page](https://8bitoracle.com/en/garden-of-dreams) and try the changed route. Check the old redirects when routing changes.

[Brand PR 119](https://github.com/augchan42/8bitoracle-brand/pull/119) records the original switch from Godot. A source merge alone leaves the live game unchanged.
