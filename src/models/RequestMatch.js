import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class RequestMatch extends Model {}

RequestMatch.init(
  {
    id: { 
        type: DataTypes.UUID, 
        defaultValue: DataTypes.UUIDV4, 
        primaryKey: true 
    },
    requestId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: {model: "blood_requests", key: "id"},
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
    },
    donorId: { 
        type: DataTypes.UUID, 
        allowNull: false,
        references: {model: "donor_profiles", key: "id"},
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
    },
    batch: { type: DataTypes.INTEGER, defaultValue: 1, allowNull: false }, // radius widening
    notifiedAt: { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize,
    modelName: 'RequestMatch',
    tableName: 'request_matches',
    indexes: [{ unique: true, fields: ['requestId', 'donorId'] }],
  }
);

export default RequestMatch;