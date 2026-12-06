import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import NodeCache = require('node-cache');

export interface CacheConfig {
  stdTTL?: number;
  checkperiod?: number;
  useClones?: boolean;
}

type CacheHash = Record<string, string>;

// Structured values are stored as tagged plain objects so node-cache can clone
// them safely and we can detect type mismatches (like Redis WRONGTYPE).
type StoredHash = { __type: 'hash'; fields: CacheHash };
type StoredSet = { __type: 'set'; members: string[] };
type StoredList = { __type: 'list'; items: string[] };
type Structured = StoredHash | StoredSet | StoredList;

const isStructured = (value: unknown): value is Structured =>
  typeof value === 'object' &&
  value !== null &&
  ['hash', 'set', 'list'].includes((value as Structured).__type);

/**
 * In-memory cache backed by node-cache.
 *
 * Exposes the same API as the old Redis service (get/set/del/exists, multi,
 * hash, set and list operations) so it can be used as a drop-in replacement,
 * plus a few cache helpers (getOrSet, delPattern, flush, stats).
 *
 * Semantics follow Redis where it matters:
 * - `set` without a TTL never expires.
 * - Hash/set/list writes keep the key's existing TTL.
 * - Hashes, sets and lists are removed once they become empty.
 * - Using a key with the wrong data type throws a WRONGTYPE error.
 *
 * Note: data lives in this process's memory only. It is lost on restart and
 * is not shared between multiple server instances.
 */
@Injectable()
export class CacheService implements OnModuleDestroy {
  private readonly cache: NodeCache;
  private readonly logger = new Logger(CacheService.name);

  constructor(config: CacheConfig = {}) {
    this.cache = new NodeCache({
      stdTTL: config.stdTTL ?? 3600,
      checkperiod: config.checkperiod ?? 120,
      useClones: config.useClones ?? true,
    });

    this.cache.on('expired', (key: string) => {
      this.logger.debug(`Cache key expired: ${key}`);
    });

    this.cache.on('flush', () => {
      this.logger.log('Cache flushed');
    });
  }

  onModuleDestroy() {
    // Stops the expiry check interval so the process can exit cleanly
    this.cache.close();
  }

  // ---------------------------------------------------------------------------
  // Internal helpers
  // ---------------------------------------------------------------------------

  /** Remaining TTL in seconds for an existing key (0 = no expiry). */
  private remainingTtl(key: string): number {
    const expiresAt = this.cache.getTtl(key);
    if (!expiresAt) return 0;
    return Math.max(1, Math.ceil((expiresAt - Date.now()) / 1000));
  }

  /** Write a value while keeping the key's current TTL (like Redis does for HSET/SADD/LPUSH). */
  private writeKeepTtl(key: string, value: unknown): void {
    const ttl = this.cache.has(key) ? this.remainingTtl(key) : 0;
    this.cache.set(key, value, ttl);
  }

  private wrongType(key: string, expected: string): Error {
    return new Error(
      `WRONGTYPE Operation against key "${key}" holding the wrong kind of value (expected ${expected})`,
    );
  }

  private readStructured<T extends Structured>(
    key: string,
    type: T['__type'],
  ): T | undefined {
    const value = this.cache.get<unknown>(key);
    if (value === undefined) return undefined;
    if (!isStructured(value) || value.__type !== type) {
      throw this.wrongType(key, type);
    }
    return value as T;
  }

  private readHash(key: string): CacheHash | undefined {
    return this.readStructured<StoredHash>(key, 'hash')?.fields;
  }

  private readSet(key: string): string[] | undefined {
    return this.readStructured<StoredSet>(key, 'set')?.members;
  }

  private readList(key: string): string[] | undefined {
    return this.readStructured<StoredList>(key, 'list')?.items;
  }

  private writeHash(key: string, fields: CacheHash): void {
    this.writeKeepTtl(key, { __type: 'hash', fields } satisfies StoredHash);
  }

