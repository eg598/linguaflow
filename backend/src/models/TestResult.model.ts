import { Model, DataTypes, Optional, Sequelize } from 'sequelize';
import { Level } from '../types/enums';

export interface TestResultAttributes {
  id: string;
  userId: string;
  type: string;
  vocabularyScore: number;
  grammarScore: number;
  readingScore: number;
  listeningScore: number;
  overallScore: number;
  level: Level;
  xpEarned: number;
  completedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export type TestResultCreationAttributes = Optional<
  TestResultAttributes,
  'id' | 'type' | 'vocabularyScore' | 'grammarScore' | 'readingScore' | 'listeningScore' | 'overallScore' | 'xpEarned' | 'completedAt'
>;

export class TestResult
  extends Model<TestResultAttributes, TestResultCreationAttributes>
  implements TestResultAttributes {
  declare id: string;
  declare userId: string;
  declare type: string;
  declare vocabularyScore: number;
  declare grammarScore: number;
  declare readingScore: number;
  declare listeningScore: number;
  declare overallScore: number;
  declare level: Level;
  declare xpEarned: number;
  declare completedAt: Date;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    TestResult.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
  }
}

export function initTestResultModel(sequelize: Sequelize): void {
  TestResult.init(
    {
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      userId: { type: DataTypes.UUID, allowNull: false },
      type: { type: DataTypes.STRING(50), allowNull: false, defaultValue: 'placement' },
      vocabularyScore: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
      grammarScore: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
      readingScore: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
      listeningScore: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
      overallScore: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
      level: { type: DataTypes.ENUM(...Object.values(Level)), allowNull: false },
      xpEarned: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      completedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    {
      sequelize,
      tableName: 'test_results',
      timestamps: true,
      indexes: [{ fields: ['userId'] }],
    }
  );
}
