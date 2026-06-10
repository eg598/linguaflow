import { Model, DataTypes, Optional, Sequelize } from 'sequelize';
import { Skill, Level } from '../types/enums';

export interface PlacementQuestionAttributes {
  id: string;
  skill: Skill;
  level: Level;
  text: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  order: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export type PlacementQuestionCreationAttributes = Optional<PlacementQuestionAttributes, 'id'>;

export class PlacementQuestion
  extends Model<PlacementQuestionAttributes, PlacementQuestionCreationAttributes>
  implements PlacementQuestionAttributes {
  declare id: string;
  declare skill: Skill;
  declare level: Level;
  declare text: string;
  declare options: string[];
  declare correctAnswer: string;
  declare explanation: string;
  declare order: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initPlacementQuestionModel(sequelize: Sequelize): void {
  PlacementQuestion.init(
    {
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      skill: { type: DataTypes.ENUM(...Object.values(Skill)), allowNull: false },
      level: { type: DataTypes.ENUM(...Object.values(Level)), allowNull: false },
      text: { type: DataTypes.TEXT, allowNull: false },
      options: { type: DataTypes.JSONB, allowNull: false },
      correctAnswer: { type: DataTypes.STRING(255), allowNull: false },
      explanation: { type: DataTypes.TEXT, allowNull: false },
      order: { type: DataTypes.INTEGER, allowNull: false },
    },
    {
      sequelize,
      tableName: 'placement_questions',
      timestamps: true,
      indexes: [{ fields: ['skill', 'order'] }],
    }
  );
}
