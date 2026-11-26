let saldo = {
    total: 0,
    pemasukan: 0,
    pengeluaran: 0
};
let dataList = [];

const inputPengeluaranBtn = document.getElementById('input-pengeluaran-btn');
const inputPemasukanBtn = document.getElementById('input-pemasukan-btn');
const searchInput = document.getElementById('search-input');
const saveBtn = document.getElementById('save');

const riwayatSemuaBtn = document.getElementById('riwayat-semua-btn');
const riwayatPemasukanBtn = document.getElementById('riwayat-pemasukan-btn');
const riwayatPengeluaranBtn = document.getElementById('riwayat-pengeluaran-btn');

const resetBtn = document.getElementById('reset-button');

const nominalInput = document.getElementById('nominal-input');
const keteranganInput = document.getElementById('keterangan-input');
const kategoriInput = document.getElementById('kategori-input');
const dateInput = document.getElementById('date-input');

const saldoTotal = document.getElementById('saldo-total');
const saldoPemasukan = document.getElementById('saldo-pemasukan');
const saldoPengeluaran = document.getElementById('saldo-pengeluaran');
const riwayatList = document.getElementById('riwayat-list');
const transactionCount = document.getElementById('transaction-count');
const popup = document.getElementById('popup');
const popupBox = document.getElementById('popup-box');

const resetPopupContent = `
    <h3>Reset Saldo dan Riwayat</h3>
    <p>Anda yakin ingin mereset saldo dan riwayat transaksi?</p>
    <button class="popup-confirm-btn" onclick="confirmReset()">Ya, Reset</button>
    <button class="popup-close-btn" onclick="closePopup()">Batal</button>
`;

const saveAlertPopupContent = `
    <h3>Data Tidak Valid</h3>
    <p>Nominal harus berupa angka dan lebih besar dari 0.</p>
    <button class="popup-close-btn" onclick="closePopup()">Tutup</button>
`;

inputPengeluaranBtn.classList.add('active');
riwayatSemuaBtn.classList.add('active');

inputPengeluaranBtn.addEventListener('click', () => {
    inputPemasukanBtn.classList.remove("active");
    inputPengeluaranBtn.classList.add("active");
});

inputPemasukanBtn.addEventListener('click', () => {
    inputPemasukanBtn.classList.add("active");
    inputPengeluaranBtn.classList.remove("active");
});

saveBtn.addEventListener('click', () => {
    hitungSaldo();
    nominalInput.value = '';
    keteranganInput.value = '';
});

riwayatSemuaBtn.addEventListener('click', () => {
    riwayatSemuaBtn.classList.add('active');
    riwayatPemasukanBtn.classList.remove('active');
    riwayatPengeluaranBtn.classList.remove('active');
    render();
});

riwayatPemasukanBtn.addEventListener('click', () => {
    riwayatSemuaBtn.classList.remove('active');
    riwayatPemasukanBtn.classList.add('active');
    riwayatPengeluaranBtn.classList.remove('active');
    render(dataList.filter(item => item.tipe === 'pemasukan'));
});

riwayatPengeluaranBtn.addEventListener('click', () => {
    riwayatSemuaBtn.classList.remove('active');
    riwayatPemasukanBtn.classList.remove('active');
    riwayatPengeluaranBtn.classList.add('active');
    render(dataList.filter(item => item.tipe === 'pengeluaran'));
});

searchInput.addEventListener('input', () => {
    const kataKunci = searchInput.value.toLowerCase();

    const hasil = dataList.filter(item => 
        item.keterangan.toLowerCase().includes(kataKunci) ||
        item.kategori.toLowerCase().includes(kataKunci)
    );
    
    render(hasil);
});

resetBtn.addEventListener('click', () => {
    openPopup(resetPopupContent);
});

function hitungSaldo() {
    let saveData = {
        nominal: Number(nominalInput.value),
        keterangan: keteranganInput.value ? keteranganInput.value : "Tidak ada keterangan",
        kategori: kategoriInput.value ? kategoriInput.value : "Lainnya",
        tanggal: dateInput.value ? dateInput.value : new Date().toISOString().split('T')[0],
        tipe: ""
    };

    if (saveData.nominal <= 0) {
        openPopup(saveAlertPopupContent);
    } else {
        if (inputPengeluaranBtn.classList.contains('active')) {
            saveData.tipe = 'pengeluaran';
            saldo.total -= saveData.nominal;
            saldo.pengeluaran += saveData.nominal;
            dataList.push(saveData);
        } else if (inputPemasukanBtn.classList.contains('active')) {
            saveData.tipe = 'pemasukan';
            saldo.total += saveData.nominal;
            saldo.pemasukan += saveData.nominal;
            dataList.push(saveData);
        }

        renderActiveTab();
    }
}

