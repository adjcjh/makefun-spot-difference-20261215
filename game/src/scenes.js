// Three hand-drawn canvas scenes. Each draw(ctx, twin) paints the same
// picture twice; when twin is true it quietly changes seven details.
// The diff list gives the click target for every changed detail.

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill; c.fill();
}
function ellipse(c, x, y, rx, ry, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = fill; c.fill();
}
function box(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = "round"; c.stroke();
}
function sky(c, top, bottom) {
  const g = c.createLinearGradient(0, 0, 0, 420);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  box(c, 0, 0, 560, 420, g);
}
function cloud(c, x, y, s, fill) {
  ellipse(c, x, y, 42 * s, 15 * s, fill);
  ellipse(c, x - 26 * s, y + 5 * s, 28 * s, 11 * s, fill);
  ellipse(c, x + 28 * s, y + 5 * s, 30 * s, 12 * s, fill);
}
function bird(c, x, y, s, stroke) {
  c.beginPath();
  c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = stroke; c.lineWidth = 2.6 * s; c.lineCap = "round"; c.stroke();
}
function tree(c, x, y, s, leaf, trunk = "#7a4a2b") {
  box(c, x - 5 * s, y - 46 * s, 10 * s, 46 * s, trunk);
  circle(c, x, y - 78 * s, 34 * s, leaf);
  circle(c, x - 26 * s, y - 56 * s, 24 * s, leaf);
  circle(c, x + 26 * s, y - 56 * s, 24 * s, leaf);
}
function house(c, x, y, w, h, wall, roof, litWindow) {
  box(c, x, y, w, h, wall);
  tri(c, x - 8, y, x + w / 2, y - h * 0.62, x + w + 8, y, roof);
  box(c, x + w * 0.42, y + h * 0.45, w * 0.18, h * 0.55, "#6b4226");
  box(c, x + w * 0.14, y + h * 0.28, w * 0.18, h * 0.24, litWindow ? "#ffd76a" : "#33506e");
  box(c, x + w * 0.68, y + h * 0.28, w * 0.18, h * 0.24, "#ffd76a");
  c.strokeStyle = "#00000022"; c.lineWidth = 2;
  c.strokeRect(x + w * 0.14, y + h * 0.28, w * 0.18, h * 0.24);
  c.strokeRect(x + w * 0.68, y + h * 0.28, w * 0.18, h * 0.24);
}
function boat(c, x, y, s, sail, hull, flag) {
  line(c, x, y - 88 * s, x, y, "#5d3a1f", 4 * s);
  tri(c, x + 4 * s, y - 84 * s, x + 4 * s, y - 8 * s, x + 52 * s, y - 8 * s, sail);
  tri(c, x - 4 * s, y - 70 * s, x - 4 * s, y - 8 * s, x - 38 * s, y - 8 * s, "#fff7e6");
  if (flag) tri(c, x, y - 88 * s, x, y - 72 * s, x + 26 * s, y - 80 * s, "#e4572e");
  c.beginPath();
  c.moveTo(x - 58 * s, y); c.lineTo(x + 62 * s, y);
  c.lineTo(x + 42 * s, y + 24 * s); c.lineTo(x - 38 * s, y + 24 * s);
  c.closePath(); c.fillStyle = hull; c.fill();
  box(c, x - 58 * s, y - 4 * s, 120 * s, 6 * s, "#8a5a33");
}
function lantern(c, x, y, r, fill) {
  ellipse(c, x, y, r * 0.82, r, fill);
  c.strokeStyle = "#00000030"; c.lineWidth = 1.6;
  for (const k of [-0.5, 0, 0.5]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(k) * r + 2, r, 0, 0, Math.PI * 2); c.stroke();
  }
  box(c, x - r * 0.4, y - r - 4, r * 0.8, 6, "#8a5a33");
  box(c, x - r * 0.4, y + r - 2, r * 0.8, 6, "#8a5a33");
  line(c, x, y + r + 4, x, y + r + 16, "#c2431f", 3);
}

