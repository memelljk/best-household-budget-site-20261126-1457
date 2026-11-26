// Titik masuk situs: perute hash, pengikat acara, dialog transaksi, dan pemilih bulan.
// Rute: #/ (dashboard), #/transaksi, #/anggaran, #/tujuan, #/laporan.

import { CATEGORIES } from './data.js';
import { store } from './state.js';
import { formatMonth } from './format.js';
import { dashboardView, transactionsView, budgetsView, goalsView, reportsView, transactionDialogHtml } from './views.js';

const viewEl = document.getElementById('view');
const monthSelect = document.getElementById('monthSelect');
const resetBtn = document.getElementById('resetSampleBtn');

const ROUTES = {
  '': dashboardView,
  'transaksi': transactionsView,
  'anggaran': budgetsView,
  'tujuan': goalsView,
  'laporan': reportsView,
};

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '');
  const name = hash.split('/')[0];
  return ROUTES[name] ? name : '';
}

export function render() {
  const route = currentRoute();
  viewEl.innerHTML = ROUTES[route]();
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === (route === '' ? 'dashboard' : route));
  });
  bindView(route);
  window.scrollTo(0, 0);
}

function showToast(message) {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

function refreshMonthOptions() {
  const months = store.availableMonths();
  if (!months.includes(store.month)) store.month = months[0] || store.month;
  monthSelect.innerHTML = months.map((m) =>
    `<option value="${m}"${m === store.month ? ' selected' : ''}>${formatMonth(m)}</option>`).join('');
}

monthSelect.addEventListener('change', () => {
  store.month = monthSelect.value;
  render();
});

resetBtn.addEventListener('click', () => {
  if (!confirm('Kembalikan semua data ke contoh awal? Perubahan Anda akan hilang.')) return;
  store.resetToSample();
  refreshMonthOptions();
  render();
  showToast('Data contoh dimuat ulang.');
});

// ---------------- Dialog tambah/ubah transaksi ----------------
let editingId = null;

function openTransactionDialog(tx) {
  editingId = tx ? tx.id : null;
  let dialog = document.getElementById('txDialog');
  if (!dialog) {
    document.body.insertAdjacentHTML('beforeend', transactionDialogHtml());
    dialog = document.getElementById('txDialog');
    wireDialog(dialog);
  }
  const form = dialog.querySelector('#txForm');
  form.reset();
  dialog.querySelector('#txDialogTitle').textContent = tx ? 'Ubah transaksi' : 'Catat transaksi baru';
  if (tx) {
    form.date.value = tx.date;
    form.amount.value = tx.amount;
    form.note.value = tx.note;
    form.category.value = tx.category;
    dialog.querySelector(`input[name="kind"][value="${tx.kind}"]`).checked = true;
    syncCategoryOptions(dialog, tx.kind);
    form.category.value = tx.category;
  } else {
    const today = store.month + '-26';
    form.date.value = today;
    syncCategoryOptions(dialog, 'expense');
  }
  dialog.showModal();
}

function syncCategoryOptions(dialog, kind) {
  const select = dialog.querySelector('#txCategory');
  select.innerHTML = CATEGORIES.filter((c) => c.kind === kind)
    .map((c) => `<option value="${c.id}">${c.label}</option>`).join('');
}

function wireDialog(dialog) {
  const form = dialog.querySelector('#txForm');
  dialog.querySelectorAll('input[name="kind"]').forEach((radio) => {
    radio.addEventListener('change', () => syncCategoryOptions(dialog, radio.value));
  });
  dialog.querySelector('#txCancel').addEventListener('click', () => dialog.close());
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = {
      date: form.date.value,
      kind: form.kind.value,
      category: form.category.value,
      amount: Math.round(Number(form.amount.value) || 0),
      note: form.note.value.trim() || 'Tanpa catatan',
    };
    if (!data.date || data.amount <= 0) {
      showToast('Isi tanggal dan jumlah yang benar dulu.');
      return;
    }
    if (editingId) {
      store.updateTransaction(editingId, data);
      showToast('Transaksi diubah.');
    } else {
      store.addTransaction(data);
      showToast('Transaksi dicatat.');
    }
    dialog.close();
    refreshMonthOptions();
    render();
  });
}

