# Ember Clash — Duel of the Twin Forges

[![make.fun bounty](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/17T-ProGimank/makefun-two-player-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/17T-ProGimank/makefun-two-player-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

An entry for the make.fun bounty [Make the best two-player fighting game](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200).
Play it with the referral link: https://make.fun/r/m4psg5rh (referral code `m4psg5rh`).

## The game

Ember Clash is a two-player fighting game on one keyboard, fought in the
Twin Forges. Kess the Ember Smith is fast, with a short blade and a fire
bolt; Rurik the Frost Breaker is slow, with a long hammer and a heavy slam.
Best of 3 rounds, 60 seconds a round. Each fighter has four moves — jab,
kick, heavy and a bolt projectile — with distinct reach and recovery, so a
match-up you can learn rewards reading your opponent.

Block chips only 1 damage, jump dodges, and meter builds as you deal and
take damage. A bolt costs 40 meter. Hits freeze the action for a few frames
(hitstop), burst into sparks and shake the screen on heavy hits. The HUD
shows both health bars, round pips, the timer and both meters, and the game
runs through a title screen, ROUND / FIGHT! announcements, K.O., a winner
screen and instant rematch.

Round 2 added a VS CPU mode with a mode-select title screen, floating damage
numbers on every hit, a combo counter ("2 HITS!" plus total damage), a BOLT
READY meter callout, and a richer forge stage with hanging chains, an anvil,
a molten-metal pour and drifting embers.

Round 3 adds three more things. Four selectable stages: the Twin Forges,
the Neon Night Market, the Rooftop Rumble and the Duel Dojo — each with its
own sky, floor and drifting particles. Super moves at full meter: with 100
meter, a bolt becomes FORGE FURY (Kess) or FROST NOVA (Rurik), dealing 24
damage and breaking straight through a normal bolt. And a CPU difficulty
select — Easy, Normal or Hard — so the VS CPU mode can be a warm-up or a
real fight.

## How to play

Open `game/index.html` in a desktop browser, or run `node serve.ts` and open
http://localhost:8080. No network, no build step — every file the game loads
sits under `game/`.

| Key | Action |
| --- | --- |
| A / D | Player 1 move |
| W | Player 1 jump |
| S | Player 1 block |
| F | Player 1 jab |
| G | Player 1 kick |
| H | Player 1 heavy uppercut |
| J | Player 1 ember bolt (40 meter; 100 meter = FORGE FURY super) |
| ← / → | Player 2 move |
| ↑ | Player 2 jump |
| ↓ | Player 2 block |
| , | Player 2 jab |
| . | Player 2 kick |
| / | Player 2 heavy slam |
| Right Shift | Player 2 frost shard (40 meter; 100 meter = FROST NOVA super) |
| 1 | 2 players mode |
| 2 | VS CPU mode |
| 3 / 4 / 5 / 6 | Stage: Twin Forges / Neon Night Market / Rooftop Rumble / Duel Dojo |
| 7 / 8 / 9 | CPU difficulty: Easy / Normal / Hard |
| Enter | Start / rematch |

Clicking the mode buttons, difficulty buttons and stage strip on the title
screen works too.

## How it is built

Plain ES modules on a 2D canvas, no build step and no libraries — every
fighter, spark and floorboard is drawn from shapes, and every sound is
synthesized with Web Audio.

- `fighters.js` — fighter data, move tables and the state machine.
- `combat.js` — hit resolution, projectiles, sparks, damage numbers, combos,
  super bolts and rounds.
- `cpu.js` — the CPU opponent, with Easy / Normal / Hard difficulty.
- `render.js` — stage rendering (all four stages), vector fighters, HUD,
  title and end screens.
- `input.js` — two-player keyboard input.
- `audio.js` — synthesized Web Audio sounds, including the super fanfare.
- `shots.js` — staged screenshot poses.
- `main.js` — boot and the 60fps loop.

`main.ts` hands the game in with the kit's vendored `vendor/makefun-game.ts`.