function renderActiveTab() {
    if (riwayatPemasukanBtn.classList.contains('active')) {
        render(dataList.filter(item => item.tipe === 'pemasukan'));
    } else if (riwayatPengeluaranBtn.classList.contains('active')) {
        render(dataList.filter(item => item.tipe === 'pengeluaran'));
    } else {
        render();
    }
}

function openPopup(content) {
    popupBox.innerHTML = content;
    popup.classList.add('active');
}

function openPopupList(index) {
    const deleteRiwayatPopupContent = `
        <h3>Hapus Riwayat Transaksi</h3>
        <p>Anda yakin ingin menghapus riwayat transaksi ini?</p>
        <button class="popup-confirm-btn" onclick="deleteRiwayat(${index})">Ya, Hanya hapus riwayat</button>
        <button class="popup-confirm-btn" onclick="deleteRiwayatWithSaldo(${index})">Ya, Hapus dan kembalikan Saldo</button>
        <button class="popup-close-btn" onclick="closePopup()">Batal</button>
    `;

    popupBox.innerHTML = deleteRiwayatPopupContent;
    popup.classList.add('active');
}

function closePopup() {
    popup.classList.remove('active');
    popupBox.innerHTML = '';
}

function confirmReset() {
    resetData();
    closePopup();
}

function render(data = dataList) {
    saldoTotal.textContent = `Rp ${saldo.total.toLocaleString('id-ID')}`;
    saldoPengeluaran.textContent = `Rp ${saldo.pengeluaran.toLocaleString('id-ID')}`;
    saldoPemasukan.textContent = `Rp ${saldo.pemasukan.toLocaleString('id-ID')}`;

    riwayatList.innerHTML = '';
    data.forEach((item) => {
        const realIndex = dataList.indexOf(item);
        const listItem = document.createElement('li');
        listItem.className = item.tipe === 'pemasukan' ? 'income' : 'expense';
        listItem.innerHTML = `
            <div class="riwayat-card">
                <div class="card-info">
                    <span class="card-title">
                        ${item.keterangan}
                    </span>
                    <div>
                        <span class="description">
                            ${item.kategori}
                        </span>
                        <span class="description">
                            |
                        </span>
                        <span class="description">
                            ${item.tanggal}
                        </span>
                    </div>
                </div>

                <div class="nominal-container">
                    <span class="saldo">
                        Rp ${item.nominal.toLocaleString('id-ID')}
                    </span>
                    <button onclick="openPopupList(${realIndex})" class="delete-btn"><i class="fa-solid fa-trash"></i></button>
                </div>
            </div>
        `;

        riwayatList.prepend(listItem);
    });

    cekTeksOverflow();

    transactionCount.textContent = `${data.length} Transaksi tercatat`;
}

function deleteRiwayat(index) {
    dataList.splice(index, 1);
    popup.classList.remove('active');
    renderActiveTab();
}

function deleteRiwayatWithSaldo(index) {
    const item = dataList[index];
    if (item.tipe === 'pemasukan') {
        saldo.total -= item.nominal;
        saldo.pemasukan -= item.nominal;
    } else {
        saldo.total += item.nominal;
        saldo.pengeluaran -= item.nominal;
    }
    dataList.splice(index, 1);
    popup.classList.remove('active');
    renderActiveTab();
}

function resetData() {
    saldo.total = 0;
    saldo.pemasukan = 0;
    saldo.pengeluaran = 0;
    dataList = [];
    renderActiveTab();
}

function cekTeksOverflow() {
    const semuaBox = document.querySelectorAll('.saldo');

    semuaBox.forEach(box => {
        let teks = box.querySelector('.teks-gerak');
        if (!teks) {
            teks = document.createElement('span');
            teks.className = 'teks-gerak';
            teks.innerHTML = box.innerHTML;
            box.innerHTML = '';
            box.appendChild(teks);
        }

        teks.classList.remove('marquee-text-bounce');

        const style = window.getComputedStyle(box);
        const paddingX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
        const lebarKotak = box.clientWidth - paddingX;
        const lebarTeks = teks.getBoundingClientRect().width;

        const sisaLebar = lebarTeks - lebarKotak;

        if (sisaLebar > 0) {
            teks.style.setProperty('--jarak-geser', `-${sisaLebar + 4}px`);
            teks.classList.add('marquee-text-bounce');
        }
    });
}

document.fonts.ready.then(cekTeksOverflow);
window.addEventListener('resize', cekTeksOverflow);