  private writeSet(key: string, members: Iterable<string>): void {
    this.writeKeepTtl(key, {
      __type: 'set',
      members: Array.from(members),
    } satisfies StoredSet);
  }

  private writeList(key: string, items: string[]): void {
    this.writeKeepTtl(key, { __type: 'list', items } satisfies StoredList);
  }

  /** Plain string/JSON values only — structured values are hidden from get(). */
  private readPlain<T>(key: string): T | undefined {
    const value = this.cache.get<unknown>(key);
    if (isStructured(value)) throw this.wrongType(key, 'string');
    return value as T | undefined;
  }

  // ---------------------------------------------------------------------------
  // Basic operations (Redis-compatible)
  // ---------------------------------------------------------------------------

  /** Get a value. Returns null when the key does not exist. */
  async get<T = string>(key: string): Promise<T | null> {
    const value = this.readPlain<T>(key);
    this.logger.debug(`Cache ${value !== undefined ? 'hit' : 'miss'}: ${key}`);
    return value === undefined ? null : value;
  }

  /** Set a value. Without a TTL (seconds) the key never expires. */
  async set<T = string>(key: string, value: T, ttl?: number): Promise<void> {
    this.cache.set(key, value, ttl && ttl > 0 ? ttl : 0);
    this.logger.debug(`Cache set: ${key} (TTL: ${ttl || 'none'}s)`);
  }

  /** Delete one or more keys. Returns the number of keys removed. */
  async del(key: string | string[]): Promise<number> {
    const deleted = this.cache.del(key);
    this.logger.debug(
      `Cache deleted: ${Array.isArray(key) ? key.join(', ') : key} (${deleted} keys)`,
    );
    return deleted;
  }

  /** Returns 1 if the key exists, 0 otherwise. */
  async exists(key: string): Promise<number> {
    return this.cache.has(key) ? 1 : 0;
  }

  async mget<T = string>(keys: string[]): Promise<(T | null)[]> {
    return keys.map((key) => {
      const value = this.cache.get<unknown>(key);
      if (isStructured(value)) return null; // Redis MGET returns nil for non-strings
      return value === undefined ? null : (value as T);
    });
  }

  async mset(keyValuePairs: Record<string, string>): Promise<void> {
    this.cache.mset(
      Object.entries(keyValuePairs).map(([key, val]) => ({ key, val, ttl: 0 })),
    );
  }

  /** Increment a numeric value (created as 0 if missing). Keeps the existing TTL. */
  async incr(key: string): Promise<number> {
    const current = this.readPlain<unknown>(key);
    const num = current === undefined ? 0 : Number(current);
    if (!Number.isInteger(num)) {
      throw new Error(`ERR value at "${key}" is not an integer`);
    }
    const next = num + 1;
    this.writeKeepTtl(key, String(next));
    return next;
  }

  /** Set a TTL (seconds) on an existing key. Returns 1 on success, 0 if the key does not exist. */
  async expire(key: string, seconds: number): Promise<number> {
    if (!this.cache.has(key)) return 0;
    if (seconds <= 0) {
      this.cache.del(key);
      return 1;
    }
    return this.cache.ttl(key, seconds) ? 1 : 0;
  }

  // ---------------------------------------------------------------------------
  // Hash operations
  // ---------------------------------------------------------------------------

  /** Returns 1 if the field is new, 0 if it was updated. */
  async hset(key: string, field: string, value: string): Promise<number> {
    const hash = this.readHash(key) ?? {};
    const isNew = !(field in hash) ? 1 : 0;
    hash[field] = value;
    this.writeHash(key, hash);
    return isNew;
  }

  async hget(key: string, field: string): Promise<string | null> {
    const hash = this.readHash(key);
    return hash && field in hash ? hash[field] : null;
  }

  async hgetall(key: string): Promise<CacheHash> {
    return this.readHash(key) ?? {};
  }

  /** Returns the number of fields removed. */
  async hdel(key: string, fields: string[]): Promise<number> {
    const hash = this.readHash(key);
    if (!hash) return 0;
    let removed = 0;
    for (const field of fields) {
      if (field in hash) {
        delete hash[field];
        removed++;
      }
    }
    if (Object.keys(hash).length === 0) this.cache.del(key);
    else if (removed > 0) this.writeHash(key, hash);
    return removed;
  }

