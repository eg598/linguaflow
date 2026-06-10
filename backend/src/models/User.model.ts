import { Model, DataTypes, Optional, Sequelize } from 'sequelize';
import { Role, Level } from '../types/enums';

export interface UserAttributes {
  id: string;
  name: string;
  email: string;
  password: string;
  avatar: string | null;
  role: Role;
  level: Level;
  xp: number;
  streak: number;
  lastActiveDate: Date | null;
  placementDone: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export type UserCreationAttributes = Optional<
  UserAttributes,
  'id' | 'avatar' | 'role' | 'level' | 'xp' | 'streak' | 'lastActiveDate' | 'placementDone'
>;

export class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  declare id: string;
  declare name: string;
  declare email: string;
  declare password: string;
  declare avatar: string | null;
  declare role: Role;
  declare level: Level;
  declare xp: number;
  declare streak: number;
  declare lastActiveDate: Date | null;
  declare placementDone: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    User.hasMany(models.SkillProgress, { foreignKey: 'userId', as: 'skillProgress', onDelete: 'CASCADE' });
    User.hasMany(models.TestResult, { foreignKey: 'userId', as: 'testResults', onDelete: 'CASCADE' });
    User.hasMany(models.ExerciseAttempt, { foreignKey: 'userId', as: 'exerciseAttempts', onDelete: 'CASCADE' });
    User.hasMany(models.UserActivity, { foreignKey: 'userId', as: 'userActivities', onDelete: 'CASCADE' });
    User.hasMany(models.UserAchievement, { foreignKey: 'userId', as: 'achievements', onDelete: 'CASCADE' });
  }
}

export function initUserModel(sequelize: Sequelize): void {
  User.init(
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: { len: [2, 100], notEmpty: true },
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      avatar: {
        type: DataTypes.STRING(500),
        allowNull: true,
        defaultValue: null,
      },
      role: {
        type: DataTypes.ENUM(...Object.values(Role)),
        allowNull: false,
        defaultValue: Role.USER,
      },
      level: {
        type: DataTypes.ENUM(...Object.values(Level)),
        allowNull: false,
        defaultValue: Level.BEGINNER,
      },
      xp: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      streak: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      lastActiveDate: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null,
      },
      placementDone: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      sequelize,
      tableName: 'users',
      timestamps: true,
      indexes: [{ unique: true, fields: ['email'] }],
    }
  );
}