function drawHarbor(c, twin) {
  sky(c, "#8ec9e8", "#ffe8c2");
  // 1: the sun shrinks and cools in the twin
  circle(c, 462, 74, twin ? 30 : 40, twin ? "#ffb35c" : "#ffd76a");
  circle(c, 462, 74, twin ? 40 : 52, "#ffd76a33");
  cloud(c, 120, 58, 1, "#ffffffcc");
  cloud(c, 330, 42, 0.75, "#ffffffb3");
  cloud(c, 505, 140, 0.6, "#ffffff99");
  // 3: one gull of the flock vanishes
  bird(c, 238, 82, 1, "#33506e");
  bird(c, 282, 62, 0.8, "#33506e");
  if (!twin) bird(c, 322, 88, 0.9, "#33506e");
  bird(c, 196, 112, 0.7, "#33506e");
  // distant headland and sea
  tri(c, 0, 238, 150, 168, 300, 238, "#7fae8e");
  tri(c, 330, 238, 470, 182, 560, 238, "#93bc9c");
  box(c, 0, 238, 560, 182, "#2e7fa3");
  const rnd = seeded(7);
  c.strokeStyle = "#ffffff66"; c.lineWidth = 2.4; c.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const x = rnd() * 540 + 8, y = 252 + rnd() * 150, w = 12 + rnd() * 26;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke();
  }
  ellipse(c, 462, 300, 34, 90, "#ffd76a2e");
  // 4: lighthouse lamp changes colour
  box(c, 52, 128, 34, 118, "#fdf6e9");
  box(c, 52, 152, 34, 18, "#e4572e");
  box(c, 52, 190, 34, 18, "#e4572e");
  box(c, 46, 112, 46, 18, "#33506e");
  circle(c, 69, 121, 8, twin ? "#7ee0d2" : "#ffe27a");
  tri(c, 44, 112, 69, 92, 94, 112, "#e4572e");
  box(c, 62, 214, 14, 32, "#33506e");
  ellipse(c, 69, 252, 52, 12, "#6d8f7a");
  // shore houses; 6: a window goes dark
  box(c, 150, 232, 270, 16, "#c9a86a");
  house(c, 168, 182, 66, 52, "#fff1d6", "#c95d3b", !twin);
  house(c, 248, 190, 58, 44, "#ffe3ec", "#7a4a8e", true);
  house(c, 318, 178, 70, 56, "#e6f4ea", "#177e89", true);
  tree(c, 150, 238, 0.62, "#4e9a51");
  tree(c, 408, 240, 0.55, "#5da85f");
  // boats; 2: big sail recolours, 7: small boat loses its flag
  boat(c, 150, 322, 1, twin ? "#177e89" : "#e4572e", "#7a4a2b", true);
  boat(c, 368, 300, 0.72, "#fdf6e9", "#33506e", !twin);
  boat(c, 492, 348, 0.55, "#f2b134", "#8e4a6b", true);
  // dock with crates; 5: one barrel goes missing
  box(c, 396, 382, 164, 14, "#8a5a33");
  for (let x = 404; x < 556; x += 24) box(c, x, 382, 4, 34, "#6b4226");
  box(c, 424, 348, 34, 34, "#c98d4b");
  c.strokeStyle = "#8a5a33"; c.lineWidth = 3; c.strokeRect(424, 348, 34, 34);
  line(c, 424, 348, 458, 382, "#8a5a33", 3);
  if (!twin) {
    box(c, 466, 350, 26, 32, "#a9713d");
    ellipse(c, 479, 350, 13, 5, "#c98d4b");
    box(c, 466, 360, 26, 5, "#6b4226");
  }
  box(c, 502, 356, 30, 26, "#b57e42");
  c.strokeRect(502, 356, 30, 26);
  lantern(c, 414, 330, 13, "#ff8c5a");
  line(c, 414, 382, 414, 348, "#5d3a1f", 4);
}

