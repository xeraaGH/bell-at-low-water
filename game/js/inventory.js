// inventory.js — Wren's pockets: the items, their painted icons, the strip
// along the bottom of the screen, and selecting an item to use on a hotspot.
"use strict";
const Inventory = (() => {
  const ITEMS = {
    ruler: {
      name: "iron tide ruler",
      look: "Flat, stiff, and exactly as rude as a pry bar needs to be. The gauge won't miss it for one tide.",
    },
    rope: {
      name: "coil of spare bell rope",
      look: "Tarred hemp, still smelling of the chandlery. Bram keeps a spare for everything except excuses.",
    },
    oil: {
      name: "flask of lantern oil",
      look: "Full, stoppered, and labelled in Bram's hand: CHANNEL LANTERN — NOT FOR THE STOVE, WREN.",
    },
    poster: {
      name: "dry harbour poster",
      look: "Last month's regatta poster. Bone dry, and it burns slow and even. The board won't miss it.",
    },
    matches: {
      name: "Bram's matches",
      look: "A tin of storm matches. Bram counted them twice before he handed them over.",
    },
  };

  // Each icon is painted on its slot canvas: readable at a glance, shrunk.
  const ICON_PAINTERS = {
    ruler(c) {
      c.save(); c.translate(28, 28); c.rotate(-0.7);
      c.fillStyle = "#aebfc6"; c.fillRect(-6, -22, 12, 44);
      c.fillStyle = "#42565e";
      for (let i = 0; i < 7; i++) c.fillRect(-6, -18 + i * 6, i % 2 ? 6 : 10, 2);
      c.restore();
    },
    rope(c) {
      c.strokeStyle = "#d8bd8a"; c.lineWidth = 5;
      for (const r of [17, 12, 7]) {
        c.beginPath(); c.arc(27, 27, r, 0, Math.PI * 2); c.stroke();
      }
      c.beginPath(); c.moveTo(40, 38); c.quadraticCurveTo(50, 44, 47, 52); c.stroke();
    },
    oil(c) {
      c.fillStyle = "#7a4d16";
      c.beginPath();
      c.moveTo(23, 12); c.lineTo(33, 12); c.lineTo(33, 20);
      c.quadraticCurveTo(42, 26, 42, 38);
      c.quadraticCurveTo(42, 50, 28, 50);
      c.quadraticCurveTo(14, 50, 14, 38);
      c.quadraticCurveTo(14, 26, 23, 20);
      c.closePath(); c.fill();
      c.fillStyle = "#f2a94b"; c.fillRect(18, 34, 20, 12);
      c.fillStyle = "#3d2c1c"; c.fillRect(22, 6, 12, 7);
      c.fillStyle = "#ffe9b8"; c.font = "bold 10px Georgia, serif";
      c.textAlign = "center"; c.fillText("OIL", 28, 44);
    },
    poster(c) {
      c.fillStyle = "#f3e5c3"; c.fillRect(13, 9, 30, 38);
      c.fillStyle = "#b3402e"; c.fillRect(13, 9, 30, 9);
      c.fillStyle = "#54402c";
      for (let i = 0; i < 4; i++) c.fillRect(17, 24 + i * 6, 22, 3);
      c.fillStyle = "#b3402e";
      c.beginPath(); c.arc(28, 11, 3.4, 0, Math.PI * 2); c.fill();
    },
    matches(c) {
      c.fillStyle = "#2c5a66"; c.fillRect(12, 18, 32, 26);
      c.strokeStyle = "#c9963c"; c.lineWidth = 2.4; c.strokeRect(12, 18, 32, 26);
      c.strokeStyle = "#e8dcc0"; c.lineWidth = 3.4; c.lineCap = "round";
      c.beginPath(); c.moveTo(20, 40); c.lineTo(34, 14); c.stroke();
      c.beginPath(); c.moveTo(28, 42); c.lineTo(42, 18); c.stroke();
      c.fillStyle = "#e86a2e";
      c.beginPath(); c.arc(35, 12, 5, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(43, 16, 5, 0, Math.PI * 2); c.fill();
    },
  };

  let selectedId = null;
  let onSelect = () => {};

  function renderStrip(state) {
    const host = document.getElementById("inventory-slots");
    host.innerHTML = "";
    for (const id of state.inventory) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "slot" + (id === selectedId ? " selected" : "");
      button.title = ITEMS[id].name;
      button.setAttribute("aria-label", ITEMS[id].name);
      const icon = document.createElement("canvas");
      icon.width = 56; icon.height = 56;
      ICON_PAINTERS[id](icon.getContext("2d"));
      button.appendChild(icon);
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        selectedId = selectedId === id ? null : id;
        HarbourAudio.click();
        onSelect(selectedId);
        renderStrip(state);
      });
      button.addEventListener("dblclick", (event) => {
        event.stopPropagation();
        onSelect(id, true); // double-click: Wren looks at the thing
      });
      host.appendChild(button);
    }
    // Empty pockets stay visible so the strip reads as an inventory.
    for (let i = state.inventory.length; i < 5; i++) {
      const empty = document.createElement("div");
      empty.className = "slot";
      empty.style.opacity = "0.45";
      empty.style.cursor = "default";
      host.appendChild(empty);
    }
  }

  function give(state, id) {
    if (!state.inventory.includes(id)) {
      state.inventory.push(id);
      HarbourAudio.pickup();
    }
    renderStrip(state);
  }

  function take(state, id) {
    state.inventory = state.inventory.filter((held) => held !== id);
    if (selectedId === id) selectedId = null;
    renderStrip(state);
  }

  function has(state, id) { return state.inventory.includes(id); }
  function selected() { return selectedId; }
  function clearSelection(state) { selectedId = null; renderStrip(state); }
  function setSelectHandler(fn) { onSelect = fn; }

  return { ITEMS, renderStrip, give, take, has, selected, clearSelection, setSelectHandler };
})();
