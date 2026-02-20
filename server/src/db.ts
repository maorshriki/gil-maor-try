import path from 'path';
import { fileURLToPath } from 'url';
import { DataTypes, Model, Sequelize } from 'sequelize';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const databaseUrl = process.env.DATABASE_URL;
const useSqlite = !databaseUrl || databaseUrl.startsWith('sqlite');

const sequelize = useSqlite
  ? new Sequelize({
      dialect: 'sqlite',
      storage: path.join(__dirname, '..', 'data', 'dev.sqlite'),
      logging: false,
    })
  : new Sequelize(databaseUrl!, {
      dialect: 'postgres',
      logging: false,
    });

export { sequelize };

export class EventModel extends Model {}
EventModel.init(
  {
    id: { type: DataTypes.STRING, primaryKey: true },
    source: { type: DataTypes.ENUM('WhatsApp', 'Instagram'), allowNull: false },
    clientName: { type: DataTypes.STRING, allowNull: false },
    aiSummary: { type: DataTypes.TEXT, allowNull: false },
    eventType: {
      type: DataTypes.ENUM(
        'New Lead',
        'Consultation',
        'Negotiation',
        'Deposit Received',
        'Deal Closed',
        'Follow-up Needed',
        'No Response Risk'
      ),
      allowNull: false,
    },
    status: { type: DataTypes.ENUM('Open', 'Pending', 'Closed'), allowNull: false },
    dealAmount: { type: DataTypes.INTEGER, allowNull: true },
    depositAmount: { type: DataTypes.INTEGER, allowNull: true },
    suggestedNextAction: { type: DataTypes.TEXT, allowNull: false },
    createdAt: { type: DataTypes.STRING, allowNull: false },
    closingDate: { type: DataTypes.STRING, allowNull: true },
  },
  { sequelize, tableName: 'events', timestamps: false }
);

export class MessageModel extends Model {}
MessageModel.init(
  {
    id: { type: DataTypes.STRING, primaryKey: true },
    eventId: { type: DataTypes.STRING, allowNull: false },
    messageId: { type: DataTypes.STRING, allowNull: false },
    from: { type: DataTypes.ENUM('client', 'agent'), allowNull: false },
    text: { type: DataTypes.TEXT, allowNull: false },
    timestamp: { type: DataTypes.STRING, allowNull: false },
    mediaUrl: { type: DataTypes.STRING, allowNull: true },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false },
  },
  { sequelize, tableName: 'messages', timestamps: false }
);

export class QueryLogModel extends Model {}
QueryLogModel.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    query: { type: DataTypes.TEXT, allowNull: false },
    answer: { type: DataTypes.TEXT, allowNull: false },
    metrics: { type: DataTypes.JSON, allowNull: true },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  { sequelize, tableName: 'query_logs', timestamps: false }
);

EventModel.hasMany(MessageModel, { foreignKey: 'eventId', as: 'messages', onDelete: 'CASCADE' });
MessageModel.belongsTo(EventModel, { foreignKey: 'eventId', as: 'event' });

async function ensurePostgresDatabaseExists(): Promise<void> {
  if (useSqlite || !databaseUrl) return;
  const { Client: PgClient } = await import('pg');
  const parsed = new URL(databaseUrl);
  const dbName = parsed.pathname.replace(/^\//, '');
  if (!dbName) return;

  const adminUrl = new URL(databaseUrl);
  adminUrl.pathname = '/postgres';

  const client = new PgClient({ connectionString: adminUrl.toString() });
  await client.connect();
  try {
    await client.query(`CREATE DATABASE "${dbName}"`);
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code !== '42P04') {
      throw error;
    }
  } finally {
    await client.end();
  }
}

export async function initializeDatabase(): Promise<void> {
  if (useSqlite) {
    const dataDir = path.join(__dirname, '..', 'data');
    const { mkdir } = await import('fs/promises');
    await mkdir(dataDir, { recursive: true });
  } else {
    await ensurePostgresDatabaseExists();
  }
  await sequelize.authenticate();
  await sequelize.sync();
}