  // ---------------------------------------------------------------------------
  // Set operations
  // ---------------------------------------------------------------------------

  /** Returns the number of members actually added. */
  async sadd(key: string, members: string[]): Promise<number> {
    const set = new Set(this.readSet(key) ?? []);
    const before = set.size;
    members.forEach((m) => set.add(m));
    this.writeSet(key, set);
    return set.size - before;
  }

  /** Returns the number of members actually removed. */
  async srem(key: string, members: string[]): Promise<number> {
    const existing = this.readSet(key);
    if (!existing) return 0;
    const set = new Set(existing);
    let removed = 0;
    members.forEach((m) => {
      if (set.delete(m)) removed++;
    });
    if (set.size === 0) this.cache.del(key);
    else if (removed > 0) this.writeSet(key, set);
    return removed;
  }

  async smembers(key: string): Promise<string[]> {
    return this.readSet(key) ?? [];
  }

  /** Returns 1 if the member is in the set, 0 otherwise. */
  async sismember(key: string, member: string): Promise<number> {
    return (this.readSet(key) ?? []).includes(member) ? 1 : 0;
  }

  // ---------------------------------------------------------------------------
  // List operations
  // ---------------------------------------------------------------------------

  /** Push elements to the head of the list (in order, like Redis). Returns the new length. */
  async lpush(key: string, elements: string[]): Promise<number> {
    const list = this.readList(key) ?? [];
    for (const el of elements) list.unshift(el);
    this.writeList(key, list);
    return list.length;
  }

  /** Remove and return the last element, or null if the list is empty. */
  async rpop(key: string): Promise<string | null> {
    const list = this.readList(key);
    if (!list || list.length === 0) return null;
    const value = list.pop()!;
    if (list.length === 0) this.cache.del(key);
    else this.writeList(key, list);
    return value;
  }

  /** Get a range of elements. Supports negative indexes like Redis (-1 = last). */
  async lrange(key: string, start: number, stop: number): Promise<string[]> {
    const list = this.readList(key) ?? [];
    const len = list.length;
    const from = start < 0 ? Math.max(len + start, 0) : start;
    const to = stop < 0 ? len + stop : Math.min(stop, len - 1);
    if (from > to || from >= len) return [];
    return list.slice(from, to + 1);
  }

  async llen(key: string): Promise<number> {
    return (this.readList(key) ?? []).length;
  }

  // ---------------------------------------------------------------------------
  // Cache helpers
  // ---------------------------------------------------------------------------

  /** Get from cache, or run fetchFn, cache its result and return it. */
  async getOrSet<T>(
    key: string,
    fetchFn: () => Promise<T>,
    ttl?: number,
  ): Promise<T> {
    const cached = this.readPlain<T>(key);
    if (cached !== undefined) {
      this.logger.debug(`Cache hit: ${key}`);
      return cached;
    }
    this.logger.debug(`Cache miss: ${key}`);

    const value = await fetchFn();
    await this.set(key, value, ttl);
    return value;
  }

  /** Delete all keys whose name contains the given pattern. */
  async delPattern(pattern: string): Promise<number> {
    const matchingKeys = this.cache.keys().filter((key) => key.includes(pattern));
    return matchingKeys.length > 0 ? this.del(matchingKeys) : 0;
  }

  async keys(): Promise<string[]> {
    return this.cache.keys();
  }

  /** Remaining TTL in seconds (-1 = no expiry, -2 = key does not exist), like Redis TTL. */
  async ttl(key: string): Promise<number> {
    if (!this.cache.has(key)) return -2;
    const remaining = this.remainingTtl(key);
    return remaining === 0 ? -1 : remaining;
  }

  async flush(): Promise<void> {
    this.cache.flushAll();
  }

  getStats() {
    return this.cache.getStats();
  }
}
