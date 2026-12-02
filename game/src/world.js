// Taman Mentari — keadaan kebun dan aturan mainnya.
// Satu-satunya tempat logika ekonomi dan pertumbuhan tinggal: tanam, siram,
// akhiri hari (tanaman tumbuh semalam), dan panen.
import { DAYS_PER_SEASON, PLOT_COLS, PLOT_ROWS, SEASONS, plotRect } from './config.js';
import { CROPS, CROP_ORDER, growthStageOf, isReadyToHarvest, moistureNeeded, sellPriceOf } from './crops.js';

export const WATER_PER_POUR = 10; // tangki yang dipakai sekali menyiram
export const MOISTURE_PER_POUR = 60; // kelembapan yang ditambah sekali siram
export const MOISTURE_LOSS_PER_NIGHT = 30; // kelembapan yang menguap semalam
export const TANK_REFILL_PER_MORNING = 60; // tangki terisi lagi tiap pagi

export function emptyPlot() {
  return { cropId: null, ageDays: 0, moisture: 0 };
}

export function createWorld() {
  const plots = [];
  for (let row = 0; row < PLOT_ROWS; row += 1) {
    for (let col = 0; col < PLOT_COLS; col += 1) plots.push(emptyPlot());
  }
  return {
    day: 1,
    coins: 20,
    score: 0,
    harvestedToday: 0,
    harvestedTotal: 0,
    waterTank: 100,
    selectedCropId: 'wortel',
    seeds: { wortel: 6, tomat: 4, labu: 2 },
    harvest: { wortel: 0, tomat: 0, labu: 0 },
    plots,
    message: 'Selamat datang di Taman Mentari! Pilih benih, klik petak untuk menanam.',
    selectedPlot: 0,
    hoverPlot: -1,
    particles: [],
    wateredFlash: 0,
  };
}

export function seasonOf(world) {
  const index = Math.floor((world.day - 1) / DAYS_PER_SEASON) % SEASONS.length;
  return SEASONS[index];
}

export function dayInSeason(world) {
  return ((world.day - 1) % DAYS_PER_SEASON) + 1;
}

export function plotAt(world, col, row) {
  if (col < 0 || col >= PLOT_COLS || row < 0 || row >= PLOT_ROWS) return null;
  return world.plots[row * PLOT_COLS + col];
}

export function plotIndexOf(world, col, row) {
  return row * PLOT_COLS + col;
}

// Menanam benih terpilih di petak kosong; memakai 1 benih dari inventaris.
export function plantSeed(world, index) {
  const plot = world.plots[index];
  if (!plot) return false;
  if (plot.cropId !== null) {
    world.message = 'Petak sudah ditanami. Siram atau tunggu panen.';
    return false;
  }
  const crop = CROPS[world.selectedCropId];
  if (world.seeds[crop.id] <= 0) {
    world.message = `Benih ${crop.name} habis — beli lagi dengan koin (tombol +).`;
    return false;
  }
  world.seeds[crop.id] -= 1;
  plot.cropId = crop.id;
  plot.ageDays = 0;
  plot.moisture = 20;
  world.message = `${crop.name} ditanam. Siram agar tumbuh semalam!`;
  return true;
}

// Menyiram petak: memakai air tangki, menaikkan kelembapan tanah.
export function waterPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || plot.cropId === null) {
    world.message = 'Tidak ada tanaman di petak ini untuk disiram.';
    return false;
  }
  if (world.waterTank < WATER_PER_POUR) {
    world.message = 'Tangki air habis! Tangki terisi lagi besok pagi.';
    return false;
  }
  world.waterTank -= WATER_PER_POUR;
  plot.moisture = Math.min(100, plot.moisture + MOISTURE_PER_POUR);
  spawnWaterDrops(world, index);
  world.message = `${CROPS[plot.cropId].name} disiram. Kelembapan tanah naik.`;
  return true;
}

