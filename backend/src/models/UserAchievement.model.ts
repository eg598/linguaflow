import { Model, DataTypes, Optional, Sequelize } from 'sequelize';

export interface UserAchievementAttributes {
  id: string;
  userId: string;
  achievementId: string;
  earnedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export type UserAchievementCreationAttributes = Optional<UserAchievementAttributes, 'id' | 'earnedAt'>;

export class UserAchievement
  extends Model<UserAchievementAttributes, UserAchievementCreationAttributes>
  implements UserAchievementAttributes {
  declare id: string;
  declare userId: string;
  declare achievementId: string;
  declare earnedAt: Date;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    UserAchievement.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
    UserAchievement.belongsTo(models.Achievement, { foreignKey: 'achievementId', as: 'achievement' });
  }
}

export function initUserAchievementModel(sequelize: Sequelize): void {
  UserAchievement.init(
    {
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      userId: { type: DataTypes.UUID, allowNull: false },
      achievementId: { type: DataTypes.UUID, allowNull: false },
      earnedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    {
      sequelize,
      tableName: 'user_achievements',
      timestamps: true,
      indexes: [{ unique: true, fields: ['userId', 'achievementId'] }],
    }
  );
}
