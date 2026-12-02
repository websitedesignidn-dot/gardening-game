// Taman Mentari — titik masuk: pasang canvas, dunia baru, input, dan loop gambar.
// Parameter ?shot=start|play|harvest menata adegan dari aturan asli
// (dipakai untuk screenshot); tanpa parameter, permainan dimulai dari awal.
import { CANVAS_WIDTH, CANVAS_HEIGHT, plotRect } from './config.js';
import { createWorld, updateParticles } from './world.js';
import { attachInput } from './input.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

let world = createWorld();
if (shot) stageShot(shot, world);

// Input selalu dipasang pada dunia yang sedang aktif; restart mengganti
// dunia lalu memasang ulang input supaya klik dan keyboard tetap sinkron.
let input = null;
function setupInput() {
  input?.detach();
  input = attachInput(canvas, world, {
    onRestart() {
      world = createWorld();
      if (shot) stageShot(shot, world);
      setupInput();
    },
  });
}
setupInput();

// Untuk adegan screenshot (?shot=...): letakkan kaleng penyiram di tangan
// kursor di atas petak yang disorot, supaya kaleng terlihat di dalam kebun.
if (shot && world.hoverPlot >= 0) {
  const col = world.hoverPlot % 4;
  const row = Math.floor(world.hoverPlot / 4);
  const rect = plotRect(col, row);
  input.mouse.x = rect.x + rect.w / 2;
  input.mouse.y = rect.y + rect.h / 2;
  input.mouse.inGarden = true;
}

// Kait uji (dipakai play-test otomatis): membaca keadaan dunia saat ini.
window.__tamanMentari = { get world() { return world; } };

// Status untuk pembaca layar, diperbarui tiap detik.
const statusEl = document.getElementById('status');
function announceStatus() {
  if (!statusEl) return;
  const planted = world.plots.filter((p) => p.cropId !== null).length;
  statusEl.textContent = `Taman Mentari, hari ${world.day}. ${world.coins} koin, skor ${world.score}, ${planted} tanaman di kebun. ${world.message}`;
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  updateParticles(world, dt);
  drawGame(ctx, world, input.mouse);
  requestAnimationFrame(frame);
}
announceStatus();
setInterval(announceStatus, 1000);
requestAnimationFrame(frame);
