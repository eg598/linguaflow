import { DataTypes, QueryInterface } from 'sequelize';
import type { Migration } from '../src/migrate';

export const up: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.createTable('achievements', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4, allowNull: false },
    type: {
      type: DataTypes.ENUM(
        'FIRST_LESSON', 'STREAK_7', 'STREAK_30',
        'XP_100', 'XP_1000', 'XP_5000',
        'PERFECT_TEST', 'SKILL_MASTER', 'ALL_SKILLS', 'DEDICATED_LEARNER'
      ),
      allowNull: false,
      unique: true,
    },
    name: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.STRING(500), allowNull: false },
    icon: { type: DataTypes.STRING(10), allowNull: false },
    xpReward: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    condition: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });
};

export const down: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.dropTable('achievements');
};
