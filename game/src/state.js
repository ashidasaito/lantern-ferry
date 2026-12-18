// Match state and every rule that changes it. Pure logic, no DOM,
// so the same code runs in the browser and in the headless tests.
import { TUNING, costOf, cardName, fateOf } from "./config.js";
import { buildDeck, shuffle, makeRng, cardById } from "./deck.js";

export function newSide() {
  return {
    life: TUNING.life, shield: 0, oil: TUNING.startOil,
    score: 0, crossings: 0, streak: 0, hand: [], bank: [],
  };
}

export function newMatch(seed) {
  const rng = makeRng(seed || 20261218);
  const state = {
    seed: seed || 20261218, rng, round: 1, turn: "player",
    deck: shuffle(buildDeck(), rng), river: [], discardPile: [],
    player: newSide(), foe: newSide(),
    log: [], banner: "", over: null, lastPlay: null,
  };
  for (let i = 0; i < TUNING.riverSize; i += 1) state.river.push(state.deck.pop());
  drawUpTo(state, state.player);
  drawUpTo(state, state.foe);
  say(state, "The ferry bell rings. Capture river cards by matching their suit.");
  return state;
}

export function say(state, text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 6);
  state.banner = text;
}

export function drawUpTo(state, side) {
  while (side.hand.length < TUNING.handSize && state.deck.length > 0) {
    side.hand.push(state.deck.pop());
  }
}

export function refillRiver(state) {
  while (state.river.length < TUNING.riverSize && state.deck.length > 0) {
    state.river.push(state.deck.pop());
  }
}

// What playing this card would do right now. The table shows this preview
// before you commit, and the Ferryman scores his choices with it too.
export function previewPlay(state, side, foe, card) {
  const half = Math.ceil(card.value / 2);
  const capture = bestCapture(state, card);
  const last = side.bank[side.bank.length - 1];
  const surge = Boolean(last && last.value === card.value);
  const suitCount = side.bank.filter((c) => c.suit === card.suit).length;
  const crossing = (suitCount + 1) % 3 === 0;
  const out = {
    cost: costOf(card), affordable: side.oil >= costOf(card),
    capture, surge, crossing, damage: 0, heal: 0, shield: 0,
    oilGain: 0, scoreGain: card.value,
  };
  if (card.suit === "ember") out.damage += half;
  if (card.suit === "tide") out.heal += half;
  if (card.suit === "reed") { out.oilGain += 2; out.scoreGain += card.value; }
  if (card.suit === "stone") out.shield += half;
  // Tonight's fate favours one suit for both sides of the table.
  out.fate = fateOf(state).suit === card.suit;
  if (out.fate && card.suit === "ember") out.damage += 2;
  if (out.fate && card.suit === "tide") out.heal += 2;
  if (out.fate && card.suit === "reed") { out.oilGain += 1; out.scoreGain += 4; }
  if (out.fate && card.suit === "stone") out.shield += 2;
  if (capture) out.scoreGain += capture.value;
  if (surge) out.damage += TUNING.surgeDamage;
  if (crossing) out.damage += TUNING.crossingDamage;
  // Chaining captures and combos builds a lantern streak worth bonus score.
  out.combo = Boolean(capture || surge || crossing);
  out.streakAfter = out.combo ? (side.streak || 0) + 1 : 0;
  if (out.streakAfter >= 2) out.scoreGain += out.streakAfter * 2;
  out.lethal = foe.life + foe.shield <= out.damage;
  return out;
}

export function bestCapture(state, card) {
  let best = null;
  for (const riverCard of state.river) {
    if (riverCard.suit === card.suit && (!best || riverCard.value > best.value)) {
      best = riverCard;
    }
  }
  return best;
}

function hurt(side, amount) {
  const blocked = Math.min(side.shield, amount);
  side.shield -= blocked;
  side.life -= amount - blocked;
  return { blocked, dealt: amount - blocked };
}

