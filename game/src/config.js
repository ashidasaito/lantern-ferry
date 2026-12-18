// Lantern Ferry: shared tuning and the four suits.
// A suit is told apart by shape, colour and name, never by text alone.
export const SUITS = [
  { id: "ember", name: "Ember", glyph: "▲", color: "#ff5a3c", dark: "#8f1f0e",
    effect: "Burn: damage half its value, rounded up" },
  { id: "tide", name: "Tide", glyph: "●", color: "#2ea8ff", dark: "#0b4f7c",
    effect: "Mend: heal half its value, rounded up" },
  { id: "reed", name: "Reed", glyph: "◆", color: "#35d07f", dark: "#0e5c34",
    effect: "Gather: gain oil and score its value" },
  { id: "stone", name: "Stone", glyph: "■", color: "#ffb52e", dark: "#7c4d05",
    effect: "Ward: shield half its value, rounded up" },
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

export function suitOf(card) {
  return SUITS.find((s) => s.id === card.suit);
}

export function costOf(card) {
  return Math.ceil(card.value / 3);
}

export function cardName(card) {
  return suitOf(card).name + " " + card.value;
}
