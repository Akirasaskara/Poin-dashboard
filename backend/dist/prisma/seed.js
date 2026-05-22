"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const client_1 = require("@prisma/client");
const adapter_pg_1 = require("@prisma/adapter-pg");
const pg_1 = require("pg");
const bcrypt = __importStar(require("bcryptjs"));
const pool = new pg_1.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new adapter_pg_1.PrismaPg(pool);
const prisma = new client_1.PrismaClient({ adapter });
const DEFAULT_ROUNDS = [
    {
        name: 'Knowledge Gate',
        correctPoint: 50,
        wrongPoint: -10,
        emptyPoint: 0,
        isActive: true,
    },
    {
        name: 'Speed Arena',
        correctPoint: 100,
        wrongPoint: -50,
        emptyPoint: 0,
        isActive: false,
    },
    {
        name: 'Survivor Battle',
        correctPoint: 200,
        wrongPoint: -100,
        emptyPoint: 0,
        isActive: false,
    },
];
const DEMO_TEAMS = [
    { name: 'Tim Alpha', schoolName: 'SMAN 1 Jakarta' },
    { name: 'Tim Beta', schoolName: 'SMAN 2 Bandung' },
    { name: 'Tim Gamma', schoolName: 'SMAN 3 Surabaya' },
    { name: 'Tim Delta', schoolName: 'SMAN 4 Yogyakarta' },
];
async function main() {
    console.log('🌱 Starting database seed...\n');
    const adminUsername = process.env.ADMIN_USERNAME ?? 'admin';
    const adminPassword = process.env.ADMIN_PASSWORD ?? 'admin123';
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const admin = await prisma.user.upsert({
        where: { username: adminUsername },
        update: {},
        create: {
            username: adminUsername,
            password: hashedPassword,
            role: 'ADMIN',
        },
    });
    console.log(`✅ Admin user: ${admin.username} (password: ${adminPassword})`);
    for (const roundData of DEFAULT_ROUNDS) {
        const round = await prisma.round.upsert({
            where: { name: roundData.name },
            update: {
                correctPoint: roundData.correctPoint,
                wrongPoint: roundData.wrongPoint,
                emptyPoint: roundData.emptyPoint,
            },
            create: roundData,
        });
        console.log(`✅ Round: ${round.name} (+${round.correctPoint}/${round.wrongPoint}/${round.emptyPoint})`);
    }
    for (const teamData of DEMO_TEAMS) {
        const team = await prisma.team.upsert({
            where: { name: teamData.name },
            update: {},
            create: teamData,
        });
        console.log(`✅ Team: ${team.name} (${team.schoolName})`);
    }
    console.log('\n🎉 Seed completed successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Login: username=${adminUsername}, password=${adminPassword}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}
main()
    .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map