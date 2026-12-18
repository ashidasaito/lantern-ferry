# Lantern Ferry

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/ashidasaito/lantern-ferry/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/ashidasaito/lantern-ferry/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

A card duel on a night river, built for the make.fun bounty
[Make the best card game](https://make.fun/c/best-card-game-20261218-0000).

You face the Ferryman across the table. His next card is always face up,
so every hand is a decision: capture the river card he wants, ward up
before his Ember lands, or race him to the third crossing.

## How it plays

- Four suits told apart by shape and colour: Ember burns, Tide mends,
  Reed gathers oil and score, Stone wards.
- Match a river card's suit to capture it for score.
- Bank a pair of equal values for a SURGE. Every third card of one suit
  banked makes a CROSSING. First to three crossings, or last lantern
  standing at 20 life, wins.
- The river favours a new suit every round (Emberwind, Moonflood,
  Reedmarket, Stonebank), boosting that suit for both sides, and
  chaining captures or combos builds a streak worth bonus score.
- Cards cost lantern oil. Burn a card you cannot afford for more oil.
- Mouse or keyboard: keys 1 to 5 select, Enter plays, X burns, H shows
  the rules, M mutes, Space starts a new match.

## Run it

Static files, no build step and no network. Serve the game folder with
any static server, or open it through the included helper:

    node serve.ts

Then open http://localhost:8080 in a desktop browser.

Hand in with `MAKEFUN_OUTPUT_DIR=out node main.ts`, which copies game/
and screenshots/ and writes dossier.json with the kit library.

MIT licensed. Original idea, names and art.
