# Ember Clash — Duel of the Twin Forges

[![make.fun bounty](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/17T-ProGimank/makefun-two-player-fighting-game/rank.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/17T-ProGimank/makefun-two-player-fighting-game/reward.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)

An entry for the make.fun bounty [Make the best two-player fighting game](https://make.fun/c/best-two-player-fighting-game-20261129-1200).
Play it with the referral link: https://make.fun/r/m4psg5rh (referral code `m4psg5rh`).

## The game

**Ember Clash** is a complete two-player fighting game on one keyboard, set in
the Twin Forges — a foundry where the ember side meets the frost side. Kess,
the Ember Smith, is fast with a short blade; Rurik, the Frost Breaker, is slow
with a long hammer. Both fighters are original characters drawn from shapes,
no borrowed art or names.

- **Two fighters on one screen**, best of 3 rounds, 60 seconds a round.
  First to 2 round wins takes the duel; a round ends by KO or on time, with
  the healthier fighter taking it.
- **Four moves each, with distinct reach and recovery**: a quick jab, a
  longer kick, a slow heavy (uppercut / overhead slam) and a projectile
  (ember bolt / frost shard) that costs 40 meter. Meter builds as you deal
  and take damage.
- **Block** (hold S / ↓) to chip only 1 damage, **jump** to dodge, **walk**
  to space your opponent. Hits freeze the action for a few frames
  (hitstop), knock the loser back, and burst into sparks; the screen shakes
  on heavy hits.
- **HUD**: health bars, round-win pips, the round timer, and a meter bar for
  each player. Title screen, ROUND / FIGHT! announcements, a K.O. banner
  and a winner screen with instant rematch.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open
http://localhost:8080). No network, no build step — every file the game loads
lives under `game/`.

| | Player 1 — Kess | Player 2 — Rurik |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S | ↓ |
| Jab | F | , |
| Kick | G | . |
| Heavy | H | / |
| Projectile (40 meter) | J | Right Shift |

Enter (or click) starts the fight and rematches after the duel ends.

## How it is built

A hand-written canvas game in plain ES modules, split by job:
`game/src/fighters.js` (fighter data, move tables, state machine),
`game/src/combat.js` (hit resolution, projectiles, sparks, hitstop, rounds),
`game/src/render.js` (stage, vector fighters, HUD, title and end screens),
`game/src/input.js` (two-player keyboard mapping),
`game/src/audio.js` (synthesized Web Audio effects, no audio files),
`game/src/shots.js` (staged screenshot poses) and `game/src/main.js`
(boot and the 60fps loop). `main.ts` hands the game in with the kit's
vendored `vendor/makefun-game.ts`.
