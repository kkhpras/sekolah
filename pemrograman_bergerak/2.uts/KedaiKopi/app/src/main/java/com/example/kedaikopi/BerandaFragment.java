package com.example.kedaikopi;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;

/**
 * FRAGMENT 1: BERANDA (menu bawah pertama)
 * Menampilkan sapaan nama pengguna yang login beserta statusnya,
 * daftar fitur (semua fitur untuk Admin, sebagian untuk User),
 * dan rekomendasi menu minuman.
 */
public class BerandaFragment extends Fragment {

    private String username;
    private String status;

    /**
     * Cara sederhana membuat fragment sambil membawa data username & status.
     * Data dikemas dalam Bundle, mirip seperti Intent.putExtra di Activity.
     */
    public static BerandaFragment newInstance(String username, String status) {
        BerandaFragment fragment = new BerandaFragment();
        Bundle data = new Bundle();
        data.putString("username", username);
        data.putString("status", status);
        fragment.setArguments(data);
        return fragment;
    }

    @Override
    public void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Ambil data yang dikirim dari DashboardActivity.
        if (getArguments() != null) {
            username = getArguments().getString("username");
            status = getArguments().getString("status");
        }
    }

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater,
                             @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        // Inflate = "menempelkan" layout XML fragment ini ke layar.
        View view = inflater.inflate(R.layout.fragment_beranda, container, false);

        // Tampilkan nama pengguna dan statusnya.
        TextView tvUserName = view.findViewById(R.id.tvUserName);
        TextView tvStatus = view.findViewById(R.id.tvStatus);
        TextView tvAkses = view.findViewById(R.id.tvAkses);

        tvUserName.setText(username == null ? "pengguna" : username);

        // true jika yang login memilih status Admin.
        boolean admin = "Admin".equals(status);

        if (admin) {
            tvStatus.setText("Admin");
            tvStatus.setBackgroundResource(R.drawable.bg_chip_admin); // cokelat, teks putih
            tvStatus.setTextColor(0xFFFFFFFF);
            tvAkses.setText("Akses Penuh");
        } else {
            tvStatus.setText("User");
            tvStatus.setBackgroundResource(R.drawable.bg_chip_user); // emas, teks cokelat tua
            tvStatus.setTextColor(0xFF5A4326);
            tvAkses.setText("Akses Terbatas");
        }

        // ---- Pembatasan fitur ----
        // Jika yang login sebagai User, sembunyikan (GONE) 3 fitur khusus Admin
        // dan tampilkan catatan bahwa fitur tersebut dinonaktifkan.
        if (!admin) {
            view.findViewById(R.id.rowKelolaMenu).setVisibility(View.GONE);
            view.findViewById(R.id.rowKelolaPromo).setVisibility(View.GONE);
            view.findViewById(R.id.rowLaporan).setVisibility(View.GONE);
            view.findViewById(R.id.tvCatatanUser).setVisibility(View.VISIBLE);
        }

        // Contoh aksi sederhana saat sebuah fitur diklik: tampilkan Toast.
        pasangToastKlik(view, R.id.rowKelolaMenu, "Kelola Menu Minuman");
        pasangToastKlik(view, R.id.rowKelolaPromo, "Kelola Promo");
        pasangToastKlik(view, R.id.rowLaporan, "Laporan Penjualan");
        pasangToastKlik(view, R.id.rowNotifikasi, "Notifikasi");
        pasangToastKlik(view, R.id.rowPengaturan, "Pengaturan");
        pasangToastKlik(view, R.id.rowBantuan, "Bantuan");
        pasangToastKlik(view, R.id.rowMenu1, "Es Kopi Susu Gula Aren");
        pasangToastKlik(view, R.id.rowMenu2, "Americano Dingin");
        pasangToastKlik(view, R.id.rowMenu3, "Cappuccino");

        return view;
    }

    /** Satu tombol helper agar tidak menulis listener panjang berulang kali. */
    private void pasangToastKlik(View tampilan, int idBaris, final String nama) {
        tampilan.findViewById(idBaris).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Toast.makeText(getContext(), "Membuka: " + nama, Toast.LENGTH_SHORT).show();
            }
        });
    }
}
