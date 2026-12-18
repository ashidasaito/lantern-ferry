// Lantern Ferry: shared tuning and the four suits.
// A suit is told apart by shape, colour and name, never by text alone.
export const SUITS = [
  { id: "ember", name: "Ember", glyph: "▲", color: "#ff5a3c", dark: "#8f1f0e",
    effect: "Burn: damage half value" },
  { id: "tide", name: "Tide", glyph: "●", color: "#2ea8ff", dark: "#0b4f7c",
    effect: "Mend: heal half value" },
  { id: "reed", name: "Reed", glyph: "◆", color: "#35d07f", dark: "#0e5c34",
    effect: "Gather: oil, double score" },
  { id: "stone", name: "Stone", glyph: "■", color: "#ffb52e", dark: "#7c4d05",
    effect: "Ward: shield half value" },
];

export const TUNING = {
  life: 20,
  handSize: 5,
  riverSize: 3,
  startOil: 4,
  oilPerTurn: 2,
  oilCap: 8,
  discardOil: 2,
  surgeDamage: 3,
  crossingDamage: 4,
  crossingsToWin: 3,
  maxValue: 10,
};

// The river itself changes every round. One suit is favoured by the
// night's fate, so the best play this round is rarely the best next round.
export const FATES = [
  { suit: "ember", name: "EMBERWIND", text: "Ember burns +2 tonight" },
  { suit: "tide", name: "MOONFLOOD", text: "Tide mends +2 tonight" },
  { suit: "reed", name: "REEDMARKET", text: "Reed gathers +1 oil, +4 score" },
  { suit: "stone", name: "STONEBANK", text: "Stone wards +2 tonight" },
];

export function fateOf(state) {
  return FATES[(state.round - 1) % FATES.length];
}

export function suitOf(card) {
  return SUITS.find((s) => s.id === card.suit);
}

export function costOf(card) {
  return Math.ceil(card.value / 3);
}

export function cardName(card) {
  return suitOf(card).name + " " + card.value;
}
