import { describe, it, expect, beforeEach, vi } from 'vitest';
import { RedisService } from './redis.service';
import { RedisClientType } from 'redis';

describe('RedisService', () => {
  let redisService: RedisService;
  let redisClient: RedisClientType;

  beforeEach(() => {
    redisClient = {
      get: vi.fn(),
      set: vi.fn(),
      setEx: vi.fn(),
      del: vi.fn(),
      exists: vi.fn(),
      expire: vi.fn(),
      keys: vi.fn(),
      quit: vi.fn(),
    } as unknown as RedisClientType;

    // @ts-expect-error - Bypassing NestJS DI for unit testing
    redisService = new RedisService(redisClient);
  });

  describe('get', () => {
    it('should get value from Redis', async () => {
      const key = 'test:key';
      const value = 'test-value';

      vi.mocked(redisClient.get).mockResolvedValue(value);

      const result = await redisService.get(key);

      expect(redisClient.get).toHaveBeenCalledWith(key);
      expect(result).toBe(value);
    });

    it('should return null if key does not exist', async () => {
      const key = 'non-existent:key';

      vi.mocked(redisClient.get).mockResolvedValue(null);

      const result = await redisService.get(key);

      expect(result).toBeNull();
    });
  });

  describe('set', () => {
    it('should set value in Redis without TTL', async () => {
      const key = 'test:key';
      const value = 'test-value';

      vi.mocked(redisClient.set).mockResolvedValue('OK');

      await redisService.set(key, value);

      expect(redisClient.set).toHaveBeenCalledWith(key, value);
      expect(redisClient.setEx).not.toHaveBeenCalled();
    });

    it('should set value in Redis with TTL', async () => {
      const key = 'test:key';
      const value = 'test-value';
      const ttl = 3600;

      vi.mocked(redisClient.setEx).mockResolvedValue('OK');

      await redisService.set(key, value, ttl);

      expect(redisClient.setEx).toHaveBeenCalledWith(key, ttl, value);
      expect(redisClient.set).not.toHaveBeenCalled();
    });
  });

  describe('del', () => {
    it('should delete key from Redis', async () => {
      const key = 'test:key';

      vi.mocked(redisClient.del).mockResolvedValue(1);

      await redisService.del(key);

      expect(redisClient.del).toHaveBeenCalledWith(key);
    });
  });

  describe('exists', () => {
    it('should return true if key exists', async () => {
      const key = 'test:key';

      vi.mocked(redisClient.exists).mockResolvedValue(1);

      const result = await redisService.exists(key);

      expect(redisClient.exists).toHaveBeenCalledWith(key);
      expect(result).toBe(true);
    });

    it('should return false if key does not exist', async () => {
      const key = 'non-existent:key';

      vi.mocked(redisClient.exists).mockResolvedValue(0);

      const result = await redisService.exists(key);

      expect(result).toBe(false);
    });
  });

  describe('expire', () => {
    it('should set expiration on key', async () => {
      const key = 'test:key';
      const seconds = 3600;

      vi.mocked(redisClient.expire).mockResolvedValue(true);

      await redisService.expire(key, seconds);

      expect(redisClient.expire).toHaveBeenCalledWith(key, seconds);
    });
  });

  describe('keys', () => {
    it('should return matching keys', async () => {
      const pattern = 'test:*';
      const keys = ['test:1', 'test:2', 'test:3'];

      vi.mocked(redisClient.keys).mockResolvedValue(keys);

      const result = await redisService.keys(pattern);

      expect(redisClient.keys).toHaveBeenCalledWith(pattern);
      expect(result).toEqual(keys);
    });

    it('should return empty array if no keys match', async () => {
      const pattern = 'non-existent:*';

      vi.mocked(redisClient.keys).mockResolvedValue([]);

      const result = await redisService.keys(pattern);

      expect(result).toEqual([]);
    });
  });

  describe('onModuleDestroy', () => {
    it('should quit Redis client', async () => {
      vi.mocked(redisClient.quit).mockResolvedValue('OK');

      await redisService.onModuleDestroy();

      expect(redisClient.quit).toHaveBeenCalled();
    });
  });
});