// ---------------- Pengikat tiap halaman ----------------
function bindView(route) {
  if (route === 'transaksi') bindTransactions();
  if (route === 'anggaran') bindBudgets();
  if (route === 'tujuan') bindGoals();
}

function bindTransactions() {
  const searchInput = document.getElementById('txSearch');
  const catSelect = document.getElementById('txFilterCat');
  const kindSelect = document.getElementById('txFilterKind');
  const tbody = document.getElementById('txTableBody');
  const countEl = document.getElementById('txCount');
  const totalEl = document.getElementById('txTotals');

  function applyFilters() {
    const q = searchInput.value.trim().toLowerCase();
    const cat = catSelect.value;
    const kind = kindSelect.value;
    let income = 0;
    let expense = 0;
    let shown = 0;
    for (const row of tbody.querySelectorAll('tr[data-id]')) {
      const t = store.data.transactions.find((x) => x.id === row.dataset.id);
      if (!t) continue;
      const okQ = !q || t.note.toLowerCase().includes(q);
      const okCat = !cat || t.category === cat;
      const okKind = !kind || t.kind === kind;
      const visible = okQ && okCat && okKind;
      row.style.display = visible ? '' : 'none';
      if (visible) {
        shown += 1;
        if (t.kind === 'income') income += t.amount;
        else expense += t.amount;
      }
    }
    countEl.textContent = `${shown} transaksi ditampilkan`;
    totalEl.innerHTML = `Pemasukan terfilter: <strong class="pos">+ Rp${income.toLocaleString('id-ID')}</strong> &nbsp;·&nbsp; ` +
      `Pengeluaran terfilter: <strong class="neg">− Rp${expense.toLocaleString('id-ID')}</strong>`;
  }

  searchInput.addEventListener('input', applyFilters);
  catSelect.addEventListener('change', applyFilters);
  kindSelect.addEventListener('change', applyFilters);

  document.getElementById('addTxBtn').addEventListener('click', () => openTransactionDialog(null));
  tbody.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-action]');
    if (!btn) return;
    const id = btn.closest('tr').dataset.id;
    if (btn.dataset.action === 'edit') {
      const tx = store.data.transactions.find((t) => t.id === id);
      if (tx) openTransactionDialog(tx);
    }
    if (btn.dataset.action === 'delete') {
      const tx = store.data.transactions.find((t) => t.id === id);
      if (tx && confirm(`Hapus transaksi “${tx.note}”?`)) {
        store.deleteTransaction(id);
        refreshMonthOptions();
        render();
        showToast('Transaksi dihapus.');
      }
    }
  });
  applyFilters();
}

function bindBudgets() {
  const form = document.getElementById('budgetForm');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    for (const input of form.querySelectorAll('input[data-category]')) {
      store.setBudget(input.dataset.category, Number(input.value));
    }
    render();
    showToast('Anggaran disimpan.');
  });
}

function bindGoals() {
  document.querySelectorAll('form.goal-add').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = Math.round(Number(form.amount.value) || 0);
      if (amount <= 0) {
        showToast('Masukkan jumlah dana yang ditambahkan.');
        return;
      }
      store.addToGoal(form.dataset.goal, amount);
      render();
      showToast('Dana ditambahkan ke tujuan.');
    });
  });
  document.getElementById('newGoalForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.target;
    const name = form.goalName.value.trim();
    const target = Math.round(Number(form.goalTarget.value) || 0);
    if (!name || target <= 0) {
      showToast('Isi nama dan target tujuan dulu.');
      return;
    }
    store.addGoal(name, target);
    render();
    showToast('Tujuan baru dibuat.');
  });
}

window.addEventListener('hashchange', render);
refreshMonthOptions();
render();
