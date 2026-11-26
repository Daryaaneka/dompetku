/* =========================================================
   DompetKu - Logika aplikasi (versi lebih efisien & aman)
   ========================================================= */

/* ===== Konstanta ===== */
const STORAGE_KEY = 'dompetku-data';
const MAX_AMOUNT = 999999999999;      // Sesuai maxlength input nominal (12 digit)
const MAX_NOTE_LENGTH = 100;          // Sesuai maxlength input keterangan
const DEFAULT_NOTE = 'Tidak ada keterangan';
const DEFAULT_CATEGORY = 'Lainnya';
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const RESIZE_DEBOUNCE_MS = 150;

/* ===== State ===== */
// Saldo disimpan terpisah dari transaksi karena "hapus riwayat saja"
// memang tidak boleh mengubah saldo
let balance = { total: 0, income: 0, expense: 0 };

// Transaksi: { id, amount, description, category, date, type }
let transactions = [];

// State tampilan disimpan di variabel, bukan di class DOM
let currentType = 'expense';   // 'income' | 'expense' (tipe form)
let activeFilter = 'all';      // 'all' | 'income' | 'expense' (filter riwayat)
let searchKeyword = '';

// State popup
let pendingDeleteId = null;
let lastFocusedElement = null;

/* ===== Elemen DOM ===== */
// Form catat transaksi
const typeButtons = document.querySelectorAll('[data-transaction-type]');
const amountInput = document.getElementById('amount-input');
const noteInput = document.getElementById('note-input');
const categoryInput = document.getElementById('category-input');
const categoryGroups = categoryInput.querySelectorAll('optgroup');
const dateInput = document.getElementById('date-input');
const saveBtn = document.getElementById('save-btn');

// Riwayat transaksi
const filterButtons = document.querySelectorAll('[data-filter]');
const searchInput = document.getElementById('search-input');
const historyList = document.getElementById('history-list');

// Ringkasan saldo
const balanceTotalText = document.getElementById('balance-total');
const incomeTotalText = document.getElementById('income-total');
const expenseTotalText = document.getElementById('expense-total');
const transactionCount = document.getElementById('transaction-count');

// Navbar & popup
const resetBtn = document.getElementById('reset-btn');
const popup = document.getElementById('popup');
const popupBox = document.getElementById('popup-box');

/* ===== Isi popup =====
   Hanya berisi teks statis dari kode (bukan input pengguna),
   jadi aman memakai innerHTML. Tombol dikenali lewat data-action. */
const POPUP_RESET = `
    <h3>Reset Saldo dan Riwayat</h3>
    <p>Anda yakin ingin mereset saldo dan riwayat transaksi?</p>
    <button type="button" class="popup-confirm-btn" data-action="confirm-reset">Ya, Reset</button>
    <button type="button" class="popup-close-btn" data-action="close">Batal</button>
`;

const POPUP_DELETE = `
    <h3>Hapus Riwayat Transaksi</h3>
    <p>Anda yakin ingin menghapus riwayat transaksi ini?</p>
    <button type="button" class="popup-confirm-btn" data-action="delete-only">Ya, Hanya hapus riwayat</button>
    <button type="button" class="popup-confirm-btn" data-action="delete-restore">Ya, Hapus dan kembalikan Saldo</button>
    <button type="button" class="popup-close-btn" data-action="close">Batal</button>
`;

function buildAlertPopup(message) {
    return `
        <h3>Data Tidak Valid</h3>
        <p>${message}</p>
        <button type="button" class="popup-close-btn" data-action="close">Tutup</button>
    `;
}

/* ===== Fungsi bantu ===== */
function formatRupiah(value) {
    return `Rp ${value.toLocaleString('id-ID')}`;
}

// Tanggal hari ini menurut zona waktu perangkat (bukan UTC)
function getTodayLocal() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
}

