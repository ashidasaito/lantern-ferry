// Deck building and shuffling. One 40 card deck: four suits, values 1 to 10.
import { SUITS, TUNING } from "./config.js";

export function buildDeck() {
  const cards = [];
  for (const suit of SUITS) {
    for (let value = 1; value <= TUNING.maxValue; value += 1) {
      cards.push({ id: suit.id + "-" + value, suit: suit.id, value });
    }
  }
  return cards;
}

// Small seeded generator so a match can be replayed and tested exactly.
export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function shuffle(cards, rng) {
  const out = cards.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const held = out[i];
    out[i] = out[j];
    out[j] = held;
  }
  return out;
}

export function cardById(id) {
  const split = id.lastIndexOf("-");
  return { id, suit: id.slice(0, split), value: Number(id.slice(split + 1)) };
}
