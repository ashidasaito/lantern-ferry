// The Ferryman. His next card is shown face up as his intent, so his
// choices can be read and countered: capture his suit first, ward up
// before a big Ember lands, or race him to the third crossing.
import { previewPlay } from "./state.js";
import { costOf } from "./config.js";

export function scoreChoice(state, index) {
  const card = state.foe.hand[index];
  const plan = previewPlay(state, state.foe, state.player, card);
  if (!plan.affordable) return -100 + card.value;
  let score = plan.damage * 3 + plan.scoreGain;
  score += plan.heal * (state.foe.life <= 8 ? 3 : 1);
  score += plan.shield * (state.player.bank.length >= 2 ? 2 : 1);
  score += plan.oilGain * 2;
  if (plan.capture) score += 6 + plan.capture.value;
  if (plan.surge) score += 8;
  if (plan.crossing) score += 14;
  if (plan.lethal) score += 100;
  // He saves his biggest Ember unless it captures or finishes you.
  if (card.suit === "ember" && card.value >= 9 && !plan.capture && !plan.lethal) {
    score -= 5;
  }
  score -= costOf(card);
  return score;
}

export function chooseFoeCard(state) {
  let best = 0;
  let bestScore = -Infinity;
  state.foe.hand.forEach((card, index) => {
    const score = scoreChoice(state, index);
    if (score > bestScore) { bestScore = score; best = index; }
  });
  const card = state.foe.hand[best];
  const plan = previewPlay(state, state.foe, state.player, card);
  return { index: best, card, plan, discard: !plan.affordable };
}

// One plain sentence naming the counter, shown under his intent card.
export function counterHint(state, intent) {
  if (!intent || !intent.card) return "";
  const card = intent.card;
  if (intent.discard) return "He cannot afford it. Press your lead now.";
  if (intent.plan.lethal) return "That play ends you. Ward with Stone or finish him first.";
  if (intent.plan.capture) {
    return "He wants the river " + card.suit + ". Capture it before he does.";
  }
  if (card.suit === "ember") return "Burn incoming. A Stone ward blunts it.";
  if (card.suit === "tide") return "He mends. Burst him down before he recovers.";
  if (card.suit === "reed") return "He gathers oil and score. Race his crossings.";
  return "He wards up. Surge pairs punch through shield.";
}
