"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ScoringGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScoringGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const common_1 = require("@nestjs/common");
const gateway_service_1 = require("./gateway.service");
let ScoringGateway = ScoringGateway_1 = class ScoringGateway {
    gatewayService;
    server;
    logger = new common_1.Logger(ScoringGateway_1.name);
    constructor(gatewayService) {
        this.gatewayService = gatewayService;
    }
    afterInit() {
        this.logger.log('WebSocket Gateway initialized');
        this.gatewayService.setGateway(this);
    }
    handleConnection(client) {
        this.logger.log(`Client connected: ${client.id}`);
        client.emit('connected', {
            message: 'Terhubung ke Live Scoring System',
            timestamp: new Date().toISOString(),
        });
    }
    handleDisconnect(client) {
        this.logger.log(`Client disconnected: ${client.id}`);
    }
    handleJoinDisplay(client, data) {
        const room = data.clientType === 'admin' ? 'admin-room' : 'display-room';
        void client.join(room);
        this.logger.log(`Client ${client.id} joined ${room}`);
        return { event: 'joined', data: { room } };
    }
    handlePing() {
        return { event: 'pong', data: { timestamp: new Date().toISOString() } };
    }
    broadcastLeaderboard(leaderboard) {
        this.server.emit('leaderboard-update', {
            leaderboard,
            timestamp: new Date().toISOString(),
        });
        const clientCount = this.server?.sockets?.sockets?.size ?? 0;
        this.logger.debug(`Leaderboard broadcast ke ${clientCount} clients`);
    }
    broadcastScoreSubmitted(event) {
        this.server.emit('score-submitted', {
            ...event,
            timestamp: new Date().toISOString(),
        });
    }
    broadcastActiveRound(round) {
        this.server.emit('round-changed', {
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
};
exports.ScoringGateway = ScoringGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], ScoringGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('join-display'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], ScoringGateway.prototype, "handleJoinDisplay", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('ping'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ScoringGateway.prototype, "handlePing", null);
exports.ScoringGateway = ScoringGateway = ScoringGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: '*',
            methods: ['GET', 'POST'],
            credentials: true,
        },
        namespace: '/',
        transports: ['websocket', 'polling'],
    }),
    __metadata("design:paramtypes", [gateway_service_1.GatewayService])
], ScoringGateway);
//# sourceMappingURL=scoring.gateway.js.map