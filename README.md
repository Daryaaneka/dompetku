# DompetKu 💰

**Personal Finance & Expense Tracker**

DompetKu adalah aplikasi pencatat keuangan pribadi berbasis web yang membantu pengguna mengelola pemasukan, pengeluaran, dan saldo secara sederhana. Dengan antarmuka yang minimalis, DompetKu memungkinkan pengguna mencatat transaksi, memantau kondisi keuangan, dan melihat riwayat aktivitas keuangan dalam satu tempat.

## 🌐 Live Demo

Coba aplikasi DompetKu secara langsung melalui link berikut:

🔗 [DompetKu — Live Demo](https://daryaaneka.github.io/dompetku/)

## ✨ Fitur

- **Dashboard Keuangan** — Menampilkan saldo total, total pemasukan, total pengeluaran, dan jumlah transaksi.
- **Pencatatan Transaksi** — Tambahkan transaksi pemasukan maupun pengeluaran dengan nominal, keterangan, kategori, dan tanggal.
- **Kategori Transaksi** — Pengelompokan transaksi berdasarkan kategori keuangan.
- **Riwayat Transaksi** — Menampilkan daftar transaksi yang telah dicatat.
- **Filter Transaksi** — Saring riwayat berdasarkan semua transaksi, pemasukan, atau pengeluaran.
- **Pencarian Transaksi** — Cari transaksi berdasarkan keterangan atau kategori.
- **Manajemen Riwayat** — Hapus transaksi dengan pilihan untuk mengembalikan saldo atau hanya menghapus riwayat.
- **Reset Data** — Hapus seluruh saldo dan riwayat transaksi.
- **Dark Mode** — Pilihan tema terang dan gelap yang tersimpan secara otomatis.
- **Penyimpanan Lokal** — Data transaksi disimpan di browser menggunakan Local Storage.

## 🖥️ Teknologi

| Teknologi | Penggunaan |
|---|---|
| HTML5 | Struktur halaman web |
| CSS3 | Styling dan layout responsif |
| JavaScript | Logika aplikasi dan pengelolaan transaksi |
| Local Storage | Penyimpanan data di browser |
| Font Awesome | Ikon antarmuka |

## 📂 Struktur Project

```text
DompetKu/
├── index.html
├── about.html
├── css/
│   ├── style.css
│   └── about.css
├── js/
│   ├── script.js
│   └── theme.js
└── README.md
```

## 🚀 Cara Menjalankan

DompetKu merupakan aplikasi web statis yang tidak memerlukan backend atau instalasi package tambahan.

1. Clone repository:

   ```bash
   git clone https://github.com/username/dompetku.git
   ```

2. Masuk ke direktori project:

   ```bash
   cd dompetku
   ```

3. Buka file `index.html` melalui browser.

   Disarankan menggunakan ekstensi **Live Server** di Visual Studio Code untuk menjalankan aplikasi melalui local development server.

## 📖 Cara Menggunakan

1. Buka halaman utama DompetKu.
2. Pilih jenis transaksi: **Pemasukan** atau **Pengeluaran**.
3. Masukkan nominal transaksi.
4. Isi keterangan transaksi.
5. Pilih kategori yang sesuai.
6. Tentukan tanggal transaksi.
7. Klik **Simpan Transaksi**.
8. Pantau saldo dan riwayat transaksi melalui dashboard.

Transaksi yang telah dicatat dapat dicari, difilter, atau dihapus melalui bagian Riwayat Transaksi.

## 💾 Penyimpanan Data

DompetKu menggunakan browser **Local Storage** untuk menyimpan data keuangan secara lokal.

- Data tersimpan pada browser dan perangkat yang digunakan.
- Data tidak dikirim ke server aplikasi.
- Data tetap tersedia setelah halaman ditutup dan dibuka kembali, selama penyimpanan browser tidak dihapus.
- Menghapus data browser atau menggunakan browser/perangkat lain dapat menyebabkan data tidak tersedia.

**Catatan:** DompetKu saat ini belum menggunakan sistem akun, login, atau sinkronisasi cloud.

## 🛣️ Roadmap

Beberapa fitur yang direncanakan untuk pengembangan berikutnya:

- [ ] Grafik pengeluaran berdasarkan kategori.
- [ ] Anggaran bulanan.
- [ ] Filter transaksi berdasarkan rentang tanggal.
- [ ] Kustomisasi kategori transaksi.
- [ ] Manajemen akun keuangan.
- [ ] Login menggunakan Google.
- [ ] Ekspor riwayat transaksi ke CSV.

## 🔒 Privasi

DompetKu dirancang untuk menyimpan data transaksi secara lokal di browser pengguna. Aplikasi ini tidak menggunakan server untuk menyimpan data keuangan pada versi saat ini.

Tetap disarankan untuk tidak menggunakan DompetKu sebagai satu-satunya tempat penyimpanan catatan keuangan penting.

## 📄 Lisensi

Project ini dibuat untuk pembelajaran dan pengembangan aplikasi web personal.

---

**DompetKu — Kelola uangmu, pahami keuanganmu.**
