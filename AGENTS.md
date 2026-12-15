# Garden of Dreams

Start with [the web game index](twilight/docs/README.md). It links every playable area to its code, playtest and story sources. Use [the Three.js README](twilight/README.md) for controls and build commands.

- Work in `twilight/`. The root Godot, Blender and art directories contain the archived experiment. The Roblox game lives in a separate repository, `lantern-crossing`.
- In a sparse checkout, run `git sparse-checkout set twilight`. You can read the game and run the documentation test without fetching archive assets.
- Follow the opening routes in `twilight/index.html` and the input handlers in `twilight/main.js` to check what actually runs. Update the affected area guide in the same change. Keep unbuilt ideas under `twilight/docs/proposals/`.
- Run `npm test` from `twilight/`. For gameplay changes, build and run the Chrome walkthrough there too. [Release instructions](twilight/docs/release.md) cover the separate brand site.
- Use a merge commit for pull requests (`gh pr merge <number> --merge`).
