package com.example.kedaikopi;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;

/**
 * FRAGMENT 2: PROMO (menu bawah kedua)
 * Menampilkan daftar promo yang sedang berjalan di kedai kopi.
 * Isinya masih statis (contoh) karena tugas hanya meminta tampilan.
 */
public class PromoFragment extends Fragment {

    // Fragment ini tidak membawa data, jadi newInstance() cukup seperti ini.
    public static PromoFragment newInstance() {
        return new PromoFragment();
    }

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater,
                             @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        // Tidak ada logika khusus, cukup tampilkan layoutnya.
        return inflater.inflate(R.layout.fragment_promo, container, false);
    }
}
