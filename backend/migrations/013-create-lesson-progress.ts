import { DataTypes, QueryInterface } from 'sequelize';
import type { Migration } from '../src/migrate';

export const up: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.createTable('lesson_progress', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4, allowNull: false },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    lessonId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'lessons', key: 'id' },
      onDelete: 'CASCADE',
    },
    currentTaskOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    currentQuestionOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    completedTaskOrders: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
    score: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    totalQuestions: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 25 },
    correctAnswers: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    isCompleted: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    completedAt: { type: DataTypes.DATE, allowNull: true },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await context.addIndex('lesson_progress', {
    unique: true,
    fields: ['userId', 'lessonId'],
    name: 'lesson_progress_user_lesson_unique',
  });
  await context.addIndex('lesson_progress', { fields: ['userId'], name: 'lesson_progress_user_idx' });
};

export const down: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.dropTable('lesson_progress');
};
