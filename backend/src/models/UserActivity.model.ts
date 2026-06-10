import { Model, DataTypes, Optional, Sequelize } from 'sequelize';

export interface UserActivityAttributes {
  id: string;
  userId: string;
  date: Date;
  xpEarned: number;
  lessonsCompleted: number;
  exercisesDone: number;
  timeSpent: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export type UserActivityCreationAttributes = Optional<
  UserActivityAttributes,
  'id' | 'xpEarned' | 'lessonsCompleted' | 'exercisesDone' | 'timeSpent'
>;

export class UserActivity
  extends Model<UserActivityAttributes, UserActivityCreationAttributes>
  implements UserActivityAttributes {
  declare id: string;
  declare userId: string;
  declare date: Date;
  declare xpEarned: number;
  declare lessonsCompleted: number;
  declare exercisesDone: number;
  declare timeSpent: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    UserActivity.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
  }
}

export function initUserActivityModel(sequelize: Sequelize): void {
  UserActivity.init(
    {
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      userId: { type: DataTypes.UUID, allowNull: false },
      date: { type: DataTypes.DATEONLY, allowNull: false },
      xpEarned: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      lessonsCompleted: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      exercisesDone: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      timeSpent: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    {
      sequelize,
      tableName: 'user_activities',
      timestamps: true,
      indexes: [{ unique: true, fields: ['userId', 'date'] }],
    }
  );
}
