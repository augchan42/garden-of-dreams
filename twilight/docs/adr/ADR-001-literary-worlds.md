# ADR-001 · Connect literary worlds through Grand View Garden

**Accepted on 15 December 2026 for the Three.js web game**

## Context

Grand View Garden in *Dream of the Red Chamber* gives the walk its setting. The flower mound, lost kite and lock tell stories about the people who lived here. The first two Inner Chapters of the *Zhuangzi* gave us a different kind of play. A visitor can sail in a gourd, become a butterfly and play the wind through stone.

A market of fox spirits gives the visitor someone to talk to. For the first time, the music can change according to what the visitor says to several different people.

## Decision

Keep [Grand View Garden](../areas/garden.md) as home. Give each additional area an entrance that belongs to the garden, an opening shortcut and a way back. Let players finish the original walk without taking a detour. Preserve their place and whether they were walking or following the guide. Keep interactions usable with a keyboard, pointer or touchscreen.

Returning from a detour resumes the walk. Choosing **Home** ends the current route and opens the four destinations at the pavilion. Keep the same book, market trades, traveler and sound setting so that switching routes never requires a page reload. A chapter piece plays once. The player can stop it from the book without muting the background score.

Use a different player action to explore each source. The gourd takes visitors to [the island](../areas/island.md) to fly and play notes. The bamboo gate takes them to [Fox Spirit Night Market](../areas/market.md) to bargain. Treat the market as an original story inspired by Pu Songling’s *Strange Tales from a Chinese Studio* (聊齋誌異). Say which details we invented, particularly in the book. Keep the midnight hour inside the story so the gate works all day.

Make the market home to fox merchants, a pair of capybaras in a citrus bath and red pandas who run a teahouse. A paper lantern grows feet and follows the visitor. The three trades supply the music for a player with nine shadows. Keep the capybara visit optional so a visitor can hear a new arrangement without repeating the bath. The red panda pours the second cup on the floating terrace. These animals and their roles are our own inventions.

Enter the [Dragon King’s Crystal Palace](../areas/palace.md) through the reflection at the moon bridge. Keep the pebble and crane available there as a separate choice. Chapter 3 of *Journey to the West* gives us the bell and drum that summon the other kings. The visitor writes a four-beat signal for a turtle orchestra. A rest is a choice, so even four rests lead to the banquet. Keep the shell and carp optional. Use the same sequence of beats for the music, animation and replay in the book.

Share the renderer, controls, notes and audio mixer. Give each area its own local state, scenery and musical phrases. Carry the garden melody into new arrangements. A seal in the book can replay a discovery after the visitor returns. Keep the standalone game playable offline. Use original or separately cleared music with documented sources. Roblox audio asset IDs have no role in the web build.

## Other areas considered

The next proposed areas are the Mouse Wedding, the Painted Wall and Peach Blossom Spring, in that order. The Immortal Peach Banquet is another possible *Journey to the West* area. The [proposal list](../proposals/README.md) records the entrances, actions and musical ideas. These remain proposals. A visitor should be able to choose an area in any order.

## Alternatives and consequences

A single guided sequence would make each new story lengthen the garden walk. Separate games would lose the return to the pond and the shared book. Optional trips require explicit handling of interrupted walks, book pauses, sound changes and returns. Each area guide includes a test for those transitions.

The opening screen and the book have limited space on phones. Check portrait and short landscape screens as the list grows. If more buttons obscure the garden, revisit the selector before adding another row. Keep current controls and file locations in [the index and guides](../README.md) so this record can preserve the reasons for the decision.
