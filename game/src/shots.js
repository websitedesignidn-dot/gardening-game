// Taman Mentari — adegan screenshot (?shot=start|play|harvest).
// Setiap adegan memainkan aturan asli dari dunia baru: menanam, menyiram,
// mengakhiri hari, dan memanen — jadi bingkai yang diambil adalah tampilan
// nyata permainan, bukan gambar yang disusun tangan.
import { PLOT_COLS } from './config.js';
import { actOnPlot, endDay, harvestPlot, plantSeed, waterPlot } from './world.js';

function plantRow(world, cropId, row) {
  world.selectedCropId = cropId;
  for (let col = 0; col < PLOT_COLS; col += 1) {
    plantSeed(world, row * PLOT_COLS + col);
  }
}

function waterRow(world, row) {
  for (let col = 0; col < PLOT_COLS; col += 1) {
    waterPlot(world, row * PLOT_COLS + col);
  }
}

// Adegan "start": kebun baru, bedeng kosong, HUD lengkap, kaleng di tangan.
function stageStart(world) {
  world.selectedCropId = 'tomat';
  world.selectedPlot = 5;
  world.hoverPlot = 5;
  world.message = 'Selamat datang di Taman Mentari! Pilih benih, klik petak untuk menanam.';
}

// Adegan "play": hari ke-4, tanaman di beberapa tahap tumbuh sekaligus:
// wortel matang, tomat tumbuh, labu masih benih/tunas.
function stagePlay(world) {
  // Hari 1 (Semi): tanam wortel (baris 0) dan tomat (baris 1), siram, akhiri hari.
  plantRow(world, 'wortel', 0);
  plantRow(world, 'tomat', 1);
  waterRow(world, 0);
  waterRow(world, 1);
  endDay(world);
  // Hari 2: tanam labu (baris 2), siram baris 0 dan 1, akhiri hari.
  plantRow(world, 'labu', 2);
  waterRow(world, 0);
  waterRow(world, 1);
  endDay(world);
  // Hari 3: siram labu dulu lalu wortel, akhiri hari. Panen satu wortel
  // supaya inventaris panen terisi.
  waterRow(world, 2);
  waterRow(world, 0);
  endDay(world);
  harvestPlot(world, 0);
  world.selectedCropId = 'labu';
  world.selectedPlot = 9;
  world.hoverPlot = 9;
  world.message = 'Wortel siap panen! Tomat tumbuh, labu masih muda — siram tiap hari.';
}

// Adegan "harvest": hari ke-8 (musim Panas), tomat dan labu matang, panen berjalan.
function stageHarvest(world) {
  stagePlay(world);
  // Hari 4-7: siram labu dulu, lalu tomat, lalu wortel; akhiri hari.
  for (let d = 0; d < 4; d += 1) {
    waterRow(world, 2);
    waterRow(world, 1);
    waterRow(world, 0);
    endDay(world);
  }
  // Panen sebagian tomat, labu, dan wortel.
  harvestPlot(world, 4);
  harvestPlot(world, 5);
  harvestPlot(world, 8);
  harvestPlot(world, 1);
  world.selectedCropId = 'wortel';
  world.selectedPlot = 2;
  world.hoverPlot = 2;
  world.message = 'Panen besar! Tomat bonus musim Panas — jual dan beli benih lagi.';
}

export function stageShot(name, world) {
  if (name === 'play') stagePlay(world);
  else if (name === 'harvest') stageHarvest(world);
  else stageStart(world);
}

export { actOnPlot };
