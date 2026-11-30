import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class CompatibilityRule extends Model {}

CompatibilityRule.init(
  {
    id: { 
        type: DataTypes.UUID, 
        defaultValue: DataTypes.UUIDV4, 
        primaryKey: true 
    },
    donorGroupId: { 
        type: DataTypes.UUID, 
        allowNull: false 
    },
    recipientGroupId: { 
        type: DataTypes.UUID, 
        allowNull: false 
    },
  },
  {
    sequelize,
    modelName: 'CompatibilityRule',
    tableName: 'compatibility_rules',
    indexes: [{ unique: true, fields: ['donorGroupId', 'recipientGroupId'] }],
  }
);

export default CompatibilityRule;