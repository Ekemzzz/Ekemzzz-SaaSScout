import { prisma } from '../src/db/prisma.js';

// Neon scale-to-zero: the first connection after an idle period can fail
// while the compute wakes. Retry a cheap query until the database answers.
export default async function setup() {
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      await prisma.$disconnect();
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
  throw new Error('Database not reachable after 5 wake-up attempts — check server/.env');
}