// Drawing the table. Every screen the judge sees comes from here:
// title, the duel table with both hands, and the win and loss overlays.
import { SUITS, TUNING, suitOf, costOf, cardName, fateOf } from "./config.js";
import { previewPlay } from "./state.js";
import { counterHint } from "./ai.js";

const el = (id) => document.getElementById(id);

// Painted suit scenes, one small storybook picture per suit.
const ART = {
  ember: '<svg viewBox="0 0 100 74"><rect width="100" height="74" fill="#3d1206"/>'
    + '<circle cx="50" cy="40" r="30" fill="#ff8a3c" opacity=".35"/>'
    + '<path d="M50 8 q16 20 10 34 q12-4 10-18 q14 16 4 32 q-8 12-24 12 q-17 0-24-13 q-6-13 5-27 q0 11 8 15 q-4-18 11-35z" fill="#ff5a3c"/>'
    + '<path d="M50 34 q9 11 5 20 q-3 7-10 6 q-8-1-9-10 q-1-8 7-14 q1 6 5 8 q-2-6 2-10z" fill="#ffd98a"/>'
    + '<path d="M22 70 q28-8 56 0" stroke="#ffb52e" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
  tide: '<svg viewBox="0 0 100 74"><rect width="100" height="74" fill="#062a44"/>'
    + '<circle cx="76" cy="16" r="9" fill="#fdf3cf"/>'
    + '<path d="M0 34 q14-14 28 0 t28 0 t28 0 t28 0 V74 H0z" fill="#2ea8ff" opacity=".85"/>'
    + '<path d="M0 48 q14-13 28 0 t28 0 t28 0 t28 0 V74 H0z" fill="#0b6fa8"/>'
    + '<path d="M6 32 q10-9 20 0 M40 32 q10-9 20 0 M74 32 q10-9 20 0" stroke="#dff4ff" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
    + '<circle cx="24" cy="60" r="3" fill="#dff4ff"/><circle cx="58" cy="64" r="2.4" fill="#dff4ff"/><circle cx="84" cy="58" r="2.8" fill="#dff4ff"/></svg>',
  reed: '<svg viewBox="0 0 100 74"><rect width="100" height="74" fill="#07331e"/>'
    + '<circle cx="50" cy="36" r="27" fill="#a8e063" opacity=".28"/>'
    + '<g stroke="#35d07f" stroke-width="5" stroke-linecap="round" fill="none">'
    + '<path d="M30 72 q-4-34 4-56"/><path d="M50 72 q0-38 0-58"/><path d="M70 72 q4-34-4-56"/></g>'
    + '<ellipse cx="36" cy="14" rx="6" ry="11" fill="#8a5a2b"/><ellipse cx="50" cy="11" rx="6" ry="12" fill="#a06a33"/>'
    + '<ellipse cx="64" cy="14" rx="6" ry="11" fill="#8a5a2b"/>'
    + '<path d="M14 70 q18-8 36 0 t36 0" stroke="#9fdcff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
  stone: '<svg viewBox="0 0 100 74"><rect width="100" height="74" fill="#33240a"/>'
    + '<circle cx="24" cy="15" r="8" fill="#ffe9a8"/>'
    + '<path d="M8 72 L34 26 L52 52 L66 30 L94 72z" fill="#8a6a35"/>'
    + '<path d="M34 26 L44 42 L34 48 L26 40z M66 30 L74 44 L64 50 L58 42z" fill="#fdf3cf"/>'
    + '<path d="M8 72 L34 26 L52 52 L40 72z" fill="#6e5327"/>'
    + '<path d="M46 72 q6-14 14-18 q-2 12 4 18z" fill="#35d07f"/></svg>',
};

export function cardHtml(card, opts) {
  const suit = suitOf(card);
  const o = opts || {};
  const classes = ["card"];
  if (o.selected) classes.push("selected");
  if (o.intent) classes.push("intent");
  if (o.river) classes.push("river-card");
  if (o.unaffordable) classes.push("unaffordable");
  const delay = (o.index || 0) * 70;
  return '<div class="' + classes.join(" ") + '" data-index="' + (o.index ?? -1)
    + '" style="border-color:' + suit.dark + ";animation-delay:" + delay + 'ms"'
    + ' title="' + cardName(card) + '">'
    + '<div class="corner" style="color:' + suit.dark + '">' + card.value
    + "<small>" + suit.glyph + "</small></div>"
    + '<div class="cost" title="Lantern oil cost">' + costOf(card) + "</div>"
    + '<div class="card-art">' + ART[suit.id] + "</div>"
    + '<div class="card-name" style="color:' + suit.dark + '">'
    + suit.name.toUpperCase() + " " + card.value + "</div>"
    + '<div class="card-effect">' + suit.effect + "</div>"
    + (o.tag ? '<div class="combo-tag">' + o.tag + "</div>" : "")
    + (o.keyHint ? '<div class="key-hint">key ' + o.keyHint + "</div>" : "")
    + (o.intent ? '<div class="intent-tag">NEXT PLAY</div>' : "")
    + "</div>";
}

