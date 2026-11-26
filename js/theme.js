/* =========================================================
   DompetKu - Tema terang/gelap (dipakai semua halaman)
   Dimuat di <head> agar tema terpasang sebelum halaman tampil
   ========================================================= */

(() => {
    const THEME_KEY = 'dompetku-theme';
    const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

    // Pilihan tersimpan ('light' | 'dark'), atau null jika belum pernah memilih
    function getSavedTheme() {
        try {
            const saved = localStorage.getItem(THEME_KEY);
            return saved === 'dark' || saved === 'light' ? saved : null;
        } catch {
            return null; // Storage diblokir (mis. mode privat tertentu)
        }
    }

    function saveTheme(theme) {
        try {
            localStorage.setItem(THEME_KEY, theme);
        } catch {
            // Gagal simpan tidak apa-apa, tema tetap berlaku di halaman ini
        }
    }

    // Tanpa pilihan tersimpan, ikuti pengaturan tema sistem
    function getPreferredTheme() {
        return getSavedTheme() ?? (darkQuery.matches ? 'dark' : 'light');
    }

    // Pasang class "dark" di <html> dan sinkronkan status tombol
    function applyTheme(theme) {
        document.documentElement.classList.toggle('dark', theme === 'dark');

        const toggleBtn = document.getElementById('theme-toggle-btn');
        if (toggleBtn) toggleBtn.setAttribute('aria-pressed', String(theme === 'dark'));
    }

    // Terapkan segera (sebelum DOM selesai dimuat) agar layar tidak berkedip
    applyTheme(getPreferredTheme());

    document.addEventListener('DOMContentLoaded', () => {
        // Tombol baru ada di sini, jadi sinkronkan statusnya
        applyTheme(getPreferredTheme());

        const toggleBtn = document.getElementById('theme-toggle-btn');
        if (!toggleBtn) return;

        toggleBtn.addEventListener('click', () => {
            const isDark = document.documentElement.classList.contains('dark');
            const nextTheme = isDark ? 'light' : 'dark';

            saveTheme(nextTheme);
            applyTheme(nextTheme);
        });
    });

    // Jika belum pernah memilih, ikuti perubahan tema sistem secara langsung
    darkQuery.addEventListener('change', () => {
        if (!getSavedTheme()) applyTheme(getPreferredTheme());
    });

    // Sinkronkan tema antar tab/halaman yang sedang terbuka
    window.addEventListener('storage', (event) => {
        if (event.key === THEME_KEY) applyTheme(getPreferredTheme());
    });
})();