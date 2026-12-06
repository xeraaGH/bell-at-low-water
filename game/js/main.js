// main.js — game state, the render loop, mouse and keyboard input,
// walk-to-then-use, hover labels, the ending sequence, and ?shot= staging
// so screenshots are real renders of reachable game states.
"use strict";

function createGameState() {
  return {
    t: 0, fog: 0.18, showRings: true,
    metBram: false, promise: null, apologised: false,
    readBoard: false, paperTaken: false,
    rulerTaken: false, crateOpen: false,
    lanternOiled: false, wickDry: false, lanternLit: false,
    hasMatches: false, giveMatches: false,
    ropeAttached: false, wrongRings: 0, ringChoice: null,
    ferryLights: false, bellSwing: 0, ended: false,
    inventory: [],
    wren: { x: 640, targetX: 640, feetY: 592, facing: -1 },
    bram: { x: 318, feetY: 592, talking: false },
  };
}

const state = createGameState();
const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const cursorTag = document.getElementById("cursor-tag");
const objectiveEl = document.getElementById("objective");

let hoveredSpot = null;
let pendingAction = null;
let tabIndex = -1;
const keysDown = new Set();
let stepTimer = 0;

const api = {
  say(lines, done) {
    state.bram.talking = lines.some(([speaker]) => speaker === "Bram");
    Dialogue.saySequence(lines, state, () => {
      state.bram.talking = false;
      if (done) done();
    });
  },
  talk(nodeId, done) {
    state.bram.talking = true;
    Dialogue.startConversation(nodeId, state, () => {
      state.bram.talking = false;
      if (done) done();
    });
  },
  refreshObjective() {
    objectiveEl.textContent = puzzles.objective();
  },
  startEnding() { runEndingSequence(); },
};

const puzzles = Puzzles.create(state, api);

function hotspotAt(x, y) {
  for (const spot of puzzles.hotspots) {
    const [rx, ry, rw, rh] = spot.rect;
    if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) return spot;
  }
  return null;
}

function tagTextFor(spot) {
  const selected = Inventory.selected();
  if (selected) return `Use ${Inventory.ITEMS[selected].name} on ${spot.label}`;
  return `${spot.verb} ${spot.label}`;
}

function showCursorTag(spot, clientX, clientY) {
  if (!spot) { cursorTag.hidden = true; return; }
  const stage = document.getElementById("stage").getBoundingClientRect();
  cursorTag.hidden = false;
  cursorTag.textContent = tagTextFor(spot);
  cursorTag.style.left = `${clientX - stage.left}px`;
  cursorTag.style.top = `${clientY - stage.top}px`;
}

function walkWrenTo(x, then) {
  state.wren.targetX = Math.max(96, Math.min(1184, x));
  state.wren.facing = state.wren.targetX < state.wren.x ? -1 : 1;
  pendingAction = then || null;
}

function useSpot(spot) {
  const selected = Inventory.selected();
  walkWrenTo(spot.walkTo, () => {
    state.wren.facing = spot.ring[0] < state.wren.x ? -1 : 1;
    if (selected) puzzles.useItemOn(selected, spot);
    else puzzles.interact(spot);
    api.refreshObjective();
  });
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (1280 / rect.width),
    y: (event.clientY - rect.top) * (720 / rect.height),
  };
}

canvas.addEventListener("mousemove", (event) => {
  const point = canvasPoint(event);
  hoveredSpot = hotspotAt(point.x, point.y);
  canvas.classList.toggle("over-hotspot", !!hoveredSpot);
  showCursorTag(hoveredSpot, event.clientX, event.clientY);
});

canvas.addEventListener("click", (event) => {
  HarbourAudio.ensureContext();
  HarbourAudio.startHarbourLap();
  if (Dialogue.isActive()) {
    if (!Dialogue.hasChoices()) Dialogue.advance();
    return;
  }
  const point = canvasPoint(event);
  const spot = hotspotAt(point.x, point.y);
  if (spot) useSpot(spot);
  else walkWrenTo(point.x);
});

