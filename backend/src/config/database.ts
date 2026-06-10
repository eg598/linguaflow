import 'dotenv/config';
import { Sequelize, Options } from 'sequelize';

const config: Options = {
  dialect: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'linguaflow',
  username: process.env.DB_USER || 'linguaflow',
  password: process.env.DB_PASSWORD || 'linguaflow_password',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30_000,
    idle: 10_000,
  },
  dialectOptions: {
    ssl: process.env.DB_SSL === 'true'
      ? { require: true, rejectUnauthorized: false }
      : false,
  },
  define: {
    underscored: false,
    freezeTableName: true,
    timestamps: true,
  },
};

export const sequelize = new Sequelize(config);

export async function connectDatabase(): Promise<void> {
  await sequelize.authenticate();
  console.log('✅ PostgreSQL connected');
}
