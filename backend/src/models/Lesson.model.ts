import { Model, DataTypes, Optional, Sequelize } from 'sequelize';
import { Skill, Level } from '../types/enums';

export interface LessonAttributes {
  id: string;
  title: string;
  description: string;
  skill: Skill;
  level: Level;
  order: number;
  duration: number;
  xpReward: number;
  imageUrl: string | null;
  isPublished: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export type LessonCreationAttributes = Optional<
  LessonAttributes,
  'id' | 'duration' | 'xpReward' | 'imageUrl' | 'isPublished'
>;

export class Lesson extends Model<LessonAttributes, LessonCreationAttributes> implements LessonAttributes {
  declare id: string;
  declare title: string;
  declare description: string;
  declare skill: Skill;
  declare level: Level;
  declare order: number;
  declare duration: number;
  declare xpReward: number;
  declare imageUrl: string | null;
  declare isPublished: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    Lesson.hasMany(models.Exercise, { foreignKey: 'lessonId', as: 'exercises', onDelete: 'CASCADE' });
    Lesson.hasMany(models.Task, { foreignKey: 'lessonId', as: 'tasks', onDelete: 'CASCADE' });
    Lesson.hasMany(models.LessonProgress, { foreignKey: 'lessonId', as: 'userProgress', onDelete: 'CASCADE' });
  }
}

export function initLessonModel(sequelize: Sequelize): void {
  Lesson.init(
    {
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      title: { type: DataTypes.STRING(255), allowNull: false, validate: { notEmpty: true } },
      description: { type: DataTypes.TEXT, allowNull: false },
      skill: { type: DataTypes.ENUM(...Object.values(Skill)), allowNull: false },
      level: { type: DataTypes.ENUM(...Object.values(Level)), allowNull: false },
      order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      duration: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 15, validate: { min: 1 } },
      xpReward: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 50, validate: { min: 0 } },
      imageUrl: { type: DataTypes.STRING(500), allowNull: true, defaultValue: null },
      isPublished: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    {
      sequelize,
      tableName: 'lessons',
      timestamps: true,
      indexes: [{ fields: ['skill', 'level'] }],
    }
  );
}
