import { SCENES } from "./scenes.js";
import { chimeFound, thudWrong, fanfare, tickUrgent } from "./audio.js";

const W = 560, H = 420;
const $ = (id) => document.getElementById(id);
const left = $("left"), right = $("right");
const params = new URLSearchParams(location.search);

const state = {
  scene: 0, found: new Set(), hints: 3, score: 0, combo: 1,
  timeLeft: 0, playing: false, hintAt: null, misses: [],
  aim: { x: W / 2, y: H / 2, show: false }, lastFindAt: 0,
};
let timerId = null;

function scene() { return SCENES[state.scene]; }

function paint() {
  for (const [canvas, twin] of [[left, false], [right, true]]) {
    const c = canvas.getContext("2d");
    c.clearRect(0, 0, W, H);
    scene().draw(c, twin);
    // rings on every difference already found
    for (const i of state.found) {
      const d = scene().diffs[i];
      c.beginPath(); c.arc(d.x, d.y, d.r * 0.72, 0, Math.PI * 2);
      c.strokeStyle = "#e4572e"; c.lineWidth = 5; c.stroke();
      c.beginPath(); c.arc(d.x, d.y, d.r * 0.72 + 5, 0, Math.PI * 2);
      c.strokeStyle = "#ffffffcc"; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = "#e4572e";
      c.beginPath(); c.arc(d.x + d.r * 0.72, d.y - d.r * 0.72, 11, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#fff"; c.font = "900 13px sans-serif";
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("✓", d.x + d.r * 0.72, d.y - d.r * 0.72 + 1);
    }
    for (const m of state.misses) {
      c.strokeStyle = "#22304a99"; c.lineWidth = 4; c.lineCap = "round";
      line(c, m.x - 9, m.y - 9, m.x + 9, m.y + 9);
      line(c, m.x + 9, m.y - 9, m.x - 9, m.y + 9);
    }
    if (state.hintAt) {
      const d = scene().diffs[state.hintAt];
      c.beginPath(); c.arc(d.x, d.y, d.r + 14, 0, Math.PI * 2);
      c.strokeStyle = "#f2b134"; c.lineWidth = 4;
      c.setLineDash([10, 8]); c.stroke(); c.setLineDash([]);
    }
    if (state.aim.show) {
      c.strokeStyle = "#22304a"; c.lineWidth = 2.5;
      c.beginPath(); c.arc(state.aim.x, state.aim.y, 16, 0, Math.PI * 2); c.stroke();
      line(c, state.aim.x - 24, state.aim.y, state.aim.x - 8, state.aim.y);
      line(c, state.aim.x + 8, state.aim.y, state.aim.x + 24, state.aim.y);
      line(c, state.aim.x, state.aim.y - 24, state.aim.x, state.aim.y - 8);
      line(c, state.aim.x, state.aim.y + 8, state.aim.x, state.aim.y + 24);
    }
  }
}
function line(c, x1, y1, x2, y2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}

function fmt(sec) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

function refreshHud(message) {
  const total = scene().diffs.length;
  $("scene-name").textContent =
    `Scene ${state.scene + 1} of ${SCENES.length} · ${scene().name}`;
  $("remaining").textContent = total - state.found.size;
  $("found").textContent = `${state.found.size} / ${total}`;
  $("timer").textContent = fmt(Math.max(0, state.timeLeft));
  $("timer").parentElement.classList.toggle("warn", state.timeLeft <= 20 && state.playing);
  $("score").textContent = state.score;
  $("combo").textContent = `x${state.combo}`;
  $("hints-left").textContent = state.hints;
  $("hint").disabled = state.hints <= 0 || !state.playing;
  $("pips").innerHTML = scene().diffs
    .map((_, i) => `<span class="pip${state.found.has(i) ? " done" : ""}">${state.found.has(i) ? "✓" : i + 1}</span>`)
    .join("");
  if (message) $("message").textContent = message;
}

function startScene(index, keepScore = true) {
  state.scene = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  state.found = new Set();
  state.misses = [];
  state.hintAt = null;
  state.hints = 3;
  state.combo = 1;
  state.timeLeft = scene().seconds;
  state.playing = true;
  if (!keepScore) state.score = 0;
  $("overlay").hidden = true;
  clearInterval(timerId);
  timerId = setInterval(tick, 1000);
  paint();
  refreshHud(`Seven differences hide in ${scene().name}. Click either picture.`);
}

function tick() {
  if (!state.playing) return;
  state.timeLeft -= 1;
  if (state.timeLeft <= 10 && state.timeLeft > 0) tickUrgent();
  if (state.timeLeft <= 0) {
    state.playing = false;
    clearInterval(timerId);
    showOverlay("Time's up",
      `You found ${state.found.size} of ${scene().diffs.length}. The rest were: ` +
      scene().diffs.filter((_, i) => !state.found.has(i)).map((d) => d.label).join(", ") + ".",
      "Try this scene again", () => startScene(state.scene));
  }
  refreshHud();
}

function showOverlay(title, text, button, action) {
  $("overlay-title").textContent = title;
  $("overlay-text").textContent = text;
  const btn = $("overlay-button");
  btn.textContent = button;
  btn.onclick = action;
  $("overlay").hidden = false;
}

function guess(x, y) {
  if (!state.playing) return;
  const hit = scene().diffs.findIndex((d, i) =>
    !state.found.has(i) && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit >= 0) {
    const now = performance.now();
    state.combo = now - state.lastFindAt < 12000 ? Math.min(5, state.combo + 1) : 1;
    state.lastFindAt = now;
    state.found.add(hit);
    if (state.hintAt === hit) state.hintAt = null;
    const gained = 100 * state.combo;
    state.score += gained;
    chimeFound(state.combo);
    paint();
    const leftCount = scene().diffs.length - state.found.size;
    refreshHud(leftCount
      ? `Found ${scene().diffs[hit].label}! +${gained} — ${leftCount} to go.`
      : `Found ${scene().diffs[hit].label}! That was the last one.`);
    if (leftCount === 0) finishScene();
  } else {
    state.combo = 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.misses.push({ x, y });
    setTimeout(() => { state.misses = state.misses.filter((m) => m.x !== x || m.y !== y); paint(); }, 900);
    thudWrong();
    $("stage").classList.remove("shake");
    void $("stage").offsetWidth;
    $("stage").classList.add("shake");
    paint();
    refreshHud("Not there — five seconds gone. Look for colour, count and missing things.");
  }
}

function finishScene() {
  state.playing = false;
  clearInterval(timerId);
  const bonus = state.timeLeft * 2;
  state.score += bonus;
  fanfare();
  refreshHud();
  const last = state.scene === SCENES.length - 1;
  showOverlay(last ? "All scenes clear!" : "Scene clear!",
    `Every difference found with ${fmt(state.timeLeft)} to spare (+${bonus} time bonus). Score ${state.score}.`,
    last ? "Play again from the harbor" : "Next scene",
    () => startScene(last ? 0 : state.scene + 1, !last));
}

function useHint() {
  if (!state.playing || state.hints <= 0) return;
  const missing = scene().diffs
    .map((d, i) => i).filter((i) => !state.found.has(i));
  if (!missing.length) return;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 40);
  state.hintAt = missing[Math.floor(Math.random() * missing.length)];
  paint();
  refreshHud(`Hint: look inside the golden ring — it is ${scene().diffs[state.hintAt].label}.`);
  setTimeout(() => { state.hintAt = null; paint(); }, 3500);
}

