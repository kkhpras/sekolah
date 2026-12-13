package com.example.kedaikopi;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

/**
 * ACTIVITY 2: LOGIN
 * Punya 3 inputan: username, password, dan status (Spinner: Admin / User).
 * Jika data cocok, pengguna dibawa ke Dashboard
 * dengan membawa "username" dan "status" yang dipilih.
 */
public class LoginActivity extends AppCompatActivity {

    // Akun yang dinyatakan benar (sesuai ketentuan tugas,
    // silakan ganti sesuai kebutuhan).
    private static final String USERNAME_BENAR = "kukuh";
    private static final String PASSWORD_BENAR = "1234";

    private EditText etUsername, etPassword;
    private Spinner spStatus;
    private TextView tvKeRegister;

    // Nilai awal status (otomatis diperbarui saat Spinner dipilih).
    private String statusDipilih = "Admin";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_login);

        // 1. Hubungkan variabel Java dengan komponen di file XML (findViewById).
        etUsername = findViewById(R.id.etUsername);
        etPassword = findViewById(R.id.etPassword);
        spStatus = findViewById(R.id.spStatus);
        tvKeRegister = findViewById(R.id.tvKeRegister);
        Button btnLogin = findViewById(R.id.btnLogin);
        Button btnReset = findViewById(R.id.btnReset);

        // 2. Isi Spinner dengan 2 pilihan: Admin dan User.
        ArrayAdapter<String> adapter = new ArrayAdapter<String>(
                this,                                   // konteks activity ini
                android.R.layout.simple_spinner_item,  // tampilan item terpilih
                new String[]{"Admin", "User"}) {       // isi pilihannya
            @Override
            public View getView(int position, View convertView, android.view.ViewGroup parent) {
                return colorStatusText(super.getView(position, convertView, parent));
            }

            @Override
            public View getDropDownView(int position, View convertView, android.view.ViewGroup parent) {
                return colorStatusText(super.getDropDownView(position, convertView, parent));
            }
        };
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spStatus.setAdapter(adapter);

        // 3. Setiap kali item Spinner dipilih, simpan nilainya di variabel.
        spStatus.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
                statusDipilih = parent.getItemAtPosition(position).toString();
            }

            @Override
            public void onNothingSelected(AdapterView<?> parent) {
                // tidak ada aksi jika tidak memilih apa pun
            }
        });

        // 4. Tombol LOGIN: periksa username, password, lalu buka Dashboard.
        btnLogin.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                String username = etUsername.getText().toString().trim();
                String password = etPassword.getText().toString().trim();

                if (username.isEmpty() || password.isEmpty()) {
                    // Masih ada isian yang kosong.
                    Toast.makeText(LoginActivity.this,
                            "Username dan password harus diisi!",
                            Toast.LENGTH_SHORT).show();
                } else if (username.equals(USERNAME_BENAR) && password.equals(PASSWORD_BENAR)) {
                    // Data benar: pindah ke Dashboard sambil membawa username + status.
                    Intent intent = new Intent(LoginActivity.this, DashboardActivity.class);
                    intent.putExtra("username", username);
                    intent.putExtra("status", statusDipilih);
                    startActivity(intent);
                    finish(); // tutup Login agar tidak kembali dengan tombol Back
                } else {
                    // Data salah: tampilkan pesan singkat (Toast).
                    Toast.makeText(LoginActivity.this,
                            "Username atau password salah!",
                            Toast.LENGTH_SHORT).show();
                }
            }
        });

        // 5. Tombol RESET: kosongkan semua isian.
        btnReset.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                etUsername.setText("");
                etPassword.setText("");
                spStatus.setSelection(0); // kembali ke pilihan pertama (Admin)
            }
        });

        // 6. Teks "Belum punya akun? Buat disini" -> buka halaman Register.
        tvKeRegister.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(LoginActivity.this, RegisterActivity.class);
                startActivity(intent);
            }
        });
    }

    private View colorStatusText(View view) {
        ((TextView) view).setTextColor(getColor(R.color.brown_dark));
        return view;
    }
}