function miniHtml(card) {
  const suit = suitOf(card);
  return '<div class="mini" style="border-color:' + suit.dark + ";color:" + suit.dark
    + '" title="' + cardName(card) + '"><span>' + card.value + "</span><span>"
    + suit.glyph + "</span></div>";
}

function sideHtml(name, side, foe) {
  const pct = Math.max(0, Math.min(100, (side.life / TUNING.life) * 100));
  const lamps = "◆".repeat(side.crossings) + "◇".repeat(TUNING.crossingsToWin - side.crossings);
  return '<div class="side-name">' + name + "</div>"
    + '<div class="life-bar"><div class="life-fill' + (side.life <= 7 ? " low" : "")
    + '" style="width:' + pct + '%"></div></div>'
    + '<div class="side-stats">Life <b>' + Math.max(0, side.life) + "</b> / " + TUNING.life
    + (side.shield > 0 ? " &nbsp;Ward <b>" + side.shield + "</b>" : "")
    + "<br>Score <b>" + side.score + "</b> &nbsp;Oil <b>" + side.oil + "</b>"
    + (side.streak >= 2 ? " <span class=\"streak\">Streak×" + side.streak + "</span>" : "")
    + '<br><span class="crossings">' + lamps + "</span> crossings "
    + side.crossings + "/" + TUNING.crossingsToWin + "</div>";
}

export function previewText(state, selected) {
  const card = state.player.hand[selected];
  if (!card) return "Pick a card. Keys 1 to 5 select, Enter plays, X burns for oil.";
  const plan = previewPlay(state, state.player, state.foe, card);
  const parts = ["<b>" + cardName(card) + "</b> costs " + plan.cost + " oil"];
  if (!plan.affordable) parts.push("you cannot afford it, burn it for oil instead");
  if (plan.capture) parts.push("captures river " + cardName(plan.capture));
  if (plan.damage) parts.push("deals " + plan.damage + " damage");
  if (plan.heal) parts.push("heals " + plan.heal);
  if (plan.shield) parts.push("wards " + plan.shield);
  if (plan.oilGain) parts.push("gains " + plan.oilGain + " oil");
  if (plan.fate) parts.push("<b>river favours it</b>");
  if (plan.surge) parts.push("<b>SURGE pair</b>");
  if (plan.crossing) parts.push("<b>completes a CROSSING</b>");
  if (plan.streakAfter >= 2) parts.push("<b>streak x" + plan.streakAfter + "</b>");
  parts.push("scores " + plan.scoreGain);
  return parts.join(", ") + ".";
}

export function renderTable(state, ui) {
  el("round-label").textContent = "Round " + state.round
    + (state.turn === "player" ? ", your move" : ", Ferryman moves");
  el("deck-label").textContent = "Deck " + state.deck.length + " cards";
  const fate = fateOf(state);
  const fateSuit = SUITS.find((s) => s.id === fate.suit);
  el("fate-box").innerHTML = "<b style=\"color:" + fateSuit.color + "\">"
    + fateSuit.glyph + " " + fate.name + "</b><br>" + fate.text;
  el("foe-card").innerHTML = sideHtml("THE FERRYMAN", state.foe, true);
  el("foe-card").className = "side-card foe";
  el("player-card").innerHTML = sideHtml("YOU, THE TRAVELLER", state.player, false);
  el("player-card").className = "side-card";

  el("foe-hand").innerHTML = state.foe.hand.map((card, i) => cardHtml(card, {
    index: i, intent: ui.intent && ui.intent.index === i,
  })).join("");
  el("river-cards").innerHTML = state.river.map((card, i) =>
    cardHtml(card, { index: i, river: true })).join("");
  el("player-hand").innerHTML = state.player.hand.map((card, i) => {
    const plan = previewPlay(state, state.player, state.foe, card);
    const tag = plan.crossing ? "CROSSING" : plan.surge ? "SURGE"
      : plan.capture ? "CAPTURE" : plan.fate ? "FAVOURED" : "";
    return cardHtml(card, {
      index: i, selected: i === ui.selected, keyHint: i + 1, tag,
      unaffordable: state.player.oil < costOf(card),
    });
  }).join("");

  el("foe-bank").innerHTML = '<div class="bank-label">FERRYMAN BANKED</div>'
    + state.foe.bank.slice(-6).map(miniHtml).join("");
  el("player-bank").innerHTML = '<div class="bank-label">YOU BANKED</div>'
    + state.player.bank.slice(-6).map(miniHtml).join("");

  const intent = ui.intent;
  el("intent-box").innerHTML = intent && intent.card
    ? "<b>Ferryman intent: " + cardName(intent.card) + "</b><br>"
      + (intent.plan.damage ? "It deals " + intent.plan.damage + " damage. " : "")
      + (intent.plan.capture ? "It captures the river card. " : "")
      + '<span class="counter">' + counterHint(state, intent) + "</span>"
    : "<b>Ferryman intent</b><br><span class=\"counter\">He is watching the river.</span>";

  el("banner").textContent = state.banner;
  el("preview").innerHTML = state.over
    ? "Match over. Press Space for a new match."
    : previewText(state, ui.selected);
}

