// Keadaan aplikasi: memuat, menyimpan (localStorage), dan menghitung ringkasan.
// Semua perubahan pengguna tersimpan di peramban; tidak ada data yang keluar.

import { cloneSampleData, HISTORY_MONTHS, DEFAULT_MONTH } from './data.js';

const STORAGE_KEY = 'rumahtangga-v1';

function loadStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || typeof parsed.budgets !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

export const store = {
  data: loadStored() || cloneSampleData(),
  month: DEFAULT_MONTH,

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Penyimpanan penuh atau diblokir: situs tetap jalan di memori.
    }
  },

  resetToSample() {
    this.data = cloneSampleData();
    this.save();
  },

  // ---- Transaksi ----
  addTransaction(tx) {
    const id = 't-' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
    this.data.transactions.push({ ...tx, id });
    this.save();
    return id;
  },

  updateTransaction(id, patch) {
    const tx = this.data.transactions.find((t) => t.id === id);
    if (!tx) return false;
    Object.assign(tx, patch);
    this.save();
    return true;
  },

  deleteTransaction(id) {
    const before = this.data.transactions.length;
    this.data.transactions = this.data.transactions.filter((t) => t.id !== id);
    if (this.data.transactions.length !== before) this.save();
    return this.data.transactions.length !== before;
  },

  // ---- Anggaran & tujuan ----
  setBudget(categoryId, limit) {
    this.data.budgets[categoryId] = Math.max(0, Math.round(limit) || 0);
    this.save();
  },

  addToGoal(goalId, amount) {
    const goal = this.data.goals.find((g) => g.id === goalId);
    if (!goal) return false;
    goal.saved = Math.max(0, goal.saved + Math.round(amount));
    this.save();
    return true;
  },

  addGoal(name, target) {
    const id = 'g-' + Date.now().toString(36);
    this.data.goals.push({ id, name, target: Math.max(0, Math.round(target) || 0), saved: 0, note: '' });
    this.save();
    return id;
  },

  // ---- Pilihan bulan ----
  availableMonths() {
    const months = new Set(this.data.transactions.map((t) => t.date.slice(0, 7)));
    return [...months].sort().reverse();
  },

  // ---- Hitungan ----
  transactionsForMonth(monthKey) {
    return this.data.transactions
      .filter((t) => t.date.startsWith(monthKey))
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  },

  monthSummary(monthKey) {
    let income = 0;
    let expense = 0;
    for (const t of this.data.transactions) {
      if (!t.date.startsWith(monthKey)) continue;
      if (t.kind === 'income') income += t.amount;
      else expense += t.amount;
    }
    return { income, expense, balance: income - expense };
  },

  // Total per kategori pengeluaran pada satu bulan.
  spendingByCategory(monthKey) {
    const totals = {};
    for (const t of this.data.transactions) {
      if (t.kind !== 'expense' || !t.date.startsWith(monthKey)) continue;
      totals[t.category] = (totals[t.category] || 0) + t.amount;
    }
    return totals;
  },

  // Tren 7 bulan: ringkasan lama + bulan-bulan yang ada transaksinya.
  trendMonths() {
    const months = HISTORY_MONTHS.map((h) => ({ ...h }));
    const live = {};
    for (const t of this.data.transactions) {
      const key = t.date.slice(0, 7);
      live[key] = live[key] || { month: key, income: 0, expense: 0 };
      if (t.kind === 'income') live[key].income += t.amount;
      else live[key].expense += t.amount;
    }
    for (const key of Object.keys(live).sort()) {
      if (!months.some((m) => m.month === key)) months.push(live[key]);
    }
    return months.sort((a, b) => (a.month < b.month ? -1 : 1));
  },

  totalBudget() {
    return Object.values(this.data.budgets).reduce((a, b) => a + b, 0);
  },

  totalGoalsSaved() {
    return this.data.goals.reduce((a, g) => a + g.saved, 0);
  },
};
