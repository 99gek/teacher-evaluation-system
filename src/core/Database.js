import PocketBase from 'pocketbase';
import { randomInt } from 'node:crypto';

// Singleton (Appendix D.3): the only connection to PocketBase. Only the repositories use it.
// User input goes into filters only as named parameters ({:name}), never into the filter text (NFR-9).
export class Database {
  static #instance = null;
  #client;
  #url;
  #login;
  #pending = null;

  constructor(url) {
    if (Database.#instance) throw new Error('Database is a singleton: use Database.getInstance()');
    this.#url = url;
    this.#client = new PocketBase(url);
    this.#client.autoCancellation(false);
  }

  static getInstance(url) {
    if (!Database.#instance) Database.#instance = new Database(url);
    return Database.#instance;
  }

  // The server logs in as the PocketBase superuser.
  async connect(email, password) {
    this.#login = () => this.#client.collection('_superusers').authWithPassword(email, password);
    await this.#login();
  }

  // The login ends after 24 hours, or when npm run setup runs again. PocketBase then refuses the request:
  // log in again and try one more time. Requests at the same time share one login.
  async #send(work) {
    const token = this.#client.authStore.token;
    try { return await work(); } catch (e) {
      const refused = [e, ...Object.values(e.response?.data?.requests ?? {}).map((r) => r.response ?? {})];
      if (!refused.some((r) => [401, 403].includes(r.status))) throw e;
      const now = this.#client.authStore.token; // empty after a 401; different if another request logged in
      if (this.#pending || !now || now === token) await (this.#pending ??= this.#login().finally(() => { this.#pending = null; }));
      return work();
    }
  }

  // Returns the user record if the email and password are correct, otherwise null.
  async checkPassword(email, password) {
    const client = new PocketBase(this.#url);
    client.autoCancellation(false);
    try { return (await client.collection('users').authWithPassword(email, password)).record; } catch (e) {
      if (e.status === 400) return null;
      throw e;
    }
  }

  // options: { sort, expand, limit }
  async list(table, filter = '', values = {}, { sort, expand, limit } = {}) {
    const query = { filter: filter ? this.#client.filter(filter, values) : '', ...(sort && { sort }), ...(expand && { expand }) };
    if (limit) return (await this.#send(() => this.#client.collection(table).getList(1, limit, { ...query, skipTotal: true }))).items;
    return this.#send(() => this.#client.collection(table).getFullList({ batch: 1000, ...query }));
  }

  async count(table, filter, values = {}) {
    return (await this.#send(() => this.#client.collection(table).getList(1, 1, { filter: this.#client.filter(filter, values), fields: 'id' }))).totalItems;
  }

  async get(table, id, expand = '') {
    try { return await this.#send(() => this.#client.collection(table).getOne(id, expand ? { expand } : {})); } catch (e) { if (e.status === 404) return null; throw e; }
  }

  async create(table, values) { return (await this.#send(() => this.#client.collection(table).create(values))).id; }
  async update(table, id, values) { await this.#send(() => this.#client.collection(table).update(id, values)); }
  async delete(table, id) { await this.#send(() => this.#client.collection(table).delete(id)); }

  // A request { table, values } creates, { table, id, values } updates and { table, id } deletes a record.
  // PocketBase does all the requests or none of them.
  async batch(requests) {
    await this.#send(() => {
      const batch = this.#client.createBatch();
      for (const { table, id, values } of requests) {
        const records = batch.collection(table);
        if (!id) records.create(values); else if (values) records.update(id, values); else records.delete(id);
      }
      return batch.send();
    });
  }

  // A PocketBase id: 15 characters a-z and 0-9. Used to link the records of one batch.
  newId() {
    const a = 'abcdefghijklmnopqrstuvwxyz0123456789';
    return Array.from({ length: 15 }, () => a[randomInt(a.length)]).join('');
  }
}
