// Taman Mentari — semua gambar di canvas: langit, HUD, panel benih,
// bedeng tanah, tanaman di tiap tahap tumbuh, dan kaleng penyiram.
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, DAYS_PER_SEASON, LAYOUT, PLOT_COLS, PLOT_ROWS,
  SEASONS, plotRect, seedCardRect, buySeedButtonRect,
  END_DAY_BUTTON, RESTART_BUTTON,
} from './config.js';
import { CROPS, CROP_ORDER, growthStageOf, isReadyToHarvest, sellPriceOf } from './crops.js';
import { dayInSeason, gardenSummary, seasonOf } from './world.js';

const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = '600', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// ---- tanaman: tiap tahap tumbuh terlihat beda, tiap jenis dikenali ----

function drawLeaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size / 2.6, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, crop, stage, cx, baseY, scale) {
  const s = scale;
  if (stage === 0) {
    // Benih: tiga titik di tanah.
    ctx.fillStyle = '#f7e6b0';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, baseY - 6 * s, 4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  // Batang.
  const stemH = stage === 1 ? 14 : stage === 2 ? 26 : 34;
  ctx.strokeStyle = crop.leafColor;
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - stemH * s);
  ctx.stroke();
  if (stage === 1) {
    drawLeaf(ctx, cx - 6 * s, baseY - 12 * s, 12 * s, -0.7, crop.leafColor);
    drawLeaf(ctx, cx + 6 * s, baseY - 12 * s, 12 * s, 0.7, crop.leafColor);
    return;
  }
  drawLeaf(ctx, cx - 10 * s, baseY - 16 * s, 16 * s, -0.8, crop.leafColor);
  drawLeaf(ctx, cx + 10 * s, baseY - 20 * s, 16 * s, 0.8, crop.leafColor);
  drawLeaf(ctx, cx, baseY - 30 * s, 14 * s, 0, crop.leafColor);
  if (stage === 2) return;
  if (crop.id === 'wortel') {
    // Wortel: pucuk hijau lebat, ujung oranye mengintip dari tanah.
    drawLeaf(ctx, cx - 16 * s, baseY - 26 * s, 18 * s, -1.1, crop.leafColor);
    drawLeaf(ctx, cx + 16 * s, baseY - 26 * s, 18 * s, 1.1, crop.leafColor);
    if (stage >= 3) {
      ctx.fillStyle = crop.fruitColor;
      ctx.beginPath();
      ctx.moveTo(cx - 9 * s, baseY - 2 * s);
      ctx.lineTo(cx + 9 * s, baseY - 2 * s);
      ctx.lineTo(cx, baseY + 12 * s);
      ctx.closePath();
      ctx.fill();
    }
  } else if (crop.id === 'tomat') {
    // Tomat: semak hijau, buah hijau lalu merah saat matang.
    drawLeaf(ctx, cx - 18 * s, baseY - 14 * s, 16 * s, -1.0, crop.leafColor);
    drawLeaf(ctx, cx + 18 * s, baseY - 14 * s, 16 * s, 1.0, crop.leafColor);
    const fruit = stage >= 3 ? crop.fruitColor : '#7fae4e';
    for (const [dx, dy, r] of [[-12, -18, 7], [12, -24, 7], [0, -12, 8]]) {
      ctx.fillStyle = fruit;
      ctx.beginPath();
      ctx.arc(cx + dx * s, baseY + dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Labu: daun besar dan buah oranye besar saat matang.
    drawLeaf(ctx, cx - 22 * s, baseY - 12 * s, 22 * s, -0.9, crop.leafColor);
    drawLeaf(ctx, cx + 22 * s, baseY - 12 * s, 22 * s, 0.9, crop.leafColor);
    if (stage >= 3) {
      ctx.fillStyle = crop.fruitColor;
      ctx.beginPath();
      ctx.ellipse(cx, baseY - 8 * s, 20 * s, 15 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c96f1e';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(cx, baseY - 22 * s);
      ctx.lineTo(cx, baseY + 6 * s);
      ctx.stroke();
    }
  }
  if (stage === 4) {
    // Bintang berkilau: siap panen.
    ctx.fillStyle = '#ffd94d';
    for (const [dx, dy] of [[-30, -34], [30, -40], [0, -46]]) {
      drawStar(ctx, cx + dx * s, baseY + dy * s, 5 * s);
    }
  }
}

function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const rr = i % 2 === 0 ? r : r / 2.4;
    ctx[i === 0 ? 'moveTo' : 'lineTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
}

// Kaleng penyiram: digambar di panel alat dan mengikuti kursor di kebun.
export function drawWateringCan(ctx, x, y, scale, tilt = -0.25) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#4aa3c7';
  roundRect(ctx, -26, -16, 44, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#3a8ab0';
  ctx.fillRect(-26, -16, 44, 7);
  ctx.strokeStyle = '#3a8ab0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(18, -8);
  ctx.quadraticCurveTo(34, -14, 38, 2);
  ctx.stroke();
  ctx.fillStyle = '#6fc3e8';
  ctx.beginPath();
  ctx.arc(38, 6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a8ab0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-28, -2, 10, Math.PI * 0.4, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawWaterDrop(ctx, x, y, r) {
  ctx.fillStyle = '#5db8e8';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r, y + r * 0.4, x, y + r);
  ctx.quadraticCurveTo(x - r, y + r * 0.4, x, y - r);
  ctx.fill();
}

// ---- petak bedeng ----

function drawPlot(ctx, world, index) {
  const col = index % PLOT_COLS;
  const row = Math.floor(index / PLOT_COLS);
  const rect = plotRect(col, row);
  const plot = world.plots[index];
  const selected = world.selectedPlot === index;
  const hovered = world.hoverPlot === index;

  // Tanah: makin gelap makin lembap.
  const wet = plot.moisture / 100;
  const soil = `rgb(${Math.round(139 - 55 * wet)}, ${Math.round(94 - 32 * wet)}, ${Math.round(52 - 18 * wet)})`;
  ctx.fillStyle = soil;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Alur tanah.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i += 1) {
    const y = rect.y + (rect.h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(rect.x + 12, y);
    ctx.lineTo(rect.x + rect.w - 12, y);
    ctx.stroke();
  }

  const cx = rect.x + rect.w / 2;
  const baseY = rect.y + rect.h - 42;
  if (plot.cropId === null) {
    text(ctx, '+ tanam', cx, rect.y + rect.h / 2 - 6, 17, 'rgba(255,255,255,0.75)', '600', 'center');
    text(ctx, 'klik petak', cx, rect.y + rect.h / 2 + 16, 13, 'rgba(255,255,255,0.55)', '500', 'center');
  } else {
    const crop = CROPS[plot.cropId];
    const stage = growthStageOf(crop, plot.ageDays);
    drawPlant(ctx, crop, stage, cx, baseY, 1.15);
    const ready = isReadyToHarvest(crop, plot.ageDays);
    const season = seasonOf(world);
    const label = ready
      ? `SIAP PANEN! +${sellPriceOf(crop, season.id)} koin`
      : `${crop.name} · hari ${Math.min(plot.ageDays, crop.daysToMature)}/${crop.daysToMature}`;
    text(ctx, label, cx, rect.y + 20, 15, ready ? '#ffe066' : '#ffffff', '700', 'center');
    if (crop.bonusSeason === season.id) {
      text(ctx, '★ musim bonus', cx, rect.y + rect.h - 14, 12, '#ffd94d', '700', 'center');
    }
    // Tetesan air bila tanah lembap.
    if (plot.moisture >= 50) drawWaterDrop(ctx, rect.x + rect.w - 22, rect.y + 22, 7);
  }

  // Kelembapan: bilah biru di bawah petak.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, rect.x + 12, rect.y + rect.h - 30, rect.w - 24, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#5db8e8';
  roundRect(ctx, rect.x + 12, rect.y + rect.h - 30, (rect.w - 24) * (plot.moisture / 100), 8, 4);
  ctx.fill();

  if (hovered || selected) {
    ctx.strokeStyle = hovered ? '#ffffff' : '#ffd94d';
    ctx.lineWidth = selected ? 4 : 3;
    roundRect(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, 14);
    ctx.stroke();
  }
}

// ---- HUD atas: kalender musim, hari, koin, skor, tangki ----

function drawSeasonCalendar(ctx, world) {
  const season = seasonOf(world);
  const day = dayInSeason(world);
  const x0 = 300;
  const y0 = 12;
  const chipW = 92;
  const chipH = 42;
  SEASONS.forEach((s, i) => {
    const x = x0 + i * (chipW + 8);
    const active = s.id === season.id;
    ctx.fillStyle = active ? s.color : 'rgba(255,255,255,0.55)';
    roundRect(ctx, x, y0, chipW, chipH, 10);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    text(ctx, s.name, x + chipW / 2, y0 + 14, 14, active ? '#20301a' : '#4a5a44', '700', 'center');
    // Titik hari dalam musim (5 hari).
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      ctx.fillStyle = active && d < day ? '#ffffff' : 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.arc(x + 22 + d * 12, y0 + 32, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  text(ctx, `Hari ${world.day} · Musim ${season.name}`, x0 + 4 * 100 + 8, y0 + 21, 17, '#2f4a26', '700');
}

function drawHud(ctx, world) {
  ctx.fillStyle = '#f4ead2';
  ctx.fillRect(0, 0, CANVAS_WIDTH, LAYOUT.hudHeight);
  ctx.fillStyle = '#d9c9a3';
  ctx.fillRect(0, LAYOUT.hudHeight - 4, CANVAS_WIDTH, 4);
  text(ctx, 'TAMAN MENTARI', 18, 24, 24, '#2f6b2f', '800');
  text(ctx, 'kebun musim demi musim', 18, 48, 13, '#6b7a5e', '500');
  drawSeasonCalendar(ctx, world);

  const x0 = 1010;
  text(ctx, `🪙 ${world.coins} koin`, x0, 22, 18, '#8a6d1d', '800');
  text(ctx, `Skor ${world.score} · panen ${world.harvestedToday}`, x0, 46, 13, '#5a6b52', '600');
  // Tangki air.
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  roundRect(ctx, 1150, 16, 116, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#4aa3c7';
  roundRect(ctx, 1150, 16, 116 * (world.waterTank / 100), 16, 8);
  ctx.fill();
  text(ctx, `air ${world.waterTank}%`, 1150, 46, 13, '#2f6b8a', '700');
}

// ---- panel kiri: benih, panen, alat ----

function drawSidePanel(ctx, world) {
  ctx.fillStyle = '#efe6c8';
  ctx.fillRect(0, LAYOUT.hudHeight, LAYOUT.sideWidth, CANVAS_HEIGHT - LAYOUT.hudHeight);
  ctx.fillStyle = '#d9c9a3';
  ctx.fillRect(LAYOUT.sideWidth - 4, LAYOUT.hudHeight, 4, CANVAS_HEIGHT - LAYOUT.hudHeight);

  text(ctx, 'BENIH  (pilih: 1 / 2 / 3)', 16, 96, 15, '#5a4a2a', '800');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const rect = seedCardRect(i);
    const selected = world.selectedCropId === id;
    ctx.fillStyle = selected ? '#fff8dd' : '#fbf6e6';
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e8a91c' : '#d9c9a3';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.stroke();
    drawPlant(ctx, crop, 3, rect.x + 34, rect.y + 62, 0.8);
    text(ctx, `${crop.key}. ${crop.name}`, rect.x + 62, rect.y + 20, 16, '#2f4a26', '700');
    text(ctx, crop.blurb, rect.x + 62, rect.y + 42, 12, '#6b7a5e', '500');
    text(ctx, `punya ${world.seeds[id]} · beli ${crop.seedCost} koin`, rect.x + 62, rect.y + 62, 12, '#5a4a2a', '600');
    text(ctx, `jual ${crop.sellPrice} koin`, rect.x + 62, rect.y + 80, 12, '#8a6d1d', '600');
    // Tombol beli benih.
    const buy = buySeedButtonRect(i);
    ctx.fillStyle = world.coins >= crop.seedCost ? '#4aa3c7' : '#b9c2b5';
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 8);
    ctx.fill();
    text(ctx, '+1', buy.x + buy.w / 2, buy.y + buy.h / 2 + 1, 15, '#ffffff', '800', 'center');
  });

  const hy = 150 + CROP_ORDER.length * 108 + 8;
  text(ctx, 'HASIL PANEN', 16, hy, 15, '#5a4a2a', '800');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const y = hy + 22 + i * 24;
    ctx.fillStyle = crop.fruitColor;
    ctx.beginPath();
    ctx.arc(26, y, 8, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${crop.name}: ${world.harvest[id]} buah`, 42, y, 14, '#2f4a26', '600');
  });

  const ty = hy + 22 + CROP_ORDER.length * 24 + 12;
  text(ctx, 'ALAT DI TANGAN', 16, ty, 15, '#5a4a2a', '800');
  ctx.fillStyle = '#fbf6e6';
  roundRect(ctx, 16, ty + 12, 216, 64, 10);
  ctx.fill();
  ctx.strokeStyle = '#d9c9a3';
  ctx.lineWidth = 2;
  ctx.stroke();
  drawWateringCan(ctx, 50, ty + 40, 0.9);
  text(ctx, 'Kaleng Penyiram', 96, ty + 34, 15, '#2f4a26', '700');
  text(ctx, 'klik petak: tanam / siram / panen', 24, ty + 64, 11, '#6b7a5e', '500');

  const counts = gardenSummary(world);
  const sy = ty + 88;
  text(ctx, 'KEBUN', 16, sy, 15, '#5a4a2a', '800');
  text(ctx, `${counts.empty} kosong · ${counts.growing} tumbuh · ${counts.ready} siap panen`, 16, sy + 22, 13, '#2f4a26', '600');
}

// ---- bar bawah: tombol akhiri hari, pesan, bantuan ----

function drawBottomBar(ctx, world) {
  ctx.fillStyle = '#f4ead2';
  ctx.fillRect(0, LAYOUT.bottomY, CANVAS_WIDTH, CANVAS_HEIGHT - LAYOUT.bottomY);
  ctx.fillStyle = '#d9c9a3';
  ctx.fillRect(0, LAYOUT.bottomY, CANVAS_WIDTH, 4);

  ctx.fillStyle = '#2f6b2f';
  roundRect(ctx, END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.w, END_DAY_BUTTON.h, 12);
  ctx.fill();
  text(ctx, '☀  Akhiri Hari  (E)', END_DAY_BUTTON.x + END_DAY_BUTTON.w / 2, END_DAY_BUTTON.y + 29, 17, '#ffffff', '800', 'center');

  ctx.fillStyle = '#efe6c8';
  roundRect(ctx, RESTART_BUTTON.x, RESTART_BUTTON.y, RESTART_BUTTON.w, RESTART_BUTTON.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#b9a06a';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '↺  Mulai Lagi (R)', RESTART_BUTTON.x + RESTART_BUTTON.w / 2, RESTART_BUTTON.y + 29, 15, '#5a4a2a', '700', 'center');

  text(ctx, world.message, 700, 736, 15, '#2f4a26', '600');
  text(ctx, '1/2/3 benih · W siram · Spasi tanam/siram/panen · E akhiri hari', 700, 768, 13, '#6b7a5e', '500');
}

// ---- latar kebun ----

function drawGardenBackground(ctx, world) {
  const season = seasonOf(world);
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, LAYOUT.hudHeight, CANVAS_WIDTH, CANVAS_HEIGHT - LAYOUT.hudHeight);
  // Rumput.
  ctx.fillStyle = '#79b657';
  ctx.fillRect(0, LAYOUT.gardenY - 14, CANVAS_WIDTH, CANVAS_HEIGHT - LAYOUT.gardenY - LAYOUT.bottomY + 14);
  // Matahari.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(1200, 130, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2b13d';
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(1200 + Math.cos(a) * 38, 130 + Math.sin(a) * 38);
    ctx.lineTo(1200 + Math.cos(a) * 48, 130 + Math.sin(a) * 48);
    ctx.stroke();
  }
  // Awan.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [x, y] of [[340, 110], [700, 100], [980, 118]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, 44, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Pagar kayu di bawah bedeng.
  ctx.fillStyle = '#a9804f';
  for (let x = LAYOUT.gardenX; x < LAYOUT.gardenX + LAYOUT.gardenW; x += 46) {
    ctx.fillRect(x, LAYOUT.gardenY + LAYOUT.gardenH + 4, 8, 26);
  }
  ctx.fillRect(LAYOUT.gardenX, LAYOUT.gardenY + LAYOUT.gardenH + 10, LAYOUT.gardenW, 6);
}

export function drawGame(ctx, world, mouse) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawGardenBackground(ctx, world);
  drawHud(ctx, world);
  drawSidePanel(ctx, world);
  for (let i = 0; i < world.plots.length; i += 1) drawPlot(ctx, world, i);
  // Partikel tetesan air.
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.ttl / 0.6);
    drawWaterDrop(ctx, p.x, p.y, 5);
  }
  ctx.globalAlpha = 1;
  drawBottomBar(ctx, world);
  // Kaleng penyiram mengikuti kursor di atas kebun.
  if (mouse && mouse.inGarden) {
    drawWateringCan(ctx, mouse.x, mouse.y - 18, 0.9, -0.5);
  }
}
