import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, type TypeOrmModuleOptions } from '@nestjs/typeorm';
import { validateEnvironment } from './config/env.validation';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { WellnessModule } from './wellness/wellness.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validate: validateEnvironment,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService): TypeOrmModuleOptions => {
        const databaseType = configService.get<string>('DB_TYPE', 'sqlite');
        const isProduction =
          configService.get<string>('NODE_ENV', 'development') === 'production';
        const synchronize =
          configService.get<string>(
            'DB_SYNCHRONIZE',
            isProduction ? 'false' : 'true',
          ) === 'true';
        if (isProduction && synchronize) {
          throw new Error(
            'DB_SYNCHRONIZE no puede estar activo en producción; usa migraciones',
          );
        }
        const logging =
          configService.get<string>('DB_LOGGING', 'false') === 'true';

        if (databaseType === 'postgres') {
          return {
            type: 'postgres' as const,
            host: configService.getOrThrow<string>('DB_HOST'),
            port: Number(configService.get<string>('DB_PORT', '5432')),
            username: configService.getOrThrow<string>('DB_USERNAME'),
            password: configService.getOrThrow<string>('DB_PASSWORD'),
            database: configService.getOrThrow<string>('DB_DATABASE'),
            autoLoadEntities: true,
            synchronize,
            logging,
          };
        }

        if (databaseType === 'sqlite') {
          return {
            type: 'sqlite' as const,
            database: configService.get<string>(
              'DB_DATABASE',
              'data/nutrifit.sqlite',
            ),
            autoLoadEntities: true,
            synchronize,
            logging,
          };
        }

        throw new Error(`DB_TYPE no soportado: ${databaseType}`);
      },
    }),
    UsersModule,
    AuthModule,
    WellnessModule,
  ],
})
export class AppModule {}