function drawGarden(c, twin) {
  sky(c, "#bfe8d8", "#fdf3d0");
  circle(c, 66, 62, 34, "#ffd76a");
  cloud(c, 240, 52, 0.9, "#ffffffcc");
  cloud(c, 470, 76, 0.7, "#ffffffb3");
  // 4: an extra butterfly appears in the twin
  const butterfly = (x, y, col) => {
    ellipse(c, x - 9, y, 10, 7, col); ellipse(c, x + 9, y, 10, 7, col);
    ellipse(c, x, y + 3, 3, 9, "#33506e");
  };
  butterfly(180, 110, "#e58ec2");
  butterfly(430, 128, "#7ab8e8");
  if (twin) butterfly(322, 92, "#f2b134");
  // hedge and lawn
  box(c, 0, 196, 560, 60, "#5da85f");
  const rnd = seeded(21);
  for (let i = 0; i < 60; i++) circle(c, rnd() * 560, 200 + rnd() * 48, 9 + rnd() * 10, i % 2 ? "#6cb56d" : "#4e9a51");
  box(c, 0, 256, 560, 164, "#8fd07a");
  ellipse(c, 280, 392, 300, 44, "#7cc46a");
  // flower beds; 3: one patch changes colour
  const bed = (x, y, col, seed) => {
    const r = seeded(seed);
    ellipse(c, x, y, 74, 20, "#6b4226");
    for (let i = 0; i < 26; i++) {
      const fx = x - 64 + r() * 128, fy = y - 12 + r() * 22;
      line(c, fx, fy + 8, fx, fy, "#3e7d3a", 2);
      circle(c, fx, fy, 5, col);
      circle(c, fx, fy, 2, "#fff3c4");
    }
  };
  bed(96, 356, "#e4572e", 3);
  bed(464, 356, twin ? "#7a4a8e" : "#e58ec2", 5);
  bed(280, 402, "#f2b134", 9);
  tree(c, 70, 262, 1.05, "#4e9a51");
  tree(c, 498, 258, 0.95, "#5da85f");
  // birdhouse; 7: its round door becomes a heart-ish square
  line(c, 498, 258, 498, 196, "#7a4a2b", 6);
  box(c, 478, 150, 40, 44, "#c95d3b");
  tri(c, 472, 150, 498, 126, 524, 150, "#33506e");
  if (twin) box(c, 490, 162, 16, 16, "#22304a");
  else circle(c, 498, 170, 9, "#22304a");
  line(c, 486, 194, 510, 194, "#7a4a2b", 4);
  // tea table under a parasol; 6: parasol gains a stripe colour swap
  line(c, 280, 322, 280, 196, "#8a5a33", 6);
  for (let i = 0; i < 6; i++) {
    const a1 = Math.PI + (i * Math.PI) / 6, a2 = Math.PI + ((i + 1) * Math.PI) / 6;
    tri(c, 280, 196, 280 + Math.cos(a1) * 132, 196 + Math.sin(a1) * 58,
      280 + Math.cos(a2) * 132, 196 + Math.sin(a2) * 58,
      i % 2 ? "#fdf6e9" : (twin && i === 2 ? "#177e89" : "#e4572e"));
  }
  ellipse(c, 280, 322, 104, 20, "#fffdf6");
  box(c, 272, 322, 16, 52, "#d8c49a");
  ellipse(c, 280, 378, 44, 8, "#c9ae7c");
  // 1: teapot recolours
  ellipse(c, 238, 300, 30, 22, twin ? "#7a4a8e" : "#177e89");
  tri(c, 212, 296, 192, 284, 214, 310, twin ? "#7a4a8e" : "#177e89");
  c.beginPath(); c.arc(272, 300, 14, -1.2, 1.2);
  c.strokeStyle = twin ? "#7a4a8e" : "#177e89"; c.lineWidth = 6; c.stroke();
  circle(c, 238, 276, 7, "#f2b134");
  // cups; 2: the right cup vanishes
  const cup = (x, y) => {
    box(c, x - 13, y - 10, 26, 16, "#fffdf6");
    c.strokeStyle = "#c9ae7c"; c.lineWidth = 2; c.strokeRect(x - 13, y - 10, 26, 16);
    ellipse(c, x, y + 10, 18, 4, "#e8d9ba");
    box(c, x - 13, y - 10, 26, 5, "#a9713d");
  };
  cup(300, 308);
  if (!twin) cup(342, 312);
  // cake stand and cat; 5: cat loses its stripes
  line(c, 196, 322, 196, 296, "#c9ae7c", 5);
  ellipse(c, 196, 296, 30, 7, "#fffdf6");
  box(c, 176, 276, 40, 18, "#e58ec2");
  box(c, 176, 276, 40, 6, "#fff1f7");
  circle(c, 196, 272, 6, "#c2431f");
  ellipse(c, 404, 344, 34, 20, "#f2a65a");
  circle(c, 436, 330, 17, "#f2a65a");
  tri(c, 424, 318, 428, 302, 436, 316, "#f2a65a");
  tri(c, 438, 316, 448, 304, 450, 320, "#f2a65a");
  if (!twin) {
    line(c, 388, 330, 388, 356, "#c97b3d", 5);
    line(c, 404, 328, 404, 360, "#c97b3d", 5);
    line(c, 420, 332, 420, 358, "#c97b3d", 5);
  }
  c.beginPath(); c.arc(372, 338, 20, 2.6, 5.4);
  c.strokeStyle = "#f2a65a"; c.lineWidth = 9; c.lineCap = "round"; c.stroke();
  circle(c, 431, 328, 2.6, "#22304a");
  circle(c, 443, 328, 2.6, "#22304a");
}

