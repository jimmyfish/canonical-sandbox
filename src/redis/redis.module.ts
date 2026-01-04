import {
  Module,
  Global,
  OnModuleInit,
  OnModuleDestroy,
  Inject,
} from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { RedisService } from './redis.service';
import { createClient, RedisClientType } from 'redis';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    RedisService,
    {
      provide: 'REDIS_CLIENT',
      useFactory: async (configService: ConfigService) => {
        const client = createClient({
          socket: {
            host: configService.get('REDIS_HOST', 'localhost'),
            port: +configService.get('REDIS_PORT', 6379),
            reconnectStrategy: (retries) => {
              if (retries > 10) {
                console.error('Redis: Too many reconnection attempts');
                return new Error('Redis: Connection failed');
              }
              return Math.min(retries * 50, 1000);
            },
          },
          password: configService.get('REDIS_PASSWORD') || undefined,
        });

        client.on('error', (err) => {
          console.error('Redis Client Error:', err);
        });

        client.on('connect', () => {
          console.log('Redis Client Connected');
        });

        client.on('ready', () => {
          console.log('Redis Client Ready');
        });

        client.on('reconnecting', () => {
          console.log('Redis Client Reconnecting...');
        });

        try {
          await client.connect();
        } catch (error) {
          console.error('Failed to connect to Redis:', error);
          throw error;
        }

        return client;
      },
      inject: [ConfigService],
    },
  ],
  exports: [RedisService],
})
export class RedisModule implements OnModuleInit, OnModuleDestroy {
  constructor(
    @Inject('REDIS_CLIENT')
    private readonly redisClient: RedisClientType,
  ) {}

  async onModuleInit() {
    // Connection is already established in useFactory
    // This hook can be used for additional initialization if needed
  }

  async onModuleDestroy() {
    if (this.redisClient && this.redisClient.isOpen) {
      await this.redisClient.quit();
      console.log('Redis Client Disconnected');
    }
  }
}
