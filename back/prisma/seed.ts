import 'dotenv/config';
import { PrismaClient, TokenStatus } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding database...');

  // Idempotency: clear existing data
  // Delete TokenUsage first due to foreign key constraints
  console.log('Cleaning up existing data...');
  await prisma.tokenUsage.deleteMany({});
  await prisma.token.deleteMany({});

  console.log('Creating 100 initial tokens...');
  
  // Generate 100 tokens
  // createMany is efficient for batch insertion
  const tokens = Array.from({ length: 100 }).map(() => ({
    status: TokenStatus.AVAILABLE,
  }));

  await prisma.token.createMany({
    data: tokens,
  });

  console.log('✅ Seed completed: 100 tokens created with status AVAILABLE.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Seed failed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });