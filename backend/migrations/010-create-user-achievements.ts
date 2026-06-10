import { DataTypes, QueryInterface } from 'sequelize';
import type { Migration } from '../src/migrate';

export const up: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.createTable('user_achievements', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4, allowNull: false },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    achievementId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'achievements', key: 'id' },
      onDelete: 'CASCADE',
    },
    earnedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await context.addIndex('user_achievements', {
    fields: ['userId', 'achievementId'],
    unique: true,
    name: 'user_achievements_user_achievement_unique',
  });
};

export const down: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.dropTable('user_achievements');
};
