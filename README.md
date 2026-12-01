# Lumen Rush

[![Bounty](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Rank](https://make.fun/badge/best-arcade-game-20261201-2000/Mulyana01/arcade-game-entry/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Reward](https://make.fun/badge/best-arcade-game-20261201-2000/Mulyana01/arcade-game-entry/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

Entry for the make.fun bounty **[\"Make the best arcade game\"](https://make.fun/bounty/best-arcade-game-20261201-2000)**.

Steer Lumen, a small glowing light sprite, around a dark neon arena collecting drifting light orbs while dodging shadow blobs. Each orb scores points, combos build a multiplier, golden orbs are worth 5x, and every wave brings more and faster shadows. Three lives — lose them all and the game is over.

## How to play

- **Move:** WASD / arrow keys, or follow the mouse
- **Dash:** Space — a brief speed burst with a shield (cooldown meter)
- **Start / restart:** Enter, R, or click
- **Score:** orbs = 10 pts x combo multiplier; golden orbs = 5x

## Run it

```sh
node serve.ts
```

Then open the printed URL in a browser. No build step, no external assets — all art is drawn procedurally on canvas, all sound is synthesized with WebAudio.
