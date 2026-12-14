// Base class of the repositories (Appendix D.2). Subclasses convert records to objects (toObject)
// and objects to records (toRecord).
export class Repository {
  // expand: the relations that a record brings with it, if any.
  constructor(db, table, expand = '') {
    if (new.target === Repository) throw new TypeError('Repository is abstract');
    this.db = db;
    this.table = table;
    this.expand = expand;
  }
  toObject(record) { return record; }
  toRecord(object) { return object; }
  async find(id) {
    if (typeof id !== 'string' || !/^[a-z0-9]{15}$/.test(id)) return null;
    const r = await this.db.get(this.table, id, this.expand);
    return r && this.toObject(r);
  }
  async findAll(sort = '@rowid') { return (await this.db.list(this.table, '', {}, { sort })).map((r) => this.toObject(r)); }
  // Creates the record if the object has no id, otherwise updates it. Sets the id of a new object.
  async save(object) {
    if (object.id) await this.db.update(this.table, object.id, this.toRecord(object));
    else object.id = await this.db.create(this.table, this.toRecord(object));
    return object;
  }
  async delete(id) { await this.db.delete(this.table, id); }
  async any(filter, values) { return (await this.db.list(this.table, filter, values, { limit: 1 })).length > 0; }
}