// ID unik; fallback untuk browser/konteks yang belum mendukung randomUUID
function generateId() {
    return globalThis.crypto?.randomUUID?.()
        ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

// Buat elemen dengan teks aman (textContent, bukan innerHTML)
function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

/* ===== Penyimpanan (localStorage) ===== */
function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ balance, transactions }));
    } catch (error) {
        // Bisa gagal di mode privat atau saat penyimpanan penuh
        console.warn('Gagal menyimpan data:', error);
    }
}

function isValidBalance(value) {
    return Boolean(value) &&
        ['total', 'income', 'expense'].every(key => Number.isSafeInteger(value[key]));
}

function isValidTransaction(item) {
    return Boolean(item) &&
        typeof item.id === 'string' &&
        (item.type === 'income' || item.type === 'expense') &&
        Number.isSafeInteger(item.amount) && item.amount > 0 && item.amount <= MAX_AMOUNT &&
        typeof item.description === 'string' &&
        typeof item.category === 'string' &&
        DATE_PATTERN.test(item.date);
}

// Data dari storage tidak dipercaya begitu saja: bentuknya divalidasi dulu
function loadData() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (!saved || !isValidBalance(saved.balance) || !Array.isArray(saved.transactions)) return;

        balance = {
            total: saved.balance.total,
            income: saved.balance.income,
            expense: saved.balance.expense
        };

        // Hanya ambil field yang dikenal dan buang entri rusak
        transactions = saved.transactions.filter(isValidTransaction).map(item => ({
            id: item.id,
            amount: item.amount,
            description: item.description.slice(0, MAX_NOTE_LENGTH),
            category: item.category,
            date: item.date,
            type: item.type
        }));
    } catch (error) {
        console.warn('Data tersimpan tidak bisa dibaca:', error);
    }
}

/* ===== Tipe transaksi & kategori ===== */
function setTransactionType(type) {
    currentType = type;
    typeButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.transactionType === type);
    });
    updateCategoryOptions();
}

// Nonaktifkan grup kategori yang tidak sesuai tipe (grup tanpa data-group selalu aktif)
function updateCategoryOptions() {
    categoryGroups.forEach(group => {
        const groupType = group.dataset.group;
        group.disabled = Boolean(groupType) && groupType !== currentType;
    });

    // Reset pilihan jika kategori yang terpilih ikut dinonaktifkan
    const selectedGroup = categoryInput.selectedOptions[0]?.closest('optgroup');
    if (selectedGroup?.disabled) categoryInput.value = '';
}

/* ===== Transaksi ===== */
// Validasi input form; mengembalikan pesan error, atau null jika valid
function validateInput() {
    const amount = Number(amountInput.value);

    if (!Number.isSafeInteger(amount) || amount <= 0 || amount > MAX_AMOUNT) {
        return `Nominal harus berupa angka bulat, lebih besar dari 0, dan maksimal ${formatRupiah(MAX_AMOUNT)}.`;
    }

    // Cek ulang di JS karena pembatasan di UI bisa dilewati lewat DevTools
    const group = categoryInput.selectedOptions[0]?.closest('optgroup')?.dataset.group;
    if (group && group !== currentType) {
        return 'Kategori tidak sesuai dengan tipe transaksi.';
    }

    return null;
}

// Tambah (direction = 1) atau batalkan (direction = -1) efek transaksi pada saldo
function applyToBalance({ type, amount }, direction) {
    const delta = amount * direction;

    if (type === 'income') {
        balance.total += delta;
        balance.income += delta;
    } else {
        balance.total -= delta;
        balance.expense += delta;
    }
}

