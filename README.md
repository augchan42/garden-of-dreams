# Garden of Dreams · 大觀園

**[Play Garden of Dreams at twilight](https://8bitoracle.com/garden-of-dreams-play/twilight-v1/index.html)**

Walk through Grand View Garden from *Dream of the Red Chamber*. Choose **Follow the path** for a 95-second guided walk, or use **WASD** to move, drag to look around, and press **E** to interact. On a touchscreen, walk with your left thumb and look around with your right. At the bamboo grove, play three notes on the chimes and wait for the flute.

Choose **Sail in a gourd** for an island journey drawn from the first two Inner Chapters of the *Zhuangzi*. Rest beneath the crooked tree to fly as a butterfly. Play all three hollows in the stone and follow the wind. Your notes become part of the music.

Choose **Visit the fox market** to trade with three foxes. Visit the capybaras, hear the music your trades made and join a red panda for tea above the roofs.

Choose **Dive to the palace** to meet the Dragon King. Wake Pearl in her shell, feed a carp and give the turtle orchestra four beats. You can also dive from the moon bridge with **P**.

[![The path from the pavilion across the lotus pond](twilight/comparison/desktop.jpg)](https://8bitoracle.com/garden-of-dreams-play/twilight-v1/index.html)

## Develop the Three.js garden

Start with the [web game index](twilight/docs/README.md) for playable areas, design decisions and proposals. The active project is in [twilight/](twilight/). It runs in a WebGL 2 browser and generates its scenery and sound locally. Use Node.js 22. For a small checkout that skips the archived art assets, start with these commands.

```sh
GIT_LFS_SKIP_SMUDGE=1 git clone --filter=blob:none --sparse https://github.com/augchan42/garden-of-dreams.git
cd garden-of-dreams
git sparse-checkout set twilight
```

From the repository root, run the following commands.

```sh
cd twilight
npm ci
npm run dev
```

Run `npm test` to check the paths and score, `npm run smoke` with Chrome installed to test the walk, and `npm run build` to create the web build and a standalone offline file at `dist/Garden of Dreams.html`. See the [controls and build notes](twilight/README.md) for details.

## Godot archive

The [Godot case study](docs/godot-case-study.md) records where the earlier approach failed, compares the views, and lists material worth reusing. The [archive tag](https://github.com/augchan42/garden-of-dreams/tree/archive/godot-case-study) preserves the project before the switch. The Godot and Blender files remain at their original paths for recovery and reference.
