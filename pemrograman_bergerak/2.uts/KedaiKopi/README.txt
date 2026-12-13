============================================================
PROYEK ANDROID: KEDAI KOPI (Kedai Kopi)
============================================================
Syarat:
- Android Studio Hedgehog (2023.1.1) atau lebih baru.
- SDK Android API 34 (Android 14) - bisa diunduh lewat
  Tools > SDK Manager jika belum ada.

Cara membuka proyek:
1. Buka Android Studio.
2. Klik File > Open... lalu pilih folder "KedaiKopi" ini
   (folder yang berisi file settings.gradle).
3. Tunggu proses "Gradle Sync" selesai (mengunduh library otomatis).
4. Klik tombol Run (segitiga hijau) untuk menjalankan
   di emulator atau HP sungguhan.

Akun login:
- Username: andi
- Password: 1234
- Status: pilih Admin atau User lewat Spinner.

Jika Gradle Sync gagal / versi Android Studio lama:
1. Buat proyek baru: File > New > New Project > Empty Views Activity.
2. Set Name = KedaiKopi, Package name = com.example.kedaikopi,
   Language = Java, Minimum SDK = API 24.
3. Setelah proyek baru terbuka, salin SEMUA isi folder
   app/src/main dari proyek ini ke proyek baru Anda
   (timpa/tambahkan), lalu samakan isi app/build.gradle.
