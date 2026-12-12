[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/reonakisaragi4-bot/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/reonakisaragi4-bot/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# Giltspire

A complete original roguelike deckbuilder that plays offline in a desktop
browser, built from plain static files — no build step, no network requests,
no libraries.

You are a coin-smith climbing the Giltspire, a tower where gold is struck
from ember and soot. Your deck is your hammer: ten cards to start, a new
one after every fight, and a choice of rooms at every landing. Enemies show
their intent before they strike, so every turn is a small puzzle — spend
your three energy well, or the Warden at the top will spend it for you.

## How to play

- **Click a card, then click an enemy** — attack and debuff cards need a
  target; Guard and skill cards play at once
- **1–7** — play the card in that hand slot
- **Space / Enter** — end your turn; the enemies act on their shown intents
- **D** — view your deck
- **M** — mute sound
- **Right-click** — cancel a selected card

## The loop

Pick a room on the map → fight with the cards in your hand → take a new
card and gold from the fallen → rest to heal or smith a card sharper, or
open a gilded cache for gold and a relic → climb on, until the Gilt
Warden falls and the run is won. Lose all your health and the deck
scatters down the stairs.

## Cards, enemies and rooms

- **16 cards to earn**: heavy blows, twin cuts, cinder bursts that splash,
  piercing strikes that ignore Block, guards, mends, draws, Strength,
  Weak and Vulnerable — plus Rally and Aegis powers that shape every turn
  after they are played
- **6 enemies with readable intents**: Soot Imps, Ember Wisps, Rust
  Hounds, Tarnished Knights, Cinder Brutes, and the boss, the Gilt
  Warden, each with its own moves — attacks, Blocks, Strength buffs and
  hexes
- **5 room kinds on a branching map**: fights, an elite, rest landings,
  a treasure cache, and the boss at the top; the road ahead is always
  visible
- **3 relics**: the Gilded Charm (+8 max HP), the Soot Lantern (an extra
  card on turn one) and the Whetstone Relic (Strikes deal +2 damage)

## Run it

```
node serve.ts
```

Then open http://localhost:8080 — the game is `game/`, served as static
files. `main.ts` (Node 22, standard library only) hands the entry in: it
copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` there with the vendored make.fun library.

## Screenshots

The four screenshots under `screenshots/` are real renders of the game's
own code, taken in desktop Chrome from the deterministic states the game
serves at `?shot=start|play|map|end&seed=1` (see `shots.json`): the title
screen, a mid-fight turn with a Strike and a Guard already played, the
branching map after the first room is cleared, and the victory screen
after the Gilt Warden falls.

## Files

- `game/index.html` — the page; loads the stylesheet and the game modules
- `game/style.css` — page chrome around the canvas
- `game/src/config.js` — tuning, palette, card pool, enemies and map table
- `game/src/random.js` — seeded random numbers (mulberry32)
- `game/src/cards.js` — the card catalogue, deck helpers and upgrades
- `game/src/enemies.js` — enemies, intents and encounters
- `game/src/map.js` — the branching room map
- `game/src/audio.js` — synthesised Web Audio sounds, no audio files
- `game/src/input.js` — keyboard and mouse input
- `game/src/render.js` — canvas drawing: cards, enemies, map, HUD
- `game/src/shots.js` — deterministic screenshot states
- `game/src/main.js` — game state, combat rules and the run flow
- `main.ts` — the make.fun entrypoint (Node 22, standard library only)
- `vendor/makefun-game.ts` — the kit's dossier library, copied unchanged

Built as an entry for the make.fun bounty
[Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

Play it with my referral link: https://make.fun/r/cdrpe06y
