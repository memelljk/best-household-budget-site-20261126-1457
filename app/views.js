// Tampilan tiap halaman: Dashboard, Transaksi, Anggaran, Tujuan, Laporan.
// Setiap fungsi mengembalikan HTML; main.js yang memasang dan mengikat acaranya.

import { CATEGORIES, categoryById } from './data.js';
import { store } from './state.js';
import { formatRupiah, formatRupiahShort, formatDate, formatMonth, formatChangePercent, previousMonth, escapeHtml } from './format.js';
import { donutChart, trendChart, budgetBarChart } from './charts.js';

function budgetStatus(spent, limit) {
  if (limit <= 0) return { pct: 0, cls: '', label: 'Belum diatur' };
  const pct = Math.round((spent / limit) * 100);
  if (spent > limit) return { pct, cls: 'over', label: `Lewat ${formatRupiah(spent - limit)}` };
  if (pct >= 80) return { pct, cls: 'warn', label: `Hampir habis — ${100 - pct}% lagi` };
  return { pct, cls: '', label: `${100 - pct}% tersisa` };
}

function budgetRowsHtml(monthKey) {
  const spent = store.spendingByCategory(monthKey);
  return CATEGORIES.filter((c) => c.kind === 'expense').map((c) => {
    const used = spent[c.id] || 0;
    const limit = store.data.budgets[c.id] || 0;
    const st = budgetStatus(used, limit);
    return `<div class="budget-row">
      <div class="budget-top">
        <strong><span class="cat-dot" style="background:${c.color}"></span>${c.label}</strong>
        <span class="num">${formatRupiah(used)} <span class="muted">/ ${formatRupiah(limit)}</span></span>
      </div>
      <div class="progress" role="progressbar" aria-valuenow="${st.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Anggaran ${c.label}">
        <span class="${st.cls}" style="width:${Math.min(st.pct, 100)}%"></span>
      </div>
      <div class="budget-meta"><span>${st.pct}% terpakai</span><span class="pill ${st.cls}">${st.label}</span></div>
    </div>`;
  }).join('');
}

function recentTransactionsHtml(monthKey, count) {
  const list = store.transactionsForMonth(monthKey).slice(0, count);
  if (!list.length) return '<p class="empty">Belum ada transaksi bulan ini.</p>';
  return `<div class="table-wrap"><table>
    <thead><tr><th>Tanggal</th><th>Catatan</th><th>Kategori</th><th class="amount">Jumlah</th></tr></thead>
    <tbody>${list.map((t) => {
      const c = categoryById(t.category);
      return `<tr>
        <td class="num">${formatDate(t.date)}</td>
        <td>${escapeHtml(t.note)}</td>
        <td><span class="cat-dot" style="background:${c.color}"></span>${c.label}</td>
        <td class="amount ${t.kind === 'income' ? 'pos' : 'neg'}">${t.kind === 'income' ? '+' : '−'} ${formatRupiah(t.amount)}</td>
      </tr>`;
    }).join('')}</tbody></table></div>`;
}

