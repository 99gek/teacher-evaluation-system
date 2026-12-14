import layout from '../views/layout.js';

// Makes the HTML pages. A page is a module in src/views/pages/ whose default export is
// (data) => ({ title, body }), where body is html`...`. The layout adds the navigation bar and the messages.
export class View {
  #folder; #pages = new Map();
  constructor(folder = new URL('../views/pages/', import.meta.url)) { this.#folder = folder; }

  async render(page, data) {
    if (!this.#pages.has(page)) this.#pages.set(page, (await import(new URL(`${page}.js`, this.#folder))).default);
    return layout(this.#pages.get(page)(data), data).toString();
  }
}
