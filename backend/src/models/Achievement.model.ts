import { Model, DataTypes, Optional, Sequelize } from 'sequelize';
import { AchievementType } from '../types/enums';

export interface AchievementAttributes {
  id: string;
  type: AchievementType;
  name: string;
  description: string;
  icon: string;
  xpReward: number;
  condition: Record<string, unknown>;
  createdAt?: Date;
  updatedAt?: Date;
}

export type AchievementCreationAttributes = Optional<AchievementAttributes, 'id' | 'xpReward'>;

export class Achievement
  extends Model<AchievementAttributes, AchievementCreationAttributes>
  implements AchievementAttributes {
  declare id: string;
  declare type: AchievementType;
  declare name: string;
  declare description: string;
  declare icon: string;
  declare xpReward: number;
  declare condition: Record<string, unknown>;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    Achievement.hasMany(models.UserAchievement, { foreignKey: 'achievementId', as: 'userAchievements', onDelete: 'CASCADE' });
  }
}

export function initAchievementModel(sequelize: Sequelize): void {
  Achievement.init(
    {
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      type: { type: DataTypes.ENUM(...Object.values(AchievementType)), allowNull: false, unique: true },
      name: { type: DataTypes.STRING(100), allowNull: false },
      description: { type: DataTypes.STRING(500), allowNull: false },
      icon: { type: DataTypes.STRING(10), allowNull: false },
      xpReward: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      condition: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
    },
    {
      sequelize,
      tableName: 'achievements',
      timestamps: true,
    }
  );
}
