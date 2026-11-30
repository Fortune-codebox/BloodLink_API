import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

export class FamilyRequester extends Model {}

FamilyRequester.init(
  {
    id: { 
        type: DataTypes.UUID, 
        defaultValue: DataTypes.UUIDV4, 
        primaryKey: true 
    },
    userId: { 
        type: DataTypes.UUID, 
        allowNull: false, 
        unique: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    },
    patientReference: { 
        type: DataTypes.STRING, 
        allowNull: true 
    }, // no personal details
  },
  { 
    sequelize, 
    modelName: 'FamilyRequester', 
    tableName: 'family_requesters' 
   }
);

export default FamilyRequester;