// Mengembalikan true jika transaksi berhasil disimpan
function addTransaction() {
    const errorMessage = validateInput();
    if (errorMessage) {
        openPopup(buildAlertPopup(errorMessage));
        return false;
    }

    const transaction = {
        id: generateId(),
        amount: Number(amountInput.value),
        description: noteInput.value.trim().slice(0, MAX_NOTE_LENGTH) || DEFAULT_NOTE,
        category: categoryInput.value || DEFAULT_CATEGORY,
        date: DATE_PATTERN.test(dateInput.value) ? dateInput.value : getTodayLocal(),
        type: currentType
    };

    transactions.push(transaction);
    applyToBalance(transaction, 1);
    saveData();
    render();
    return true;
}

// Hapus transaksi; saldo hanya dikembalikan jika restoreBalance = true
function deleteTransaction(id, restoreBalance) {
    const index = transactions.findIndex(item => item.id === id);
    if (index === -1) return;

    const [removed] = transactions.splice(index, 1);
    if (restoreBalance) applyToBalance(removed, -1);

    saveData();
    render();
}

function resetData() {
    balance = { total: 0, income: 0, expense: 0 };
    transactions = [];
    saveData();
    render();
}

/* ===== Popup ===== */
function openPopup(content) {
    lastFocusedElement = document.activeElement;
    popupBox.innerHTML = content;
    popup.classList.add('active');

    // Fokus awal ke tombol aman (batal/tutup), bukan tombol yang merusak
    popupBox.querySelector('.popup-close-btn')?.focus();
}

function closePopup() {
    popup.classList.remove('active');
    popupBox.innerHTML = '';
    pendingDeleteId = null;

    // Kembalikan fokus ke elemen yang membuka popup
    lastFocusedElement?.focus();
    lastFocusedElement = null;
}

/* ===== Render ===== */
// Transaksi yang tampil = filter tipe + kata kunci, terbaru di atas
function getVisibleTransactions() {
    return transactions
        .filter(item =>
            (activeFilter === 'all' || item.type === activeFilter) &&
            (item.description.toLowerCase().includes(searchKeyword) ||
             item.category.toLowerCase().includes(searchKeyword))
        )
        .reverse() // filter menghasilkan array baru, jadi aman dibalik
        .sort((a, b) => b.date.localeCompare(a.date)); // sort stabil: tanggal sama tetap terbaru dulu
}

// Satu baris riwayat dibuat lewat DOM API agar input pengguna tidak dieksekusi sebagai HTML
function createHistoryItem(item) {
    const listItem = createEl('li', item.type);
    const row = createEl('div', 'history-item');

    // Sisi kiri: keterangan, kategori, tanggal
    const info = createEl('div', 'card-info');
    const meta = createEl('div');
    meta.append(
        createEl('span', 'subtitle', item.category),
        createEl('span', 'subtitle', '|'),
        createEl('span', 'subtitle', item.date)
    );
    info.append(createEl('span', 'card-title', item.description), meta);

    // Sisi kanan: nominal + tombol hapus (id dibaca saat diklik)
    const amountBox = createEl('div', 'amount-container');
    const amount = createEl('p', 'amount');
    amount.append(createEl('span', 'marquee-text', formatRupiah(item.amount)));

    const deleteBtn = createEl('button', 'delete-btn');
    deleteBtn.type = 'button';
    deleteBtn.dataset.id = item.id;
    deleteBtn.setAttribute('aria-label', 'Hapus transaksi');
    deleteBtn.append(createEl('i', 'fa-solid fa-trash'));

    amountBox.append(amount, deleteBtn);
    row.append(info, amountBox);
    listItem.append(row);
    return listItem;
}

function renderSummary() {
    balanceTotalText.textContent = formatRupiah(balance.total);
    incomeTotalText.textContent = formatRupiah(balance.income);
    expenseTotalText.textContent = formatRupiah(balance.expense);
    transactionCount.textContent = `${transactions.length} Transaksi tercatat`;
}

function renderHistory() {
    // Susun di fragment dulu, lalu pasang sekali agar hanya satu kali update layout
    const fragment = document.createDocumentFragment();
    getVisibleTransactions().forEach(item => fragment.append(createHistoryItem(item)));
    historyList.replaceChildren(fragment);
}

