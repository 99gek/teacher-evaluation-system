// Safe HTML: html`...` escapes each value (NFR-10) unless the value is already safe (from html``).
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const ENT = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ENT[c]);
const part = (v) => (v instanceof Safe ? v.s : Array.isArray(v) ? v.map(part).join('') : v === false || v == null ? '' : escape(v));
export const html = (strings, ...values) => new Safe(strings.reduce((out, s, i) => out + s + (i < values.length ? part(values[i]) : ''), ''));

// Two decimal places, half up (4.075 -> 4.08), tabular figures in the page.
export const formatScore = (x) => (Math.round((x + Number.EPSILON) * 100 + 1e-9) / 100).toFixed(2);
