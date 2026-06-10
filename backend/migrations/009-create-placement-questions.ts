import { DataTypes, QueryInterface } from 'sequelize';
import type { Migration } from '../src/migrate';

export const up: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.createTable('placement_questions', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4, allowNull: false },
    skill: {
      type: DataTypes.ENUM('VOCABULARY', 'GRAMMAR', 'READING', 'LISTENING'),
      allowNull: false,
    },
    level: {
      type: DataTypes.ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED'),
      allowNull: false,
    },
    text: { type: DataTypes.TEXT, allowNull: false },
    options: { type: DataTypes.JSONB, allowNull: false },
    correctAnswer: { type: DataTypes.STRING(255), allowNull: false },
    explanation: { type: DataTypes.TEXT, allowNull: false },
    order: { type: DataTypes.INTEGER, allowNull: false },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await context.addIndex('placement_questions', { fields: ['skill', 'order'], name: 'pq_skill_order' });
};

export const down: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.dropTable('placement_questions');
};
