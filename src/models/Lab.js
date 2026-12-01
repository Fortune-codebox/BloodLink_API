import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class Lab extends Model {}

Lab.init(
  {
    id: { 
        type: DataTypes.UUID, 
        defaultValue: DataTypes.UUIDV4, 
        primaryKey: true 
    },
    facilityId: { 
        type: DataTypes.UUID, 
        allowNull: true,
        references: {model: 'facilities', key: 'id'},
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE'
    },
    name: { type: DataTypes.STRING, allowNull: false },
    licenceNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
    verificationStatus: {
      type: DataTypes.ENUM('pending', 'verified', 'rejected', 'suspended'),
      defaultValue: 'pending',
      allowNull: false,
    },
  },
  { 
    sequelize, 
    modelName: 'Lab', 
    tableName: 'labs' 
  }
);

export default Lab;