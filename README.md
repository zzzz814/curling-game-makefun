# Aurora Curling — Stones of the Long Night

[![make.fun](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/zzzz814/curling-game-makefun/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/zzzz814/curling-game-makefun/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

![Two red sweepers guiding a stone toward the house beneath the northern lights](screenshots/1-cover.jpg)

## How to play

Run `node serve.ts` with Node 22.18 or newer, then open [localhost:8080](http://localhost:8080) in desktop Chrome. Everything runs locally. Choose **Club** or **Championship** and click **Play** for a match, or open **Challenge Shots** for a single throw.

You throw red from the left hack. Look for a white stripe on your handles and a dark dot on the yellow skip's handles. The skip starts with the hammer, the last stone of the end. Each team delivers six stones per end, alternating throws. The higher total after four ends wins. Equal totals finish as a draw.

For a first shot, leave curl at zero, aim at the small white button in the center of the rings, and hold the mouse button. **Release near the middle of Draw** at 60% power. The dotted guide predicts an unswept shot up to the first collision. Sweep if it looks short. Brushing keeps the stone moving longer and takes some of the bend out of its path.

| Control | Action |
| --- | --- |
| Move mouse over ice | Aim the initial line |
| ↑ / ↓ | Fine-tune aim |
| A / D or ← / → | Adjust curl upward or downward |
| Hold left mouse button or Space, then release | Charge and throw. The meter cycles if you keep holding. |
| Brush back and forth near the moving stone | Sweep |
| Hold Space while sliding | Maintain a sweep. Wiggle the mouse for full strength. |
| C on the title screen | Open Challenge Shots |
| ↑ / ↓ then Enter in the challenge list | Preview a layout and start the selected shot |
| Enter / N after a challenge | Retry / Next Challenge |
| Esc | Back out to the challenge list, then to the title. Pause or resume a match. |
| P | Pause or resume during play |
| M | Toggle sound |
| Enter | Play, continue after scoring, or start a rematch |

## Challenge Shots

Pick any of six layouts. You get **one red stone** and the usual aim, curl, charge and sweep controls. Preview the medal targets in the bottom right. Once every stone stops, the banner shows your grade and the measurement or result that earned it. Retry the same setup or move to the next challenge. Your last selection, attempts and best grades are saved in this browser's local storage.

| Shot | Gold | Silver | Bronze |
| --- | --- | --- | --- |
| Button Draw | Stop within 23 px of the button center | Within 59 px | In the house |
| Double Takeout | Remove both yellows from play | Remove one | Hit at least one |
| Guard the House | Protect the counting red within 14 px of the guide line | Within 28 px | Within 46 px |
| Freeze | Leave a gap of 2 px or less | Up to 15 px | Up to 46 px |
| Raise | Bump the original red guard within 23 px of center | Within 59 px | Into the house |
| Hammer Draw | Beat yellow within 23 px of center | Beat yellow | Finish in the house |

The highest qualifying grade counts. Otherwise the shot is a **Miss**. A guard must stop fully past the hog line and short of the rings, in the shaded lane. Both stones must stay in the house for a freeze. Hammer Draw requires a clean path without touching yellow. Distances use the game's 1280 × 720 ice coordinates at every screen size.

## Strategy and scoring

- **Guard** the route to the house with a stone just beyond the far red hog line. An untouched delivery must cross that line completely to stay in play.
- **Draw** into the rings or freeze against another stone. A stone touching the outside of the blue ring still counts as in the house.
- **Take out** an opponent by hitting it with extra weight. The angle of contact controls the roll after impact. Stones that touch a side or pass completely beyond the back line leave play.
- Only the team closest to the button scores. It gets one point for each stone in the house closer than the other team's best. The other team takes the next hammer. A blank end leaves the hammer where it was.

The final table counts each opposing stone removed as one takeout. House finishes and closest distance use the delivered stone's position when the shot settles, even if it's knocked out later. Only stones that stay in play qualify. A blank end gives neither team an end win.

## Features

- Full-sheet overhead view, shimmering aurora, drifting snow, alpine skyline, pebbled ice, rotating granite stones, animated sweepers and polished brush tracks.
- Fixed-step physics at 120 Hz, speed-dependent curl, friction, spin and stone-to-stone momentum transfer.
- A skip that simulates guards, draws, freezes and takeouts, with different aiming accuracy at each difficulty.
- End-by-end scorecard, stone inventory, hammer display, measuring rings, last-shot recap and match results.
- Six Challenge Shots with fixed layouts, measured grades and personal bests on the challenge list.
- Locally synthesized ice rumble, granite clacks, brush swishes, crowd cheers and clicks using Web Audio.

## Tests and captures

Run `node tests/logic-test.mjs` to check physics, scoring, a complete match, all four challenge grades and a playable Gold throw on each layout. The game uses static ES modules with no install or build step.

The four still scenes in [shots.json](shots.json) use `?shot=cover&seed=1`, `?shot=play&seed=1`, `?shot=sweep&seed=1` and `?shot=score&seed=1`. Open the root URL without a query to return to live play.

Run `MAKEFUN_OUTPUT_DIR=out node main.ts` to package the game, screenshots and dossier.
