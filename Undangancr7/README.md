# Undangan Syukuran Wisuda Digital (Mobile-First & Siap GitHub Pages)

Undangan wisuda berbasis HTML/CSS/JS dengan tampilan elegan **Midnight Navy & Champagne Gold**, responsif di HP, tablet, dan desktop, lengkap dengan **Galeri 3 Foto Keluarga & 3 Foto Wisudawan**, **Kata Sambutan**, **Konfirmasi Hadir / Tidak Hadir**, dan **Panel Admin**.

## Fitur Utama
1. **Tampilan Tamu (Simpel & Fokus)**:
   - Sapaan tamu otomatis via link `?to=Nama+Tamu`.
   - Foto utama wisudawan, nama & gelar, kata sambutan, dan detail acara + link Google Maps.
   - **Galeri Momen**: 3 Foto Keluarga & 3 Foto Wisudawan dengan Lightbox (bisa swipe di HP & panah keyboard di laptop).
   - Formulir konfirmasi **Nama** dan pilihan **Hadir** / **Tidak Hadir** dengan animasi selebrasi.
2. **Panel Admin (Terkunci PIN)**:
   - Klik **Masuk Admin** di bagian bawah halaman (PIN default: `1234`).
   - **Daftar Hadir**: Lihat jumlah Total, Hadir, Tidak Hadir, cari nama, hapus entri, dan **Download CSV**.
   - **Foto & Sambutan**: Edit foto utama wisudawan (posisi & zoom), kata sambutan, dan detail acara.
   - **Galeri Foto**: Tambah, ganti, edit keterangan, atau hapus foto keluarga & wisudawan.
   - **Link & Keamanan**: Buat link undangan per tamu + kirim WhatsApp, ubah PIN, dan atur sinkronisasi online.

## Cara Upload ke GitHub Pages & Sinkronisasi Semua HP Tamu
1. Buka Google Sheets baru, beri nama sheet pertama `RSVP`, lalu isi baris 1 dengan:
   `id` | `name` | `status` | `createdAt`
2. Klik **Extensions > Apps Script**, tempel isi file `google-apps-script.gs`, lalu **Deploy > New deployment > Web app** (*Execute as: Me*, *Who has access: Anyone*).
3. Salin Web App URL dan tempel ke baris `syncApiUrl` di dalam `config.js`.
4. Simpan foto terbaik Anda ke folder `assets/` dan sesuaikan data di `config.js`, lalu upload/push seluruh folder ke repository GitHub dan aktifkan **Settings > Pages**.
