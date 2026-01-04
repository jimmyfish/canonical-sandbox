import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { join } from 'path';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: +configService.get('DB_PORT', 5432),
        username: configService.get('DB_USERNAME', 'postgres'),
        password: configService.get('DB_PASSWORD', 'postgres'),
        database: configService.get('DB_DATABASE', 'lumina'),
        // Use autoLoadEntities for entity discovery (works better with Vitest)
        // Don't specify entities path - let autoLoadEntities handle it
        // entities: [join(__dirname, '..', '**', '*.entity.{ts,js}')],
        // Only load migrations in non-test environments to avoid syntax errors
        ...(process.env.NODE_ENV !== 'test'
          ? { migrations: [join(__dirname, '..', 'migrations', '*.{ts,js}')] }
          : {}),
        synchronize: configService.get('APP_ENV') === 'development' || process.env.NODE_ENV === 'test',
        logging: configService.get('APP_ENV') === 'development',
        autoLoadEntities: true,
      }),
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}
