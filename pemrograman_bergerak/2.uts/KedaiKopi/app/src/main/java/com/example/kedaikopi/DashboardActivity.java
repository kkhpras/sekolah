package com.example.kedaikopi;

import android.content.Intent;
import android.os.Bundle;
import android.view.MenuItem;
import android.view.View;
import android.widget.Button;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.fragment.app.Fragment;

import com.google.android.material.bottomnavigation.BottomNavigationView;

/**
 * ACTIVITY 4: DASHBOARD
 * Halaman utama setelah login. Isinya:
 * - Nama pengguna yang login + statusnya (ditampilkan di fragment Beranda).
 * - 3 menu bawah (Beranda, Promo, Profil) yang masing-masing
 *   ditampilkan lewat Fragment.
 * - Tombol Logout untuk kembali ke halaman Login.
 */
public class DashboardActivity extends AppCompatActivity {

    private String username; // nama pengguna yang login
    private String status;   // Admin atau User

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_dashboard);

        // Ambil username & status yang dikirim dari halaman Login.
        username = getIntent().getStringExtra("username");
        status = getIntent().getStringExtra("status");
        if (username == null) username = "pengguna";
        if (status == null) status = "User";

        // Tombol LOGOUT: kembali ke halaman Login.
        Button btnLogout = findViewById(R.id.btnLogout);
        btnLogout.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Toast.makeText(DashboardActivity.this,
                        "Anda berhasil logout", Toast.LENGTH_SHORT).show();
                Intent intent = new Intent(DashboardActivity.this, LoginActivity.class);
                startActivity(intent);
                finish(); // tutup Dashboard agar tidak bisa dibuka lewat tombol Back
            }
        });

        BottomNavigationView bottomNav = findViewById(R.id.bottomNav);

        // Saat aplikasi dibuka, tampilkan menu Beranda lebih dulu.
        if (savedInstanceState == null) {
            getSupportFragmentManager().beginTransaction()
                    .replace(R.id.fragment_container,
                            BerandaFragment.newInstance(username, status))
                    .commit();
        }

        // Saat menu bawah diklik, ganti isi container dengan fragment yang dipilih.
        bottomNav.setOnItemSelectedListener(new BottomNavigationView.OnItemSelectedListener() {
            @Override
            public boolean onNavigationItemSelected(MenuItem item) {
                Fragment fragment = null;

                if (item.getItemId() == R.id.menu_beranda) {
                    fragment = BerandaFragment.newInstance(username, status);
                } else if (item.getItemId() == R.id.menu_promo) {
                    fragment = PromoFragment.newInstance();
                } else if (item.getItemId() == R.id.menu_profil) {
                    fragment = ProfilFragment.newInstance(username, status);
                }

                if (fragment != null) {
                    getSupportFragmentManager().beginTransaction()
                            .replace(R.id.fragment_container, fragment)
                            .commit();
                    return true; // true = menu berhasil ditangani
                }
                return false;
            }
        });
    }
}
