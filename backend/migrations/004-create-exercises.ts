import { DataTypes, QueryInterface } from 'sequelize';
import type { Migration } from '../src/migrate';

export const up: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.createTable('exercises', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4, allowNull: false },
    lessonId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'lessons', key: 'id' },
      onDelete: 'CASCADE',
    },
    type: {
      type: DataTypes.ENUM('MULTIPLE_CHOICE', 'FILL_IN_BLANKS', 'MATCH_WORDS', 'READING_COMPREHENSION', 'LISTENING'),
      allowNull: false,
    },
    title: { type: DataTypes.STRING(255), allowNull: false },
    instruction: { type: DataTypes.TEXT, allowNull: false },
    content: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
    xpReward: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 10 },
    difficulty: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    isPublished: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await context.addIndex('exercises', { fields: ['lessonId', 'order'], name: 'exercises_lesson_order' });
};

export const down: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.dropTable('exercises');
};
