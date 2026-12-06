package com.example.hitungbmi;

import android.content.res.ColorStateList;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import java.util.Locale;

/**
 * HasilActivity = HALAMAN 2 (halaman hasil).
 * Menerima data dari MainActivity lewat Intent, lalu menampilkannya.
 *
 * Materi dasar yang dipraktikkan di file ini:
 * 1. Mengambil data Intent : getStringExtra / getDoubleExtra.
 * 2. Percabangan if-else  : menentukan kategori BMI (klasifikasi WHO).
 * 3. Mengubah tampilan    : setText, setTextColor, setBackgroundTintList.
 * 4. finish()             : menutup halaman dan kembali ke halaman sebelumnya.
 */
public class HasilActivity extends AppCompatActivity {

    // Deklarasi semua TextView dan Button yang ada di halaman hasil.
    private TextView tvSapaan;
    private TextView tvBMI;
    private TextView tvKategori;
    private TextView tvIdeal;
    private TextView tvSaran;
    private TextView tvNama;
    private TextView tvBerat;
    private TextView tvTinggi;
    private Button btnHitungLagi;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_hasil);

        // 1) Menghubungkan variabel dengan komponen di activity_hasil.xml.
        tvSapaan = findViewById(R.id.tvSapaan);
        tvBMI = findViewById(R.id.tvBMI);
        tvKategori = findViewById(R.id.tvKategori);
        tvIdeal = findViewById(R.id.tvIdeal);
        tvSaran = findViewById(R.id.tvSaran);
        tvNama = findViewById(R.id.tvNama);
        tvBerat = findViewById(R.id.tvBerat);
        tvTinggi = findViewById(R.id.tvTinggi);
        btnHitungLagi = findViewById(R.id.btnHitungLagi);

        // 2) MENGAMBIL DATA dari Intent yang dikirim MainActivity.
        //    Nama key ("nama", "berat", dst.) harus SAMA PERSIS dengan yang dikirim.
        String nama = getIntent().getStringExtra("nama");
        double berat = getIntent().getDoubleExtra("berat", 0);
        double tinggi = getIntent().getDoubleExtra("tinggi", 0);
        double bmi = getIntent().getDoubleExtra("bmi", 0);

        // 3) Menampilkan sapaan dan angka BMI (dibulatkan 1 angka di belakang koma).
        //    Locale.getDefault() membuat format angka sesuai pengaturan HP
        //    (di Indonesia pemisah desimalnya tanda koma, misal 24,2).
        tvSapaan.setText("Halo, " + nama + "!");
        tvBMI.setText(String.format(Locale.getDefault(), "%.1f", bmi));

        // 4) PERCABANGAN: menentukan kategori, warna, dan saran sesuai nilai BMI.
        //    Acuan klasifikasi BMI menurut WHO (World Health Organization).
        String kategori;
        String saran;
        int warna;

        if (bmi < 18.5) {
            kategori = "KURUS";
            saran = "Berat badanmu berada di bawah normal. Perbanyak asupan makanan "
                    + "bergizi dengan kalori dan protein yang cukup, serta latihan "
                    + "beban secara teratur untuk menambah massa otot.";
            warna = Color.parseColor("#FB8C00");
        } else if (bmi < 25.0) {
            kategori = "NORMAL";
            saran = "Bagus! Berat badanmu termasuk ideal. Pertahankan pola makan "
                    + "seimbang, minum air putih yang cukup, dan tetap aktif "
                    + "bergerak sekitar 30 menit setiap hari.";
            warna = Color.parseColor("#43A047");
        } else if (bmi < 30.0) {
            kategori = "GEMUK";
            saran = "Berat badanmu melebihi batas normal. Kurangi makanan manis "
                    + "dan berlemak, perbanyak sayur serta buah, dan biasakan "
                    + "olahraga aerobik seperti jalan cepat atau bersepeda.";
            warna = Color.parseColor("#F4511E");
        } else {
            kategori = "OBESITAS";
            saran = "Nilai BMImu termasuk kategori obesitas. Sebaiknya lakukan "
                    + "konsultasi dengan dokter atau ahli gizi agar program "
                    + "penurunan berat badan berjalan dengan aman dan terukur.";
            warna = Color.parseColor("#E53935");
        }

        // 5) Menerapkan kategori ke tampilan.
        //    Teks badge, warna dasar badge, dan warna angka BMI disesuaikan.
        tvKategori.setText(kategori);
        tvKategori.setBackgroundTintList(ColorStateList.valueOf(warna));
        tvBMI.setTextColor(warna);
        tvSaran.setText(saran);

        // 6) Menghitung rentang berat ideal (BMI 18,5 - 24,9) untuk tinggi sama.
        //    Caranya: batas BMI dikali kuadrat tinggi dalam meter.
        double tinggiMeter = tinggi / 100.0;
        double idealMin = 18.5 * tinggiMeter * tinggiMeter;
        double idealMax = 24.9 * tinggiMeter * tinggiMeter;
        tvIdeal.setText(String.format(Locale.getDefault(),
                "Berat ideal untuk tinggimu: %.1f - %.1f kg", idealMin, idealMax));

        // 7) Menampilkan ulang data yang tadi dimasukkan pengguna.
        tvNama.setText(nama);
        tvBerat.setText(String.format(Locale.getDefault(), "%.1f kg", berat));
        tvTinggi.setText(String.format(Locale.getDefault(), "%.0f cm", tinggi));

        // 8) Tombol "Hitung Lagi": cukup tutup halaman hasil,
        //    maka otomatis kembali ke halaman input (input masih terisi).
        btnHitungLagi.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                finish();
            }
        });
    }
}
