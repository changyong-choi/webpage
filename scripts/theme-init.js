(function () {
  var STORAGE_KEY = 'sel-asia-theme';
  var stored = localStorage.getItem(STORAGE_KEY);

  if (stored === 'dark' || stored === 'light') {
    document.documentElement.setAttribute('data-theme', stored);
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
