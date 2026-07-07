import { Logger } from '@nestjs/common';

interface Entry {
  value: string;
  /** epoch ms when this key expires, or null for no expiry. */
  expiresAt: number | null;
}

/**
 * A tiny in-process, in-memory stand-in for the subset of the ioredis command
 * surface this app uses (OTP throttling, the access-token blocklist, health
 * ping). It removes the need to run a Redis server for local/simple hosting.
 *
 * Caveats (acceptable "for now"): state lives in the Node process, so it is not
 * shared across instances and is cleared on restart. That is fine for a single
 * local instance — short-lived data (OTP throttle windows, access-token
 * blocklist entries bounded by the access-token TTL) simply resets on reboot.
 * Swap this back for a real Redis client when scaling horizontally.
 */
export class InMemoryRedis {
  private readonly store = new Map<string, Entry>();
  private readonly logger = new Logger('InMemoryRedis');

  constructor() {
    this.logger.log('Using in-memory cache (no Redis server required)');
  }

  private isExpired(entry: Entry): boolean {
    return entry.expiresAt !== null && entry.expiresAt <= Date.now();
  }

  /** Reads a live entry, evicting it first if it has expired. */
  private live(key: string): Entry | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (this.isExpired(entry)) {
      this.store.delete(key);
      return undefined;
    }
    return entry;
  }

  async get(key: string): Promise<string | null> {
    return this.live(key)?.value ?? null;
  }

  /**
   * Supports `set(key, value)` and the `EX <seconds>` / `PX <ms>` options used
   * in this codebase. Other option forms are ignored.
   */
  async set(key: string, value: string, ...args: (string | number)[]): Promise<'OK'> {
    let expiresAt: number | null = null;
    for (let i = 0; i < args.length - 1; i++) {
      const flag = String(args[i]).toUpperCase();
      if (flag === 'EX') expiresAt = Date.now() + Number(args[i + 1]) * 1000;
      else if (flag === 'PX') expiresAt = Date.now() + Number(args[i + 1]);
    }
    this.store.set(key, { value: String(value), expiresAt });
    return 'OK';
  }

  async del(...keys: string[]): Promise<number> {
    let removed = 0;
    for (const key of keys) if (this.store.delete(key)) removed++;
    return removed;
  }

  async incr(key: string): Promise<number> {
    const entry = this.live(key);
    const next = (entry ? Number(entry.value) || 0 : 0) + 1;
    this.store.set(key, { value: String(next), expiresAt: entry?.expiresAt ?? null });
    return next;
  }

  async expire(key: string, seconds: number): Promise<number> {
    const entry = this.live(key);
    if (!entry) return 0;
    entry.expiresAt = Date.now() + seconds * 1000;
    return 1;
  }

  async exists(...keys: string[]): Promise<number> {
    let count = 0;
    for (const key of keys) if (this.live(key)) count++;
    return count;
  }

  async ping(): Promise<'PONG'> {
    return 'PONG';
  }

  async quit(): Promise<'OK'> {
    this.store.clear();
    return 'OK';
  }

  async disconnect(): Promise<void> {
    this.store.clear();
  }

  /** ioredis emits lifecycle events; nothing depends on them here. No-op. */
  on(): this {
    return this;
  }
}
