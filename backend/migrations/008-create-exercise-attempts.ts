import { DataTypes, QueryInterface } from 'sequelize';
import type { Migration } from '../src/migrate';

export const up: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.createTable('exercise_attempts', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4, allowNull: false },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    exerciseId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'exercises', key: 'id' },
      onDelete: 'CASCADE',
    },
    isCorrect: { type: DataTypes.BOOLEAN, allowNull: false },
    score: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    timeSpent: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    xpEarned: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    answer: { type: DataTypes.JSONB, allowNull: true },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await context.addIndex('exercise_attempts', { fields: ['userId'], name: 'attempts_user_idx' });
  await context.addIndex('exercise_attempts', { fields: ['exerciseId'], name: 'attempts_exercise_idx' });
};

export const down: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.dropTable('exercise_attempts');
};