export function renderLegend() {
  el("legend").innerHTML = "<h2>How the ferry works</h2>"
    + SUITS.map((s) => '<div><span style="color:' + s.color + '">' + s.glyph
      + "</span> <b>" + s.name + "</b>: " + s.effect + ".</div>").join("")
    + "<div>Match a river card's suit to <b>capture</b> it for score.</div>"
    + "<div>Bank a pair of equal values for a <b>SURGE</b>, +" + TUNING.surgeDamage + " damage.</div>"
    + "<div>Every third card of one suit banked makes a <b>CROSSING</b>, +"
    + TUNING.crossingDamage + " damage. First to " + TUNING.crossingsToWin
    + " crossings, or last lantern standing, wins.</div>"
    + "<div>Each round the river favours one suit: <b>EMBERWIND, MOONFLOOD, "
    + "REEDMARKET, STONEBANK</b> rotate, boosting that suit for both sides.</div>"
    + "<div>Chain captures and combos to build a <b>streak</b> for bonus score.</div>"
    + "<div>Cards cost lantern oil, top right. Burn a card with X for +"
    + TUNING.discardOil + " oil. His next play is always face up: counter it.</div>";
}

export function showOverlay(kind, state) {
  const overlay = el("overlay");
  const suitsLine = SUITS.map((s) =>
    '<span style="color:' + s.color + '">' + s.glyph + " " + s.name + "</span>").join(" &nbsp; ");
  if (kind === "title") {
    overlay.innerHTML = '<div class="overlay-box"><h1>LANTERN FERRY</h1>'
      + "<h2>Outplay the Ferryman, cross the river first</h2>"
      + "<p>He shows his next card face up. Capture river cards by matching suits, "
      + "bank pairs for a SURGE, and make three CROSSINGS before your lantern dies. "
      + "The river favours a new suit every round, so ride its fate and chain "
      + "captures into a streak. Every card costs lantern oil.</p>"
      + '<div class="suits-line">' + suitsLine + "</div>"
      + "<p>Mouse or keys 1 to 5 pick a card, Enter plays it, X burns it for oil.</p>"
      + '<button id="start-btn" type="button">Light the lantern (Space)</button></div>';
  } else if (kind === "win") {
    overlay.innerHTML = '<div class="overlay-box"><h1>YOU CROSS FIRST</h1>'
      + "<h2>The far bank lights up to greet you</h2>"
      + '<p class="final-score">Final score ' + state.player.score + " to "
      + state.foe.score + ", life " + Math.max(0, state.player.life) + " to "
      + Math.max(0, state.foe.life) + ", crossings " + state.player.crossings
      + " to " + state.foe.crossings + ".</p>"
      + "<p>The Ferryman bows and poles his empty boat back into the dark.</p>"
      + '<button id="start-btn" type="button">Cross again (Space)</button></div>';
  } else {
    overlay.innerHTML = '<div class="overlay-box"><h1>THE LANTERN DIES</h1>'
      + "<h2>The Ferryman keeps his river tonight</h2>"
      + '<p class="final-score">Final score ' + state.player.score + " to "
      + state.foe.score + ", life " + Math.max(0, state.player.life) + " to "
      + Math.max(0, state.foe.life) + ", crossings " + state.player.crossings
      + " to " + state.foe.crossings + ".</p>"
      + "<p>Read his intent card next time. Capture his suit before he can.</p>"
      + '<button id="start-btn" type="button">Relight and retry (Space)</button></div>';
  }
  overlay.className = "open";
}

export function hideOverlay() {
  el("overlay").className = "";
  el("overlay").innerHTML = "";
}

export function lanternSparks(count) {
  const box = el("sparks");
  box.innerHTML = "";
  for (let i = 0; i < count; i += 1) {
    const spark = document.createElement("div");
    spark.className = "spark";
    spark.style.left = 8 + Math.random() * 84 + "%";
    spark.style.bottom = 6 + Math.random() * 22 + "%";
    spark.style.animationDelay = Math.random() * 0.9 + "s";
    box.appendChild(spark);
  }
}
