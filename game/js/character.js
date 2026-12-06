// character.js — Wren the bell-ringer's apprentice (yellow raincoat, red
// scarf: a silhouette you can pick out shrunk to a thumbnail) and Bram the
// ferryman, seated mending his net. Both are drawn shapes, no sprites.
"use strict";
const Characters = (() => {
  // Wren walks the pier lane; feetY is where her boots meet the boards.
  function drawWren(c, wren, t) {
    const walking = Math.abs(wren.targetX - wren.x) > 4;
    const bob = walking ? Math.abs(Math.sin(t * 9)) * 5 : Math.sin(t * 1.8) * 1.6;
    const swing = walking ? Math.sin(t * 9) * 15 : 0;
    const x = wren.x, feet = wren.feetY - bob;
    const dir = wren.facing;

    c.save();
    // Soft shadow on the boards.
    c.fillStyle = "rgba(8,14,20,0.4)";
    c.beginPath(); c.ellipse(x, wren.feetY + 7, 34, 8, 0, 0, Math.PI * 2); c.fill();
    c.translate(x, feet);
    c.scale(dir, 1);

    // Legs in dark waders, swinging while she walks.
    c.strokeStyle = "#22384a"; c.lineWidth = 13; c.lineCap = "round";
    c.beginPath(); c.moveTo(-4, -52); c.lineTo(-4 + swing, -4); c.stroke();
    c.beginPath(); c.moveTo(7, -52); c.lineTo(7 - swing, -4); c.stroke();
    // Boots.
    c.fillStyle = "#122636";
    c.fillRect(-13 + swing, -11, 24, 11);
    c.fillRect(-2 - swing, -11, 24, 11);

    // The yellow raincoat: a bell of a coat, brighter than anything else.
    const coat = c.createLinearGradient(-26, -128, 30, -46);
    coat.addColorStop(0, "#ffd94d");
    coat.addColorStop(0.65, "#f2b92e");
    coat.addColorStop(1, "#d99416");
    c.fillStyle = coat;
    c.beginPath();
    c.moveTo(-9, -126);
    c.quadraticCurveTo(20, -130, 24, -104);
    c.quadraticCurveTo(31, -70, 34, -44);
    c.quadraticCurveTo(2, -34, -30, -44);
    c.quadraticCurveTo(-27, -82, -20, -108);
    c.quadraticCurveTo(-17, -122, -9, -126);
    c.closePath(); c.fill();
    c.strokeStyle = "rgba(122,77,22,0.65)"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(7, -124); c.quadraticCurveTo(11, -84, 13, -46); c.stroke();
    // Coat buttons and a pocket with something in it.
    c.fillStyle = "#7a4d16";
    for (const y of [-108, -90, -72]) {
      c.beginPath(); c.arc(11, y, 3.2, 0, Math.PI * 2); c.fill();
    }
    c.strokeStyle = "rgba(122,77,22,0.8)"; c.lineWidth = 2.6;
    c.strokeRect(-24, -68, 19, 17);

    // Arm swinging opposite the legs; the far arm rests at her side.
    c.strokeStyle = "#e8a81e"; c.lineWidth = 12;
    c.beginPath();
    c.moveTo(14, -112);
    c.quadraticCurveTo(28, -88, 24 - swing * 0.7, -62);
    c.stroke();
    c.fillStyle = "#e8b48c";
    c.beginPath(); c.arc(24 - swing * 0.7, -58, 7, 0, Math.PI * 2); c.fill();

    // Head, dark bob hair, and the red scarf that flies when she hurries.
    c.fillStyle = "#f0c096";
    c.beginPath(); c.arc(4, -142, 19, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#2b1d2e";
    c.beginPath();
    c.arc(1, -148, 20, Math.PI * 0.85, Math.PI * 2.05);
    c.quadraticCurveTo(22, -128, 15, -122);
    c.quadraticCurveTo(4, -132, -14, -122);
    c.quadraticCurveTo(-20, -134, -17, -146);
    c.closePath(); c.fill();
    c.fillStyle = "#122636"; // eye
    c.beginPath(); c.arc(15, -142, 2.6, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#b3402e"; c.lineWidth = 9;
    const flutter = walking ? Math.sin(t * 7) * 6 : Math.sin(t * 2.1) * 3;
    c.beginPath();
    c.moveTo(-6, -124);
    c.quadraticCurveTo(-30, -118 + flutter, -46, -104 + flutter * 1.6);
    c.stroke();
    c.fillStyle = "#b3402e";
    c.beginPath(); c.ellipse(2, -123, 17, 8, 0.15, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  // Bram sits on a crate at the left of the pier, mending a net across his
  // knees. His needle hand moves; when he talks, his head lifts.
  function drawBram(c, bram, t) {
    const x = bram.x, feet = bram.feetY;
    const needle = Math.sin(t * 2.6) * 7;
    const headLift = bram.talking ? -4 : Math.sin(t * 0.9) * 2;

    c.save();
    c.fillStyle = "rgba(8,14,20,0.4)";
    c.beginPath(); c.ellipse(x, feet + 7, 52, 9, 0, 0, Math.PI * 2); c.fill();
    // His crate seat.
    c.fillStyle = "#5d4226";
    c.fillRect(x - 42, feet - 46, 84, 46);
    c.strokeStyle = "#33240f"; c.lineWidth = 3.5;
    c.strokeRect(x - 42, feet - 46, 84, 46);
    c.beginPath();
    c.moveTo(x - 42, feet - 46); c.lineTo(x + 42, feet);
    c.moveTo(x + 42, feet - 46); c.lineTo(x - 42, feet);
    c.stroke();
    // Legs stretched out, boots crossed at the ankle.
    c.strokeStyle = "#33424e"; c.lineWidth = 15; c.lineCap = "round";
    c.beginPath(); c.moveTo(x - 8, feet - 52); c.lineTo(x + 52, feet - 14); c.stroke();
    c.beginPath(); c.moveTo(x + 10, feet - 54); c.lineTo(x + 62, feet - 30); c.stroke();
    c.fillStyle = "#16242f";
    c.fillRect(x + 44, feet - 24, 30, 13);
    c.fillRect(x + 54, feet - 40, 30, 13);
    // Oilskin coat, teal gone grey with years.
    const coat = c.createLinearGradient(x - 34, feet - 150, x + 36, feet - 46);
    coat.addColorStop(0, "#3d7a86");
    coat.addColorStop(1, "#24505e");
    c.fillStyle = coat;
    c.beginPath();
    c.moveTo(x - 30, feet - 48);
    c.quadraticCurveTo(x - 40, feet - 118, x - 16, feet - 140);
    c.quadraticCurveTo(x + 16, feet - 152, x + 32, feet - 126);
    c.quadraticCurveTo(x + 40, feet - 84, x + 34, feet - 48);
    c.closePath(); c.fill();
    // The net across his knees: a lattice of pale cord.
    c.strokeStyle = "rgba(216,199,160,0.85)"; c.lineWidth = 1.8;
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.moveTo(x - 34 + i * 13, feet - 66);
      c.quadraticCurveTo(x - 20 + i * 13, feet - 40, x - 28 + i * 13, feet - 16);
      c.stroke();
      c.beginPath();
      c.moveTo(x - 36, feet - 62 + i * 9);
      c.quadraticCurveTo(x + 2, feet - 52 + i * 9, x + 38, feet - 64 + i * 9);
      c.stroke();
    }
    // Arms: one holds the net, one works the needle.
    c.strokeStyle = "#24505e"; c.lineWidth = 13;
    c.beginPath();
    c.moveTo(x - 24, feet - 122);
    c.quadraticCurveTo(x - 44, feet - 88, x - 30, feet - 62);
    c.stroke();
    c.beginPath();
    c.moveTo(x + 26, feet - 120);
    c.quadraticCurveTo(x + 44, feet - 92, x + 18 + needle, feet - 66);
    c.stroke();
    c.fillStyle = "#d99e72";
    c.beginPath(); c.arc(x - 29, feet - 60, 7.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + 18 + needle, feet - 64, 7.5, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#e8dcc0"; c.lineWidth = 2.4; // needle and twine
    c.beginPath();
    c.moveTo(x + 18 + needle, feet - 64);
    c.lineTo(x + 30 + needle, feet - 80);
    c.stroke();
    // Head: white beard, sou'wester hat, eyes on Wren when talking.
    const hy = feet - 162 + headLift;
    c.fillStyle = "#e0aa7e";
    c.beginPath(); c.arc(x + 2, hy, 21, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#e8e2d4"; // beard
    c.beginPath();
    c.moveTo(x - 16, hy + 4);
    c.quadraticCurveTo(x - 10, hy + 44, x + 4, hy + 52);
    c.quadraticCurveTo(x + 20, hy + 42, x + 20, hy + 2);
    c.quadraticCurveTo(x + 4, hy + 16, x - 16, hy + 4);
    c.closePath(); c.fill();
    c.fillStyle = "#122636";
    c.beginPath(); c.arc(x + 12, hy - 3, 2.8, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#e8e2d4"; c.lineWidth = 4; // brow
    c.beginPath(); c.moveTo(x + 5, hy - 10); c.lineTo(x + 18, hy - 9); c.stroke();
    c.fillStyle = "#c9963c"; // sou'wester
    c.beginPath(); c.ellipse(x, hy - 16, 34, 9, -0.06, 0, Math.PI * 2); c.fill();
    c.beginPath();
    c.moveTo(x - 21, hy - 16);
    c.quadraticCurveTo(x - 18, hy - 42, x + 2, hy - 44);
    c.quadraticCurveTo(x + 22, hy - 42, x + 21, hy - 16);
    c.closePath(); c.fill();
    c.restore();
  }

  return { drawWren, drawBram };
})();
