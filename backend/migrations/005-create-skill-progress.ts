import { DataTypes, QueryInterface } from 'sequelize';
import type { Migration } from '../src/migrate';

export const up: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.createTable('skill_progress', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4, allowNull: false },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    skill: {
      type: DataTypes.ENUM('VOCABULARY', 'GRAMMAR', 'READING', 'LISTENING'),
      allowNull: false,
    },
    score: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    level: {
      type: DataTypes.ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED'),
      allowNull: false,
      defaultValue: 'BEGINNER',
    },
    totalXp: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await context.addIndex('skill_progress', {
    fields: ['userId', 'skill'],
    unique: true,
    name: 'skill_progress_user_skill_unique',
  });
};

export const down: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.dropTable('skill_progress');
};
