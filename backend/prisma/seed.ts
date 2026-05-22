/**
 * Seed Script — Database Seeder
 * Jalankan dengan: npx ts-node prisma/seed.ts
 * atau: npm run seed (setelah ditambahkan ke package.json)
 *
 * Yang di-seed:
 * 1. Admin user default
 * 2. 3 rounds default (Knowledge Gate, Speed Arena, Survivor Battle)
 * 3. Contoh tim untuk testing
 */

import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as bcrypt from 'bcryptjs';

// Prisma 7: gunakan adapter pattern
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter } as any);

const DEFAULT_ROUNDS = [
  {
    name: 'Knowledge Gate',
    correctPoint: 50,
    wrongPoint: -10,
    emptyPoint: 0,
    isActive: true, // Default active round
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

  // 1. Seed admin user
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

  // 2. Seed default rounds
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
    console.log(
      `✅ Round: ${round.name} (+${round.correctPoint}/${round.wrongPoint}/${round.emptyPoint})`,
    );
  }

  // 3. Seed demo teams (opsional — hapus jika tidak diinginkan)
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
