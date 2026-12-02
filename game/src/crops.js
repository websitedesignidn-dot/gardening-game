// Taman Mentari — definisi tanaman dan aturan tumbuhnya.
// Tiga tanaman dengan jadwal panen berbeda dan bonus musim masing-masing.
export const CROPS = {
  wortel: {
    id: 'wortel',
    name: 'Wortel',
    key: '1',
    daysToMature: 2,
    seedCost: 2,
    sellPrice: 6,
    bonusSeason: 'semi',
    leafColor: '#3f9e4d',
    fruitColor: '#e67e22',
    blurb: 'Cepat panen, 2 hari',
  },
  tomat: {
    id: 'tomat',
    name: 'Tomat',
    key: '2',
    daysToMature: 3,
    seedCost: 3,
    sellPrice: 10,
    bonusSeason: 'panas',
    leafColor: '#2f7d32',
    fruitColor: '#d9382b',
    blurb: 'Manis di Panas, 3 hari',
  },
  labu: {
    id: 'labu',
    name: 'Labu',
    key: '3',
    daysToMature: 5,
    seedCost: 5,
    sellPrice: 20,
    bonusSeason: 'gugur',
    leafColor: '#2e7d32',
    fruitColor: '#ef8f1f',
    blurb: 'Panen besar, 5 hari',
  },
};

export const CROP_ORDER = ['wortel', 'tomat', 'labu'];

// Tahap tumbuh 0..4: 0 benih, 1 tunas, 2 tumbuh, 3 matang, 4 siap panen.
export const GROWTH_STAGES = 5;

export function cropById(id) {
  return CROPS[id] ?? null;
}

// Harga jual: +50% (dibulatkan) bila musim saat ini adalah musim bonus tanaman.
export function sellPriceOf(crop, seasonId) {
  if (crop.bonusSeason === seasonId) return Math.round(crop.sellPrice * 1.5);
  return crop.sellPrice;
}

// Tahap tumbuh dari umur (jumlah malam yang sudah dilewati tanaman itu).
export function growthStageOf(crop, ageDays) {
  if (ageDays >= crop.daysToMature) return 4;
  return Math.min(3, Math.floor((ageDays / crop.daysToMature) * 4));
}

export function isReadyToHarvest(crop, ageDays) {
  return ageDays >= crop.daysToMature;
}

// Kelembapan minimum agar tanaman tumbuh semalam; musim Dingin lebih haus.
export function moistureNeeded(seasonId) {
  return seasonId === 'dingin' ? 50 : 25;
}
