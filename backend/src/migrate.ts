/**
 * Umzug-based migration runner.
 *
 * Usage (via ts-node):
 *   npm run db:migrate            → run all pending migrations
 *   npm run db:migrate:undo       → revert the last executed migration
 *   npm run db:migrate:undo:all   → revert all migrations
 *   npm run db:migrate:status     → list migration status
 */
import 'dotenv/config';
import path from 'path';
import { Umzug, SequelizeStorage } from 'umzug';
import { QueryInterface } from 'sequelize';
import { sequelize } from './config/database';

const umzug = new Umzug<QueryInterface>({
  migrations: {
    glob: ['migrations/*.ts', { cwd: path.resolve(__dirname, '..') }],
    resolve: ({ name, path: migPath, context }) => {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const migration = require(migPath!);
      return {
        name,
        up: async () => migration.up({ context }),
        down: async () => migration.down({ context }),
      };
    },
  },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize }),
  logger: console,
});

export type Migration = typeof umzug._types.migration;

// ── CLI runner ────────────────────────────────────────────────────────────
async function run(): Promise<void> {
  const command = process.argv[2] as 'up' | 'down' | 'down:all' | 'status';

  switch (command) {
    case 'up':
      await umzug.up();
      console.log('✅ Migrations complete');
      break;
    case 'down':
      await umzug.down();
      console.log('✅ Last migration reverted');
      break;
    case 'down:all':
      await umzug.down({ to: 0 as unknown as string });
      console.log('✅ All migrations reverted');
      break;
    case 'status': {
      const pending = await umzug.pending();
      const executed = await umzug.executed();
      console.log('\nExecuted migrations:');
      executed.forEach((m) => console.log(`  ✓ ${m.name}`));
      console.log('\nPending migrations:');
      pending.forEach((m) => console.log(`  ○ ${m.name}`));
      break;
    }
    default:
      console.error(`Unknown command: "${command}". Use: up | down | down:all | status`);
      process.exit(1);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
}).finally(() => sequelize.close());
