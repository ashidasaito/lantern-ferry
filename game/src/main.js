// Lantern Ferry entry point: input, turn flow and screenshot states.
// Mouse and keyboard both play. Static files only, no network.
import { newMatch, playCard, discardCard, endTurn, showcaseState } from "./state.js";
import { chooseFoeCard } from "./ai.js";
import { renderTable, renderLegend, showOverlay, hideOverlay, lanternSparks } from "./render.js";
import { playSound, setMuted, isMuted } from "./audio.js";

const ui = { selected: 0, intent: null, screen: "title", busy: false };
let state = showcaseState("table");

function refresh() {
  ui.intent = state.over ? null : chooseFoeCard(state);
  renderTable(state, ui);
}

function startMatch() {
  state = newMatch(Date.now() % 100000000);
  ui.selected = 0;
  ui.screen = "play";
  ui.busy = false;
  hideOverlay();
  playSound("deal");
  refresh();
}

function finishIfOver() {
  if (!state.over) return false;
  ui.screen = state.over;
  refresh();
  showOverlay(state.over, state);
  playSound(state.over);
  if (state.over === "win") lanternSparks(46);
  wireStartButton();
  return true;
}

function foeTurn() {
  if (state.over) return;
  ui.busy = true;
  refresh();
  setTimeout(() => {
    const choice = chooseFoeCard(state);
    if (choice.discard) discardCard(state, "foe", choice.index);
    else playCard(state, "foe", choice.index);
    playSound(state.lastPlay && state.lastPlay.plan && state.lastPlay.plan.capture
      ? "capture" : "play");
    if (state.lastPlay && state.lastPlay.hit && state.lastPlay.hit.dealt > 0) {
      playSound("hurt");
      document.getElementById("player-card").classList.add("shake");
    }
    endTurn(state, "foe");
    ui.busy = false;
    ui.selected = Math.min(ui.selected, Math.max(0, state.player.hand.length - 1));
    if (!finishIfOver()) refresh();
  }, 850);
}

function playerPlay() {
  if (ui.screen !== "play" || ui.busy || state.over) return;
  const report = playCard(state, "player", ui.selected);
  if (!report) {
    document.getElementById("preview").innerHTML =
      "<b>Not enough lantern oil.</b> Burn this card with X, or pick a cheaper one.";
    return;
  }
  playSound(report.plan.surge || report.plan.crossing ? "surge"
    : report.plan.capture ? "capture" : "play");
  endTurn(state, "player");
  if (!finishIfOver()) foeTurn();
}

function playerBurn() {
  if (ui.screen !== "play" || ui.busy || state.over) return;
  if (!discardCard(state, "player", ui.selected)) return;
  playSound("deal");
  endTurn(state, "player");
  if (!finishIfOver()) foeTurn();
}

function wireStartButton() {
  const btn = document.getElementById("start-btn");
  if (btn) btn.addEventListener("click", startMatch);
}

function toggleHelp() {
  document.getElementById("legend").classList.toggle("open");
}

function toggleMute() {
  setMuted(!isMuted());
  document.getElementById("mute-btn").textContent =
    isMuted() ? "Sound off (M)" : "Sound on (M)";
}

document.getElementById("player-hand").addEventListener("click", (event) => {
  const card = event.target.closest(".card");
  if (!card) return;
  const index = Number(card.dataset.index);
  if (index === ui.selected && ui.screen === "play") playerPlay();
  else { ui.selected = index; refresh(); }
});
document.getElementById("play-btn").addEventListener("click", playerPlay);
document.getElementById("burn-btn").addEventListener("click", playerBurn);
document.getElementById("new-btn").addEventListener("click", startMatch);
document.getElementById("help-btn").addEventListener("click", toggleHelp);
document.getElementById("mute-btn").addEventListener("click", toggleMute);

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "m") toggleMute();
  if (key === "h") toggleHelp();
  if (key === " " || key === "spacebar") {
    event.preventDefault();
    if (ui.screen !== "play" || state.over) startMatch();
  }
  if (ui.screen !== "play") return;
  if (key >= "1" && key <= "9") {
    const index = Number(key) - 1;
    if (index < state.player.hand.length) { ui.selected = index; refresh(); }
  }
  if (key === "arrowleft") { ui.selected = Math.max(0, ui.selected - 1); refresh(); }
  if (key === "arrowright") {
    ui.selected = Math.min(state.player.hand.length - 1, ui.selected + 1); refresh();
  }
  if (key === "enter") playerPlay();
  if (key === "x") playerBurn();
});

// Screenshot and demo states: the same renderer, a fixed readable table.
// #shot=table is the cover, #shot=title, #shot=win, #shot=loss.
function bootFromHash() {
  renderLegend();
  const shot = new URLSearchParams(location.hash.slice(1)).get("shot");
  if (shot === "title") {
    state = showcaseState("table");
    ui.screen = "title";
    refresh();
    showOverlay("title", state);
    wireStartButton();
  } else if (shot === "win" || shot === "loss") {
    state = showcaseState(shot);
    ui.screen = shot;
    refresh();
    showOverlay(shot, state);
    if (shot === "win") lanternSparks(46);
    wireStartButton();
  } else if (shot === "table") {
    state = showcaseState("table");
    ui.screen = "play";
    ui.selected = 0;
    hideOverlay();
    refresh();
  } else {
    state = showcaseState("table");
    ui.screen = "title";
    refresh();
    showOverlay("title", state);
    wireStartButton();
  }
}

bootFromHash();
