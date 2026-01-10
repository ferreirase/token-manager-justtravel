import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding 100 unique tokens...');
  
  // Create 100 unique tokens with AVAILABLE state
  const tokens = [];
  for (let i = 0; i < 100; i++) {
    tokens.push({
      tokenId: uuidv4(),
      state: 'AVAILABLE',
    });
  }

  await prisma.token.createMany({
    data: tokens,
  });

  console.log(`Created ${tokens.length} tokens with AVAILABLE state`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });