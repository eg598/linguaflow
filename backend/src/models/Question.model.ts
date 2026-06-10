import { Model, DataTypes, Optional, Sequelize } from 'sequelize';

export interface QuestionAttributes {
  id: string;
  taskId: string;
  order: number;
  text: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type QuestionCreationAttributes = Optional<QuestionAttributes, 'id'>;

export class Question extends Model<QuestionAttributes, QuestionCreationAttributes> implements QuestionAttributes {
  declare id: string;
  declare taskId: string;
  declare order: number;
  declare text: string;
  declare options: string[];
  declare correctAnswer: string;
  declare explanation: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    Question.belongsTo(models.Task, { foreignKey: 'taskId', as: 'task' });
  }
}

export function initQuestionModel(sequelize: Sequelize): void {
  Question.init(
    {
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      taskId: { type: DataTypes.UUID, allowNull: false },
      order: { type: DataTypes.INTEGER, allowNull: false },
      text: { type: DataTypes.TEXT, allowNull: false },
      options: { type: DataTypes.JSONB, allowNull: false },
      correctAnswer: { type: DataTypes.STRING(500), allowNull: false },
      explanation: { type: DataTypes.TEXT, allowNull: false },
    },
    {
      sequelize,
      tableName: 'questions',
      timestamps: true,
      indexes: [{ fields: ['taskId'] }],
    }
  );
}
