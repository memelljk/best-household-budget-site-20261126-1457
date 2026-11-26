// Data contoh Rumah Tangga: keluarga empat orang, Makassar.
// Semua angka konsisten antar halaman: total bulanan dihitung dari transaksi ini,
// kecuali lima bulan lama yang hanya tersimpan ringkasannya (historyMonths).

export const CATEGORIES = [
  { id: 'dapur', label: 'Belanja & Dapur', color: '#0e6b5c', kind: 'expense' },
  { id: 'tagihan', label: 'Tagihan & Cicilan', color: '#2f6fb2', kind: 'expense' },
  { id: 'transport', label: 'Transport', color: '#d99a16', kind: 'expense' },
  { id: 'pendidikan', label: 'Pendidikan Anak', color: '#7c5cbf', kind: 'expense' },
  { id: 'hiburan', label: 'Hiburan & Makan Luar', color: '#c14e2e', kind: 'expense' },
  { id: 'kesehatan', label: 'Kesehatan', color: '#2e7d4f', kind: 'expense' },
  { id: 'lainnya', label: 'Lainnya', color: '#8a7d6b', kind: 'expense' },
  { id: 'gaji', label: 'Gaji', color: '#0e6b5c', kind: 'income' },
  { id: 'pemasukan-lain', label: 'Pemasukan Lain', color: '#2f6fb2', kind: 'income' },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export const DEFAULT_MONTH = '2026-11';

// Ringkasan bulan-bulan lama (Mei–Sep 2026): hanya dipakai grafik tren.
export const HISTORY_MONTHS = [
  { month: '2026-05', income: 12400000, expense: 7350000 },
  { month: '2026-06', income: 12400000, expense: 8120000 },
  { month: '2026-07', income: 13100000, expense: 7900000 },
  { month: '2026-08', income: 12400000, expense: 7650000 },
  { month: '2026-09', income: 12950000, expense: 7210000 },
];

export const SAMPLE_TRANSACTIONS = [
  // ---- Oktober 2026 (bulan lalu, untuk perbandingan) ----
  { id: 't-okt-01', date: '2026-10-01', kind: 'income', category: 'gaji', amount: 8500000, note: 'Gaji — Andi (kantor)' },
  { id: 't-okt-02', date: '2026-10-03', kind: 'expense', category: 'dapur', amount: 445000, note: 'Belanja pasar mingguan' },
  { id: 't-okt-03', date: '2026-10-03', kind: 'expense', category: 'dapur', amount: 590000, note: 'Beras 10 kg + minyak goreng' },
  { id: 't-okt-04', date: '2026-10-05', kind: 'income', category: 'gaji', amount: 4000000, note: 'Gaji — istri (toko kelontong)' },
  { id: 't-okt-05', date: '2026-10-05', kind: 'expense', category: 'tagihan', amount: 350000, note: 'Internet rumah' },
  { id: 't-okt-06', date: '2026-10-06', kind: 'expense', category: 'pendidikan', amount: 750000, note: 'SPP sekolah anak' },
  { id: 't-okt-07', date: '2026-10-07', kind: 'expense', category: 'tagihan', amount: 372000, note: 'Listrik PLN' },
  { id: 't-okt-08', date: '2026-10-07', kind: 'expense', category: 'tagihan', amount: 138000, note: 'Air PDAM' },
  { id: 't-okt-09', date: '2026-10-08', kind: 'expense', category: 'lainnya', amount: 50000, note: 'Iuran RT & kebersihan' },
  { id: 't-okt-10', date: '2026-10-10', kind: 'expense', category: 'tagihan', amount: 685000, note: 'Cicilan motor' },
  { id: 't-okt-11', date: '2026-10-10', kind: 'expense', category: 'dapur', amount: 402000, note: 'Belanja pasar mingguan' },
  { id: 't-okt-12', date: '2026-10-11', kind: 'expense', category: 'transport', amount: 150000, note: 'Bensin motor' },
  { id: 't-okt-13', date: '2026-10-12', kind: 'expense', category: 'tagihan', amount: 100000, note: 'Pulsa & paket data' },
  { id: 't-okt-14', date: '2026-10-14', kind: 'expense', category: 'pendidikan', amount: 150000, note: 'Uang jajan anak' },
  { id: 't-okt-15', date: '2026-10-15', kind: 'expense', category: 'hiburan', amount: 210000, note: 'Makan di luar — keluarga' },
  { id: 't-okt-16', date: '2026-10-17', kind: 'expense', category: 'dapur', amount: 488000, note: 'Belanja pasar mingguan' },
  { id: 't-okt-17', date: '2026-10-18', kind: 'expense', category: 'transport', amount: 150000, note: 'Bensin motor' },
  { id: 't-okt-18', date: '2026-10-19', kind: 'expense', category: 'pendidikan', amount: 200000, note: 'Les renang anak' },
  { id: 't-okt-19', date: '2026-10-20', kind: 'income', category: 'pemasukan-lain', amount: 450000, note: 'Jual lemari bekas' },
  { id: 't-okt-20', date: '2026-10-21', kind: 'expense', category: 'kesehatan', amount: 95000, note: 'Obat & vitamin' },
  { id: 't-okt-21', date: '2026-10-22', kind: 'expense', category: 'dapur', amount: 310000, note: 'Belanja bulanan (sabun, sampo)' },
  { id: 't-okt-22', date: '2026-10-23', kind: 'expense', category: 'lainnya', amount: 120000, note: 'Perbaiki kipas angin' },
  { id: 't-okt-23', date: '2026-10-24', kind: 'expense', category: 'dapur', amount: 430000, note: 'Belanja pasar mingguan' },
  { id: 't-okt-24', date: '2026-10-25', kind: 'expense', category: 'transport', amount: 150000, note: 'Bensin motor' },
  { id: 't-okt-25', date: '2026-10-26', kind: 'expense', category: 'hiburan', amount: 145000, note: 'Nonton bioskop keluarga' },
  { id: 't-okt-26', date: '2026-10-28', kind: 'expense', category: 'lainnya', amount: 250000, note: 'Hadiah ulang tahun ibu' },
  { id: 't-okt-27', date: '2026-10-30', kind: 'expense', category: 'lainnya', amount: 350000, note: 'Servis AC' },
  { id: 't-okt-28', date: '2026-10-31', kind: 'expense', category: 'dapur', amount: 395000, note: 'Belanja pasar mingguan' },

  // ---- November 2026 (bulan ini) ----
  { id: 't-nov-01', date: '2026-11-01', kind: 'income', category: 'gaji', amount: 8500000, note: 'Gaji — Andi (kantor)' },
  { id: 't-nov-02', date: '2026-11-02', kind: 'expense', category: 'dapur', amount: 462000, note: 'Belanja pasar mingguan' },
  { id: 't-nov-03', date: '2026-11-03', kind: 'expense', category: 'dapur', amount: 618000, note: 'Beras 10 kg + minyak goreng' },
  { id: 't-nov-04', date: '2026-11-04', kind: 'expense', category: 'transport', amount: 150000, note: 'Bensin motor' },
  { id: 't-nov-05', date: '2026-11-05', kind: 'income', category: 'gaji', amount: 4000000, note: 'Gaji — istri (toko kelontong)' },
  { id: 't-nov-06', date: '2026-11-05', kind: 'expense', category: 'tagihan', amount: 350000, note: 'Internet rumah' },
  { id: 't-nov-07', date: '2026-11-06', kind: 'expense', category: 'pendidikan', amount: 750000, note: 'SPP sekolah anak' },
  { id: 't-nov-08', date: '2026-11-07', kind: 'expense', category: 'tagihan', amount: 384500, note: 'Listrik PLN' },
  { id: 't-nov-09', date: '2026-11-07', kind: 'expense', category: 'tagihan', amount: 142000, note: 'Air PDAM' },
  { id: 't-nov-10', date: '2026-11-08', kind: 'expense', category: 'lainnya', amount: 50000, note: 'Iuran RT & kebersihan' },
  { id: 't-nov-11', date: '2026-11-09', kind: 'expense', category: 'dapur', amount: 398000, note: 'Belanja pasar mingguan' },
  { id: 't-nov-12', date: '2026-11-10', kind: 'expense', category: 'pendidikan', amount: 150000, note: 'Uang jajan anak' },
  { id: 't-nov-13', date: '2026-11-10', kind: 'expense', category: 'tagihan', amount: 685000, note: 'Cicilan motor' },
  { id: 't-nov-14', date: '2026-11-11', kind: 'expense', category: 'transport', amount: 150000, note: 'Bensin motor' },
  { id: 't-nov-15', date: '2026-11-12', kind: 'expense', category: 'tagihan', amount: 100000, note: 'Pulsa & paket data' },
  { id: 't-nov-16', date: '2026-11-14', kind: 'income', category: 'pemasukan-lain', amount: 450000, note: 'Jual sepeda bekas' },
  { id: 't-nov-17', date: '2026-11-14', kind: 'expense', category: 'kesehatan', amount: 118000, note: 'Obat flu anak' },
  { id: 't-nov-18', date: '2026-11-15', kind: 'expense', category: 'hiburan', amount: 186000, note: 'Makan di luar — keluarga' },
  { id: 't-nov-19', date: '2026-11-16', kind: 'expense', category: 'dapur', amount: 521000, note: 'Belanja pasar mingguan' },
  { id: 't-nov-20', date: '2026-11-17', kind: 'expense', category: 'pendidikan', amount: 200000, note: 'Les renang anak' },
  { id: 't-nov-21', date: '2026-11-18', kind: 'expense', category: 'transport', amount: 150000, note: 'Bensin motor' },
  { id: 't-nov-22', date: '2026-11-19', kind: 'expense', category: 'lainnya', amount: 85000, note: 'Laundry' },
  { id: 't-nov-23', date: '2026-11-20', kind: 'expense', category: 'kesehatan', amount: 250000, note: 'Periksa gigi' },
  { id: 't-nov-24', date: '2026-11-21', kind: 'expense', category: 'hiburan', amount: 165000, note: 'Nonton bioskop keluarga' },
  { id: 't-nov-25', date: '2026-11-22', kind: 'expense', category: 'dapur', amount: 287000, note: 'Belanja bulanan (sabun, sampo)' },
  { id: 't-nov-26', date: '2026-11-23', kind: 'expense', category: 'dapur', amount: 412000, note: 'Belanja pasar mingguan' },
  { id: 't-nov-27', date: '2026-11-24', kind: 'expense', category: 'transport', amount: 48000, note: 'Ojek online' },
  { id: 't-nov-28', date: '2026-11-25', kind: 'expense', category: 'pendidikan', amount: 95000, note: 'Buku & alat tulis' },
  { id: 't-nov-29', date: '2026-11-26', kind: 'expense', category: 'transport', amount: 175000, note: 'Servis motor' },
];

// Batas anggaran bulanan per kategori (Rp).
export const SAMPLE_BUDGETS = {
  dapur: 3000000,
  tagihan: 1900000,
  transport: 750000,
  pendidikan: 1300000,
  hiburan: 600000,
  kesehatan: 500000,
  lainnya: 400000,
};

// Tujuan tabungan keluarga.
export const SAMPLE_GOALS = [
  { id: 'g-darurat', name: 'Dana Darurat', target: 20000000, saved: 12400000, note: 'Untuk keadaan tak terduga — target 6 bulan pengeluaran pokok.' },
  { id: 'g-liburan', name: 'Liburan Keluarga ke Bali', target: 6000000, saved: 2750000, note: 'Berangkat saat libur sekolah, Juni 2027.' },
  { id: 'g-renovasi', name: 'Renovasi Dapur', target: 8500000, saved: 1150000, note: 'Ganti meja dapur dan pasang rak baru.' },
];

export function cloneSampleData() {
  return {
    transactions: SAMPLE_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...SAMPLE_BUDGETS },
    goals: SAMPLE_GOALS.map((g) => ({ ...g })),
  };
}
