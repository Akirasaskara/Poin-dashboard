import { Module } from '@nestjs/common';
import { ScoringGateway } from './scoring.gateway';
import { GatewayService } from './gateway.service';

@Module({
  providers: [ScoringGateway, GatewayService],
  exports: [GatewayService],
})
export class GatewayModule {}
