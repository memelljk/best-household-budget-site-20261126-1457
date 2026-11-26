// Format angka, tanggal, dan nama bulan (Bahasa Indonesia).

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

// Rp12.950.000 — tanpa desimal, pemisah ribuan titik.
export function formatRupiah(amount) {
  const n = Math.round(Number(amount) || 0);
  return 'Rp' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Rp12,9 jt — bentuk ringkas untuk label grafik.
export function formatRupiahShort(amount) {
  const n = Math.abs(Number(amount) || 0);
  if (n >= 1000000) {
    const jt = n / 1000000;
    return 'Rp' + (Number.isInteger(jt) ? jt : jt.toFixed(1).replace('.', ',')) + ' jt';
  }
  if (n >= 1000) return 'Rp' + Math.round(n / 1000) + ' rb';
  return 'Rp' + n;
}

// '2026-11-14' -> '14 Nov 2026'
export function formatDate(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  return `${d} ${MONTH_SHORT[m - 1]} ${y}`;
}

// '2026-11' -> 'November 2026'
export function formatMonth(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

// '2026-11' -> 'Nov 26'
export function formatMonthShort(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return `${MONTH_SHORT[m - 1]} ${String(y).slice(2)}`;
}

// Bulan sebelum '2026-11' -> '2026-10'.
export function previousMonth(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// Persentase perubahan: +5,3% atau −5,3% (tanda minus Unicode agar rapi).
export function formatChangePercent(current, previous) {
  if (!previous) return '—';
  const pct = ((current - previous) / previous) * 100;
  const sign = pct > 0 ? '+' : pct < 0 ? '−' : '';
  return sign + Math.abs(pct).toFixed(1).replace('.', ',') + '%';
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