function drawMarket(c, twin) {
  sky(c, "#1d2a52", "#4a3a6b");
  // 4: the moon thins in the twin
  circle(c, 486, 66, 30, "#f7ead2");
  circle(c, 486 + (twin ? 10 : 20), 58, 26, "#24335e");
  const rnd = seeded(33);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 560, y = rnd() * 190;
    circle(c, x, y, rnd() * 1.8 + 0.6, "#ffffffcc");
  }
  // 2: one bright star is gone
  const star = (x, y, r) => {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fillStyle = "#ffd76a"; c.fill();
  };
  star(120, 58, 11);
  if (!twin) star(258, 44, 9);
  star(372, 84, 8);
  // rooftops
  box(c, 0, 170, 560, 90, "#2c3866");
  tri(c, -10, 176, 90, 118, 190, 176, "#232f57");
  tri(c, 150, 176, 280, 104, 410, 176, "#28335e");
  tri(c, 380, 176, 480, 122, 570, 176, "#232f57");
  const r2 = seeded(8);
  for (let i = 0; i < 22; i++) {
    box(c, 14 + r2() * 520, 186 + r2() * 52, 13, 17, r2() > 0.35 ? "#ffd76a" : "#3d4c80");
  }
  // string lights; 7: one bulb goes dark
  c.beginPath(); c.moveTo(0, 132);
  c.quadraticCurveTo(280, 196, 560, 126);
  c.strokeStyle = "#10182f"; c.lineWidth = 3; c.stroke();
  const bulbCols = ["#ff8c5a", "#ffd76a", "#7ee0d2", "#e58ec2"];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const x = (1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * 280 + t * t * 560;
    const y = (1 - t) * (1 - t) * 132 + 2 * (1 - t) * t * 196 + t * t * 126;
    const dark = twin && i === 8;
    circle(c, x, y + 10, 7, dark ? "#3d4c80" : bulbCols[i % 4]);
    if (!dark) circle(c, x, y + 10, 13, bulbCols[i % 4] + "33");
  }
  box(c, 0, 336, 560, 84, "#3a2c4f");
  ellipse(c, 280, 404, 320, 34, "#46365e");
  // stalls; 3: left awning stripe swaps colour, 6: sign symbol changes
  const stall = (x, awnA, awnB, sign) => {
    box(c, x, 258, 150, 86, "#6b4a35");
    box(c, x + 8, 276, 134, 10, "#8a5a33");
    for (let i = 0; i < 6; i++) {
      box(c, x - 8 + i * 28, 222, 28, 34, i % 2 ? awnB : awnA);
      circle(c, x + 6 + i * 28, 256, 14, i % 2 ? awnB : awnA);
    }
    box(c, x + 52, 188, 46, 30, "#fdf6e9");
    c.strokeStyle = "#8a5a33"; c.lineWidth = 3; c.strokeRect(x + 52, 188, 46, 30);
    c.fillStyle = "#c2431f"; c.font = "900 22px sans-serif";
    c.textAlign = "center"; c.fillText(sign, x + 75, 211);
    const r = seeded(x);
    for (let i = 0; i < 14; i++) {
      circle(c, x + 18 + r() * 114, 300 + r() * 30, 8 + r() * 5,
        ["#e4572e", "#f2b134", "#7ee0d2", "#e58ec2"][i % 4]);
    }
  };
  stall(36, twin ? "#177e89" : "#e4572e", "#fdf6e9", twin ? "★" : "♥");
  stall(374, "#7a4a8e", "#fdf6e9", "☾");
  // hanging lanterns; 1: the middle one recolours
  line(c, 226, 196, 226, 216, "#10182f", 3);
  lantern(c, 226, 240, 22, "#ff8c5a");
  line(c, 280, 186, 280, 206, "#10182f", 3);
  lantern(c, 280, 232, 26, twin ? "#7ee0d2" : "#ffd76a");
  line(c, 334, 196, 334, 216, "#10182f", 3);
  lantern(c, 334, 240, 22, "#e58ec2");
  // 5: an extra balloon drifts in
  const balloon = (x, y, col) => {
    ellipse(c, x, y, 17, 21, col);
    tri(c, x - 4, y + 20, x + 4, y + 20, x, y + 27, col);
    c.beginPath(); c.moveTo(x, y + 27);
    c.quadraticCurveTo(x - 8, y + 48, x + 2, y + 70);
    c.strokeStyle = "#fdf6e9"; c.lineWidth = 2; c.stroke();
  };
  balloon(216, 316, "#e4572e");
  balloon(344, 322, "#177e89");
  if (twin) balloon(280, 306, "#f2b134");
  // cobbles
  const r3 = seeded(14);
  c.strokeStyle = "#ffffff1f"; c.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    c.beginPath();
    c.ellipse(r3() * 560, 356 + r3() * 56, 20 + r3() * 16, 7, 0, 0, Math.PI * 2);
    c.stroke();
  }
}

