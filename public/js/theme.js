// Light or dark mode. This file loads before the page shows, so that the page does not flash in the other mode.
// The first visit uses the setting of the computer. After a click on the button, the browser keeps the choice.
(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const saved = () => { try { return localStorage.getItem('theme'); } catch { return null; } };
  const show = (mode) => {
    root.dataset.bsTheme = mode;
    document.querySelector('[data-theme-toggle]')?.setAttribute('aria-pressed', String(mode === 'dark'));
  };
  const wanted = () => (['light', 'dark'].includes(saved()) ? saved() : system.matches ? 'dark' : 'light');
  show(wanted());
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('[data-theme-toggle]');
    show(wanted());
    button.hidden = false;
    button.addEventListener('click', () => {
      const mode = root.dataset.bsTheme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', mode); } catch { /* the choice stays for this page only */ }
      show(mode);
    });
  });
  system.addEventListener('change', () => show(wanted()));
  // A report prints in the light mode (REQ-49).
  addEventListener('beforeprint', () => show('light'));
  addEventListener('afterprint', () => show(wanted()));
})();
