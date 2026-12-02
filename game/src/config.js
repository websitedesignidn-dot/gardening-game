// Taman Mentari — konfigurasi papan, musim, dan tata letak layar.
// Satu-satunya sumber angka-angka yang dipakai world, render, dan input.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

export const DAYS_PER_SEASON = 5;
export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;

// Musim berjalan berurutan; setiap musim 5 hari. Tanaman tumbuh lebih cepat
// dan dijual lebih mahal pada musim bonusnya (lihat crops.js).
export const SEASONS = [
  { id: 'semi', name: 'Semi', short: 'SEM', color: '#8fce62', sky: '#bfe8a8', bonusCrop: 'wortel' },
  { id: 'panas', name: 'Panas', short: 'PAN', color: '#f2b13d', sky: '#ffe9a8', bonusCrop: 'tomat' },
  { id: 'gugur', name: 'Gugur', short: 'GUG', color: '#d97b2f', sky: '#f7c98f', bonusCrop: 'labu' },
  { id: 'dingin', name: 'Dingin', short: 'DIN', color: '#7fb2d9', sky: '#cfe4f2', bonusCrop: null },
];

// Tata letak (koordinat canvas 1280x800).
export const LAYOUT = {
  hudHeight: 66,
  sideWidth: 248,
  gardenX: 268,
  gardenY: 92,
  gardenW: 992,
  gardenH: 596,
  bottomY: 706,
  plotGap: 14,
};

export function plotSize() {
  const w = (LAYOUT.gardenW - LAYOUT.plotGap * (PLOT_COLS - 1)) / PLOT_COLS;
  const h = (LAYOUT.gardenH - LAYOUT.plotGap * (PLOT_ROWS - 1)) / PLOT_ROWS;
  return { w, h };
}

export function plotRect(col, row) {
  const { w, h } = plotSize();
  return {
    x: LAYOUT.gardenX + col * (w + LAYOUT.plotGap),
    y: LAYOUT.gardenY + row * (h + LAYOUT.plotGap),
    w,
    h,
  };
}

// Tombol "Akhiri Hari" di bar bawah.
export const END_DAY_BUTTON = { x: 268, y: 722, w: 220, h: 56 };
export const RESTART_BUTTON = { x: 500, y: 722, w: 170, h: 56 };

// Kartu benih di panel kiri (satu per jenis tanaman), dihitung dari atas panel.
export function seedCardRect(index) {
  return { x: 16, y: 150 + index * 108, w: 216, h: 96 };
}
// Tombol "+" beli benih di dalam kartu benih.
export function buySeedButtonRect(index) {
  const card = seedCardRect(index);
  return { x: card.x + card.w - 44, y: card.y + 8, w: 34, h: 30 };
}
