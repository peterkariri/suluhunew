import { Global, Module, type OnApplicationShutdown } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import type Redis from 'ioredis';
import { InMemoryRedis } from './in-memory-redis';
import { REDIS_CLIENT } from './redis.constants';

/**
 * Provides the shared cache client used for OTP throttling, the access-token
 * blocklist, and health checks.
 *
 * To keep the platform runnable with zero infrastructure, this now provides an
 * in-process {@link InMemoryRedis} rather than connecting to a Redis server.
 * The provider is typed as ioredis' `Redis` so consumers are unchanged; swap
 * the factory back to `new Redis(config.redis.url)` to use a real server.
 */
@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: (): Redis => new InMemoryRedis() as unknown as Redis,
    },
  ],
  exports: [REDIS_CLIENT],
})
export class RedisModule implements OnApplicationShutdown {
  constructor(private readonly moduleRef: ModuleRef) {}

  async onApplicationShutdown(): Promise<void> {
    const client = this.moduleRef.get<Redis>(REDIS_CLIENT, { strict: false });
    await client?.quit();
  }
}