document.getElementById("dialogue").addEventListener("click", () => {
  if (Dialogue.isActive() && !Dialogue.hasChoices()) Dialogue.advance();
});

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "tab") {
    event.preventDefault();
    tabIndex = (tabIndex + 1) % puzzles.hotspots.length;
    hoveredSpot = puzzles.hotspots[tabIndex];
    const stage = document.getElementById("stage").getBoundingClientRect();
    showCursorTag(hoveredSpot,
      stage.left + hoveredSpot.ring[0] * stage.width / 1280,
      stage.top + hoveredSpot.ring[1] * stage.height / 720);
    return;
  }
  if (Dialogue.isActive()) {
    if (key === " " || key === "enter") { event.preventDefault(); Dialogue.advance(); }
    const digit = parseInt(key, 10);
    if (digit >= 1 && digit <= 4) Dialogue.pick(digit - 1);
    return;
  }
  keysDown.add(key);
  if (key === "m") toggleSound();
  if (key === "h") state.showRings = !state.showRings;
  if (key === "e") {
    let nearest = null, best = Infinity;
    for (const spot of puzzles.hotspots) {
      const dist = Math.abs(spot.walkTo - state.wren.x);
      if (dist < best) { best = dist; nearest = spot; }
    }
    if (nearest) useSpot(nearest);
  }
  if (key === "enter" && hoveredSpot) useSpot(hoveredSpot);
});
document.addEventListener("keyup", (event) => keysDown.delete(event.key.toLowerCase()));

function toggleSound() {
  const muted = HarbourAudio.toggleMute();
  document.getElementById("sound-toggle").textContent = muted ? "sound: off" : "sound: on";
}
document.getElementById("sound-toggle").addEventListener("click", (event) => {
  event.stopPropagation();
  HarbourAudio.ensureContext();
  toggleSound();
});

Inventory.setSelectHandler((itemId, look) => {
  if (look && itemId && !Dialogue.isActive()) {
    api.say([["Wren", Inventory.ITEMS[itemId].look]]);
  }
});

// The ending: three slow tolls, one quick, the Moth's horn answering
// through the fog, her windows lighting as she turns for the pier.
function runEndingSequence() {
  state.ended = true;
  state.fog = 0.85;
  state.bellSwing = 1;
  api.refreshObjective();
  const tolls = [0, 1400, 2800, 3900];
  tolls.forEach((delay, i) => {
    setTimeout(() => HarbourAudio.bellToll(i < 3), delay);
  });
  setTimeout(() => {
    state.ferryLights = true;
    HarbourAudio.ferryHorn();
  }, 4800);
  setTimeout(() => {
    const remembered = state.promise === "joke"
      ? (state.apologised
        ? "And Wren — apology accepted twice over. That was bell-ringing."
        : "Quiet evening, was it? Listen to her answer, comedian. That was bell-ringing.")
      : "You said you'd fix it, and you fixed it. That's the whole job, Wren, and you did it.";
    api.say([
      ["Harbour", "Three slow, one quick. Out in the fog the Moth's horn answers, long and glad, and her windows light one by one as she turns for the pier."],
      ["Bram", remembered],
    ], () => {
      const card = document.getElementById("ending-card");
      document.getElementById("ending-text").textContent =
        "The channel lantern burns gold, the bell settles to silence — the good kind this time — " +
        "and the Moth comes home through the fog with nine passengers and a cargo of eels. " +
        (state.wrongRings > 0
          ? `It took ${state.wrongRings + 1} signals, but the right one counted.`
          : "First signal, rung true.");
      card.hidden = false;
      state.bellSwing = 0.25;
    });
  }, 6600);
}
document.getElementById("restart").addEventListener("click", () => location.reload());

function updateWren(dt) {
  const wren = state.wren;
  if (!Dialogue.isActive()) {
    const dir = (keysDown.has("d") || keysDown.has("arrowright") ? 1 : 0) -
                (keysDown.has("a") || keysDown.has("arrowleft") ? 1 : 0);
    if (dir !== 0) {
      wren.targetX = wren.x;
      pendingAction = null;
      wren.x = Math.max(96, Math.min(1184, wren.x + dir * 250 * dt));
      wren.facing = dir;
    }
  }
  const dx = wren.targetX - wren.x;
  if (Math.abs(dx) > 3) {
    const step = Math.sign(dx) * Math.min(Math.abs(dx), 285 * dt);
    wren.x += step;
    wren.facing = Math.sign(dx);
    stepTimer -= dt;
    if (stepTimer <= 0) { HarbourAudio.step(); stepTimer = 0.34; }
  } else if (pendingAction) {
    const action = pendingAction;
    pendingAction = null;
    action();
  }
  // Fog creeps in as the evening wears on, once the lantern is lit.
  if (state.lanternLit && !state.ended) {
    state.fog = Math.min(0.72, state.fog + dt * 0.004);
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!state.frozen) state.t += dt;
  updateWren(dt);
  ScenePainting.paintHarbour(ctx, state);
  Characters.drawBram(ctx, state.bram, state.t);
  Characters.drawWren(ctx, state.wren, state.t);
  ScenePainting.paintFog(ctx, state);
  ScenePainting.paintHotspotRings(ctx, puzzles.hotspots, state,
    hoveredSpot ? hoveredSpot.id : null);
  requestAnimationFrame(frame);
}

