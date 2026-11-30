import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class Response extends Model {}

Response.init(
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
    status: {
      type: DataTypes.ENUM('offered', 'accepted', 'declined', 'expired', 'completed'),
      defaultValue: 'offered',
      allowNull: false,
    },
    respondedAt: { 
        type: DataTypes.DATE, 
        defaultValue: DataTypes.NOW 
    },
  },
  { 
    sequelize, 
    modelName: 'Response', 
    tableName: 'responses' 
   }
);

export default Response;