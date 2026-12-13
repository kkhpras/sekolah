package com.example.kedaikopi;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;

/**
 * FRAGMENT 3: PROFIL (menu bawah ketiga)
 * Menampilkan informasi akun: nama pengguna, status, dan hak aksesnya.
 */
public class ProfilFragment extends Fragment {

    private String username;
    private String status;

    public static ProfilFragment newInstance(String username, String status) {
        ProfilFragment fragment = new ProfilFragment();
        Bundle data = new Bundle();
        data.putString("username", username);
        data.putString("status", status);
        fragment.setArguments(data);
        return fragment;
    }

    @Override
    public void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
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
        View view = inflater.inflate(R.layout.fragment_profil, container, false);

        TextView tvNama = view.findViewById(R.id.tvNamaProfil);
        TextView tvStatusChip = view.findViewById(R.id.tvStatusProfil);
        TextView tvUsernameValue = view.findViewById(R.id.tvUsernameValue);
        TextView tvStatusValue = view.findViewById(R.id.tvStatusValue);
        TextView tvAksesValue = view.findViewById(R.id.tvAksesValue);

        tvNama.setText(username == null ? "pengguna" : username);
        tvUsernameValue.setText(username == null ? "-" : username);

        // true jika yang login memilih status Admin.
        boolean admin = "Admin".equals(status);

        if (admin) {
            tvStatusChip.setText("Admin");
            tvStatusChip.setBackgroundResource(R.drawable.bg_chip_admin);
            tvStatusChip.setTextColor(0xFFFFFFFF);
            tvStatusValue.setText("Admin");
            tvAksesValue.setText("Penuh");
        } else {
            tvStatusChip.setText("User");
            tvStatusChip.setBackgroundResource(R.drawable.bg_chip_user);
            tvStatusChip.setTextColor(0xFF5A4326);
            tvStatusValue.setText("User");
            tvAksesValue.setText("Terbatas");
        }

        return view;
    }
}
