/**
 * @file elasticsearch.service.ts
 * @description Elasticsearch Client Wrapper & Connection Monitor
 *
 * Wraps NestJS's underlying `@nestjs/elasticsearch` client to provide:
 * 1. Startup health verification: Pings the Elasticsearch cluster during `onModuleInit`.
 * 2. Graceful error handling: Catches connection timeouts or refusal without crashing
 *    the entire backend application, allowing non-search endpoints to remain functional.
 * 3. Centralized client access: Exposes `client` to indexing and search services.
 */

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ElasticsearchService as NestElasticsearchService } from '@nestjs/elasticsearch';

@Injectable()
export class ElasticsearchService implements OnModuleInit {
  private readonly logger = new Logger(ElasticsearchService.name);
  private isConnected = false;

  constructor(private readonly esService: NestElasticsearchService) {}

  /**
   * Invoked upon application startup to test connectivity to the Elasticsearch node.
   */
  async onModuleInit() {
    await this.checkConnection();
  }

  /**
   * Pings the Elasticsearch cluster to check if the instance is reachable.
   * If connection fails, logs a clear warning without throwing an unhandled exception.
   * @returns boolean indicating whether the connection is active.
   */
  async checkConnection(): Promise<boolean> {
    try {
      const ping = await this.esService.ping();
      this.isConnected = Boolean(ping);
      if (this.isConnected) {
        this.logger.log('✅ Elasticsearch connection established successfully.');
      } else {
        this.logger.warn('⚠️ Elasticsearch ping returned false.');
      }
      return this.isConnected;
    } catch (error: any) {
      this.isConnected = false;
      this.logger.error(
        `❌ Could not connect to Elasticsearch: ${error?.message || error}`,
      );
      this.logger.warn(
        '⚠️ Application will run, but Elasticsearch operations will fail or be skipped.',
      );
      return false;
    }
  }

  /**
   * Getter providing direct access to the official NestJS Elasticsearch client.
   */
  get client(): NestElasticsearchService {
    return this.esService;
  }

  /**
   * Getter indicating whether the last ping check succeeded.
   */
  get connected(): boolean {
    return this.isConnected;
  }
}