for (const canvas of [left, right]) {
  canvas.addEventListener("click", (ev) => {
    const r = canvas.getBoundingClientRect();
    guess((ev.clientX - r.left) * W / r.width, (ev.clientY - r.top) * H / r.height);
  });
}
$("hint").addEventListener("click", useHint);
$("restart").addEventListener("click", () => startScene(state.scene));
$("next").addEventListener("click", () => startScene(state.scene + 1));

document.addEventListener("keydown", (ev) => {
  const k = ev.key.toLowerCase();
  if (k === "h") useHint();
  else if (k === "r") startScene(state.scene);
  else if (["1", "2", "3"].includes(k)) startScene(Number(k) - 1);
  else if (k.startsWith("arrow")) {
    ev.preventDefault();
    state.aim.show = true;
    const step = ev.shiftKey ? 4 : 18;
    if (k === "arrowleft") state.aim.x = Math.max(0, state.aim.x - step);
    if (k === "arrowright") state.aim.x = Math.min(W, state.aim.x + step);
    if (k === "arrowup") state.aim.y = Math.max(0, state.aim.y - step);
    if (k === "arrowdown") state.aim.y = Math.min(H, state.aim.y + step);
    paint();
  } else if (k === "enter" && state.aim.show) {
    guess(state.aim.x, state.aim.y);
  }
});

// Screenshot poses: ?shot=play&scene=1&found=3 freezes a mid-hunt board.
const shotScene = Number(params.get("scene") ?? 0);
startScene(Number.isFinite(shotScene) ? shotScene : 0, false);
if (params.has("shot")) {
  const preFound = Math.min(Number(params.get("found") ?? 3), scene().diffs.length - 1);
  for (let i = 0; i < preFound; i++) state.found.add(i);
  state.score = preFound * 200;
  state.combo = 3;
  state.timeLeft = scene().seconds - 47;
  clearInterval(timerId);
  paint();
  refreshHud(`${scene().diffs.length - state.found.size} differences still hiding — click either picture.`);
}
