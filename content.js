/**
 * KejarPKL AutoFill Assistant - Content Script
 * Otomasi pengisian jurnal PKL Kejar.id dengan AI, Kegiatan Sama (Multi-Hari), Izin/Sakit, & Mode Cepat
 * Desain Neo-Brutalism & Neo-Minimalism Terpadu (1 Unified Theme)
 */

(() => {
  // Pastikan berjalan hanya di halaman Jurnal Siswa Kejar.id
  function isJournalPage() {
    return (
      window.location.href.includes('kejar.id/student/internship-activities') ||
      document.querySelector('#internship-table') !== null ||
      document.querySelector('.createInternshipActivities') !== null
    );
  }

  // Preset Kegiatan Berkualitas IT / Web Development
  const GENERAL_ACTIVITIES = [
    "Mempelajari struktur arsitektur sistem dan dokumentasi alur kerja aplikasi",
    "Melakukan setup lokal development environment dan konfigurasi environment variables",
    "Melakukan slicing antarmuka responsif menggunakan HTML5, CSS3, dan framework UI",
    "Mengembangkan komponen antarmuka yang modular dan dapat digunakan kembali",
    "Melakukan integrasi API antarmuka pengguna dengan backend endpoint",
    "Melakukan penyesuaian tata letak formulir dan validasi data masukan pengguna",
    "Melakukan debugging issue fungsional dan perbaikan error pada console",
    "Melakukan pengujian lintas peramban (cross-browser testing) pada Chrome dan Firefox",
    "Mengoptimalkan performa pemuatan aset halaman web dan kompresi gambar",
    "Membuat dokumentasi teknis fitur yang telah dikerjakan dan mencatat panduan alur",
    "Melakukan review kode (code review) dan refactoring struktur kode agar lebih rapi",
    "Melakukan sinkronisasi branch git dan penyelesaian merge conflict pada repository",
    "Mengimplementasikan handling error dan umpan balik toast notifikasi pada form",
    "Melakukan pengecekan responsivitas layout pada mode tampilan mobile dan tablet",
    "Diskusi teknis dengan pembimbing industri terkait feedback hasil pengerjaan modul"
  ];

  // Presets Khusus Berdasarkan Topik
  const TOPIC_PRESETS = {
    wordpress: [
      "Instalasi dan konfigurasi lingkungan lokal WordPress menggunakan LocalWP",
      "Mengeksplorasi tema WordPress kustom dan penyesuaian layout template",
      "Membuat Custom Post Type (CPT) dan Custom Taxonomies untuk katalog konten",
      "Mengintegrasikan plugin WooCommerce dan pengaturan katalog produk dasar",
      "Kustomisasi tampilan checkout WooCommerce dan kalkulasi biaya pengiriman",
      "Eksplorasi pembuatan block editor kustom (Gutenberg) dengan React",
      "Konfigurasi plugin optimasi performa WordPress (Caching, Minify, Image WebP)",
      "Penerapan skema SEO dasar, Yoast SEO, dan sitemap XML pada WordPress",
      "Audit keamanan instalasi WordPress (Wordfence, limit login, proteksi wp-config)",
      "Migrasi database dan file website WordPress dari staging ke server live"
    ],
    vue: [
      "Inisialisasi project Vue.js menggunakan Vite dan setup Pinia store",
      "Membangun komponen UI modular dengan Composition API dan TypeScript",
      "Mengintegrasikan Vue Router untuk navigasi multi-halaman dan dynamic routes",
      "Slicing antarmuka tabel interaktif dengan pagination dan filter pencarian",
      "Penerapan validasi form dinamis menggunakan Vuelidate / VeeValidate",
      "Menghubungkan state management Pinia dengan API backend RESTful",
      "Optimasi komponen dengan Lazy Loading dan Code Splitting rute",
      "Membuat sistem tema Dark/Light mode menggunakan Tailwind CSS / SCSS",
      "Unit testing komponen Vue menggunakan Vitest dan Vue Test Utils",
      "Build produksi dan verifikasi ukuran bundle file JavaScript"
    ],
    laravel: [
      "Setup arsitektur MVC Laravel dan konfigurasi koneksi database PostgreSQL",
      "Membuat schema database migration dan pengisian data dummy dengan Seeder",
      "Mengembangkan model Eloquent dengan relasi One-to-Many dan Many-to-Many",
      "Membangun RESTful API Controller lengkap dengan validasi Form Request",
      "Mengimplementasikan otentikasi aman berbasis JWT / Laravel Sanctum",
      "Membuat fitur filter data, pagination, dan sorting menggunakan Eloquent scopes",
      "Mengonfigurasi asynchronous Queue dan background Jobs untuk proses email",
      "Menulis unit test dan feature test endpoint menggunakan PHPUnit / Pest",
      "Optimasi query database untuk mencegah isu N+1 Problem dengan eager loading",
      "Membuat dokumentasi endpoint API menggunakan Swagger / Postman Collection"
    ],
    testing: [
      "Menyusun skenario pengujian manual (test case) untuk modul pendaftaran dan autentikasi",
      "Melakukan pengujian fungsionalitas formulir dan validasi batas input data",
      "Pencatatan temuan bug dan pelaporan issue pada task tracking board",
      "Testing kompatibilitas antarmuka di berbagai peramban (Chrome, Edge, Firefox, Safari)",
      "Melakukan pengujian responsivitas tampilan pada berbagai ukuran layar ponsel dan tablet",
      "Verifikasi perbaikan bug bersama tim pengembang dan validasi ulang alur pengguna"
    ]
  };

  let isRunning = false;
  let cancelRequested = false;
  let currentGeneratedPlan = []; // [{ element, row, dateFormatted, dateIso, activityText, originalText, status }]
  let currentImportedPlan = []; // [{ dateIso, dateDisplay, activityText, status }]

  // ==========================================================
  // Universal Date Parser -> YYYY-MM-DD
  // Mendukung: YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY, DD MMM YYYY (ID/EN), Excel serial date, Date object
  // ==========================================================
  const MONTH_MAP = {
    jan: 1, januari: 1, january: 1,
    feb: 2, februari: 2, february: 2,
    mar: 3, maret: 3, march: 3,
    apr: 4, april: 4,
    mei: 5, may: 5,
    jun: 6, juni: 6, june: 6,
    jul: 7, juli: 7, july: 7,
    agu: 8, ags: 8, agustus: 8, aug: 8, august: 8,
    sep: 9, sept: 9, september: 9,
    okt: 10, oktober: 10, oct: 10, october: 10,
    nov: 11, november: 11,
    des: 12, desember: 12, dec: 12, december: 12
  };

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function formatIsoDate(y, m, d) {
    const year = parseInt(y, 10);
    const month = parseInt(m, 10);
    const day = parseInt(d, 10);
    if (!year || month < 1 || month > 12 || day < 1 || day > 31) return null;
    const dt = new Date(year, month - 1, day);
    if (dt.getFullYear() !== year || dt.getMonth() !== month - 1 || dt.getDate() !== day) return null;
    return `${year}-${pad2(month)}-${pad2(day)}`;
  }

  function parseFlexibleDateToIso(rawVal) {
    if (rawVal === null || rawVal === undefined || rawVal === '') return null;

    if (rawVal instanceof Date && !isNaN(rawVal.getTime())) {
      return formatIsoDate(rawVal.getFullYear(), rawVal.getMonth() + 1, rawVal.getDate());
    }

    // Excel serial number (e.g. 46216)
    if (typeof rawVal === 'number' || (typeof rawVal === 'string' && /^\d{5}(\.\d+)?$/.test(rawVal.trim()))) {
      const serial = Number(rawVal);
      if (serial >= 30000 && serial <= 80000) {
        if (typeof XLSX !== 'undefined' && XLSX.SSF && XLSX.SSF.parse_date_code) {
          const parsed = XLSX.SSF.parse_date_code(serial);
          if (parsed && parsed.y && parsed.m && parsed.d) {
            return formatIsoDate(parsed.y, parsed.m, parsed.d);
          }
        }
        const utc = new Date(Math.round((serial - 25569) * 86400 * 1000));
        return formatIsoDate(utc.getUTCFullYear(), utc.getUTCMonth() + 1, utc.getUTCDate());
      }
    }

    let str = String(rawVal).trim();
    if (!str) return null;

    // Hapus nama hari di depan, misal "Senin, 13 Juli 2026" -> "13 Juli 2026"
    str = str.replace(/^(senin|selasa|rabu|kamis|jumat|jum'at|sabtu|minggu|mon|tue|wed|thu|fri|sat|sun)[,\s]+/i, '').trim();

    // 1. YYYY-MM-DD atau YYYY/MM/DD
    let m = str.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:\s.*)?$/);
    if (m) {
      return formatIsoDate(m[1], m[2], m[3]);
    }

    // 2. DD/MM/YYYY atau DD-MM-YYYY atau DD.MM.YYYY (atau MM/DD/YYYY jika bagian kedua > 12)
    m = str.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})(?:\s.*)?$/);
    if (m) {
      let p1 = parseInt(m[1], 10);
      let p2 = parseInt(m[2], 10);
      let y = parseInt(m[3], 10);
      if (y < 100) y += 2000;
      if (p2 > 12 && p1 <= 12) {
        return formatIsoDate(y, p1, p2);
      }
      return formatIsoDate(y, p2, p1);
    }

    // 3. DD MMM YYYY atau DD MMMM YYYY (misal "13 Juli 2026", "13-Jul-2026", "13 Jul 26")
    m = str.match(/^(\d{1,2})[\s/-]+([a-zA-Z]+)[\s/-]+(\d{2,4})$/);
    if (m) {
      const day = parseInt(m[1], 10);
      const monKey = m[2].toLowerCase();
      const month = MONTH_MAP[monKey];
      let year = parseInt(m[3], 10);
      if (year < 100) year += 2000;
      if (month) return formatIsoDate(year, month, day);
    }

    // 4. YYYYMMDD
    m = str.match(/^(\d{4})(\d{2})(\d{2})$/);
    if (m) {
      return formatIsoDate(m[1], m[2], m[3]);
    }

    // 5. Fallback native Date parse
    const fallback = new Date(str);
    if (!isNaN(fallback.getTime())) {
      return formatIsoDate(fallback.getFullYear(), fallback.getMonth() + 1, fallback.getDate());
    }

    return null;
  }

  // Parse file Excel (.xlsx/.xls) atau CSV menjadi daftar [{ dateIso, dateDisplay, activityText, status }]
  async function parseSpreadsheetFile(file) {
    if (typeof XLSX === 'undefined') {
      throw new Error('Library pembaca Excel (SheetJS) belum termuat. Silakan reload ekstensi.');
    }

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array', cellDates: false });
    if (!workbook || !workbook.SheetNames || workbook.SheetNames.length === 0) {
      throw new Error('File tidak memiliki sheet yang valid.');
    }

    // Urutkan sheet: prioritaskan sheet yang mengandung "jurnal" atau "kegiatan"
    const orderedSheets = [...workbook.SheetNames].sort((a, b) => {
      const aScore = /jurnal|kegiatan|log|aktivitas/i.test(a) ? 0 : 1;
      const bScore = /jurnal|kegiatan|log|aktivitas/i.test(b) ? 0 : 1;
      return aScore - bScore;
    });

    for (const sheetName of orderedSheets) {
      const sheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '', raw: true });
      if (!rows || rows.length === 0) continue;

      // Cari baris header yang punya kolom Tanggal dan Kegiatan
      let headerIdx = -1;
      let dateCol = -1;
      let activityCol = -1;
      let statusCol = -1;

      for (let r = 0; r < rows.length; r++) {
        const row = rows[r];
        if (!Array.isArray(row)) continue;

        let foundDate = -1;
        let foundAct = -1;
        let foundStatus = -1;

        row.forEach((cell, cIdx) => {
          const txt = String(cell || '').trim().toLowerCase();
          if (!txt) return;
          if (foundDate === -1 && (txt === 'tanggal' || txt === 'tgl' || txt === 'date' || txt.includes('tanggal'))) {
            foundDate = cIdx;
          }
          if (
            foundAct === -1 &&
            (txt === 'uraian kegiatan' || txt === 'kegiatan' || txt === 'aktivitas' || txt === 'activity' || txt === 'deskripsi' || txt.includes('uraian') || txt.includes('kegiatan'))
          ) {
            foundAct = cIdx;
          }
          if (foundStatus === -1 && (txt === 'keterangan' || txt === 'status' || txt === 'ket')) {
            foundStatus = cIdx;
          }
        });

        if (foundDate !== -1 && foundAct !== -1) {
          headerIdx = r;
          dateCol = foundDate;
          activityCol = foundAct;
          statusCol = foundStatus;
          break;
        }
      }

      if (headerIdx === -1) continue;

      const byDateMap = new Map();

      for (let r = headerIdx + 1; r < rows.length; r++) {
        const row = rows[r];
        if (!Array.isArray(row)) continue;

        const rawDate = row[dateCol];
        const dateIso = parseFlexibleDateToIso(rawDate);
        if (!dateIso) continue;

        const rawActivity = String(row[activityCol] ?? '').trim();
        const rawStatus = statusCol !== -1 ? String(row[statusCol] ?? '').trim().toLowerCase() : '';

        let finalActivity = rawActivity;
        let statusType = 'hadir';

        if (rawStatus === 'izin') {
          statusType = 'izin';
          if (!finalActivity) {
            finalActivity = 'Izin: karena ada keperluan mendesak';
          } else if (!/^izin\s*:/i.test(finalActivity)) {
            finalActivity = `Izin: karena ${finalActivity}`;
          }
        } else if (rawStatus === 'sakit') {
          statusType = 'sakit';
          if (!finalActivity) {
            finalActivity = 'Sakit: karena kurang sehat dan istirahat';
          } else if (!/^sakit\s*:/i.test(finalActivity)) {
            finalActivity = `Sakit: karena ${finalActivity}`;
          }
        } else if (rawStatus === 'libur') {
          statusType = 'libur';
          if (!finalActivity) {
            finalActivity = 'Libur: Hari libur';
          } else if (!/^libur\s*:/i.test(finalActivity)) {
            finalActivity = `Libur: ${finalActivity}`;
          }
        }

        // Hanya mengisi yang ada isi kegiatannya di file tersebut (skip baris tanggal kosong)
        if (!finalActivity) continue;

        const dateDisplay = typeof rawDate === 'number' ? dateIso : String(rawDate).trim();
        byDateMap.set(dateIso, {
          dateIso,
          dateDisplay,
          activityText: finalActivity,
          status: statusType
        });
      }

      if (byDateMap.size > 0) {
        return Array.from(byDateMap.values());
      }
    }

    throw new Error('Tidak ditemukan data jurnal valid (pastikan ada kolom "Tanggal" dan "Uraian Kegiatan" / "Kegiatan").');
  }

  // ==========================================================
  // Pagination Helpers (#pagination-internship)
  // ==========================================================
  function getCurrentPaginationPage() {
    const activeLink = document.querySelector('#pagination-internship .page-item.active .page-link');
    if (!activeLink) return null;
    return activeLink.getAttribute('data-page') || activeLink.innerText.trim();
  }

  async function goToNextPaginationPage() {
    const pagination = document.querySelector('#pagination-internship .pagination');
    if (!pagination) return false;

    // Cari tombol ">" yang tidak disabled
    const pageLinks = Array.from(pagination.querySelectorAll('li.page-item:not(.disabled) a.page-link'));
    let nextLink = pageLinks.find((a) => {
      const txt = a.innerText.trim();
      return txt === '>' || txt === '›' || txt === 'Next';
    });

    // Fallback: ambil li.page-item setelah li.page-item.active
    if (!nextLink) {
      const activeLi = pagination.querySelector('li.page-item.active');
      if (activeLi && activeLi.nextElementSibling && !activeLi.nextElementSibling.classList.contains('disabled')) {
        nextLink = activeLi.nextElementSibling.querySelector('a.page-link');
      }
    }

    if (!nextLink) return false;

    const prevPage = getCurrentPaginationPage();
    const prevTableSig = document.querySelector('#internship-table tbody')?.innerText?.slice(0, 120) || '';

    nextLink.scrollIntoView({ behavior: 'smooth', block: 'center' });
    nextLink.click();

    // Tunggu halaman baru selesai dimuat
    const start = Date.now();
    while (Date.now() - start < 10000) {
      await sleep(250);
      const currPage = getCurrentPaginationPage();
      const currTableSig = document.querySelector('#internship-table tbody')?.innerText?.slice(0, 120) || '';
      if ((currPage && currPage !== prevPage) || (currTableSig && currTableSig !== prevTableSig)) {
        await sleep(600);
        return true;
      }
    }

    return false;
  }

  // Inisialisasi Extension UI
  function init() {
    if (!isJournalPage()) return;
    if (document.querySelector('#kejar-autofill-fab')) return;

    createFloatingWidget();
    attachInlineButtons();

    // Observe perubahan DOM untuk tabel dinamis
    const observer = new MutationObserver((mutations) => {
      let shouldUpdate = false;
      for (const mutation of mutations) {
        if (mutation.addedNodes.length > 0) {
          shouldUpdate = true;
          break;
        }
      }
      if (shouldUpdate) {
        updateStats();
        populateDateRangeSelectors();
        populateSameDateSelector();
        populateLeaveDateSelector();
        attachInlineButtons();
      }
    });

    const target = document.querySelector('#internship-table') || document.body;
    observer.observe(target, { childList: true, subtree: true });

    updateStats();
    populateDateRangeSelectors();
    populateSameDateSelector();
    populateLeaveDateSelector();
    loadSavedApiKey();
  }

  // Cari semua elemen "Buat Jurnal" yang belum diisi
  function getUnfilledRows() {
    const table = document.querySelector('#internship-table') || document;
    const links = table.querySelectorAll('.createInternshipActivities');
    const unfilled = [];

    links.forEach((link) => {
      const row = link.closest('tr');
      const dateStr = link.getAttribute('data-formatted') || (row ? row.cells[0]?.innerText.trim() : 'Tanggal');
      const dateIso = link.getAttribute('data-date') || '';
      unfilled.push({
        element: link,
        row: row,
        dateFormatted: dateStr,
        dateIso: dateIso
      });
    });

    return unfilled;
  }

  // Isi opsi dropdown tanggal di filter rentang Tab 1 (AI)
  function populateDateRangeSelectors() {
    const unfilled = getUnfilledRows();
    const startSelect = document.getElementById('kaf-range-start');
    const endSelect = document.getElementById('kaf-range-end');
    if (!startSelect || !endSelect) return;

    const prevStartVal = startSelect.value;
    const prevEndVal = endSelect.value;

    startSelect.innerHTML = '';
    endSelect.innerHTML = '';

    if (unfilled.length === 0) {
      startSelect.innerHTML = '<option value="">Semua terisi</option>';
      endSelect.innerHTML = '<option value="">Semua terisi</option>';
      return;
    }

    unfilled.forEach((item, idx) => {
      const opt1 = document.createElement('option');
      opt1.value = String(idx);
      opt1.textContent = item.dateFormatted;
      startSelect.appendChild(opt1);

      const opt2 = document.createElement('option');
      opt2.value = String(idx);
      opt2.textContent = item.dateFormatted;
      endSelect.appendChild(opt2);
    });

    startSelect.value = prevStartVal && parseInt(prevStartVal) < unfilled.length ? prevStartVal : '0';
    endSelect.value = prevEndVal && parseInt(prevEndVal) < unfilled.length ? prevEndVal : String(unfilled.length - 1);

    updateRangeCount();
  }

  function updateRangeCount() {
    const startSelect = document.getElementById('kaf-range-start');
    const endSelect = document.getElementById('kaf-range-end');
    const countLabel = document.getElementById('kaf-range-count');
    if (!startSelect || !endSelect || !countLabel) return;

    const startIdx = parseInt(startSelect.value) || 0;
    const endIdx = parseInt(endSelect.value) || 0;

    let count = 0;
    if (endIdx >= startIdx) {
      count = endIdx - startIdx + 1;
    }
    countLabel.textContent = `${count} hari kerja terpilih`;
  }

  // Isi opsi dropdown tanggal di Tab 2 (Kegiatan Sama)
  function populateSameDateSelector() {
    const unfilled = getUnfilledRows();
    const startSelect = document.getElementById('kaf-same-range-start');
    const endSelect = document.getElementById('kaf-same-range-end');
    if (!startSelect || !endSelect) return;

    const prevStartVal = startSelect.value;
    const prevEndVal = endSelect.value;

    startSelect.innerHTML = '';
    endSelect.innerHTML = '';

    if (unfilled.length === 0) {
      startSelect.innerHTML = '<option value="">Semua terisi</option>';
      endSelect.innerHTML = '<option value="">Semua terisi</option>';
      updateSameRangeCount();
      return;
    }

    unfilled.forEach((item, idx) => {
      const opt1 = document.createElement('option');
      opt1.value = String(idx);
      opt1.textContent = item.dateFormatted;
      startSelect.appendChild(opt1);

      const opt2 = document.createElement('option');
      opt2.value = String(idx);
      opt2.textContent = item.dateFormatted;
      endSelect.appendChild(opt2);
    });

    startSelect.value = prevStartVal && parseInt(prevStartVal) < unfilled.length ? prevStartVal : '0';
    endSelect.value = prevEndVal && parseInt(prevEndVal) < unfilled.length ? prevEndVal : (unfilled.length > 2 ? '2' : String(unfilled.length - 1));

    updateSameRangeCount();
  }

  function updateSameRangeCount() {
    const startSelect = document.getElementById('kaf-same-range-start');
    const endSelect = document.getElementById('kaf-same-range-end');
    const countLabel = document.getElementById('kaf-same-range-count');
    const btnLabel = document.getElementById('kaf-same-btn-label');
    if (!startSelect || !endSelect) return;

    const startIdx = parseInt(startSelect.value) || 0;
    const endIdx = parseInt(endSelect.value) || 0;

    let count = 0;
    if (endIdx >= startIdx) {
      count = endIdx - startIdx + 1;
    }

    if (countLabel) {
      countLabel.textContent = `${count} hari kerja terpilih`;
    }

    if (btnLabel) {
      if (count <= 1) {
        btnLabel.textContent = 'Simpan 1 Hari dengan Kegiatan Ini';
      } else {
        btnLabel.textContent = `Simpan ${count} Hari dengan Kegiatan Ini Sekaligus`;
      }
    }

    updateSamePreview();
  }

  function updateSamePreview() {
    const previewEl = document.getElementById('kaf-same-preview-text');
    const inputEl = document.getElementById('kaf-same-text');
    const suffixCheck = document.getElementById('kaf-same-suffix-check');
    if (!previewEl || !inputEl) return;

    const baseText = (inputEl.value || '').trim() || 'Melakukan eksplorasi tema dan plugin WordPress';
    const isNumbered = suffixCheck && suffixCheck.checked;

    const startSelect = document.getElementById('kaf-same-range-start');
    const endSelect = document.getElementById('kaf-same-range-end');
    const startIdx = parseInt(startSelect?.value) || 0;
    const endIdx = parseInt(endSelect?.value) || 0;
    const count = endIdx >= startIdx ? endIdx - startIdx + 1 : 1;

    if (isNumbered && count > 1) {
      previewEl.textContent = `Hari ke-1: "${baseText} (Hari ke-1)" ... s/d Hari ke-${count}: "${baseText} (Hari ke-${count})"`;
    } else {
      previewEl.textContent = `Seluruh ${count} hari akan diisi sama persis: "${baseText}"`;
    }
  }

  // Isi dropdown tanggal untuk tab Izin / Sakit (Mendukung rentang multi-hari)
  function populateLeaveDateSelector(targetDateFormatted = null) {
    const unfilled = getUnfilledRows();
    const startSelect = document.getElementById('kaf-leave-range-start');
    const endSelect = document.getElementById('kaf-leave-range-end');
    if (!startSelect || !endSelect) return;

    const prevStartVal = startSelect.value;
    const prevEndVal = endSelect.value;

    startSelect.innerHTML = '';
    endSelect.innerHTML = '';

    if (unfilled.length === 0) {
      startSelect.innerHTML = '<option value="">Semua terisi</option>';
      endSelect.innerHTML = '<option value="">Semua terisi</option>';
      updateLeaveRangeCount();
      return;
    }

    let matchIdx = -1;
    unfilled.forEach((item, idx) => {
      const opt1 = document.createElement('option');
      opt1.value = String(idx);
      opt1.textContent = item.dateFormatted;
      startSelect.appendChild(opt1);

      const opt2 = document.createElement('option');
      opt2.value = String(idx);
      opt2.textContent = item.dateFormatted;
      endSelect.appendChild(opt2);

      if (targetDateFormatted && item.dateFormatted.includes(targetDateFormatted) && matchIdx === -1) {
        matchIdx = idx;
      }
    });

    if (matchIdx !== -1) {
      startSelect.value = String(matchIdx);
      endSelect.value = String(matchIdx);
    } else {
      startSelect.value = prevStartVal && parseInt(prevStartVal) < unfilled.length ? prevStartVal : '0';
      endSelect.value = prevEndVal && parseInt(prevEndVal) < unfilled.length ? prevEndVal : '0';
    }

    updateLeaveRangeCount();
  }

  // Update label hitungan hari pada tab Izin/Sakit
  function updateLeaveRangeCount() {
    const startSelect = document.getElementById('kaf-leave-range-start');
    const endSelect = document.getElementById('kaf-leave-range-end');
    const countLabel = document.getElementById('kaf-leave-range-count');
    const btnLabel = document.getElementById('kaf-leave-btn-label');
    if (!startSelect || !endSelect) return;

    const startIdx = parseInt(startSelect.value) || 0;
    const endIdx = parseInt(endSelect.value) || 0;

    const typeBtn = document.querySelector('.kaf-status-btn.active');
    const type = typeBtn ? typeBtn.getAttribute('data-type') : 'izin';
    const typeLabel = type.charAt(0).toUpperCase() + type.slice(1);

    let count = 0;
    if (endIdx >= startIdx) {
      count = endIdx - startIdx + 1;
    }

    if (countLabel) {
      countLabel.textContent = `${count} hari dipilih`;
    }

    if (btnLabel) {
      if (count <= 1) {
        btnLabel.textContent = `Simpan 1 Hari ${typeLabel} ke Database`;
      } else {
        btnLabel.textContent = `Simpan ${count} Hari ${typeLabel} Sekaligus`;
      }
    }

    updateLeaveFormattedPreview();
  }

  // Hitung teks format Izin/Sakit/Libur
  function getLeaveFormattedText() {
    const typeBtn = document.querySelector('.kaf-status-btn.active');
    const type = typeBtn ? typeBtn.getAttribute('data-type') : 'izin';
    const reasonInput = document.getElementById('kaf-leave-reason');
    const reason = (reasonInput ? reasonInput.value : '').trim();

    if (type === 'izin') {
      return `Izin: karena ${reason || 'ada keperluan keluarga mendesak'}`;
    } else if (type === 'sakit') {
      return `Sakit: karena ${reason || 'demam dan istirahat dokter'}`;
    } else if (type === 'libur') {
      return `Libur: ${reason || 'Hari libur nasional'}`;
    }
    return reason || 'Izin: karena keperluan keluarga mendesak';
  }

  function updateLeaveFormattedPreview() {
    const previewEl = document.getElementById('kaf-leave-preview-text');
    if (previewEl) {
      previewEl.textContent = getLeaveFormattedText();
    }
  }

  // Load API Key dari storage jika ada
  function loadSavedApiKey() {
    if (chrome && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(['geminiApiKey'], (res) => {
        if (res.geminiApiKey) {
          const input = document.getElementById('kaf-api-key');
          if (input) input.value = res.geminiApiKey;
        }
      });
    }
  }

  // Pasang tombol aksi inline pada setiap baris jurnal di tabel
  function attachInlineButtons() {
    const links = document.querySelectorAll('.createInternshipActivities');
    links.forEach((link) => {
      if (link.dataset.kafEnhanced) return;
      link.dataset.kafEnhanced = 'true';

      const container = document.createElement('div');
      container.className = 'kaf-inline-actions';

      // 1. Tombol Auto-Isi Cepat
      const quickBtn = document.createElement('button');
      quickBtn.type = 'button';
      quickBtn.className = 'kaf-inline-quickfill-btn';
      quickBtn.textContent = '⚡ Auto-Isi';
      quickBtn.title = 'Isi otomatis tanggal ini dengan kegiatan standar IT';
      quickBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();

        quickBtn.disabled = true;
        quickBtn.textContent = 'Mengisi...';

        const randomActivity = GENERAL_ACTIVITIES[Math.floor(Math.random() * GENERAL_ACTIVITIES.length)];
        const success = await fillSingleJournal(link, randomActivity);

        quickBtn.disabled = false;
        quickBtn.textContent = '⚡ Auto-Isi';

        if (success) {
          updateStats();
          populateDateRangeSelectors();
          populateSameDateSelector();
          populateLeaveDateSelector();
        }
      });

      // 2. Tombol Izin/Sakit Cepat
      const leaveBtn = document.createElement('button');
      leaveBtn.type = 'button';
      leaveBtn.className = 'kaf-inline-leave-btn';
      leaveBtn.textContent = '📝 Izin/Sakit';
      leaveBtn.title = 'Buka dialog untuk mengisi Izin / Sakit pada tanggal ini (bisa diperluas ke beberapa hari)';
      leaveBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();

        const dateStr = link.getAttribute('data-formatted') || '';
        const panel = document.getElementById('kejar-autofill-panel');
        if (panel) {
          panel.classList.remove('hidden');
          // Beralih ke tab izin
          document.getElementById('tab-btn-leave').click();
          populateLeaveDateSelector(dateStr);
        }
      });

      container.appendChild(quickBtn);
      container.appendChild(leaveBtn);
      link.parentNode.insertBefore(container, link.nextSibling);
    });
  }

  // Buat Floating Action Button & Panel Dialog (Neo-Brutalism Style)
  function createFloatingWidget() {
    // 1. FAB
    const fab = document.createElement('button');
    fab.id = 'kejar-autofill-fab';
    fab.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
      </svg>
      <span>Auto-Jurnal PKL</span>
      <span id="kejar-autofill-badge">0</span>
    `;
    document.body.appendChild(fab);

    // 2. Main Panel
    const panel = document.createElement('div');
    panel.id = 'kejar-autofill-panel';
    panel.className = 'hidden';
    panel.innerHTML = `
      <div class="kaf-header">
        <div class="kaf-header-title">
          <div class="kaf-header-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
          </div>
          <span>KejarPKL Assistant</span>
        </div>
        <div class="kaf-header-controls">
          <button class="kaf-icon-btn" id="kaf-theme-toggle" title="Ganti Tema (Neo-Light / Neo-Dark)">
            <svg id="kaf-theme-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="12"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
          </button>
          <button class="kaf-icon-btn" id="kaf-close" title="Tutup">✕</button>
        </div>
      </div>

      <div class="kaf-tabs">
        <button type="button" class="kaf-tab-btn active" id="tab-btn-ai">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
          </svg>
          AI Rentang
        </button>
        <button type="button" class="kaf-tab-btn" id="tab-btn-same">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
          Kegiatan Sama
        </button>
        <button type="button" class="kaf-tab-btn" id="tab-btn-leave">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          Izin / Sakit
        </button>
        <button type="button" class="kaf-tab-btn" id="tab-btn-batch">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="8" y1="6" x2="21" y2="6"></line>
            <line x1="8" y1="12" x2="21" y2="12"></line>
            <line x1="8" y1="18" x2="21" y2="18"></line>
            <line x1="3" y1="6" x2="3.01" y2="6"></line>
            <line x1="3" y1="12" x2="3.01" y2="12"></line>
            <line x1="3" y1="18" x2="3.01" y2="18"></line>
          </svg>
          Semua Hari
        </button>
        <button type="button" class="kaf-tab-btn" id="tab-btn-import">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <path d="M12 18v-6"></path>
            <path d="M9 15l3-3 3 3"></path>
          </svg>
          Import Excel
        </button>
      </div>

      <div class="kaf-body">
        <div class="kaf-stats-grid">
          <div class="kaf-stat-card">
            <div class="kaf-stat-title">Total Terisi</div>
            <div class="kaf-stat-value" id="kaf-stat-filled">0</div>
          </div>
          <div class="kaf-stat-card alert">
            <div class="kaf-stat-title">Belum Dibuat</div>
            <div class="kaf-stat-value" id="kaf-stat-unfilled">0</div>
          </div>
        </div>

        <!-- TAB 1: AI GENERATOR & RENTANG TANGGAL -->
        <div id="kaf-view-ai" style="display: flex; flex-direction: column; gap: 12px;">
          <div class="kaf-group">
            <label class="kaf-label">
              <span>Pilih Rentang Tanggal yang Ingin Diisi:</span>
              <span id="kaf-range-count" class="kaf-hint">0 hari</span>
            </label>
            <div class="kaf-date-range-grid">
              <div>
                <label class="kaf-hint" style="font-weight: 800; display: block; margin-bottom: 4px; text-transform: uppercase;">Dari Tanggal:</label>
                <select id="kaf-range-start" class="kaf-select"></select>
              </div>
              <div>
                <label class="kaf-hint" style="font-weight: 800; display: block; margin-bottom: 4px; text-transform: uppercase;">Sampai Tanggal:</label>
                <select id="kaf-range-end" class="kaf-select"></select>
              </div>
            </div>
          </div>

          <div class="kaf-group">
            <label class="kaf-label" for="kaf-topic-input">
              <span>Topik / Fokus Kegiatan:</span>
            </label>
            <input type="text" id="kaf-topic-input" class="kaf-input" placeholder="Misal: Eksplorasi WordPress & Plugin WooCommerce" value="Eksplorasi WordPress & Plugin WooCommerce">
            <div class="kaf-chips">
              <span class="kaf-chip" data-topic="Eksplorasi WordPress, Theme, dan Plugin WooCommerce">WordPress & WooCommerce</span>
              <span class="kaf-chip" data-topic="Slicing antarmuka responsif Vue.js dan styling SCSS">Vue.js & SCSS</span>
              <span class="kaf-chip" data-topic="Backend Laravel CRUD, Database PostgreSQL, dan REST API">Laravel & Database</span>
              <span class="kaf-chip" data-topic="Testing fungsionalitas, debugging error, dan perbaikan bug">Testing & Bugfix</span>
            </div>
          </div>

          <div class="kaf-group">
            <label class="kaf-label" for="kaf-api-key">
              <span>Google Gemini API Key (Opsional):</span>
            </label>
            <input type="password" id="kaf-api-key" class="kaf-input" placeholder="Kosongkan jika ingin pakai Smart Generator bawaan">
            <p class="kaf-hint">Bisa dikosongkan. Ekstensi otomatis menggunakan Smart Generator bawaan jika tanpa API Key.</p>
          </div>

          <button type="button" class="kaf-btn kaf-btn-ai" id="kaf-generate-ai-btn">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
            Generate Kegiatan Sesuai Topik
          </button>

          <!-- Preview generated plan -->
          <div class="kaf-group" id="kaf-preview-container" style="display: none;">
            <label class="kaf-label">
              <span>Preview Kegiatan (Bisa Ubah ke Izin/Sakit per Tanggal):</span>
              <span id="kaf-plan-count" class="kaf-hint">0 item</span>
            </label>
            <div class="kaf-preview-box" id="kaf-preview-list"></div>
          </div>
        </div>

        <!-- TAB 2: KEGIATAN SAMA (TEKS TETAP UNTUK BEBERAPA HARI) -->
        <div id="kaf-view-same" style="display: none; flex-direction: column; gap: 12px;">
          <div class="kaf-group">
            <label class="kaf-label">
              <span>Pilih Rentang Tanggal yang Ingin Diisi Sama:</span>
              <span id="kaf-same-range-count" class="kaf-hint">0 hari kerja</span>
            </label>
            <div class="kaf-date-range-grid">
              <div>
                <label class="kaf-hint" style="font-weight: 800; display: block; margin-bottom: 4px; text-transform: uppercase;">Dari Tanggal:</label>
                <select id="kaf-same-range-start" class="kaf-select"></select>
              </div>
              <div>
                <label class="kaf-hint" style="font-weight: 800; display: block; margin-bottom: 4px; text-transform: uppercase;">Sampai Tanggal:</label>
                <select id="kaf-same-range-end" class="kaf-select"></select>
              </div>
            </div>
          </div>

          <div class="kaf-group">
            <label class="kaf-label" for="kaf-same-text">
              <span>Kegiatan yang Ingin Diisi (Sama untuk Seluruh Hari):</span>
            </label>
            <textarea id="kaf-same-text" class="kaf-textarea" placeholder="Ketik kegiatan yang ingin diisi untuk rentang hari ini...">Melakukan eksplorasi tema, widget, dan konfigurasi plugin WordPress</textarea>
            <div class="kaf-chips">
              <span class="kaf-chip" data-fixed="Melakukan eksplorasi tema, widget, dan konfigurasi plugin WordPress">Eksplorasi WordPress</span>
              <span class="kaf-chip" data-fixed="Melakukan slicing antarmuka web responsif dan penyesuaian styling">Slicing Antarmuka</span>
              <span class="kaf-chip" data-fixed="Melakukan pengembangan dan perbaikan fungsionalitas fitur web">Pengembangan Fitur</span>
              <span class="kaf-chip" data-fixed="Melakukan pengujian fungsionalitas antarmuka dan perbaikan bug">Testing & Bugfix</span>
              <span class="kaf-chip" data-fixed="Menyusun dokumentasi teknis hasil pekerjaan dan alur penggunaan sistem">Dokumentasi Teknis</span>
            </div>
          </div>

          <div class="kaf-group" style="margin-top: 2px;">
            <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 12px; font-weight: 700;">
              <input type="checkbox" id="kaf-same-suffix-check" style="width: 16px; height: 16px; cursor: pointer; accent-color: #000000;">
              <span>Tambahkan nomor urutan hari (contoh: "Hari ke-1", "Hari ke-2", dst.)</span>
            </label>
          </div>

          <div class="kaf-format-preview-box">
            <span class="kaf-format-preview-label">Preview Teks yang Akan Disimpan ke Database:</span>
            <span class="kaf-format-preview-text" id="kaf-same-preview-text">Seluruh hari akan diisi sama persis: "Melakukan eksplorasi tema, widget, dan konfigurasi plugin WordPress"</span>
          </div>

          <div class="kaf-actions" style="margin-top: 6px;">
            <button type="button" class="kaf-btn kaf-btn-primary" id="kaf-submit-same-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span id="kaf-same-btn-label">Simpan Hari dengan Kegiatan Ini</span>
            </button>
            <button type="button" class="kaf-btn kaf-btn-danger" id="kaf-stop-same-btn" style="display: none;">
              Hentikan
            </button>
          </div>
        </div>

        <!-- TAB 3: IZIN / SAKIT / LIBUR (RENTANG MULTI-HARI) -->
        <div id="kaf-view-leave" style="display: none; flex-direction: column; gap: 12px;">
          <div class="kaf-group">
            <label class="kaf-label">
              <span>Pilih Rentang Tanggal Izin / Sakit / Libur:</span>
              <span id="kaf-leave-range-count" class="kaf-hint">1 hari kerja</span>
            </label>
            <div class="kaf-date-range-grid">
              <div>
                <label class="kaf-hint" style="font-weight: 800; display: block; margin-bottom: 4px; text-transform: uppercase;">Dari Tanggal:</label>
                <select id="kaf-leave-range-start" class="kaf-select"></select>
              </div>
              <div>
                <label class="kaf-hint" style="font-weight: 800; display: block; margin-bottom: 4px; text-transform: uppercase;">Sampai Tanggal:</label>
                <select id="kaf-leave-range-end" class="kaf-select"></select>
              </div>
            </div>
          </div>

          <div class="kaf-group">
            <label class="kaf-label">
              <span>Jenis Keterangan:</span>
            </label>
            <div class="kaf-status-toggle">
              <button type="button" class="kaf-status-btn active" data-type="izin">Izin</button>
              <button type="button" class="kaf-status-btn" data-type="sakit">Sakit</button>
              <button type="button" class="kaf-status-btn" data-type="libur">Libur</button>
            </div>
          </div>

          <div class="kaf-group">
            <label class="kaf-label" for="kaf-leave-reason">
              <span>Alasan / Keterangan:</span>
            </label>
            <input type="text" id="kaf-leave-reason" class="kaf-input" placeholder="Masukkan alasan..." value="keperluan keluarga mendesak">
            <div class="kaf-chips">
              <span class="kaf-chip" data-reason="keperluan keluarga mendesak">Keperluan Keluarga</span>
              <span class="kaf-chip" data-reason="demam dan pemulihan dokter">Demam & Dokter</span>
              <span class="kaf-chip" data-reason="mengurus berkas akademik sekolah">Urus Berkas Sekolah</span>
              <span class="kaf-chip" data-reason="menghadiri wisuda saudara">Wisuda Saudara</span>
              <span class="kaf-chip" data-reason="Hari Libur Nasional">Hari Libur Nasional</span>
            </div>
          </div>

          <div class="kaf-format-preview-box">
            <span class="kaf-format-preview-label">Format yang akan disimpan ke database:</span>
            <span class="kaf-format-preview-text" id="kaf-leave-preview-text">Izin: karena keperluan keluarga mendesak</span>
          </div>

          <div class="kaf-actions" style="margin-top: 6px;">
            <button type="button" class="kaf-btn kaf-btn-warning" id="kaf-submit-leave-now-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span id="kaf-leave-btn-label">Simpan Rentang Izin Ini</span>
            </button>
            <button type="button" class="kaf-btn kaf-btn-danger" id="kaf-stop-leave-btn" style="display: none;">
              Hentikan
            </button>
          </div>
        </div>

        <!-- TAB 4: BATCH GENERAL -->
        <div id="kaf-view-batch" style="display: none; flex-direction: column; gap: 12px;">
          <div class="kaf-group">
            <label class="kaf-label" for="kaf-source-mode">
              <span>Sumber Konten Seluruh Tanggal:</span>
            </label>
            <select id="kaf-source-mode" class="kaf-select">
              <option value="preset-rotate">Preset Otomatis (Rotasi Rapi IT/Web Dev)</option>
              <option value="preset-random">Preset Otomatis (Acak Bervariasi)</option>
              <option value="custom">Custom List (Paste teks per baris)</option>
            </select>
          </div>

          <div class="kaf-group" id="kaf-custom-box" style="display: none;">
            <label class="kaf-label" for="kaf-custom-text">
              <span>Daftar Kegiatan (1 baris = 1 hari):</span>
              <span id="kaf-custom-count" class="kaf-hint">0 baris</span>
            </label>
            <textarea id="kaf-custom-text" class="kaf-textarea" placeholder="Paste kegiatan per baris di sini..."></textarea>
          </div>

          <div class="kaf-group">
            <button type="button" class="kaf-btn kaf-btn-secondary" id="kaf-copy-dates-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
              Salin Semua Tanggal Kosong
            </button>
          </div>
        </div>

        <!-- TAB 5: IMPORT EXCEL / CSV + AUTO PAGINATION -->
        <div id="kaf-view-import" style="display: none; flex-direction: column; gap: 12px;">
          <div class="kaf-group">
            <label class="kaf-label">
              <span>Upload File Excel / CSV Jurnal:</span>
              <span id="kaf-import-file-badge" class="kaf-hint">Belum ada file</span>
            </label>
            <div class="kaf-file-dropzone" id="kaf-excel-dropzone">
              <input type="file" id="kaf-excel-file" accept=".xlsx,.xls,.csv">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
              </svg>
              <div class="kaf-file-title">Klik atau seret file .xlsx / .xls / .csv ke sini</div>
              <div class="kaf-file-sub">Otomatis baca berbagai format tanggal &amp; lewati baris kosong</div>
            </div>
          </div>

          <div class="kaf-group">
            <label class="kaf-checkbox-row">
              <input type="checkbox" id="kaf-import-autopage" checked>
              <span>Otomatis klik halaman selanjutnya (&gt;) di pagination sampai semua data di file terisi</span>
            </label>
          </div>

          <div class="kaf-group" id="kaf-import-preview-container" style="display: none;">
            <label class="kaf-label">
              <span>Data Siap Diisi (Hanya Tanggal yang Ada Kegiatan di File):</span>
              <span id="kaf-import-count" class="kaf-hint">0 hari</span>
            </label>
            <div class="kaf-preview-box" id="kaf-import-preview-list"></div>
          </div>

          <div class="kaf-actions" style="margin-top: 4px;">
            <button type="button" class="kaf-btn kaf-btn-primary" id="kaf-submit-import-btn" disabled>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
              <span id="kaf-import-btn-label">Mulai Isi dari File Excel</span>
            </button>
            <button type="button" class="kaf-btn kaf-btn-danger" id="kaf-stop-import-btn" style="display: none;">
              Hentikan
            </button>
          </div>
        </div>

        <!-- PENGATURAN UMUM & EKSEKUSI -->
        <div class="kaf-group">
          <label class="kaf-label" for="kaf-delay">
            <span>Jeda Pengisian per Hari (Detik):</span>
          </label>
          <input type="number" id="kaf-delay" class="kaf-input" value="2.5" min="1" max="10" step="0.5">
          <p class="kaf-hint">Jeda waktu aman agar setiap data sukses tersimpan ke database sebelum beralih.</p>
        </div>

        <div class="kaf-progress-box" id="kaf-progress-container" style="display: none;">
          <div class="kaf-progress-label">
            <span id="kaf-progress-status">Memproses...</span>
            <span id="kaf-progress-percent">0%</span>
          </div>
          <div class="kaf-progress-track">
            <div class="kaf-progress-bar" id="kaf-progress-bar"></div>
          </div>
          <div class="kaf-log" id="kaf-log">Menunggu instruksi...</div>
        </div>

        <div class="kaf-actions" id="kaf-main-action-box">
          <button type="button" class="kaf-btn kaf-btn-primary" id="kaf-start-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
            <span id="kaf-start-label">Mulai Isi Rentang Tanggal Ini</span>
          </button>
          <button type="button" class="kaf-btn kaf-btn-danger" id="kaf-stop-btn" style="display: none;">
            Hentikan
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(panel);

    // Inisialisasi Tema Neo (Neo-Light default atau Neo-Dark)
    const savedTheme = localStorage.getItem('kejar_theme_mode') || 'light';
    panel.setAttribute('data-kaf-theme', savedTheme);

    // Sinkronisasi tema terpadu (1 theme) dengan popup via chrome.storage.local
    if (chrome && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(['kejar_theme_mode'], (res) => {
        if (res.kejar_theme_mode) {
          panel.setAttribute('data-kaf-theme', res.kejar_theme_mode);
        }
      });
      // Listener sinkronisasi realtime ketika tema diubah di popup
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'local' && changes.kejar_theme_mode) {
          panel.setAttribute('data-kaf-theme', changes.kejar_theme_mode.newValue);
          localStorage.setItem('kejar_theme_mode', changes.kejar_theme_mode.newValue);
        }
      });
    }

    const themeToggle = document.getElementById('kaf-theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        const current = panel.getAttribute('data-kaf-theme') === 'dark' ? 'light' : 'dark';
        panel.setAttribute('data-kaf-theme', current);
        localStorage.setItem('kejar_theme_mode', current);
        if (chrome && chrome.storage && chrome.storage.local) {
          chrome.storage.local.set({ kejar_theme_mode: current });
        }
        appendLog(`Tema diganti ke mode: NEO-${current.toUpperCase()}`);
      });
    }

    // Event Listeners UI
    fab.addEventListener('click', () => {
      panel.classList.toggle('hidden');
      updateStats();
      populateDateRangeSelectors();
      populateSameDateSelector();
      populateLeaveDateSelector();
    });

    document.getElementById('kaf-close').addEventListener('click', () => {
      panel.classList.add('hidden');
    });

    // Tab switcher
    const tabBtnAi = document.getElementById('tab-btn-ai');
    const tabBtnSame = document.getElementById('tab-btn-same');
    const tabBtnLeave = document.getElementById('tab-btn-leave');
    const tabBtnBatch = document.getElementById('tab-btn-batch');
    const tabBtnImport = document.getElementById('tab-btn-import');

    const viewAi = document.getElementById('kaf-view-ai');
    const viewSame = document.getElementById('kaf-view-same');
    const viewLeave = document.getElementById('kaf-view-leave');
    const viewBatch = document.getElementById('kaf-view-batch');
    const viewImport = document.getElementById('kaf-view-import');

    const mainActionBox = document.getElementById('kaf-main-action-box');
    const startLabel = document.getElementById('kaf-start-label');

    function resetTabs() {
      tabBtnAi.classList.remove('active');
      tabBtnSame.classList.remove('active');
      tabBtnLeave.classList.remove('active');
      tabBtnBatch.classList.remove('active');
      tabBtnImport.classList.remove('active');

      viewAi.style.display = 'none';
      viewSame.style.display = 'none';
      viewLeave.style.display = 'none';
      viewBatch.style.display = 'none';
      viewImport.style.display = 'none';

      mainActionBox.style.display = 'flex';
    }

    tabBtnAi.addEventListener('click', () => {
      resetTabs();
      tabBtnAi.classList.add('active');
      viewAi.style.display = 'flex';
      startLabel.textContent = 'Mulai Isi Rentang Tanggal Ini';
    });

    tabBtnSame.addEventListener('click', () => {
      resetTabs();
      tabBtnSame.classList.add('active');
      viewSame.style.display = 'flex';
      mainActionBox.style.display = 'none'; // Tab ini punya tombol aksi sendiri
      updateSameRangeCount();
    });

    tabBtnLeave.addEventListener('click', () => {
      resetTabs();
      tabBtnLeave.classList.add('active');
      viewLeave.style.display = 'flex';
      mainActionBox.style.display = 'none'; // Tab ini punya tombol aksi sendiri
      updateLeaveRangeCount();
    });

    tabBtnBatch.addEventListener('click', () => {
      resetTabs();
      tabBtnBatch.classList.add('active');
      viewBatch.style.display = 'flex';
      startLabel.textContent = 'Mulai Isi Semua Tanggal Kosong';
    });

    tabBtnImport.addEventListener('click', () => {
      resetTabs();
      tabBtnImport.classList.add('active');
      viewImport.style.display = 'flex';
      mainActionBox.style.display = 'none'; // Tab ini punya tombol aksi sendiri
    });

    // Event Listeners Tab 5 (Import Excel / CSV)
    const excelFileInput = document.getElementById('kaf-excel-file');
    const excelDropzone = document.getElementById('kaf-excel-dropzone');
    const importFileBadge = document.getElementById('kaf-import-file-badge');
    const submitImportBtn = document.getElementById('kaf-submit-import-btn');
    const stopImportBtn = document.getElementById('kaf-stop-import-btn');

    async function handleImportedFile(file) {
      if (!file) return;
      importFileBadge.textContent = `Membaca ${file.name}...`;
      try {
        const items = await parseSpreadsheetFile(file);
        currentImportedPlan = items;
        importFileBadge.textContent = `${file.name} (${items.length} tanggal)`;
        renderImportPreviewList(items);
        submitImportBtn.disabled = items.length === 0;
        appendLog(`📊 File "${file.name}" berhasil dibaca: ${items.length} tanggal siap diisi.`);
      } catch (err) {
        currentImportedPlan = [];
        importFileBadge.textContent = 'Gagal membaca file';
        submitImportBtn.disabled = true;
        document.getElementById('kaf-import-preview-container').style.display = 'none';
        alert(`Gagal memproses file: ${err.message}`);
        appendLog(`❌ Gagal membaca file: ${err.message}`);
      }
    }

    if (excelFileInput) {
      excelFileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        handleImportedFile(file);
      });
    }

    if (excelDropzone) {
      excelDropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        excelDropzone.classList.add('dragover');
      });
      excelDropzone.addEventListener('dragleave', () => {
        excelDropzone.classList.remove('dragover');
      });
      excelDropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        excelDropzone.classList.remove('dragover');
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        handleImportedFile(file);
      });
    }

    if (submitImportBtn) {
      submitImportBtn.addEventListener('click', () => {
        startImportAutoFill();
      });
    }

    if (stopImportBtn) {
      stopImportBtn.addEventListener('click', () => {
        cancelRequested = true;
        appendLog('Permintaan penghentian diterima. Menunggu proses aktif selesai...');
      });
    }

    // Topic Chips di Tab 1 (AI)
    const topicInput = document.getElementById('kaf-topic-input');
    const chips = panel.querySelectorAll('#kaf-view-ai .kaf-chip');
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        topicInput.value = chip.getAttribute('data-topic');
      });
    });

    // Same Activity Chips di Tab 2 (Kegiatan Sama)
    const sameTextInput = document.getElementById('kaf-same-text');
    const sameChips = panel.querySelectorAll('#kaf-view-same .kaf-chip');
    sameChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        sameChips.forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        sameTextInput.value = chip.getAttribute('data-fixed');
        updateSamePreview();
      });
    });

    sameTextInput.addEventListener('input', updateSamePreview);
    document.getElementById('kaf-same-range-start').addEventListener('change', updateSameRangeCount);
    document.getElementById('kaf-same-range-end').addEventListener('change', updateSameRangeCount);
    document.getElementById('kaf-same-suffix-check').addEventListener('change', updateSamePreview);

    // Tombol "Simpan Hari dengan Kegiatan Ini" di Tab 2 (Kegiatan Sama Multi-Hari)
    document.getElementById('kaf-submit-same-btn').addEventListener('click', async () => {
      if (isRunning) return;

      const unfilled = getUnfilledRows();
      if (unfilled.length === 0) {
        alert('Semua jurnal sudah terisi!');
        return;
      }

      const startSelect = document.getElementById('kaf-same-range-start');
      const endSelect = document.getElementById('kaf-same-range-end');
      const startIdx = parseInt(startSelect.value) || 0;
      const endIdx = parseInt(endSelect.value) || 0;

      if (endIdx < startIdx) {
        alert('Tanggal selesai tidak boleh sebelum tanggal mulai!');
        return;
      }

      const selectedSlice = unfilled.slice(startIdx, endIdx + 1);
      if (selectedSlice.length === 0) {
        alert('Tidak ada tanggal yang valid pada rentang tersebut!');
        return;
      }

      const baseActivity = (sameTextInput?.value || '').trim();
      if (!baseActivity) {
        alert('Silakan ketik kegiatan jurnal terlebih dahulu!');
        sameTextInput?.focus();
        return;
      }

      const suffixCheck = document.getElementById('kaf-same-suffix-check');
      const isNumbered = suffixCheck && suffixCheck.checked;

      const submitBtn = document.getElementById('kaf-submit-same-btn');
      const stopBtn = document.getElementById('kaf-stop-same-btn');
      const progressBox = document.getElementById('kaf-progress-container');
      const progressBar = document.getElementById('kaf-progress-bar');
      const progressStatus = document.getElementById('kaf-progress-status');
      const progressPercent = document.getElementById('kaf-progress-percent');

      isRunning = true;
      cancelRequested = false;

      submitBtn.disabled = true;
      stopBtn.style.display = selectedSlice.length > 1 ? 'inline-flex' : 'none';
      progressBox.style.display = 'flex';

      const delaySec = parseFloat(document.getElementById('kaf-delay')?.value || '2.5') * 1000;
      const total = selectedSlice.length;
      let completed = 0;

      appendLog(`🚀 Memulai pengisian ${total} hari dengan kegiatan sama: "${baseActivity.slice(0, 45)}..."`);

      for (let i = 0; i < total; i++) {
        if (cancelRequested) {
          appendLog('🛑 Pengisian dihentikan oleh pengguna.');
          break;
        }

        const item = selectedSlice[i];
        const activityText = isNumbered ? `${baseActivity} (Hari ke-${i + 1})` : baseActivity;

        progressStatus.textContent = `Mengisi (${completed + 1}/${total}): ${item.dateFormatted}...`;
        appendLog(`[${completed + 1}/${total}] ${item.dateFormatted} -> "${activityText.slice(0, 45)}..."`);

        let targetLink = item.element;
        if (!document.body.contains(targetLink)) {
          const freshLinks = document.querySelectorAll('.createInternshipActivities');
          for (const l of freshLinks) {
            if (l.getAttribute('data-date') === item.dateIso || l.getAttribute('data-formatted') === item.dateFormatted) {
              targetLink = l;
              break;
            }
          }
        }

        if (!targetLink) {
          appendLog(`⚠️ Baris tanggal ${item.dateFormatted} sudah tidak ditemukan (mungkin sudah terisi).`);
          continue;
        }

        const success = await fillSingleJournal(targetLink, activityText);
        if (success) {
          completed++;
        } else {
          appendLog(`⚠️ Gagal pada tanggal ${item.dateFormatted}`);
        }

        const pct = Math.round((completed / total) * 100);
        progressBar.style.width = `${pct}%`;
        progressPercent.textContent = `${pct}%`;

        updateStats();

        if (i < total - 1 && !cancelRequested) {
          appendLog(`⏳ Menunggu jeda ${delaySec / 1000} detik...`);
          await sleep(delaySec);
        }
      }

      isRunning = false;
      submitBtn.disabled = false;
      stopBtn.style.display = 'none';
      progressStatus.textContent = cancelRequested ? 'Dihentikan' : 'Selesai!';
      appendLog(`🏁 Selesai! Berhasil memproses ${completed} dari ${total} hari.`);
      updateSameRangeCount();
      populateDateRangeSelectors();
      populateSameDateSelector();
      populateLeaveDateSelector();
    });

    document.getElementById('kaf-stop-same-btn').addEventListener('click', () => {
      cancelRequested = true;
      appendLog('Permintaan penghentian diterima. Menunggu proses aktif selesai...');
    });

    // Leave Reason Chips di Tab 3 (Izin/Sakit)
    const leaveReasonInput = document.getElementById('kaf-leave-reason');
    const leaveChips = panel.querySelectorAll('#kaf-view-leave .kaf-chip');
    leaveChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        leaveReasonInput.value = chip.getAttribute('data-reason');
        updateLeaveFormattedPreview();
      });
    });

    // Leave Status Toggle Buttons (Izin / Sakit / Libur)
    const statusBtns = panel.querySelectorAll('.kaf-status-btn');
    statusBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        statusBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        updateLeaveRangeCount();
      });
    });

    leaveReasonInput.addEventListener('input', updateLeaveFormattedPreview);

    // Event listeners untuk dropdown rentang izin
    document.getElementById('kaf-leave-range-start').addEventListener('change', updateLeaveRangeCount);
    document.getElementById('kaf-leave-range-end').addEventListener('change', updateLeaveRangeCount);

    // Tombol "Simpan Rentang Izin / Sakit Ini" di Tab 3 (Izin/Sakit Multi-Hari)
    document.getElementById('kaf-submit-leave-now-btn').addEventListener('click', async () => {
      if (isRunning) return;

      const unfilled = getUnfilledRows();
      if (unfilled.length === 0) {
        alert('Semua jurnal sudah terisi!');
        return;
      }

      const startSelect = document.getElementById('kaf-leave-range-start');
      const endSelect = document.getElementById('kaf-leave-range-end');
      const startIdx = parseInt(startSelect.value) || 0;
      const endIdx = parseInt(endSelect.value) || 0;

      if (endIdx < startIdx) {
        alert('Tanggal selesai tidak boleh sebelum tanggal mulai!');
        return;
      }

      const selectedSlice = unfilled.slice(startIdx, endIdx + 1);
      if (selectedSlice.length === 0) {
        alert('Tidak ada tanggal yang valid pada rentang tersebut!');
        return;
      }

      const leaveText = getLeaveFormattedText();
      const typeBtn = document.querySelector('.kaf-status-btn.active');
      const type = typeBtn ? typeBtn.getAttribute('data-type') : 'izin';
      const typeLabel = type.charAt(0).toUpperCase() + type.slice(1);

      const submitBtn = document.getElementById('kaf-submit-leave-now-btn');
      const stopBtn = document.getElementById('kaf-stop-leave-btn');
      const progressBox = document.getElementById('kaf-progress-container');
      const progressBar = document.getElementById('kaf-progress-bar');
      const progressStatus = document.getElementById('kaf-progress-status');
      const progressPercent = document.getElementById('kaf-progress-percent');

      isRunning = true;
      cancelRequested = false;

      submitBtn.disabled = true;
      stopBtn.style.display = selectedSlice.length > 1 ? 'inline-flex' : 'none';
      progressBox.style.display = 'flex';

      const delaySec = parseFloat(document.getElementById('kaf-delay')?.value || '2.5') * 1000;
      const total = selectedSlice.length;
      let completed = 0;

      appendLog(`🚀 Memulai pengisian ${total} hari ${typeLabel}: "${leaveText}"`);

      for (let i = 0; i < total; i++) {
        if (cancelRequested) {
          appendLog('🛑 Pengisian dihentikan oleh pengguna.');
          break;
        }

        const item = selectedSlice[i];
        progressStatus.textContent = `Mengisi (${completed + 1}/${total}): ${item.dateFormatted}...`;
        appendLog(`[${completed + 1}/${total}] ${item.dateFormatted} -> "${leaveText}"`);

        let targetLink = item.element;
        if (!document.body.contains(targetLink)) {
          const freshLinks = document.querySelectorAll('.createInternshipActivities');
          for (const l of freshLinks) {
            if (l.getAttribute('data-date') === item.dateIso || l.getAttribute('data-formatted') === item.dateFormatted) {
              targetLink = l;
              break;
            }
          }
        }

        if (!targetLink) {
          appendLog(`⚠️ Baris tanggal ${item.dateFormatted} sudah tidak ditemukan (mungkin sudah terisi).`);
          continue;
        }

        const success = await fillSingleJournal(targetLink, leaveText);
        if (success) {
          completed++;
        } else {
          appendLog(`⚠️ Gagal pada tanggal ${item.dateFormatted}`);
        }

        const pct = Math.round((completed / total) * 100);
        progressBar.style.width = `${pct}%`;
        progressPercent.textContent = `${pct}%`;

        updateStats();

        if (i < total - 1 && !cancelRequested) {
          appendLog(`⏳ Menunggu jeda ${delaySec / 1000} detik...`);
          await sleep(delaySec);
        }
      }

      isRunning = false;
      submitBtn.disabled = false;
      stopBtn.style.display = 'none';
      progressStatus.textContent = cancelRequested ? 'Dihentikan' : 'Selesai!';
      appendLog(`🏁 Selesai! Berhasil memproses ${completed} dari ${total} hari ${typeLabel}.`);
      updateLeaveRangeCount();
      populateDateRangeSelectors();
      populateSameDateSelector();
      populateLeaveDateSelector();
    });

    document.getElementById('kaf-stop-leave-btn').addEventListener('click', () => {
      cancelRequested = true;
      appendLog('Permintaan penghentian diterima. Menunggu proses aktif selesai...');
    });

    // Date range selects untuk Tab AI
    document.getElementById('kaf-range-start').addEventListener('change', updateRangeCount);
    document.getElementById('kaf-range-end').addEventListener('change', updateRangeCount);

    // Simpan API key jika diubah
    const apiKeyInput = document.getElementById('kaf-api-key');
    apiKeyInput.addEventListener('change', () => {
      if (chrome && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ geminiApiKey: apiKeyInput.value.trim() });
      }
    });

    // Tombol Generate AI
    document.getElementById('kaf-generate-ai-btn').addEventListener('click', async () => {
      await handleGenerateAiPlan();
    });

    const sourceMode = document.getElementById('kaf-source-mode');
    const customBox = document.getElementById('kaf-custom-box');
    sourceMode.addEventListener('change', () => {
      customBox.style.display = sourceMode.value === 'custom' ? 'flex' : 'none';
    });

    const customTextarea = document.getElementById('kaf-custom-text');
    customTextarea.addEventListener('input', () => {
      const lines = customTextarea.value.split('\n').filter((l) => l.trim().length > 0);
      document.getElementById('kaf-custom-count').textContent = `${lines.length} baris terisi`;
    });

    // Salin daftar tanggal kosong ke clipboard
    document.getElementById('kaf-copy-dates-btn').addEventListener('click', () => {
      const unfilled = getUnfilledRows();
      if (unfilled.length === 0) {
        alert('Semua jurnal sudah terisi!');
        return;
      }
      const datesList = unfilled.map((u, i) => `${i + 1}. ${u.dateFormatted}`).join('\n');
      const promptText = `Saya sedang magang PKL di bidang Web Development / IT. Tolong buatkan daftar kegiatan harian realistis dan bervariasi (1 baris per tanggal, hanya sebutkan kegiatannya saja tanpa nomor) untuk tanggal-tanggal berikut:\n\n${datesList}`;

      navigator.clipboard.writeText(promptText).then(() => {
        alert(`Daftar ${unfilled.length} tanggal berhasil disalin ke clipboard!`);
      });
    });

    document.getElementById('kaf-start-btn').addEventListener('click', () => {
      const isAiView = tabBtnAi.classList.contains('active');
      if (isAiView) {
        startRangeAutoFill();
      } else {
        startAllAutoFill();
      }
    });

    document.getElementById('kaf-stop-btn').addEventListener('click', () => {
      cancelRequested = true;
      appendLog('Permintaan penghentian diterima. Menunggu proses aktif selesai...');
    });
  }

  // Update Statistik Jumlah Jurnal
  function updateStats() {
    const filledCount = document.querySelectorAll('.internship-activities-cell').length;
    const unfilledCount = document.querySelectorAll('.createInternshipActivities').length;

    const statFilled = document.getElementById('kaf-stat-filled');
    const statUnfilled = document.getElementById('kaf-stat-unfilled');
    const badge = document.getElementById('kejar-autofill-badge');

    if (statFilled) statFilled.textContent = filledCount;
    if (statUnfilled) statUnfilled.textContent = unfilledCount;
    if (badge) badge.textContent = unfilledCount;
  }

  function appendLog(msg) {
    const logBox = document.getElementById('kaf-log');
    if (!logBox) return;
    const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const line = document.createElement('div');
    line.textContent = `[${time}] ${msg}`;
    logBox.appendChild(line);
    logBox.scrollTop = logBox.scrollHeight;
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // AI & Smart Plan Generation
  async function handleGenerateAiPlan() {
    const unfilled = getUnfilledRows();
    if (unfilled.length === 0) {
      alert('Semua jurnal sudah terisi!');
      return;
    }

    const startSelect = document.getElementById('kaf-range-start');
    const endSelect = document.getElementById('kaf-range-end');
    const startIdx = parseInt(startSelect.value) || 0;
    const endIdx = parseInt(endSelect.value) || 0;

    if (endIdx < startIdx) {
      alert('Tanggal selesai tidak boleh sebelum tanggal mulai!');
      return;
    }

    const selectedSlice = unfilled.slice(startIdx, endIdx + 1);
    const count = selectedSlice.length;
    const topic = (document.getElementById('kaf-topic-input').value || 'Web Development').trim();
    const apiKey = (document.getElementById('kaf-api-key').value || '').trim();

    const genBtn = document.getElementById('kaf-generate-ai-btn');
    genBtn.disabled = true;
    genBtn.textContent = 'Sedang Men-generate...';

    appendLog(`Membuat ${count} kegiatan untuk topik: "${topic}"...`);

    let activities = [];

    if (apiKey) {
      try {
        appendLog('Menghubungi Gemini AI...');
        activities = await generateWithGemini(apiKey, topic, count, selectedSlice);
      } catch (err) {
        appendLog(`Gagal AI API: ${err.message}. Beralih ke Smart Generator bawaan.`);
        activities = generateWithSmartTopic(topic, count);
      }
    } else {
      activities = generateWithSmartTopic(topic, count);
    }

    // Pasangkan dengan tanggal & simpan original text untuk toggle status
    currentGeneratedPlan = selectedSlice.map((item, idx) => {
      const act = activities[idx] || `${topic} - bagian ${idx + 1}`;
      return {
        ...item,
        activityText: act,
        originalText: act,
        status: 'hadir'
      };
    });

    renderPreviewList(currentGeneratedPlan);

    genBtn.disabled = false;
    genBtn.textContent = 'Generate Kegiatan Sesuai Topik';
    appendLog(`Selesai generate ${currentGeneratedPlan.length} kegiatan! Silakan periksa di kotak preview.`);
  }

  // Generate menggunakan Google Gemini API
  async function generateWithGemini(apiKey, topic, count, dates) {
    const dateNames = dates.map((d, i) => `${i + 1}. ${d.dateFormatted}`).join('\n');
    const prompt = `Saya adalah siswa/mahasiswa PKL di bidang IT/Teknologi.
Tolong buatkan kegiatan harian jurnal PKL sebanyak ${count} baris yang berfokus pada topik: "${topic}".
Daftar tanggal kegiatan:
${dateNames}

Aturan:
1. Tuliskan persis ${count} baris (1 baris per kegiatan).
2. Jangan pakai nomor urut (1., 2.), jangan pakai tanda bintang (*) atau bullet points.
3. Buat kalimat yang realistis, profesional, dan bervariasi (gunakan kata kerja seperti Mempelajari, Membuat, Melakukan debugging, Menguji, Mengintegrasikan, dsb).
4. Hanya kembalikan teks daftar kegiatannya saja tanpa pengantar atau penutup.`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7 }
      })
    });

    if (!response.ok) {
      const errJson = await response.json().catch(() => ({}));
      throw new Error(errJson.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const lines = rawText
      .split('\n')
      .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
      .filter((l) => l.length > 5);

    if (lines.length >= count) {
      return lines.slice(0, count);
    }
    while (lines.length < count) {
      lines.push(`${topic}: Pengujian dan penyesuaian fungsionalitas fitur bagian ${lines.length + 1}`);
    }
    return lines;
  }

  // Smart Offline Generator
  function generateWithSmartTopic(topic, count) {
    const lower = topic.toLowerCase();
    let sourcePool = GENERAL_ACTIVITIES;

    if (lower.includes('wordpress') || lower.includes('woocommerce') || lower.includes('wp')) {
      sourcePool = TOPIC_PRESETS.wordpress;
    } else if (lower.includes('vue') || lower.includes('frontend') || lower.includes('slicing')) {
      sourcePool = TOPIC_PRESETS.vue;
    } else if (lower.includes('laravel') || lower.includes('backend') || lower.includes('database')) {
      sourcePool = TOPIC_PRESETS.laravel;
    } else if (lower.includes('testing') || lower.includes('debug') || lower.includes('qa')) {
      sourcePool = TOPIC_PRESETS.testing;
    }

    const results = [];
    const poolCopy = [...sourcePool];

    for (let i = 0; i < count; i++) {
      if (i < poolCopy.length) {
        results.push(poolCopy[i]);
      } else {
        const base = poolCopy[i % poolCopy.length];
        const variations = [
          `Melanjutkan tugas: ${base}`,
          `Review dan evaluasi hasil pengerjaan terkait ${base}`,
          `Pengujian dan perbaikan bug pada ${base}`,
          `Optimasi alur kerja dan dokumentasi ${base}`
        ];
        results.push(variations[i % variations.length]);
      }
    }
    return results;
  }

  // Tampilkan hasil rencana kegiatan di preview box dengan toggle Izin/Sakit per hari
  function renderPreviewList(plan) {
    const container = document.getElementById('kaf-preview-container');
    const list = document.getElementById('kaf-preview-list');
    const countLabel = document.getElementById('kaf-plan-count');

    list.innerHTML = '';
    countLabel.textContent = `${plan.length} hari siap diisi`;
    container.style.display = 'flex';

    plan.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = 'kaf-preview-item';
      card.innerHTML = `
        <div class="kaf-preview-header">
          <div class="kaf-preview-date">📅 ${item.dateFormatted}</div>
          <div class="kaf-mini-status-group">
            <button type="button" class="kaf-mini-pill ${item.status === 'hadir' ? 'active' : ''}" data-type="hadir" title="Hadir Kegiatan Normal">Hadir</button>
            <button type="button" class="kaf-mini-pill ${item.status === 'izin' ? 'active' : ''}" data-type="izin" title="Izin (karena ...)">Izin</button>
            <button type="button" class="kaf-mini-pill ${item.status === 'sakit' ? 'active' : ''}" data-type="sakit" title="Sakit (karena ...)">Sakit</button>
            <button type="button" class="kaf-mini-pill ${item.status === 'libur' ? 'active' : ''}" data-type="libur" title="Libur Nasional">Libur</button>
          </div>
        </div>
        <input type="text" class="kaf-input" style="font-size: 12px; padding: 6px 10px;" value="${item.activityText}">
      `;

      const input = card.querySelector('input');
      const pills = card.querySelectorAll('.kaf-mini-pill');

      input.addEventListener('input', () => {
        plan[index].activityText = input.value;
      });

      pills.forEach((pill) => {
        pill.addEventListener('click', () => {
          pills.forEach((p) => p.classList.remove('active'));
          pill.classList.add('active');

          const type = pill.getAttribute('data-type');
          plan[index].status = type;

          if (type === 'izin') {
            input.value = `Izin: karena keperluan keluarga mendesak`;
          } else if (type === 'sakit') {
            input.value = `Sakit: karena demam dan istirahat dokter`;
          } else if (type === 'libur') {
            input.value = `Libur: Hari libur nasional`;
          } else {
            // Hadir
            input.value = plan[index].originalText;
          }
          plan[index].activityText = input.value;
        });
      });

      list.appendChild(card);
    });
  }

  // Cari modal dan elemen input yang aktif
  async function waitForActiveModal(timeoutMs = 4000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const modal = document.querySelector('.modal.show, .modal.in, .modal[style*="display: block"]');
      if (modal) {
        const style = window.getComputedStyle(modal);
        if (style.display !== 'none' && style.visibility !== 'hidden') {
          return modal;
        }
      }

      const anyModals = document.querySelectorAll('.modal, [role="dialog"], .swal2-modal');
      for (const m of anyModals) {
        const style = window.getComputedStyle(m);
        if (style.display !== 'none' && style.visibility !== 'hidden' && m.offsetHeight > 50) {
          return m;
        }
      }

      await sleep(150);
    }
    return null;
  }

  // Cari input field dan tombol submit di dalam modal
  function findInputAndSubmit(modal) {
    let inputEl = modal.querySelector(
      '[data-placeholder], [contenteditable="true"], .note-editable, .trix-content, .ql-editor'
    );
    let isRichText = !!inputEl;

    if (!inputEl) {
      inputEl = modal.querySelector(
        'textarea[name*="activity" i], textarea[name*="kegiatan" i], textarea[name*="desc" i], textarea'
      );
    }

    if (!inputEl) {
      inputEl = modal.querySelector('input[type="text"]:not([readonly])');
    }

    const allButtons = Array.from(modal.querySelectorAll('button, input[type="submit"], a.btn, [role="button"]'));
    let submitBtn = null;

    const validButtons = allButtons.filter((btn) => {
      const txt = (btn.innerText || btn.value || '').trim().toLowerCase();
      const isClose =
        txt.includes('batal') ||
        txt.includes('tutup') ||
        txt.includes('close') ||
        txt.includes('cancel') ||
        btn.classList.contains('close') ||
        btn.getAttribute('data-dismiss') === 'modal';
      return !isClose;
    });

    submitBtn = validButtons.find((btn) => {
      const txt = (btn.innerText || btn.value || '').trim().toLowerCase();
      return (
        txt.includes('simpan') ||
        txt.includes('save') ||
        txt.includes('kirim') ||
        txt.includes('submit') ||
        txt.includes('selesai')
      );
    });

    if (!submitBtn) {
      submitBtn = validButtons.find((btn) => {
        return (
          btn.classList.contains('btn-primary') ||
          btn.classList.contains('btn-success') ||
          btn.getAttribute('type') === 'submit'
        );
      });
    }

    if (!submitBtn && validButtons.length > 0) {
      submitBtn = validButtons[validButtons.length - 1];
    }

    return { inputEl, isRichText, submitBtn };
  }

  // Set nilai input dan trigger semua event yang dibutuhkan Kejar.id
  function setInputValueWithFullEvents(inputEl, isRichText, text, modal) {
    inputEl.focus();

    if (isRichText) {
      try {
        const sel = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(inputEl);
        sel.removeAllRanges();
        sel.addRange(range);
        document.execCommand('delete', false, null);
        document.execCommand('insertText', false, text);
      } catch (e) {
        inputEl.innerHTML = text;
      }

      if (!inputEl.innerText || !inputEl.innerText.trim()) {
        inputEl.innerText = text;
      }

      const hiddenInputs = modal.querySelectorAll('input[type="hidden"], textarea[style*="display: none"]');
      hiddenInputs.forEach((h) => {
        if (h.name && (h.name.includes('activity') || h.name.includes('kegiatan') || h.name.includes('description'))) {
          h.value = text;
          h.dispatchEvent(new Event('input', { bubbles: true }));
          h.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });
    } else {
      inputEl.value = text;
    }

    const eventTypes = ['beforeinput', 'input', 'change', 'keydown', 'keyup', 'keypress', 'blur'];
    eventTypes.forEach((type) => {
      inputEl.dispatchEvent(new Event(type, { bubbles: true, cancelable: true }));
    });
  }

  // Trigger klik dan submit tombol
  async function triggerSubmit(submitBtn, modal) {
    submitBtn.removeAttribute('disabled');
    submitBtn.classList.remove('disabled');
    submitBtn.disabled = false;

    submitBtn.focus();
    await sleep(150);

    const mouseEvents = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'];
    mouseEvents.forEach((type) => {
      submitBtn.dispatchEvent(
        new MouseEvent(type, {
          bubbles: true,
          cancelable: true,
          view: window
        })
      );
    });

    submitBtn.click();

    const form = submitBtn.closest('form') || modal.querySelector('form');
    if (form) {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    }
  }

  // Isi satu jurnal kegiatan
  async function fillSingleJournal(createLink, activityText) {
    createLink.scrollIntoView({ behavior: 'smooth', block: 'center' });
    await sleep(350);

    createLink.click();

    const modal = await waitForActiveModal(4000);
    if (!modal) {
      appendLog('❌ Modal pengisian tidak terdeteksi!');
      return false;
    }

    await sleep(400);

    const { inputEl, isRichText, submitBtn } = findInputAndSubmit(modal);

    if (!inputEl) {
      appendLog('❌ Field input kegiatan tidak ditemukan!');
      return false;
    }

    setInputValueWithFullEvents(inputEl, isRichText, activityText, modal);

    await sleep(500);

    if (!submitBtn) {
      appendLog('❌ Tombol Simpan tidak ditemukan!');
      return false;
    }

    await triggerSubmit(submitBtn, modal);

    const waitStart = Date.now();
    let saved = false;
    while (Date.now() - waitStart < 3500) {
      const snackbarSuccess = document.querySelector('#snackbar-success .snackbar.show, #snackbar-success .snackbar:not(.hide)');
      const style = window.getComputedStyle(modal);
      if (snackbarSuccess || style.display === 'none' || !document.body.contains(modal) || modal.classList.contains('hide')) {
        saved = true;
        break;
      }
      await sleep(300);
    }

    if (saved) {
      appendLog('✅ Berhasil disimpan ke database!');
    } else {
      appendLog('⚠️ Tombol diklik, menunggu sinkronisasi database...');
    }

    return true;
  }

  // Auto-Fill Rencana Rentang Tanggal Tertentu (Mode AI & Rentang)
  async function startRangeAutoFill() {
    if (isRunning) return;

    if (currentGeneratedPlan.length === 0) {
      alert('Silakan klik tombol "Generate Kegiatan Sesuai Topik" terlebih dahulu untuk melihat rencana yang akan diisi!');
      return;
    }

    isRunning = true;
    cancelRequested = false;

    const startBtn = document.getElementById('kaf-start-btn');
    const stopBtn = document.getElementById('kaf-stop-btn');
    const progressBox = document.getElementById('kaf-progress-container');
    const progressBar = document.getElementById('kaf-progress-bar');
    const progressStatus = document.getElementById('kaf-progress-status');
    const progressPercent = document.getElementById('kaf-progress-percent');

    startBtn.style.display = 'none';
    stopBtn.style.display = 'inline-flex';
    progressBox.style.display = 'flex';

    const delaySec = parseFloat(document.getElementById('kaf-delay')?.value || '2.5') * 1000;
    const total = currentGeneratedPlan.length;
    let completed = 0;

    appendLog(`🚀 Memulai pengisian ${total} hari untuk rentang terpilih...`);

    for (let i = 0; i < total; i++) {
      if (cancelRequested) {
        appendLog('🛑 Pengisian dihentikan oleh pengguna.');
        break;
      }

      const planItem = currentGeneratedPlan[i];
      progressStatus.textContent = `Mengisi (${completed + 1}/${total}): ${planItem.dateFormatted}...`;
      appendLog(`[${completed + 1}/${total}] Tanggal: ${planItem.dateFormatted} -> "${planItem.activityText.slice(0, 40)}..."`);

      let targetLink = planItem.element;
      if (!document.body.contains(targetLink)) {
        const freshLinks = document.querySelectorAll('.createInternshipActivities');
        for (const l of freshLinks) {
          if (l.getAttribute('data-date') === planItem.dateIso || l.getAttribute('data-formatted') === planItem.dateFormatted) {
            targetLink = l;
            break;
          }
        }
      }

      if (!targetLink) {
        appendLog(`⚠️ Baris tanggal ${planItem.dateFormatted} sudah tidak ditemukan (mungkin sudah terisi).`);
        continue;
      }

      const success = await fillSingleJournal(targetLink, planItem.activityText);
      if (success) {
        completed++;
      } else {
        appendLog(`⚠️ Gagal pada tanggal ${planItem.dateFormatted}`);
      }

      const pct = Math.round((completed / total) * 100);
      progressBar.style.width = `${pct}%`;
      progressPercent.textContent = `${pct}%`;

      updateStats();

      if (i < total - 1 && !cancelRequested) {
        appendLog(`⏳ Menunggu jeda ${delaySec / 1000} detik...`);
        await sleep(delaySec);
      }
    }

    isRunning = false;
    startBtn.style.display = 'inline-flex';
    stopBtn.style.display = 'none';
    progressStatus.textContent = cancelRequested ? 'Dihentikan' : 'Selesai!';
    appendLog(`🏁 Selesai! Berhasil memproses ${completed} dari ${total} hari pada rentang terpilih.`);
    populateDateRangeSelectors();
    populateSameDateSelector();
    populateLeaveDateSelector();
  }

  // Auto-Fill Semua Baris Kosong (Mode Batch Umum)
  async function startAllAutoFill() {
    if (isRunning) return;

    const unfilledRows = getUnfilledRows();
    if (unfilledRows.length === 0) {
      alert('Semua jurnal sudah terisi!');
      return;
    }

    isRunning = true;
    cancelRequested = false;

    const startBtn = document.getElementById('kaf-start-btn');
    const stopBtn = document.getElementById('kaf-stop-btn');
    const progressBox = document.getElementById('kaf-progress-container');
    const progressBar = document.getElementById('kaf-progress-bar');
    const progressStatus = document.getElementById('kaf-progress-status');
    const progressPercent = document.getElementById('kaf-progress-percent');

    startBtn.style.display = 'none';
    stopBtn.style.display = 'inline-flex';
    progressBox.style.display = 'flex';

    const delaySec = parseFloat(document.getElementById('kaf-delay')?.value || '2.5') * 1000;
    const total = unfilledRows.length;
    let completed = 0;

    const mode = document.getElementById('kaf-source-mode')?.value || 'preset-rotate';
    const customLines = (document.getElementById('kaf-custom-text')?.value || '')
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    appendLog(`🚀 Memulai pengisian ${total} jurnal... Jeda: ${delaySec / 1000}s`);

    for (let i = 0; i < total; i++) {
      if (cancelRequested) {
        appendLog('🛑 Pengisian dihentikan oleh pengguna.');
        break;
      }

      const currentUnfilled = getUnfilledRows();
      if (currentUnfilled.length === 0) {
        appendLog('🎉 Semua jurnal telah selesai terisi!');
        break;
      }

      const item = currentUnfilled[0];
      let activityText = GENERAL_ACTIVITIES[completed % GENERAL_ACTIVITIES.length];

      if (mode === 'custom' && customLines.length > 0) {
        activityText = customLines[completed % customLines.length];
      } else if (mode === 'preset-random') {
        activityText = GENERAL_ACTIVITIES[Math.floor(Math.random() * GENERAL_ACTIVITIES.length)];
      }

      progressStatus.textContent = `Mengisi (${completed + 1}/${total}): ${item.dateFormatted}...`;
      appendLog(`[${completed + 1}/${total}] Tanggal: ${item.dateFormatted}`);

      const success = await fillSingleJournal(item.element, activityText);
      if (success) completed++;

      const pct = Math.round((completed / total) * 100);
      progressBar.style.width = `${pct}%`;
      progressPercent.textContent = `${pct}%`;

      updateStats();

      if (i < total - 1 && !cancelRequested) {
        appendLog(`⏳ Menunggu jeda ${delaySec / 1000} detik...`);
        await sleep(delaySec);
      }
    }

    isRunning = false;
    startBtn.style.display = 'inline-flex';
    stopBtn.style.display = 'none';
    progressStatus.textContent = cancelRequested ? 'Dihentikan' : 'Selesai!';
    appendLog(`🏁 Selesai! Berhasil memproses ${completed} dari ${total} hari.`);
    populateDateRangeSelectors();
    populateSameDateSelector();
    populateLeaveDateSelector();
  }

  // Render preview daftar kegiatan dari file Excel / CSV
  function renderImportPreviewList(items) {
    const container = document.getElementById('kaf-import-preview-container');
    const list = document.getElementById('kaf-import-preview-list');
    const countLabel = document.getElementById('kaf-import-count');
    if (!container || !list || !countLabel) return;

    list.innerHTML = '';
    countLabel.textContent = `${items.length} hari siap diisi`;
    container.style.display = items.length > 0 ? 'flex' : 'none';

    items.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = 'kaf-preview-item';

      const header = document.createElement('div');
      header.className = 'kaf-preview-header';

      const dateEl = document.createElement('div');
      dateEl.className = 'kaf-preview-date';
      dateEl.textContent = `📅 ${item.dateIso}${item.status !== 'hadir' ? ` [${item.status.toUpperCase()}]` : ''}`;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'kaf-mini-pill';
      removeBtn.textContent = 'Hapus';
      removeBtn.title = 'Kecualikan tanggal ini';
      removeBtn.addEventListener('click', () => {
        currentImportedPlan.splice(index, 1);
        renderImportPreviewList(currentImportedPlan);
        const submitBtn = document.getElementById('kaf-submit-import-btn');
        if (submitBtn) submitBtn.disabled = currentImportedPlan.length === 0;
      });

      header.appendChild(dateEl);
      header.appendChild(removeBtn);

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'kaf-input';
      input.style.fontSize = '12px';
      input.style.padding = '6px 10px';
      input.value = item.activityText;
      input.addEventListener('input', () => {
        currentImportedPlan[index].activityText = input.value;
      });

      card.appendChild(header);
      card.appendChild(input);
      list.appendChild(card);
    });
  }

  // Auto-Fill dari File Excel / CSV + Auto-Pagination
  async function startImportAutoFill() {
    if (isRunning) return;
    if (!currentImportedPlan || currentImportedPlan.length === 0) {
      alert('Silakan upload file Excel/CSV yang valid terlebih dahulu!');
      return;
    }

    isRunning = true;
    cancelRequested = false;

    const submitBtn = document.getElementById('kaf-submit-import-btn');
    const stopBtn = document.getElementById('kaf-stop-import-btn');
    const progressBox = document.getElementById('kaf-progress-container');
    const progressBar = document.getElementById('kaf-progress-bar');
    const progressStatus = document.getElementById('kaf-progress-status');
    const progressPercent = document.getElementById('kaf-progress-percent');
    const autoPaginate = document.getElementById('kaf-import-autopage')?.checked ?? true;

    submitBtn.disabled = true;
    stopBtn.style.display = 'inline-flex';
    progressBox.style.display = 'flex';
    progressBar.style.width = '0%';
    progressPercent.textContent = '0%';

    const delaySec = parseFloat(document.getElementById('kaf-delay')?.value || '2.5') * 1000;
    const remainingMap = new Map();
    currentImportedPlan.forEach((item) => {
      if (item.dateIso && item.activityText && item.activityText.trim()) {
        remainingMap.set(item.dateIso, item.activityText.trim());
      }
    });

    const totalTarget = remainingMap.size;
    let completed = 0;
    let pageHops = 0;
    const maxPageHops = 30;

    appendLog(`🚀 Memulai pengisian ${totalTarget} tanggal dari file Excel (Auto-Pagination: ${autoPaginate ? 'ON' : 'OFF'})...`);

    while (remainingMap.size > 0 && !cancelRequested && pageHops < maxPageHops) {
      const currentPage = getCurrentPaginationPage() || '1';
      const unfilledRows = getUnfilledRows();

      // Filter baris kosong di halaman aktif yang tanggalnya ada di file Excel
      const matchedRows = [];
      for (const row of unfilledRows) {
        const rowIso = parseFlexibleDateToIso(row.dateIso) || parseFlexibleDateToIso(row.dateFormatted);
        if (rowIso && remainingMap.has(rowIso)) {
          matchedRows.push({ row, rowIso, activityText: remainingMap.get(rowIso) });
        }
      }

      appendLog(`📄 Halaman ${currentPage}: ditemukan ${matchedRows.length} tanggal cocok yang belum diisi.`);

      for (let i = 0; i < matchedRows.length; i++) {
        if (cancelRequested) {
          appendLog('🛑 Pengisian dihentikan oleh pengguna.');
          break;
        }

        const match = matchedRows[i];
        progressStatus.textContent = `Hal ${currentPage} (${completed + 1}/${totalTarget}): ${match.row.dateFormatted}...`;
        appendLog(`[${completed + 1}/${totalTarget}] ${match.rowIso} -> "${match.activityText.slice(0, 42)}..."`);

        let targetLink = match.row.element;
        if (!document.body.contains(targetLink)) {
          const freshRows = getUnfilledRows();
          for (const fr of freshRows) {
            const frIso = parseFlexibleDateToIso(fr.dateIso) || parseFlexibleDateToIso(fr.dateFormatted);
            if (frIso === match.rowIso) {
              targetLink = fr.element;
              break;
            }
          }
        }

        if (!targetLink || !document.body.contains(targetLink)) {
          appendLog(`⚠️ Baris ${match.rowIso} sudah tidak ditemukan di halaman.`);
          continue;
        }

        const success = await fillSingleJournal(targetLink, match.activityText);
        if (success) {
          completed++;
          remainingMap.delete(match.rowIso);
        } else {
          appendLog(`⚠️ Gagal mengisi ${match.rowIso}`);
        }

        const pct = Math.round((completed / totalTarget) * 100);
        progressBar.style.width = `${pct}%`;
        progressPercent.textContent = `${pct}%`;
        updateStats();

        if (!cancelRequested && (i < matchedRows.length - 1 || remainingMap.size > 0)) {
          appendLog(`⏳ Menunggu jeda ${delaySec / 1000} detik...`);
          await sleep(delaySec);
        }
      }

      if (cancelRequested || remainingMap.size === 0) break;

      if (autoPaginate) {
        appendLog(`➡️ Masih ada ${remainingMap.size} tanggal tersisa. Pindah ke halaman berikutnya...`);
        progressStatus.textContent = 'Pindah ke halaman berikutnya...';
        const moved = await goToNextPaginationPage();
        if (!moved) {
          appendLog('ℹ️ Sudah mencapai halaman terakhir pagination.');
          break;
        }
        pageHops++;
        updateStats();
      } else {
        break;
      }
    }

    isRunning = false;
    submitBtn.disabled = false;
    stopBtn.style.display = 'none';
    progressStatus.textContent = cancelRequested ? 'Dihentikan' : 'Selesai!';

    if (remainingMap.size === 0) {
      appendLog(`🏁 Selesai! Semua ${completed} tanggal dari file Excel berhasil diproses.`);
    } else {
      appendLog(`🏁 Selesai! Terisi ${completed}/${totalTarget}. (${remainingMap.size} tanggal tidak ditemukan di halaman kosong / sudah terisi sebelumnya).`);
    }

    populateDateRangeSelectors();
    populateSameDateSelector();
    populateLeaveDateSelector();
  }

  // Jalankan ketika DOM siap
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
