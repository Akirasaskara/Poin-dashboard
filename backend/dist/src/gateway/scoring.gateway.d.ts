import { OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { GatewayService, LeaderboardEntry, ScoreSubmittedEvent } from './gateway.service';
export declare class ScoringGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    private gatewayService;
    server: Server;
    private readonly logger;
    constructor(gatewayService: GatewayService);
    afterInit(): void;
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleJoinDisplay(client: Socket, data: {
        clientType: 'admin' | 'display';
    }): {
        event: string;
        data: {
            room: string;
        };
    };
    handlePing(): {
        event: string;
        data: {
            timestamp: string;
        };
    };
    broadcastLeaderboard(leaderboard: LeaderboardEntry[]): void;
    broadcastScoreSubmitted(event: ScoreSubmittedEvent): void;
    broadcastActiveRound(round: any): void;
    broadcastScoreReset(): void;
}
