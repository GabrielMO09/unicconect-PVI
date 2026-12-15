import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { UniversitiesController } from './universities.controller';
import { UniversitiesService } from './universities.service';
import { UniversityAAdapter } from './adapter/university-a-adapter';
import { UniversityBAdapter } from './adapter/university-b-adapter';
import { UniversityCAdapter } from './adapter/university-c-adapter';
import { UNIVERSITY_PROVIDERS } from './interface/university-provider.interface';

@Module({
  imports: [
    HttpModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ timeout: Number(config.get('HTTP_TIMEOUT_MS') ?? 5000) }),
    }),
  ],
  controllers: [UniversitiesController],
  providers: [
    UniversitiesService,
    UniversityAAdapter,
    UniversityBAdapter,
    UniversityCAdapter,
    {
      provide: UNIVERSITY_PROVIDERS,
      useFactory: (a: UniversityAAdapter, b: UniversityBAdapter, c: UniversityCAdapter) => [a, b, c],
      inject: [UniversityAAdapter, UniversityBAdapter, UniversityCAdapter],
    },
  ],
})
export class UniversitiesModule {}