// ?shot=cover|choice|lantern|ending stages a reachable state for the
// screenshots: same code, same rendering, no compositing.
function stageScreenshot(name) {
  state.frozen = true;
  state.t = 12.4;
  if (name === "cover") {
    Object.assign(state, { metBram: true, promise: "help", readBoard: true,
      rulerTaken: true, crateOpen: true, fog: 0.34 });
    state.inventory = ["ruler", "rope", "oil"];
    state.wren.x = state.wren.targetX = 836;
    state.wren.facing = -1;
    state.bram.talking = true;
    hoveredSpot = puzzles.hotspots.find((s) => s.id === "lantern");
    api.say([["Bram",
      "Spare rope and lantern oil are in that crate, Wren — and mind the signal. Three slow, one quick, or the Moth stays in the fog."]]);
  } else if (name === "choice") {
    Object.assign(state, { readBoard: true, paperTaken: true,
      rulerTaken: true, fog: 0.22 });
    state.inventory = ["ruler", "poster"];
    state.wren.x = state.wren.targetX = 724;
    state.wren.facing = -1;
    api.talk("bram_first");
    Dialogue.advance(); // reveal the choices
  } else if (name === "lantern") {
    Object.assign(state, { metBram: true, promise: "help", readBoard: true,
      paperTaken: true, rulerTaken: true, crateOpen: true,
      lanternOiled: true, wickDry: true, lanternLit: true,
      hasMatches: true, ropeAttached: true, fog: 0.68 });
    state.inventory = ["ruler", "matches"];
    state.wren.x = state.wren.targetX = 928;
    state.wren.facing = 1;
    hoveredSpot = puzzles.hotspots.find((s) => s.id === "bell");
    api.say([["Wren",
      "Lantern burning, rope tied, fog swallowing the channel. Three slow, one quick — bring her home."]]);
  } else if (name === "ending") {
    Object.assign(state, { metBram: true, promise: "help", readBoard: true,
      paperTaken: true, rulerTaken: true, crateOpen: true,
      lanternOiled: true, wickDry: true, lanternLit: true,
      hasMatches: true, ropeAttached: true, ferryLights: true,
      bellSwing: 1, ended: true, fog: 0.8 });
    state.inventory = ["ruler", "matches"];
    state.wren.x = state.wren.targetX = 928;
    state.wren.facing = 1;
    document.getElementById("ending-text").textContent =
      "The channel lantern burns gold, the bell settles to silence — the good kind this time — " +
      "and the Moth comes home through the fog with nine passengers and a cargo of eels. First signal, rung true.";
    document.getElementById("ending-card").hidden = false;
  }
  Inventory.renderStrip(state);
  api.refreshObjective();
  if (hoveredSpot) {
    // Place the hover tag as the mouse would, for the still render.
    requestAnimationFrame(() => {
      const stage = document.getElementById("stage").getBoundingClientRect();
      showCursorTag(hoveredSpot,
        stage.left + hoveredSpot.ring[0] * stage.width / 1280,
        stage.top + hoveredSpot.ring[1] * stage.height / 720);
    });
  }
}

Inventory.renderStrip(state);
api.refreshObjective();
const shotName = new URLSearchParams(location.search).get("shot");
if (shotName) {
  stageScreenshot(shotName);
} else {
  api.say([
    ["Harbour", "Low water, dusk, and the harbour bell silent when it should be ringing the ferry in."],
    ["Wren", "Bram's mending his net like nothing's wrong. Something's wrong. Start there."],
  ]);
}
requestAnimationFrame(frame);
window.__bellGameState = state;
