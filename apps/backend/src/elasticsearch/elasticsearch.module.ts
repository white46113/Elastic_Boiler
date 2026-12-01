/**
 * @file elasticsearch.module.ts
 * @description Global Elasticsearch Configuration Module
 *
 * Configures the official Elasticsearch client asynchronously using environment variables
 * loaded via `ConfigService`.
 * - Reads `ELASTICSEARCH_NODE` (defaults to http://localhost:9200).
 * - Configures automatic retries (maxRetries: 3) and request timeout (10,000ms).
 * - Exports both `ElasticsearchService` and the underlying `NestElasticModule` globally.
 */

import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ElasticsearchModule as NestElasticModule } from '@nestjs/elasticsearch';
import { ElasticsearchService } from './elasticsearch.service';

@Global()
@Module({
  imports: [
    NestElasticModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        node: configService.get<string>('ELASTICSEARCH_NODE') ?? 'http://localhost:9200',
        maxRetries: 3,
        requestTimeout: 10000,
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [ElasticsearchService],
  exports: [ElasticsearchService, NestElasticModule],
})
export class ElasticsearchModule {}
