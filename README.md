# Liars' Auction

A browser party game for 2 to 8 players, on desktop and mobile.

Each round, one player sees what's in the crate and writes a hint for everyone else. Lying is allowed. The others bid blind, and the richest player at the end wins.

## Features

- **Two modes:** Simple, or Chaos with secret missions, item collections and an all-in final round
- 56 items, 9 cards, random events and a slot machine the buyer spins
- Lie detector, yes-or-no questions, reactions and customizable quick chat
- Viewer mode for streams
- Six languages: English, Ukrainian, German, French, Polish and Chinese

## How to play

The game is invite-only, so you need an invite link from the owner.

1. Open the link and create a room.
2. Share the room link with your friends.
3. Pick the mode, players and rounds, then start.

Keep the host's tab open, because the game runs in it. Press **?** at any time to see the full rules.

## Development

The source is in `src`. Run `build.ps1` to build the game and `serve.ps1` to test it at `http://localhost:8137`.

Players connect directly to the host through [PeerJS](https://peerjs.com), so the host and players may be able to see each other's IP addresses.
