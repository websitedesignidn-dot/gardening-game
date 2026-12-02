// Taman Mentari — mouse dan keyboard.
// Klik petak = tanam / siram / panen; klik kartu benih = pilih benih;
// klik "+" = beli benih; tombol Akhiri Hari = tanaman tumbuh semalam.
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, LAYOUT, PLOT_COLS, PLOT_ROWS,
  plotRect, seedCardRect, buySeedButtonRect, END_DAY_BUTTON, RESTART_BUTTON,
} from './config.js';
import { CROPS, CROP_ORDER } from './crops.js';
import {
  actOnPlot, buySeed, endDay, plantSeed, waterPlot, createWorld,
} from './world.js';

function inside(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

export function plotAtPoint(x, y) {
  for (let row = 0; row < PLOT_ROWS; row += 1) {
    for (let col = 0; col < PLOT_COLS; col += 1) {
      if (inside(plotRect(col, row), x, y)) return { col, row, index: row * PLOT_COLS + col };
    }
  }
  return null;
}

export function canvasPoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

export function isInGarden(x, y) {
  return x >= LAYOUT.gardenX && x < LAYOUT.gardenX + LAYOUT.gardenW
    && y >= LAYOUT.gardenY && y < LAYOUT.gardenY + LAYOUT.gardenH;
}

// Pasang semua listener; kembalikan objek dengan state mouse dan fungsi lepas.
export function attachInput(canvas, world, hooks) {
  const mouse = { x: 0, y: 0, inGarden: false };

  function onMouseMove(event) {
    const p = canvasPoint(canvas, event.clientX, event.clientY);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inGarden = isInGarden(p.x, p.y);
    const hit = plotAtPoint(p.x, p.y);
    world.hoverPlot = hit ? hit.index : -1;
  }

  function onClick(event) {
    const p = canvasPoint(canvas, event.clientX, event.clientY);
    // Tombol Akhiri Hari dan Mulai Lagi.
    if (inside(END_DAY_BUTTON, p.x, p.y)) {
      endDay(world);
      hooks.onEndDay?.();
      return;
    }
    if (inside(RESTART_BUTTON, p.x, p.y)) {
      hooks.onRestart?.();
      return;
    }
    // Kartu benih: pilih, atau tombol "+" untuk beli.
    for (let i = 0; i < CROP_ORDER.length; i += 1) {
      if (inside(buySeedButtonRect(i), p.x, p.y)) {
        buySeed(world, CROP_ORDER[i]);
        return;
      }
      if (inside(seedCardRect(i), p.x, p.y)) {
        world.selectedCropId = CROP_ORDER[i];
        world.message = `${CROPS[CROP_ORDER[i]].name} dipilih. Klik petak kosong untuk menanam.`;
        return;
      }
    }
    // Petak kebun: tanam / siram / panen.
    const hit = plotAtPoint(p.x, p.y);
    if (hit) {
      world.selectedPlot = hit.index;
      actOnPlot(world, hit.index);
    }
  }

  function onKeyDown(event) {
    const key = event.key.toLowerCase();
    if (key === '1' || key === '2' || key === '3') {
      const crop = CROP_ORDER[Number(key) - 1];
      world.selectedCropId = crop;
      world.message = `${CROPS[crop].name} dipilih. Klik petak kosong untuk menanam.`;
      return;
    }
    if (key === 'w') {
      waterPlot(world, world.selectedPlot);
      return;
    }
    if (key === ' ' || key === 'enter') {
      event.preventDefault();
      // Spasi pada petak terpilih: tanam/siram/panen. Akhiri hari pakai
      // tombol "Akhiri Hari" atau tombol E.
      const plot = world.plots[world.selectedPlot];
      if (plot && plot.cropId !== null) actOnPlot(world, world.selectedPlot);
      else if (plot) plantSeed(world, world.selectedPlot);
      return;
    }
    if (key === 'e') {
      endDay(world);
      hooks.onEndDay?.();
      return;
    }
    if (key === 'r') {
      hooks.onRestart?.();
      return;
    }
    const col = world.selectedPlot % PLOT_COLS;
    const row = Math.floor(world.selectedPlot / PLOT_COLS);
    if (key === 'arrowleft') world.selectedPlot = row * PLOT_COLS + Math.max(0, col - 1);
    if (key === 'arrowright') world.selectedPlot = row * PLOT_COLS + Math.min(PLOT_COLS - 1, col + 1);
    if (key === 'arrowup') world.selectedPlot = Math.max(0, row - 1) * PLOT_COLS + col;
    if (key === 'arrowdown') world.selectedPlot = Math.min(PLOT_ROWS - 1, row + 1) * PLOT_COLS + col;
    if (key.startsWith('arrow')) event.preventDefault();
  }

  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKeyDown);
  return {
    mouse,
    detach() {
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeyDown);
    },
  };
}

export { createWorld };
