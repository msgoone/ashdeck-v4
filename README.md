# PYREDECK — your 30-card deck is your HP, damage burns it, 12 floors, 48 cards, 3 bosses

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600?utm_source=badge&utm_medium=readme)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/msgoone/ashdeck-v4/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=badge&utm_medium=readme)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/msgoone/ashdeck-v4/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=badge&utm_medium=readme)

A roguelike deckbuilder in a furnace cathedral. There is no health bar:
your 30-card deck **is** your HP. Every point of enemy damage that gets
past your block burns a card out of your deck for the rest of the run —
named, struck through, and counted in the ash ledger. A thin deck hits
harder (ash powers your pyre cards) but dies faster.

## The run

- **12 floors** on a tower map: fights, elites (★), bosses (👑) on floors
  4 / 8 / 12 with a phase-2 intent surge, a shop on floor 5, a forge on 9.
- **48-card pool**, 3 archetypes: pyre (ash scaling), ward (block/thorns),
  thin (draw/combo). Draft 1 of 3 after every win — or skip to stay thin.
- **3 energy**, 5-card hands, telegraphed enemy intent with a live burn
  forecast: `INTENT 14 vs BLOCK 7 → 7 CARDS BURN`.
- **12 relics** with counted triggers, gold economy, un-burning at the
  shop/forge, vulnerable, thorns, powers, S/A/B/C/D rank, seed + best floor.
- Procedural WebAudio, ember particles, screen shake, damage floaters.
  No assets, no network, no build step — static files under `game/`.

## Controls

Click a card or press `1`–`8` to play it · `E` / Enter end turn ·
`R` new run · `M` mute. Hover lifts a card. `?seed=N` fixes the run,
`?shot=hero|boss|draft|shop|win|death` stages screenshot states,
`?sim=100` runs the autopilot fuzz.

## Hand-in

`main.ts` copies `game/` + `screenshots/` to `/output` (or
`MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via the kit's vendored
`buildDossier`. Screenshots are real renders of the game in Chrome.