export const SCENES = [
  {
    name: "Harbor at Dawn", seconds: 150, draw: drawHarbor,
    diffs: [
      { x: 462, y: 74, r: 44, label: "the sun" },
      { x: 178, y: 282, r: 46, label: "the big sail" },
      { x: 322, y: 88, r: 30, label: "a missing gull" },
      { x: 69, y: 121, r: 26, label: "the lighthouse lamp" },
      { x: 479, y: 366, r: 30, label: "a missing barrel" },
      { x: 180, y: 206, r: 26, label: "a darkened window" },
      { x: 380, y: 240, r: 30, label: "a missing flag" },
    ],
  },
  {
    name: "Garden Tea Party", seconds: 150, draw: drawGarden,
    diffs: [
      { x: 238, y: 298, r: 40, label: "the teapot" },
      { x: 342, y: 310, r: 28, label: "a missing cup" },
      { x: 464, y: 356, r: 52, label: "the flower bed" },
      { x: 322, y: 92, r: 28, label: "an extra butterfly" },
      { x: 404, y: 344, r: 40, label: "the cat's stripes" },
      { x: 280, y: 168, r: 46, label: "the parasol stripe" },
      { x: 498, y: 170, r: 26, label: "the birdhouse door" },
    ],
  },
  {
    name: "Night Market", seconds: 165, draw: drawMarket,
    diffs: [
      { x: 280, y: 232, r: 34, label: "the middle lantern" },
      { x: 258, y: 44, r: 26, label: "a missing star" },
      { x: 70, y: 240, r: 46, label: "the stall awning" },
      { x: 492, y: 66, r: 38, label: "the moon" },
      { x: 280, y: 306, r: 34, label: "an extra balloon" },
      { x: 111, y: 203, r: 30, label: "the stall sign" },
      { x: 373, y: 168, r: 28, label: "a dark bulb" },
    ],
  },
];
