// KejarPKL AutoFill Assistant - Popup Script
// Sinkronisasi 1 tema antara popup dan in-page widget

document.addEventListener('DOMContentLoaded', () => {
  const themeToggleBtn = document.getElementById('popup-theme-toggle');

  // Load tema tersimpan dari chrome.storage.local
  if (chrome && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['kejar_theme_mode'], (res) => {
      const mode = res.kejar_theme_mode || 'light';
      document.body.setAttribute('data-kaf-theme', mode);
    });
  }

  // Toggle tema dari popup
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const current = document.body.getAttribute('data-kaf-theme') === 'dark' ? 'light' : 'dark';
      document.body.setAttribute('data-kaf-theme', current);

      if (chrome && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ kejar_theme_mode: current });
      }
    });
  }

  // Tombol Buka Kejar.id
  const openBtn = document.getElementById('open-kejar-btn');
  if (openBtn) {
    openBtn.addEventListener('click', () => {
      chrome.tabs.create({ url: 'https://app.kejar.id/student/new-dashboard' });
    });
  }
});