// Memanen tanaman yang sudah siap; koin dan skor bertambah.
export function harvestPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || plot.cropId === null) return false;
  const crop = CROPS[plot.cropId];
  if (!isReadyToHarvest(crop, plot.ageDays)) {
    world.message = `${crop.name} belum matang — butuh ${crop.daysToMature - plot.ageDays} hari lagi.`;
    return false;
  }
  const season = seasonOf(world);
  const price = sellPriceOf(crop, season.id);
  world.coins += price;
  world.score += price;
  world.harvestedToday += 1;
  world.harvestedTotal += 1;
  world.harvest[crop.id] += 1;
  const bonus = crop.bonusSeason === season.id ? ' (bonus musim!)' : '';
  world.message = `Panen ${crop.name}! +${price} koin${bonus}`;
  world.plots[index] = emptyPlot();
  return true;
}

// Membeli 1 benih dengan koin.
export function buySeed(world, cropId) {
  const crop = CROPS[cropId];
  if (world.coins < crop.seedCost) {
    world.message = `Koin kurang untuk benih ${crop.name} (${crop.seedCost} koin).`;
    return false;
  }
  world.coins -= crop.seedCost;
  world.seeds[cropId] += 1;
  world.message = `Beli 1 benih ${crop.name} (${crop.seedCost} koin).`;
  return true;
}

// Mengakhiri hari: tanaman yang tanahnya cukup lembap tumbuh semalam,
// kelembapan menguap, musim bisa berganti, tangki terisi sebagian.
export function endDay(world) {
  const season = seasonOf(world);
  const needed = moistureNeeded(season.id);
  let grew = 0;
  let thirsty = 0;
  for (const plot of world.plots) {
    if (plot.cropId === null) continue;
    const crop = CROPS[plot.cropId];
    if (plot.moisture >= needed) {
      // Tanaman tumbuh 1 malam; 1 malam ekstra pada musim bonusnya.
      plot.ageDays += crop.bonusSeason === season.id ? 2 : 1;
      grew += 1;
    } else {
      thirsty += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - MOISTURE_LOSS_PER_NIGHT);
  }
  world.day += 1;
  world.waterTank = Math.min(100, world.waterTank + TANK_REFILL_PER_MORNING);
  world.harvestedToday = 0;
  const next = seasonOf(world);
  const seasonChanged = next.id !== season.id;
  world.message = seasonChanged
    ? `Hari ${world.day} — musim berganti ke ${next.name}! ${grew} tanaman tumbuh, ${thirsty} kehausan.`
    : `Hari ${world.day} — pagi yang cerah. ${grew} tanaman tumbuh semalam, ${thirsty} kehausan.`;
  return { grew, thirsty, seasonChanged };
}

// Satu klik pada petak: tanam bila kosong, panen bila matang, siram bila tumbuh.
export function actOnPlot(world, index) {
  const plot = world.plots[index];
  if (!plot) return false;
  if (plot.cropId === null) return plantSeed(world, index);
  const crop = CROPS[plot.cropId];
  if (isReadyToHarvest(crop, plot.ageDays)) return harvestPlot(world, index);
  return waterPlot(world, index);
}

function spawnWaterDrops(world, index) {
  const col = index % PLOT_COLS;
  const row = Math.floor(index / PLOT_COLS);
  const rect = plotRect(col, row);
  for (let i = 0; i < 8; i += 1) {
    world.particles.push({
      x: rect.x + 40 + i * 22,
      y: rect.y + 60,
      vy: 90 + i * 8,
      ttl: 0.6,
      kind: 'drop',
    });
  }
  world.wateredFlash = 0.5;
}

export function updateParticles(world, dt) {
  for (const p of world.particles) {
    p.y += p.vy * dt;
    p.ttl -= dt;
  }
  world.particles = world.particles.filter((p) => p.ttl > 0);
  if (world.wateredFlash > 0) world.wateredFlash -= dt;
}

// Ringkasan untuk HUD dan layar akhir hari.
export function gardenSummary(world) {
  const counts = { empty: 0, growing: 0, ready: 0 };
  for (const plot of world.plots) {
    if (plot.cropId === null) counts.empty += 1;
    else if (isReadyToHarvest(CROPS[plot.cropId], plot.ageDays)) counts.ready += 1;
    else counts.growing += 1;
  }
  return counts;
}

export { growthStageOf, CROP_ORDER };
