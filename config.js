/**
 * KONFIGURASI UNDANGAN WISUDA SEDERHANA
 * Anda dapat mengubah data di bawah ini langsung melalui file ini,
 * atau melalui menu "Masuk Admin" di bagian bawah halaman web.
 */
window.UNDANGAN_CONFIG = {
  // PIN default untuk mengakses Panel Admin (ubah sesuai keinginan)
  adminPin: "1234",

  // Foto Utama Wisudawan
  photoUrl: "assets/foto-ikrar.jpeg",
  photoPositionY: 35, // Posisi fokus vertikal foto (0 = atas, 50 = tengah, 100 = bawah)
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

  // Galeri Foto Wisudawan & Foto Keluarga (sesuai file di folder assets/)
  galleryPhotos: [
    {
      id: "gal-w1",
      src: "assets/foto-ikrar.jpeg",
      category: "wisudawan",
      caption: "Pembacaan Ikrar Akademik Wisudawan"
    },
    {
      id: "gal-w2",
      src: "assets/with-icel.jpg",
      category: "wisudawan",
      caption: "Momen Kebahagiaan Hari Kelulusan"
    },
    {
      id: "gal-w3",
      src: "assets/with-dir.jpeg",
      category: "wisudawan",
      caption: "Kebersamaan di Hari Wisuda"
    },
    {
      id: "gal-k1",
      src: "assets/ortu.jpeg",
      category: "keluarga",
      caption: "Doa & Dukungan Orang Tua Tercinta"
    },
    {
      id: "gal-k2",
      src: "assets/Keluarga1.jpg",
      category: "keluarga",
      caption: "Kebersamaan Bersama Keluarga"
    },
    {
      id: "gal-k3",
      src: "assets/Keluarga2.jpg",
      category: "keluarga",
      caption: "Momen Hangat Keluarga"
    },
    {
      id: "gal-k4",
      src: "assets/Keluarga3.jpg",
      category: "keluarga",
      caption: "Foto Keluarga Besar di Hari Kelulusan"
    }
  ],

  // Opsional: URL Web App Google Apps Script agar data Hadir/Tidak Hadir
  // dari semua HP tamu terkumpul di satu Google Sheets untuk Admin.
  syncApiUrl: "https://script.googleusercontent.com/macros/echo?user_content_key=AUkAhnQQvv_DkvJGy8uzBy7QWI9uny44CTM89xx3pgoh1G7OUoVmLWKgelWyBnjnOBiAtpPpoUbcECAssHv8l9gl7QkZE5DKUScxoSP9PAIS4R4eq_-fi4nGIdPOcKEyJnvInt0kYKh_IOS8jage0UYos6t0rRRzPf7_Q30ZpYn7biNVu9J2DXwSzZ6jG7iMFA5uuVLfHodbwSBsbopb61VT5kx4cT5hQjVFRi7up_3XXPrJk9kWMfShKVBhG_EbTqVlEU_letwRfknpicdb4GQPHihUt8Nabw&lib=MA_RWx-R-TVx-_Nj3n6Rf9Csu0wICCFJa"
};
