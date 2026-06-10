import { Model, DataTypes, Optional, Sequelize } from 'sequelize';

export type TaskType = 'VOCABULARY' | 'GRAMMAR' | 'READING' | 'MATCHING' | 'COMMUNICATION';

export interface TaskAttributes {
  id: string;
  lessonId: string;
  order: number;
  title: string;
  type: TaskType;
  createdAt?: Date;
  updatedAt?: Date;
}

export type TaskCreationAttributes = Optional<TaskAttributes, 'id'>;

export class Task extends Model<TaskAttributes, TaskCreationAttributes> implements TaskAttributes {
  declare id: string;
  declare lessonId: string;
  declare order: number;
  declare title: string;
  declare type: TaskType;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    Task.belongsTo(models.Lesson, { foreignKey: 'lessonId', as: 'lesson' });
    Task.hasMany(models.Question, { foreignKey: 'taskId', as: 'questions', onDelete: 'CASCADE' });
  }
}

export function initTaskModel(sequelize: Sequelize): void {
  Task.init(
    {
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      lessonId: { type: DataTypes.UUID, allowNull: false },
      order: { type: DataTypes.INTEGER, allowNull: false },
      title: { type: DataTypes.STRING(255), allowNull: false },
      type: {
        type: DataTypes.ENUM('VOCABULARY', 'GRAMMAR', 'READING', 'MATCHING', 'COMMUNICATION'),
        allowNull: false,
      },
    },
    {
      sequelize,
      tableName: 'tasks',
      timestamps: true,
      indexes: [{ fields: ['lessonId'] }],
    }
  );
}
