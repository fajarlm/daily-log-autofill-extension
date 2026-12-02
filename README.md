# KejarPKL AutoFill Assistant - Chrome Extension (Manifest V3)

Ekstensi browser Chrome untuk membantu mengisi jurnal harian kegiatan PKL/Magang di portal `app.kejar.id` secara otomatis, efisien, bervariasi, terintegrasi AI, mendukung pengisian status Izin/Sakit/Libur untuk **beberapa hari sekaligus (multi-hari)**, fitur **Kegiatan Sama untuk beberapa hari**, dan hadir dengan tampilan tren **Unified Neo-Brutalism & Neo-Minimalism**.

---

## 🚀 Fitur Utama Terbaru (v1.4.0)

### 0. 📊 Tab Baru: "Import Excel" (`.xlsx` / `.xls` / `.csv` + Auto-Pagination)
- **Upload File Excel / CSV Langsung**:
  - Mendukung file `.xlsx`, `.xls`, maupun `.csv` (termasuk format template yang memiliki sheet `Identitas`, `Jurnal Kegiatan`, `Rekap Kehadiran`, dan baris contoh).
  - Membaca berbagai format tanggal secara otomatis (`YYYY-MM-DD`, `DD/MM/YYYY`, `DD-MM-YYYY`, `13 Juli 2026`, `Senin, 13 Juli 2026`, `13-Jul-26`, hingga Excel serial date).
- **Hanya Mengisi Tanggal yang Ada Kegiatannya**:
  - Baris yang tanggalnya ada tetapi kolom kegiatan kosong otomatis dilewati.
  - Kolom `Keterangan` berstatus `Izin`, `Sakit`, atau `Libur` otomatis diformat (`Izin: karena ...`, `Sakit: karena ...`).
- **Auto-Pagination (`#pagination-internship`)**:
  - Jika data di file Excel tersebar di beberapa halaman (misalnya halaman 1, 2, 3), ekstensi otomatis mengklik tombol halaman selanjutnya (`>`) dan melanjutkan pengisian hingga semua tanggal pada file selesai diproses.

### 1. 🔁 Tab "Kegiatan Sama" (Isi Jurnal yang Sama untuk Beberapa Hari)
- **Teks Sama untuk Seluruh Rentang**:
  - Pilih **Dari Tanggal** s/d **Sampai Tanggal** (misal: 3 hari atau 5 hari berturut-turut).
  - Ketik kegiatan apa saja (misal: *"Melakukan eksplorasi tema, widget, dan plugin WordPress"*).
  - Atau pilih dari *Quick Chips* populer: *Eksplorasi WordPress, Slicing Antarmuka, Pengembangan Fitur, Testing & Bugfix, Dokumentasi Teknis*.
- **Opsi Penomoran Hari (Opsional)**:
  - Tersedia centang: *"Tambahkan nomor urutan hari (contoh: 'Hari ke-1', 'Hari ke-2', dst.)"*.
  - Jika dicentang, teks otomatis diberi suffix urutan: *"Melakukan eksplorasi WordPress (Hari ke-1)"*, *(Hari ke-2)*, dst.
  - Jika tidak dicentang, seluruh tanggal terpilih diisi kalimat yang sama persis.
- **Batch Auto-Submit**:
  - Klik **"Simpan [X] Hari dengan Kegiatan Ini Sekaligus"** untuk menyimpan seluruh hari tersebut secara berurutan ke database Kejar.id.

### 2. 📝 Rentang Multi-Hari Izin, Sakit, & Libur
- **Pilih Tanggal Mulai & Selesai Sekaligus**:
  - Pada tab **"Izin / Sakit"**, kamu bisa memilih rentang beberapa hari berturut-turut (misal: *Dari Tanggal 12 Feb s/d 14 Feb*).
  - Terdapat indikator dinamis: `[X] hari dipilih`.
- **Format Otomatis Sesuai Kriteria**:
  - `Izin: karena [alasan yang diketik]`
  - `Sakit: karena [alasan yang diketik]`
  - `Libur: [keterangan libur]`
- **Quick Preset Chips**:
  - Alasan cepat: *Keperluan Keluarga, Demam & Dokter, Urus Berkas Sekolah, Wisuda Saudara, Hari Libur Nasional*, atau ketik alasan kustom kamu sendiri.
- **Batch Auto-Submit**:
  - Tombol aksi otomatis menyesuaikan jumlah hari: **"Simpan [X] Hari Izin Sekaligus"**.

### 3. 🎨 1 Tema Terpadu (Unified Neo-Brutalism & Neo-Minimalism)
- **Keseragaman Visual 1 Tema**:
  - Semua tombol aksi (Mulai Isi, Generate AI, Simpan Kegiatan Sama, Simpan Izin/Sakit, Buka Kejar.id di popup, serta tombol inline `⚡ Auto-Isi` & `📝 Izin/Sakit`) kini menggunakan **1 warna aksen signature yang sama**: **Cyber Neo-Yellow (`#ffe600`)** dan **Clean Neo-White (`#ffffff`)** dengan garis tegas hitam `2px solid #000000` dan bayangan offset tajam `3px 3px 0px #000000`.
- **Sinkronisasi Tema Realtime Antara Popup & Halaman**:
  - Popup ekstensi dan widget di halaman Kejar.id tersinkronisasi 100% menggunakan `chrome.storage.local`.
  - Mengganti tema (Neo-Light / Neo-Dark) baik dari popup maupun dari widget halaman akan langsung mengubah tampilan keduanya secara bersamaan.

### 4. 🤖 AI Generator & Filter Rentang Tanggal
- Pilih rentang tanggal awal dan akhir untuk kegiatan bervariasi.
- Tentukan topik spesifik (misal: *"Eksplorasi WordPress & Plugin WooCommerce"* atau *"Slicing antarmuka responsif Vue.js"*).
- Dukungan **Google Gemini API** (opsional) atau **Smart Generator bawaan** (langsung jalan offline tanpa API key).
- **Mini Status Switcher**: Di kotak *preview*, tiap baris tanggal bisa diubah statusnya menjadi `[Hadir]`, `[Izin]`, `[Sakit]`, atau `[Libur]`.

### 5. ⚡ Auto-Submit & Bypass Tombol Disabled
- Mensimulasikan input teks riil melalui `document.execCommand('insertText')` dan sinkronisasi input tersembunyi.
- Membuka kunci tombol simpan yang berstatus `disabled` dan mengeksekusi submit form secara langsung ke database Kejar.id.

---

## 🛠️ Cara Memperbarui di Browser Chrome:

1. Buka tab **`chrome://extensions`** di Google Chrome.
2. Pastikan **"Developer mode"** di pojok kanan atas dalam keadaan aktif.
3. Cari kartu ekstensi **"KejarPKL AutoFill"** dan klik tombol **Reload (🔄)**.
4. Kembali ke halaman jurnal di `app.kejar.id` dan tekan **Refresh (F5)**.
5. Tab **"Kegiatan Sama"** baru akan muncul di dialog siap digunakan!
