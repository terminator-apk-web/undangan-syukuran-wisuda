/**
 * KONFIGURASI UNDANGAN WISUDA SEDERHANA
 * Anda dapat mengubah data di bawah ini langsung melalui file ini,
 * atau melalui menu "Masuk Admin" di bagian bawah halaman web.
 */
window.UNDANGAN_CONFIG = {
  // PIN default untuk mengakses Panel Admin (ubah sesuai keinginan)
  adminPin: "1234",

  // Foto Utama Wisudawan (ganti file assets/wisudawan.jpg atau ubah lewat Panel Admin)
  photoUrl: "assets/wisudawan.jpg",
  photoPositionY: 20, // Posisi fokus vertikal foto (0 = atas, 50 = tengah, 100 = bawah)
  photoZoom: 100,     // Skala zoom foto dalam persen (100 - 140)

  // Identitas Wisudawan
  badgeLabel: "UNDANGAN SYUKURAN WISUDA",
  graduateName: "Edwin Erolin Nanlohy",
  graduateTitle: "S.Kom.",
  university: "INSTITUT TEKNOLOGI DAN BISNIS STIKOM AMBON",

  // Kata Sambutan untuk para tamu
  greetingTitle: "Kata Sambutan",
  welcomeMessage:
    "Dengan penuh rasa syukur kepada Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dalam acara syukuran kelulusan kami. Kehadiran serta doa restu Anda merupakan kebahagiaan dan kehormatan tersendiri bagi kami.",

  // Info Singkat Acara
  eventDateLabel: "Kamis, 10 Desember 2026",
  eventTimeLabel: "17.00 – 22.00 WIT",
  venueName: "Treple A Caffe, Ambon",
  mapsUrl: "https://maps.google.com/?q=Ambon",

  // Galeri Foto Keluarga (3 foto) & Wisudawan (3 foto)
  // Bisa ditambah, diganti, atau dihapus lewat Panel Admin
  galleryPhotos: [
    {
      id: "gal-w1",
      src: "assets/wisudawan.jpg",
      category: "wisudawan",
      caption: "Potret Resmi Wisudawan"
    },
    {
      id: "gal-w2",
      src: "assets/keluarga-2.jpg",
      category: "wisudawan",
      caption: "Momen Kebahagiaan Hari Kelulusan"
    },
    {
      id: "gal-w3",
      src: "assets/wisudawan-3.jpg",
      category: "wisudawan",
      caption: "Momen Kelulusan & Kebanggaan"
    },
    {
      id: "gal-k1",
      src: "assets/keluarga-1.jpg",
      category: "keluarga",
      caption: "Kebersamaan Bersama Keluarga Tercinta"
    },
    {
      id: "gal-k2",
      src: "assets/keluarga-3.jpg",
      category: "keluarga",
      caption: "Doa & Dukungan Orang Tua"
    },
    {
      id: "gal-k3",
      src: "assets/keluarga-4.jpg",
      category: "keluarga",
      caption: "Momen Hangat Keluarga Besar"
    }
  ],

  // Opsional: URL Web App Google Apps Script agar data Hadir/Tidak Hadir
  // dari semua HP tamu terkumpul di satu Google Sheets untuk Admin.
  syncApiUrl: "https://script.google.com/macros/s/AKfycbzKil6iYsK_Zj4NOJcjvxnmJhqnGw6uJA6Smm38UecfLDbi7Sri4AtmF3-BmOuPDLqx8w/exec"
};
