import { DataTypes, QueryInterface } from 'sequelize';
import type { Migration } from '../src/migrate';

export const up: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.createTable('tasks', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4, allowNull: false },
    lessonId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'lessons', key: 'id' },
      onDelete: 'CASCADE',
    },
    order: { type: DataTypes.INTEGER, allowNull: false },
    title: { type: DataTypes.STRING(255), allowNull: false },
    type: {
      type: DataTypes.ENUM('VOCABULARY', 'GRAMMAR', 'READING', 'MATCHING', 'COMMUNICATION'),
      allowNull: false,
    },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await context.addIndex('tasks', { fields: ['lessonId'], name: 'tasks_lesson_idx' });
};

export const down: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.dropTable('tasks');
};
