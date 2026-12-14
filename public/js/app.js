// Print button of the report (UC11). No inline scripts: the Content Security Policy allows only files.
for (const b of document.querySelectorAll('[data-print]')) b.addEventListener('click', () => window.print());

// A double click sends a form only one time.
document.addEventListener('submit', (e) => setTimeout(() => e.target.querySelectorAll('[type=submit]').forEach((b) => { b.disabled = true; })));
window.addEventListener('pageshow', (e) => { if (e.persisted) document.querySelectorAll('[type=submit]:disabled').forEach((b) => { b.disabled = false; }); });
