import { DataTypes, QueryInterface } from 'sequelize';
import type { Migration } from '../src/migrate';

export const up: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.createTable('users', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4, allowNull: false },
    name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    password: { type: DataTypes.STRING(255), allowNull: false },
    avatar: { type: DataTypes.STRING(500), allowNull: true },
    role: { type: DataTypes.ENUM('USER', 'ADMIN'), allowNull: false, defaultValue: 'USER' },
    level: {
      type: DataTypes.ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED'),
      allowNull: false,
      defaultValue: 'BEGINNER',
    },
    xp: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    streak: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    lastActiveDate: { type: DataTypes.DATE, allowNull: true },
    placementDone: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await context.addIndex('users', { fields: ['email'], unique: true, name: 'users_email_unique' });
};

export const down: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.dropTable('users');
};
