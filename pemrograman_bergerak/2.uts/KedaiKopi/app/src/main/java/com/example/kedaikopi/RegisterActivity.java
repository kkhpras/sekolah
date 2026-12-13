package com.example.kedaikopi;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Spinner;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

/**
 * ACTIVITY 3: REGISTER
 * Tampilannya sama seperti Login (username, password, status).
 * Sesuai ketentuan tugas: tombol Register TIDAK memiliki aksi apa pun
 * ketika diklik. Tombol Reset tetap bisa dipakai untuk mengosongkan isian,
 * dan teks "Sudah punya akun?" mengembalikan ke halaman Login.
 */
public class RegisterActivity extends AppCompatActivity {

    private EditText etUsername, etPassword;
    private Spinner spStatus;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_register);

        // Hubungkan variabel Java dengan komponen di XML.
        etUsername = findViewById(R.id.etUsername);
        etPassword = findViewById(R.id.etPassword);
        spStatus = findViewById(R.id.spStatus);
        TextView tvKeLogin = findViewById(R.id.tvKeLogin);
        Button btnRegister = findViewById(R.id.btnRegister);
        Button btnReset = findViewById(R.id.btnReset);

        // Isi Spinner dengan 2 pilihan yang sama seperti di halaman Login.
        ArrayAdapter<String> adapter = new ArrayAdapter<>(
                this,
                android.R.layout.simple_spinner_item,
                new String[]{"Admin", "User"});
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spStatus.setAdapter(adapter);

        // Tombol REGISTER: sengaja TIDAK diberi aksi apa pun (sesuai penjelasan di soal).
        // btnRegister dibiarkan tanpa listener.
        // (Variabel tetap diambil di atas hanya untuk menunjukkan id-nya.)

        // Tombol RESET: kosongkan semua isian.
        btnReset.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                etUsername.setText("");
                etPassword.setText("");
                spStatus.setSelection(0);
            }
        });

        // Teks "Sudah punya akun? Masuk disini" -> kembali ke halaman Login.
        tvKeLogin.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(RegisterActivity.this, LoginActivity.class);
                startActivity(intent);
                finish(); // tutup Register agar tombol Back tidak membuka halaman ini lagi
            }
        });
    }
}
