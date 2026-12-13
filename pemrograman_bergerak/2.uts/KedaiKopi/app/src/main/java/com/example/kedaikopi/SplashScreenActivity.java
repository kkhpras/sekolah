package com.example.kedaikopi;

import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;

import androidx.appcompat.app.AppCompatActivity;

/**
 * ACTIVITY 1: SPLASH SCREEN
 * Layar pembuka yang tampil selama 3 detik,
 * lalu berpindah otomatis ke halaman Login.
 */
public class SplashScreenActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_splash);

        // Handler = alat untuk "menunda" sesuatu di Android.
        // postDelayed menjalankan kode di dalamnya setelah 3000 milidetik (3 detik).
        new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
            @Override
            public void run() {
                // Setelah 3 detik: buka halaman Login...
                Intent intent = new Intent(SplashScreenActivity.this, LoginActivity.class);
                startActivity(intent);

                // ...lalu tutup Splash agar tidak bisa dibuka lagi
                // dengan menekan tombol Back.
                finish();
            }
        }, 3000); // 3000 milidetik = 3 detik
    }
}
