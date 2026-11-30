# Ember Clash — Duel of the Twin Forges

[![make.fun bounty](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/17T-ProGimank/makefun-two-player-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/17T-ProGimank/makefun-two-player-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

An entry for the make.fun bounty [Make the best two-player fighting game](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200). Play it with the referral link: https://make.fun/r/m4psg5rh (referral code `m4psg5rh`).

## The game

A two-player fighting game on one keyboard, fought in the Twin Forges — a foundry where fire meets frost. Kess, the Ember Smith, is fast with a short blade and a fire bolt; Rurik, the Frost Breaker, is slow with a long hammer and heavy slams. Matches are best of 3, with 60-second rounds.

Each fighter has four moves with distinct reach and recovery: jab, kick, heavy (Kess's uppercut, Rurik's overhead slam), and a projectile bolt that costs 40 meter. Blocking chips only 1 damage, jumping dodges, and meter builds as you deal and take damage. Hits freeze the action for a few frames (hitstop), burst into sparks, and knock the victim back; heavy hits shake the screen. The HUD shows health bars, round pips, the timer, and both meters. A title screen leads into ROUND / FIGHT! calls, a K.O. or TIME UP finish, a winner screen, and an instant rematch.

Round 2 adds: a VS CPU mode with a mode-select title screen, floating damage numbers on every hit, a combo counter ("2 HITS!" plus total damage), a BOLT READY meter callout when meter reaches 40, and a richer forge stage — hanging chains, an anvil, a molten-metal pour, and drifting embers.

## How to play

| | Player 1 — Kess | Player 2 — Rurik |
| --- | --- | --- |
| Move | A / D | Arrow Left / Arrow Right |
| Jump | W | Arrow Up |
| Block | S | Arrow Down |
| Jab | F | , (Comma) |
| Kick | G | . (Period) |
| Heavy | H | / (Slash) |
| Bolt (needs 40 meter) | J | Right Shift |

Press 1 for 2 players or 2 for VS CPU, and Enter to start or rematch. Clicking a mode button on the title screen also starts the match.

Open `game/index.html` directly in a browser, or run `node serve.ts` and open http://localhost:8080. There is no network use and no build step — plain ES modules and files under `game/`.

## How it is built

- `game/src/fighters.js` — fighter data, move tables, and the fighter state machine.
- `game/src/combat.js` — hit resolution, projectiles, sparks, damage numbers, combos, and rounds.
- `game/src/cpu.js` — the CPU opponent.
- `game/src/render.js` — the stage, vector fighters, HUD, and title/end screens.
- `game/src/input.js` — two-player keyboard input.
- `game/src/audio.js` — synthesized Web Audio sound effects.
- `game/src/shots.js` — staged screenshot poses.
- `game/src/main.js` — boot and the 60fps game loop.
- `main.ts` hands the game in with the kit's vendored `vendor/makefun-game.ts`.
