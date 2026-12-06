import { CacheService } from './cache.service';

describe('CacheService (node-cache, Redis-compatible API)', () => {
  let cache: CacheService;

  beforeEach(() => {
    cache = new CacheService({ checkperiod: 0 });
  });

  afterEach(() => cache.onModuleDestroy());

  it('get/set/del/exists', async () => {
    expect(await cache.get('k')).toBeNull();
    await cache.set('k', 'v');
    expect(await cache.get('k')).toBe('v');
    expect(await cache.exists('k')).toBe(1);
    expect(await cache.ttl('k')).toBe(-1); // no TTL => never expires
    expect(await cache.del('k')).toBe(1);
    expect(await cache.exists('k')).toBe(0);
  });

  it('set with TTL and expire', async () => {
    await cache.set('k', 'v', 60);
    expect(await cache.ttl('k')).toBeGreaterThan(0);
    expect(await cache.expire('k', 120)).toBe(1);
    expect(await cache.expire('missing', 10)).toBe(0);
  });

  it('mget/mset/incr', async () => {
    await cache.mset({ a: '1', b: '2' });
    expect(await cache.mget(['a', 'b', 'c'])).toEqual(['1', '2', null]);
    expect(await cache.incr('a')).toBe(2);
    expect(await cache.incr('n')).toBe(1);
  });

  it('hash operations', async () => {
    expect(await cache.hset('h', 'f', 'v')).toBe(1);
    expect(await cache.hset('h', 'f', 'v2')).toBe(0);
    expect(await cache.hget('h', 'f')).toBe('v2');
    expect(await cache.hget('h', 'x')).toBeNull();
    expect(await cache.hdel('h', ['f', 'x'])).toBe(1);
    expect(await cache.exists('h')).toBe(0); // empty hash removed
  });

  it('set operations keep TTL', async () => {
    expect(await cache.sadd('s', ['a', 'b', 'a'])).toBe(2);
    await cache.expire('s', 100);
    await cache.sadd('s', ['c']);
    expect(await cache.ttl('s')).toBeGreaterThan(0);
    expect((await cache.smembers('s')).sort()).toEqual(['a', 'b', 'c']);
    expect(await cache.sismember('s', 'a')).toBe(1);
    expect(await cache.sismember('s', 'z')).toBe(0);
    expect(await cache.srem('s', ['a', 'b', 'c'])).toBe(3);
    expect(await cache.smembers('s')).toEqual([]);
  });

  it('list operations', async () => {
    expect(await cache.lpush('l', ['a', 'b', 'c'])).toBe(3); // [c, b, a]
    expect(await cache.lrange('l', 0, -1)).toEqual(['c', 'b', 'a']);
    expect(await cache.llen('l')).toBe(3);
    expect(await cache.rpop('l')).toBe('a');
    expect(await cache.rpop('empty')).toBeNull();
  });

  it('throws WRONGTYPE on type mismatch', async () => {
    await cache.sadd('s', ['a']);
    await expect(cache.get('s')).rejects.toThrow('WRONGTYPE');
    await expect(cache.hget('s', 'f')).rejects.toThrow('WRONGTYPE');
  });

  it('getOrSet and delPattern', async () => {
    const fetch = jest.fn().mockResolvedValue({ id: 1 });
    expect(await cache.getOrSet('room:1', fetch, 60)).toEqual({ id: 1 });
    expect(await cache.getOrSet('room:1', fetch, 60)).toEqual({ id: 1 });
    expect(fetch).toHaveBeenCalledTimes(1);
    await cache.set('room:2', 'x');
    expect(await cache.delPattern('room:')).toBe(2);
  });
});
