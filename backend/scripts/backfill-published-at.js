import prisma from '../src/db.js';

const rows = await prisma.announcement.findMany({
  where: { publishedAt: null },
  select: { id: true, createdAt: true },
});

for (const row of rows) {
  await prisma.announcement.update({
    where: { id: row.id },
    data: { publishedAt: row.createdAt },
  });
}

console.log(`Backfilled publishedAt for ${rows.length} announcements`);
await prisma.$disconnect();
