import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import {
  GatewayService,
  LeaderboardEntry,
  ScoreSubmittedEvent,
} from './gateway.service';

@WebSocketGateway({
  cors: {
    origin: '*', // Akan di-restrict via env di production
    methods: ['GET', 'POST'],
    credentials: true,
  },
  namespace: '/',
  transports: ['websocket', 'polling'],
})
export class ScoringGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ScoringGateway.name);

  constructor(private gatewayService: GatewayService) {}

  afterInit() {
    this.logger.log('WebSocket Gateway initialized');
    // Daftarkan gateway ke service agar bisa dipanggil dari luar
    this.gatewayService.setGateway(this);
  }

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    // Kirim event ke client baru bahwa koneksi berhasil
    client.emit('connected', {
      message: 'Terhubung ke Live Scoring System',
      timestamp: new Date().toISOString(),
    });
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  // ===== INCOMING EVENTS (dari client) =====

  @SubscribeMessage('join-display')
  handleJoinDisplay(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { clientType: 'admin' | 'display' },
  ) {
    const room = data.clientType === 'admin' ? 'admin-room' : 'display-room';
    void client.join(room);
    this.logger.log(`Client ${client.id} joined ${room}`);
    return { event: 'joined', data: { room } };
  }

  @SubscribeMessage('ping')
  handlePing() {
    return { event: 'pong', data: { timestamp: new Date().toISOString() } };
  }

  // ===== OUTGOING BROADCASTS (dipanggil dari GatewayService) =====

  broadcastLeaderboard(leaderboard: LeaderboardEntry[]) {
    this.server.emit('leaderboard-update', {
      leaderboard,
      timestamp: new Date().toISOString(),
    });
    const clientCount = this.server?.sockets?.sockets?.size ?? 0;
    this.logger.debug(`Leaderboard broadcast ke ${clientCount} clients`);
  }

  broadcastScoreSubmitted(event: ScoreSubmittedEvent) {
    this.server.emit('score-submitted', {
      ...event,
      timestamp: new Date().toISOString(),
    });
  }

  broadcastActiveRound(round: any) {
    this.server.emit('round-changed', {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      round,
      timestamp: new Date().toISOString(),
    });
  }

  broadcastScoreReset() {
    this.server.emit('scores-reset', {
      message: 'Semua score telah direset',
      timestamp: new Date().toISOString(),
    });
  }
}
