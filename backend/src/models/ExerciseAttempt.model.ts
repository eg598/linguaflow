import { Model, DataTypes, Optional, Sequelize } from 'sequelize';

export interface ExerciseAttemptAttributes {
  id: string;
  userId: string;
  exerciseId: string;
  isCorrect: boolean;
  score: number;
  timeSpent: number;
  xpEarned: number;
  answer: unknown | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type ExerciseAttemptCreationAttributes = Optional<
  ExerciseAttemptAttributes,
  'id' | 'timeSpent' | 'xpEarned' | 'answer'
>;

export class ExerciseAttempt
  extends Model<ExerciseAttemptAttributes, ExerciseAttemptCreationAttributes>
  implements ExerciseAttemptAttributes {
  declare id: string;
  declare userId: string;
  declare exerciseId: string;
  declare isCorrect: boolean;
  declare score: number;
  declare timeSpent: number;
  declare xpEarned: number;
  declare answer: unknown | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    ExerciseAttempt.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
    ExerciseAttempt.belongsTo(models.Exercise, { foreignKey: 'exerciseId', as: 'exercise' });
  }
}

export function initExerciseAttemptModel(sequelize: Sequelize): void {
  ExerciseAttempt.init(
    {
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      userId: { type: DataTypes.UUID, allowNull: false },
      exerciseId: { type: DataTypes.UUID, allowNull: false },
      isCorrect: { type: DataTypes.BOOLEAN, allowNull: false },
      score: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0, validate: { min: 0, max: 100 } },
      timeSpent: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      xpEarned: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      answer: { type: DataTypes.JSONB, allowNull: true, defaultValue: null },
    },
    {
      sequelize,
      tableName: 'exercise_attempts',
      timestamps: true,
      indexes: [{ fields: ['userId'] }, { fields: ['exerciseId'] }],
    }
  );
}
