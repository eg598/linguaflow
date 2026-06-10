import { DataTypes, QueryInterface } from 'sequelize';
import type { Migration } from '../src/migrate';

export const up: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.createTable('lessons', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4, allowNull: false },
    title: { type: DataTypes.STRING(255), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    skill: {
      type: DataTypes.ENUM('VOCABULARY', 'GRAMMAR', 'READING', 'LISTENING'),
      allowNull: false,
    },
    level: {
      type: DataTypes.ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED'),
      allowNull: false,
    },
    order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    duration: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 15 },
    xpReward: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 50 },
    imageUrl: { type: DataTypes.STRING(500), allowNull: true },
    isPublished: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await context.addIndex('lessons', { fields: ['skill', 'level'], name: 'lessons_skill_level' });
};

export const down: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.dropTable('lessons');
};
