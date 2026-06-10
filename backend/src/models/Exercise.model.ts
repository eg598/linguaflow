import { Model, DataTypes, Optional, Sequelize } from 'sequelize';
import { ExerciseType } from '../types/enums';

export interface ExerciseAttributes {
  id: string;
  lessonId: string;
  type: ExerciseType;
  title: string;
  instruction: string;
  content: Record<string, unknown>;
  xpReward: number;
  difficulty: number;
  order: number;
  isPublished: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export type ExerciseCreationAttributes = Optional<
  ExerciseAttributes,
  'id' | 'xpReward' | 'difficulty' | 'order' | 'isPublished'
>;

export class Exercise extends Model<ExerciseAttributes, ExerciseCreationAttributes>
  implements ExerciseAttributes {
  declare id: string;
  declare lessonId: string;
  declare type: ExerciseType;
  declare title: string;
  declare instruction: string;
  declare content: Record<string, unknown>;
  declare xpReward: number;
  declare difficulty: number;
  declare order: number;
  declare isPublished: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    Exercise.belongsTo(models.Lesson, { foreignKey: 'lessonId', as: 'lesson' });
    Exercise.hasMany(models.ExerciseAttempt, { foreignKey: 'exerciseId', as: 'attempts', onDelete: 'CASCADE' });
  }
}

export function initExerciseModel(sequelize: Sequelize): void {
  Exercise.init(
    {
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      lessonId: { type: DataTypes.UUID, allowNull: false },
      type: { type: DataTypes.ENUM(...Object.values(ExerciseType)), allowNull: false },
      title: { type: DataTypes.STRING(255), allowNull: false },
      instruction: { type: DataTypes.TEXT, allowNull: false },
      content: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
      xpReward: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 10, validate: { min: 0 } },
      difficulty: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1, validate: { min: 1, max: 5 } },
      order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      isPublished: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    {
      sequelize,
      tableName: 'exercises',
      timestamps: true,
      indexes: [{ fields: ['lessonId', 'order'] }],
    }
  );
}