// Satu pintu render untuk semua perubahan state
function render() {
    renderSummary();
    renderHistory();
    checkTextOverflow();
}

/* ===== Animasi teks nominal panjang ===== */
// Jika nominal lebih lebar dari kotaknya, teks digeser bolak-balik
function checkTextOverflow() {
    const textElements = Array.from(document.querySelectorAll('.amount > .marquee-text'));

    // Tahap 1: baca semua ukuran dulu (menghindari reflow berulang)
    const overflows = textElements.map(textEl => {
        const box = textEl.parentElement;
        const style = getComputedStyle(box);
        const paddingX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
        return textEl.getBoundingClientRect().width - (box.clientWidth - paddingX);
    });

    // Tahap 2: baru tulis class dan variabel CSS
    textElements.forEach((textEl, i) => {
        const overflow = overflows[i];
        if (overflow > 0) textEl.style.setProperty('--scroll-distance', `-${overflow + 4}px`);
        textEl.classList.toggle('marquee-bounce', overflow > 0);
    });
}

/* ===== Filter riwayat ===== */
function setActiveFilter(filter) {
    activeFilter = filter;
    filterButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
}

/* ===== Event listener ===== */
// Pilih tipe transaksi di form
typeButtons.forEach(btn => {
    btn.addEventListener('click', () => setTransactionType(btn.dataset.transactionType));
});

// Nominal hanya boleh angka (termasuk saat paste)
amountInput.addEventListener('input', () => {
    amountInput.value = amountInput.value.replace(/\D/g, '');
});

// Simpan transaksi; kolom hanya dikosongkan jika berhasil
saveBtn.addEventListener('click', () => {
    if (addTransaction()) {
        amountInput.value = '';
        noteInput.value = '';
    }
});

// Filter riwayat: semua / pemasukan / pengeluaran
filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        setActiveFilter(btn.dataset.filter);
        render();
    });
});

// Pencarian digabung dengan filter yang sedang aktif
searchInput.addEventListener('input', () => {
    searchKeyword = searchInput.value.trim().toLowerCase();
    render();
});

// Satu listener untuk semua tombol hapus (event delegation)
historyList.addEventListener('click', (event) => {
    const deleteBtn = event.target.closest('.delete-btn');
    if (!deleteBtn) return;

    pendingDeleteId = deleteBtn.dataset.id;
    openPopup(POPUP_DELETE);
});

resetBtn.addEventListener('click', () => openPopup(POPUP_RESET));

// Satu listener untuk semua tombol di dalam popup
popupBox.addEventListener('click', (event) => {
    const action = event.target.closest('[data-action]')?.dataset.action;

    switch (action) {
        case 'confirm-reset':
            resetData();
            break;
        case 'delete-only':
            deleteTransaction(pendingDeleteId, false);
            break;
        case 'delete-restore':
            deleteTransaction(pendingDeleteId, true);
            break;
    }

    if (action) closePopup();
});

// Klik area gelap di luar kotak popup menutup popup
popup.addEventListener('click', (event) => {
    if (event.target === popup) closePopup();
});

// Keyboard: Escape menutup popup, Tab dikunci agar fokus tetap di dalam popup
document.addEventListener('keydown', (event) => {
    if (!popup.classList.contains('active')) return;

    if (event.key === 'Escape') {
        closePopup();
    } else if (event.key === 'Tab') {
        const buttons = popupBox.querySelectorAll('button');
        const first = buttons[0];
        const last = buttons[buttons.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }
});

// Hitung ulang animasi teks saat ukuran layar berubah (dengan debounce)
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(checkTextOverflow, RESIZE_DEBOUNCE_MS);
});

document.fonts.ready.then(checkTextOverflow);

/* ===== Inisialisasi ===== */
loadData();
setTransactionType('expense');
setActiveFilter('all');
render();