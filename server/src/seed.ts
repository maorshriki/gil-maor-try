import { initializeDatabase } from './db.js';
import { seedDatabaseIfEmpty } from './repository.js';

async function main(): Promise<void> {
  await initializeDatabase();
  await seedDatabaseIfEmpty();
  console.log('Seed completed');
}

main()
  .catch((err) => {
    console.error('Seed failed', err);
    process.exit(1);
  });