// Play one card for a side. Returns a report the table animates from.
export function playCard(state, who, handIndex) {
  const side = state[who];
  const foe = who === "player" ? state.foe : state.player;
  const card = side.hand[handIndex];
  if (!card || state.over) return null;
  const plan = previewPlay(state, side, foe, card);
  if (!plan.affordable) return null;
  side.hand.splice(handIndex, 1);
  side.oil -= plan.cost;
  side.bank.push(card);
  const notes = [];
  if (plan.capture) {
    state.river = state.river.filter((c) => c.id !== plan.capture.id);
    state.discardPile.push(plan.capture);
    notes.push("captured " + cardName(plan.capture) + " from the river");
  }
  let hit = { blocked: 0, dealt: 0 };
  if (plan.damage > 0) hit = hurt(foe, plan.damage);
  if (plan.heal > 0) side.life = Math.min(TUNING.life, side.life + plan.heal);
  if (plan.shield > 0) side.shield += plan.shield;
  if (plan.oilGain > 0) side.oil = Math.min(TUNING.oilCap, side.oil + plan.oilGain);
  side.score += plan.scoreGain;
  side.streak = plan.streakAfter;
  if (plan.fate) notes.push("the river favours it");
  if (plan.streakAfter >= 2) notes.push("streak x" + plan.streakAfter);
  if (plan.surge) notes.push("SURGE pair of " + card.value + "s");
  if (plan.crossing) {
    side.crossings += 1;
    notes.push("CROSSING " + side.crossings + " of " + TUNING.crossingsToWin);
  }
  const whoName = who === "player" ? "You play" : "Ferryman plays";
  let text = whoName + " " + cardName(card) + ".";
  if (notes.length) text += " " + notes.join(", ") + ".";
  if (hit.dealt > 0) text += " " + hit.dealt + " damage lands.";
  if (hit.blocked > 0) text += " " + hit.blocked + " blocked by ward.";
  say(state, text);
  state.lastPlay = { who, card, plan, hit };
  refillRiver(state);
  settle(state);
  return state.lastPlay;
}

// Discarding is a real choice: trade a card you cannot afford for oil.
export function discardCard(state, who, handIndex) {
  const side = state[who];
  const card = side.hand[handIndex];
  if (!card || state.over) return null;
  side.hand.splice(handIndex, 1);
  state.discardPile.push(card);
  side.oil = Math.min(TUNING.oilCap, side.oil + TUNING.discardOil);
  say(state, (who === "player" ? "You burn " : "Ferryman burns ")
    + cardName(card) + " for " + TUNING.discardOil + " lantern oil.");
  state.lastPlay = { who, card, discarded: true };
  return state.lastPlay;
}

export function endTurn(state, who) {
  const side = state[who];
  drawUpTo(state, side);
  refillRiver(state);
  side.oil = Math.min(TUNING.oilCap, side.oil + TUNING.oilPerTurn);
  if (who === "foe") state.round += 1;
  state.turn = who === "player" ? "foe" : "player";
  settle(state);
}

export function settle(state) {
  if (state.over) return state.over;
  const p = state.player;
  const f = state.foe;
  if (f.life <= 0 || p.crossings >= TUNING.crossingsToWin) state.over = "win";
  else if (p.life <= 0 || f.crossings >= TUNING.crossingsToWin) state.over = "loss";
  else if (state.deck.length === 0 && p.hand.length === 0 && f.hand.length === 0) {
    state.over = p.score >= f.score ? "win" : "loss";
  }
  if (state.over === "win") say(state, "The far bank lights up. You cross first.");
  if (state.over === "loss") say(state, "The lantern gutters out. The Ferryman keeps the river.");
  return state.over;
}

// A fixed, readable table for screenshots and for the how-to-play demo.
// Every card here is a real card in a real state, rendered by the same code.
export function showcaseState(kind) {
  const state = newMatch(20261218);
  const take = (ids) => ids.map(cardById);
  state.player.hand = take(["ember-9", "tide-7", "reed-5", "stone-10", "ember-3"]);
  state.foe.hand = take(["tide-8", "stone-6", "stone-4", "reed-8", "tide-2"]);
  state.river = take(["ember-6", "tide-4", "reed-9"]);
  state.player.bank = take(["stone-3", "tide-9"]);
  state.foe.bank = take(["ember-4", "ember-7"]);
  state.player.life = 17; state.player.shield = 2; state.player.oil = 6;
  state.player.score = 41; state.player.crossings = 1;
  state.foe.life = 13; state.foe.shield = 0; state.foe.oil = 5;
  state.foe.score = 36; state.foe.crossings = 1;
  state.round = 6;
  state.player.streak = 2;
  state.foe.streak = 1;
  state.deck = state.deck.slice(0, 14);
  say(state, "MOONFLOOD: Tide mends +2. Play Ember 9 for a SURGE, or ride the flood.");
  if (kind === "win") {
    state.foe.life = 0; state.player.crossings = 3; state.player.score = 68;
    state.over = "win";
    say(state, "Third crossing made. The far bank lights up, you cross first.");
  }
  if (kind === "loss") {
    state.player.life = 0; state.foe.crossings = 3; state.foe.score = 71;
    state.over = "loss";
    say(state, "The Ferryman makes his third crossing. The lantern gutters out.");
  }
  return state;
}
