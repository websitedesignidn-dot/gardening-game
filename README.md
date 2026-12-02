# gardening-game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/websitedesignidn-dot/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/websitedesignidn-dot/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Taman Mentari — an original 2D gardening game on canvas: plant seeds, water with a watering can, harvest when ripe, and end the day to change seasons. Three crops with different harvest schedules (Carrot 2 days, Tomato 3 days, Pumpkin 5 days), seasonal bonuses, soil moisture that carries between days, and a seed/harvest inventory.

## Run it

```sh
node serve.ts        # lalu buka http://localhost:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=6znvc008&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>

## How to play

- Click an empty plot to plant the selected seed, click a plant to water it, click a ripe plant to harvest.
- `1` / `2` / `3` select Carrot / Tomato / Pumpkin seeds; `W` waters the selected plot; arrow keys select a plot; `Spasi` plants/waters/harvests the selected plot; `E` ends the day; `R` restarts.
- Each crop has its own harvest schedule and a bonus in its season: Carrot in Spring, Tomato in Summer, Pumpkin in Autumn. Moist soil makes plants grow overnight; Winter needs wetter soil.
- Coins from harvests buy more seeds (the `+` button on a seed card).
- `main.ts` (Node 22, stdlib only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
