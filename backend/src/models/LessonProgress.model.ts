import { Model, DataTypes, Optional, Sequelize } from 'sequelize';

export interface LessonProgressAttributes {
  id: string;
  userId: string;
  lessonId: string;
  currentTaskOrder: number;
  currentQuestionOrder: number;
  completedTaskOrders: number[];
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  isCompleted: boolean;
  completedAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type LessonProgressCreationAttributes = Optional<
  LessonProgressAttributes,
  | 'id'
  | 'currentTaskOrder'
  | 'currentQuestionOrder'
  | 'completedTaskOrders'
  | 'score'
  | 'totalQuestions'
  | 'correctAnswers'
  | 'isCompleted'
  | 'completedAt'
>;

export class LessonProgress
  extends Model<LessonProgressAttributes, LessonProgressCreationAttributes>
  implements LessonProgressAttributes {
  declare id: string;
  declare userId: string;
  declare lessonId: string;
  declare currentTaskOrder: number;
  declare currentQuestionOrder: number;
  declare completedTaskOrders: number[];
  declare score: number;
  declare totalQuestions: number;
  declare correctAnswers: number;
  declare isCompleted: boolean;
  declare completedAt: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    LessonProgress.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
    LessonProgress.belongsTo(models.Lesson, { foreignKey: 'lessonId', as: 'lesson' });
  }
}

export function initLessonProgressModel(sequelize: Sequelize): void {
  LessonProgress.init(
    {
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      userId: { type: DataTypes.UUID, allowNull: false },
      lessonId: { type: DataTypes.UUID, allowNull: false },
      currentTaskOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
      currentQuestionOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
      completedTaskOrders: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
      score: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
      totalQuestions: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 25 },
      correctAnswers: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      isCompleted: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      completedAt: { type: DataTypes.DATE, allowNull: true, defaultValue: null },
    },
    {
      sequelize,
      tableName: 'lesson_progress',
      timestamps: true,
      indexes: [
        { unique: true, fields: ['userId', 'lessonId'] },
        { fields: ['userId'] },
      ],
    }
  );
}
