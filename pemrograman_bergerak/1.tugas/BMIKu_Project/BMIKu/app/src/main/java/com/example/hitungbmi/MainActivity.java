package com.example.hitungbmi;

import android.content.Intent;
import android.os.Bundle;
import android.text.TextUtils;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

/**
 * MainActivity = HALAMAN 1 (halaman utama).
 * Berisi form input nama, berat badan, dan tinggi badan.
 *
 * Materi dasar yang dipraktikkan di file ini:
 * 1. Widget dasar  : EditText, Button (dihubungkan lewat findViewById).
 * 2. Event handling: OnClickListener pada tombol Hitung.
 * 3. Validasi input: if-else + Toast sebagai peringatan.
 * 4. Intent        : berpindah ke halaman hasil sambil membawa data (putExtra).
 */
public class MainActivity extends AppCompatActivity {

    // 1) Deklarasi variabel untuk setiap komponen tampilan yang akan dipakai.
    //    Variabel ini baru "terhubung" ke tampilan setelah findViewById di onCreate.
    private EditText etNama;
    private EditText etBerat;
    private EditText etTinggi;
    private Button btnHitung;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // onCreate = method pertama yang berjalan saat Activity dibuka.
        super.onCreate(savedInstanceState);

        // 2) Memasang (inflate) file layout activity_main.xml sebagai tampilan.
        setContentView(R.layout.activity_main);

        // 3) Menghubungkan variabel Java dengan komponen XML lewat android:id.
        etNama = findViewById(R.id.etNama);
        etBerat = findViewById(R.id.etBerat);
        etTinggi = findViewById(R.id.etTinggi);
        btnHitung = findViewById(R.id.btnHitung);

        // 4) EVENT HANDLING: daftarkan "pendengar klik" pada tombol.
        //    Kode di dalam onClick baru dijalankan ketika tombol ditekan pengguna.
        btnHitung.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                hitungDanKirimData();
            }
        });
    }

    /**
     * Method berisi seluruh proses tombol Hitung:
     * ambil input -> validasi -> hitung BMI -> kirim ke halaman hasil.
     */
    private void hitungDanKirimData() {

        // 5) Mengambil teks dari EditText, lalu disimpan ke variabel String.
        //    trim() membuang spasi kosong di awal/akhir kalau ada.
        String nama = etNama.getText().toString().trim();
        String beratStr = etBerat.getText().toString().trim();
        String tinggiStr = etTinggi.getText().toString().trim();

        // 6) VALIDASI 1: berat dan tinggi tidak boleh kosong.
        if (TextUtils.isEmpty(beratStr) || TextUtils.isEmpty(tinggiStr)) {
            // Toast = notifikasi kecil yang muncul sebentar di bagian bawah layar.
            Toast.makeText(this, "Berat dan tinggi wajib diisi!",
                    Toast.LENGTH_SHORT).show();

            // return = hentikan method, jangan lanjut ke perhitungan.
            return;
        }

        // 7) Mengubah teks menjadi angka desimal.
        //    Koma diganti titik terlebih dahulu karena double memakai tanda titik.
        double berat;
        double tinggi;
        try {
            berat = Double.parseDouble(beratStr.replace(',', '.'));
            tinggi = Double.parseDouble(tinggiStr.replace(',', '.'));
        } catch (NumberFormatException e) {
            // VALIDASI 2: terjadi jika teks bukan angka yang sah.
            Toast.makeText(this, "Masukkan angka yang valid!",
                    Toast.LENGTH_SHORT).show();
            return;
        }

        // 8) VALIDASI 3: angka harus lebih besar dari nol.
        if (berat <= 0 || tinggi <= 0) {
            Toast.makeText(this, "Berat dan tinggi harus lebih dari 0!",
                    Toast.LENGTH_SHORT).show();
            return;
        }

        // 9) PERHITUNGAN BMI.
        //    Tinggi diubah dari cm ke meter (dibagi 100), lalu dikuadratkan.
        double tinggiMeter = tinggi / 100.0;
        double bmi = berat / (tinggiMeter * tinggiMeter);

        // Jika nama dikosongkan, pakai panggilan yang ramah.
        if (TextUtils.isEmpty(nama)) {
            nama = "Sahabat";
        }

        // 10) INTENT: "pesan" untuk berpindah dari MainActivity ke HasilActivity.
        //     Data ikut dikirim seperti barang di dalam amplop (putExtra).
        Intent intent = new Intent(MainActivity.this, HasilActivity.class);
        intent.putExtra("nama", nama);      // data bertipe String
        intent.putExtra("berat", berat);    // data bertipe double
        intent.putExtra("tinggi", tinggi);  // data bertipe double
        intent.putExtra("bmi", bmi);        // data bertipe double

        // startActivity = jalankan perpindahan halaman sekarang.
        startActivity(intent);
    }
}
