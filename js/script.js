let saldo = {
    total: 0,
    pemasukan: 0,
    pengeluaran: 0
};
let riwayatData = [];

// Button
const inputPengeluaranBtn = document.getElementById('input-pengeluaran-btn');
const inputPemasukanBtn = document.getElementById('input-pemasukan-btn');
const saveBtn = document.getElementById('save');

// Input
const nominalInput = document.getElementById('nominal-input');
const keteranganInput = document.getElementById('keterangan-input');
const kategoriInput = document.getElementById('kategori-input');
const dateInput = document.getElementById('date-input');

// Tampilan
const saldoTotal = document.getElementById('saldo-total');
const saldoPemasukan = document.getElementById('saldo-pemasukan');
const saldoPengeluaran = document.getElementById('saldo-pengeluaran');


// MAIN
inputPengeluaranBtn.classList.add('active');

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

function hitungSaldo() {
    let saveData = {
        nominal: Number(nominalInput.value),
        keterangan: keteranganInput.value,
        kategori: kategoriInput.value,
        tanggal: dateInput.value,
        tipe: ""
    };

    if (inputPengeluaranBtn.classList.contains('active')) {
        saveData.tipe = 'pengeluaran';
        saldo.total -= saveData.nominal;
        saldo.pengeluaran += saveData.nominal;
        riwayatData.push(saveData);
    } else if (inputPemasukanBtn.classList.contains('active')) {
        saveData.tipe = 'pengeluaran';
        saldo.total += saveData.nominal;
        saldo.pemasukan += saveData.nominal;
        riwayatData.push(saveData);
    };

    render()

    console.log(saldo);
    console.log (riwayatData);
};

function render() {
    saldoTotal.textContent = `Rp ${saldo.total.toLocaleString('id-ID')}`
    saldoPengeluaran.textContent = `Rp ${saldo.pengeluaran.toLocaleString('id-ID')}`
    saldoPemasukan.textContent = `Rp ${saldo.pemasukan.toLocaleString('id-ID')}`
}