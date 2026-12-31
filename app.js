(function () {
  'use strict';

  const app = document.getElementById('app');
  const modalRoot = document.getElementById('modal-root');
  const toastRegion = document.getElementById('toast-region');
  const saveStatus = document.getElementById('save-status');
  const restoreInput = document.getElementById('restore-file');
  const returnsBadge = document.getElementById('returns-nav-badge');

  let state = null;
  let currentPage = 'home';
  let selectedMonth = monthString();
  let periodMode = 'month';
  let customStart = `${monthString()}-01`;
  let customEnd = localDateString();
  let historyMonth = 'all';
  let historyType = 'all';
  let historySearch = '';
  let returnsTab = 'pending';
  let editingId = null;
  let wizardStepIndex = 0;
  let skipTypeStep = false;
  let storagePersistence = 'unknown';
  let lastSavedLabel = 'On device';
  let activeModal = null;
  const openSettingsCards = new Set();

  const CHART_COLORS = [
    '#0d9488', '#059669', '#2563eb', '#7c3aed', '#db2777',
    '#ea580c', '#d97706', '#0891b2', '#4f46e5', '#65a30d'
  ];

  const SVG = {
    plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    income: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>',
    transfer: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 6h18"/><path d="m7 22-4-4 4-4"/><path d="M21 18H3"/></svg>',
    upi: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/></svg>',
    card: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
    bank: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M3 10h18"/><path d="M5 6l7-3 7 3"/><path d="M4 10v11"/><path d="M20 10v11"/><path d="M8 14v3"/><path d="M12 14v3"/><path d="M16 14v3"/></svg>',
    cash: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>',
    user: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    users: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    tag: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2H2v10l9.29 9.29a1 1 0 0 0 1.41 0l6.59-6.59a1 1 0 0 0 0-1.41L12 2Z"/><path d="M7 7h.01"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    chevLeft: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    chevRight: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    arrowRight: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    check: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    clock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
    returnIco: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    receipt: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/></svg>',
    palette: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
    download: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
    info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
    calendar: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/></svg>',
    phone: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    instagram: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>'
  };

  const METHODS = [
    { id: 'UPI', label: 'UPI', desc: 'Pay via UPI app', icon: SVG.upi },
    { id: 'Credit Card', label: 'Credit Card', desc: 'Swipe or online card', icon: SVG.card },
    { id: 'Debit Card', label: 'Debit Card', desc: 'Bank debit card', icon: SVG.bank },
    { id: 'Cash', label: 'Cash', desc: 'Physical cash', icon: SVG.cash }
  ];

  const CATEGORY_KEYWORDS = [
    { cat: 'cat-food', words: ['swiggy', 'zomato', 'food', 'lunch', 'dinner', 'breakfast', 'coffee', 'tea', 'chai', 'cafe', 'restaurant', 'pizza', 'burger', 'biryani', 'snack', 'hotel', 'bakery', 'juice', 'meal'] },
    { cat: 'cat-groceries', words: ['grocery', 'groceries', 'dmart', 'bigbasket', 'blinkit', 'zepto', 'instamart', 'milk', 'vegetable', 'vegetables', 'fruit', 'fruits', 'supermarket', 'rice', 'kirana', 'egg', 'bread'] },
    { cat: 'cat-fuel', words: ['petrol', 'diesel', 'fuel', 'gasoline', 'hp', 'bharat', 'indian oil', 'shell', 'cng', 'ev charge'] },
    { cat: 'cat-travel', words: ['uber', 'ola', 'rapido', 'auto', 'cab', 'taxi', 'metro', 'train', 'irctc', 'flight', 'bus', 'ticket', 'toll', 'fastag', 'parking', 'trip'] },
    { cat: 'cat-bills', words: ['electricity', 'eb', 'water', 'gas', 'wifi', 'broadband', 'jio', 'airtel', 'vi', 'recharge', 'bill', 'internet', 'dth', 'postpaid', 'mobile'] },
    { cat: 'cat-home', words: ['rent', 'maintenance', 'maid', 'plumber', 'electrician', 'furniture', 'repair', 'home', 'cleaning'] },
    { cat: 'cat-shopping', words: ['amazon', 'flipkart', 'myntra', 'ajio', 'shopping', 'clothes', 'shirt', 'shoes', 'watch', 'gift', 'mall', 'electronics'] },
    { cat: 'cat-health', words: ['pharmacy', 'medical', 'medicine', 'doctor', 'hospital', 'clinic', 'apollo', '1mg', 'pharmeasy', 'lab', 'test', 'dental', 'health'] },
    { cat: 'cat-entertainment', words: ['netflix', 'spotify', 'prime', 'hotstar', 'movie', 'cinema', 'bookmyshow', 'pvr', 'inox', 'game', 'concert', 'youtube'] },
    { cat: 'cat-education', words: ['school', 'college', 'course', 'udemy', 'book', 'books', 'tuition', 'exam', 'fee', 'stationery'] },
    { cat: 'cat-personal', words: ['salon', 'haircut', 'barber', 'gym', 'fitness', 'spa', 'cosmetics', 'skincare'] },
    { cat: 'cat-salary', words: ['salary', 'payroll', 'stipend', 'wages', 'paycheck'] },
    { cat: 'cat-business-income', words: ['freelance', 'client', 'invoice', 'business', 'consulting', 'project'] },
    { cat: 'cat-interest', words: ['interest', 'dividend', 'cashback', 'refund'] }
  ];

  function localDateString(date = new Date()) {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }
  function monthString() { return localDateString().slice(0, 7); }
  function shiftMonth(ym, delta) {
    const [y, m] = ym.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }
  function uid(prefix = 'tx') {
    if (window.crypto && typeof crypto.randomUUID === 'function') return `${prefix}-${crypto.randomUUID()}`;
    return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  }
  function money(paise, compact = false) {
    const rupees = Number(paise || 0) / 100;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', maximumFractionDigits: 2,
      notation: compact && Math.abs(rupees) >= 100000 ? 'compact' : 'standard'
    }).format(rupees);
  }
  function amountValue(paise) { return (Number(paise || 0) / 100).toFixed(2); }
  function formatDate(date) {
    if (!date) return '';
    const d = new Date(`${date}T00:00:00`);
    if (Number.isNaN(d.getTime())) return date;
    return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(d);
  }
  function relativeDateHeading(date) {
    const today = localDateString();
    const yesterday = localDateString(new Date(Date.now() - 86400000));
    if (date === today) return 'Today';
    if (date === yesterday) return 'Yesterday';
    return formatDate(date);
  }
  function monthLabel(month) {
    if (!month || month === 'all') return 'All time';
    const d = new Date(`${month}-01T00:00:00`);
    return new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(d);
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', 'light');
  }

  function activeAccounts(type) {
    return state.accounts.filter((a) => a.active && (!type || a.type === type));
  }
  function getAccount(id) { return state.accounts.find((a) => a.id === id); }
  function getCategory(id) { return state.categories.find((c) => c.id === id); }

  function updateReturnsBadge() {
    if (!returnsBadge || !state) return;
    const count = state.transactions.filter((t) => t.forWhom === 'someone' && t.returnStatus === 'pending').length;
    returnsBadge.textContent = String(count);
    returnsBadge.hidden = count === 0;
  }

  function setSaveStatus(saving) {
    if (!saveStatus) return;
    saveStatus.classList.toggle('saving', !!saving);
    saveStatus.innerHTML = saving ? '<i></i><span>Saving…</span>' : `<i></i><span>${escapeHtml(lastSavedLabel)}</span>`;
  }
  function toast(message, type = 'success') {
    const node = document.createElement('div');
    node.className = `toast ${type === 'error' ? 'error' : ''}`;
    node.textContent = message;
    toastRegion.appendChild(node);
    setTimeout(() => node.remove(), 3200);
  }
  async function persist() {
    setSaveStatus(true);
    try {
      await ExpenseDB.saveState(state);
      lastSavedLabel = 'On device';
      setSaveStatus(false);
      updateReturnsBadge();
    } catch (error) {
      lastSavedLabel = 'Save failed';
      setSaveStatus(false);
      toast(`Could not save: ${error.message}`, 'error');
      throw error;
    }
  }

  function suggestCategoryId(purpose, type) {
    const catType = type === 'income' ? 'income' : 'expense';
    const cats = state.categories.filter((c) => c.active && c.type === catType);
    if (!cats.length) return '';
    const text = String(purpose || '').trim().toLowerCase();
    if (!text) return cats[0].id;

    // 1. Check past transactions for similar purpose
    const pastMatch = state.transactions.find((t) =>
      t.type === type && t.categoryId && t.purpose &&
      (t.purpose.toLowerCase() === text || t.purpose.toLowerCase().includes(text) || text.includes(t.purpose.toLowerCase())) &&
      cats.some((c) => c.id === t.categoryId)
    );
    if (pastMatch) return pastMatch.categoryId;

    // 2. Match category name directly
    const directCat = cats.find((c) => text.includes(c.name.toLowerCase()));
    if (directCat) return directCat.id;

    // 3. Keyword dictionary
    for (const rule of CATEGORY_KEYWORDS) {
      if (rule.words.some((w) => text.includes(w))) {
        const found = cats.find((c) => c.id === rule.cat);
        if (found) return found.id;
      }
    }

    const fallback = cats.find((c) => c.id === (catType === 'income' ? 'cat-other-income' : 'cat-other-expense'));
    return fallback ? fallback.id : cats[0].id;
  }

  function inSelectedPeriod(dateStr) {
    if (!dateStr) return false;
    if (periodMode === 'range') return dateStr >= customStart && dateStr <= customEnd;
    return dateStr.startsWith(selectedMonth);
  }
  function activePeriodLabel() {
    if (periodMode === 'range') return `${formatDate(customStart)} – ${formatDate(customEnd)}`;
    return monthLabel(selectedMonth);
  }
  function totalsForPeriod() {
    const transactions = state.transactions.filter((t) => inSelectedPeriod(t.date));
    return transactions.reduce((totals, t) => {
      if (t.type === 'expense') totals.expenses += Number(t.amountPaise || 0);
      if (t.type === 'income') totals.income += Number(t.amountPaise || 0);
      return totals;
    }, { expenses: 0, income: 0 });
  }

  function returnTotals() {
    let pending = 0;
    let returned = 0;
    state.transactions.forEach((t) => {
      if (t.forWhom === 'someone') {
        if (t.returnStatus === 'paid') returned += Number(t.amountPaise || 0);
        else pending += Number(t.amountPaise || 0);
      }
    });
    return { pending, returned };
  }

  function recentTransactions(limit = 5) {
    return [...state.transactions]
      .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.createdAt).localeCompare(String(a.createdAt)))
      .slice(0, limit);
  }

  /* Credit card billing cycle calculation */
  function clampDay(year, month1Based, day) {
    const max = new Date(year, month1Based, 0).getDate();
    return Math.min(Math.max(1, Number(day || 1)), max);
  }
  function cardBillingWindow(card, refMonth) {
    const [y, m] = refMonth.split('-').map(Number);
    const startDay = Number(card.billingStartDay || 1);
    let startDate;
    let endDate;
    if (startDay === 1) {
      startDate = new Date(y, m - 1, 1);
      endDate = new Date(y, m, 0);
    } else {
      const prev = new Date(y, m - 2, 1);
      const sd = clampDay(prev.getFullYear(), prev.getMonth() + 1, startDay);
      startDate = new Date(prev.getFullYear(), prev.getMonth(), sd);
      const ed = clampDay(y, m, startDay - 1);
      endDate = new Date(y, m - 1, ed);
    }
    return {
      startStr: localDateString(startDate),
      endStr: localDateString(endDate)
    };
  }
  function computeCardBill(card, refMonth) {
    const win = periodMode === 'range'
      ? { startStr: customStart, endStr: customEnd }
      : cardBillingWindow(card, refMonth);
    const { startStr, endStr } = win;
    const expenses = state.transactions.filter((t) =>
      t.type === 'expense' && t.accountId === card.id && t.date >= startStr && t.date <= endStr
    );
    const totalBilled = expenses.reduce((s, t) => s + Number(t.amountPaise || 0), 0);
    const loggedExtra = expenses.filter((t) => t.isCcExtra).reduce((s, t) => s + Number(t.amountPaise || 0), 0);
    const repayments = state.transactions.filter((t) =>
      t.type === 'transfer' && t.toAccountId === card.id && t.date >= startStr && (periodMode !== 'range' || t.date <= endStr)
    );
    const totalPaid = repayments.reduce((s, t) => s + Number(t.amountPaise || 0), 0);
    const extraCharge = loggedExtra + Math.max(0, totalPaid - totalBilled);
    const totalCardSpend = Math.max(totalBilled, totalPaid);
    return {
      card,
      startStr,
      endStr,
      count: expenses.length,
      totalBilled,
      totalPaid,
      extraCharge,
      totalCardSpend,
      netDue: Math.max(0, totalBilled - totalPaid)
    };
  }

  function transactionIcon(t) {
    if (t.type === 'income') return SVG.income;
    if (t.type === 'transfer') return SVG.transfer;
    if (t.paymentMethod === 'UPI') return SVG.upi;
    if (t.paymentMethod === 'Credit Card') return SVG.card;
    if (t.paymentMethod === 'Debit Card') return SVG.bank;
    return SVG.cash;
  }
  function transactionMeta(t, includeDate = true) {
    const datePart = includeDate ? ` · ${formatDate(t.date)}` : '';
    if (t.type === 'transfer') {
      return `${getAccount(t.fromAccountId)?.name || 'Bank'} → ${getAccount(t.toAccountId)?.name || 'Card'}${datePart}`;
    }
    const category = getCategory(t.categoryId)?.name || t.categoryName || 'Uncategorized';
    const account = getAccount(t.accountId);
    const extra = t.paymentMethod === 'UPI' && t.fundingType ? ` (${t.fundingType === 'credit' ? 'Credit' : 'Bank'})` : '';
    const who = t.forWhom === 'someone' && t.personName ? ` · For ${t.personName}` : '';
    return `${t.paymentMethod || '—'}${extra}${account ? ` · ${account.name}` : ''} · ${category}${who}${datePart}`;
  }

  function renderTransactionRow(t, includeDate = true) {
    const cls = t.type === 'income' ? 'income' : t.type === 'transfer' ? 'transfer' : '';
    const amtCls = t.type === 'income' ? 'amount-income' : t.type === 'transfer' ? 'amount-transfer' : '';
    const prefix = t.type === 'income' ? '+' : t.type === 'transfer' ? '⇄' : '−';
    const returnBadge = t.forWhom === 'someone'
      ? `<span class="badge ${t.returnStatus === 'paid' ? 'paid' : 'pending'}">${t.returnStatus === 'paid' ? 'Returned' : 'Return'}</span>`
      : '';
    return `
      <div class="transaction-row" data-edit="${escapeHtml(t.id)}" role="button" tabindex="0" aria-label="Edit ${escapeHtml(t.purpose || t.type)}">
        <div class="transaction-symbol ${cls}">${transactionIcon(t)}</div>
        <div class="transaction-main">
          <div class="transaction-title"><span>${escapeHtml(t.purpose || (t.type === 'transfer' ? 'Card repayment' : t.type))}</span>${returnBadge}</div>
          <div class="transaction-meta">${escapeHtml(transactionMeta(t, includeDate))}</div>
        </div>
        <div class="transaction-amount ${amtCls}">${prefix} ${money(t.amountPaise)}</div>
      </div>`;
  }

  function renderTransactionRows(items) {
    if (!items.length) {
      return `<div class="empty-state"><div class="empty-icon">${SVG.receipt}</div><strong>No transactions yet</strong><p>Tap + below to record your first entry.</p></div>`;
    }
    return `<div class="transaction-list">${items.map((t) => renderTransactionRow(t, true)).join('')}</div>`;
  }

  function renderGroupedTransactions(items) {
    if (!items.length) {
      return `<div class="empty-state"><div class="empty-icon">${SVG.receipt}</div><strong>No matching transactions</strong><p>Try adjusting your search or period filter.</p></div>`;
    }
    const groups = new Map();
    items.forEach((t) => {
      const key = t.date || 'Unknown';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(t);
    });
    return [...groups.entries()].map(([date, list]) => {
      const daySpend = list.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amountPaise || 0), 0);
      return `
        <div class="tx-date-group">
          <div class="tx-date-header">
            <span>${escapeHtml(relativeDateHeading(date))}</span>
            ${daySpend > 0 ? `<span>− ${money(daySpend)}</span>` : ''}
          </div>
          <div class="transaction-list">${list.map((t) => renderTransactionRow(t, false)).join('')}</div>
        </div>`;
    }).join('');
  }

  function renderMonthNav(idPrefix) {
    if (periodMode === 'range') {
      return `
        <div class="month-nav">
          <button type="button" class="range-pill-btn" data-action="open-range">${SVG.calendar} ${escapeHtml(formatDate(customStart).slice(0, 6))} – ${escapeHtml(formatDate(customEnd).slice(0, 6))}</button>
          <button type="button" class="month-nav-btn" data-action="clear-range" aria-label="Back to month">×</button>
        </div>`;
    }
    return `
      <div class="month-nav">
        <button type="button" class="month-nav-btn" data-month-shift="-1" aria-label="Previous month">${SVG.chevLeft}</button>
        <input class="month-picker" type="month" id="${idPrefix}-month" value="${selectedMonth}" aria-label="Select month">
        <button type="button" class="month-nav-btn" data-month-shift="1" aria-label="Next month">${SVG.chevRight}</button>
        <button type="button" class="month-nav-btn" data-action="open-range" aria-label="Custom date range" title="Custom range">${SVG.calendar}</button>
      </div>`;
  }

  function renderHome() {
    const totals = totalsForPeriod();
    const net = totals.income - totals.expenses;
    const today = localDateString();
    const todayExpenses = state.transactions
      .filter((t) => t.type === 'expense' && t.date === today)
      .reduce((sum, t) => sum + Number(t.amountPaise || 0), 0);
    const ret = returnTotals();
    const recent = recentTransactions(5);

    const ratio = totals.income > 0 ? Math.min(100, Math.round((totals.expenses / totals.income) * 100)) : 0;
    const overIncome = totals.income > 0 && totals.expenses > totals.income;
    const ratioLabel = totals.income > 0 ? `${ratio}% of income spent` : activePeriodLabel();

    return `
      <div class="page-heading">
        <div><div class="eyebrow">Overview</div><h1>Kanakku</h1></div>
        ${renderMonthNav('dashboard')}
      </div>

      <section class="hero-card">
        <div class="hero-top">
          <span class="hero-label">Spent · ${escapeHtml(activePeriodLabel())}</span>
          <span class="hero-pill">${escapeHtml(ratioLabel)}</span>
        </div>
        <div class="hero-amount">${money(totals.expenses)}</div>
        ${totals.income > 0 ? `<div class="hero-meter"><div class="hero-meter-fill ${overIncome ? 'over' : ''}" style="width:${ratio}%"></div></div>` : ''}
        <div class="hero-foot">
          <div class="hero-stat"><span>Income</span><strong>${money(totals.income, true)}</strong></div>
          <div class="hero-stat"><span>Net flow</span><strong>${net < 0 ? '−' : ''}${money(Math.abs(net), true)}</strong></div>
          <div class="hero-stat"><span>Entries</span><strong>${state.transactions.filter((t) => inSelectedPeriod(t.date)).length}</strong></div>
        </div>
      </section>

      <div class="stats-grid">
        <div class="card stat-card">
          <div class="stat-top"><span>Today</span><span class="stat-icon">${SVG.clock}</span></div>
          <div class="stat-value">${money(todayExpenses)}</div>
          <div class="stat-sub">Spent today</div>
        </div>
        <div class="card stat-card" data-page="returns" role="button" tabindex="0">
          <div class="stat-top"><span>Return Money</span><span class="stat-icon amber">${SVG.returnIco}</span></div>
          <div class="stat-value">${money(ret.pending)}</div>
          <div class="stat-sub">Returned: ${money(ret.returned, true)}</div>
        </div>
      </div>

      <div class="section-head"><h2>Quick record</h2></div>
      <div class="quick-actions">
        <button class="quick-action" data-page="add" data-add-type="expense">
          <span class="quick-action-icon">${SVG.plus}</span>
          <span>Expense</span>
        </button>
        <button class="quick-action" data-page="add" data-add-type="income">
          <span class="quick-action-icon income">${SVG.income}</span>
          <span>Income</span>
        </button>
      </div>

      <div class="section-head">
        <h2>Recent activity</h2>
        <button class="text-button" data-page="transactions">See all →</button>
      </div>
      <section class="card card-pad">${renderTransactionRows(recent)}</section>
    `;
  }

  /* Compact Glassmorphic Popup Wizard */
  function captureAddForm() {
    const form = document.getElementById('transaction-form');
    if (!form) return null;
    return Object.fromEntries(new FormData(form).entries());
  }
  function resolveAccountOptions(type, method, fundingType) {
    if (type === 'income') return method === 'Cash' ? [] : activeAccounts('bank');
    if (method === 'UPI') return fundingType === 'credit' ? activeAccounts('credit') : activeAccounts('bank');
    if (method === 'Credit Card') return activeAccounts('credit');
    if (method === 'Debit Card') return activeAccounts('bank');
    return [];
  }
  function defaultWizardDraft(type = 'expense') {
    return {
      type,
      amount: '',
      purpose: '',
      categoryId: '',
      categoryManual: false,
      forWhom: 'me',
      personName: '',
      paymentMethod: type === 'income' ? 'Bank Transfer' : type === 'transfer' ? 'Transfer' : 'UPI',
      fundingType: '',
      accountId: '',
      fromAccountId: '',
      toAccountId: '',
      date: localDateString(),
      notes: ''
    };
  }
  function wizardSteps(draft) {
    const steps = [];
    if (!skipTypeStep && !editingId) {
      steps.push({ id: 'type', title: 'What are we recording?', hint: 'Choose the type of entry.' });
    }
    steps.push({ id: 'amount', title: 'How much?', hint: 'Enter the amount in Indian rupees.' });

    if (draft.type === 'transfer') {
      steps.push(
        { id: 'fromAccount', title: 'Paid from which bank?', hint: 'Select the bank account used to pay.' },
        { id: 'toAccount', title: 'Which credit card?', hint: 'Select the credit card bill you are paying.' }
      );
    } else {
      steps.push({ id: 'purpose', title: 'Purpose & Category', hint: 'Type the purpose — category auto-matches below.' });
      if (draft.type === 'expense') {
        steps.push({ id: 'forWhom', title: 'Who is this for?', hint: 'Track if someone needs to return this money.' });
        if (draft.forWhom === 'someone') {
          steps.push({ id: 'personName', title: 'Who is it for?', hint: 'Enter their name for the Return Money tab.' });
        }
      }
      steps.push({ id: 'method', title: draft.type === 'income' ? 'How did you receive it?' : 'How did you pay?', hint: 'Pick one payment method.' });
      if (draft.type === 'expense' && draft.paymentMethod === 'UPI') {
        steps.push({ id: 'funding', title: 'UPI funded through?', hint: 'Bank account or credit card?' });
      }
      if (draft.type === 'expense' && draft.paymentMethod !== 'Cash') {
        steps.push({ id: 'account', title: 'Select the account', hint: 'Pick the bank account or card used.' });
      }
      if (draft.type === 'income' && draft.paymentMethod !== 'Cash') {
        steps.push({ id: 'account', title: 'Credited to which bank?', hint: 'Pick the receiving bank account.' });
      }
    }
    steps.push(
      { id: 'date', title: 'When did it happen?', hint: 'Defaults to today.' },
      { id: 'notes', title: 'Any notes?', hint: 'Optional details for later.' },
      { id: 'review', title: 'Review & save', hint: 'Confirm before saving.' }
    );
    return steps;
  }
  function wizardHiddenInputs(draft, activeFields) {
    const fields = ['type', 'amount', 'purpose', 'categoryId', 'forWhom', 'personName', 'paymentMethod', 'fundingType', 'accountId', 'fromAccountId', 'toAccountId', 'date', 'notes'];
    return fields.filter((f) => !activeFields.includes(f)).map((f) =>
      `<input type="hidden" name="${f}" value="${escapeHtml(draft[f] ?? '')}">`
    ).join('');
  }
  function wizardOption(value, title, subtitle, icon, selected = false, attr = 'data-wizard-select') {
    return `<button type="button" class="wizard-option ${selected ? 'selected' : ''}" ${attr}="${escapeHtml(value)}" aria-pressed="${selected ? 'true' : 'false'}">
      <span class="wizard-option-icon">${icon}</span>
      <span class="wizard-option-copy"><strong>${escapeHtml(title)}</strong>${subtitle ? `<small>${escapeHtml(subtitle)}</small>` : ''}</span>
      <span class="wizard-option-check">${selected ? '✓' : '›'}</span>
    </button>`;
  }
  function recentPurposes(type) {
    const seen = new Set();
    const list = [];
    for (const t of recentTransactions(40)) {
      if (t.type === type && t.purpose) {
        const clean = t.purpose.trim();
        const key = clean.toLowerCase();
        if (clean && !seen.has(key)) {
          seen.add(key);
          list.push(clean);
          if (list.length >= 5) break;
        }
      }
    }
    return list;
  }
  function recentPeople() {
    const seen = new Set();
    const list = [];
    for (const t of recentTransactions(60)) {
      if (t.forWhom === 'someone' && t.personName) {
        const clean = t.personName.trim();
        const key = clean.toLowerCase();
        if (clean && !seen.has(key)) {
          seen.add(key);
          list.push(clean);
          if (list.length >= 5) break;
        }
      }
    }
    return list;
  }
  function wizardReview(draft) {
    const typeLabel = draft.type === 'expense' ? 'Expense' : draft.type === 'income' ? 'Income' : 'Card repayment';
    const category = getCategory(draft.categoryId)?.name || (draft.type === 'transfer' ? 'Card payment' : 'Not selected');
    const account = getAccount(draft.accountId);
    const from = getAccount(draft.fromAccountId);
    const to = getAccount(draft.toAccountId);
    let payment = draft.paymentMethod || '—';
    if (draft.type === 'expense' && draft.paymentMethod === 'UPI') payment += ` · ${draft.fundingType === 'credit' ? 'Credit card' : 'Bank'}`;
    if (draft.type === 'transfer') payment = `${from?.name || 'Bank'} → ${to?.name || 'Card'}`;
    else if (draft.paymentMethod !== 'Cash') payment += ` · ${account?.name || 'Not selected'}`;
    return `
      <div class="wizard-review-amount"><small>${typeLabel.toUpperCase()}</small><strong>${money(Math.round(Number(draft.amount || 0) * 100))}</strong></div>
      <div class="wizard-review-list">
        ${draft.type !== 'transfer' ? `<div><span>Purpose</span><strong>${escapeHtml(draft.purpose || '—')}</strong></div><div><span>Category</span><strong>${escapeHtml(category)}</strong></div>` : ''}
        ${draft.type === 'expense' && draft.forWhom === 'someone' ? `<div><span>Return from</span><strong>${escapeHtml(draft.personName || 'Someone')}</strong></div>` : ''}
        <div><span>${draft.type === 'transfer' ? 'Transfer' : 'Payment'}</span><strong>${escapeHtml(payment)}</strong></div>
        <div><span>Date</span><strong>${escapeHtml(formatDate(draft.date))}</strong></div>
        ${draft.notes ? `<div><span>Note</span><strong>${escapeHtml(draft.notes)}</strong></div>` : ''}
      </div>`;
  }

  function renderWizardStep(step, draft) {
    if (step.id === 'type') {
      return `<div class="wizard-options">
        ${wizardOption('expense', 'Expense', 'Money you spent', SVG.plus, draft.type === 'expense')}
        ${wizardOption('income', 'Income', 'Salary or money received', SVG.income, draft.type === 'income')}
        ${wizardOption('transfer', 'Card repayment', 'Pay a credit card bill', SVG.transfer, draft.type === 'transfer')}
      </div>`;
    }
    if (step.id === 'amount') {
      return `
        <div class="wizard-amount-wrap"><span>₹</span><input class="wizard-amount-input" id="wizard-amount" name="amount" type="number" inputmode="decimal" min="0.01" step="0.01" placeholder="0.00" value="${escapeHtml(draft.amount)}" autocomplete="off" required></div>
        <div class="chip-row">
          ${[100, 200, 500, 1000, 2000].map((v) => `<button type="button" class="quick-chip" data-add-amount="${v}">+₹${v}</button>`).join('')}
        </div>`;
    }
    if (step.id === 'purpose') {
      const suggestions = recentPurposes(draft.type);
      const catType = draft.type === 'income' ? 'income' : 'expense';
      const cats = state.categories.filter((c) => c.active && c.type === catType);
      const chosenCat = draft.categoryId || suggestCategoryId(draft.purpose, draft.type);
      return `
        <div class="wizard-field-wrap">
          <input class="wizard-text-input" id="wizard-purpose" name="purpose" maxlength="80" placeholder="e.g. Swiggy, Petrol, Groceries" value="${escapeHtml(draft.purpose)}" autocomplete="off" required>
        </div>
        ${suggestions.length ? `<div class="chip-row">${suggestions.map((s) => `<button type="button" class="quick-chip" data-fill-purpose="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join('')}</div>` : ''}
        <label class="wizard-input-label" for="wizard-category-inline">Category <span class="auto-cat-badge" id="auto-cat-badge">${draft.categoryManual ? 'Selected' : 'Auto-matched'}</span></label>
        <select class="select" id="wizard-category-inline" name="categoryId">
          ${cats.map((c) => `<option value="${escapeHtml(c.id)}" ${c.id === chosenCat ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
        </select>`;
    }
    if (step.id === 'forWhom') {
      return `<div class="wizard-options">
        ${wizardOption('me', 'For me', 'Normal personal expense', SVG.user, draft.forWhom !== 'someone', 'data-wizard-forwhom')}
        ${wizardOption('someone', 'For someone else', 'Add to Return Money tab', SVG.users, draft.forWhom === 'someone', 'data-wizard-forwhom')}
      </div>`;
    }
    if (step.id === 'personName') {
      const people = recentPeople();
      return `
        <div class="wizard-field-wrap">
          <input class="wizard-text-input" id="wizard-person" name="personName" maxlength="60" placeholder="e.g. Karthik, Mom, Office" value="${escapeHtml(draft.personName)}" autocomplete="off" required>
        </div>
        ${people.length ? `<div class="chip-row">${people.map((p) => `<button type="button" class="quick-chip" data-fill-person="${escapeHtml(p)}">${escapeHtml(p)}</button>`).join('')}</div>` : ''}
        <p class="wizard-helper">This expense will appear in Return Money until marked as paid.</p>`;
    }
    if (step.id === 'method') {
      const methods = draft.type === 'income'
        ? [{ id: 'Bank Transfer', label: 'Bank Transfer', desc: 'Credited to bank', icon: SVG.bank }, { id: 'UPI', label: 'UPI', desc: 'Received via UPI', icon: SVG.upi }, { id: 'Cash', label: 'Cash', desc: 'Physical cash', icon: SVG.cash }]
        : METHODS;
      return `<div class="wizard-options">${methods.map((m) => wizardOption(m.id, m.label, m.desc, m.icon, draft.paymentMethod === m.id, 'data-wizard-method')).join('')}</div>`;
    }
    if (step.id === 'funding') {
      return `<div class="wizard-options">
        ${wizardOption('bank', 'Bank account', 'Debited from savings account', SVG.bank, draft.fundingType === 'bank', 'data-wizard-funding')}
        ${wizardOption('credit', 'Credit card', 'UPI on credit card', SVG.card, draft.fundingType === 'credit', 'data-wizard-funding')}
      </div>`;
    }
    if (step.id === 'account') {
      const accounts = draft.type === 'income' ? activeAccounts('bank') : resolveAccountOptions('expense', draft.paymentMethod, draft.fundingType);
      return `<div class="wizard-options">${accounts.length ? accounts.map((a) => wizardOption(a.id, a.name, a.issuer || (a.type === 'credit' ? 'Credit card' : 'Bank'), a.type === 'credit' ? SVG.card : SVG.bank, draft.accountId === a.id, 'data-wizard-account')).join('') : '<div class="empty-state"><strong>No active accounts</strong><p>Add an account in Settings.</p></div>'}</div>`;
    }
    if (step.id === 'fromAccount' || step.id === 'toAccount') {
      const isFrom = step.id === 'fromAccount';
      const accounts = activeAccounts(isFrom ? 'bank' : 'credit');
      const chosen = isFrom ? draft.fromAccountId : draft.toAccountId;
      return `<div class="wizard-options">${accounts.length ? accounts.map((a) => wizardOption(a.id, a.name, a.issuer || (isFrom ? 'Bank' : 'Credit card'), isFrom ? SVG.bank : SVG.card, chosen === a.id, isFrom ? 'data-wizard-from' : 'data-wizard-to')).join('') : '<div class="empty-state"><strong>No active accounts</strong><p>Add the account in Settings.</p></div>'}</div>`;
    }
    if (step.id === 'date') {
      return `<div class="wizard-field-wrap"><input class="wizard-text-input" id="wizard-date" name="date" type="date" value="${escapeHtml(draft.date || localDateString())}" required></div>`;
    }
    if (step.id === 'notes') {
      return `<div class="wizard-field-wrap"><textarea class="wizard-notes-input" id="wizard-notes" name="notes" maxlength="300" placeholder="Add a note (optional)…">${escapeHtml(draft.notes || '')}</textarea></div>`;
    }
    if (step.id === 'review') return wizardReview(draft);
    return '';
  }

  function renderAdd() {
    if (!window.__addDraft) window.__addDraft = defaultWizardDraft();
    const draft = { ...defaultWizardDraft(), ...window.__addDraft };
    const steps = wizardSteps(draft);
    wizardStepIndex = Math.max(0, Math.min(wizardStepIndex, steps.length - 1));
    const step = steps[wizardStepIndex];
    const editing = editingId ? state.transactions.find((t) => t.id === editingId) : null;
    const isLast = step.id === 'review';
    const activeFields = step.id === 'purpose' ? ['purpose', 'categoryId'] : ['amount', 'personName', 'date', 'notes'].includes(step.id) ? [step.id] : [];
    const progress = steps.map((_, i) => `<span class="${i <= wizardStepIndex ? 'done' : ''}"></span>`).join('');
    const title = editing ? 'Edit entry' : draft.type === 'income' ? 'Add Income' : draft.type === 'transfer' ? 'Card Bill' : 'Add Expense';

    return `
      <div class="wizard-backdrop">
        <section class="wizard-popup" id="wizard-popup" role="dialog" aria-modal="true" aria-labelledby="wizard-title">
          <header class="wizard-header">
            <button type="button" class="wizard-close" data-action="wizard-close" aria-label="Close">×</button>
            <div class="wizard-header-title"><small>${editing ? 'EDITING' : 'KANAKKU'}</small><strong>${title}</strong></div>
            <span class="wizard-counter">${wizardStepIndex + 1}/${steps.length}</span>
          </header>
          <div class="wizard-progress" aria-label="Step ${wizardStepIndex + 1} of ${steps.length}">${progress}</div>
          <form id="transaction-form" class="wizard-form" novalidate>
            ${wizardHiddenInputs(draft, activeFields)}
            <div class="wizard-body">
              <h1 id="wizard-title">${escapeHtml(step.title)}</h1>
              <p class="wizard-description">${escapeHtml(step.hint)}</p>
              <div class="wizard-step-content">${renderWizardStep(step, draft)}</div>
            </div>
            <footer class="wizard-footer">
              <span class="wizard-swipe-hint">${wizardStepIndex > 0 ? 'Swipe right to go back →' : 'Tap arrow to continue'}</span>
              ${isLast
                ? `<button type="submit" class="wizard-arrow-btn" aria-label="Save">${SVG.check}</button>`
                : `<button type="button" class="wizard-arrow-btn" data-action="wizard-next" aria-label="Next">${SVG.arrowRight}</button>`}
            </footer>
          </form>
          ${editing ? `<div class="wizard-edit-actions"><button type="button" class="danger-button full-width" data-delete="${escapeHtml(editing.id)}">Delete transaction</button></div>` : ''}
        </section>
      </div>`;
  }

  /* History */
  function filteredTransactions() {
    const search = historySearch.trim().toLowerCase();
    return [...state.transactions]
      .filter((t) => historyType === 'all' || t.type === historyType)
      .filter((t) => historyMonth === 'all' || (historyMonth === 'range' ? (t.date >= customStart && t.date <= customEnd) : t.date?.startsWith(historyMonth)))
      .filter((t) => {
        if (!search) return true;
        const text = [
          t.purpose, t.notes, t.personName, t.paymentMethod,
          getCategory(t.categoryId)?.name,
          getAccount(t.accountId)?.name,
          getAccount(t.fromAccountId)?.name,
          getAccount(t.toAccountId)?.name
        ].join(' ').toLowerCase();
        return text.includes(search) || money(t.amountPaise).toLowerCase().includes(search) || amountValue(t.amountPaise).includes(search);
      })
      .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.createdAt).localeCompare(String(a.createdAt)));
  }

  function renderTransactions() {
    const items = filteredTransactions();
    const expSum = items.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amountPaise || 0), 0);
    const incSum = items.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amountPaise || 0), 0);
    const months = [...new Set(state.transactions.map((t) => t.date?.slice(0, 7)).filter(Boolean))].sort().reverse();
    return `
      <div class="page-heading">
        <div><div class="eyebrow">Ledger</div><h1>History</h1></div>
        <button class="primary-button" style="min-height:40px;padding:9px 14px" data-page="add">${SVG.plus} Add</button>
      </div>
      <div class="search-wrap">
        <span class="search-ico">${SVG.search}</span>
        <input id="history-search" class="input" type="search" placeholder="Search purpose, person, account" value="${escapeHtml(historySearch)}">
        ${historySearch ? '<button type="button" class="search-clear" data-action="clear-search" aria-label="Clear search">×</button>' : ''}
      </div>
      <div class="filter-pills">
        ${[['all', 'All'], ['expense', 'Expenses'], ['income', 'Income'], ['transfer', 'Card Bills']].map(([id, label]) =>
          `<button class="filter-pill ${historyType === id ? 'active' : ''}" data-history-type="${id}">${label}</button>`
        ).join('')}
      </div>
      <div class="filter-bar">
        <div class="field" style="margin:0">
          <label for="history-month">Period</label>
          <select class="select" id="history-month">
            <option value="all" ${historyMonth === 'all' ? 'selected' : ''}>All time</option>
            <option value="range" ${historyMonth === 'range' ? 'selected' : ''}>Custom range${historyMonth === 'range' ? ` (${formatDate(customStart).slice(0, 6)}–${formatDate(customEnd).slice(0, 6)})` : ''}</option>
            ${months.map((m) => `<option value="${m}" ${historyMonth === m ? 'selected' : ''}>${escapeHtml(monthLabel(m))}</option>`).join('')}
          </select>
        </div>
        <div class="field" style="margin:0">
          <label>Matching</label>
          <div class="input" style="display:flex;align-items:center;color:var(--muted)">${items.length} record${items.length === 1 ? '' : 's'}</div>
        </div>
      </div>
      <div class="summary-strip">
        <div><span>Expenses: </span><strong>${money(expSum)}</strong></div>
        <div><span>Income: </span><strong class="amount-income">${money(incSum)}</strong></div>
      </div>
      <section class="card card-pad history-results">${renderGroupedTransactions(items)}</section>
    `;
  }

  /* Return Money & Archive */
  function renderReturns() {
    const ret = returnTotals();
    const allReturns = state.transactions
      .filter((t) => t.forWhom === 'someone')
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const pendingList = allReturns.filter((t) => t.returnStatus !== 'paid');
    const archiveList = allReturns.filter((t) => t.returnStatus === 'paid');
    const shown = returnsTab === 'archive' ? archiveList : pendingList;

    return `
      <div class="page-heading">
        <div><div class="eyebrow">Receivables</div><h1>Return Money</h1></div>
        <button class="primary-button" style="min-height:40px;padding:9px 14px" data-page="add" data-add-type="expense">${SVG.plus} Expense</button>
      </div>

      <div class="report-summary" style="margin-bottom:14px">
        <div class="card report-metric"><span>Pending Return</span><strong class="amount-amber">${money(ret.pending)}</strong></div>
        <div class="card report-metric"><span>Returned (Archive)</span><strong class="amount-income">${money(ret.returned)}</strong></div>
      </div>

      <div class="filter-pills">
        <button class="filter-pill ${returnsTab === 'pending' ? 'active' : ''}" data-returns-tab="pending">Pending (${pendingList.length})</button>
        <button class="filter-pill ${returnsTab === 'archive' ? 'active' : ''}" data-returns-tab="archive">Archive (${archiveList.length})</button>
      </div>

      ${shown.length ? shown.map((t) => {
        const account = getAccount(t.accountId);
        return `
          <div class="card return-card">
            <div class="return-top">
              <div>
                <div class="return-person">${escapeHtml(t.personName || 'Someone')}</div>
                <div class="return-purpose">${escapeHtml(t.purpose || 'Expense')} · ${escapeHtml(formatDate(t.date))}</div>
                <div class="return-purpose">${escapeHtml(t.paymentMethod || '')}${account ? ` · ${escapeHtml(account.name)}` : ''}</div>
              </div>
              <div style="text-align:right">
                <div class="transaction-amount ${t.returnStatus === 'paid' ? 'amount-income' : 'amount-amber'}">${money(t.amountPaise)}</div>
                <span class="badge ${t.returnStatus === 'paid' ? 'paid' : 'pending'}" style="margin-top:4px">${t.returnStatus === 'paid' ? 'Paid' : 'Pending'}</span>
              </div>
            </div>
            <div class="return-foot">
              <button type="button" class="mini-button" data-edit="${escapeHtml(t.id)}">Edit</button>
              ${t.returnStatus === 'paid'
                ? `<button type="button" class="mini-button" data-toggle-return="${escapeHtml(t.id)}">Move to Pending</button>`
                : `<button type="button" class="primary-button" style="min-height:36px;padding:7px 14px" data-toggle-return="${escapeHtml(t.id)}">Mark as Paid ✓</button>`}
            </div>
          </div>`;
      }).join('') : `
        <div class="card card-pad empty-state">
          <div class="empty-icon">${SVG.returnIco}</div>
          <strong>${returnsTab === 'archive' ? 'No archived returns yet' : 'No pending returns'}</strong>
          <p>${returnsTab === 'archive' ? 'Items you mark as paid will move here.' : 'When adding an expense, choose "For someone else" to track it here.'}</p>
        </div>`}
    `;
  }

  /* Reports & Card Bills */
  function groupTotals(items, selector) {
    const totals = new Map();
    items.forEach((t) => {
      const name = selector(t) || 'Uncategorized';
      totals.set(name, (totals.get(name) || 0) + Number(t.amountPaise || 0));
    });
    return [...totals.entries()].sort((a, b) => b[1] - a[1]);
  }
  function renderDonut(rows, total) {
    if (!rows.length || total <= 0) {
      return '<div class="empty-state"><strong>No expenses for this month</strong><p>Category breakdown will appear here once you add expenses.</p></div>';
    }
    const r = 64;
    const c = 2 * Math.PI * r;
    let offset = 0;
    const slices = rows.slice(0, 8);
    const otherTotal = rows.slice(8).reduce((s, [, v]) => s + v, 0);
    if (otherTotal > 0) slices.push(['Other', otherTotal]);

    const circles = slices.map(([name, val], idx) => {
      const frac = val / total;
      const dash = Math.max(0, frac * c - 2);
      const el = `<circle class="donut-slice" data-report-category="${escapeHtml(name)}" cx="85" cy="85" r="${r}" fill="none" stroke="${CHART_COLORS[idx % CHART_COLORS.length]}" stroke-width="20" stroke-dasharray="${dash} ${c}" stroke-dashoffset="${-offset}" transform="rotate(-90 85 85)"/>`;
      offset += frac * c;
      return el;
    }).join('');

    const legend = slices.map(([name, val], idx) => {
      const pct = Math.round((val / total) * 100);
      return `
        <div class="legend-row" data-report-category="${escapeHtml(name)}" role="button" tabindex="0">
          <div class="legend-left">
            <span class="legend-dot" style="background:${CHART_COLORS[idx % CHART_COLORS.length]}"></span>
            <span class="legend-name">${escapeHtml(name)}</span>
          </div>
          <span class="legend-val">${money(val)}<span class="legend-pct">${pct}%</span></span>
        </div>`;
    }).join('');

    return `
      <div class="donut-wrap">
        <div class="donut-svg-box">
          <svg width="170" height="170" viewBox="0 0 170 170" aria-hidden="true">
            <circle cx="85" cy="85" r="${r}" fill="none" stroke="var(--surface-muted)" stroke-width="20"/>
            ${circles}
          </svg>
          <div class="donut-center"><small>Total</small><strong>${money(total, true)}</strong></div>
        </div>
        <div class="donut-legend">${legend}</div>
      </div>`;
  }
  function renderBars(rows, total, attrName = '') {
    if (!rows.length) return '<div class="empty-state"><strong>No data for this period</strong><p>Transactions will appear here as you add them.</p></div>';
    return `<div class="bar-list">${rows.map(([name, amount]) => {
      const attr = attrName ? `${attrName}="${escapeHtml(name)}" role="button" tabindex="0"` : '';
      return `
        <div class="bar-item" ${attr}>
          <div class="bar-label"><strong>${escapeHtml(name)}</strong><span>${money(amount)}</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.max(2, Math.round(amount / Math.max(total, 1) * 100))}%"></div></div>
        </div>`;
    }).join('')}</div>`;
  }
  function renderCards() {
    const cards = state.accounts.filter((a) => a.type === 'credit' && a.active);
    const cardBills = cards.map((card) => computeCardBill(card, selectedMonth));
    const sumCardSpend = cardBills.reduce((s, b) => s + b.totalCardSpend, 0);
    const sumPaid = cardBills.reduce((s, b) => s + b.totalPaid, 0);
    const sumExtra = cardBills.reduce((s, b) => s + b.extraCharge, 0);
    const sumDue = cardBills.reduce((s, b) => s + b.netDue, 0);
    const ccPayments = state.transactions
      .filter((t) => t.type === 'transfer')
      .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.createdAt).localeCompare(String(a.createdAt)))
      .slice(0, 10);

    return `
      <div class="page-heading">
        <div><div class="eyebrow">Credit Cards</div><h1>CC Billing</h1></div>
        ${renderMonthNav('cards')}
      </div>

      <div class="report-summary" style="margin-bottom:12px">
        <div class="card report-metric"><span>Total CC Spend</span><strong>${money(sumCardSpend)}</strong></div>
        <div class="card report-metric"><span>Bill Paid</span><strong class="amount-income">${money(sumPaid)}</strong></div>
        <div class="card report-metric"><span>Extra / Diff</span><strong class="${sumExtra > 0 ? 'amount-amber' : ''}">${money(sumExtra)}</strong></div>
        <div class="card report-metric"><span>Net Due</span><strong>${money(sumDue)}</strong></div>
      </div>

      <div class="info-card" style="margin-bottom:14px">
        CC bill payments are logged only in this section and excluded from regular expenses to prevent double-counting. If a paid bill exceeds fetched card expenses, the difference is added as <strong>Extra</strong>.
      </div>

      <div class="section-head">
        <h2>Cards · ${escapeHtml(activePeriodLabel())}</h2>
        <button type="button" class="primary-button" style="min-height:34px;padding:6px 12px" data-page="add" data-add-type="transfer">${SVG.plus} Pay CC Bill</button>
      </div>

      ${cardBills.length ? cardBills.map((b) => `
        <section class="card bill-card">
          <div class="bill-head">
            <div>
              <strong>${escapeHtml(b.card.name)}</strong>
              <div class="bill-period">Cycle: ${escapeHtml(formatDate(b.startStr))} – ${escapeHtml(formatDate(b.endStr))}</div>
              <div class="bill-period">Gen ${b.card.billGenDay || 1} · Due ${b.card.dueDay || 20} · ${b.count} expense${b.count === 1 ? '' : 's'}</div>
            </div>
            <div class="bill-amt">
              ${money(b.totalCardSpend)}
              <div class="bill-period">Fetched ${money(b.totalBilled)}</div>
              ${b.extraCharge > 0 ? `<span class="badge pending" style="margin-top:4px">Extra +${money(b.extraCharge)}</span>` : ''}
            </div>
          </div>
          <div class="bill-meta">
            <span class="muted">Paid: ${money(b.totalPaid)} · Due: <strong>${money(b.netDue)}</strong></span>
            <button type="button" class="primary-button" style="min-height:34px;padding:6px 12px" data-pay-card="${escapeHtml(b.card.id)}" data-pay-amount="${b.netDue > 0 ? amountValue(b.netDue) : ''}">${b.netDue > 0 ? 'Pay Bill' : 'Log Payment'}</button>
          </div>
        </section>`).join('') : '<div class="card card-pad empty-state"><strong>No active credit cards</strong><p>Add a credit card in Settings.</p></div>'}

      <div class="section-head"><h2>Recent CC Bill Payments</h2></div>
      <section class="card card-pad">${renderTransactionRows(ccPayments)}</section>
    `;
  }

  function renderReports() {
    const tx = state.transactions.filter((t) => inSelectedPeriod(t.date));
    const totals = totalsForPeriod();
    const expenses = tx.filter((t) => t.type === 'expense');
    const categories = groupTotals(expenses, (t) => getCategory(t.categoryId)?.name || t.categoryName);
    const methods = groupTotals(expenses, (t) => {
      if (t.paymentMethod === 'UPI') return t.fundingType === 'credit' ? 'UPI (Credit Card)' : 'UPI (Bank)';
      return t.paymentMethod || 'Other';
    });

    return `
      <div class="page-heading">
        <div><div class="eyebrow">Analytics</div><h1>Reports</h1></div>
        ${renderMonthNav('reports')}
      </div>
      <div class="report-summary">
        <div class="card report-metric"><span>Expenses</span><strong>${money(totals.expenses)}</strong></div>
        <div class="card report-metric"><span>Income</span><strong class="amount-income">${money(totals.income)}</strong></div>
        <div class="card report-metric"><span>Net cash flow</span><strong>${totals.income - totals.expenses < 0 ? '−' : ''}${money(Math.abs(totals.income - totals.expenses))}</strong></div>
        <div class="card report-metric"><span>Transactions</span><strong>${tx.length}</strong></div>
      </div>

      <div class="section-head"><h2>Spending by category</h2><span class="muted small">Tap item to inspect</span></div>
      <section class="card card-pad">${renderDonut(categories, totals.expenses)}</section>
      <div class="section-head"><h2>Payment methods</h2><span class="muted small">Tap item for breakdown</span></div>
      <section class="card card-pad">${renderBars(methods, totals.expenses, 'data-report-method')}</section>`;
  }

  /* Settings — Grouped into Openable Cards */
  function settingsCardHtml(id, title, subtitle, icon, bodyHtml) {
    const isOpen = openSettingsCards.has(id);
    return `
      <section class="card settings-card ${isOpen ? 'open' : ''}">
        <button type="button" class="settings-card-header" data-toggle-card="${id}" aria-expanded="${isOpen}">
          <span class="settings-card-left">
            <span class="settings-card-ico">${icon}</span>
            <span class="settings-card-title"><strong>${escapeHtml(title)}</strong><small>${escapeHtml(subtitle)}</small></span>
          </span>
          <span class="settings-chevron">${SVG.chevRight}</span>
        </button>
        <div class="settings-card-body">${bodyHtml}</div>
      </section>`;
  }

  function renderSettings() {
    const theme = state.settings.theme || 'system';
    const creditCards = state.accounts.filter((a) => a.type === 'credit');
    const banks = state.accounts.filter((a) => a.type === 'bank');

    const cardBody = `
      <div class="account-list">${creditCards.map((a) => `
        <div class="account-item">
          <div class="account-avatar">CC</div>
          <div class="account-info">
            <strong>${escapeHtml(a.name)}</strong>
            <small>Cycle day ${a.billingStartDay || 1} · Gen ${a.billGenDay || 1} · Due ${a.dueDay || 20}</small>
          </div>
          <div class="account-actions">
            <button class="mini-button" data-edit-account="${escapeHtml(a.id)}">Edit</button>
            <button class="mini-button" data-toggle-account="${escapeHtml(a.id)}">${a.active ? 'Hide' : 'Show'}</button>
            <button class="mini-button danger" data-remove-account="${escapeHtml(a.id)}">Remove</button>
          </div>
        </div>`).join('')}</div>
      <button class="secondary-button full-width" style="margin-top:12px" data-action="add-card">+ Add Credit Card</button>`;

    const bankBody = `
      <div class="account-list">${banks.map((a) => `
        <div class="account-item">
          <div class="account-avatar">BK</div>
          <div class="account-info"><strong>${escapeHtml(a.name)}</strong><small>${escapeHtml(a.issuer || 'Bank')}</small></div>
          <div class="account-actions">
            <button class="mini-button" data-edit-account="${escapeHtml(a.id)}">Edit</button>
            <button class="mini-button" data-toggle-account="${escapeHtml(a.id)}">${a.active ? 'Hide' : 'Show'}</button>
            <button class="mini-button danger" data-remove-account="${escapeHtml(a.id)}">Remove</button>
          </div>
        </div>`).join('')}</div>
      <button class="secondary-button full-width" style="margin-top:12px" data-action="add-bank">+ Add Bank Account</button>`;

    const catBody = `
      <div>${state.categories.map((c) => `
        <div class="setting-row">
          <div><strong>${escapeHtml(c.name)}</strong><small>${c.type === 'income' ? 'Income' : 'Expense'}${c.active ? '' : ' · Hidden'}</small></div>
          <div class="account-actions">
            <button class="mini-button" data-edit-category="${escapeHtml(c.id)}">Rename</button>
            <button class="mini-button" data-toggle-category="${escapeHtml(c.id)}">${c.active ? 'Hide' : 'Show'}</button>
            <button class="mini-button danger" data-remove-category="${escapeHtml(c.id)}">Remove</button>
          </div>
        </div>`).join('')}</div>
      <button class="secondary-button full-width" style="margin-top:12px" data-action="add-category">+ Add Category</button>`;

    const appearanceBody = `
      <div class="setting-row">
        <div><strong>Theme</strong><small>Match iPhone or pick light/dark</small></div>
        <div class="segmented">
          ${['system', 'light', 'dark'].map((t) => `<button type="button" class="${theme === t ? 'active' : ''}" data-set-theme="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}
        </div>
      </div>`;

    const lastJson = state.settings.lastJsonExportAt ? new Date(state.settings.lastJsonExportAt).toLocaleString('en-IN') : 'Never';
    const lastXlsx = state.settings.lastExcelExportAt ? new Date(state.settings.lastExcelExportAt).toLocaleString('en-IN') : 'Never';
    const exportBody = `
      <div class="setting-row"><div><strong>Excel workbook (.xlsx)</strong><small>Last: ${escapeHtml(lastXlsx)}</small></div><span class="badge">Report</span></div>
      <div class="setting-row"><div><strong>JSON backup (.json)</strong><small>Last: ${escapeHtml(lastJson)}</small></div><span class="badge">Full data</span></div>
      <div class="setting-row">
        <div><strong>Backup reminder</strong><small>Remind to save to iCloud Drive</small></div>
        <select class="select" id="backup-reminder" style="width:110px;min-height:38px;padding:6px 10px">
          <option value="0" ${state.settings.backupReminderDays === 0 ? 'selected' : ''}>Off</option>
          <option value="7" ${state.settings.backupReminderDays === 7 ? 'selected' : ''}>7 days</option>
          <option value="14" ${state.settings.backupReminderDays === 14 ? 'selected' : ''}>14 days</option>
          <option value="30" ${state.settings.backupReminderDays === 30 ? 'selected' : ''}>30 days</option>
        </select>
      </div>
      <div class="setting-row">
        <div><strong>Device storage</strong><small>${storagePersistence === 'granted' ? 'Persistent storage granted' : 'Tap Check to confirm'}</small></div>
        <button class="mini-button" data-action="request-persistence">Check</button>
      </div>
      <div class="setting-actions">
        <button class="primary-button" data-action="export-excel">Export Excel</button>
        <button class="secondary-button" data-action="backup-json">Backup JSON</button>
        <button class="secondary-button" data-action="restore-json">Restore JSON</button>
        <button class="secondary-button" data-action="install-help">iPhone Setup</button>
      </div>`;

    const aboutBody = `
      <div class="info-card">
        <strong>Kanakku v2.1</strong> · Private, offline-first personal expense tracker for iPhone.
        <div class="about-links">
          <div class="about-link">${SVG.user} <span>Author: <strong>Ananthu AS</strong></span></div>
          <a class="about-link" href="tel:7034332540">${SVG.phone} <span>7034332540</span></a>
          <a class="about-link" href="https://www.instagram.com/trilok__" target="_blank" rel="noopener">${SVG.instagram} <span>@trilok__ on Instagram</span></a>
        </div>
      </div>`;

    return `
      <div class="page-heading"><div><div class="eyebrow">Preferences</div><h1>Settings</h1></div></div>
      <div class="settings-stack">
        ${settingsCardHtml('cards', 'Credit Cards & Billing', `${creditCards.length} cards · Billing cycles`, SVG.card, cardBody)}
        ${settingsCardHtml('banks', 'Bank Accounts', `${banks.length} bank accounts`, SVG.bank, bankBody)}
        ${settingsCardHtml('categories', 'Categories', `${state.categories.length} categories · Add or remove`, SVG.tag, catBody)}
        ${settingsCardHtml('export', 'Export & Backup', 'Excel (.xlsx) & JSON recovery', SVG.download, exportBody)}
        ${settingsCardHtml('about', 'About Kanakku', 'Ananthu AS · Contact & Instagram', SVG.info, aboutBody)}
      </div>`;
  }

  /* Modals */
  function openModal(html, onReady) {
    modalRoot.innerHTML = `<div class="modal-backdrop" data-modal-backdrop><div class="modal-sheet" role="dialog" aria-modal="true">${html}</div></div>`;
    if (onReady) onReady(modalRoot.querySelector('.modal-sheet'));
  }
  function closeModal() {
    modalRoot.innerHTML = '';
    activeModal = null;
  }
  function showConfirmModal({ title, message, confirmLabel = 'Confirm', danger = false, onConfirm }) {
    activeModal = { onConfirm };
    openModal(`
      <div class="modal-head"><h2>${escapeHtml(title)}</h2><button type="button" class="modal-close" data-modal-close>×</button></div>
      <p class="muted small" style="font-size:13px">${escapeHtml(message)}</p>
      <div class="modal-actions">
        <button type="button" class="secondary-button" data-modal-close>Cancel</button>
        <button type="button" class="${danger ? 'danger-button' : 'primary-button'}" data-modal-confirm>${escapeHtml(confirmLabel)}</button>
      </div>
    `);
  }

  function showAccountModal(type, existing = null) {
    const isCredit = type === 'credit';
    activeModal = {
      onSubmit: async (form) => {
        const name = form.name.value.trim();
        const issuer = form.issuer.value.trim() || name;
        if (!name) { toast('Enter an account name.', 'error'); return; }
        const billingFields = isCredit ? {
          billingStartDay: Math.min(31, Math.max(1, Number(form.billingStartDay.value || 1))),
          billGenDay: Math.min(31, Math.max(1, Number(form.billGenDay.value || 1))),
          dueDay: Math.min(31, Math.max(1, Number(form.dueDay.value || 20)))
        } : {};
        if (existing) {
          existing.name = name;
          existing.issuer = issuer;
          Object.assign(existing, billingFields);
          toast('Account updated.');
        } else {
          state.accounts.push({ id: uid(isCredit ? 'card' : 'bank'), name, issuer, type, active: true, ...billingFields });
          toast(`${isCredit ? 'Credit card' : 'Bank account'} added.`);
        }
        await persist();
        closeModal();
        render();
      }
    };
    openModal(`
      <div class="modal-head"><h2>${existing ? 'Edit' : 'Add'} ${isCredit ? 'Credit Card' : 'Bank Account'}</h2><button type="button" class="modal-close" data-modal-close>×</button></div>
      <form id="modal-form">
        <div class="field"><label for="acc-name">Display name</label><input class="input" id="acc-name" name="name" value="${escapeHtml(existing?.name || '')}" placeholder="e.g. HDFC Millennia" required></div>
        <div class="field"><label for="acc-issuer">Bank / Issuer</label><input class="input" id="acc-issuer" name="issuer" value="${escapeHtml(existing?.issuer || '')}" placeholder="e.g. HDFC Bank"></div>
        ${isCredit ? `
          <div class="field-grid">
            <div class="field"><label for="acc-start">Cycle Start Day</label><input class="input" id="acc-start" name="billingStartDay" type="number" min="1" max="31" value="${existing?.billingStartDay || 1}"></div>
            <div class="field"><label for="acc-gen">Bill Gen Day</label><input class="input" id="acc-gen" name="billGenDay" type="number" min="1" max="31" value="${existing?.billGenDay || 1}"></div>
            <div class="field"><label for="acc-due">Due Day</label><input class="input" id="acc-due" name="dueDay" type="number" min="1" max="31" value="${existing?.dueDay || 20}"></div>
          </div>` : ''}
        <div class="modal-actions">
          <button type="button" class="secondary-button" data-modal-close>Cancel</button>
          <button type="submit" class="primary-button">${existing ? 'Save' : 'Add'}</button>
        </div>
      </form>
    `, (sheet) => sheet.querySelector('#acc-name')?.focus());
  }

  function showCategoryModal(existing = null) {
    activeModal = {
      onSubmit: async (form) => {
        const name = form.name.value.trim();
        const type = existing ? existing.type : form.type.value;
        if (!name) { toast('Enter a category name.', 'error'); return; }
        if (!existing && state.categories.some((c) => c.name.toLowerCase() === name.toLowerCase() && c.type === type)) {
          toast('That category already exists.', 'error'); return;
        }
        if (existing) {
          existing.name = name;
          toast('Category renamed.');
        } else {
          state.categories.push({ id: uid('cat'), name, type, active: true });
          toast('Category added.');
        }
        await persist();
        closeModal();
        render();
      }
    };
    openModal(`
      <div class="modal-head"><h2>${existing ? 'Rename category' : 'Add category'}</h2><button type="button" class="modal-close" data-modal-close>×</button></div>
      <form id="modal-form">
        <div class="field"><label for="cat-name">Category name</label><input class="input" id="cat-name" name="name" value="${escapeHtml(existing?.name || '')}" placeholder="e.g. Subscriptions" required></div>
        ${existing ? '' : `
          <div class="field"><label for="cat-type">Type</label>
            <select class="select" id="cat-type" name="type">
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>`}
        <div class="modal-actions">
          <button type="button" class="secondary-button" data-modal-close>Cancel</button>
          <button type="submit" class="primary-button">${existing ? 'Save' : 'Add category'}</button>
        </div>
      </form>
    `, (sheet) => sheet.querySelector('#cat-name')?.focus());
  }

  function showReportDrilldown(kind, label) {
    const expenses = state.transactions.filter((t) => t.type === 'expense' && inSelectedPeriod(t.date));
    let matching = [];
    let breakdownTitle = '';
    let breakdownRows = [];

    if (kind === 'method') {
      matching = expenses.filter((t) => {
        const mLabel = t.paymentMethod === 'UPI'
          ? (t.fundingType === 'credit' ? 'UPI (Credit Card)' : 'UPI (Bank)')
          : (t.paymentMethod || 'Other');
        return mLabel === label;
      });
      if (label !== 'Cash') {
        breakdownTitle = label.includes('Credit') ? 'Spend by Credit Card' : 'Spend by Bank Account';
        breakdownRows = groupTotals(matching, (t) => getAccount(t.accountId)?.name || 'Unspecified');
      }
    } else if (kind === 'category') {
      matching = expenses.filter((t) => {
        const cName = getCategory(t.categoryId)?.name || t.categoryName || 'Uncategorized';
        return label === 'Other' ? true : cName === label;
      });
      if (label === 'Other') {
        const top8 = new Set(groupTotals(expenses, (t) => getCategory(t.categoryId)?.name || t.categoryName).slice(0, 8).map(([n]) => n));
        matching = expenses.filter((t) => !top8.has(getCategory(t.categoryId)?.name || t.categoryName || 'Uncategorized'));
      }
      breakdownTitle = 'By Payment Account';
      breakdownRows = groupTotals(matching, (t) => {
        const acc = getAccount(t.accountId)?.name;
        return acc ? `${t.paymentMethod} · ${acc}` : (t.paymentMethod || 'Other');
      });
    }

    const total = matching.reduce((s, t) => s + Number(t.amountPaise || 0), 0);
    const sorted = [...matching].sort((a, b) => String(b.date).localeCompare(String(a.date)));

    openModal(`
      <div class="modal-head">
        <div>
          <div class="eyebrow">${escapeHtml(activePeriodLabel())}</div>
          <h2>${escapeHtml(label)}</h2>
        </div>
        <button type="button" class="modal-close" data-modal-close>×</button>
      </div>
      <div class="summary-strip" style="margin-bottom:14px">
        <span>${matching.length} transaction${matching.length === 1 ? '' : 's'}</span>
        <strong>${money(total)}</strong>
      </div>
      ${breakdownRows.length ? `
        <h3 style="margin-bottom:10px">${escapeHtml(breakdownTitle)}</h3>
        <div style="margin-bottom:16px">${renderBars(breakdownRows, total)}</div>` : ''}
      <h3 style="margin-bottom:8px">Transactions</h3>
      <div>${renderTransactionRows(sorted)}</div>
    `);
  }

  function showRangeModal(fromHistory = false) {
    activeModal = {
      onSubmit: (form) => {
        const s = form.start.value;
        const e = form.end.value;
        if (!s || !e || s > e) { toast('Choose a valid start and end date.', 'error'); return; }
        customStart = s;
        customEnd = e;
        if (fromHistory) historyMonth = 'range';
        else periodMode = 'range';
        closeModal();
        render();
      }
    };
    openModal(`
      <div class="modal-head"><h2>Custom Date Range</h2><button type="button" class="modal-close" data-modal-close>×</button></div>
      <form id="modal-form">
        <div class="field"><label for="range-start">From</label><input class="input" id="range-start" name="start" type="date" value="${escapeHtml(customStart)}" required></div>
        <div class="field"><label for="range-end">To</label><input class="input" id="range-end" name="end" type="date" value="${escapeHtml(customEnd)}" required></div>
        <div class="modal-actions">
          <button type="button" class="secondary-button" data-modal-close>Cancel</button>
          <button type="submit" class="primary-button">Apply Range</button>
        </div>
      </form>
    `);
  }

  function showLogoPopup() {
    let taps = 0;
    let lastTap = 0;
    openModal(`
      <div class="modal-head"><h2>Kanakku</h2><button type="button" class="modal-close" data-modal-close>×</button></div>
      <div class="logo-popup-box">
        <img src="assets/icon-512.png" alt="Kanakku Logo" class="logo-popup-img" id="logo-popup-img">
        <strong style="font-size:17px">Kanakku</strong>
        <p class="muted small">Triple-tap the icon</p>
      </div>
    `, (sheet) => {
      const img = sheet.querySelector('#logo-popup-img');
      if (!img) return;
      img.addEventListener('click', () => {
        const now = Date.now();
        taps = (now - lastTap < 650) ? taps + 1 : 1;
        lastTap = now;
        if (taps >= 3) {
          taps = 0;
          closeModal();
          launchAntigravityEasterEgg();
        }
      });
    });
  }

  function launchAntigravityEasterEgg() {
    if (document.getElementById('ag-overlay')) return;
    const overlay = document.createElement('div');
    overlay.id = 'ag-overlay';
    overlay.className = 'ag-overlay';
    overlay.innerHTML = `
      <canvas id="ag-canvas" class="ag-canvas"></canvas>
      <div class="ag-center">
        <small>Crafted by</small>
        <h2>Ananthu AS</h2>
        <p>Triple-tap anywhere to return</p>
      </div>
    `;
    document.body.appendChild(overlay);

    const canvas = overlay.querySelector('#ag-canvas');
    const ctx = canvas.getContext('2d');
    let rafId = 0;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const pointer = { x: -9999, y: -9999 };

    const colors = ['#34d399', '#2dd4bf', '#38bdf8', '#a7f3d0', '#10b981'];
    const particles = Array.from({ length: 85 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.9,
      vy: -0.35 - Math.random() * 0.9,
      r: 1.8 + Math.random() * 3.4,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 0.45 + Math.random() * 0.55
    }));

    function onResize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    function setPointer(e) {
      const pt = e.touches ? e.touches[0] : e;
      if (pt) { pointer.x = pt.clientX; pointer.y = pt.clientY; }
    }
    window.addEventListener('resize', onResize);
    overlay.addEventListener('mousemove', setPointer);
    overlay.addEventListener('touchmove', setPointer, { passive: true });

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 110 && dist > 0) {
          const force = (110 - dist) / 110;
          p.vx += (dx / dist) * force * 0.6;
          p.vy += (dy / dist) * force * 0.6;
        }
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 - 0.015;
        if (p.vy < -2.2) p.vy = -2.2;
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; }
        if (p.x < -12) p.x = w + 12;
        if (p.x > w + 12) p.x = -12;

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 95) {
            ctx.globalAlpha = (1 - d / 95) * 0.22;
            ctx.strokeStyle = '#2dd4bf';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    }
    tick();

    let exitTaps = 0;
    let lastExitTap = 0;
    overlay.addEventListener('click', () => {
      const now = Date.now();
      exitTaps = (now - lastExitTap < 650) ? exitTaps + 1 : 1;
      lastExitTap = now;
      if (exitTaps >= 3) {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', onResize);
        overlay.remove();
      }
    });
  }

  function showInstallModal() {
    openModal(`
      <div class="modal-head"><h2>Install Kanakku on iPhone</h2><button type="button" class="modal-close" data-modal-close>×</button></div>
      <div class="guide-steps">
        <div class="guide-step"><span class="guide-num">1</span><div>Open Kanakku's HTTPS link in <strong>Safari</strong> on your iPhone.</div></div>
        <div class="guide-step"><span class="guide-num">2</span><div>Tap the <strong>Share</strong> icon at the bottom of Safari.</div></div>
        <div class="guide-step"><span class="guide-num">3</span><div>Tap <strong>Add to Home Screen</strong>, keep <strong>Open as Web App</strong> on, and tap <strong>Add</strong>.</div></div>
        <div class="guide-step"><span class="guide-num">4</span><div>Launch <strong>Kanakku</strong> from your Home Screen for full-screen offline use.</div></div>
      </div>
      <div class="modal-actions"><button type="button" class="primary-button" data-modal-close>Got it</button></div>
    `);
  }

  function showRestoreModal(incoming) {
    activeModal = {
      onSubmit: async (form) => {
        const mode = form.mode.value;
        if (mode === 'REPLACE') {
          state = {
            schemaVersion: 1,
            transactions: incoming.transactions,
            accounts: incoming.accounts,
            categories: incoming.categories,
            settings: { ...ExpenseDB.createDefaultState().settings, ...(incoming.settings || {}) }
          };
        } else {
          const byId = (items) => new Map(items.map((item) => [item.id, item]));
          const txMap = byId(state.transactions);
          incoming.transactions.forEach((t) => { if (t && t.id && !txMap.has(t.id)) txMap.set(t.id, t); });
          const accMap = byId(state.accounts);
          incoming.accounts.forEach((a) => { if (a && a.id && !accMap.has(a.id)) accMap.set(a.id, a); });
          const catMap = byId(state.categories);
          incoming.categories.forEach((c) => { if (c && c.id && !catMap.has(c.id)) catMap.set(c.id, c); });
          state.transactions = [...txMap.values()];
          state.accounts = [...accMap.values()];
          state.categories = [...catMap.values()];
        }
        await ExpenseDB.clearAndReplaceState(state);
        applyTheme();
        editingId = null;
        window.__addDraft = null;
        currentPage = 'home';
        location.hash = 'home';
        closeModal();
        render();
        toast(`Backup restored (${mode.toLowerCase()} mode).`);
      }
    };
    openModal(`
      <div class="modal-head"><h2>Restore backup</h2><button type="button" class="modal-close" data-modal-close>×</button></div>
      <p class="muted small" style="margin-bottom:12px">Found ${incoming.transactions.length} transactions in this backup file.</p>
      <form id="modal-form">
        <div class="field">
          <label for="restore-mode">Restore mode</label>
          <select class="select" id="restore-mode" name="mode">
            <option value="MERGE">Merge — add missing entries, keep existing</option>
            <option value="REPLACE">Replace — overwrite all current data</option>
          </select>
        </div>
        <div class="modal-actions">
          <button type="button" class="secondary-button" data-modal-close>Cancel</button>
          <button type="submit" class="primary-button">Restore</button>
        </div>
      </form>
    `);
  }

  /* Core Render & Navigation */
  function render() {
    if (!state) return;
    const pages = { home: renderHome, transactions: renderTransactions, add: renderAdd, returns: renderReturns, cards: renderCards, reports: renderReports, settings: renderSettings };
    app.innerHTML = (pages[currentPage] || renderHome)();
    document.querySelectorAll('[data-nav]').forEach((el) => el.classList.toggle('active', el.dataset.nav === currentPage));
    updateReturnsBadge();
    if (currentPage === 'add') {
      const focusTarget = document.getElementById('wizard-amount') || document.getElementById('wizard-purpose') || document.getElementById('wizard-person');
      if (focusTarget) setTimeout(() => focusTarget.focus(), 40);
    }
  }
  function navigate(page, addType, prefill = {}) {
    if (!['home', 'transactions', 'add', 'returns', 'cards', 'reports', 'settings'].includes(page)) page = 'home';
    if (page === 'add') {
      if (addType) {
        skipTypeStep = true;
        window.__addDraft = { ...defaultWizardDraft(addType), ...prefill };
      } else if (currentPage !== 'add' || !window.__addDraft) {
        skipTypeStep = false;
        window.__addDraft = defaultWizardDraft();
      }
      wizardStepIndex = 0;
    } else {
      editingId = null;
      skipTypeStep = false;
      window.__addDraft = null;
    }
    currentPage = page;
    location.hash = page;
    render();
  }

  /* CRUD & Export */
  async function saveTransaction(form) {
    const data = Object.fromEntries(new FormData(form).entries());
    const type = data.type;
    const amountNumber = Number(data.amount);
    if (!Number.isFinite(amountNumber) || amountNumber <= 0) { toast('Enter an amount greater than zero.', 'error'); return; }
    const amountPaise = Math.round(amountNumber * 100);
    if (!data.date) { toast('Choose a transaction date.', 'error'); return; }
    if (type !== 'transfer' && !data.purpose?.trim()) { toast('Enter a purpose.', 'error'); return; }

    const existing = editingId ? state.transactions.find((t) => t.id === editingId) : null;
    const transaction = {
      id: existing?.id || uid('tx'),
      type,
      amountPaise,
      purpose: (data.purpose || (type === 'transfer' ? 'Credit card bill payment' : '')).trim(),
      date: data.date,
      notes: (data.notes || '').trim(),
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (type === 'expense') {
      transaction.categoryId = data.categoryId || suggestCategoryId(transaction.purpose, 'expense');
      transaction.forWhom = data.forWhom === 'someone' ? 'someone' : 'me';
      transaction.personName = transaction.forWhom === 'someone' ? (data.personName || '').trim() : '';
      if (transaction.forWhom === 'someone') {
        transaction.returnStatus = existing?.returnStatus === 'paid' ? 'paid' : 'pending';
        transaction.returnedAt = existing?.returnedAt || null;
      }
      transaction.paymentMethod = data.paymentMethod || 'UPI';
      transaction.fundingType = transaction.paymentMethod === 'UPI' ? (data.fundingType || 'bank') : '';
      if (transaction.paymentMethod !== 'Cash' && !data.accountId) { toast('Choose the account used.', 'error'); return; }
      transaction.accountId = transaction.paymentMethod === 'Cash' ? null : data.accountId;
    } else if (type === 'income') {
      transaction.categoryId = data.categoryId || suggestCategoryId(transaction.purpose, 'income');
      transaction.paymentMethod = data.paymentMethod || 'Bank Transfer';
      if (transaction.paymentMethod !== 'Cash' && !data.accountId) { toast('Choose the receiving bank account.', 'error'); return; }
      transaction.accountId = transaction.paymentMethod === 'Cash' ? null : data.accountId;
    } else if (type === 'transfer') {
      if (!data.fromAccountId || !data.toAccountId || data.fromAccountId === data.toAccountId) {
        toast('Choose valid bank and credit card accounts.', 'error'); return;
      }
      transaction.paymentMethod = 'Transfer';
      transaction.fromAccountId = data.fromAccountId;
      transaction.toAccountId = data.toAccountId;
    }

    if (existing) state.transactions = state.transactions.map((t) => t.id === existing.id ? transaction : t);
    else state.transactions.push(transaction);

    let extraAddedPaise = 0;
    if (type === 'transfer' && !existing) {
      const card = getAccount(transaction.toAccountId);
      if (card) {
        const bill = computeCardBill(card, transaction.date.slice(0, 7));
        const unloggedExtra = Math.max(0, bill.totalPaid - bill.totalBilled);
        if (unloggedExtra > 0) {
          extraAddedPaise = unloggedExtra;
          const fallbackCat = state.categories.find((c) => c.id === 'cat-other-expense') || state.categories.find((c) => c.active && c.type === 'expense');
          state.transactions.push({
            id: uid('tx'),
            type: 'expense',
            amountPaise: unloggedExtra,
            purpose: `Extra CC Charge (${card.name})`,
            categoryId: fallbackCat ? fallbackCat.id : '',
            forWhom: 'me',
            personName: '',
            paymentMethod: 'Credit Card',
            fundingType: '',
            accountId: card.id,
            isCcExtra: true,
            date: transaction.date,
            notes: 'Auto-added difference between CC bill paid and fetched card expenses',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          });
        }
      }
    }

    try {
      await persist();
      if (extraAddedPaise > 0) {
        toast(`CC bill logged + ${money(extraAddedPaise)} extra added to spending.`);
      } else {
        toast(existing ? 'Entry updated.' : type === 'transfer' ? 'CC bill payment logged in CC tab.' : 'Saved to Kanakku.');
      }
      editingId = null;
      skipTypeStep = false;
      window.__addDraft = null;
      currentPage = type === 'transfer' ? 'cards' : 'home';
      location.hash = currentPage;
      render();
    } catch (_) {}
  }

  function editTransaction(id) {
    const t = state.transactions.find((item) => item.id === id);
    if (!t) return;
    editingId = id;
    skipTypeStep = true;
    window.__addDraft = {
      ...defaultWizardDraft(t.type),
      type: t.type,
      amount: amountValue(t.amountPaise),
      purpose: t.purpose || '',
      categoryId: t.categoryId || '',
      categoryManual: true,
      forWhom: t.forWhom || 'me',
      personName: t.personName || '',
      date: t.date,
      notes: t.notes || '',
      paymentMethod: t.paymentMethod || '',
      fundingType: t.fundingType || 'bank',
      accountId: t.accountId || '',
      fromAccountId: t.fromAccountId || '',
      toAccountId: t.toAccountId || ''
    };
    wizardStepIndex = 0;
    currentPage = 'add';
    location.hash = 'add';
    render();
  }

  function confirmDeleteTransaction(id) {
    const item = state.transactions.find((t) => t.id === id);
    if (!item) return;
    showConfirmModal({
      title: 'Delete transaction?',
      message: `Remove "${item.purpose || item.type}" (${money(item.amountPaise)})? This cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
      onConfirm: async () => {
        state.transactions = state.transactions.filter((t) => t.id !== id);
        editingId = null;
        skipTypeStep = false;
        window.__addDraft = null;
        await persist();
        closeModal();
        toast('Transaction deleted.');
        currentPage = 'transactions';
        location.hash = 'transactions';
        render();
      }
    });
  }

  async function shareOrDownload(blob, filename, title) {
    if (window.KanakkuAndroid && typeof window.KanakkuAndroid.saveAndShareFile === 'function') {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result || '').split(',')[1] || '');
        reader.onerror = () => reject(reader.error || new Error('Unable to read file data.'));
        reader.readAsDataURL(blob);
      });
      window.KanakkuAndroid.saveAndShareFile(base64, filename, blob.type || 'application/octet-stream');
      return 'shared';
    }
    const file = new File([blob], filename, { type: blob.type || 'application/octet-stream', lastModified: Date.now() });
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: title || filename });
        return 'shared';
      } catch (error) {
        if (error && error.name === 'AbortError') return 'cancelled';
      }
    }
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.rel = 'noopener';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
    return 'downloaded';
  }

  async function exportExcel() {
    try {
      const blob = await ExpenseXlsx.buildWorkbook(state);
      const result = await shareOrDownload(blob, `Kanakku_${localDateString()}.xlsx`, 'Kanakku Excel Report');
      if (result === 'cancelled') { toast('Export cancelled.'); return; }
      state.settings.lastExcelExportAt = new Date().toISOString();
      await persist();
      toast('Excel workbook ready.');
      render();
    } catch (error) {
      toast(`Excel export failed: ${error.message}`, 'error');
    }
  }

  async function backupJson() {
    try {
      const payload = {
        appName: 'Kanakku',
        format: 'kanakku-backup',
        formatVersion: 2,
        exportedAt: new Date().toISOString(),
        data: state
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const result = await shareOrDownload(blob, `Kanakku_Backup_${localDateString()}.json`, 'Kanakku Backup');
      if (result === 'cancelled') { toast('Backup cancelled.'); return; }
      state.settings.lastJsonExportAt = new Date().toISOString();
      await persist();
      toast('JSON backup ready. Save to iCloud Drive.');
      render();
    } catch (error) {
      toast(`Backup failed: ${error.message}`, 'error');
    }
  }

  async function restoreJsonFile(file) {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const incoming = parsed?.data || parsed;
      if (!incoming || !Array.isArray(incoming.transactions) || !Array.isArray(incoming.accounts) || !Array.isArray(incoming.categories)) {
        throw new Error('Invalid backup file format.');
      }
      showRestoreModal(incoming);
    } catch (error) {
      toast(`Restore failed: ${error.message}`, 'error');
    } finally {
      restoreInput.value = '';
    }
  }

  async function requestPersistentStorage() {
    try {
      if (navigator.storage?.persist) {
        const granted = await navigator.storage.persist();
        storagePersistence = granted ? 'granted' : 'denied';
      }
      toast(storagePersistence === 'granted' ? 'Persistent storage granted.' : 'Persistent storage not confirmed by browser.');
      if (currentPage === 'settings') render();
    } catch (error) {
      toast(`Storage check failed: ${error.message}`, 'error');
    }
  }

  function advanceWizard() {
    const values = captureAddForm() || {};
    window.__addDraft = { ...(window.__addDraft || {}), ...values };
    const draft = window.__addDraft;
    const step = wizardSteps(draft)[wizardStepIndex];
    if (step.id === 'amount' && (!Number.isFinite(Number(draft.amount)) || Number(draft.amount) <= 0)) {
      toast('Enter an amount greater than zero.', 'error'); return;
    }
    if (step.id === 'purpose') {
      if (!draft.purpose?.trim()) { toast('Enter a purpose to continue.', 'error'); return; }
      if (!draft.categoryId) draft.categoryId = suggestCategoryId(draft.purpose, draft.type);
    }
    if (step.id === 'personName' && !draft.personName?.trim()) {
      toast('Enter who this expense is for.', 'error'); return;
    }
    if (step.id === 'method' && !draft.paymentMethod) { toast('Choose a payment method.', 'error'); return; }
    if (step.id === 'funding' && !['bank', 'credit'].includes(draft.fundingType)) { toast('Choose UPI funding source.', 'error'); return; }
    if (step.id === 'account' && !draft.accountId) { toast('Choose an account.', 'error'); return; }
    if (step.id === 'fromAccount' && !draft.fromAccountId) { toast('Choose a bank account.', 'error'); return; }
    if (step.id === 'toAccount' && (!draft.toAccountId || draft.toAccountId === draft.fromAccountId)) { toast('Choose a credit card.', 'error'); return; }
    if (step.id === 'date' && !draft.date) { toast('Choose a date.', 'error'); return; }
    wizardStepIndex += 1;
    render();
  }

  function stepBackWizard() {
    if (wizardStepIndex <= 0) return;
    window.__addDraft = { ...(window.__addDraft || {}), ...(captureAddForm() || {}) };
    wizardStepIndex = Math.max(0, wizardStepIndex - 1);
    render();
  }

  /* Restrict iOS pinch-to-zoom and multi-touch zoom */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((evt) => {
    document.addEventListener(evt, (e) => e.preventDefault(), { passive: false });
  });
  document.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  }, { passive: false });

  /* Swipe right over popup to go back */
  let touchStartX = 0;
  let touchStartY = 0;
  document.addEventListener('touchstart', (e) => {
    if (currentPage !== 'add' || !e.target.closest('#wizard-popup')) return;
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (currentPage !== 'add' || !e.target.closest('#wizard-popup')) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (dx > 55 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      stepBackWizard();
    }
  }, { passive: true });

  /* Event Delegation */
  document.addEventListener('click', async (event) => {
    if (event.target.matches('[data-modal-backdrop]') || event.target.closest('[data-modal-close]')) {
      closeModal(); return;
    }
    if (event.target.closest('[data-modal-confirm]') && activeModal?.onConfirm) {
      await activeModal.onConfirm(); return;
    }

    const toggleCard = event.target.closest('[data-toggle-card]');
    if (toggleCard) {
      const id = toggleCard.dataset.toggleCard;
      if (openSettingsCards.has(id)) openSettingsCards.delete(id);
      else openSettingsCards.add(id);
      render(); return;
    }

    const monthShift = event.target.closest('[data-month-shift]');
    if (monthShift) {
      selectedMonth = shiftMonth(selectedMonth, Number(monthShift.dataset.monthShift));
      render(); return;
    }

    const payCard = event.target.closest('[data-pay-card]');
    if (payCard) {
      navigate('add', 'transfer', { toAccountId: payCard.dataset.payCard, amount: payCard.dataset.payAmount });
      return;
    }

    const addAmt = event.target.closest('[data-add-amount]');
    if (addAmt) {
      const input = document.getElementById('wizard-amount');
      if (input) {
        input.value = String(Number(input.value || 0) + Number(addAmt.dataset.addAmount));
        input.focus();
      }
      return;
    }

    const fillPurpose = event.target.closest('[data-fill-purpose]');
    if (fillPurpose) {
      const input = document.getElementById('wizard-purpose');
      const sel = document.getElementById('wizard-category-inline');
      if (input) {
        input.value = fillPurpose.dataset.fillPurpose;
        if (sel && window.__addDraft && !window.__addDraft.categoryManual) {
          sel.value = suggestCategoryId(input.value, window.__addDraft.type);
        }
        advanceWizard();
      }
      return;
    }

    const fillPerson = event.target.closest('[data-fill-person]');
    if (fillPerson) {
      const input = document.getElementById('wizard-person');
      if (input) { input.value = fillPerson.dataset.fillPerson; advanceWizard(); }
      return;
    }

    const wizardAction = event.target.closest('[data-action]')?.dataset.action;
    if (currentPage === 'add' && wizardAction === 'wizard-close') {
      const values = captureAddForm() || {};
      window.__addDraft = { ...(window.__addDraft || {}), ...values };
      const draft = window.__addDraft || {};
      const hasInput = !!(editingId || draft.amount || draft.purpose || draft.notes);
      if (hasInput) {
        showConfirmModal({
          title: 'Discard draft?',
          message: 'Your unsaved entry in this popup will be lost.',
          confirmLabel: 'Discard',
          danger: true,
          onConfirm: () => {
            editingId = null; skipTypeStep = false; window.__addDraft = null; wizardStepIndex = 0;
            closeModal(); navigate('home');
          }
        });
        return;
      }
      editingId = null; skipTypeStep = false; window.__addDraft = null; wizardStepIndex = 0; navigate('home'); return;
    }
    if (currentPage === 'add' && wizardAction === 'wizard-next') {
      advanceWizard(); return;
    }

    if (currentPage === 'add') {
      const typeChoice = event.target.closest('[data-wizard-select]');
      if (typeChoice) {
        const prev = { ...(window.__addDraft || {}), ...(captureAddForm() || {}) };
        const fresh = defaultWizardDraft(typeChoice.dataset.wizardSelect);
        window.__addDraft = { ...fresh, amount: prev.amount || '', purpose: prev.purpose || '', date: prev.date || fresh.date, notes: prev.notes || '' };
        wizardStepIndex += 1; render(); return;
      }
      const forWhomChoice = event.target.closest('[data-wizard-forwhom]');
      if (forWhomChoice) {
        const draft = { ...(window.__addDraft || {}), ...(captureAddForm() || {}), forWhom: forWhomChoice.dataset.wizardForwhom };
        if (draft.forWhom === 'me') draft.personName = '';
        window.__addDraft = draft;
        wizardStepIndex += 1; render(); return;
      }
      const methodChoice = event.target.closest('[data-wizard-method]');
      if (methodChoice) {
        const draft = { ...(window.__addDraft || {}), ...(captureAddForm() || {}) };
        draft.paymentMethod = methodChoice.dataset.wizardMethod;
        draft.fundingType = '';
        draft.accountId = '';
        window.__addDraft = draft;
        wizardStepIndex += 1; render(); return;
      }
      const fundingChoice = event.target.closest('[data-wizard-funding]');
      if (fundingChoice) {
        const draft = { ...(window.__addDraft || {}), ...(captureAddForm() || {}), fundingType: fundingChoice.dataset.wizardFunding, accountId: '' };
        window.__addDraft = draft;
        wizardStepIndex += 1; render(); return;
      }
      const accChoice = event.target.closest('[data-wizard-account]');
      if (accChoice) {
        window.__addDraft = { ...(window.__addDraft || {}), ...(captureAddForm() || {}), accountId: accChoice.dataset.wizardAccount };
        wizardStepIndex += 1; render(); return;
      }
      const fromChoice = event.target.closest('[data-wizard-from]');
      if (fromChoice) {
        window.__addDraft = { ...(window.__addDraft || {}), ...(captureAddForm() || {}), fromAccountId: fromChoice.dataset.wizardFrom };
        wizardStepIndex += 1; render(); return;
      }
      const toChoice = event.target.closest('[data-wizard-to]');
      if (toChoice) {
        const draft = { ...(window.__addDraft || {}), ...(captureAddForm() || {}), toAccountId: toChoice.dataset.wizardTo };
        if (draft.toAccountId === draft.fromAccountId) { toast('Choose a different credit card.', 'error'); return; }
        window.__addDraft = draft;
        wizardStepIndex += 1; render(); return;
      }
    }

    if (event.target.closest('#brand-logo-btn')) {
      event.preventDefault();
      showLogoPopup();
      return;
    }

    const nav = event.target.closest('[data-page]');
    if (nav) { navigate(nav.dataset.page, nav.dataset.addType); return; }
    const dataNav = event.target.closest('[data-nav]');
    if (dataNav) { event.preventDefault(); navigate(dataNav.dataset.nav); return; }
    if (event.target.closest('#top-settings')) { navigate('settings'); return; }

    const repCat = event.target.closest('[data-report-category]');
    if (repCat) { showReportDrilldown('category', repCat.dataset.reportCategory); return; }
    const repMethod = event.target.closest('[data-report-method]');
    if (repMethod) { showReportDrilldown('method', repMethod.dataset.reportMethod); return; }

    const edit = event.target.closest('[data-edit]');
    if (edit) { closeModal(); editTransaction(edit.dataset.edit); return; }
    const deleteBtn = event.target.closest('[data-delete]');
    if (deleteBtn) { confirmDeleteTransaction(deleteBtn.dataset.delete); return; }

    const toggleRet = event.target.closest('[data-toggle-return]');
    if (toggleRet) {
      const tx = state.transactions.find((t) => t.id === toggleRet.dataset.toggleReturn);
      if (tx) {
        tx.returnStatus = tx.returnStatus === 'paid' ? 'pending' : 'paid';
        tx.returnedAt = tx.returnStatus === 'paid' ? new Date().toISOString() : null;
        await persist();
        toast(tx.returnStatus === 'paid' ? 'Marked as paid & moved to Archive.' : 'Moved back to Pending.');
        render();
      }
      return;
    }

    const retTabBtn = event.target.closest('[data-returns-tab]');
    if (retTabBtn) { returnsTab = retTabBtn.dataset.returnsTab; render(); return; }

    const histTypeBtn = event.target.closest('[data-history-type]');
    if (histTypeBtn) { historyType = histTypeBtn.dataset.historyType; render(); return; }

    const themeBtn = event.target.closest('[data-set-theme]');
    if (themeBtn) {
      state.settings.theme = themeBtn.dataset.setTheme;
      applyTheme();
      await persist();
      render(); return;
    }

    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'clear-search') { historySearch = ''; render(); return; }
    if (action === 'open-range') { showRangeModal(false); return; }
    if (action === 'clear-range') { periodMode = 'month'; render(); return; }
    if (action === 'export-excel') { await exportExcel(); return; }
    if (action === 'backup-json') { await backupJson(); return; }
    if (action === 'restore-json') { restoreInput.click(); return; }
    if (action === 'request-persistence') { await requestPersistentStorage(); return; }
    if (action === 'add-bank') { showAccountModal('bank'); return; }
    if (action === 'add-card') { showAccountModal('credit'); return; }
    if (action === 'add-category') { showCategoryModal(); return; }
    if (action === 'install-help') { showInstallModal(); return; }

    const editAcc = event.target.closest('[data-edit-account]');
    if (editAcc) { const acc = getAccount(editAcc.dataset.editAccount); if (acc) showAccountModal(acc.type, acc); return; }
    const toggleAcc = event.target.closest('[data-toggle-account]');
    if (toggleAcc) {
      const acc = getAccount(toggleAcc.dataset.toggleAccount);
      if (acc) { acc.active = !acc.active; await persist(); toast(`${acc.name} ${acc.active ? 'shown' : 'hidden'}.`); render(); }
      return;
    }
    const removeAcc = event.target.closest('[data-remove-account]');
    if (removeAcc) {
      const acc = getAccount(removeAcc.dataset.removeAccount);
      if (acc) {
        showConfirmModal({
          title: 'Remove account?',
          message: `Remove "${acc.name}" from your accounts? Existing transactions will still keep their history.`,
          confirmLabel: 'Remove',
          danger: true,
          onConfirm: async () => {
            state.accounts = state.accounts.filter((a) => a.id !== acc.id);
            await persist(); closeModal(); toast('Account removed.'); render();
          }
        });
      }
      return;
    }

    const editCat = event.target.closest('[data-edit-category]');
    if (editCat) { const cat = getCategory(editCat.dataset.editCategory); if (cat) showCategoryModal(cat); return; }
    const toggleCat = event.target.closest('[data-toggle-category]');
    if (toggleCat) {
      const cat = getCategory(toggleCat.dataset.toggleCategory);
      if (cat) { cat.active = !cat.active; await persist(); toast(`${cat.name} ${cat.active ? 'shown' : 'hidden'}.`); render(); }
      return;
    }
    const removeCat = event.target.closest('[data-remove-category]');
    if (removeCat) {
      const cat = getCategory(removeCat.dataset.removeCategory);
      if (cat) {
        showConfirmModal({
          title: 'Remove category?',
          message: `Remove "${cat.name}" from your categories list?`,
          confirmLabel: 'Remove',
          danger: true,
          onConfirm: async () => {
            state.categories = state.categories.filter((c) => c.id !== cat.id);
            await persist(); closeModal(); toast('Category removed.'); render();
          }
        });
      }
      return;
    }
  });

  document.addEventListener('submit', async (event) => {
    if (event.target.id === 'transaction-form') {
      event.preventDefault();
      await saveTransaction(event.target);
    } else if (event.target.id === 'modal-form' && activeModal?.onSubmit) {
      event.preventDefault();
      await activeModal.onSubmit(event.target);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (currentPage === 'add' && event.key === 'Enter' && ['wizard-amount', 'wizard-purpose', 'wizard-person'].includes(event.target.id)) {
      event.preventDefault();
      advanceWizard();
    }
  });

  document.addEventListener('change', async (event) => {
    if (event.target.id === 'dashboard-month' || event.target.id === 'reports-month' || event.target.id === 'cards-month') {
      selectedMonth = event.target.value || monthString();
      render();
    }
    if (event.target.id === 'history-month') {
      if (event.target.value === 'range') { showRangeModal(true); return; }
      historyMonth = event.target.value;
      render();
    }
    if (event.target.id === 'wizard-category-inline' && window.__addDraft) {
      window.__addDraft.categoryId = event.target.value;
      window.__addDraft.categoryManual = true;
      const badge = document.getElementById('auto-cat-badge');
      if (badge) badge.textContent = 'Selected';
    }
    if (event.target.id === 'backup-reminder') {
      state.settings.backupReminderDays = Number(event.target.value);
      await persist();
      toast('Backup reminder updated.');
    }
  });

  document.addEventListener('input', (event) => {
    if (event.target.id === 'history-search') {
      historySearch = event.target.value;
      const results = document.querySelector('.history-results');
      if (results) results.innerHTML = renderGroupedTransactions(filteredTransactions());
    }
    if (event.target.id === 'wizard-purpose' && window.__addDraft && !window.__addDraft.categoryManual) {
      const suggested = suggestCategoryId(event.target.value, window.__addDraft.type);
      const sel = document.getElementById('wizard-category-inline');
      if (sel && suggested) {
        sel.value = suggested;
        window.__addDraft.categoryId = suggested;
      }
    }
  });

  restoreInput.addEventListener('change', () => restoreJsonFile(restoreInput.files?.[0]));
  window.addEventListener('hashchange', () => {
    const page = location.hash.replace('#', '') || 'home';
    if (['home', 'transactions', 'add', 'returns', 'cards', 'reports', 'settings'].includes(page) && page !== currentPage) {
      currentPage = page;
      if (page !== 'add') { editingId = null; skipTypeStep = false; window.__addDraft = null; }
      render();
    }
  });

  function checkBackupReminder() {
    const days = Number(state.settings.backupReminderDays || 0);
    if (!days) return;
    const last = state.settings.lastJsonExportAt ? new Date(state.settings.lastJsonExportAt).getTime() : 0;
    const age = last ? (Date.now() - last) / 86400000 : Infinity;
    if (age >= days && state.transactions.length > 0) {
      setTimeout(() => {
        if (currentPage !== 'settings') toast('Tip: Back up your Kanakku data to iCloud Drive.');
      }, 1000);
    }
  }

  async function init() {
    try {
      state = await ExpenseDB.loadState();
      applyTheme();
      if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
        let refreshing = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (!refreshing) { refreshing = true; location.reload(); }
        });
        navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
          reg.update().catch(() => {});
        }).catch(() => {});
      }
      if (navigator.storage?.persisted) {
        storagePersistence = (await navigator.storage.persisted()) ? 'granted' : 'unknown';
      }
      const initialPage = location.hash.replace('#', '');
      currentPage = ['home', 'transactions', 'add', 'returns', 'cards', 'reports', 'settings'].includes(initialPage) ? initialPage : 'home';
      selectedMonth = monthString();
      render();
      checkBackupReminder();
    } catch (error) {
      app.innerHTML = `<div class="card card-pad"><h2>Unable to open local storage</h2><p class="muted small">${escapeHtml(error.message)}</p></div>`;
      setSaveStatus(false);
    }
  }

  init();
})();