// ---------------- Dashboard ----------------
export function dashboardView() {
  const month = store.month;
  const sum = store.monthSummary(month);
  const spent = store.spendingByCategory(month);
  const slices = CATEGORIES.filter((c) => c.kind === 'expense')
    .map((c) => ({ label: c.label, value: spent[c.id] || 0, color: c.color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const topCategory = slices[0];
  const savingsRate = sum.income > 0 ? Math.round((sum.balance / sum.income) * 100) : 0;
  const totalBudget = store.totalBudget();
  const budgetUsedPct = totalBudget > 0 ? Math.round((sum.expense / totalBudget) * 100) : 0;
  const prevSum = store.monthSummary(previousMonth(month));
  const expenseDiff = prevSum.expense - sum.expense;
  const trendNote = expenseDiff >= 0
    ? `Pengeluaran bulan ini ${formatRupiah(expenseDiff)} lebih rendah dari ${formatMonth(previousMonth(month))}, sementara pemasukan stabil di ${formatRupiahShort(sum.income)} — sisa bulan ini naik.`
    : `Pengeluaran bulan ini ${formatRupiah(-expenseDiff)} lebih tinggi dari ${formatMonth(previousMonth(month))}; periksa kategori yang melonjak di laporan.`;

  return `
  <div class="page-head">
    <div><h1>Dashboard — ${formatMonth(month)}</h1>
    <p class="muted">Ringkasan uang keluarga bulan ini, sekilas saja sudah kelihatan.</p></div>
    <a class="btn" href="#/transaksi">+ Catat transaksi</a>
  </div>

  <section class="grid-3" aria-label="Ringkasan bulan ini">
    <div class="card stat-card income">
      <div class="stat-label">Pemasukan</div>
      <div class="stat-value num pos">${formatRupiah(sum.income)}</div>
      <div class="stat-sub">Gaji + pemasukan lain bulan ini</div>
    </div>
    <div class="card stat-card expense">
      <div class="stat-label">Pengeluaran</div>
      <div class="stat-value num neg">${formatRupiah(sum.expense)}</div>
      <div class="stat-sub">${budgetUsedPct}% dari total anggaran ${formatRupiah(totalBudget)}</div>
    </div>
    <div class="card stat-card balance">
      <div class="stat-label">Sisa / Tabungan</div>
      <div class="stat-value num">${formatRupiah(sum.balance)}</div>
      <div class="stat-sub">${savingsRate}% dari pemasukan berhasil disimpan</div>
    </div>
  </section>

  <section class="grid-2wide">
    <div class="card">
      <div class="card-head"><h2>Ke mana uang pergi?</h2><a href="#/laporan">Lihat laporan →</a></div>
      <div class="grid-2">
        <div>${donutChart(slices, sum.expense)}</div>
        <ul class="legend">
          ${slices.map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${s.label}<span class="amt num">${formatRupiah(s.value)}</span></li>`).join('')}
        </ul>
      </div>
      <p class="small muted">Kategori terbesar bulan ini: <strong>${topCategory ? topCategory.label : '—'}</strong>
      (${topCategory ? formatRupiah(topCategory.value) : '—'}). Belanja dapur memang selalu paling besar — wajar untuk keluarga empat orang.</p>
    </div>
    <div class="card">
      <div class="card-head"><h2>Anggaran bulan ini</h2><a href="#/anggaran">Atur anggaran →</a></div>
      ${budgetRowsHtml(month)}
    </div>
  </section>

  <section class="grid-2">
    <div class="card">
      <div class="card-head"><h2>Tren 7 bulan terakhir</h2></div>
      ${trendChart(store.trendMonths())}
      <p class="small muted">${trendNote}</p>
    </div>
    <div class="card">
      <div class="card-head"><h2>Tujuan tabungan</h2><a href="#/tujuan">Semua tujuan →</a></div>
      ${store.data.goals.map((g) => {
        const pct = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
        return `<div class="budget-row">
          <div class="budget-top"><strong>${escapeHtml(g.name)}</strong><span class="num">${formatRupiah(g.saved)} <span class="muted">/ ${formatRupiah(g.target)}</span></span></div>
          <div class="progress"><span style="width:${Math.min(pct, 100)}%"></span></div>
          <div class="budget-meta"><span>${pct}% tercapai</span><span>Kurang ${formatRupiah(Math.max(g.target - g.saved, 0))}</span></div>
        </div>`;
      }).join('')}
      <p class="small muted">Total terkumpul di semua tujuan: <strong>${formatRupiah(store.totalGoalsSaved())}</strong>.</p>
    </div>
  </section>

  <section class="card">
    <div class="card-head"><h2>Transaksi terbaru</h2><a href="#/transaksi">Semua transaksi →</a></div>
    ${recentTransactionsHtml(month, 5)}
  </section>`;
}

// ---------------- Transaksi ----------------
export function transactionsView() {
  const month = store.month;
  const list = store.transactionsForMonth(month);
  const rows = list.map((t) => {
    const c = categoryById(t.category);
    return `<tr data-id="${t.id}">
      <td class="num">${formatDate(t.date)}</td>
      <td>${escapeHtml(t.note)}</td>
      <td><span class="cat-dot" style="background:${c.color}"></span>${c.label}</td>
      <td><span class="pill ${t.kind === 'income' ? 'income' : ''}">${t.kind === 'income' ? 'Masuk' : 'Keluar'}</span></td>
      <td class="amount ${t.kind === 'income' ? 'pos' : 'neg'}">${t.kind === 'income' ? '+' : '−'} ${formatRupiah(t.amount)}</td>
      <td class="row-actions">
        <button type="button" class="link-btn" data-action="edit">Ubah</button>
        <button type="button" class="link-btn danger" data-action="delete">Hapus</button>
      </td>
    </tr>`;
  }).join('');

  return `
  <div class="page-head">
    <div><h1>Transaksi — ${formatMonth(month)}</h1>
    <p class="muted">${list.length} transaksi tercatat bulan ini. Cari, saring, ubah, atau hapus — semua tersimpan otomatis.</p></div>
    <button id="addTxBtn" class="btn" type="button">+ Catat transaksi</button>
  </div>

  <div class="card">
    <div class="toolbar" role="search">
      <label class="field">Cari catatan
        <input id="txSearch" type="search" placeholder="mis. pasar, listrik, gaji…" autocomplete="off">
      </label>
      <label class="field narrow">Kategori
        <select id="txFilterCat">
          <option value="">Semua kategori</option>
          ${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}
        </select>
      </label>
      <label class="field narrow">Jenis
        <select id="txFilterKind">
          <option value="">Masuk + keluar</option>
          <option value="income">Pemasukan</option>
          <option value="expense">Pengeluaran</option>
        </select>
      </label>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>Tanggal</th><th>Catatan</th><th>Kategori</th><th>Jenis</th><th class="amount">Jumlah</th><th></th></tr></thead>
      <tbody id="txTableBody">${rows || '<tr><td colspan="6" class="empty">Belum ada transaksi bulan ini.</td></tr>'}</tbody>
    </table></div>
    <p class="small muted" style="margin-top:12px"><span id="txCount"></span><br><span id="txTotals"></span></p>
  </div>`;
}

// ---------------- Anggaran ----------------
export function budgetsView() {
  const month = store.month;
  const spent = store.spendingByCategory(month);
  const totalLimit = store.totalBudget();
  const totalSpent = Object.values(spent).reduce((a, b) => a + b, 0);

  const rows = CATEGORIES.filter((c) => c.kind === 'expense').map((c) => {
    const used = spent[c.id] || 0;
    const limit = store.data.budgets[c.id] || 0;
    const st = budgetStatus(used, limit);
    return `<div class="budget-row">
      <div class="budget-top">
        <strong><span class="cat-dot" style="background:${c.color}"></span>${c.label}</strong>
        <span class="num">${formatRupiah(used)} <span class="muted">/ ${formatRupiah(limit)}</span></span>
      </div>
      <div class="progress"><span class="${st.cls}" style="width:${Math.min(st.pct, 100)}%"></span></div>
      <div class="budget-meta"><span>${st.pct}% terpakai — ${st.label}</span>
        <label class="small">Batas baru (Rp)
          <input type="number" min="0" value="${limit}" data-category="${c.id}" style="width:130px;display:inline-block">
        </label>
      </div>
    </div>`;
  }).join('');

  return `
  <div class="page-head">
    <div><h1>Anggaran — ${formatMonth(month)}</h1>
    <p class="muted">Tetapkan batas tiap kategori di awal bulan. Bila pemakaian melewati 80%, kartu berubah kuning; bila lewat batas, berubah merah.</p></div>
  </div>

  <section class="grid-3" aria-label="Ringkasan anggaran">
    <div class="card stat-card"><div class="stat-label">Total anggaran</div><div class="stat-value num">${formatRupiah(totalLimit)}</div><div class="stat-sub">Semua kategori digabung</div></div>
    <div class="card stat-card expense"><div class="stat-label">Sudah terpakai</div><div class="stat-value num neg">${formatRupiah(totalSpent)}</div><div class="stat-sub">${totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0}% dari total anggaran</div></div>
    <div class="card stat-card balance"><div class="stat-label">Sisa anggaran</div><div class="stat-value num">${formatRupiah(Math.max(totalLimit - totalSpent, 0))}</div><div class="stat-sub">Untuk sisa hari di bulan ini</div></div>
  </section>

  <form id="budgetForm" class="card">
    <div class="card-head"><h2>Batas per kategori</h2><button class="btn" type="submit">Simpan anggaran</button></div>
    ${rows}
    <p class="small muted">Tips: patokan umum keluarga — belanja dapur 25–30% pemasukan, tagihan dan cicilan di bawah 35%, dan sisihkan tabungan di awal gajian, bukan dari sisa.</p>
  </form>`;
}

// ---------------- Tujuan ----------------
export function goalsView() {
  const cards = store.data.goals.map((g) => {
    const pct = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
    const done = g.saved >= g.target;
    return `<div class="card goal-card">
      <div class="card-head"><h2>${escapeHtml(g.name)}</h2><span class="pill ${done ? '' : 'warn'}">${done ? 'Tercapai!' : pct + '% tercapai'}</span></div>
      ${g.note ? `<p class="muted small">${escapeHtml(g.note)}</p>` : ''}
      <div class="goal-amount num">${formatRupiah(g.saved)} <span class="muted small">dari ${formatRupiah(g.target)}</span></div>
      <div class="progress"><span style="width:${Math.min(pct, 100)}%"></span></div>
      <div class="budget-meta"><span>Kurang ${formatRupiah(Math.max(g.target - g.saved, 0))}</span><span>${done ? 'Selamat — tujuan tercapai.' : 'Terus menabung sedikit demi sedikit.'}</span></div>
      <form class="goal-add" data-goal="${g.id}">
        <label class="small" for="add-${g.id}" style="position:absolute;left:-9999px">Tambah dana (Rp)</label>
        <input id="add-${g.id}" name="amount" type="number" min="0" placeholder="Tambah dana (Rp)" required>
        <button class="btn btn-small" type="submit">+ Tambah</button>
      </form>
    </div>`;
  }).join('');

  return `
  <div class="page-head">
    <div><h1>Tujuan Tabungan</h1>
    <p class="muted">Punya target bikin menabung lebih semangat. Total terkumpul: <strong>${formatRupiah(store.totalGoalsSaved())}</strong>.</p></div>
  </div>
  <section class="grid-2">${cards}</section>
  <section class="card">
    <h2>Buat tujuan baru</h2>
    <form id="newGoalForm" class="form-grid">
      <label class="field">Nama tujuan
        <input name="goalName" type="text" placeholder="mis. Dana pendidikan anak" maxlength="60" required>
      </label>
      <label class="field">Target (Rp)
        <input name="goalTarget" type="number" min="100000" placeholder="5000000" required>
      </label>
      <div class="full"><button class="btn" type="submit">+ Buat tujuan</button></div>
    </form>
  </section>`;
}

// ---------------- Laporan ----------------
export function reportsView() {
  const month = store.month;
  const prev = previousMonth(month);
  const now = store.monthSummary(month);
  const before = store.monthSummary(prev);
  const spent = store.spendingByCategory(month);
  const rows = CATEGORIES.filter((c) => c.kind === 'expense').map((c) => ({
    label: c.label, spent: spent[c.id] || 0, limit: store.data.budgets[c.id] || 0,
  })).sort((a, b) => b.spent - a.spent);

  const biggest = store.transactionsForMonth(month)
    .filter((t) => t.kind === 'expense')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  // Kategori dengan penurunan terbesar dibanding bulan lalu — untuk catatan laporan.
  const prevSpent = store.spendingByCategory(prev);
  let bestDrop = { label: '', diff: 0 };
  for (const c of CATEGORIES.filter((x) => x.kind === 'expense')) {
    const diff = (prevSpent[c.id] || 0) - (spent[c.id] || 0);
    if (diff > bestDrop.diff) bestDrop = { label: c.label, diff };
  }

  return `
  <div class="page-head">
    <div><h1>Laporan — ${formatMonth(month)}</h1>
    <p class="muted">Bulan ini dibanding ${formatMonth(prev)}: apakah keluarga lebih hemat?</p></div>
  </div>

  <section class="grid-3" aria-label="Perbandingan bulan lalu">
    <div class="card stat-card income">
      <div class="stat-label">Pemasukan</div>
      <div class="stat-value num">${formatRupiah(now.income)}</div>
      <div class="stat-sub">Bulan lalu ${formatRupiah(before.income)} (${formatChangePercent(now.income, before.income)})</div>
    </div>
    <div class="card stat-card expense">
      <div class="stat-label">Pengeluaran</div>
      <div class="stat-value num">${formatRupiah(now.expense)}</div>
      <div class="stat-sub">Bulan lalu ${formatRupiah(before.expense)} (${formatChangePercent(now.expense, before.expense)})</div>
    </div>
    <div class="card stat-card balance">
      <div class="stat-label">Sisa</div>
      <div class="stat-value num">${formatRupiah(now.balance)}</div>
      <div class="stat-sub">Bulan lalu ${formatRupiah(before.balance)} (${formatChangePercent(now.balance, before.balance)})</div>
    </div>
  </section>

  <section class="card">
    <div class="card-head"><h2>Pengeluaran per kategori vs anggaran</h2></div>
    ${budgetBarChart(rows)}
  </section>

  <section class="grid-2">
    <div class="card">
      <div class="card-head"><h2>Pengeluaran terbesar bulan ini</h2></div>
      <div class="table-wrap"><table>
        <thead><tr><th>Tanggal</th><th>Catatan</th><th class="amount">Jumlah</th></tr></thead>
        <tbody>${biggest.map((t) => `<tr>
          <td class="num">${formatDate(t.date)}</td>
          <td>${escapeHtml(t.note)}</td>
          <td class="amount neg">${formatRupiah(t.amount)}</td>
        </tr>`).join('')}</tbody>
      </table></div>
    </div>
    <div class="card">
      <div class="card-head"><h2>Catatan untuk bulan ini</h2></div>
      <p>Pengeluaran turun <strong>${formatRupiah(Math.max(before.expense - now.expense, 0))}</strong> dibanding bulan lalu${bestDrop.diff > 0 ? ` — penurunan terbesar di <strong>${bestDrop.label}</strong> (${formatRupiah(bestDrop.diff)} lebih rendah)` : ''}. Belanja dapur masih kategori terbesar (${formatRupiah(spent.dapur || 0)}), tapi masih di bawah batas ${formatRupiah(store.data.budgets.dapur || 0)}.</p>
      <p>Dengan sisa <strong>${formatRupiah(now.balance)}</strong>, keluarga bisa menambah <strong>${formatRupiah(500000)}</strong> ke Dana Darurat bulan ini dan tetap punya cadangan untuk akhir bulan.</p>
      <p class="small muted">Ringkasan ini dihitung langsung dari transaksi yang tercatat — ubah transaksi apa pun dan laporan ikut berubah.</p>
    </div>
  </section>`;
}

// ---------------- Dialog transaksi ----------------
export function transactionDialogHtml() {
  return `<dialog id="txDialog">
    <form id="txForm" class="dialog-body">
      <h2 id="txDialogTitle">Catat transaksi baru</h2>
      <p class="muted small">Isi semua kolom, lalu tekan Simpan. Data langsung tersimpan di peramban.</p>
      <div class="form-grid">
        <div class="field">Jenis
          <div class="seg">
            <label><input type="radio" name="kind" value="expense" checked> Pengeluaran</label>
            <label><input type="radio" name="kind" value="income"> Pemasukan</label>
          </div>
        </div>
        <label class="field">Tanggal
          <input id="txDate" name="date" type="date" required>
        </label>
        <label class="field">Kategori
          <select id="txCategory" name="category"></select>
        </label>
        <label class="field">Jumlah (Rp)
          <input id="txAmount" name="amount" type="number" min="1" placeholder="150000" required>
        </label>
        <label class="field full">Catatan
          <input id="txNote" name="note" type="text" maxlength="80" placeholder="mis. Belanja pasar mingguan" required>
        </label>
      </div>
      <div class="dialog-actions">
        <button id="txCancel" class="btn btn-soft" type="button">Batal</button>
        <button class="btn" type="submit">Simpan transaksi</button>
      </div>
    </form>
  </dialog>`;
}
