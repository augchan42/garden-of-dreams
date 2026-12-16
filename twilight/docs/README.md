# Web game index

Start at [the opening buttons](../index.html). [main.js](../main.js) routes input and advances the game. Each guide below has an entrance, a return path, a playtest and links to the implementation.

The Scholar appears when you walk. Open the book or press V to [switch travelers or use first person](../README.md).

The **Home** button beside the book or H returns to these four choices. The [Home and music walkthrough](../home-walk.mjs) checks which discoveries survive and how to stop a chapter replay.

## Playable areas

| Area | Opening route | What to try |
| --- | --- | --- |
| [Grand View Garden · 大觀園](areas/garden.md) | Follow the path | Play three chimes and wait for the flute. |
| [The island · 莊子](areas/island.md) | Sail in a gourd | Change the order of the three wind notes. |
| [Fox Spirit Night Market · 狐仙夜市](areas/market.md) | Visit the fox market | Make three trades and listen to the musician. |
| [Dragon King’s Crystal Palace · 東海龍宮](areas/palace.md) | Dive to the palace | Write four beats and follow the Dragon King to the banquet. |

## Decisions and future work

- [ADR-001 · Literary worlds](adr/ADR-001-literary-worlds.md) records why the garden connects these places and how to add one.
- [ADR-002 · Travelers and camera](adr/ADR-002-travelers.md) covers the three presets, close views and the walking position.
- [Proposals](proposals/README.md) holds the unbuilt ideas. A proposal carries no release commitment.
- [Dialogue and timing](dialogue.md) explains the Mandarin recordings, wordless voices and bilingual captions.
- [Controls, build and sound credits](../README.md) and [shipping a web build](release.md) cover the shared game.

## Keeping this index current

Change the relevant guide when a player action, a source file or a test changes. To add a route, give its opening button a unique `data-world` value, add `areas/<value>.md` and link it here with its button text. Move the description out of proposals when it ships. Record a new ADR when the reasoning or design constraints change.

Run `node --test docs.test.js` from `twilight/` to check the routes, index and local links. This also runs in `npm test`. The check catches missing files and changed labels. Play through the guide to check its descriptions.
