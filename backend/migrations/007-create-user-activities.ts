import { DataTypes, QueryInterface } from 'sequelize';
import type { Migration } from '../src/migrate';

export const up: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.createTable('user_activities', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4, allowNull: false },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    xpEarned: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    lessonsCompleted: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    exercisesDone: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    timeSpent: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await context.addIndex('user_activities', {
    fields: ['userId', 'date'],
    unique: true,
    name: 'user_activities_user_date_unique',
  });
};

export const down: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.dropTable('user_activities');
};
