import { DataTypes, QueryInterface } from 'sequelize';
import type { Migration } from '../src/migrate';

export const up: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.createTable('test_results', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4, allowNull: false },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    type: { type: DataTypes.STRING(50), allowNull: false, defaultValue: 'placement' },
    vocabularyScore: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    grammarScore: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    readingScore: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    listeningScore: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    overallScore: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    level: {
      type: DataTypes.ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED'),
      allowNull: false,
    },
    xpEarned: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    completedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await context.addIndex('test_results', { fields: ['userId'], name: 'test_results_user_idx' });
};

export const down: Migration = async ({ context }: { context: QueryInterface }) => {
  await context.dropTable('test_results');
};
