import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealthCheck() {
    return {
      status: 'ok',
      service: 'Live Scoring System API',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
    };
  }
}
