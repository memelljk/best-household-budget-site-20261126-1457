// Grafik SVG murni (tanpa pustaka): donat kategori, garis tren, dan batang per kategori.

import { formatRupiah, formatRupiahShort, formatMonthShort } from './format.js';

// Donat: irisan per kategori. `slices` = [{label, value, color}].
export function donutChart(slices, total) {
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const r = 78;
  const inner = 52;
  let angle = -Math.PI / 2;
  const parts = [];

  for (const s of slices) {
    if (s.value <= 0 || total <= 0) continue;
    const frac = s.value / total;
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const ix1 = cx + inner * Math.cos(a1);
    const iy1 = cy + inner * Math.sin(a1);
    const ix0 = cx + inner * Math.cos(a0);
    const iy0 = cy + inner * Math.sin(a0);
    parts.push(
      `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} ` +
      `L ${ix1.toFixed(1)} ${iy1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${ix0.toFixed(1)} ${iy0.toFixed(1)} Z" fill="${s.color}"/>`,
    );
  }

  return `<svg class="chart-box" viewBox="0 0 ${size} ${size}" role="img" aria-label="Diagram donat pengeluaran per kategori">
    ${parts.join('')}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="13" fill="#5b6b64">Total belanja</text>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="15" font-weight="700" fill="#22302b">${formatRupiahShort(total)}</text>
  </svg>`;
}

// Garis tren pemasukan vs pengeluaran beberapa bulan.
// `points` = [{month: '2026-05', income, expense}] — minimal 2 titik.
export function trendChart(points) {
  const W = 640;
  const H = 260;
  const padL = 52;
  const padR = 14;
  const padT = 18;
  const padB = 30;
  const maxVal = Math.max(...points.map((p) => Math.max(p.income, p.expense)), 1);
  const top = Math.ceil(maxVal / 5000000) * 5000000;
  const xAt = (i) => padL + (i * (W - padL - padR)) / Math.max(points.length - 1, 1);
  const yAt = (v) => padT + (1 - v / top) * (H - padT - padB);

  const line = (key, color) =>
    points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(p[key]).toFixed(1)}`).join(' ');

  const dots = (key, color) =>
    points.map((p, i) => `<circle cx="${xAt(i).toFixed(1)}" cy="${yAt(p[key]).toFixed(1)}" r="4" fill="${color}" stroke="#fff" stroke-width="1.5"/>`).join('');

  const grid = [0, 0.5, 1].map((f) => {
    const v = top * f;
    const y = yAt(v);
    return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e6ddcd" stroke-width="1"/>
      <text x="${padL - 8}" y="${y + 4}" text-anchor="end" class="axis-label">${formatRupiahShort(v)}</text>`;
  }).join('');

  const labels = points.map((p, i) => {
    const anchor = i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle';
    return `<text x="${xAt(i).toFixed(1)}" y="${H - 8}" text-anchor="${anchor}" class="axis-label">${formatMonthShort(p.month)}</text>`;
  }).join('');

  return `<svg class="chart-box" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik tren pemasukan dan pengeluaran 7 bulan terakhir">
    ${grid}
    <path d="${line('income')}" fill="none" stroke="#0e6b5c" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="${line('expense')}" fill="none" stroke="#c14e2e" stroke-width="2.5" stroke-linejoin="round"/>
    ${dots('income', '#0e6b5c')}
    ${dots('expense', '#c14e2e')}
    ${labels}
    <g font-size="12" font-weight="600">
      <rect x="${padL}" y="2" width="10" height="10" fill="#0e6b5c" rx="2"/><text x="${padL + 15}" y="11" fill="#22302b">Pemasukan</text>
      <rect x="${padL + 108}" y="2" width="10" height="10" fill="#c14e2e" rx="2"/><text x="${padL + 123}" y="11" fill="#22302b">Pengeluaran</text>
    </g>
  </svg>`;
}

// Batang horizontal per kategori: nilai vs batas anggaran.
export function budgetBarChart(rows) {
  const W = 640;
  const rowH = 44;
  const H = Math.max(60, rows.length * rowH + 14);
  const padL = 150;
  const padR = 90;
  const maxVal = Math.max(...rows.map((r) => Math.max(r.spent, r.limit)), 1);

  const body = rows.map((r, i) => {
    const y = 8 + i * rowH;
    const barW = (W - padL - padR);
    const spentW = Math.max(2, (r.spent / maxVal) * barW);
    const limitX = padL + (r.limit / maxVal) * barW;
    const limitW = (r.limit / maxVal) * barW;
    const over = r.spent > r.limit;
    const labelX = padL + Math.max(spentW, limitW) + 8;
    return `<text x="${padL - 10}" y="${y + 15}" text-anchor="end" font-size="12" fill="#22302b">${r.label}</text>
      <rect x="${padL}" y="${y}" width="${spentW.toFixed(1)}" height="20" rx="4" fill="${over ? '#c14e2e' : '#0e6b5c'}"/>
      <line x1="${limitX.toFixed(1)}" y1="${y - 3}" x2="${limitX.toFixed(1)}" y2="${y + 23}" stroke="#d99a16" stroke-width="2.5"/>
      <text x="${labelX.toFixed(1)}" y="${y + 15}" class="bar-label">${formatRupiahShort(r.spent)}</text>`;
  }).join('');

  return `<svg class="chart-box" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik batang pengeluaran tiap kategori dibanding batas anggarannya">
    ${body}
    <text x="${padL}" y="${H - 2}" font-size="11" fill="#5b6b64">Batang = terpakai &nbsp;|&nbsp; garis kuning = batas anggaran</text>
  </svg>`;
}
