export class PublicCache {
  constructor(ttl = 600_000, maxEntries = 512) {
    this.ttl = ttl;
    this.maxEntries = maxEntries;
    this.entries = new Map();
  }

  get(key, load) {
    const existing = this.entries.get(key);
    if (existing && existing.expires > Date.now()) return existing.value;
    this.entries.delete(key);
    if (this.entries.size >= this.maxEntries) this.entries.delete(this.entries.keys().next().value);
    const entry = { expires: Infinity, value: null };
    entry.value = Promise.resolve().then(load).then((value) => {
      entry.expires = Date.now() + this.ttl;
      return value;
    }, (error) => {
      if (this.entries.get(key) === entry) this.entries.delete(key);
      throw error;
    });
    this.entries.set(key, entry);
    return entry.value;
  }

  clear() {
    this.entries.clear();
  }
}
