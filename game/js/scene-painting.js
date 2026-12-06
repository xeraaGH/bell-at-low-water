// scene-painting.js — the painted harbour at low water, drawn every frame
// on canvas: dusk sky, the bell tower against a huge amber moon (the focal
// point), the ferry Moth stranded on the mud, pier, lantern, notice board,
// crate, upturned boat and tide gauge. No image files anywhere.
"use strict";
const ScenePainting = (() => {
  // Small seeded generator so painted texture is identical every frame.
  function seeded(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function roundedRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function paintSky(c, t) {
    const sky = c.createLinearGradient(0, 0, 0, 470);
    sky.addColorStop(0, "#1b3a5c");
    sky.addColorStop(0.42, "#2c6a7e");
    sky.addColorStop(0.72, "#a8845a");
    sky.addColorStop(0.92, "#f09a44");
    sky.addColorStop(1, "#ffb84d");
    c.fillStyle = sky;
    c.fillRect(0, 0, 1280, 470);
    // Stars fading in overhead.
    const rnd = seeded(41);
    for (let i = 0; i < 110; i++) {
      const x = rnd() * 1280, y = rnd() * 240, r = rnd() * 1.5 + 0.4;
      c.globalAlpha = (0.25 + 0.55 * rnd()) * (1 - y / 300);
      c.fillStyle = "#fff3d6";
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
    // Long dusk cloud bands, drifting very slowly.
    const cloud = (x, y, w, h, colour, alpha) => {
      c.globalAlpha = alpha; c.fillStyle = colour;
      for (let i = 0; i < 7; i++) {
        c.beginPath();
        c.ellipse(x + (i - 3) * w * 0.13, y + Math.sin(i * 1.7) * h * 0.22,
                  w * 0.21, h * (0.55 + 0.12 * Math.sin(i * 2.3)), 0, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
    };
    const drift = (t * 3) % 1400;
    cloud(240 + drift * 0.25, 96, 520, 34, "#16334c", 0.75);
    cloud(880 - drift * 0.18, 150, 620, 40, "#1d4059", 0.7);
    cloud(430 + drift * 0.12, 268, 700, 30, "#8a5a44", 0.5);
    cloud(1050, 330, 560, 26, "#a8643a", 0.45);
  }

  function paintMoon(c) {
    // The great amber moon the bell tower stands against.
    const glow = c.createRadialGradient(1062, 232, 60, 1062, 232, 300);
    glow.addColorStop(0, "rgba(255,190,90,0.55)");
    glow.addColorStop(1, "rgba(255,190,90,0)");
    c.fillStyle = glow;
    c.fillRect(730, 0, 550, 540);
    const disc = c.createRadialGradient(1030, 200, 20, 1062, 232, 118);
    disc.addColorStop(0, "#ffe9b0");
    disc.addColorStop(0.75, "#ffc46b");
    disc.addColorStop(1, "#f29a3e");
    c.fillStyle = disc;
    c.beginPath(); c.arc(1062, 232, 116, 0, Math.PI * 2); c.fill();
    c.fillStyle = "rgba(214,130,52,0.35)";
    for (const [x, y, r] of [[1010, 190, 17], [1108, 272, 22], [1052, 300, 12], [1130, 196, 10]]) {
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    }
  }

  function paintHillsAndMarkers(c, state) {
    c.fillStyle = "#17384a";
    c.beginPath();
    c.moveTo(0, 438);
    c.quadraticCurveTo(180, 392, 360, 428);
    c.quadraticCurveTo(560, 466, 760, 430);
    c.quadraticCurveTo(980, 396, 1280, 434);
    c.lineTo(1280, 480); c.lineTo(0, 480);
    c.closePath(); c.fill();
    // Channel markers out on the flats, blinking in turn.
    for (let i = 0; i < 5; i++) {
      const x = 120 + i * 210, y = 452 + (i % 2) * 14;
      c.strokeStyle = "#0d2436"; c.lineWidth = 5;
      c.beginPath(); c.moveTo(x, y + 34); c.lineTo(x, y); c.stroke();
      const lit = state.ferryLights || Math.floor(state.t * 0.8 + i) % 5 === 0;
      c.fillStyle = lit ? "#ffd94d" : "#5d4a26";
      c.beginPath(); c.arc(x, y - 5, 5, 0, Math.PI * 2); c.fill();
      if (lit) {
        c.globalAlpha = 0.35; c.fillStyle = "#ffcf6b";
        c.beginPath(); c.arc(x, y - 5, 14, 0, Math.PI * 2); c.fill();
        c.globalAlpha = 1;
      }
    }
  }

  function paintFerryMoth(c, state) {
    // The little ferry Moth, heeled over on the mud, waiting for the bell.
    c.save();
    c.translate(258, 452);
    c.rotate(-0.045);
    c.fillStyle = "#1d4258";
    c.beginPath(); // hull
    c.moveTo(-178, 0); c.lineTo(178, 0); c.lineTo(138, 52);
    c.quadraticCurveTo(0, 74, -140, 50);
    c.closePath(); c.fill();
    c.fillStyle = "#8a4d22";
    c.fillRect(-178, -8, 356, 10);
    c.fillStyle = "#2c5a72"; // cabin
    c.fillRect(-96, -74, 196, 68);
    c.fillStyle = "#0d2436";
    c.beginPath(); // cabin roof
    c.moveTo(-108, -72); c.lineTo(112, -72); c.lineTo(88, -96); c.lineTo(-84, -96);
    c.closePath(); c.fill();
    c.fillRect(112, -118, 20, 66); // funnel
    c.fillStyle = "#c9963c";
    c.fillRect(112, -118, 20, 12);
    // Windows: dark until the ending, then warm with lamplight.
    for (let i = 0; i < 4; i++) {
      const x = -78 + i * 46;
      c.fillStyle = state.ferryLights ? "#ffd94d" : "#0a1c2a";
      roundedRect(c, x, -60, 32, 34, 5); c.fill();
      if (state.ferryLights) {
        c.globalAlpha = 0.3; c.fillStyle = "#ffcf6b";
        c.beginPath(); c.arc(x + 16, -43, 30, 0, Math.PI * 2); c.fill();
        c.globalAlpha = 1;
      }
    }
    c.fillStyle = "#ffe9b8";
    c.font = "bold 25px Georgia, serif";
    c.textAlign = "center";
    c.fillText("M O T H", 4, 36);
    // Mast and a slack flag.
    c.strokeStyle = "#0d2436"; c.lineWidth = 6;
    c.beginPath(); c.moveTo(-140, -4); c.lineTo(-140, -128); c.stroke();
    c.fillStyle = "#b3402e";
    c.beginPath();
    c.moveTo(-140, -128);
    c.quadraticCurveTo(-112, -120 + Math.sin(state.t * 2.2) * 4, -92, -112);
    c.quadraticCurveTo(-114, -104, -140, -104);
    c.closePath(); c.fill();
    c.restore();
  }

  function paintMudflats(c, state) {
    const mud = c.createLinearGradient(0, 452, 0, 720);
    mud.addColorStop(0, "#8a6c44");
    mud.addColorStop(0.35, "#6e5638");
    mud.addColorStop(1, "#453322");
    c.fillStyle = mud;
    c.fillRect(0, 452, 1280, 268);
    // Wet sheen: moonlight and lantern light smeared on the flats.
    const rnd = seeded(97);
    for (let i = 0; i < 130; i++) {
      const y = 462 + rnd() * 190;
      const nearMoon = rnd() < 0.55;
      const x = nearMoon ? 900 + rnd() * 330 : rnd() * 760;
      const w = 18 + rnd() * 90 * ((y - 440) / 220);
      c.globalAlpha = 0.05 + rnd() * 0.16;
      c.fillStyle = nearMoon ? "#ffb84d" : "#9fd8d2";
      c.fillRect(x, y, w, 2.4);
    }
    c.globalAlpha = 1;
    // The tide pool by the gauge, holding a piece of sky.
    const pool = c.createRadialGradient(168, 606, 8, 168, 606, 104);
    pool.addColorStop(0, "#7fc4bd");
    pool.addColorStop(0.7, "#2c5a66");
    pool.addColorStop(1, "rgba(44,90,102,0)");
    c.fillStyle = pool;
    c.beginPath(); c.ellipse(168, 606, 108, 27, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "rgba(220,245,240,0.5)"; c.lineWidth = 2;
    c.beginPath();
    c.ellipse(168, 606, 46 + Math.sin(state.t * 1.6) * 7, 11, 0, 0, Math.PI * 2);
    c.stroke();
  }

  function paintPier(c) {
    // Plank pier across the foreground; Wren walks its boards.
    c.fillStyle = "#54402a";
    c.beginPath();
    c.moveTo(0, 586); c.lineTo(1280, 560); c.lineTo(1280, 720); c.lineTo(0, 720);
    c.closePath(); c.fill();
    const rnd = seeded(7);
    for (let i = 0; i < 26; i++) {
      const x = i * 52 - 20;
      c.strokeStyle = "rgba(18,11,5,0.75)"; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x, 584 - x * 0.02); c.lineTo(x - 34, 720); c.stroke();
      c.fillStyle = `rgba(${120 + rnd() * 50},${82 + rnd() * 30},44,0.20)`;
      c.fillRect(x + 3, 590 - x * 0.02, 44, 130);
    }
    for (const y of [618, 662]) {
      c.strokeStyle = "rgba(15,9,4,0.6)"; c.lineWidth = 4;
      c.beginPath(); c.moveTo(0, y + 14); c.lineTo(1280, y - 12); c.stroke();
    }
    // Mooring posts with rope coils.
    for (const x of [66, 1216]) {
      c.fillStyle = "#2b1d10";
      c.fillRect(x - 13, 500, 26, 118);
      c.fillStyle = "#4a3520";
      c.fillRect(x - 16, 494, 32, 14);
      c.strokeStyle = "#a8834f"; c.lineWidth = 5;
      for (let i = 0; i < 3; i++) {
        c.beginPath(); c.ellipse(x, 528 + i * 11, 19, 7, 0, 0, Math.PI * 2); c.stroke();
      }
    }
  }

  function paintBellTower(c, state) {
    // Stone bell tower on the right, silhouetted on the moon.
    const x = 986, w = 152;
    c.fillStyle = "#1a2f42";
    c.beginPath();
    c.moveTo(x, 586); c.lineTo(x + 16, 210); c.lineTo(x + w - 16, 210); c.lineTo(x + w, 586);
    c.closePath(); c.fill();
    c.fillStyle = "rgba(255,184,77,0.13)"; // moonlit edge
    c.fillRect(x + w - 26, 214, 12, 368);
    // Stone courses.
    c.strokeStyle = "rgba(6,16,26,0.55)"; c.lineWidth = 2;
    for (let y = 250; y < 580; y += 34) {
      c.beginPath(); c.moveTo(x + 8, y); c.lineTo(x + w - 8, y); c.stroke();
    }
    // Arched doorway with warm light inside.
    c.fillStyle = "#0a1a28";
    c.beginPath();
    c.moveTo(x + 52, 586); c.lineTo(x + 52, 500);
    c.quadraticCurveTo(x + 76, 468, x + 100, 500);
    c.lineTo(x + 100, 586); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,170,60,0.75)";
    c.beginPath();
    c.moveTo(x + 60, 586); c.lineTo(x + 60, 506);
    c.quadraticCurveTo(x + 76, 484, x + 92, 506);
    c.lineTo(x + 92, 586); c.closePath(); c.fill();
    // Belfry: posts, pitched cap, and the great bell itself.
    c.fillStyle = "#122636";
    c.fillRect(x + 4, 196, w - 8, 18);
    for (const px of [x + 14, x + w - 30]) c.fillRect(px, 108, 16, 92);
    c.beginPath();
    c.moveTo(x - 14, 112); c.lineTo(x + w / 2, 40); c.lineTo(x + w + 14, 112);
    c.closePath(); c.fillStyle = "#0d2032"; c.fill();
    c.fillStyle = "#c9963c";
    c.beginPath(); c.arc(x + w / 2, 36, 7, 0, Math.PI * 2); c.fill();
    const swing = Math.sin(state.t * 3.1) * (state.bellSwing || 0);
    c.save();
    c.translate(x + w / 2, 112);
    c.rotate(swing * 0.16);
    const bellGrad = c.createLinearGradient(-42, 0, 42, 0);
    bellGrad.addColorStop(0, "#7a5216");
    bellGrad.addColorStop(0.45, "#e8b34d");
    bellGrad.addColorStop(1, "#8a5f1a");
    c.fillStyle = bellGrad;
    c.beginPath();
    c.moveTo(-13, 4);
    c.quadraticCurveTo(-34, 30, -38, 66);
    c.lineTo(-47, 80); c.lineTo(47, 80); c.lineTo(38, 66);
    c.quadraticCurveTo(34, 30, 13, 4);
    c.closePath(); c.fill();
    c.fillStyle = "#5d3f10";
    c.fillRect(-47, 80, 94, 9);
    c.beginPath(); c.arc(swing * 26, 96, 10, 0, Math.PI * 2); c.fill();
    c.restore();
    // The bell rope: snapped stub, or the new rope once Wren ties it.
    c.strokeStyle = "#d8bd8a"; c.lineWidth = 5; c.lineCap = "round";
    c.beginPath();
    if (state.ropeAttached) {
      c.moveTo(x + w / 2, 196);
      c.quadraticCurveTo(x + w / 2 - 26, 340, x + 34, 520);
    } else {
      c.moveTo(x + w / 2, 196);
      c.quadraticCurveTo(x + w / 2 + 8, 244, x + w / 2 - 4, 282);
    }
    c.stroke();
    if (!state.ropeAttached) { // frayed ends
      c.lineWidth = 2.5;
      for (const dx of [-8, 0, 8]) {
        c.beginPath();
        c.moveTo(x + w / 2 - 4, 282);
        c.lineTo(x + w / 2 - 4 + dx, 300);
        c.stroke();
      }
    }
  }

  function paintLanternPost(c, state) {
    const x = 548;
    c.fillStyle = "#16293a";
    c.fillRect(x - 7, 356, 14, 232);
    c.beginPath(); // curved arm
    c.moveTo(x, 362);
    c.quadraticCurveTo(x + 4, 322, x + 44, 320);
    c.lineWidth = 10; c.strokeStyle = "#16293a"; c.stroke();
    // The channel lantern hanging from the arm.
    const lx = x + 48, ly = 352;
    c.strokeStyle = "#0d2032"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(lx, 320); c.lineTo(lx, ly - 30); c.stroke();
    if (state.lanternLit) {
      const glow = c.createRadialGradient(lx, ly, 6, lx, ly, 190);
      glow.addColorStop(0, "rgba(255,214,110,0.95)");
      glow.addColorStop(0.4, "rgba(255,170,60,0.45)");
      glow.addColorStop(1, "rgba(255,170,60,0)");
      c.fillStyle = glow;
      c.fillRect(lx - 200, ly - 200, 400, 400);
    }
    c.fillStyle = "#0d2032";
    c.beginPath();
    c.moveTo(lx - 27, ly - 26); c.lineTo(lx, ly - 46); c.lineTo(lx + 27, ly - 26);
    c.closePath(); c.fill();
    c.fillRect(lx - 25, ly + 30, 50, 9);
    const glass = c.createLinearGradient(lx - 22, ly, lx + 22, ly);
    if (state.lanternLit) {
      glass.addColorStop(0, "#e86a2e"); glass.addColorStop(0.5, "#ffd94d");
      glass.addColorStop(1, "#e86a2e");
    } else {
      glass.addColorStop(0, "#274b5c"); glass.addColorStop(0.5, "#3d6a7a");
      glass.addColorStop(1, "#274b5c");
    }
    c.fillStyle = glass;
    roundedRect(c, lx - 22, ly - 26, 44, 56, 7); c.fill();
    if (state.lanternLit) { // flame
      const flick = Math.sin(state.t * 11) * 2.4;
      c.fillStyle = "#fff3c4";
      c.beginPath();
      c.ellipse(lx + flick * 0.4, ly + 6, 8, 17 + flick, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.strokeStyle = "#0d2032"; c.lineWidth = 4;
    roundedRect(c, lx - 22, ly - 26, 44, 56, 7); c.stroke();
    c.beginPath(); c.moveTo(lx, ly - 26); c.lineTo(lx, ly + 30); c.stroke();
  }

  function paintNoticeBoard(c, state) {
    const x = 688, y = 336;
    c.fillStyle = "#2b1d10";
    c.fillRect(x + 12, y + 96, 13, 150);
    c.fillRect(x + 96, y + 96, 13, 150);
    c.fillStyle = "#4a3520";
    roundedRect(c, x, y, 122, 108, 6); c.fill();
    c.strokeStyle = "#c9963c"; c.lineWidth = 3;
    roundedRect(c, x + 4, y + 4, 114, 100, 5); c.stroke();
    c.fillStyle = "#f3e5c3";
    c.font = "bold 15px Georgia, serif"; c.textAlign = "center";
    c.fillText("HARBOUR", x + 61, y + 26);
    c.fillText("NOTICES", x + 61, y + 45);
    // Pinned tide table and the bell-signal card.
    c.fillStyle = "#e8dcc0"; c.fillRect(x + 14, y + 56, 42, 42);
    c.fillStyle = "#fff6df"; c.fillRect(x + 64, y + 56, 42, 42);
    c.fillStyle = "#54402c";
    for (let i = 0; i < 4; i++) {
      c.fillRect(x + 19, y + 64 + i * 8, 32, 3);
      c.fillRect(x + 69, y + 64 + i * 8, 32, 3);
    }
    c.fillStyle = "#b3402e";
    c.beginPath(); c.arc(x + 35, y + 58, 4, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + 85, y + 58, 4, 0, Math.PI * 2); c.fill();
    if (!state.paperTaken) { // the dry old poster, corner lifting
      c.fillStyle = "#e8dcc0";
      c.beginPath();
      c.moveTo(x + 88, y + 104); c.lineTo(x + 116, y + 104);
      c.lineTo(x + 116, y + 78);
      c.quadraticCurveTo(x + 100, y + 92, x + 88, y + 104);
      c.closePath(); c.fill();
    }
  }

  function paintCrateStack(c, state) {
    const crate = (x, y, w, h, open) => {
      c.fillStyle = "#6e4f2a";
      c.fillRect(x, y, w, h);
      c.strokeStyle = "#3d2c1c"; c.lineWidth = 4;
      c.strokeRect(x, y, w, h);
      c.beginPath();
      c.moveTo(x, y); c.lineTo(x + w, y + h);
      c.moveTo(x + w, y); c.lineTo(x, y + h);
      c.lineWidth = 3; c.stroke();
      if (open) {
        c.fillStyle = "#241708";
        c.fillRect(x + 6, y - 8, w - 12, 14);
        c.save();
        c.translate(x, y);
        c.rotate(-0.9);
        c.fillStyle = "#7d5a30";
        c.fillRect(0, -12, w, 13);
        c.strokeStyle = "#3d2c1c"; c.strokeRect(0, -12, w, 13);
        c.restore();
      }
    };
    crate(872, 512, 96, 74, state.crateOpen);
    crate(896, 446, 72, 66, false);
    // Barrels beside the crates.
    for (const [x, y] of [[806, 522], [842, 534]]) {
      c.fillStyle = "#54402c";
      c.beginPath(); c.ellipse(x, y + 32, 27, 34, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#241708"; c.lineWidth = 4;
      for (const dy of [8, 32, 56]) {
        c.beginPath(); c.ellipse(x, y + dy, 26, 7, 0, 0, Math.PI * 2); c.stroke();
      }
    }
  }

  function paintUpturnedBoat(c) {
    // Bram's little boat turned over on the pier, hull up.
    c.save();
    c.translate(468, 574);
    const hull = c.createLinearGradient(0, -76, 0, 0);
    hull.addColorStop(0, "#2c5a66");
    hull.addColorStop(1, "#17384a");
    c.fillStyle = hull;
    c.beginPath();
    c.moveTo(-104, 0);
    c.quadraticCurveTo(-96, -62, -30, -76);
    c.quadraticCurveTo(58, -86, 104, -8);
    c.quadraticCurveTo(30, 8, -104, 0);
    c.closePath(); c.fill();
    c.strokeStyle = "rgba(10,26,40,0.7)"; c.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(-96 + i * 8, -14 - i * 15);
      c.quadraticCurveTo(0, -30 - i * 16, 96 - i * 6, -16 - i * 13);
      c.stroke();
    }
    c.fillStyle = "#c9963c";
    c.font = "italic bold 19px Georgia, serif"; c.textAlign = "center";
    c.fillText("Pipit", 2, -34);
    c.restore();
  }

  function paintTideGauge(c, state) {
    const x = 150;
    c.fillStyle = "#2b1d10";
    c.fillRect(x - 8, 428, 16, 168);
    c.fillStyle = "#f3e5c3";
    c.fillRect(x - 13, 436, 26, 104);
    c.fillStyle = "#17384a";
    c.font = "bold 15px Georgia, serif"; c.textAlign = "center";
    for (let i = 0; i < 5; i++) {
      c.fillRect(x - 13, 448 + i * 20, i % 2 ? 13 : 26, 3);
      c.fillText(String(5 - i), x + 22, 456 + i * 20);
    }
    if (!state.rulerTaken) {
      // The flat iron tide ruler leaning in the mud at its foot.
      c.save();
      c.translate(x + 34, 596);
      c.rotate(0.5);
      c.fillStyle = "#8fa5ad";
      c.fillRect(-5, -64, 10, 70);
      c.fillStyle = "#42565e";
      for (let i = 0; i < 6; i++) c.fillRect(-5, -58 + i * 11, 6, 2);
      c.restore();
    }
  }

  function paintGulls(c, state) {
    c.strokeStyle = "rgba(20,36,52,0.9)"; c.lineWidth = 3.4; c.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const speed = 9 + i * 2.4;
      const x = ((state.t * speed + i * 310) % 1420) - 70;
      const y = 120 + i * 34 + Math.sin(state.t * 1.3 + i * 2) * 12;
      const flap = Math.sin(state.t * 6 + i * 1.9) * 7;
      c.beginPath();
      c.moveTo(x - 17, y - flap);
      c.quadraticCurveTo(x - 6, y + 4, x, y);
      c.quadraticCurveTo(x + 6, y + 4, x + 17, y - flap);
      c.stroke();
    }
    // One gull with opinions, standing on the mooring post.
    const gx = 66, gy = 494;
    c.fillStyle = "#eef2ee";
    c.beginPath(); c.ellipse(gx, gy - 14, 21, 13, -0.25, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(gx + 17, gy - 27, 9, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#f29a3e";
    c.beginPath();
    c.moveTo(gx + 25, gy - 28); c.lineTo(gx + 40, gy - 24); c.lineTo(gx + 25, gy - 21);
    c.closePath(); c.fill();
    c.fillStyle = "#122636";
    c.beginPath(); c.arc(gx + 19, gy - 29, 2.2, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#c8d4d2"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(gx - 18, gy - 18); c.quadraticCurveTo(gx - 2, gy - 26, gx + 12, gy - 16); c.stroke();
  }

  function paintFog(c, state) {
    const amount = state.fog || 0;
    if (amount <= 0.01) return;
    for (let i = 0; i < 6; i++) {
      const y = 408 + i * 34;
      const x = ((state.t * (7 + i * 2) + i * 260) % 1600) - 160;
      const grad = c.createRadialGradient(x, y, 10, x, y, 330);
      grad.addColorStop(0, `rgba(214,230,228,${0.34 * amount})`);
      grad.addColorStop(1, "rgba(214,230,228,0)");
      c.fillStyle = grad;
      c.beginPath(); c.ellipse(x, y, 340, 42, 0, 0, Math.PI * 2); c.fill();
    }
  }

  // Brass rings on usable hotspots: the cursor's promise, visible in stills.
  function paintHotspotRings(c, hotspots, state, hoveredId) {
    if (!state.showRings) return;
    for (const spot of hotspots) {
      if (spot.hidden && spot.hidden(state)) continue;
      const pulse = 1 + Math.sin(state.t * 3 + spot.ring[0] * 0.02) * 0.14;
      const hovered = spot.id === hoveredId;
      c.strokeStyle = hovered ? "#ffd94d" : "rgba(255,205,100,0.85)";
      c.lineWidth = hovered ? 4 : 3;
      c.beginPath();
      c.arc(spot.ring[0], spot.ring[1], 13 * pulse, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = hovered ? "#ffd94d" : "rgba(255,205,100,0.9)";
      c.beginPath(); c.arc(spot.ring[0], spot.ring[1], 3.6, 0, Math.PI * 2); c.fill();
    }
  }

  function paintHarbour(c, state) {
    paintSky(c, state.t);
    paintMoon(c);
    paintHillsAndMarkers(c, state);
    paintFerryMoth(c, state);
    paintMudflats(c, state);
    paintPier(c);
    paintTideGauge(c, state);
    paintUpturnedBoat(c);
    paintNoticeBoard(c, state);
    paintLanternPost(c, state);
    paintCrateStack(c, state);
    paintBellTower(c, state);
    paintGulls(c, state);
  }

  return { paintHarbour, paintFog, paintHotspotRings, roundedRect };
})();
