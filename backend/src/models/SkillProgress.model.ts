import { Model, DataTypes, Optional, Sequelize } from 'sequelize';
import { Skill, Level } from '../types/enums';

export interface SkillProgressAttributes {
  id: string;
  userId: string;
  skill: Skill;
  score: number;
  level: Level;
  totalXp: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export type SkillProgressCreationAttributes = Optional<
  SkillProgressAttributes,
  'id' | 'score' | 'level' | 'totalXp'
>;

export class SkillProgress extends Model<SkillProgressAttributes, SkillProgressCreationAttributes>
  implements SkillProgressAttributes {
  declare id: string;
  declare userId: string;
  declare skill: Skill;
  declare score: number;
  declare level: Level;
  declare totalXp: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    SkillProgress.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
  }
}

export function initSkillProgressModel(sequelize: Sequelize): void {
  SkillProgress.init(
    {
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      userId: { type: DataTypes.UUID, allowNull: false },
      skill: { type: DataTypes.ENUM(...Object.values(Skill)), allowNull: false },
      score: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0, validate: { min: 0, max: 100 } },
      level: { type: DataTypes.ENUM(...Object.values(Level)), allowNull: false, defaultValue: Level.BEGINNER },
      totalXp: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    {
      sequelize,
      tableName: 'skill_progress',
      timestamps: true,
      indexes: [{ unique: true, fields: ['userId', 'skill'] }],
    }
  );
}
