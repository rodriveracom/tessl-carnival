# Ring Toss

Land rings on the necks of the bottles at the back of the booth.

## How to play

- Move the mouse left and right to aim.
- The power meter on the right swings up and down. Click to throw a ring: the
  fuller the meter, the further back the ring lands.
- You throw one ring at a time, and have 10 rings a round. The round ends when
  the last ring has landed.
- Click again on the game over screen to play another round.

## Scoring

A ring scores when it lands within 14 px of a bottle's neck. Bottles further
back score more:

| Row    | Points |
| ------ | ------ |
| Back   | 30     |
| Middle | 20     |
| Front  | 10     |

A ring that misses every neck scores nothing. Your final score is saved to the
carnival's score board when the round ends.

## Files

- `game.ts`: the game logic (`createState`, `throwRing`, `step`, `power`,
  `landingY`, `bottleAt`) and the `ringToss` entry, the default export the
  midway finds.
- `game.test.ts`: tests for the game logic.
